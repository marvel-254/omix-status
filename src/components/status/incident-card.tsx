import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn, formatRelativeTime } from "@/lib/utils";

type IncidentStatus = "investigating" | "identified" | "monitoring" | "resolved";
type IncidentSeverity = "minor" | "major" | "critical";

const statusConfig: Record<IncidentStatus, { label: string; variant: "default" | "success" | "warning" | "info"; color: string }> = {
  investigating: { label: "INVESTIGATING", variant: "info", color: "text-info border-info" },
  identified: { label: "IDENTIFIED", variant: "warning", color: "text-warning border-warning" },
  monitoring: { label: "MONITORING", variant: "default", color: "text-text-secondary border-border" },
  resolved: { label: "RESOLVED", variant: "success", color: "text-success border-success" },
};

const severityConfig: Record<IncidentSeverity, { label: string; color: string; bg: string }> = {
  minor: { label: "SEV-3 MINOR", color: "text-warning border-warning", bg: "bg-warning/10" },
  major: { label: "SEV-2 MAJOR", color: "text-danger border-danger", bg: "bg-danger/10" },
  critical: { label: "SEV-1 CRITICAL", color: "bg-danger text-background border-danger", bg: "bg-danger" },
};

interface IncidentCardProps {
  id: string;
  title: string;
  description: string;
  severity: IncidentSeverity;
  status: IncidentStatus;
  startedAt: Date;
  resolvedAt: Date | null;
  updatedAt: Date;
  affectedServices: Array<{ name: string; slug: string }>;
  updates: Array<{ message: string; status: IncidentStatus; createdAt: Date }>;
}

export function IncidentCard({
  id,
  title,
  description,
  severity,
  status,
  startedAt,
  resolvedAt,
  updatedAt,
  affectedServices,
  updates,
}: IncidentCardProps) {
  const config = statusConfig[status];
  const sevConfig = severityConfig[severity];

  return (
    <Card className="overflow-hidden border-border bg-surface">
      <CardHeader className="pb-3 border-b border-border">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <CardTitle className="font-macro text-macro-sm tracking-tight">{title.toUpperCase()}</CardTitle>
              <Badge variant="outline" className={cn("font-macro text-micro-sm", sevConfig.color, sevConfig.bg)}>
                {sevConfig.label}
              </Badge>
              <Badge variant="outline" className={cn("font-macro text-micro-sm flex items-center gap-1", config.color)}>
                {config.label}
              </Badge>
            </div>
            <p className="font-micro text-micro-sm text-text-secondary">{description}</p>
          </div>
          <div className="flex flex-col items-end gap-1 font-micro text-micro-sm text-text-secondary shrink-0">
            <div className="flex items-center gap-2">
              <span className="text-text-muted">[</span>
              <data value={startedAt.toISOString()}>INITIATED: {formatRelativeTime(startedAt).toUpperCase()}</data>
              <span className="text-text-muted">]</span>
            </div>
            {resolvedAt && (
              <div className="flex items-center gap-2 text-success border-l-2 border-success pl-2">
                <data value={resolvedAt.toISOString()}>RESOLVED: {formatRelativeTime(resolvedAt).toUpperCase()}</data>
              </div>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-3">
        {affectedServices.length > 0 && (
          <div className="mb-4 flex flex-wrap gap-2">
            <span className="font-micro text-micro-sm text-text-muted">AFFECTED SERVICES:</span>
            {affectedServices.map((svc) => (
              <Badge key={svc.slug} variant="outline" className="font-micro text-micro-sm border-border text-text-secondary hover:text-accent hover:border-accent">
                {svc.name.toUpperCase()}
              </Badge>
            ))}
          </div>
        )}
        <div className="border-t border-border pt-3">
          <h4 className="font-macro text-micro-md text-text-secondary mb-3">TIMELINE</h4>
          <div className="space-y-3 font-micro text-micro-sm">
            {updates.slice().reverse().map((update, index) => (
              <div key={index} className="flex gap-3 border-l-2 border-border pl-3">
                <div className="flex-shrink-0 w-6 text-center text-text-muted">
                  <data value={update.status}>{statusConfig[update.status].label.slice(0, 3)}</data>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-text-primary">{update.message}</p>
                  <p className="text-text-muted">
                    <data value={update.createdAt.toISOString()}>{formatRelativeTime(update.createdAt).toUpperCase()}</data>
                  </p>
                </div>
              </div>
            ))}
            {updates.length === 0 && (
              <p className="text-text-secondary border-l-2 border-border pl-3">NO UPDATES LOGGED</p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}