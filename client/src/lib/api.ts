import { queryClient } from "./queryClient";

const API_BASE = "/api";

export interface NetworkFlow {
  id: string;
  timestamp: string;
  srcIp: string;
  dstIp: string;
  srcPort: number;
  dstPort: number;
  protocol: "TCP" | "UDP" | "ICMP";
  packetCount: number;
  byteCount: number;
  duration: number;
  isAnomaly: boolean;
  anomalyScore: number | null;
  threatType: string | null;
  severity: "low" | "medium" | "high" | "critical" | null;
  reason: string | null;
}

export interface ThreatAlert {
  id: string;
  timestamp: string;
  severity: "low" | "medium" | "high" | "critical";
  type: string;
  title: string;
  description: string;
  flowCount: number | null;
  srcIp: string;
  dstIp: string;
  status: "new" | "acknowledged" | "investigating" | "resolved";
  assignedTo: string | null;
  lastAction: string | null;
  attackPattern: string | null;
  confidence: number | null;
}

export interface FlowStats {
  totalFlows: number;
  totalAnomalies: number;
  highSeverity: number;
  anomaliesByType: Record<string, number>;
}

export async function fetchRecentFlows(limit = 200): Promise<NetworkFlow[]> {
  const res = await fetch(`${API_BASE}/flows/recent?limit=${limit}`);
  if (!res.ok) throw new Error("Failed to fetch flows");
  return res.json();
}

export async function fetchStats(): Promise<FlowStats> {
  const res = await fetch(`${API_BASE}/stats`);
  if (!res.ok) throw new Error("Failed to fetch stats");
  return res.json();
}

export async function fetchAlerts(status?: string): Promise<ThreatAlert[]> {
  const url = status && status !== "all" ? `${API_BASE}/alerts?status=${status}` : `${API_BASE}/alerts`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Failed to fetch alerts");
  return res.json();
}

export async function fetchAlert(id: string): Promise<ThreatAlert> {
  const res = await fetch(`${API_BASE}/alerts/${id}`);
  if (!res.ok) throw new Error("Failed to fetch alert");
  return res.json();
}

export async function updateAlertStatus(id: string, status: string, lastAction?: string): Promise<ThreatAlert> {
  const res = await fetch(`${API_BASE}/alerts/${id}/status`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status, lastAction }),
  });
  if (!res.ok) throw new Error("Failed to update alert");
  queryClient.invalidateQueries({ queryKey: ["alerts"] });
  return res.json();
}

export async function assignAlert(id: string, assignedTo: string): Promise<ThreatAlert> {
  const res = await fetch(`${API_BASE}/alerts/${id}/assign`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ assignedTo }),
  });
  if (!res.ok) throw new Error("Failed to assign alert");
  queryClient.invalidateQueries({ queryKey: ["alerts"] });
  return res.json();
}

export async function executeAction(alertId: string, actionType: string, description: string): Promise<any> {
  const res = await fetch(`${API_BASE}/alerts/${alertId}/actions`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ actionType, description, executedBy: "analyst" }),
  });
  if (!res.ok) throw new Error("Failed to execute action");
  queryClient.invalidateQueries({ queryKey: ["alerts"] });
  return res.json();
}

export async function triggerSimulation(count = 10): Promise<{ generated: number; anomalies: number }> {
  const res = await fetch(`${API_BASE}/simulate?count=${count}`, { method: "POST" });
  if (!res.ok) throw new Error("Failed to simulate");
  queryClient.invalidateQueries({ queryKey: ["flows"] });
  queryClient.invalidateQueries({ queryKey: ["stats"] });
  queryClient.invalidateQueries({ queryKey: ["alerts"] });
  return res.json();
}
