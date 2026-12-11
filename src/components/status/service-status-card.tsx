import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { StatusIndicator, StatusBadge } from "./status-badge";
import { cn, formatRelativeTime } from "@/lib/utils";
import { Clock, Zap, Wifi } from "lucide-react";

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
    <Card className="flex flex-col h-full">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-text-primary truncate">{name}</h3>
          <p className="mt-1 text-sm text-text-secondary line-clamp-2">{description}</p>
        </div>
        <StatusBadge status={status} size="sm" />
      </div>
      <CardContent className="flex-1 flex flex-col justify-between pt-4">
        <div className="flex flex-wrap items-center gap-4 text-sm text-text-secondary">
          {lastCheck && (
            <div className="flex items-center gap-1.5" title={lastCheck.toLocaleString()}>
              <Clock className="h-3.5 w-3.5" />
              <span>{formatRelativeTime(lastCheck)}</span>
            </div>
          )}
          {responseTime !== null && (
            <div className="flex items-center gap-1.5">
              <Zap className="h-3.5 w-3.5" />
              <span>{responseTime}ms</span>
            </div>
          )}
          {uptimePercentage !== null && (
            <div className="flex items-center gap-1.5">
              <Wifi className="h-3.5 w-3.5" />
              <span>{uptimePercentage.toFixed(2)}% uptime (90d)</span>
            </div>
          )}
        </div>
        <div className="mt-4 flex items-center gap-2">
          <StatusIndicator status={status} className="flex-shrink-0" />
          <span className={cn("text-sm font-medium", status === "unknown" ? "text-unknown" : "")}>
            {status.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase())}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
