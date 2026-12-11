import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ServiceStatusCard } from "./service-status-card";
import { Skeleton } from "@/components/ui/skeleton";
import type { ServiceStatusCardProps } from "./service-status-card";

interface Service {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  status: string;
  lastCheck: Date | null;
  responseTime: number | null;
  uptimePercentage: number | null;
}

interface ServiceStatusListProps {
  services: Service[];
  isLoading?: boolean;
}

export function ServiceStatusList({ services, isLoading = false }: ServiceStatusListProps) {
  if (isLoading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <Card key={i} className="h-48 border-border bg-surface">
            <CardContent className="flex flex-col justify-between h-full p-4">
              <div>
                <Skeleton className="h-6 w-3/4 bg-border-bright" />
                <Skeleton className="mt-2 h-3 w-1/2 bg-border-bright" />
              </div>
              <Skeleton className="h-6 w-24 bg-border-bright" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {services.map((service) => (
        <ServiceStatusCard
          key={service.id}
          name={service.name}
          description={service.description || ""}
          status={service.status as ServiceStatusCardProps["status"]}
          lastCheck={service.lastCheck}
          responseTime={service.responseTime}
          uptimePercentage={service.uptimePercentage}
          slug={service.slug}
        />
      ))}
      {services.length === 0 && (
        <div className="col-span-full py-12 text-center border border-border bg-surface">
          <p className="font-micro text-micro-md text-text-secondary">NO SERVICES CONFIGURED</p>
        </div>
      )}
    </div>
  );
}