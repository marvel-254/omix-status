import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const services = await prisma.service.findMany({
    where: { isEnabled: true },
    orderBy: { displayOrder: "asc" },
    include: {
      checks: { take: 1, orderBy: { checkedAt: "desc" } },
    },
  });

  const servicesWithData = services.map((service) => {
    const lastCheck = service.checks[0];
    let status = "unknown";
    if (lastCheck) {
      switch (lastCheck.status) {
        case "SUCCESS":
          status = "operational";
          break;
        case "FAILURE":
        case "TIMEOUT":
          status = "major_outage";
          break;
        case "ERROR":
          status = "degraded";
          break;
      }
    }
    return {
      id: service.id,
      name: service.name,
      slug: service.slug,
      description: service.description,
      status,
      lastCheck: lastCheck?.checkedAt || null,
      responseTime: lastCheck?.responseTimeMs || null,
      monitoringUrl: service.monitoringUrl,
      httpMethod: service.httpMethod,
      expectedStatusCodes: service.expectedStatusCodes,
      timeoutMs: service.timeoutMs,
      intervalSeconds: service.intervalSeconds,
    };
  });

  return NextResponse.json({ services: servicesWithData });
}
