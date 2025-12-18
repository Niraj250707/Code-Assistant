import { useSimulator } from "@/lib/mock-data";
import { StatsCards } from "@/components/dashboard/StatsCards";
import { TrafficTimeSeries } from "@/components/dashboard/TrafficTimeSeries";
import { AnomaliesByTypeChart } from "@/components/dashboard/AnomaliesByTypeChart";
import { AlertsTable } from "@/components/dashboard/AlertsTable";
import { DashboardNav } from "@/components/dashboard/DashboardNav";
import { Shield } from "lucide-react";

export default function Dashboard() {
  const { flows, stats } = useSimulator();

  return (
    <div className="min-h-screen bg-background p-6 font-sans">
      <DashboardNav />
      
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Header */}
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
                Real-Time AI Network Threat Monitor v1.0.4
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <div className="h-2 w-2 rounded-full bg-primary animate-ping" />
            <span className="text-xs font-mono text-primary uppercase">System Online</span>
          </div>
        </div>

        {/* Stats */}
        <StatsCards stats={stats} />

        {/* Charts Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <TrafficTimeSeries flows={flows} />
          <AnomaliesByTypeChart stats={stats} />
        </div>

        {/* Table */}
        <AlertsTable flows={flows} />
      </div>
    </div>
  );
}
