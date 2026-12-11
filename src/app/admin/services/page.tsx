"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Plus, Edit, Trash2, Check, X, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface Service {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  monitoringUrl: string | null;
  httpMethod: string;
  expectedStatusCodes: string;
  timeoutMs: number;
  intervalSeconds: number;
  isEnabled: boolean;
  displayOrder: number;
}

export default function AdminServicesPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    slug: "",
    description: "",
    monitoringUrl: "",
    httpMethod: "GET",
    expectedStatusCodes: "200",
    timeoutMs: 10000,
    intervalSeconds: 60,
    isEnabled: true,
    displayOrder: 0,
  });
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState("");

  async function fetchServices() {
    const res = await fetch("/api/admin/services");
    const data = await res.json();
    if (data.services) setServices(data.services);
    setLoading(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError("");
    setFormLoading(true);

    const url = editingService ? `/api/admin/services/${editingService.id}` : "/api/admin/services";
    const method = editingService ? "PATCH" : "POST";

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
      setEditingService(null);
      resetForm();
      fetchServices();
    } catch {
      setFormError("An error occurred");
    } finally {
      setFormLoading(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this service?")) return;
    await fetch(`/api/admin/services/${id}`, { method: "DELETE" });
    fetchServices();
  }

  function resetForm() {
    setFormData({
      name: "",
      slug: "",
      description: "",
      monitoringUrl: "",
      httpMethod: "GET",
      expectedStatusCodes: "200",
      timeoutMs: 10000,
      intervalSeconds: 60,
      isEnabled: true,
      displayOrder: 0,
    });
  }

  function handleEdit(service: Service) {
    setEditingService(service);
    setFormData({
      name: service.name,
      slug: service.slug,
      description: service.description || "",
      monitoringUrl: service.monitoringUrl || "",
      httpMethod: service.httpMethod,
      expectedStatusCodes: service.expectedStatusCodes,
      timeoutMs: service.timeoutMs,
      intervalSeconds: service.intervalSeconds,
      isEnabled: service.isEnabled,
      displayOrder: service.displayOrder,
    });
    setShowForm(true);
  }

  function handleNew() {
    setEditingService(null);
    resetForm();
    setShowForm(true);
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Services</h1>
          <p className="text-text-secondary mt-1">Manage monitored services and their configurations</p>
        </div>
        <Button onClick={handleNew}><Plus className="h-4 w-4 mr-2" />Add Service</Button>
      </div>

      {showForm && (
        <Card>
          <CardHeader>
            <CardTitle>{editingService ? "Edit Service" : "New Service"}</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4 max-w-2xl">
              {formError && (
                <div className="p-3 rounded-md bg-danger/10 border border-danger/30 text-danger text-sm">
                  {formError}
                </div>
              )}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="name">Name</Label>
                  <Input id="name" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="slug">Slug</Label>
                  <Input id="slug" value={formData.slug} onChange={(e) => setFormData({ ...formData, slug: e.target.value })} required />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea id="description" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} rows={3} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="monitoringUrl">Monitoring URL (optional)</Label>
                <Input id="monitoringUrl" type="url" value={formData.monitoringUrl} onChange={(e) => setFormData({ ...formData, monitoringUrl: e.target.value })} placeholder="https://example.com/health" />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="httpMethod">HTTP Method</Label>
                  <Select id="httpMethod" value={formData.httpMethod} onChange={(e) => setFormData({ ...formData, httpMethod: e.target.value })}>
                    <option value="GET">GET</option>
                    <option value="POST">POST</option>
                    <option value="HEAD">HEAD</option>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="expectedStatusCodes">Expected Status Codes</Label>
                  <Input id="expectedStatusCodes" value={formData.expectedStatusCodes} onChange={(e) => setFormData({ ...formData, expectedStatusCodes: e.target.value })} placeholder="200,201,204" />
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="timeoutMs">Timeout (ms)</Label>
                  <Input id="timeoutMs" type="number" value={formData.timeoutMs} onChange={(e) => setFormData({ ...formData, timeoutMs: parseInt(e.target.value) })} min="1000" max="60000" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="intervalSeconds">Interval (seconds)</Label>
                  <Input id="intervalSeconds" type="number" value={formData.intervalSeconds} onChange={(e) => setFormData({ ...formData, intervalSeconds: parseInt(e.target.value) })} min="10" max="3600" />
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="displayOrder">Display Order</Label>
                  <Input id="displayOrder" type="number" value={formData.displayOrder} onChange={(e) => setFormData({ ...formData, displayOrder: parseInt(e.target.value) })} />
                </div>
                <div className="space-y-2 flex items-end">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.isEnabled}
                      onChange={(e) => setFormData({ ...formData, isEnabled: e.target.checked })}
                      className="rounded border-border"
                    />
                    <span className="text-sm">Enabled</span>
                  </label>
                </div>
              </div>
              <div className="flex gap-2">
                <Button type="submit" disabled={formLoading}>
                  {formLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4 mr-2" />}{editingService ? "Update" : "Create"}
                </Button>
                <Button type="button" variant="outline" onClick={() => { setShowForm(false); setEditingService(null); resetForm(); }}>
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
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Slug</TableHead>
                    <TableHead>Monitoring URL</TableHead>
                    <TableHead>Interval</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Order</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {services.map((service) => (
                    <TableRow key={service.id}>
                      <TableCell className="font-medium">{service.name}</TableCell>
                      <TableCell>{service.slug}</TableCell>
                      <TableCell className="text-text-secondary max-w-xs truncate">{service.monitoringUrl || "—"}</TableCell>
                      <TableCell className="text-text-secondary">{service.intervalSeconds}s</TableCell>
                      <TableCell>
                        <Badge variant={service.isEnabled ? "success" : "default"}>
                          {service.isEnabled ? "Enabled" : "Disabled"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-text-secondary">{service.displayOrder}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button variant="ghost" size="icon" onClick={() => handleEdit(service)}><Edit className="h-4 w-4" /></Button>
                          <Button variant="ghost" size="icon" onClick={() => handleDelete(service.id)} className="text-danger hover:text-danger"><Trash2 className="h-4 w-4" /></Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                  {services.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8 text-text-secondary">No services configured</TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}