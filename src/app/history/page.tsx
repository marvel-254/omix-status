import { prisma } from "@/lib/prisma";
import { StatusHeader } from "@/components/status/status-header";
import { UptimeHistory } from "@/components/status/uptime-history";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LastUpdated } from "@/components/status/last-updated";

export const dynamic = "force-dynamic";

async function getServices() {
  return prisma.service.findMany({
    where: { isEnabled: true },
    orderBy: { displayOrder: "asc" },
    include: {
      checks: { take: 1, orderBy: { checkedAt: "desc" } },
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

export default async function HistoryPage() {
  const services = await getServices();
  const lastUpdated = new Date();

  const servicesWithHistory = await Promise.all(
    services.map(async (service) => {
      const history = await getUptimeHistory(service.id);
      return { ...service, history };
    })
  );

  return (
    <div className="min-h-screen bg-background">
      <StatusHeader />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="space-y-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-text-primary">Uptime History</h1>
              <p className="text-text-secondary mt-1">90-day operational history for all services</p>
            </div>
            <LastUpdated timestamp={lastUpdated} />
          </div>

          <div className="grid gap-6 lg:grid-cols-2 xl:grid-cols-3">
            {servicesWithHistory.map((service) => (
              <UptimeHistory key={service.id} serviceName={service.name} data={service.history} />
            ))}
            {servicesWithHistory.length === 0 && (
              <Card className="col-span-full">
                <CardContent className="py-12 text-center">
                  <p className="text-text-secondary">No services configured yet.</p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </main>
      <footer className="border-t border-border bg-surface">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            <p className="text-sm text-text-secondary">OMIX Digital Solutions</p>
            <div className="flex items-center gap-4 text-sm text-text-secondary">
              <a href="https://omixsystems.store" className="hover:text-text-primary" target="_blank" rel="noopener">Website</a>
              <a href="/support" className="hover:text-text-primary">Support</a>
              <a href="/privacy" className="hover:text-text-primary">Privacy</a>
            </div>
            <p className="text-sm text-text-secondary">© {new Date().getFullYear()} OMIX Digital Solutions</p>
          </div>
        </div>
      </footer>
    </div>
  );
}