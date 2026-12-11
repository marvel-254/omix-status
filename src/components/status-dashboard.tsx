import { prisma } from "@/lib/prisma";
import { StatusHeader } from "@/components/status/status-header";
import { OverallStatusBanner } from "@/components/status/overall-status-banner";
import { ServiceStatusList } from "@/components/status/service-status-list";
import { UptimeHistory } from "@/components/status/uptime-history";
import { IncidentCard } from "@/components/status/incident-card";
import { MaintenanceCard } from "@/components/status/maintenance-card";
import { LastUpdated } from "@/components/status/last-updated";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { calculateOverallStatus, ServiceStatus, Incident, MaintenanceWindow } from "@/lib/status-utils";

async function getServices() {
  return prisma.service.findMany({
    where: { isEnabled: true },
    orderBy: { displayOrder: "asc" },
    include: {
      checks: {
        take: 1,
        orderBy: { checkedAt: "desc" },
      },
    },
  });
}

async function getIncidents() {
  return prisma.incident.findMany({
    where: { status: { in: ["INVESTIGATING", "IDENTIFIED", "MONITORING"] } },
    orderBy: { startedAt: "desc" },
    include: {
      services: { include: { service: true } },
      updates: { orderBy: { createdAt: "asc" } },
    },
    take: 5,
  });
}

async function getResolvedIncidents() {
  return prisma.incident.findMany({
    where: { status: "RESOLVED" },
    orderBy: { resolvedAt: "desc" },
    include: {
      services: { include: { service: true } },
      updates: { orderBy: { createdAt: "asc" } },
    },
    take: 5,
  });
}

async function getMaintenance() {
  const now = new Date();
  return prisma.maintenanceWindow.findMany({
    where: {
      OR: [
        { status: { in: ["SCHEDULED", "IN_PROGRESS"] } },
        { AND: [{ status: "COMPLETED" }, { endsAt: { gte: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000) } }] },
      ],
    },
    orderBy: { startsAt: "asc" },
    include: {
      services: { include: { service: true } },
    },
  });
}

async function getUptimeHistory(serviceId: string) {
  const ninetyDaysAgo = new Date();
  ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);

  const checks = await prisma.monitoringCheck.findMany({
    where: {
      serviceId,
      checkedAt: { gte: ninetyDaysAgo },
    },
    orderBy: { checkedAt: "asc" },
  });

  const dailyStatus: Record<string, string> = {};
  for (const check of checks) {
    const dateKey = check.checkedAt.toISOString().split("T")[0];
    let status: string;
    switch (check.status) {
      case "SUCCESS":
        status = "operational";
        break;
      case "FAILURE":
      case "TIMEOUT":
        status = "outage";
        break;
      case "ERROR":
        status = "degraded";
        break;
    }
    if (!dailyStatus[dateKey] || status === "outage") {
      dailyStatus[dateKey] = status;
    }
  }

  return Object.entries(dailyStatus).map(([date, status]) => ({
    date,
    status,
  }));
}

export async function StatusDashboard() {
  const [services, activeIncidents, resolvedIncidents, maintenance] = await Promise.all([
    getServices(),
    getIncidents(),
    getResolvedIncidents(),
    getMaintenance(),
  ]);

  const servicesWithData = await Promise.all(
    services.map(async (service) => {
      const history = await getUptimeHistory(service.id);
      const lastCheck = service.checks[0] || null;
      const operationalDays = history.filter((h) => h.status === "operational").length;
      const uptimePercentage = history.length > 0 ? (operationalDays / history.length) * 100 : null;

      return {
        id: service.id,
        name: service.name,
        slug: service.slug,
        description: service.description,
        status: service.checks[0] ? (mapCheckStatusToServiceStatus(service.checks[0].status) as ServiceStatus) : ("unknown" as ServiceStatus),
        lastCheck: lastCheck?.checkedAt || null,
        responseTime: lastCheck?.responseTimeMs || null,
        uptimePercentage,
        history,
      };
    })
  );

  const overallStatus = calculateOverallStatus(
    servicesWithData,
    activeIncidents as Incident[],
    maintenance as MaintenanceWindow[]
  );
  const lastUpdated = new Date();

  return (
    <div className="min-h-screen bg-background">
      <StatusHeader />
      <OverallStatusBanner status={overallStatus} lastUpdated={lastUpdated} />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="space-y-8">
          <section aria-labelledby="services-heading">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
              <h2 id="services-heading" className="font-macro text-macro-md tracking-tight">
                SERVICES
              </h2>
              <LastUpdated timestamp={lastUpdated} />
            </div>
            <ServiceStatusList services={servicesWithData} />
          </section>

          {(activeIncidents.length > 0 || resolvedIncidents.length > 0) && (
            <section aria-labelledby="incidents-heading">
              <h2 id="incidents-heading" className="font-macro text-macro-md tracking-tight mb-6">
                INCIDENTS
              </h2>
              <div className="space-y-4">
                {activeIncidents.length > 0 && (
                  <>
                    <h3 className="font-micro text-micro-md text-text-muted border-b border-border pb-2">
                      ACTIVE
                    </h3>
                    <div className="space-y-3">
                      {activeIncidents.map((incident) => (
                        <IncidentCard
                          key={incident.id}
                          id={incident.id}
                          title={incident.title}
                          description={incident.description}
                          severity={incident.severity.toLowerCase() as IncidentCardProps["severity"]}
                          status={incident.status.toLowerCase() as IncidentCardProps["status"]}
                          startedAt={incident.startedAt}
                          resolvedAt={incident.resolvedAt}
                          updatedAt={incident.updatedAt}
                          affectedServices={incident.services.map((s) => ({
                            name: s.service.name,
                            slug: s.service.slug,
                          }))}
                          updates={incident.updates.map((u) => ({
                            message: u.message,
                            status: u.status.toLowerCase() as IncidentCardProps["updates"][0]["status"],
                            createdAt: u.createdAt,
                          }))}
                        />
                      ))}
                    </div>
                  </>
                )}
                {resolvedIncidents.length > 0 && (
                  <>
                    <h3 className="font-micro text-micro-md text-text-muted border-b border-border pb-2 mt-6">
                      RESOLVED
                    </h3>
                    <div className="space-y-3">
                      {resolvedIncidents.map((incident) => (
                        <IncidentCard
                          key={incident.id}
                          id={incident.id}
                          title={incident.title}
                          description={incident.description}
                          severity={incident.severity.toLowerCase() as IncidentCardProps["severity"]}
                          status={incident.status.toLowerCase() as IncidentCardProps["status"]}
                          startedAt={incident.startedAt}
                          resolvedAt={incident.resolvedAt}
                          updatedAt={incident.updatedAt}
                          affectedServices={incident.services.map((s) => ({
                            name: s.service.name,
                            slug: s.service.slug,
                          }))}
                          updates={incident.updates.map((u) => ({
                            message: u.message,
                            status: u.status.toLowerCase() as IncidentCardProps["updates"][0]["status"],
                            createdAt: u.createdAt,
                          }))}
                        />
                      ))}
                    </div>
                  </>
                )}
              </div>
            </section>
          )}

          {maintenance.length > 0 && (
            <section aria-labelledby="maintenance-heading">
              <h2 id="maintenance-heading" className="font-macro text-macro-md tracking-tight mb-6">
                SCHEDULED MAINTENANCE
              </h2>
              <div className="space-y-3">
                {maintenance.map((m) => (
                  <MaintenanceCard
                    key={m.id}
                    id={m.id}
                    title={m.title}
                    description={m.description}
                    startsAt={m.startsAt}
                    endsAt={m.endsAt}
                    status={m.status.toLowerCase() as MaintenanceCardProps["status"]}
                    affectedServices={m.services.map((s) => ({
                      name: s.service.name,
                      slug: s.service.slug,
                    }))}
                  />
                ))}
              </div>
            </section>
          )}

          <section aria-labelledby="uptime-heading">
            <h2 id="uptime-heading" className="font-macro text-macro-md tracking-tight mb-6">
              90-DAY UPTIME HISTORY
            </h2>
            <div className="grid gap-6 lg:grid-cols-2 xl:grid-cols-3">
              {servicesWithData.map((service) => (
                <UptimeHistory key={service.id} serviceName={service.name} data={service.history} />
              ))}
            </div>
          </section>
        </div>
      </main>
      <footer className="border-t border-border bg-surface">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            <p className="font-micro text-micro-sm text-text-muted">
              OMIX DIGITAL SOLUTIONS
            </p>
            <div className="flex items-center gap-6 font-micro text-micro-sm text-text-muted">
              <a href="https://omixsystems.store" className="hover:text-accent transition-colors" target="_blank" rel="noopener">
                WEBSITE
              </a>
              <a href="https://help.omixsystems.store" className="hover:text-accent transition-colors" target="_blank" rel="noopener">
                SUPPORT
              </a>
              <a href="/privacy" className="hover:text-accent transition-colors">
                PRIVACY
              </a>
            </div>
            <p className="font-micro text-micro-sm text-text-muted">
              © {new Date().getFullYear()} OMIX DIGITAL SOLUTIONS
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

function mapCheckStatusToServiceStatus(checkStatus: string): string {
  switch (checkStatus) {
    case "SUCCESS":
      return "operational";
    case "FAILURE":
    case "TIMEOUT":
      return "major_outage";
    case "ERROR":
      return "degraded";
    default:
      return "unknown";
  }
}

interface IncidentCardProps {
  id: string;
  title: string;
  description: string;
  severity: "minor" | "major" | "critical";
  status: "investigating" | "identified" | "monitoring" | "resolved";
  startedAt: Date;
  resolvedAt: Date | null;
  updatedAt: Date;
  affectedServices: Array<{ name: string; slug: string }>;
  updates: Array<{ message: string; status: "investigating" | "identified" | "monitoring" | "resolved"; createdAt: Date }>;
}

interface MaintenanceCardProps {
  id: string;
  title: string;
  description: string;
  startsAt: Date;
  endsAt: Date;
  status: "scheduled" | "in_progress" | "completed" | "cancelled";
  affectedServices: Array<{ name: string; slug: string }>;
}