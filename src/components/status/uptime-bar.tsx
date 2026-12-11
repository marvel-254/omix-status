import { cn } from "@/lib/utils";

export type DayStatus = "operational" | "degraded" | "outage" | "maintenance" | "unknown";

export const statusColors: Record<DayStatus, string> = {
  operational: "bg-success",
  degraded: "bg-warning",
  outage: "bg-danger",
  maintenance: "bg-info",
  unknown: "bg-unknown",
};

export const statusLabels: Record<DayStatus, string> = {
  operational: "OK",
  degraded: "DEG",
  outage: "DOWN",
  maintenance: "MAINT",
  unknown: "???",
};

export interface UptimeBarProps {
  data: Array<{ date: string; status: DayStatus }>;
  className?: string;
}

export function UptimeBar({ data, className }: UptimeBarProps) {
  const segments = data.length > 0 ? data : [{ date: "", status: "unknown" as DayStatus }];

  return (
    <div className={cn("relative w-full", className)} role="img" aria-label="90-day uptime history">
      <div className="absolute inset-0 bg-scanlines pointer-events-none opacity-30" aria-hidden="true" />
      <div className="relative flex h-8 w-full overflow-hidden border-2 border-border bg-background">
        {segments.map((day, index) => (
          <div
            key={index}
            className={cn(
              "relative flex-1 min-w-0 flex items-center justify-center transition-all duration-150",
              statusColors[day.status],
              "border-r border-border/50 last:border-r-0"
            )}
            style={{ flex: "1 1 0%" }}
            title={`${day.date}: ${day.status}`}
          >
            <span className="font-micro text-micro-xs text-background/90 tracking-widest select-none">
              {statusLabels[day.status]}
            </span>
          </div>
        ))}
      </div>
      <div className="absolute -bottom-6 left-0 right-0 flex justify-between font-micro text-micro-xs text-text-muted">
        <span>[ 90D ]</span>
        <span>[ NOW ]</span>
      </div>
    </div>
  );
}