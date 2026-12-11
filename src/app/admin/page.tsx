import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const dynamic = "force-dynamic";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "@/components/status/status-badge";
import { calculateOverallStatus, ServiceStatus } from "@/lib/status-utils";
import { Server, AlertTriangle, Wrench, Clock, CheckCircle, AlertCircle, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

async function getDashboardData() {
  const [services, activeIncidents, recentChecks, maintenance] = await Promise.all([
    prisma.service.findMany({
      where: { isEnabled: true },
      include: { checks: { take: 1, orderBy: { checkedAt: "desc" } } },
    }),
    prisma.incident.findMany({
      where: { status: { in: ["INVESTIGATING", "IDENTIFIED", "MONITORING"] } },
      include: { services: { include: { service: true } } },
    }),
    prisma.monitoringCheck.findMany({
      take: 10,
      orderBy: { checkedAt: "desc" },
      include: { service: true },
    }),
    prisma.maintenanceWindow.findMany({
      where: {
        OR: [
          { status: { in: ["SCHEDULED", "IN_PROGRESS"] } },
          { AND: [{ status: "COMPLETED" }, { endsAt: { gte: new Date() } }] },
        ],
      },
      orderBy: { startsAt: "asc" },
      include: { services: { include: { service: true } } },
    }),
  ]);

  const servicesWithStatus = services.map((service) => {
    const lastCheck = service.checks[0];
    let status: ServiceStatus = "unknown";
    if (lastCheck) {
      switch (lastCheck.status) {
        case "SUCCESS":
          status = "operational";
          break;
        case "FAILURE":
        case "TIMEOUT":
          status = "major_outage";
          break;
        case "ERROR":
          status = "degraded";
          break;
      }
    }
    return { ...service, status, lastCheck: lastCheck?.checkedAt || null };
  });

  const overallStatus = calculateOverallStatus(servicesWithStatus, activeIncidents, maintenance);

  const operationalCount = servicesWithStatus.filter((s) => s.status === "operational").length;
  const degradedCount = servicesWithStatus.filter((s) => ["degraded", "partial_outage", "major_outage"].includes(s.status)).length;

  return {
    overallStatus,
    services: servicesWithStatus,
    activeIncidents,
    recentChecks,
    maintenance,
    stats: { total: services.length, operational: operationalCount, degraded: degradedCount },
  };
}

export default async function AdminDashboardPage() {
  const data = await getDashboardData();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-text-primary">Dashboard</h1>
        <p className="text-text-secondary mt-1">Overview of OMIX Status platform</p>
      </div>

      <StatusBadge status={data.overallStatus} size="lg" className="mb-6" />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="flex items-center gap-4">
            <div className="p-3 rounded-lg bg-info/10">
              <Server className="h-6 w-6 text-info" />
            </div>
            <div>
              <p className="text-2xl font-bold text-text-primary">{data.stats.total}</p>
              <p className="text-sm text-text-secondary">Total Services</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4">
            <div className="p-3 rounded-lg bg-success/10">
              <CheckCircle className="h-6 w-6 text-success" />
            </div>
            <div>
              <p className="text-2xl font-bold text-text-primary">{data.stats.operational}</p>
              <p className="text-sm text-text-secondary">Operational</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4">
            <div className="p-3 rounded-lg bg-warning/10">
              <AlertCircle className="h-6 w-6 text-warning" />
            </div>
            <div>
              <p className="text-2xl font-bold text-text-primary">{data.stats.degraded}</p>
              <p className="text-sm text-text-secondary">Degraded/Outage</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4">
            <div className="p-3 rounded-lg bg-danger/10">
              <AlertTriangle className="h-6 w-6 text-danger" />
            </div>
            <div>
              <p className="text-2xl font-bold text-text-primary">{data.activeIncidents.length}</p>
              <p className="text-sm text-text-secondary">Active Incidents</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5" />
              Active Incidents
            </CardTitle>
          </CardHeader>
          <CardContent>
            {data.activeIncidents.length > 0 ? (
              <div className="space-y-3">
                {data.activeIncidents.map((incident) => (
                  <div key={incident.id} className="flex items-center justify-between p-3 rounded-lg bg-surface-elevated/50">
                    <div>
                      <p className="font-medium text-text-primary">{incident.title}</p>
                      <p className="text-sm text-text-secondary">{incident.description.slice(0, 80)}...</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="default" className={cn(
                        incident.severity === "CRITICAL" && "bg-danger text-white",
                        incident.severity === "MAJOR" && "bg-danger/20 text-danger border-danger/30",
                        incident.severity === "MINOR" && "bg-warning/20 text-warning border-warning/30"
                      )}>
                        {incident.severity}
                      </Badge>
                      <Badge variant={incident.status === "INVESTIGATING" ? "info" : incident.status === "IDENTIFIED" ? "warning" : "default"}>
                        {incident.status}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-text-secondary text-center py-4">No active incidents</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Wrench className="h-5 w-5" />
              Upcoming Maintenance
            </CardTitle>
          </CardHeader>
          <CardContent>
            {data.maintenance.length > 0 ? (
              <div className="space-y-3">
                {data.maintenance.map((m) => (
                  <div key={m.id} className="flex items-center justify-between p-3 rounded-lg bg-surface-elevated/50">
                    <div>
                      <p className="font-medium text-text-primary">{m.title}</p>
                      <p className="text-sm text-text-secondary">{m.startsAt.toLocaleString()} – {m.endsAt.toLocaleString()}</p>
                    </div>
                    <Badge variant={m.status === "IN_PROGRESS" ? "warning" : m.status === "SCHEDULED" ? "info" : "success"}>
                      {m.status}
                    </Badge>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-text-secondary text-center py-4">No upcoming maintenance</p>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Recent Health Checks
          </CardTitle>
        </CardHeader>
        <CardContent>
          {data.recentChecks.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-text-secondary border-b border-border">
                    <th className="pb-2 pr-4">Service</th>
                    <th className="pb-2 pr-4">Status</th>
                    <th className="pb-2 pr-4">Response</th>
                    <th className="pb-2 pr-4">Time</th>
                    <th className="pb-2">Checked</th>
                  </tr>
                </thead>
                <tbody>
                  {data.recentChecks.map((check) => (
                    <tr key={check.id} className="border-b border-border/50">
                      <td className="py-2 pr-4 text-text-primary">{check.service.name}</td>
                      <td className="py-2 pr-4">
                        <Badge variant={
                          check.status === "SUCCESS" ? "success" :
                          check.status === "FAILURE" ? "danger" :
                          check.status === "TIMEOUT" ? "danger" : "warning"
                        }>
                          {check.status}
                        </Badge>
                      </td>
                      <td className="py-2 pr-4 text-text-secondary">
                        {check.responseCode ? `${check.responseCode}` : "—"}
                      </td>
                      <td className="py-2 pr-4 text-text-secondary">
                        {check.responseTimeMs ? `${check.responseTimeMs}ms` : "—"}
                      </td>
                      <td className="py-2 text-text-secondary">{check.checkedAt.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-text-secondary text-center py-4">No checks performed yet</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}