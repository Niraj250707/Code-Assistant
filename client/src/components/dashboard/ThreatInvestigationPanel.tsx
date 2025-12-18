import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { executeAction } from "@/lib/api";
import { AlertCircle, AlertTriangle, CheckCircle2, Clock, User, FileText, Play, Lock, HardDrive, Zap, Share2 } from "lucide-react";
import { toast } from "sonner";

interface ThreatAlertForPanel {
  id: string;
  timestamp: Date;
  severity: "critical" | "high" | "medium" | "low";
  type: string;
  title: string;
  description: string;
  flowCount: number;
  srcIp: string;
  dstIp: string;
  status: "new" | "acknowledged" | "investigating" | "resolved";
  assignedTo?: string;
  lastAction?: string;
  attackPattern: string;
  confidence: number;
  relatedAlerts: string[];
}

const remediationActions = [
  {
    id: "action-block-ip",
    title: "Block Source IP",
    description: "Add source IP to firewall blocklist",
    risk: "low",
    estimatedTime: "2 minutes"
  },
  {
    id: "action-isolate-host",
    title: "Isolate Host from Network",
    description: "Disconnect compromised host from network",
    risk: "medium",
    estimatedTime: "5 minutes"
  },
  {
    id: "action-kill-process",
    title: "Terminate Suspicious Process",
    description: "Kill running process on affected host",
    risk: "medium",
    estimatedTime: "3 minutes"
  },
  {
    id: "action-snapshot",
    title: "Forensic Snapshot",
    description: "Create memory dump for forensic analysis",
    risk: "low",
    estimatedTime: "10 minutes"
  },
  {
    id: "action-escalate",
    title: "Escalate to IR Team",
    description: "Send to Incident Response team",
    risk: "low",
    estimatedTime: "1 minute"
  },
];

interface InvestigationPanelProps {
  alert: ThreatAlertForPanel;
  onStatusChange: (newStatus: ThreatAlertForPanel["status"]) => void;
  onAssign: (analyst: string) => void;
}

export function ThreatInvestigationPanel({ alert, onStatusChange, onAssign }: InvestigationPanelProps) {
  const [selectedActions, setSelectedActions] = useState<string[]>([]);
  const [executing, setExecuting] = useState(false);

  const handleActionExecute = async (actionId: string) => {
    setExecuting(true);
    const action = remediationActions.find(a => a.id === actionId);
    
    try {
      await executeAction(alert.id, actionId, action?.title || "Action executed");
      setSelectedActions(prev => 
        prev.includes(actionId) ? prev.filter(a => a !== actionId) : [...prev, actionId]
      );
      toast.success(`Action executed: ${action?.title}`, {
        description: `Estimated time: ${action?.estimatedTime}`,
      });
    } catch (error) {
      toast.error("Failed to execute action");
    } finally {
      setExecuting(false);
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

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case "critical": return <AlertCircle className="h-4 w-4" />;
      case "high": return <AlertTriangle className="h-4 w-4" />;
      case "medium": return <Clock className="h-4 w-4" />;
      case "low": return <CheckCircle2 className="h-4 w-4" />;
      default: return null;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "new": return "bg-red-500/20 border-red-500 text-red-500";
      case "acknowledged": return "bg-yellow-500/20 border-yellow-500 text-yellow-500";
      case "investigating": return "bg-blue-500/20 border-blue-500 text-blue-500";
      case "resolved": return "bg-green-500/20 border-green-500 text-green-500";
      default: return "bg-muted";
    }
  };

  return (
    <div className="space-y-4">
      <Card className="tech-card">
        <CardHeader>
          <div className="flex items-start justify-between">
            <div>
              <CardTitle className="text-xl">{alert.title}</CardTitle>
              <p className="text-sm text-muted-foreground mt-1">{alert.description}</p>
            </div>
            <Badge className={`${getSeverityColor(alert.severity)}`}>
              {getSeverityIcon(alert.severity)}
              <span className="ml-1 uppercase">{alert.severity}</span>
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="border-l border-border/50 pl-4">
              <div className="text-muted-foreground">Attack Type</div>
              <div className="font-mono font-semibold">{alert.type}</div>
            </div>
            <div className="border-l border-border/50 pl-4">
              <div className="text-muted-foreground">Confidence Score</div>
              <div className="font-mono font-semibold text-primary">{(alert.confidence * 100).toFixed(0)}%</div>
            </div>
            <div className="border-l border-border/50 pl-4">
              <div className="text-muted-foreground">Source IP</div>
              <div className="font-mono font-semibold">{alert.srcIp}</div>
            </div>
            <div className="border-l border-border/50 pl-4">
              <div className="text-muted-foreground">Destination IP</div>
              <div className="font-mono font-semibold">{alert.dstIp}</div>
            </div>
            <div className="border-l border-border/50 pl-4">
              <div className="text-muted-foreground">Flow Count</div>
              <div className="font-mono font-semibold">{alert.flowCount.toLocaleString()}</div>
            </div>
            <div className="border-l border-border/50 pl-4">
              <div className="text-muted-foreground">Status</div>
              <Badge variant="outline" className={`mt-1 ${getStatusColor(alert.status)}`}>
                {alert.status.charAt(0).toUpperCase() + alert.status.slice(1)}
              </Badge>
            </div>
          </div>

          <div className="bg-muted/30 border border-border/50 rounded p-4 text-sm">
            <div className="font-semibold mb-2 flex items-center gap-2">
              <FileText className="h-4 w-4" />
              Attack Pattern Analysis
            </div>
            <p className="text-muted-foreground">{alert.attackPattern || "Analysis pending..."}</p>
          </div>

          {alert.lastAction && (
            <div className="bg-blue-500/10 border border-blue-500/50 rounded p-4 text-sm">
              <div className="font-semibold mb-2 text-blue-400">Last Investigation Action</div>
              <p className="text-blue-100">{alert.lastAction}</p>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="tech-card">
        <CardHeader>
          <CardTitle className="text-base">Alert Management</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex gap-2">
            <Button
              variant={alert.status === "new" ? "default" : "outline"}
              size="sm"
              onClick={() => onStatusChange("acknowledged")}
              className="flex-1 text-xs"
            >
              Acknowledge
            </Button>
            <Button
              variant={alert.status === "investigating" ? "default" : "outline"}
              size="sm"
              onClick={() => onStatusChange("investigating")}
              className="flex-1 text-xs"
            >
              Investigate
            </Button>
            <Button
              variant={alert.status === "resolved" ? "default" : "outline"}
              size="sm"
              onClick={() => onStatusChange("resolved")}
              className="flex-1 text-xs"
            >
              Resolve
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card className="tech-card">
        <CardHeader>
          <CardTitle className="text-base">Remediation Actions</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {remediationActions.map(action => (
            <div
              key={action.id}
              className="border border-border/50 rounded p-3 hover:bg-muted/50 transition-colors cursor-pointer"
              onClick={() => handleActionExecute(action.id)}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="font-semibold text-sm flex items-center gap-2">
                    {action.id === "action-block-ip" && <Lock className="h-4 w-4 text-cyan-500" />}
                    {action.id === "action-isolate-host" && <HardDrive className="h-4 w-4 text-yellow-500" />}
                    {action.id === "action-kill-process" && <Zap className="h-4 w-4 text-red-500" />}
                    {action.id === "action-snapshot" && <FileText className="h-4 w-4 text-blue-500" />}
                    {action.id === "action-escalate" && <Share2 className="h-4 w-4 text-purple-500" />}
                    {action.title}
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">{action.description}</div>
                  <div className="text-xs text-muted-foreground mt-1">
                    Risk: <span className={action.risk === "low" ? "text-green-500" : "text-yellow-500"}>{action.risk}</span> • {action.estimatedTime}
                  </div>
                </div>
                <div className="flex items-center gap-2 ml-2">
                  {selectedActions.includes(action.id) ? (
                    <CheckCircle2 className="h-5 w-5 text-green-500" />
                  ) : (
                    <Play className="h-5 w-5 text-muted-foreground group-hover:text-cyan-500" />
                  )}
                </div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
