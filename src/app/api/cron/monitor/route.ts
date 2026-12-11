import { NextResponse } from "next/server";
import { runAllHealthChecks } from "@/lib/monitoring";

export async function GET(request: Request) {
  // Verify cron secret
  const authHeader = request.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;

  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const results = await runAllHealthChecks();
    return NextResponse.json({ success: true, results, timestamp: new Date().toISOString() });
  } catch (error) {
    console.error("Cron monitor error:", error);
    return NextResponse.json({ error: "Monitoring failed" }, { status: 500 });
  }
}