import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

type MaintenanceStatus = "scheduled" | "in_progress" | "completed" | "cancelled";

const statusConfig: Record<MaintenanceStatus, { label: string; color: string; bg: string }> = {
  scheduled: { label: "SCHEDULED", color: "text-info border-info", bg: "bg-info/10" },
  in_progress: { label: "IN PROGRESS", color: "text-warning border-warning", bg: "bg-warning/10" },
  completed: { label: "COMPLETED", color: "text-success border-success", bg: "bg-success/10" },
  cancelled: { label: "CANCELLED", color: "text-text-muted border-border", bg: "bg-border/10" },
};

interface MaintenanceCardProps {
  id: string;
  title: string;
  description: string;
  startsAt: Date;
  endsAt: Date;
  status: MaintenanceStatus;
  affectedServices: Array<{ name: string; slug: string }>;
}

export function MaintenanceCard({
  id,
  title,
  description,
  startsAt,
  endsAt,
  status,
  affectedServices,
}: MaintenanceCardProps) {
  const config = statusConfig[status];
  const now = new Date();
  const isActive = status === "in_progress" || (status === "scheduled" && startsAt <= now);

  return (
    <Card className={cn("border-border bg-surface", isActive && "border-l-4 border-warning")}>
      <CardHeader className="pb-3 border-b border-border">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <CardTitle className="font-macro text-macro-sm tracking-tight">{title.toUpperCase()}</CardTitle>
              <Badge variant="outline" className={cn("font-macro text-micro-sm", config.color, config.bg)}>
                {config.label}
              </Badge>
            </div>
            <p className="font-micro text-micro-sm text-text-secondary">{description}</p>
          </div>
          <div className="flex flex-col items-end gap-1 font-micro text-micro-sm text-text-secondary shrink-0">
            <div className="flex items-center gap-2">
              <span className="text-text-muted">[</span>
              <data value={startsAt.toISOString()}>
                START: {startsAt.toLocaleDateString()} {startsAt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false })}
              </data>
              <span className="text-text-muted">]</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-text-muted">[</span>
              <data value={endsAt.toISOString()}>
                END: {endsAt.toLocaleDateString()} {endsAt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false })}
              </data>
              <span className="text-text-muted">]</span>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-3">
        {affectedServices.length > 0 && (
          <div className="flex flex-wrap gap-2">
            <span className="font-micro text-micro-sm text-text-muted self-center">AFFECTED:</span>
            {affectedServices.map((svc) => (
              <Badge key={svc.slug} variant="outline" className="font-micro text-micro-sm border-border text-text-secondary hover:text-accent hover:border-accent">
                {svc.name.toUpperCase()}
              </Badge>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}