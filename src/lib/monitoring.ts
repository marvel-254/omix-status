import { prisma } from "@/lib/prisma";
import { validateMonitoringUrl } from "@/lib/ssrf";

const FAILURE_THRESHOLD = parseInt(process.env.FAILURE_THRESHOLD || "3");
const RECOVERY_THRESHOLD = parseInt(process.env.RECOVERY_THRESHOLD || "2");

export async function performHealthCheck(serviceId: string) {
  const service = await prisma.service.findUnique({
    where: { id: serviceId },
  });

  if (!service || !service.isEnabled || !service.monitoringUrl) {
    return { success: false, error: "Service not configured for monitoring" };
  }

  const validation = await validateMonitoringUrl(service.monitoringUrl);
  if (!validation.valid) {
    await recordCheck(serviceId, {
      status: "ERROR",
      errorCategory: "SSRF_BLOCKED",
      responseCode: 0,
      responseTimeMs: 0,
    });
    return { success: false, error: validation.error };
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), service.timeoutMs);

  const startTime = Date.now();
  try {
    const response = await fetch(service.monitoringUrl, {
      method: service.httpMethod,
      signal: controller.signal,
      headers: {
        "User-Agent": "OMIX-Status-Monitor/1.0",
      },
    });

    const responseTimeMs = Date.now() - startTime;
    clearTimeout(timeoutId);

    const expectedCodes = service.expectedStatusCodes.split(",").map((c) => parseInt(c.trim(), 10));
    const isSuccess = expectedCodes.includes(response.status);

    await recordCheck(serviceId, {
      status: isSuccess ? "SUCCESS" : "FAILURE",
      responseCode: response.status,
      responseTimeMs,
      errorCategory: isSuccess ? null : "HTTP_ERROR",
    });

    await evaluateServiceStatus(serviceId);

    return { success: isSuccess, responseCode: response.status, responseTimeMs };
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

    await recordCheck(serviceId, {
      status,
      responseCode: 0,
      responseTimeMs,
      errorCategory,
    });

    await evaluateServiceStatus(serviceId);

    return { success: false, error: errorCategory, responseTimeMs };
  }
}

async function recordCheck(
  serviceId: string,
  data: { status: "SUCCESS" | "FAILURE" | "TIMEOUT" | "ERROR"; responseCode: number; responseTimeMs: number; errorCategory: string | null }
) {
  return prisma.monitoringCheck.create({
    data: {
      serviceId,
      status: data.status,
      responseCode: data.responseCode || null,
      responseTimeMs: data.responseTimeMs,
      errorCategory: data.errorCategory,
    },
  });
}

async function evaluateServiceStatus(serviceId: string) {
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

  const service = await prisma.service.findUnique({ where: { id: serviceId } });
  if (!service) return;

  // Auto-create incident on threshold breach
  if (consecutiveFailures >= FAILURE_THRESHOLD) {
    await maybeCreateIncident(service, consecutiveFailures);
  }

  // Auto-resolve incident on recovery
  if (consecutiveSuccesses >= RECOVERY_THRESHOLD) {
    await maybeResolveIncident(service);
  }
}

async function maybeCreateIncident(service: { id: string; name: string }, failureCount: number) {
  const existingIncident = await prisma.incident.findFirst({
    where: {
      status: { in: ["INVESTIGATING", "IDENTIFIED", "MONITORING"] },
      services: { some: { serviceId: service.id } },
    },
  });

  if (existingIncident) return;

  const severity = failureCount >= FAILURE_THRESHOLD + 2 ? "CRITICAL" : "MAJOR";

  await prisma.incident.create({
    data: {
      title: `${service.name} is experiencing issues`,
      description: `Automated detection: ${failureCount} consecutive health check failures.`,
      severity,
      status: "INVESTIGATING",
      startedAt: new Date(),
      services: { create: { serviceId: service.id } },
      updates: {
        create: {
          message: `Automated incident created after ${failureCount} consecutive failures.`,
          status: "INVESTIGATING",
        },
      },
    },
  });
}

async function maybeResolveIncident(service: { id: string; name: string }) {
  const incident = await prisma.incident.findFirst({
    where: {
      status: { in: ["INVESTIGATING", "IDENTIFIED", "MONITORING"] },
      services: { some: { serviceId: service.id } },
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
}

export async function runAllHealthChecks() {
  const services = await prisma.service.findMany({
    where: { isEnabled: true, monitoringUrl: { not: null } },
  });

  const results = await Promise.allSettled(
    services.map((service) => performHealthCheck(service.id))
  );

  return results.map((result, index) => ({
    serviceId: services[index].id,
    serviceName: services[index].name,
    ...(result.status === "fulfilled" ? result.value : { success: false, error: result.reason }),
  }));
}
