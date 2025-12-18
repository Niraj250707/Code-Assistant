import { db } from "./db";
import { eq, desc, sql, and, gte } from "drizzle-orm";
import {
  users, networkFlows, threatAlerts, investigationActions, systemStats,
  type User, type InsertUser,
  type NetworkFlow, type InsertNetworkFlow,
  type ThreatAlert, type InsertThreatAlert,
  type InvestigationAction, type InsertInvestigationAction,
  type SystemStats, type InsertSystemStats,
} from "@shared/schema";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  createNetworkFlow(flow: InsertNetworkFlow): Promise<NetworkFlow>;
  createNetworkFlows(flows: InsertNetworkFlow[]): Promise<NetworkFlow[]>;
  getRecentFlows(limit?: number): Promise<NetworkFlow[]>;
  getFlowStats(): Promise<{ totalFlows: number; totalAnomalies: number; highSeverity: number; anomaliesByType: Record<string, number> }>;

  createThreatAlert(alert: InsertThreatAlert): Promise<ThreatAlert>;
  getThreatAlerts(status?: string): Promise<ThreatAlert[]>;
  getThreatAlert(id: string): Promise<ThreatAlert | undefined>;
  updateThreatAlertStatus(id: string, status: string, lastAction?: string): Promise<ThreatAlert | undefined>;
  assignThreatAlert(id: string, assignedTo: string): Promise<ThreatAlert | undefined>;

  createInvestigationAction(action: InsertInvestigationAction): Promise<InvestigationAction>;
  getInvestigationActions(alertId: string): Promise<InvestigationAction[]>;

  getSystemStats(): Promise<SystemStats | undefined>;
  updateSystemStats(stats: Partial<InsertSystemStats>): Promise<SystemStats>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async createNetworkFlow(flow: InsertNetworkFlow): Promise<NetworkFlow> {
    const [created] = await db.insert(networkFlows).values(flow).returning();
    return created;
  }

  async createNetworkFlows(flows: InsertNetworkFlow[]): Promise<NetworkFlow[]> {
    if (flows.length === 0) return [];
    const created = await db.insert(networkFlows).values(flows).returning();
    return created;
  }

  async getRecentFlows(limit = 200): Promise<NetworkFlow[]> {
    return db.select().from(networkFlows).orderBy(desc(networkFlows.timestamp)).limit(limit);
  }

  async getFlowStats(): Promise<{ totalFlows: number; totalAnomalies: number; highSeverity: number; anomaliesByType: Record<string, number> }> {
    const [flowCount] = await db.select({ count: sql<number>`count(*)::int` }).from(networkFlows);
    const [anomalyCount] = await db.select({ count: sql<number>`count(*)::int` }).from(networkFlows).where(eq(networkFlows.isAnomaly, true));
    const [highCount] = await db.select({ count: sql<number>`count(*)::int` }).from(networkFlows).where(and(eq(networkFlows.isAnomaly, true), eq(networkFlows.severity, "high")));
    
    const typeStats = await db
      .select({ threatType: networkFlows.threatType, count: sql<number>`count(*)::int` })
      .from(networkFlows)
      .where(eq(networkFlows.isAnomaly, true))
      .groupBy(networkFlows.threatType);

    const anomaliesByType: Record<string, number> = {};
    for (const row of typeStats) {
      if (row.threatType) {
        anomaliesByType[row.threatType] = row.count;
      }
    }

    return {
      totalFlows: flowCount?.count || 0,
      totalAnomalies: anomalyCount?.count || 0,
      highSeverity: highCount?.count || 0,
      anomaliesByType,
    };
  }

  async createThreatAlert(alert: InsertThreatAlert): Promise<ThreatAlert> {
    const [created] = await db.insert(threatAlerts).values(alert).returning();
    return created;
  }

  async getThreatAlerts(status?: string): Promise<ThreatAlert[]> {
    if (status && status !== "all") {
      return db.select().from(threatAlerts).where(eq(threatAlerts.status, status as any)).orderBy(desc(threatAlerts.timestamp));
    }
    return db.select().from(threatAlerts).orderBy(desc(threatAlerts.timestamp));
  }

  async getThreatAlert(id: string): Promise<ThreatAlert | undefined> {
    const [alert] = await db.select().from(threatAlerts).where(eq(threatAlerts.id, id));
    return alert;
  }

  async updateThreatAlertStatus(id: string, status: string, lastAction?: string): Promise<ThreatAlert | undefined> {
    const updateData: any = { status };
    if (lastAction) updateData.lastAction = lastAction;
    
    const [updated] = await db.update(threatAlerts).set(updateData).where(eq(threatAlerts.id, id)).returning();
    return updated;
  }

  async assignThreatAlert(id: string, assignedTo: string): Promise<ThreatAlert | undefined> {
    const [updated] = await db.update(threatAlerts).set({ assignedTo }).where(eq(threatAlerts.id, id)).returning();
    return updated;
  }

  async createInvestigationAction(action: InsertInvestigationAction): Promise<InvestigationAction> {
    const [created] = await db.insert(investigationActions).values(action).returning();
    return created;
  }

  async getInvestigationActions(alertId: string): Promise<InvestigationAction[]> {
    return db.select().from(investigationActions).where(eq(investigationActions.alertId, alertId)).orderBy(desc(investigationActions.timestamp));
  }

  async getSystemStats(): Promise<SystemStats | undefined> {
    const [stats] = await db.select().from(systemStats).orderBy(desc(systemStats.timestamp)).limit(1);
    return stats;
  }

  async updateSystemStats(stats: Partial<InsertSystemStats>): Promise<SystemStats> {
    const existing = await this.getSystemStats();
    if (existing) {
      const [updated] = await db.update(systemStats).set({ ...stats, timestamp: new Date() }).where(eq(systemStats.id, existing.id)).returning();
      return updated;
    } else {
      const [created] = await db.insert(systemStats).values(stats as InsertSystemStats).returning();
      return created;
    }
  }
}

export const storage: IStorage = new DatabaseStorage();
