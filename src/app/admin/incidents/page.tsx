"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Plus, Edit, Trash2, Check, X, Loader2, MessageSquare } from "lucide-react";
import { cn } from "@/lib/utils";

interface Incident {
  id: string;
  title: string;
  description: string;
  severity: string;
  status: string;
  startedAt: string;
  resolvedAt: string | null;
  services: Array<{ service: { id: string; name: string; slug: string } }>;
  updates: Array<{ message: string; status: string; createdAt: string }>;
}

interface Service {
  id: string;
  name: string;
  slug: string;
  isEnabled: boolean;
}

export default function AdminIncidentsPage() {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingIncident, setEditingIncident] = useState<Incident | null>(null);
  const [showUpdates, setShowUpdates] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    severity: "MINOR",
    status: "INVESTIGATING",
    serviceIds: [] as string[],
  });
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState("");
  const [newUpdate, setNewUpdate] = useState("");
  const [newUpdateStatus, setNewUpdateStatus] = useState("INVESTIGATING");
  const [updateLoading, setUpdateLoading] = useState<string | null>(null);

  async function fetchData() {
    const [incidentsRes, servicesRes] = await Promise.all([
      fetch("/api/admin/incidents"),
      fetch("/api/admin/services"),
    ]);
    const incidentsData = await incidentsRes.json();
    const servicesData = await servicesRes.json();
    if (incidentsData.incidents) setIncidents(incidentsData.incidents);
    if (servicesData.services) setServices(servicesData.services.filter((s: Service) => s.isEnabled));
    setLoading(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError("");
    setFormLoading(true);

    const url = editingIncident ? `/api/admin/incidents/${editingIncident.id}` : "/api/admin/incidents";
    const method = editingIncident ? "PATCH" : "POST";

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
      setEditingIncident(null);
      resetForm();
      fetchData();
    } catch {
      setFormError("An error occurred");
    } finally {
      setFormLoading(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this incident?")) return;
    await fetch(`/api/admin/incidents/${id}`, { method: "DELETE" });
    fetchData();
  }

  async function handleAddUpdate(incidentId: string) {
    if (!newUpdate.trim()) return;
    setUpdateLoading(incidentId);
    try {
      const res = await fetch(`/api/admin/incidents/${incidentId}/updates`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: newUpdate, status: newUpdateStatus }),
      });
      if (!res.ok) throw new Error("Failed to add update");
      setNewUpdate("");
      fetchData();
    } catch {
      alert("Failed to add update");
    } finally {
      setUpdateLoading(null);
    }
  }

  function resetForm() {
    setFormData({
      title: "",
      description: "",
      severity: "MINOR",
      status: "INVESTIGATING",
      serviceIds: [],
    });
  }

  function handleEdit(incident: Incident) {
    setEditingIncident(incident);
    setFormData({
      title: incident.title,
      description: incident.description,
      severity: incident.severity,
      status: incident.status,
      serviceIds: incident.services.map((s) => s.service.id),
    });
    setShowForm(true);
  }

  function handleNew() {
    setEditingIncident(null);
    resetForm();
    setShowForm(true);
  }

  const severityBadge = (severity: string) => (
    <Badge variant="default" className={cn(
      severity === "CRITICAL" && "bg-danger text-white",
      severity === "MAJOR" && "bg-danger/20 text-danger border-danger/30",
      severity === "MINOR" && "bg-warning/20 text-warning border-warning/30"
    )}>
      {severity}
    </Badge>
  );

  const statusBadge = (status: string) => (
    <Badge variant={
      status === "INVESTIGATING" ? "info" :
      status === "IDENTIFIED" ? "warning" :
      status === "MONITORING" ? "default" : "success"
    }>
      {status}
    </Badge>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Incidents</h1>
          <p className="text-text-secondary mt-1">Manage incidents and communicate status updates</p>
        </div>
        <Button onClick={handleNew}><Plus className="h-4 w-4 mr-2" />New Incident</Button>
      </div>

      {showForm && (
        <Card>
          <CardHeader>
            <CardTitle>{editingIncident ? "Edit Incident" : "New Incident"}</CardTitle>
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
                  <Label htmlFor="severity">Severity</Label>
                  <Select id="severity" value={formData.severity} onChange={(e) => setFormData({ ...formData, severity: e.target.value })}>
                    <option value="MINOR">Minor</option>
                    <option value="MAJOR">Major</option>
                    <option value="CRITICAL">Critical</option>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="status">Status</Label>
                  <Select id="status" value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value })}>
                    <option value="INVESTIGATING">Investigating</option>
                    <option value="IDENTIFIED">Identified</option>
                    <option value="MONITORING">Monitoring</option>
                    <option value="RESOLVED">Resolved</option>
                  </Select>
                </div>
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
                  {formLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4 mr-2" />}{editingIncident ? "Update" : "Create"}
                </Button>
                <Button type="button" variant="outline" onClick={() => { setShowForm(false); setEditingIncident(null); resetForm(); }}>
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
              {incidents.map((incident) => (
                <div key={incident.id} className="border border-border rounded-xl overflow-hidden">
                  <div className="p-4 bg-surface-elevated/50 border-b border-border">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 flex-wrap">
                          <h3 className="font-semibold text-text-primary">{incident.title}</h3>
                          {severityBadge(incident.severity)}
                          {statusBadge(incident.status)}
                        </div>
                        <p className="mt-2 text-sm text-text-secondary">{incident.description}</p>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {incident.services.map((s) => (
                            <Badge key={s.service.id} variant="outline" className="text-xs">{s.service.name}</Badge>
                          ))}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <Button variant="ghost" size="icon" onClick={() => handleEdit(incident)}><Edit className="h-4 w-4" /></Button>
                        <Button variant="ghost" size="icon" onClick={() => handleDelete(incident.id)} className="text-danger hover:text-danger"><Trash2 className="h-4 w-4" /></Button>
                        <Button variant="outline" size="sm" onClick={() => setShowUpdates(showUpdates === incident.id ? null : incident.id)}>
                          <MessageSquare className="h-4 w-4 mr-1" />Updates
                        </Button>
                      </div>
                    </div>
                  </div>
                  {showUpdates === incident.id && (
                    <div className="p-4 border-t border-border">
                      <div className="space-y-3 mb-4">
                        {incident.updates.slice().reverse().map((update, index) => (
                          <div key={index} className="flex gap-3 text-sm p-3 rounded-lg bg-surface">
                            <div className="flex-shrink-0 w-6 text-center text-text-secondary">
                              {update.status === "RESOLVED" && <span className="text-success">✓</span>}
                              {update.status === "INVESTIGATING" && <span className="text-info">◔</span>}
                              {update.status === "IDENTIFIED" && <span className="text-warning">⚠</span>}
                              {update.status === "MONITORING" && <span className="text-text-secondary">⟳</span>}
                            </div>
                            <div className="flex-1">
                              <p className="text-text-primary">{update.message}</p>
                              <p className="text-xs text-text-secondary">{new Date(update.createdAt).toLocaleString()} · {update.status}</p>
                            </div>
                          </div>
                        ))}
                        {incident.updates.length === 0 && <p className="text-sm text-text-secondary">No updates yet</p>}
                      </div>
                      <div className="flex gap-2">
                        <Input
                          type="text"
                          value={newUpdate}
                          onChange={(e) => setNewUpdate(e.target.value)}
                          placeholder="Add an update..."
                          className="flex-1"
                          onKeyDown={(e) => e.key === "Enter" && handleAddUpdate(incident.id)}
                        />
                        <Select value={newUpdateStatus} onChange={(e) => setNewUpdateStatus(e.target.value)} className="w-40">
                          <option value="INVESTIGATING">Investigating</option>
                          <option value="IDENTIFIED">Identified</option>
                          <option value="MONITORING">Monitoring</option>
                          <option value="RESOLVED">Resolved</option>
                        </Select>
                        <Button onClick={() => handleAddUpdate(incident.id)} disabled={updateLoading === incident.id || !newUpdate.trim()}>
                          {updateLoading === incident.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4 mr-2" />}Add
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
              {incidents.length === 0 && (
                <p className="text-text-secondary text-center py-8">No incidents yet</p>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}