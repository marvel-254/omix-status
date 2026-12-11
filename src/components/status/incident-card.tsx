import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn, formatRelativeTime } from "@/lib/utils";
import { AlertCircle, CheckCircle, Clock, Search, Eye } from "lucide-react";

type IncidentStatus = "investigating" | "identified" | "monitoring" | "resolved";
type IncidentSeverity = "minor" | "major" | "critical";

const statusConfig: Record<IncidentStatus, { label: string; variant: "default" | "success" | "warning" | "info"; icon: React.ReactNode }> = {
  investigating: { label: "Investigating", variant: "info", icon: <Search className="h-3.5 w-3.5" /> },
  identified: { label: "Identified", variant: "warning", icon: <AlertCircle className="h-3.5 w-3.5" /> },
  monitoring: { label: "Monitoring", variant: "default", icon: <Eye className="h-3.5 w-3.5" /> },
  resolved: { label: "Resolved", variant: "success", icon: <CheckCircle className="h-3.5 w-3.5" /> },
};

const severityColors: Record<IncidentSeverity, string> = {
  minor: "bg-warning/20 text-warning border-warning/30",
  major: "bg-danger/20 text-danger border-danger/30",
  critical: "bg-danger text-white",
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

  return (
    <Card className="overflow-hidden">
      <CardHeader className="pb-2">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <CardTitle className="text-base">{title}</CardTitle>
              <Badge variant="default" className={severityColors[severity]}>
                {severity}
              </Badge>
              <Badge variant={config.variant} className="flex items-center gap-1">
                {config.icon}
                {config.label}
              </Badge>
            </div>
            <p className="mt-2 text-sm text-text-secondary">{description}</p>
          </div>
          <div className="flex items-center gap-3 text-sm text-text-secondary shrink-0">
            <span className="flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              Started {formatRelativeTime(startedAt)}
            </span>
            {resolvedAt && (
              <span className="flex items-center gap-1 text-success">
                <CheckCircle className="h-3.5 w-3.5" />
                Resolved {formatRelativeTime(resolvedAt)}
              </span>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        {affectedServices.length > 0 && (
          <div className="mb-4 flex flex-wrap gap-2">
            {affectedServices.map((svc) => (
              <Badge key={svc.slug} variant="outline" className="text-xs">
                {svc.name}
              </Badge>
            ))}
          </div>
        )}
        <div className="border-t border-border pt-4">
          <h4 className="text-sm font-medium text-text-secondary mb-3">Timeline</h4>
          <div className="space-y-3">
            {updates.slice().reverse().map((update, index) => (
              <div key={index} className="flex gap-3 text-sm">
                <div className="flex-shrink-0 w-6 text-center text-text-secondary">
                  {statusConfig[update.status].icon}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-text-primary">{update.message}</p>
                  <p className="text-xs text-text-secondary">{formatRelativeTime(update.createdAt)}</p>
                </div>
              </div>
            ))}
            {updates.length === 0 && (
              <p className="text-sm text-text-secondary">No updates yet.</p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
