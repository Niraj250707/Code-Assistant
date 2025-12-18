import { useState } from "react";
import { Shield } from "lucide-react";
import { AlertsList } from "@/components/dashboard/AlertsList";
import { ThreatInvestigationPanel } from "@/components/dashboard/ThreatInvestigationPanel";
import { NetworkTopology } from "@/components/dashboard/NetworkTopology";
import { AlertNotificationSystem } from "@/components/dashboard/AlertNotification";
import { mockThreats, ThreatAlert } from "@/lib/threat-data";

export default function SOCAnalystDashboard() {
  const [selectedAlert, setSelectedAlert] = useState<ThreatAlert | null>(mockThreats[0]);
  const [alerts, setAlerts] = useState(mockThreats);

  const handleStatusChange = (newStatus: ThreatAlert["status"]) => {
    if (!selectedAlert) return;
    
    const updatedAlerts = alerts.map(a =>
      a.id === selectedAlert.id ? { ...a, status: newStatus } : a
    );
    setAlerts(updatedAlerts);
    
    const updatedAlert = updatedAlerts.find(a => a.id === selectedAlert.id);
    if (updatedAlert) {
      setSelectedAlert(updatedAlert);
    }
  };

  const handleAssign = (analyst: string) => {
    if (!selectedAlert) return;
    
    const updatedAlerts = alerts.map(a =>
      a.id === selectedAlert.id ? { ...a, assignedTo: analyst } : a
    );
    setAlerts(updatedAlerts);
    
    const updatedAlert = updatedAlerts.find(a => a.id === selectedAlert.id);
    if (updatedAlert) {
      setSelectedAlert(updatedAlert);
    }
  };

  return (
    <div className="min-h-screen bg-background p-6 font-sans">
      <AlertNotificationSystem />
      
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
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
        </div>

        {/* Main Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Alerts List - Left Sidebar */}
          <div className="lg:col-span-1">
            <AlertsList 
              onSelectAlert={setSelectedAlert}
              selectedAlertId={selectedAlert?.id}
            />
          </div>

          {/* Investigation Panel - Main Content */}
          <div className="lg:col-span-2 space-y-4">
            {selectedAlert ? (
              <ThreatInvestigationPanel
                alert={selectedAlert}
                onStatusChange={handleStatusChange}
                onAssign={handleAssign}
              />
            ) : (
              <div className="flex items-center justify-center h-96 border border-border/50 rounded-lg">
                <div className="text-center">
                  <p className="text-muted-foreground">Select an alert to investigate</p>
                </div>
              </div>
            )}
          </div>

          {/* Network Topology - Right Sidebar */}
          <div className="lg:col-span-1">
            <NetworkTopology />
          </div>
        </div>
      </div>
    </div>
  );
}
