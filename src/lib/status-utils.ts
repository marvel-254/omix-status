export type ServiceStatus =
  | "operational"
  | "degraded"
  | "partial_outage"
  | "major_outage"
  | "maintenance"
  | "unknown";

export type OverallStatus =
  | "all_operational"
  | "partial_outage"
  | "major_outage"
  | "degraded_performance"
  | "scheduled_maintenance";

export interface ServiceWithData {
  id: string;
  name: string;
  slug: string;
  status: ServiceStatus;
  history?: Array<{ date: string; status: string }>;
  [key: string]: unknown;
}

export interface Incident {
  id: string;
  severity: string;
  status: string;
  services: Array<{ service: { id: string } }>;
}

export interface MaintenanceWindow {
  id: string;
  status: string;
  startsAt: Date;
  endsAt: Date;
  services: Array<{ service: { id: string } }>;
}

export function calculateOverallStatus(
  services: ServiceWithData[],
  activeIncidents: Incident[],
  maintenanceWindows: MaintenanceWindow[]
): OverallStatus {
  const now = new Date();

  // Check for active maintenance
  const activeMaintenance = maintenanceWindows.filter(
    (m) => m.status === "IN_PROGRESS" || (m.status === "SCHEDULED" && m.startsAt <= now && m.endsAt >= now)
  );

  if (activeMaintenance.length > 0) {
    return "scheduled_maintenance";
  }

  // Check for active incidents
  const criticalIncidents = activeIncidents.filter((i) => i.severity === "CRITICAL");
  const majorIncidents = activeIncidents.filter((i) => i.severity === "MAJOR");
  const minorIncidents = activeIncidents.filter((i) => i.severity === "MINOR");

  if (criticalIncidents.length > 0) {
    return "major_outage";
  }

  if (majorIncidents.length > 0) {
    return "partial_outage";
  }

  // Check service statuses
  const statuses = services.map((s) => s.status);
  const hasMajorOutage = statuses.includes("major_outage");
  const hasPartialOutage = statuses.includes("partial_outage");
  const hasDegraded = statuses.includes("degraded");
  const hasUnknown = statuses.some((s) => s === "unknown");
  const allOperational = statuses.every((s) => s === "operational");

  if (hasMajorOutage) return "major_outage";
  if (hasPartialOutage) return "partial_outage";
  if (hasDegraded) return "degraded_performance";
  if (hasUnknown && !allOperational) return "degraded_performance";
  if (allOperational) return "all_operational";

  return "degraded_performance";
}

export function getServiceStatusFromChecks(
  checks: Array<{ status: string; checkedAt: Date }>,
  failureThreshold: number = 3,
  recoveryThreshold: number = 2
): ServiceStatus {
  if (checks.length === 0) return "unknown";

  const sortedChecks = [...checks].sort((a, b) => b.checkedAt.getTime() - a.checkedAt.getTime());

  let consecutiveFailures = 0;
  let consecutiveSuccesses = 0;

  for (const check of sortedChecks) {
    if (check.status === "SUCCESS") {
      consecutiveSuccesses++;
      consecutiveFailures = 0;
      if (consecutiveSuccesses >= recoveryThreshold) {
        return "operational";
      }
    } else {
      consecutiveFailures++;
      consecutiveSuccesses = 0;
      if (consecutiveFailures >= failureThreshold) {
        return "major_outage";
      }
    }
  }

  // If we have some failures but not enough for threshold
  if (consecutiveFailures > 0) {
    return "degraded";
  }

  return "operational";
}
