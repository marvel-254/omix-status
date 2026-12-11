import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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

export function ServiceStatusCard({
  name,
  description,
  status,
  lastCheck,
  responseTime,
  uptimePercentage,
  slug,
}: ServiceStatusCardProps) {
  return (
    <Card className="flex flex-col h-full border-border bg-surface">
      <div className="flex items-start justify-between gap-4 border-b border-border pb-3">
        <div className="flex-1 min-w-0">
          <h3 className="font-macro text-macro-sm tracking-tight truncate">{name.toUpperCase()}</h3>
          <p className="mt-1 font-micro text-micro-sm text-text-secondary line-clamp-2">{description}</p>
        </div>
        <StatusBadge status={status} size="sm" />
      </div>
      <CardContent className="flex-1 flex flex-col justify-between pt-3">
        <div className="flex flex-wrap items-center gap-4 font-micro text-micro-sm text-text-secondary">
          {lastCheck && (
            <div className="flex items-center gap-2" title={lastCheck.toISOString()}>
              <span className="text-text-muted">[</span>
              <data value={lastCheck.toISOString()}>{formatRelativeTime(lastCheck).toUpperCase()}</data>
              <span className="text-text-muted">]</span>
            </div>
          )}
          {responseTime !== null && (
            <div className="flex items-center gap-2">
              <span className="text-text-muted">[</span>
              <data value={`${responseTime}ms`}><kbd>{responseTime}MS</kbd></data>
              <span className="text-text-muted">]</span>
            </div>
          )}
          {uptimePercentage !== null && (
            <div className="flex items-center gap-2">
              <span className="text-text-muted">[</span>
              <data value={`${uptimePercentage.toFixed(2)}%`}><kbd>{uptimePercentage.toFixed(2)}% UPTIME</kbd></data>
              <span className="text-text-muted">]</span>
            </div>
          )}
        </div>
        <div className="mt-4 flex items-center gap-3 pt-3 border-t border-border">
          <StatusIndicator status={status} className="flex-shrink-0" />
          <span className="font-macro text-macro-sm">
            {status.replace(/_/g, " ").toUpperCase()}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}