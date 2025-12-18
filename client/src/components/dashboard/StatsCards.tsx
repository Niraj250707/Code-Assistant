import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Activity, ShieldAlert, ShieldCheck } from "lucide-react";

interface StatsProps {
  stats: {
    totalFlows: number;
    totalAnomalies: number;
    highSeverity: number;
  };
}

export function StatsCards({ stats }: StatsProps) {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      <Card className="tech-card border-l-4 border-l-primary">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Flows Analyzed</CardTitle>
          <Activity className="h-4 w-4 text-primary" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold font-mono">{stats.totalFlows.toLocaleString()}</div>
          <p className="text-xs text-muted-foreground">
            +12% from last hour
          </p>
        </CardContent>
      </Card>

      <Card className="tech-card border-l-4 border-l-destructive">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Threats Detected</CardTitle>
          <ShieldAlert className="h-4 w-4 text-destructive" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold font-mono text-destructive">
            {stats.totalAnomalies.toLocaleString()}
          </div>
          <p className="text-xs text-muted-foreground">
            {((stats.totalAnomalies / (stats.totalFlows || 1)) * 100).toFixed(1)}% detection rate
          </p>
        </CardContent>
      </Card>

      <Card className="tech-card border-l-4 border-l-yellow-500">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">High Severity Alerts</CardTitle>
          <ShieldCheck className="h-4 w-4 text-yellow-500" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold font-mono text-yellow-500">
            {stats.highSeverity.toLocaleString()}
          </div>
          <p className="text-xs text-muted-foreground">
            Requires immediate attention
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
