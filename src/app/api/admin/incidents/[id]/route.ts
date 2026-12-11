import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { z } from "zod";

const updateIncidentSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  description: z.string().optional(),
  severity: z.enum(["MINOR", "MAJOR", "CRITICAL"]).optional(),
  status: z.enum(["INVESTIGATING", "IDENTIFIED", "MONITORING", "RESOLVED"]).optional(),
  serviceIds: z.array(z.string()).optional(),
});

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAuth();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  try {
    const body = await request.json();
    const data = updateIncidentSchema.parse(body);

    const updateData: Record<string, unknown> = {};
    if (data.title) updateData.title = data.title;
    if (data.description) updateData.description = data.description;
    if (data.severity) updateData.severity = data.severity;
    if (data.status) {
      updateData.status = data.status;
      if (data.status === "RESOLVED") {
        updateData.resolvedAt = new Date();
      }
    }

    if (data.serviceIds) {
      await prisma.incidentService.deleteMany({ where: { incidentId: id } });
      await prisma.incidentService.createMany({
        data: data.serviceIds.map((serviceId) => ({ incidentId: id, serviceId })),
      });
    }

    const incident = await prisma.incident.update({
      where: { id },
      data: updateData,
      include: {
        services: { include: { service: true } },
        updates: { orderBy: { createdAt: "asc" } },
      },
    });

    return NextResponse.json({ incident });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }
    return NextResponse.json({ error: "Failed to update incident" }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAuth();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  try {
    await prisma.incident.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Failed to delete incident" }, { status: 500 });
  }
}
