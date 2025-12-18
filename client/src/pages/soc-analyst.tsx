import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Shield, RefreshCw } from "lucide-react";
import { AlertsList } from "@/components/dashboard/AlertsList";
import { ThreatInvestigationPanel } from "@/components/dashboard/ThreatInvestigationPanel";
import { NetworkTopology } from "@/components/dashboard/NetworkTopology";
import { AlertNotificationSystem } from "@/components/dashboard/AlertNotification";
import { DashboardNav } from "@/components/dashboard/DashboardNav";
import { Button } from "@/components/ui/button";
import { fetchAlerts, updateAlertStatus, assignAlert, triggerSimulation, type ThreatAlert } from "@/lib/api";
import { queryClient } from "@/lib/queryClient";

export default function SOCAnalystDashboard() {
  const [selectedAlertId, setSelectedAlertId] = useState<string | null>(null);

  const { data: alerts = [], refetch: refetchAlerts } = useQuery<ThreatAlert[]>({
    queryKey: ["alerts"],
    queryFn: () => fetchAlerts(),
    refetchInterval: 5000,
  });

  const selectedAlert = alerts.find(a => a.id === selectedAlertId) || alerts[0] || null;

  useEffect(() => {
    if (!selectedAlertId && alerts.length > 0) {
      setSelectedAlertId(alerts[0].id);
    }
  }, [alerts, selectedAlertId]);

  const handleStatusChange = async (newStatus: ThreatAlert["status"]) => {
    if (!selectedAlert) return;
    await updateAlertStatus(selectedAlert.id, newStatus);
    refetchAlerts();
  };

  const handleAssign = async (analyst: string) => {
    if (!selectedAlert) return;
    await assignAlert(selectedAlert.id, analyst);
    refetchAlerts();
  };

  const handleSimulate = async () => {
    await triggerSimulation(30);
    refetchAlerts();
  };

  const mappedAlert = selectedAlert ? {
    id: selectedAlert.id,
    timestamp: new Date(selectedAlert.timestamp),
    severity: selectedAlert.severity,
    type: selectedAlert.type,
    title: selectedAlert.title,
    description: selectedAlert.description,
    flowCount: selectedAlert.flowCount || 0,
    srcIp: selectedAlert.srcIp,
    dstIp: selectedAlert.dstIp,
    status: selectedAlert.status,
    assignedTo: selectedAlert.assignedTo || undefined,
    lastAction: selectedAlert.lastAction || undefined,
    attackPattern: selectedAlert.attackPattern || "",
    confidence: selectedAlert.confidence || 0.5,
    relatedAlerts: [],
  } : null;

  return (
    <div className="min-h-screen bg-background p-6 font-sans">
      <DashboardNav />
      <AlertNotificationSystem />
      
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between border-b border-border/50 pb-6">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-destructive/20 rounded-lg border border-destructive/50">
              <Shield className="h-8 w-8 text-destructive" />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-foreground">
                SOC <span className="text-destructive">ANALYST</span> CENTER
              </h1>
              <p className="text-muted-foreground font-mono text-sm">
                Threat Investigation & Response Portal
              </p>
            </div>
          </div>
          <Button onClick={handleSimulate} variant="outline" size="sm" className="flex items-center gap-2">
            <RefreshCw className="h-4 w-4" />
            Generate Threats
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="lg:col-span-1">
            <AlertsList 
              alerts={alerts}
              onSelectAlert={(alert) => setSelectedAlertId(alert.id)}
              selectedAlertId={selectedAlertId || undefined}
            />
          </div>

          <div className="lg:col-span-2 space-y-4">
            {mappedAlert ? (
              <ThreatInvestigationPanel
                alert={mappedAlert}
                onStatusChange={handleStatusChange}
                onAssign={handleAssign}
              />
            ) : (
              <div className="flex items-center justify-center h-96 border border-border/50 rounded-lg">
                <div className="text-center">
                  <p className="text-muted-foreground">No threats detected yet</p>
                  <Button onClick={handleSimulate} className="mt-4">Generate Test Threats</Button>
                </div>
              </div>
            )}
          </div>

          <div className="lg:col-span-1">
            <NetworkTopology />
          </div>
        </div>
      </div>
    </div>
  );
}
