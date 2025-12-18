import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AlertCircle, AlertTriangle, CheckCircle2, Clock, ChevronRight } from "lucide-react";
import type { ThreatAlert } from "@/lib/api";

interface AlertListProps {
  alerts: ThreatAlert[];
  onSelectAlert: (alert: ThreatAlert) => void;
  selectedAlertId?: string;
}

export function AlertsList({ alerts, onSelectAlert, selectedAlertId }: AlertListProps) {
  const [filter, setFilter] = useState<"all" | "new" | "acknowledged" | "investigating">("all");

  const filteredAlerts = filter === "all" ? alerts : alerts.filter(a => a.status === filter);

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case "critical": return <AlertCircle className="h-4 w-4" />;
      case "high": return <AlertTriangle className="h-4 w-4" />;
      case "medium": return <Clock className="h-4 w-4" />;
      case "low": return <CheckCircle2 className="h-4 w-4" />;
      default: return null;
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "critical": return "bg-destructive/20 border-destructive text-destructive";
      case "high": return "bg-yellow-500/20 border-yellow-500 text-yellow-500";
      case "medium": return "bg-blue-500/20 border-blue-500 text-blue-500";
      case "low": return "bg-green-500/20 border-green-500 text-green-500";
      default: return "bg-muted";
    }
  };

  return (
    <Card className="tech-card h-full">
      <CardHeader>
        <CardTitle>Active Threats ({filteredAlerts.length})</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        <div className="flex gap-1 mb-4 flex-wrap">
          {(["all", "new", "acknowledged", "investigating"] as const).map(status => (
            <Button
              key={status}
              size="sm"
              variant={filter === status ? "default" : "outline"}
              onClick={() => setFilter(status)}
              className="text-xs"
            >
              {status === "all" ? "All" : status.charAt(0).toUpperCase() + status.slice(1)}
            </Button>
          ))}
        </div>

        <div className="space-y-2 max-h-[600px] overflow-y-auto">
          {filteredAlerts.length === 0 ? (
            <div className="text-center text-muted-foreground py-8">
              No alerts found
            </div>
          ) : (
            filteredAlerts.map(alert => (
              <div
                key={alert.id}
                onClick={() => onSelectAlert(alert)}
                className={`
                  border cursor-pointer p-3 rounded transition-all hover:bg-muted/50
                  ${selectedAlertId === alert.id ? "border-primary bg-primary/10" : "border-border/50"}
                `}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <Badge variant="outline" className={getSeverityColor(alert.severity)}>
                        {getSeverityIcon(alert.severity)}
                        <span className="ml-1 text-xs uppercase">{alert.severity}</span>
                      </Badge>
                      <div className="text-xs font-mono text-muted-foreground">
                        {new Date(alert.timestamp).toLocaleTimeString()}
                      </div>
                    </div>
                    <div className="font-semibold text-sm line-clamp-1">{alert.title}</div>
                    <div className="text-xs text-muted-foreground line-clamp-1 mt-1">
                      {alert.srcIp} → {alert.dstIp}
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-muted-foreground flex-shrink-0 mt-1" />
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
}
