"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { StatusHeader } from "@/components/status/status-header";
import { Check, Loader2, Mail } from "lucide-react";
import { cn } from "@/lib/utils";

interface Service {
  id: string;
  name: string;
  slug: string;
}

export default function SubscribePage() {
  const [email, setEmail] = useState("");
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [servicesLoading, setServicesLoading] = useState(true);

  async function fetchServices() {
    try {
      const res = await fetch("/api/services");
      const data = await res.json();
      if (data.services) setServices(data.services);
    } catch {
      // Ignore
    } finally {
      setServicesLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);
    setLoading(true);

    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, serviceIds: selectedServices }),
      });

      const data = await res.json();

      if (!res.ok) {
        setMessage({ type: "error", text: data.error || "Subscription failed" });
        return;
      }

      setMessage({ type: "success", text: "Subscription successful! Please check your email to confirm." });
      setEmail("");
      setSelectedServices([]);
    } catch {
      setMessage({ type: "error", text: "An error occurred" });
    } finally {
      setLoading(false);
    }
  }

  function toggleService(serviceId: string) {
    setSelectedServices((prev) =>
      prev.includes(serviceId) ? prev.filter((id) => id !== serviceId) : [...prev, serviceId]
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <StatusHeader />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-text-primary">Subscribe to Updates</h1>
            <p className="text-text-secondary mt-2">Get notified about incidents and maintenance affecting OMIX services</p>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Mail className="h-5 w-5" />
                Email Subscription
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                {message && (
                  <div className={cn(
                    "p-4 rounded-lg text-sm",
                    message.type === "success"
                      ? "bg-success/10 border border-success/30 text-success"
                      : "bg-danger/10 border border-danger/30 text-danger"
                  )}>
                    {message.type === "success" && <Check className="h-4 w-4 inline-block mr-2" />}
                    {message.text}
                  </div>
                )}

                <div className="space-y-2">
                  <Label htmlFor="email">Email Address</Label>
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    placeholder="you@example.com"
                    disabled={loading}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Services (optional)</Label>
                  <p className="text-sm text-text-secondary">
                    Leave empty to receive notifications for all services
                  </p>
                  {servicesLoading ? (
                    <div className="space-y-2">
                      {[1, 2, 3].map((i) => (
                        <div key={i} className="h-10 bg-border animate-pulse rounded" />
                      ))}
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {services.map((service) => (
                        <label
                          key={service.id}
                          className={cn(
                            "flex items-center gap-2 px-3 py-1.5 rounded-lg border cursor-pointer transition-colors",
                            selectedServices.includes(service.id)
                              ? "border-info bg-info/10 text-info"
                              : "border-border bg-surface-elevated/50 hover:bg-surface-elevated text-text-secondary"
                          )}
                        >
                          <input
                            type="checkbox"
                            checked={selectedServices.includes(service.id)}
                            onChange={() => toggleService(service.id)}
                            className="rounded border-border text-info focus:ring-info"
                          />
                          <span className="text-sm">{service.name}</span>
                        </label>
                      ))}
                      {services.length === 0 && (
                        <span className="text-sm text-text-secondary">No services available</span>
                      )}
                    </div>
                  )}
                </div>

                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Check className="h-4 w-4 mr-2" />}
                  Subscribe
                </Button>
              </form>
            </CardContent>
          </Card>

          <div className="mt-6 text-center text-sm text-text-secondary">
            <p>By subscribing, you agree to receive incident and maintenance notifications from OMIX Status.</p>
            <p className="mt-1">You can unsubscribe at any time via the link in notification emails.</p>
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