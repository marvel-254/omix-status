import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { UptimeBar } from "./uptime-bar";
import type { UptimeBarProps } from "./uptime-bar";
import { cn } from "@/lib/utils";

interface UptimeHistoryProps {
  serviceName: string;
  data: Array<{ date: string; status: string; incidentSummary?: string }>;
  className?: string;
}

const statusColors: Record<string, string> = {
  operational: "bg-success",
  degraded: "bg-warning",
  outage: "bg-danger",
  maintenance: "bg-info",
  unknown: "bg-unknown",
  partial_outage: "bg-danger",
  major_outage: "bg-danger",
};

const statusLabels: Record<string, string> = {
  operational: "OPERATIONAL",
  degraded: "DEGRADED",
  outage: "OUTAGE",
  maintenance: "MAINTENANCE",
  unknown: "UNKNOWN",
  partial_outage: "PARTIAL OUTAGE",
  major_outage: "MAJOR OUTAGE",
};

export function UptimeHistory({ serviceName, data, className }: UptimeHistoryProps) {
  const reversedData = [...data].reverse();

  return (
    <Card className={cn("overflow-hidden border-border bg-surface", className)}>
      <CardHeader className="pb-2 border-b border-border">
        <CardTitle className="font-macro text-macro-sm tracking-tight">
          {serviceName.toUpperCase()} /// 90-DAY HISTORY
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-3">
        <div className="relative">
          <UptimeBar
            data={reversedData.map((d) => ({ date: d.date, status: d.status as UptimeBarProps["data"][0]["status"] }))}
            className="mb-3"
          />
          <div className="grid grid-cols-90 gap-[1px] font-micro text-micro-sm text-text-muted">
            {reversedData.slice(0, 90).map((day, index) => (
              <div
                key={index}
                className={cn("relative h-6 cursor-help", statusColors[day.status])}
                title={`${day.date} /// ${statusLabels[day.status]}${day.incidentSummary ? ` /// ${day.incidentSummary}` : ""}`}
              />
            ))}
          </div>
          <div className="flex justify-between font-micro text-micro-sm text-text-muted mt-2">
            <span>{reversedData[89]?.date || "90 DAYS AGO"}</span>
            <span>NOW</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}