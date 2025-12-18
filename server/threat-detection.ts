import type { InsertNetworkFlow } from "@shared/schema";

const COMMON_PORTS = [80, 443, 22, 53, 8080, 3000, 5432, 21, 25, 110, 143, 993, 995, 3389];

interface DetectionResult {
  isAnomaly: boolean;
  anomalyScore: number;
  threatType?: string;
  severity?: "low" | "medium" | "high" | "critical";
  reason?: string;
}

const recentFlowsCache: Map<string, { count: number; ports: Set<number>; timestamp: number }> = new Map();

function isPrivateIP(ip: string): boolean {
  if (ip.startsWith("10.") || ip.startsWith("192.168.") || ip.startsWith("172.")) return true;
  return false;
}

function cleanupCache() {
  const now = Date.now();
  const entries = Array.from(recentFlowsCache.entries());
  for (const [key, value] of entries) {
    if (now - value.timestamp > 60000) {
      recentFlowsCache.delete(key);
    }
  }
}

export function detectThreats(flow: Omit<InsertNetworkFlow, "isAnomaly" | "anomalyScore" | "threatType" | "severity" | "reason">): DetectionResult {
  cleanupCache();
  
  const srcKey = flow.srcIp;
  const dstKey = flow.dstIp;
  
  if (!recentFlowsCache.has(srcKey)) {
    recentFlowsCache.set(srcKey, { count: 0, ports: new Set(), timestamp: Date.now() });
  }
  const srcStats = recentFlowsCache.get(srcKey)!;
  srcStats.count++;
  srcStats.ports.add(flow.dstPort);
  srcStats.timestamp = Date.now();

  let anomalyScore = 0;
  let threatType: string | undefined;
  let severity: "low" | "medium" | "high" | "critical" | undefined;
  let reason: string | undefined;

  if (srcStats.ports.size > 20 && flow.byteCount < 500) {
    anomalyScore = 0.85;
    threatType = "Possible port scan";
    severity = "medium";
    reason = `Source IP ${flow.srcIp} scanned ${srcStats.ports.size} ports with minimal data transfer`;
  }
  else if (flow.packetCount > 500 && flow.byteCount > 500000) {
    anomalyScore = 0.95;
    threatType = "Potential DDoS";
    severity = "critical";
    reason = `High volume traffic: ${flow.packetCount} packets, ${(flow.byteCount / 1000000).toFixed(2)}MB to ${flow.dstIp}`;
  }
  else if (isPrivateIP(flow.srcIp) && !isPrivateIP(flow.dstIp) && flow.byteCount > 5000000 && flow.duration > 60) {
    anomalyScore = 0.9;
    threatType = "Suspicious data exfiltration";
    severity = "high";
    reason = `Large outbound transfer: ${(flow.byteCount / 1000000).toFixed(2)}MB from internal ${flow.srcIp} to external ${flow.dstIp}`;
  }
  else if (!COMMON_PORTS.includes(flow.dstPort) && flow.dstPort > 1024 && flow.byteCount > 10000) {
    anomalyScore = 0.7;
    threatType = "Suspicious rare port";
    severity = "low";
    reason = `Traffic on non-standard port ${flow.dstPort} with ${flow.byteCount} bytes`;
  }
  else if (flow.packetCount > 100 && flow.duration < 1) {
    anomalyScore = 0.75;
    threatType = "Generic anomaly";
    severity = "medium";
    reason = `Burst traffic pattern: ${flow.packetCount} packets in ${flow.duration.toFixed(2)}s`;
  }

  const isAnomaly = anomalyScore > 0.6;

  return {
    isAnomaly,
    anomalyScore: isAnomaly ? anomalyScore : Math.random() * 0.3,
    threatType: isAnomaly ? threatType : undefined,
    severity: isAnomaly ? severity : undefined,
    reason: isAnomaly ? reason : undefined,
  };
}

export function generateSyntheticFlow(): Omit<InsertNetworkFlow, "isAnomaly" | "anomalyScore" | "threatType" | "severity" | "reason"> {
  const isAttack = Math.random() < 0.15;
  
  if (isAttack) {
    const attackType = Math.floor(Math.random() * 4);
    
    switch (attackType) {
      case 0:
        return {
          timestamp: new Date(),
          srcIp: "192.168.1.105",
          dstIp: `10.0.0.${Math.floor(Math.random() * 255)}`,
          srcPort: Math.floor(Math.random() * 60000) + 1024,
          dstPort: Math.floor(Math.random() * 1000) + 1,
          protocol: "TCP",
          packetCount: Math.floor(Math.random() * 5) + 1,
          byteCount: Math.floor(Math.random() * 300) + 64,
          duration: Math.random() * 0.5,
        };
      case 1:
        return {
          timestamp: new Date(),
          srcIp: `${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`,
          dstIp: "10.0.0.5",
          srcPort: Math.floor(Math.random() * 60000),
          dstPort: 80,
          protocol: "TCP",
          packetCount: Math.floor(Math.random() * 1000) + 500,
          byteCount: Math.floor(Math.random() * 1000000) + 500000,
          duration: Math.random() * 2,
        };
      case 2:
        return {
          timestamp: new Date(),
          srcIp: "10.0.0.25",
          dstIp: `185.220.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`,
          srcPort: Math.floor(Math.random() * 60000),
          dstPort: 443,
          protocol: "TCP",
          packetCount: Math.floor(Math.random() * 500) + 100,
          byteCount: Math.floor(Math.random() * 10000000) + 5000000,
          duration: Math.random() * 300 + 60,
        };
      case 3:
      default:
        return {
          timestamp: new Date(),
          srcIp: `192.168.1.${Math.floor(Math.random() * 255)}`,
          dstIp: `10.0.0.${Math.floor(Math.random() * 255)}`,
          srcPort: Math.floor(Math.random() * 60000),
          dstPort: 31337,
          protocol: Math.random() > 0.5 ? "TCP" : "UDP",
          packetCount: Math.floor(Math.random() * 20) + 10,
          byteCount: Math.floor(Math.random() * 50000) + 10000,
          duration: Math.random() * 5,
        };
    }
  }

  return {
    timestamp: new Date(),
    srcIp: `192.168.1.${Math.floor(Math.random() * 255)}`,
    dstIp: `${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`,
    srcPort: Math.floor(Math.random() * 60000) + 1024,
    dstPort: COMMON_PORTS[Math.floor(Math.random() * COMMON_PORTS.length)],
    protocol: Math.random() > 0.3 ? "TCP" : "UDP",
    packetCount: Math.floor(Math.random() * 50) + 5,
    byteCount: Math.floor(Math.random() * 50000) + 500,
    duration: Math.random() * 10,
  };
}
