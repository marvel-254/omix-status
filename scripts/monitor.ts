#!/usr/bin/env bun

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const FAILURE_THRESHOLD = parseInt(process.env.FAILURE_THRESHOLD || "3");
const RECOVERY_THRESHOLD = parseInt(process.env.RECOVERY_THRESHOLD || "2");

async function validateMonitoringUrl(url: string): Promise<{ valid: boolean; error?: string }> {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return { valid: false, error: "Invalid URL format" };
  }

  if (!["http:", "https:"].includes(parsed.protocol)) {
    return { valid: false, error: "Only HTTP and HTTPS protocols are allowed" };
  }

  const hostname = parsed.hostname.toLowerCase();
  const blockedHostnames = ["localhost", "127.0.0.1", "::1", "0.0.0.0"];
  if (blockedHostnames.includes(hostname)) {
    return { valid: false, error: "Localhost addresses are not allowed" };
  }

  const cloudMetadataIps = ["169.254.169.254", "169.254.169.255"];
  if (cloudMetadataIps.includes(hostname)) {
    return { valid: false, error: "Cloud metadata endpoints are not allowed" };
  }

  try {
    const { Resolver } = await import("dns/promises");
    const resolver = new Resolver();
    const addresses = await resolver.resolve4(hostname);

    const blockedCidrs = [
      "10.0.0.0/8",
      "172.16.0.0/12",
      "192.168.0.0/16",
      "169.254.0.0/16",
      "127.0.0.0/8",
    ];

    function ipToLong(ip: string): number {
      const parts = ip.split(".").map(Number);
      return (parts[0] << 24) | (parts[1] << 16) | (parts[2] << 8) | parts[3];
    }

    function cidrContains(cidr: string, ip: string): boolean {
      const [rangeIp, bits] = cidr.split("/");
      const mask = ~((1 << (32 - parseInt(bits, 10))) - 1);
      return (ipToLong(ip) & mask) === (ipToLong(rangeIp) & mask);
    }

    for (const address of addresses) {
      for (const cidr of blockedCidrs) {
        if (cidrContains(cidr, address)) {
          return { valid: false, error: `Private IP address ${address} is not allowed` };
        }
      }
      if (cloudMetadataIps.includes(address)) {
        return { valid: false, error: "Cloud metadata endpoints are not allowed" };
      }
    }
  } catch {
    return { valid: false, error: "Failed to resolve hostname" };
  }

  return { valid: true };
}

async function performHealthCheck(service: any) {
  const validation = await validateMonitoringUrl(service.monitoringUrl);
  if (!validation.valid) {
    await recordCheck(service.id, {
      status: "ERROR",
      errorCategory: "SSRF_BLOCKED",
      responseCode: 0,
      responseTimeMs: 0,
    });
    console.log(`[${service.name}] SSRF blocked: ${validation.error}`);
    return;
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), service.timeoutMs);

  const startTime = Date.now();
  try {
    const response = await fetch(service.monitoringUrl, {
      method: service.httpMethod,
      signal: controller.signal,
      headers: { "User-Agent": "OMIX-Status-Monitor/1.0" },
    });

    const responseTimeMs = Date.now() - startTime;
    clearTimeout(timeoutId);

    const expectedCodes = service.expectedStatusCodes.split(",").map((c: string) => parseInt(c.trim(), 10));
    const isSuccess = expectedCodes.includes(response.status);

    await recordCheck(service.id, {
      status: isSuccess ? "SUCCESS" : "FAILURE",
      responseCode: response.status,
      responseTimeMs,
      errorCategory: isSuccess ? null : "HTTP_ERROR",
    });

    await evaluateServiceStatus(service.id, service.name);

    console.log(`[${service.name}] ${isSuccess ? "OK" : "FAIL"} - ${response.status} (${responseTimeMs}ms)`);
  } catch (error) {
    clearTimeout(timeoutId);
    const responseTimeMs = Date.now() - startTime;

    let status: "TIMEOUT" | "ERROR" = "ERROR";
    let errorCategory = "NETWORK_ERROR";

    if (error instanceof DOMException && error.name === "AbortError") {
      status = "TIMEOUT";
      errorCategory = "TIMEOUT";
    } else if (error instanceof TypeError && error.message.includes("fetch")) {
      errorCategory = "CONNECTION_ERROR";
    }

    await recordCheck(service.id, {
      status,
      responseCode: 0,
      responseTimeMs,
      errorCategory,
    });

    await evaluateServiceStatus(service.id, service.name);

    console.log(`[${service.name}] ${errorCategory} (${responseTimeMs}ms)`);
  }
}

async function recordCheck(serviceId: string, data: { status: "SUCCESS" | "FAILURE" | "TIMEOUT" | "ERROR"; responseCode: number; responseTimeMs: number; errorCategory: string | null }) {
  await prisma.monitoringCheck.create({
    data: {
      serviceId,
      status: data.status,
      responseCode: data.responseCode || null,
      responseTimeMs: data.responseTimeMs,
      errorCategory: data.errorCategory,
    },
  });
}

async function evaluateServiceStatus(serviceId: string, serviceName: string) {
  const recentChecks = await prisma.monitoringCheck.findMany({
    where: { serviceId },
    orderBy: { checkedAt: "desc" },
    take: Math.max(FAILURE_THRESHOLD, RECOVERY_THRESHOLD) + 2,
  });

  if (recentChecks.length === 0) return;

  let consecutiveFailures = 0;
  let consecutiveSuccesses = 0;

  for (const check of recentChecks) {
    if (check.status === "SUCCESS") {
      consecutiveSuccesses++;
      consecutiveFailures = 0;
    } else {
      consecutiveFailures++;
      consecutiveSuccesses = 0;
    }
  }

  if (consecutiveFailures >= FAILURE_THRESHOLD) {
    await maybeCreateIncident(serviceId, serviceName, consecutiveFailures);
  }

  if (consecutiveSuccesses >= RECOVERY_THRESHOLD) {
    await maybeResolveIncident(serviceId, serviceName);
  }
}

async function maybeCreateIncident(serviceId: string, serviceName: string, failureCount: number) {
  const existingIncident = await prisma.incident.findFirst({
    where: {
      status: { in: ["INVESTIGATING", "IDENTIFIED", "MONITORING"] },
      services: { some: { serviceId } },
    },
  });

  if (existingIncident) return;

  const severity = failureCount >= FAILURE_THRESHOLD + 2 ? "CRITICAL" : "MAJOR";

  await prisma.incident.create({
    data: {
      title: `${serviceName} is experiencing issues`,
      description: `Automated detection: ${failureCount} consecutive health check failures.`,
      severity,
      status: "INVESTIGATING",
      startedAt: new Date(),
      services: { create: { serviceId } },
      updates: {
        create: {
          message: `Automated incident created after ${failureCount} consecutive failures.`,
          status: "INVESTIGATING",
        },
      },
    },
  });

  console.log(`[${serviceName}] Auto-created ${severity} incident`);
}

async function maybeResolveIncident(serviceId: string, serviceName: string) {
  const incident = await prisma.incident.findFirst({
    where: {
      status: { in: ["INVESTIGATING", "IDENTIFIED", "MONITORING"] },
      services: { some: { serviceId } },
    },
  });

  if (!incident) return;

  await prisma.incident.update({
    where: { id: incident.id },
    data: {
      status: "RESOLVED",
      resolvedAt: new Date(),
      updates: {
        create: {
          message: "Service has recovered automatically.",
          status: "RESOLVED",
        },
      },
    },
  });

  console.log(`[${serviceName}] Auto-resolved incident`);
}

async function main() {
  console.log("Starting OMIX Status health checks...");

  const services = await prisma.service.findMany({
    where: { isEnabled: true, monitoringUrl: { not: null } },
  });

  console.log(`Checking ${services.length} services...`);

  await Promise.all(services.map(performHealthCheck));

  console.log("Health checks completed.");

  await prisma.$disconnect();
}

main().catch(async (error) => {
  console.error("Monitor error:", error);
  await prisma.$disconnect();
  process.exit(1);
});