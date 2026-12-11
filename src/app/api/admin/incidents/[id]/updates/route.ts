import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { z } from "zod";

const updateSchema = z.object({
  message: z.string().min(1),
  status: z.enum(["INVESTIGATING", "IDENTIFIED", "MONITORING", "RESOLVED"]),
});

export async function POST(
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
    const data = updateSchema.parse(body);

    const update = await prisma.incidentUpdate.create({
      data: {
        incidentId: id,
        message: data.message,
        status: data.status,
      },
    });

    // Update incident status if changed
    await prisma.incident.update({
      where: { id },
      data: { status: data.status, resolvedAt: data.status === "RESOLVED" ? new Date() : undefined },
    });

    return NextResponse.json({ update }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }
    return NextResponse.json({ error: "Failed to add update" }, { status: 500 });
  }
}
