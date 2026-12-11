import { prisma } from "@/lib/prisma";
import { StatusHeader } from "@/components/status/status-header";
import { UptimeHistory } from "@/components/status/uptime-history";
import { Card, CardContent } from "@/components/ui/card";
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
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="font-macro text-macro-lg tracking-tight">UPTIME HISTORY</h1>
              <p className="font-micro text-micro-md text-text-muted mt-1">90-DAY OPERATIONAL HISTORY FOR ALL SERVICES</p>
            </div>
            <LastUpdated timestamp={lastUpdated} />
          </div>

          <div className="grid gap-6 lg:grid-cols-2 xl:grid-cols-3">
            {servicesWithHistory.map((service) => (
              <UptimeHistory key={service.id} serviceName={service.name} data={service.history} />
            ))}
            {servicesWithHistory.length === 0 && (
              <Card className="col-span-full border-border bg-surface">
                <CardContent className="py-12 text-center">
                  <p className="font-micro text-micro-md text-text-secondary">NO SERVICES CONFIGURED</p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </main>
      <footer className="border-t border-border bg-surface">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            <p className="font-micro text-micro-sm text-text-muted">OMIX DIGITAL SOLUTIONS</p>
            <div className="flex items-center gap-6 font-micro text-micro-sm text-text-muted">
              <a href="https://omixsystems.store" className="hover:text-accent transition-colors" target="_blank" rel="noopener">WEBSITE</a>
              <a href="https://help.omixsystems.store" className="hover:text-accent transition-colors" target="_blank" rel="noopener">SUPPORT</a>
              <a href="/privacy" className="hover:text-accent transition-colors">PRIVACY</a>
            </div>
            <p className="font-micro text-micro-sm text-text-muted">© {new Date().getFullYear()} OMIX DIGITAL SOLUTIONS</p>
          </div>
        </div>
      </footer>
    </div>
  );
}