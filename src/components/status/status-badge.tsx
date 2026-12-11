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
  operational: { label: "OPERATIONAL", variant: "success" },
  degraded: { label: "DEGRADED", variant: "warning" },
  partial_outage: { label: "PARTIAL OUTAGE", variant: "danger" },
  major_outage: { label: "MAJOR OUTAGE", variant: "danger" },
  maintenance: { label: "MAINTENANCE", variant: "info" },
  unknown: { label: "UNKNOWN", variant: "unknown" },
};

const overallStatusConfig: Record<OverallStatus, { label: string; variant: "success" | "warning" | "danger" | "info" }> = {
  all_operational: { label: "ALL SYSTEMS OPERATIONAL", variant: "success" },
  partial_outage: { label: "PARTIAL SYSTEM OUTAGE", variant: "danger" },
  major_outage: { label: "MAJOR SERVICE OUTAGE", variant: "danger" },
  degraded_performance: { label: "DEGRADED PERFORMANCE", variant: "warning" },
  scheduled_maintenance: { label: "SCHEDULED MAINTENANCE", variant: "info" },
};

const variantColors: Record<string, { bg: string; border: string; text: string }> = {
  success: { bg: "bg-success/15", border: "border-success", text: "text-success" },
  warning: { bg: "bg-warning/15", border: "border-warning", text: "text-warning" },
  danger: { bg: "bg-danger/15", border: "border-danger", text: "text-danger" },
  info: { bg: "bg-info/15", border: "border-info", text: "text-info" },
  unknown: { bg: "bg-unknown/15", border: "border-unknown", text: "text-unknown" },
};

const sizeClasses = {
  default: "px-3 py-1 text-micro-md",
  sm: "px-2 py-0.5 text-micro-sm",
  lg: "px-4 py-1.5 text-micro-lg",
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
  const colors = variantColors[config.variant];

  return (
    <span
      className={cn(
        "inline-flex items-center font-macro border-2 uppercase",
        sizeClasses[size],
        colors.bg,
        colors.border,
        colors.text,
        className
      )}
    >
      {config.label}
    </span>
  );
}

export function StatusIndicator({ status, className }: { status: ServiceStatus; className?: string }) {
  const config = statusConfig[status];
  const colors = variantColors[config.variant];

  return (
    <span
      className={cn(
        "inline-block w-3 h-3 border-2",
        colors.border,
        colors.text.replace("text-", "bg-"),
        className
      )}
      title={config.label}
    />
  );
}