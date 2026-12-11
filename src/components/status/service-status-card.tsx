import { Card, CardContent } from "@/components/ui/card";
import { StatusIndicator, StatusBadge } from "./status-badge";
import { cn, formatRelativeTime } from "@/lib/utils";

export type ServiceStatus =
  | "operational"
  | "degraded"
  | "partial_outage"
  | "major_outage"
  | "maintenance"
  | "unknown";

export interface ServiceStatusCardProps {
  name: string;
  description: string;
  status: ServiceStatus;
  lastCheck: Date | null;
  responseTime: number | null;
  uptimePercentage: number | null;
  slug: string;
}

const statusLabels: Record<ServiceStatus, string> = {
  operational: "OPERATIONAL",
  degraded: "DEGRADED",
  partial_outage: "PARTIAL OUTAGE",
  major_outage: "MAJOR OUTAGE",
  maintenance: "MAINTENANCE",
  unknown: "UNKNOWN",
};

export function ServiceStatusCard({
  name,
  description,
  status,
  lastCheck,
  responseTime,
  uptimePercentage,
  slug,
}: ServiceStatusCardProps) {
  const statusLabel = statusLabels[status];

  return (
    <Card className="relative flex flex-col h-full border-2 border-border bg-surface overflow-hidden">
      <div className="absolute inset-0 bg-scanlines pointer-events-none opacity-20" aria-hidden="true" />
      <div className="relative flex items-start justify-between gap-4 border-b-2 border-border pb-3">
        <div className="flex-1 min-w-0">
          <h3 className="font-macro text-macro-sm tracking-tight truncate">
            <span className="text-text-muted">[</span>
            {name.toUpperCase()}
            <span className="text-text-muted">]</span>
          </h3>
          <p className="mt-1 font-micro text-micro-sm text-text-secondary line-clamp-2">{description}</p>
        </div>
        <StatusBadge status={status} size="sm" />
      </div>
      <CardContent className="relative flex-1 flex flex-col justify-between pt-4">
        <div className="flex flex-wrap items-center gap-3 font-micro text-micro-sm text-text-secondary">
          {lastCheck && (
            <div className="flex items-center gap-1" title={lastCheck.toISOString()}>
              <span className="text-text-muted">[</span>
              <data value={lastCheck.toISOString()}>
                <kbd className="px-1.5 py-0.5 bg-background border border-border">{formatRelativeTime(lastCheck).toUpperCase()}</kbd>
              </data>
              <span className="text-text-muted">]</span>
            </div>
          )}
          {responseTime !== null && (
            <div className="flex items-center gap-1">
              <span className="text-text-muted">[</span>
              <data value={`${responseTime}ms`}>
                <kbd className="px-1.5 py-0.5 bg-background border border-border">{responseTime}MS</kbd>
              </data>
              <span className="text-text-muted">]</span>
            </div>
          )}
          {uptimePercentage !== null && (
            <div className="flex items-center gap-1">
              <span className="text-text-muted">[</span>
              <data value={`${uptimePercentage.toFixed(2)}%`}>
                <kbd className="px-1.5 py-0.5 bg-background border border-border">{uptimePercentage.toFixed(2)}% UPTIME</kbd>
              </data>
              <span className="text-text-muted">]</span>
            </div>
          )}
        </div>
        <div className="mt-6 flex items-center gap-3 pt-4 border-t-2 border-border">
          <div className="flex items-center gap-2">
            <StatusIndicator status={status} className="flex-shrink-0 w-4 h-4" />
            <span className="font-macro text-macro-sm tracking-tight">{statusLabel}</span>
          </div>
          <div className="ml-auto flex items-center gap-2 text-text-muted">
            <span className="font-micro text-micro-xs">SLUG:</span>
            <code className="font-micro text-micro-xs bg-background border border-border px-1.5 py-0.5">{slug}</code>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}