import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { z } from "zod";

const incidentSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().min(1),
  severity: z.enum(["MINOR", "MAJOR", "CRITICAL"]),
  status: z.enum(["INVESTIGATING", "IDENTIFIED", "MONITORING", "RESOLVED"]).default("INVESTIGATING"),
  serviceIds: z.array(z.string()).min(1),
});

export async function GET() {
  try {
    await requireAuth();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const incidents = await prisma.incident.findMany({
    orderBy: { startedAt: "desc" },
    include: {
      services: { include: { service: true } },
      updates: { orderBy: { createdAt: "asc" } },
    },
  });

  return NextResponse.json({ incidents });
}

export async function POST(request: Request) {
  try {
    await requireAuth();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const data = incidentSchema.parse(body);

    const incident = await prisma.incident.create({
      data: {
        title: data.title,
        description: data.description,
        severity: data.severity,
        status: data.status,
        startedAt: new Date(),
        services: { create: data.serviceIds.map((serviceId) => ({ serviceId })) },
        updates: {
          create: {
            message: data.description,
            status: data.status,
          },
        },
      },
      include: {
        services: { include: { service: true } },
        updates: true,
      },
    });

    return NextResponse.json({ incident }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }
    return NextResponse.json({ error: "Failed to create incident" }, { status: 500 });
  }
}
