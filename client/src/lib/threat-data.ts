export interface ThreatAlert {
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

export interface NetworkNode {
  id: string;
  label: string;
  type: "internal" | "external" | "compromised" | "compromised_suspected";
  ip: string;
  x: number;
  y: number;
}

export interface NetworkEdge {
  source: string;
  target: string;
  flows: number;
  bytes: number;
  anomaly: boolean;
}

export const mockThreats: ThreatAlert[] = [
  {
    id: "alert-001",
    timestamp: new Date(Date.now() - 120000),
    severity: "critical",
    type: "DDoS Attack",
    title: "Potential DDoS Attack Detected",
    description: "High volume of traffic detected from multiple source IPs to destination 10.0.0.5 on port 80",
    flowCount: 1247,
    srcIp: "Multiple (202.x.x.x, 203.x.x.x, 204.x.x.x)",
    dstIp: "10.0.0.5",
    status: "new",
    attackPattern: "SYN flood pattern detected with 98% confidence",
    confidence: 0.98,
    relatedAlerts: ["alert-003", "alert-005"],
  },
  {
    id: "alert-002",
    timestamp: new Date(Date.now() - 240000),
    severity: "high",
    type: "Data Exfiltration",
    title: "Suspicious Outbound Data Transfer",
    description: "Large volume of data being transferred from internal host 10.0.0.25 to external IP 185.220.101.45",
    flowCount: 342,
    srcIp: "10.0.0.25",
    dstIp: "185.220.101.45",
    status: "acknowledged",
    assignedTo: "analyst-john",
    lastAction: "Checked employee activity - unauthorized access suspected",
    attackPattern: "C2 beacon pattern with potential exfiltration",
    confidence: 0.85,
    relatedAlerts: ["alert-004"],
  },
  {
    id: "alert-003",
    timestamp: new Date(Date.now() - 480000),
    severity: "medium",
    type: "Port Scan",
    title: "Network Reconnaissance Activity",
    description: "Scanning activity detected from 192.168.1.105 to multiple ports",
    flowCount: 156,
    srcIp: "192.168.1.105",
    dstIp: "10.0.0.0/24",
    status: "investigating",
    assignedTo: "analyst-jane",
    lastAction: "Isolating source IP for further analysis",
    attackPattern: "Sequential port scanning behavior",
    confidence: 0.76,
    relatedAlerts: [],
  },
];

export const networkNodes: NetworkNode[] = [
  { id: "internal-1", label: "Web Server", type: "internal", ip: "10.0.0.5", x: 150, y: 100 },
  { id: "internal-2", label: "DB Server", type: "internal", ip: "10.0.0.10", x: 150, y: 300 },
  { id: "internal-3", label: "Workstation", type: "compromised_suspected", ip: "10.0.0.25", x: 300, y: 200 },
  { id: "internal-4", label: "Admin Host", type: "internal", ip: "10.0.0.1", x: 50, y: 150 },
  { id: "external-1", label: "Attacker C2", type: "external", ip: "185.220.101.45", x: 450, y: 200 },
  { id: "external-2", label: "Botnet", type: "external", ip: "Various", x: 600, y: 100 },
];

export const networkEdges: NetworkEdge[] = [
  { source: "internal-1", target: "internal-2", flows: 890, bytes: 5000000, anomaly: false },
  { source: "internal-3", target: "external-1", flows: 342, bytes: 12000000, anomaly: true },
  { source: "external-2", target: "internal-1", flows: 1247, bytes: 890000, anomaly: true },
];

export const remediationActions = [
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
