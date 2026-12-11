import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const activeIncidents = await prisma.incident.findMany({
    where: { status: { in: ["INVESTIGATING", "IDENTIFIED", "MONITORING"] } },
    orderBy: { startedAt: "desc" },
    include: {
      services: { include: { service: true } },
      updates: { orderBy: { createdAt: "asc" } },
    },
  });

  const resolvedIncidents = await prisma.incident.findMany({
    where: { status: "RESOLVED" },
    orderBy: { resolvedAt: "desc" },
    take: 20,
    include: {
      services: { include: { service: true } },
      updates: { orderBy: { createdAt: "asc" } },
    },
  });

  return NextResponse.json({
    active: activeIncidents.map((i) => ({
      id: i.id,
      title: i.title,
      description: i.description,
      severity: i.severity,
      status: i.status,
      startedAt: i.startedAt,
      resolvedAt: i.resolvedAt,
      affectedServices: i.services.map((s) => ({ name: s.service.name, slug: s.service.slug })),
      updates: i.updates.map((u) => ({ message: u.message, status: u.status, createdAt: u.createdAt })),
    })),
    resolved: resolvedIncidents.map((i) => ({
      id: i.id,
      title: i.title,
      description: i.description,
      severity: i.severity,
      status: i.status,
      startedAt: i.startedAt,
      resolvedAt: i.resolvedAt,
      affectedServices: i.services.map((s) => ({ name: s.service.name, slug: s.service.slug })),
      updates: i.updates.map((u) => ({ message: u.message, status: u.status, createdAt: u.createdAt })),
    })),
  });
}
