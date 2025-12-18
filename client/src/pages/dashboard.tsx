import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { StatsCards } from "@/components/dashboard/StatsCards";
import { TrafficTimeSeries } from "@/components/dashboard/TrafficTimeSeries";
import { AnomaliesByTypeChart } from "@/components/dashboard/AnomaliesByTypeChart";
import { AlertsTable } from "@/components/dashboard/AlertsTable";
import { DashboardNav } from "@/components/dashboard/DashboardNav";
import { Shield, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { fetchRecentFlows, fetchStats, triggerSimulation, type NetworkFlow, type FlowStats } from "@/lib/api";

export default function Dashboard() {
  const { data: flows = [], refetch: refetchFlows } = useQuery<NetworkFlow[]>({
    queryKey: ["flows"],
    queryFn: () => fetchRecentFlows(200),
    refetchInterval: 3000,
  });

  const { data: stats = { totalFlows: 0, totalAnomalies: 0, highSeverity: 0, anomaliesByType: {} }, refetch: refetchStats } = useQuery<FlowStats>({
    queryKey: ["stats"],
    queryFn: fetchStats,
    refetchInterval: 3000,
  });

  const handleSimulate = async () => {
    await triggerSimulation(20);
    refetchFlows();
    refetchStats();
  };

  const mappedFlows = flows.map(f => ({
    id: f.id,
    timestamp: new Date(f.timestamp),
    src_ip: f.srcIp,
    dst_ip: f.dstIp,
    src_port: f.srcPort,
    dst_port: f.dstPort,
    protocol: f.protocol as "TCP" | "UDP",
    packet_count: f.packetCount,
    byte_count: f.byteCount,
    duration: f.duration,
    is_anomaly: f.isAnomaly,
    anomaly_score: f.anomalyScore || 0,
    threat_type: f.threatType || undefined,
    severity: f.severity as "low" | "medium" | "high" | undefined,
    reason: f.reason || undefined,
  }));

  return (
    <div className="min-h-screen bg-background p-6 font-sans">
      <DashboardNav />
      
      <div className="max-w-7xl mx-auto space-y-6">
        
        <div className="flex items-center justify-between border-b border-border/50 pb-6">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-primary/20 rounded-lg border border-primary/50">
              <Shield className="h-8 w-8 text-primary animate-pulse" />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-foreground">
                SENTINEL<span className="text-primary">X</span>
              </h1>
              <p className="text-muted-foreground font-mono text-sm">
                Real-Time AI Network Threat Monitor v2.0
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <Button onClick={handleSimulate} variant="outline" size="sm" className="flex items-center gap-2">
              <RefreshCw className="h-4 w-4" />
              Simulate Traffic
            </Button>
            <div className="flex items-center space-x-2">
              <div className="h-2 w-2 rounded-full bg-primary animate-ping" />
              <span className="text-xs font-mono text-primary uppercase">System Online</span>
            </div>
          </div>
        </div>

        <StatsCards stats={stats} />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <TrafficTimeSeries flows={mappedFlows} />
          <AnomaliesByTypeChart stats={stats} />
        </div>

        <AlertsTable flows={mappedFlows} />
      </div>
    </div>
  );
}
