import { useState, useEffect, useCallback, useRef } from "react";
import { format } from "date-fns";

export interface NetworkFlow {
  id: string;
  timestamp: Date;
  src_ip: string;
  dst_ip: string;
  src_port: number;
  dst_port: number;
  protocol: "TCP" | "UDP";
  packet_count: number;
  byte_count: number;
  duration: number;
  is_anomaly: boolean;
  anomaly_score: number;
  threat_type?: string;
  severity?: "low" | "medium" | "high";
  reason?: string;
}

const COMMON_PORTS = [80, 443, 22, 53, 8080, 3000, 5432, 21, 25];
const THREAT_TYPES = [
  "Possible port scan",
  "Potential DDoS",
  "Suspicious data exfiltration",
  "Suspicious rare port",
  "Generic anomaly",
] as const;

function randomIP(isPrivate = false) {
  if (isPrivate) return `192.168.1.${Math.floor(Math.random() * 255)}`;
  return `${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`;
}

function generateFlow(): NetworkFlow {
  const isAnomaly = Math.random() < 0.15; // 15% chance of anomaly
  const now = new Date();
  
  let flow: Partial<NetworkFlow> = {
    id: Math.random().toString(36).substring(7),
    timestamp: now,
    protocol: Math.random() > 0.3 ? "TCP" : "UDP",
    duration: Math.random() * 10,
  };

  if (isAnomaly) {
    const threatType = THREAT_TYPES[Math.floor(Math.random() * THREAT_TYPES.length)];
    flow.is_anomaly = true;
    flow.threat_type = threatType;
    flow.anomaly_score = -0.5 - Math.random() * 0.5; // Negative score for IsolationForest anomalies usually

    switch (threatType) {
      case "Possible port scan":
        flow.src_ip = "192.168.1.105"; // Attacker
        flow.dst_ip = randomIP(true);
        flow.src_port = Math.floor(Math.random() * 60000) + 1024;
        flow.dst_port = Math.floor(Math.random() * 1000) + 1; // Scanning low ports
        flow.packet_count = Math.floor(Math.random() * 5) + 1;
        flow.byte_count = flow.packet_count * 64;
        flow.severity = "medium";
        flow.reason = "Rapid connection attempts to multiple ports";
        break;
      case "Potential DDoS":
        flow.src_ip = randomIP(); // Random botnet IP
        flow.dst_ip = "10.0.0.5"; // Victim
        flow.src_port = Math.floor(Math.random() * 60000);
        flow.dst_port = 80;
        flow.packet_count = Math.floor(Math.random() * 1000) + 500;
        flow.byte_count = flow.packet_count * 1500;
        flow.severity = "high";
        flow.reason = "Abnormal volume of traffic to single destination";
        break;
      case "Suspicious data exfiltration":
        flow.src_ip = "10.0.0.25"; // Compromised internal host
        flow.dst_ip = randomIP(); // External command server
        flow.src_port = Math.floor(Math.random() * 60000);
        flow.dst_port = 443;
        flow.packet_count = Math.floor(Math.random() * 500) + 100;
        flow.byte_count = Math.floor(Math.random() * 10000000) + 5000000; // Large upload
        flow.duration = Math.random() * 300 + 60; // Long duration
        flow.severity = "high";
        flow.reason = "Large outbound data transfer to unknown IP";
        break;
      case "Suspicious rare port":
        flow.src_ip = randomIP(true);
        flow.dst_ip = randomIP(true);
        flow.src_port = Math.floor(Math.random() * 60000);
        flow.dst_port = 31337; // Hacker port
        flow.packet_count = Math.floor(Math.random() * 20) + 10;
        flow.byte_count = flow.packet_count * 100;
        flow.severity = "medium";
        flow.reason = "Traffic on non-standard port 31337";
        break;
      case "Generic anomaly":
      default:
        flow.src_ip = randomIP(true);
        flow.dst_ip = randomIP();
        flow.src_port = Math.floor(Math.random() * 60000);
        flow.dst_port = Math.floor(Math.random() * 60000);
        flow.packet_count = Math.floor(Math.random() * 100);
        flow.byte_count = Math.floor(Math.random() * 5000);
        flow.severity = "low";
        flow.reason = "Deviation from baseline traffic patterns";
        break;
    }
  } else {
    // Normal traffic
    flow.is_anomaly = false;
    flow.anomaly_score = 0.5 + Math.random() * 0.5;
    flow.src_ip = randomIP(true);
    flow.dst_ip = randomIP();
    flow.src_port = Math.floor(Math.random() * 60000) + 1024;
    flow.dst_port = COMMON_PORTS[Math.floor(Math.random() * COMMON_PORTS.length)];
    flow.packet_count = Math.floor(Math.random() * 50) + 5;
    flow.byte_count = flow.packet_count * (Math.random() * 500 + 64);
  }

  return flow as NetworkFlow;
}

export function useSimulator() {
  const [flows, setFlows] = useState<NetworkFlow[]>([]);
  const [stats, setStats] = useState({
    totalFlows: 0,
    totalAnomalies: 0,
    highSeverity: 0,
    anomaliesByType: {} as Record<string, number>,
  });
  
  const MAX_FLOWS = 200;

  useEffect(() => {
    const interval = setInterval(() => {
      const newFlow = generateFlow();
      
      setFlows(prev => {
        const updated = [newFlow, ...prev].slice(0, MAX_FLOWS);
        return updated;
      });

      setStats(prev => {
        const newStats = { ...prev };
        newStats.totalFlows++;
        
        if (newFlow.is_anomaly) {
          newStats.totalAnomalies++;
          if (newFlow.severity === "high") {
            newStats.highSeverity++;
          }
          if (newFlow.threat_type) {
            newStats.anomaliesByType[newFlow.threat_type] = (newStats.anomaliesByType[newFlow.threat_type] || 0) + 1;
          }
        }
        return newStats;
      });

    }, 1500); // New flow every 1.5s

    return () => clearInterval(interval);
  }, []);

  return { flows, stats };
}
