import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { StatusHeader } from "@/components/status/status-header";

export const dynamic = "force-dynamic";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { LayoutDashboard, Server, AlertTriangle, Wrench, LogOut, Settings } from "lucide-react";

const navItems = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/services", label: "Services", icon: Server },
  { href: "/admin/incidents", label: "Incidents", icon: AlertTriangle },
  { href: "/admin/maintenance", label: "Maintenance", icon: Wrench },
];

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  if (!session) {
    redirect("/admin/login");
  }

  return (
    <div className="min-h-screen bg-background">
      <StatusHeader />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex gap-8 py-6">
          <nav className="w-64 flex-shrink-0" aria-label="Admin navigation">
            <ul className="space-y-1">
              {navItems.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={cn(
                      "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                      "text-text-secondary hover:text-text-primary hover:bg-surface-elevated"
                    )}
                  >
                    <item.icon className="h-5 w-5" />
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-8 pt-6 border-t border-border">
              <form action="/api/auth/logout" method="POST">
                <button type="submit" className="flex items-center gap-3 w-full px-3 py-2 text-sm font-medium text-text-secondary hover:text-danger transition-colors">
                  <LogOut className="h-5 w-5" />
                  Sign Out
                </button>
              </form>
            </div>
          </nav>
          <main className="flex-1 min-w-0">{children}</main>
        </div>
      </div>
    </div>
  );
}