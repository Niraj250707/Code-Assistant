import { useState, useEffect } from "react";
import { AlertCircle, AlertTriangle, CheckCircle2, Bell, X } from "lucide-react";
import { ThreatAlert } from "@/lib/threat-data";

interface ToastNotification {
  id: string;
  alert: ThreatAlert;
  show: boolean;
}

export function AlertNotificationSystem() {
  const [notifications, setNotifications] = useState<ToastNotification[]>([]);

  useEffect(() => {
    const interval = setInterval(() => {
      if (Math.random() > 0.7) {
        const severities = ["critical", "high", "medium"] as const;
        const types = ["DDoS", "Exfiltration", "Scan", "Brute Force"];
        
        const alert: ThreatAlert = {
          id: `alert-${Date.now()}`,
          timestamp: new Date(),
          severity: severities[Math.floor(Math.random() * severities.length)],
          type: types[Math.floor(Math.random() * types.length)],
          title: `New ${types[Math.floor(Math.random() * types.length)]} Attack Detected`,
          description: "New security event requires analyst attention",
          flowCount: Math.floor(Math.random() * 2000),
          srcIp: `${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`,
          dstIp: `10.0.0.${Math.floor(Math.random() * 255)}`,
          status: "new",
          attackPattern: "Anomalous behavior pattern detected",
          confidence: 0.75 + Math.random() * 0.25,
          relatedAlerts: [],
        };

        const notification: ToastNotification = {
          id: alert.id,
          alert,
          show: true,
        };

        setNotifications(prev => [...prev, notification].slice(-5));

        setTimeout(() => {
          setNotifications(prev =>
            prev.map(n => n.id === alert.id ? { ...n, show: false } : n)
          );
        }, 6000);
      }
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="fixed top-4 right-4 z-50 space-y-2 pointer-events-none">
      {notifications.map(({ alert, show }) => (
        <div
          key={alert.id}
          className={`
            pointer-events-auto p-4 rounded-lg backdrop-blur-md border
            transform transition-all duration-300
            ${show ? "translate-x-0 opacity-100" : "translate-x-96 opacity-0"}
            ${alert.severity === "critical" ? "bg-destructive/20 border-destructive text-destructive" : ""}
            ${alert.severity === "high" ? "bg-yellow-500/20 border-yellow-500 text-yellow-500" : ""}
            ${alert.severity === "medium" ? "bg-blue-500/20 border-blue-500 text-blue-500" : ""}
            ${alert.severity === "low" ? "bg-green-500/20 border-green-500 text-green-500" : ""}
            max-w-sm
          `}
        >
          <div className="flex items-start gap-3">
            <div className="pt-1">
              {alert.severity === "critical" && <AlertCircle className="h-5 w-5 animate-pulse" />}
              {alert.severity === "high" && <AlertTriangle className="h-5 w-5" />}
              {alert.severity === "medium" && <Bell className="h-5 w-5" />}
              {alert.severity === "low" && <CheckCircle2 className="h-5 w-5" />}
            </div>
            <div className="flex-1">
              <div className="font-semibold text-sm">{alert.title}</div>
              <div className="text-xs opacity-75 mt-1">{alert.type} • {alert.flowCount} flows</div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
