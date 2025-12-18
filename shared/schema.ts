import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, real, boolean, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export const severityEnum = pgEnum("severity", ["low", "medium", "high", "critical"]);
export const alertStatusEnum = pgEnum("alert_status", ["new", "acknowledged", "investigating", "resolved"]);
export const protocolEnum = pgEnum("protocol", ["TCP", "UDP", "ICMP"]);

export const networkFlows = pgTable("network_flows", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
  srcIp: text("src_ip").notNull(),
  dstIp: text("dst_ip").notNull(),
  srcPort: integer("src_port").notNull(),
  dstPort: integer("dst_port").notNull(),
  protocol: protocolEnum("protocol").notNull(),
  packetCount: integer("packet_count").notNull(),
  byteCount: integer("byte_count").notNull(),
  duration: real("duration").notNull(),
  isAnomaly: boolean("is_anomaly").default(false),
  anomalyScore: real("anomaly_score"),
  threatType: text("threat_type"),
  severity: severityEnum("severity"),
  reason: text("reason"),
});

export const insertNetworkFlowSchema = createInsertSchema(networkFlows).omit({ id: true });
export type InsertNetworkFlow = z.infer<typeof insertNetworkFlowSchema>;
export type NetworkFlow = typeof networkFlows.$inferSelect;

export const threatAlerts = pgTable("threat_alerts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
  severity: severityEnum("severity").notNull(),
  type: text("type").notNull(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  flowCount: integer("flow_count").default(1),
  srcIp: text("src_ip").notNull(),
  dstIp: text("dst_ip").notNull(),
  status: alertStatusEnum("status").default("new").notNull(),
  assignedTo: text("assigned_to"),
  lastAction: text("last_action"),
  attackPattern: text("attack_pattern"),
  confidence: real("confidence").default(0.5),
});

export const insertThreatAlertSchema = createInsertSchema(threatAlerts).omit({ id: true });
export type InsertThreatAlert = z.infer<typeof insertThreatAlertSchema>;
export type ThreatAlert = typeof threatAlerts.$inferSelect;

export const investigationActions = pgTable("investigation_actions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  alertId: varchar("alert_id").notNull().references(() => threatAlerts.id),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
  actionType: text("action_type").notNull(),
  description: text("description").notNull(),
  executedBy: text("executed_by"),
  result: text("result"),
});

export const insertInvestigationActionSchema = createInsertSchema(investigationActions).omit({ id: true });
export type InsertInvestigationAction = z.infer<typeof insertInvestigationActionSchema>;
export type InvestigationAction = typeof investigationActions.$inferSelect;

export const systemStats = pgTable("system_stats", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
  totalFlows: integer("total_flows").default(0),
  totalAnomalies: integer("total_anomalies").default(0),
  highSeverityCount: integer("high_severity_count").default(0),
});

export const insertSystemStatsSchema = createInsertSchema(systemStats).omit({ id: true });
export type InsertSystemStats = z.infer<typeof insertSystemStatsSchema>;
export type SystemStats = typeof systemStats.$inferSelect;
