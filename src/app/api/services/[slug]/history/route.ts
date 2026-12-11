import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const service = await prisma.service.findUnique({
    where: { slug },
  });

  if (!service) {
    return NextResponse.json({ error: "Service not found" }, { status: 404 });
  }

  const ninetyDaysAgo = new Date();
  ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);

  const checks = await prisma.monitoringCheck.findMany({
    where: {
      serviceId: service.id,
      checkedAt: { gte: ninetyDaysAgo },
    },
    orderBy: { checkedAt: "asc" },
  });

  const dailyStatus: Record<string, string> = {};
  for (const check of checks) {
    const dateKey = check.checkedAt.toISOString().split("T")[0];
    let status: string;
    switch (check.status) {
      case "SUCCESS":
        status = "operational";
        break;
      case "FAILURE":
      case "TIMEOUT":
        status = "outage";
        break;
      case "ERROR":
        status = "degraded";
        break;
    }
    if (!dailyStatus[dateKey] || status === "outage") {
      dailyStatus[dateKey] = status;
    }
  }

  const history = Object.entries(dailyStatus).map(([date, status]) => ({
    date,
    status,
  }));

  return NextResponse.json({ service: service.slug, history });
}
