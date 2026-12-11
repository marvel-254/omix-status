import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { z } from "zod";

const maintenanceSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().min(1),
  startsAt: z.string().datetime(),
  endsAt: z.string().datetime(),
  status: z.enum(["SCHEDULED", "IN_PROGRESS", "COMPLETED", "CANCELLED"]).default("SCHEDULED"),
  serviceIds: z.array(z.string()).min(1),
});

export async function GET() {
  try {
    await requireAuth();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const maintenance = await prisma.maintenanceWindow.findMany({
    orderBy: { startsAt: "desc" },
    include: { services: { include: { service: true } } },
  });

  return NextResponse.json({ maintenance });
}

export async function POST(request: Request) {
  try {
    await requireAuth();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const data = maintenanceSchema.parse(body);

    const maintenance = await prisma.maintenanceWindow.create({
      data: {
        title: data.title,
        description: data.description,
        startsAt: new Date(data.startsAt),
        endsAt: new Date(data.endsAt),
        status: data.status,
        services: { create: data.serviceIds.map((serviceId) => ({ serviceId })) },
      },
      include: { services: { include: { service: true } } },
    });

    return NextResponse.json({ maintenance }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }
    return NextResponse.json({ error: "Failed to create maintenance window" }, { status: 500 });
  }
}
