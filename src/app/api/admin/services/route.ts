import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { validateMonitoringUrl } from "@/lib/ssrf";
import { z } from "zod";

const serviceSchema = z.object({
  name: z.string().min(1).max(100),
  slug: z.string().min(1).max(50).regex(/^[a-z0-9-]+$/),
  description: z.string().optional(),
  monitoringUrl: z.string().url().optional().or(z.literal("")),
  httpMethod: z.enum(["GET", "POST", "HEAD"]).default("GET"),
  expectedStatusCodes: z.string().default("200"),
  timeoutMs: z.number().int().positive().max(60000).default(10000),
  intervalSeconds: z.number().int().positive().max(3600).default(60),
  isEnabled: z.boolean().default(true),
  displayOrder: z.number().int().default(0),
});

export async function GET() {
  try {
    await requireAuth();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const services = await prisma.service.findMany({
    orderBy: { displayOrder: "asc" },
    include: {
      checks: { take: 1, orderBy: { checkedAt: "desc" } },
    },
  });

  return NextResponse.json({ services });
}

export async function POST(request: Request) {
  try {
    await requireAuth();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const data = serviceSchema.parse(body);

    if (data.monitoringUrl) {
      const validation = await validateMonitoringUrl(data.monitoringUrl);
      if (!validation.valid) {
        return NextResponse.json({ error: validation.error }, { status: 400 });
      }
    }

    const service = await prisma.service.create({
      data: {
        ...data,
        monitoringUrl: data.monitoringUrl || null,
      },
    });

    return NextResponse.json({ service }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }
    if (error instanceof Error && error.message.includes("Unique constraint")) {
      return NextResponse.json({ error: "Service with this slug already exists" }, { status: 400 });
    }
    return NextResponse.json({ error: "Failed to create service" }, { status: 500 });
  }
}
