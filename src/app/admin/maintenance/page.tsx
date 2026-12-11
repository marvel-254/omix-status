"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Plus, Edit, Trash2, Check, X, Loader2, Calendar, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

interface MaintenanceWindow {
  id: string;
  title: string;
  description: string;
  startsAt: string;
  endsAt: string;
  status: string;
  services: Array<{ service: { id: string; name: string; slug: string } }>;
}

interface Service {
  id: string;
  name: string;
  slug: string;
  isEnabled: boolean;
}

export default function AdminMaintenancePage() {
  const [maintenance, setMaintenance] = useState<MaintenanceWindow[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingMaintenance, setEditingMaintenance] = useState<MaintenanceWindow | null>(null);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    startsAt: "",
    endsAt: "",
    status: "SCHEDULED",
    serviceIds: [] as string[],
  });
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState("");

  async function fetchData() {
    const [maintRes, servicesRes] = await Promise.all([
      fetch("/api/admin/maintenance"),
      fetch("/api/admin/services"),
    ]);
    const maintData = await maintRes.json();
    const servicesData = await servicesRes.json();
    if (maintData.maintenance) setMaintenance(maintData.maintenance);
    if (servicesData.services) setServices(servicesData.services.filter((s: Service) => s.isEnabled));
    setLoading(false);
  }

  function formatDateTimeLocal(date: Date): string {
    return date.toISOString().slice(0, 16);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError("");
    setFormLoading(true);

    const url = editingMaintenance ? `/api/admin/maintenance/${editingMaintenance.id}` : "/api/admin/maintenance";
    const method = editingMaintenance ? "PATCH" : "POST";

    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok) {
        setFormError(data.error || "Failed to save");
        return;
      }

      setShowForm(false);
      setEditingMaintenance(null);
      resetForm();
      fetchData();
    } catch {
      setFormError("An error occurred");
    } finally {
      setFormLoading(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this maintenance window?")) return;
    await fetch(`/api/admin/maintenance/${id}`, { method: "DELETE" });
    fetchData();
  }

  function resetForm() {
    const now = new Date();
    const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    setFormData({
      title: "",
      description: "",
      startsAt: formatDateTimeLocal(now),
      endsAt: formatDateTimeLocal(tomorrow),
      status: "SCHEDULED",
      serviceIds: [],
    });
  }

  function handleEdit(m: MaintenanceWindow) {
    setEditingMaintenance(m);
    setFormData({
      title: m.title,
      description: m.description,
      startsAt: formatDateTimeLocal(new Date(m.startsAt)),
      endsAt: formatDateTimeLocal(new Date(m.endsAt)),
      status: m.status,
      serviceIds: m.services.map((s) => s.service.id),
    });
    setShowForm(true);
  }

  function handleNew() {
    setEditingMaintenance(null);
    resetForm();
    setShowForm(true);
  }

  const statusBadge = (status: string) => (
    <Badge variant={
      status === "IN_PROGRESS" ? "warning" :
      status === "SCHEDULED" ? "info" :
      status === "COMPLETED" ? "success" : "default"
    }>
      {status}
    </Badge>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Maintenance</h1>
          <p className="text-text-secondary mt-1">Schedule and manage maintenance windows</p>
        </div>
        <Button onClick={handleNew}><Plus className="h-4 w-4 mr-2" />Schedule Maintenance</Button>
      </div>

      {showForm && (
        <Card>
          <CardHeader>
            <CardTitle>{editingMaintenance ? "Edit Maintenance" : "Schedule Maintenance"}</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4 max-w-2xl">
              {formError && (
                <div className="p-3 rounded-md bg-danger/10 border border-danger/30 text-danger text-sm">
                  {formError}
                </div>
              )}
              <div className="space-y-2">
                <Label htmlFor="title">Title</Label>
                <Input id="title" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea id="description" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} rows={4} required />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="startsAt">Start Time</Label>
                  <Input id="startsAt" type="datetime-local" value={formData.startsAt} onChange={(e) => setFormData({ ...formData, startsAt: e.target.value })} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="endsAt">End Time</Label>
                  <Input id="endsAt" type="datetime-local" value={formData.endsAt} onChange={(e) => setFormData({ ...formData, endsAt: e.target.value })} required />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <Select id="status" value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value })}>
                  <option value="SCHEDULED">Scheduled</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="COMPLETED">Completed</option>
                  <option value="CANCELLED">Cancelled</option>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Affected Services</Label>
                <div className="flex flex-wrap gap-2">
                  {services.map((service) => (
                    <label key={service.id} className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-border bg-surface-elevated/50 hover:bg-surface-elevated cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.serviceIds.includes(service.id)}
                        onChange={(e) => setFormData({
                          ...formData,
                          serviceIds: e.target.checked
                            ? [...formData.serviceIds, service.id]
                            : formData.serviceIds.filter((id) => id !== service.id),
                        })}
                        className="rounded border-border"
                      />
                      <span className="text-sm">{service.name}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div className="flex gap-2">
                <Button type="submit" disabled={formLoading}>
                  {formLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4 mr-2" />}{editingMaintenance ? "Update" : "Create"}
                </Button>
                <Button type="button" variant="outline" onClick={() => { setShowForm(false); setEditingMaintenance(null); resetForm(); }}>
                  <X className="h-4 w-4 mr-2" />Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardContent>
          {loading ? (
            <div className="text-center py-8">Loading...</div>
          ) : (
            <div className="space-y-4">
              {maintenance.map((m) => (
                <div key={m.id} className="border border-border rounded-xl overflow-hidden">
                  <div className="p-4 bg-surface-elevated/50 border-b border-border">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 flex-wrap">
                          <h3 className="font-semibold text-text-primary flex items-center gap-2">
                            <Calendar className="h-5 w-5" /> {m.title}
                          </h3>
                          {statusBadge(m.status)}
                        </div>
                        <p className="mt-2 text-sm text-text-secondary">{m.description}</p>
                        <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-text-secondary">
                          <span className="flex items-center gap-1">
                            <Calendar className="h-4 w-4" />
                            {new Date(m.startsAt).toLocaleDateString()} – {new Date(m.endsAt).toLocaleDateString()}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="h-4 w-4" />
                            {new Date(m.startsAt).toLocaleTimeString()} – {new Date(m.endsAt).toLocaleTimeString()}
                          </span>
                        </div>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {m.services.map((s) => (
                            <Badge key={s.service.id} variant="outline" className="text-xs">{s.service.name}</Badge>
                          ))}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <Button variant="ghost" size="icon" onClick={() => handleEdit(m)}><Edit className="h-4 w-4" /></Button>
                        <Button variant="ghost" size="icon" onClick={() => handleDelete(m.id)} className="text-danger hover:text-danger"><Trash2 className="h-4 w-4" /></Button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              {maintenance.length === 0 && (
                <p className="text-text-secondary text-center py-8">No maintenance windows scheduled</p>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}