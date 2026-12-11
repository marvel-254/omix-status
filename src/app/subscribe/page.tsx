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
        setMessage({ type: "error", text: data.error || "SUBSCRIPTION FAILED" });
        return;
      }

      setMessage({ type: "success", text: "SUBSCRIPTION SUCCESSFUL. CHECK YOUR EMAIL TO CONFIRM." });
      setEmail("");
      setSelectedServices([]);
    } catch {
      setMessage({ type: "error", text: "AN ERROR OCCURRED" });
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
            <h1 className="font-macro text-macro-lg tracking-tight">SUBSCRIBE TO UPDATES</h1>
            <p className="font-micro text-micro-md text-text-muted mt-2">GET NOTIFIED ABOUT INCIDENTS AND MAINTENANCE AFFECTING OMIX SERVICES</p>
          </div>

          <Card className="border-border bg-surface">
            <CardHeader className="border-b border-border">
              <CardTitle className="flex items-center gap-2 font-macro text-macro-sm">
                <Mail className="h-5 w-5" />
                EMAIL SUBSCRIPTION
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                {message && (
                  <div className={cn(
                    "p-4 border-2 font-micro text-micro-sm",
                    message.type === "success"
                      ? "bg-success/10 border-success text-success"
                      : "bg-danger/10 border-danger text-danger"
                  )}>
                    {message.type === "success" && <Check className="h-4 w-4 inline-block mr-2" />}
                    {message.text}
                  </div>
                )}

                <div className="space-y-2">
                  <Label htmlFor="email" className="font-macro text-micro-md">EMAIL ADDRESS</Label>
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    placeholder="YOU@EXAMPLE.COM"
                    disabled={loading}
                  />
                </div>

                <div className="space-y-2">
                  <Label className="font-macro text-micro-md">SERVICES (OPTIONAL)</Label>
                  <p className="font-micro text-micro-sm text-text-muted">
                    LEAVE EMPTY TO RECEIVE NOTIFICATIONS FOR ALL SERVICES
                  </p>
                  {servicesLoading ? (
                    <div className="space-y-2">
                      {[1, 2, 3].map((i) => (
                        <div key={i} className="h-10 bg-border animate-pulse border-border" />
                      ))}
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {services.map((service) => (
                        <label
                          key={service.id}
                          className={cn(
                            "flex items-center gap-2 px-3 py-2 border-2 cursor-pointer transition-colors font-micro text-micro-sm",
                            selectedServices.includes(service.id)
                              ? "border-accent bg-accent/10 text-accent"
                              : "border-border bg-surface hover:bg-border hover:text-text-primary"
                          )}
                        >
                          <Checkbox
                            checked={selectedServices.includes(service.id)}
                            onChange={() => toggleService(service.id)}
                            className="h-4 w-4"
                          />
                          <span>{service.name.toUpperCase()}</span>
                        </label>
                      ))}
                      {services.length === 0 && (
                        <span className="font-micro text-micro-sm text-text-muted">NO SERVICES AVAILABLE</span>
                      )}
                    </div>
                  )}
                </div>

                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Check className="h-4 w-4 mr-2" />}
                  SUBSCRIBE
                </Button>
              </form>
            </CardContent>
          </Card>

          <div className="mt-6 text-center">
            <p className="font-micro text-micro-sm text-text-muted">BY SUBSCRIBING, YOU AGREE TO RECEIVE INCIDENT AND MAINTENANCE NOTIFICATIONS FROM OMIX STATUS.</p>
            <p className="font-micro text-micro-sm text-text-muted mt-1">YOU CAN UNSUBSCRIBE AT ANY TIME VIA THE LINK IN NOTIFICATION EMAILS.</p>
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