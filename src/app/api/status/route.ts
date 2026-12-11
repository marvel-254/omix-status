import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { calculateOverallStatus, ServiceStatus } from "@/lib/status-utils";

export async function GET() {
  const services = await prisma.service.findMany({
    where: { isEnabled: true },
    orderBy: { displayOrder: "asc" },
    include: {
      checks: { take: 1, orderBy: { checkedAt: "desc" } },
    },
  });

  const activeIncidents = await prisma.incident.findMany({
    where: { status: { in: ["INVESTIGATING", "IDENTIFIED", "MONITORING"] } },
    include: { services: { include: { service: true } } },
  });

  const maintenance = await prisma.maintenanceWindow.findMany({
    where: {
      OR: [
        { status: { in: ["SCHEDULED", "IN_PROGRESS"] } },
        { AND: [{ status: "COMPLETED" }, { endsAt: { gte: new Date() } }] },
      ],
    },
    include: { services: { include: { service: true } } },
  });

  const servicesWithStatus = services.map((service) => {
    const lastCheck = service.checks[0];
    let status: ServiceStatus = "unknown";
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
    return { ...service, status, lastCheck: lastCheck?.checkedAt || null };
  });

  const overallStatus = calculateOverallStatus(servicesWithStatus, activeIncidents, maintenance);

  return NextResponse.json({
    overallStatus,
    services: servicesWithStatus.map((s) => ({
      id: s.id,
      name: s.name,
      slug: s.slug,
      description: s.description,
      status: s.status,
      lastCheck: s.lastCheck,
      responseTime: s.checks[0]?.responseTimeMs || null,
    })),
    incidents: activeIncidents.map((i) => ({
      id: i.id,
      title: i.title,
      description: i.description,
      severity: i.severity,
      status: i.status,
      startedAt: i.startedAt,
      resolvedAt: i.resolvedAt,
      affectedServices: i.services.map((s) => s.service.slug),
    })),
    maintenance: maintenance.map((m) => ({
      id: m.id,
      title: m.title,
      description: m.description,
      startsAt: m.startsAt,
      endsAt: m.endsAt,
      status: m.status,
      affectedServices: m.services.map((s) => s.service.slug),
    })),
    timestamp: new Date().toISOString(),
  });
}
