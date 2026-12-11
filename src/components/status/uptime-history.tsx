import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { UptimeBar } from "./uptime-bar";
import type { UptimeBarProps } from "./uptime-bar";
import { cn, formatRelativeTime } from "@/lib/utils";
import { Calendar } from "lucide-react";

interface UptimeHistoryProps {
  serviceName: string;
  data: Array<{ date: string; status: string; incidentSummary?: string }>;
  className?: string;
}

const statusColors: Record<string, string> = {
  // eslint-disable-next-line
  operational: "bg-success",
  degraded: "bg-warning",
  outage: "bg-danger",
  maintenance: "bg-info",
  unknown: "bg-unknown",
  partial_outage: "bg-danger",
  major_outage: "bg-danger",
};

const statusLabels: Record<string, string> = {
  operational: "Operational",
  degraded: "Degraded",
  outage: "Outage",
  maintenance: "Maintenance",
  unknown: "Unknown",
  partial_outage: "Partial Outage",
  major_outage: "Major Outage",
};

export function UptimeHistory({ serviceName, data, className }: UptimeHistoryProps) {
  const reversedData = [...data].reverse();

  return (
    <Card className={cn("overflow-hidden", className)}>
      <CardHeader className="pb-2">
        <CardTitle className="text-base">{serviceName} — 90-Day History</CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="relative">
          <UptimeBar
            data={reversedData.map((d) => ({ date: d.date, status: d.status as UptimeBarProps["data"][0]["status"] }))}
            className="mb-4"
          />
          <div className="grid grid-cols-90 gap-0.5 text-[10px] text-text-secondary">
            {reversedData.slice(0, 90).map((day, index) => (
              <div
                key={index}
                className={cn("relative h-6 cursor-help", statusColors[day.status])}
                title={`${day.date} — ${statusLabels[day.status]}${day.incidentSummary ? `: ${day.incidentSummary}` : ""}`}
              />
            ))}
          </div>
          <div className="flex justify-between text-[10px] text-text-secondary mt-2">
            <span>{reversedData[89]?.date || "90 days ago"}</span>
            <span>Today</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
