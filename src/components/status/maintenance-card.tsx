import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn, formatRelativeTime } from "@/lib/utils";
import { Calendar, Clock, Wrench } from "lucide-react";

type MaintenanceStatus = "scheduled" | "in_progress" | "completed" | "cancelled";

const statusConfig: Record<MaintenanceStatus, { label: string; variant: "default" | "success" | "warning" | "info"; icon: React.ReactNode }> = {
  scheduled: { label: "Scheduled", variant: "info", icon: <Calendar className="h-3.5 w-3.5" /> },
  in_progress: { label: "In Progress", variant: "warning", icon: <Wrench className="h-3.5 w-3.5" /> },
  completed: { label: "Completed", variant: "success", icon: <Clock className="h-3.5 w-3.5" /> },
  cancelled: { label: "Cancelled", variant: "default", icon: <Clock className="h-3.5 w-3.5" /> },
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
    <Card className={cn("border-l-4", isActive && "border-l-info")}>
      <CardHeader className="pb-2">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <CardTitle className="text-base flex items-center gap-1.5">
                {config.icon} {title}
              </CardTitle>
              <Badge variant={config.variant} className="flex items-center gap-1">
                {config.icon}
                {config.label}
              </Badge>
            </div>
            <p className="mt-2 text-sm text-text-secondary">{description}</p>
          </div>
          <div className="flex flex-col items-end gap-1 text-sm text-text-secondary shrink-0">
            <span className="flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5" />
              {startsAt.toLocaleDateString()} – {endsAt.toLocaleDateString()}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              {startsAt.toLocaleTimeString()} – {endsAt.toLocaleTimeString()}
            </span>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        {affectedServices.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {affectedServices.map((svc) => (
              <Badge key={svc.slug} variant="outline" className="text-xs">
                {svc.name}
              </Badge>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
