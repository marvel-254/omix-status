import { cn } from "@/lib/utils";
import { StatusBadge } from "./status-badge";

type OverallStatus =
  | "all_operational"
  | "partial_outage"
  | "major_outage"
  | "degraded_performance"
  | "scheduled_maintenance";

const bannerStyles: Record<OverallStatus, string> = {
  all_operational: "bg-success/10 border-success",
  partial_outage: "bg-danger/10 border-danger",
  major_outage: "bg-danger/10 border-danger",
  degraded_performance: "bg-warning/10 border-warning",
  scheduled_maintenance: "bg-info/10 border-info",
};

const bannerLabels: Record<OverallStatus, string> = {
  all_operational: "[ SYSTEM STATUS: NOMINAL ]",
  partial_outage: "[ SYSTEM STATUS: PARTIAL OUTAGE ]",
  major_outage: "[ SYSTEM STATUS: MAJOR OUTAGE ]",
  degraded_performance: "[ SYSTEM STATUS: DEGRADED ]",
  scheduled_maintenance: "[ SYSTEM STATUS: MAINTENANCE WINDOW ]",
};

interface OverallStatusBannerProps {
  status: OverallStatus;
  lastUpdated: Date;
}

export function OverallStatusBanner({ status, lastUpdated }: OverallStatusBannerProps) {
  return (
    <div className={cn("border-b-2", bannerStyles[status])}>
      <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <StatusBadge status={status} size="lg" />
          </div>
          <div className="font-micro text-micro-sm text-text-secondary">
            <data value={lastUpdated.toISOString()}>
              LAST UPDATED: {lastUpdated.toLocaleString("en-US", {
                year: "numeric",
                month: "2-digit",
                day: "2-digit",
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit",
                hour12: false,
              })} UTC
            </data>
          </div>
        </div>
      </div>
    </div>
  );
}