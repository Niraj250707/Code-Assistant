import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { detectThreats, generateSyntheticFlow } from "./threat-detection";
import { z } from "zod";

const flowInputSchema = z.object({
  timestamp: z.string().optional(),
  src_ip: z.string().optional(),
  srcIp: z.string().optional(),
  dst_ip: z.string().optional(),
  dstIp: z.string().optional(),
  src_port: z.union([z.string(), z.number()]).optional(),
  srcPort: z.union([z.string(), z.number()]).optional(),
  dst_port: z.union([z.string(), z.number()]).optional(),
  dstPort: z.union([z.string(), z.number()]).optional(),
  protocol: z.enum(["TCP", "UDP", "ICMP"]).optional(),
  packet_count: z.union([z.string(), z.number()]).optional(),
  packetCount: z.union([z.string(), z.number()]).optional(),
  byte_count: z.union([z.string(), z.number()]).optional(),
  byteCount: z.union([z.string(), z.number()]).optional(),
  duration: z.union([z.string(), z.number()]).optional(),
});

const statusUpdateSchema = z.object({
  status: z.enum(["new", "acknowledged", "investigating", "resolved"]),
  lastAction: z.string().optional(),
});

const assignSchema = z.object({
  assignedTo: z.string(),
});

const actionSchema = z.object({
  actionType: z.string(),
  description: z.string(),
  executedBy: z.string().optional(),
  result: z.string().optional(),
});

function safeParseInt(value: any, defaultValue: number): number {
  if (value === undefined || value === null) return defaultValue;
  const parsed = parseInt(String(value), 10);
  return isNaN(parsed) ? defaultValue : parsed;
}

function safeParseFloat(value: any, defaultValue: number): number {
  if (value === undefined || value === null) return defaultValue;
  const parsed = parseFloat(String(value));
  return isNaN(parsed) ? defaultValue : parsed;
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  app.post("/api/flows/detect", async (req, res) => {
    try {
      const flowsInput = Array.isArray(req.body) ? req.body : [req.body];
      const results = [];

      for (const flowInput of flowsInput) {
        const parsed = flowInputSchema.safeParse(flowInput);
        if (!parsed.success) {
          return res.status(400).json({ error: "Invalid flow data", details: parsed.error.errors });
        }

        const data = parsed.data;
        const baseFlow = {
          timestamp: data.timestamp ? new Date(data.timestamp) : new Date(),
          srcIp: data.src_ip || data.srcIp || "0.0.0.0",
          dstIp: data.dst_ip || data.dstIp || "0.0.0.0",
          srcPort: safeParseInt(data.src_port || data.srcPort, 0),
          dstPort: safeParseInt(data.dst_port || data.dstPort, 0),
          protocol: data.protocol || "TCP" as const,
          packetCount: safeParseInt(data.packet_count || data.packetCount, 0),
          byteCount: safeParseInt(data.byte_count || data.byteCount, 0),
          duration: safeParseFloat(data.duration, 0),
        };

        const detection = detectThreats(baseFlow);
        
        const fullFlow = {
          ...baseFlow,
          isAnomaly: detection.isAnomaly,
          anomalyScore: detection.anomalyScore,
          threatType: detection.threatType,
          severity: detection.severity,
          reason: detection.reason,
        };

        const saved = await storage.createNetworkFlow(fullFlow);
        
        if (detection.isAnomaly && detection.severity && ["high", "critical"].includes(detection.severity)) {
          await storage.createThreatAlert({
            timestamp: new Date(),
            severity: detection.severity,
            type: detection.threatType || "Unknown",
            title: `${detection.threatType} Detected`,
            description: detection.reason || "Anomalous network behavior detected",
            flowCount: 1,
            srcIp: baseFlow.srcIp,
            dstIp: baseFlow.dstIp,
            status: "new",
            attackPattern: detection.reason,
            confidence: detection.anomalyScore,
          });
        }

        results.push(saved);
      }

      res.json(results);
    } catch (error: any) {
      console.error("Flow detection error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/flows/recent", async (req, res) => {
    try {
      const limit = safeParseInt(req.query.limit, 200);
      const flows = await storage.getRecentFlows(limit);
      res.json(flows);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/stats", async (req, res) => {
    try {
      const stats = await storage.getFlowStats();
      res.json(stats);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/alerts", async (req, res) => {
    try {
      const status = req.query.status as string;
      const alerts = await storage.getThreatAlerts(status);
      res.json(alerts);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/alerts/:id", async (req, res) => {
    try {
      const alert = await storage.getThreatAlert(req.params.id);
      if (!alert) {
        return res.status(404).json({ error: "Alert not found" });
      }
      res.json(alert);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.patch("/api/alerts/:id/status", async (req, res) => {
    try {
      const parsed = statusUpdateSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid status data", details: parsed.error.errors });
      }

      const { status, lastAction } = parsed.data;
      const updated = await storage.updateThreatAlertStatus(req.params.id, status, lastAction);
      if (!updated) {
        return res.status(404).json({ error: "Alert not found" });
      }
      res.json(updated);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.patch("/api/alerts/:id/assign", async (req, res) => {
    try {
      const parsed = assignSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid assignment data", details: parsed.error.errors });
      }

      const { assignedTo } = parsed.data;
      const updated = await storage.assignThreatAlert(req.params.id, assignedTo);
      if (!updated) {
        return res.status(404).json({ error: "Alert not found" });
      }
      res.json(updated);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/alerts/:id/actions", async (req, res) => {
    try {
      const parsed = actionSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid action data", details: parsed.error.errors });
      }

      const data = parsed.data;
      const action = await storage.createInvestigationAction({
        alertId: req.params.id,
        timestamp: new Date(),
        actionType: data.actionType,
        description: data.description,
        executedBy: data.executedBy || "analyst",
        result: data.result,
      });

      await storage.updateThreatAlertStatus(req.params.id, "investigating", data.description);

      res.json(action);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/alerts/:id/actions", async (req, res) => {
    try {
      const actions = await storage.getInvestigationActions(req.params.id);
      res.json(actions);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/simulate", async (req, res) => {
    try {
      const count = safeParseInt(req.query.count, 10);
      const results = [];

      for (let i = 0; i < count; i++) {
        const baseFlow = generateSyntheticFlow();
        const detection = detectThreats(baseFlow);
        
        const fullFlow = {
          ...baseFlow,
          isAnomaly: detection.isAnomaly,
          anomalyScore: detection.anomalyScore,
          threatType: detection.threatType,
          severity: detection.severity,
          reason: detection.reason,
        };

        const saved = await storage.createNetworkFlow(fullFlow);

        if (detection.isAnomaly && detection.severity && ["high", "critical"].includes(detection.severity)) {
          await storage.createThreatAlert({
            timestamp: new Date(),
            severity: detection.severity,
            type: detection.threatType || "Unknown",
            title: `${detection.threatType} Detected`,
            description: detection.reason || "Anomalous network behavior detected",
            flowCount: 1,
            srcIp: baseFlow.srcIp,
            dstIp: baseFlow.dstIp,
            status: "new",
            attackPattern: detection.reason,
            confidence: detection.anomalyScore,
          });
        }

        results.push(saved);
      }

      res.json({ generated: results.length, anomalies: results.filter(r => r.isAnomaly).length });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  return httpServer;
}
