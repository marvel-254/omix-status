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

const statusCodes: Record<string, string> = {
  operational: "OK",
  degraded: "DEG",
  outage: "DOWN",
  maintenance: "MNT",
  unknown: "???",
  partial_outage: "PART",
  major_outage: "DOWN",
};

export function UptimeHistory({ serviceName, data, className }: UptimeHistoryProps) {
  const reversedData = [...data].reverse();
  const uptimePct = data.length > 0 ? ((data.filter((d) => d.status === "operational").length / data.length) * 100).toFixed(1) : "0.0";

  return (
    <Card className={cn("overflow-hidden border-2 border-border bg-surface", className)}>
      <CardHeader className="pb-3 border-b-2 border-border bg-background">
        <CardTitle className="font-macro text-macro-sm tracking-tight">
          <span className="text-text-muted">[</span>
          {serviceName.toUpperCase()}
          <span className="text-text-muted">]</span>
          <span className="text-accent ml-2">///</span>
          <span className="ml-2 font-micro text-micro-sm text-text-muted">90-DAY TELEMETRY</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-4 pb-6">
        <div className="flex items-baseline justify-between mb-2">
          <span className="font-micro text-micro-xs text-text-muted tracking-widest">UPTIME</span>
          <span className={cn(
            "font-macro text-macro-md tracking-tight",
            data.length > 0 && data.every(d => d.status === "operational") ? "text-success" : data.some(d => d.status === "outage" || d.status === "major_outage") ? "text-danger" : "text-warning"
          )}>
            {uptimePct}%
          </span>
        </div>
        <div className="relative">
          <UptimeBar
            data={reversedData.map((d) => ({ date: d.date, status: d.status as UptimeBarProps["data"][0]["status"] }))}
            className="mb-8"
          />
          <div className="grid gap-[2px]" style={{ gridTemplateColumns: `repeat(${Math.min(reversedData.length, 90)}, minmax(0, 1fr))` }}>
            {reversedData.slice(0, 90).map((day, index) => (
              <div
                key={index}
                className={cn(
                  "relative h-8 border border-border/30 cursor-help flex items-center justify-center transition-colors",
                  statusColors[day.status]
                )}
                title={`${day.date} /// ${statusLabels[day.status]}${day.incidentSummary ? ` /// ${day.incidentSummary}` : ""}`}
              >
                <span className="font-micro text-micro-xs text-background/90 tracking-widest select-none">
                  {statusCodes[day.status]}
                </span>
              </div>
            ))}
          </div>
          <div className="flex justify-between font-micro text-micro-xs text-text-muted mt-3">
            <span className="tracking-widest">{reversedData[reversedData.length - 1]?.date || "90 DAYS AGO"}</span>
            <span className="tracking-widest text-accent">[ NOW ]</span>
            <span className="tracking-widest">{reversedData[0]?.date || "NOW"}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}