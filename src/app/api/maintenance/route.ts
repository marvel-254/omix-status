import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const now = new Date();
  const maintenance = await prisma.maintenanceWindow.findMany({
    where: {
      OR: [
        { status: { in: ["SCHEDULED", "IN_PROGRESS"] } },
        { AND: [{ status: "COMPLETED" }, { endsAt: { gte: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000) } }] },
      ],
    },
    orderBy: { startsAt: "asc" },
    include: { services: { include: { service: true } } },
  });

  return NextResponse.json({
    maintenance: maintenance.map((m) => ({
      id: m.id,
      title: m.title,
      description: m.description,
      startsAt: m.startsAt,
      endsAt: m.endsAt,
      status: m.status,
      affectedServices: m.services.map((s) => ({ name: s.service.name, slug: s.service.slug })),
    })),
  });
}
