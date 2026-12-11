import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

type ServiceStatus =
  | "operational"
  | "degraded"
  | "partial_outage"
  | "major_outage"
  | "maintenance"
  | "unknown";

type OverallStatus =
  | "all_operational"
  | "partial_outage"
  | "major_outage"
  | "degraded_performance"
  | "scheduled_maintenance";

const statusConfig: Record<ServiceStatus, { label: string; variant: "success" | "warning" | "danger" | "info" | "unknown" }> = {
  operational: { label: "Operational", variant: "success" },
  degraded: { label: "Degraded", variant: "warning" },
  partial_outage: { label: "Partial Outage", variant: "danger" },
  major_outage: { label: "Major Outage", variant: "danger" },
  maintenance: { label: "Maintenance", variant: "info" },
  unknown: { label: "Unknown", variant: "unknown" },
};

const overallStatusConfig: Record<OverallStatus, { label: string; variant: "success" | "warning" | "danger" | "info" }> = {
  all_operational: { label: "All Systems Operational", variant: "success" },
  partial_outage: { label: "Partial System Outage", variant: "danger" },
  major_outage: { label: "Major Service Outage", variant: "danger" },
  degraded_performance: { label: "Degraded Performance", variant: "warning" },
  scheduled_maintenance: { label: "Scheduled Maintenance", variant: "info" },
};

export function StatusBadge({
  status,
  size = "default",
  className,
}: {
  status: ServiceStatus | OverallStatus;
  size?: "default" | "sm" | "lg";
  className?: string;
}) {
  const isOverall = status in overallStatusConfig;
  const config = isOverall ? overallStatusConfig[status as OverallStatus] : statusConfig[status as ServiceStatus];
  
  const sizeClasses = {
    default: "px-2.5 py-0.5 text-xs",
    sm: "px-2 py-0.5 text-[11px]",
    lg: "px-3 py-1 text-sm",
  };

  return (
    <Badge variant={config.variant} className={cn(sizeClasses[size], className)}>
      {config.label}
    </Badge>
  );
}

export function StatusIndicator({ status, className }: { status: ServiceStatus; className?: string }) {
  const config = statusConfig[status];
  const colors = {
    success: "bg-success",
    warning: "bg-warning",
    danger: "bg-danger",
    info: "bg-info",
    unknown: "bg-unknown",
  };

  return (
    <span
      className={cn(
        "inline-block w-2.5 h-2.5 rounded-full",
        colors[config.variant],
        className
      )}
      title={config.label}
    />
  );
}
