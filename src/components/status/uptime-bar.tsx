import { cn } from "@/lib/utils";

export type DayStatus = "operational" | "degraded" | "outage" | "maintenance" | "unknown";

export const statusColors: Record<DayStatus, string> = {
  operational: "bg-success",
  degraded: "bg-warning",
  outage: "bg-danger",
  maintenance: "bg-info",
  unknown: "bg-unknown",
};

export interface UptimeBarProps {
  data: Array<{ date: string; status: DayStatus }>;
  className?: string;
}

export function UptimeBar({ data, className }: UptimeBarProps) {
  return (
    <div
      className={cn(
        "flex h-4 w-full overflow-hidden border-2 border-border bg-border",
        className
      )}
      role="img"
      aria-label="90-day uptime history"
    >
      {data.map((day, index) => (
        <div
          key={index}
          className={cn("flex-1 min-w-0 transition-all duration-150", statusColors[day.status])}
          style={{ flex: "1 1 0%" }}
          title={`${day.date}: ${day.status}`}
        />
      ))}
      {data.length === 0 && <div className="w-full h-full bg-border" />}
    </div>
  );
}