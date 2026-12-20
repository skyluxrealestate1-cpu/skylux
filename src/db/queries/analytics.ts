// ============================================================
// DB Queries — Analytics & Intelligence Dashboard
// ============================================================
import { db } from "@/db";
import { businessRequests, user } from "@/db/schema";
import { inArray, eq, sql, count, desc, and, gte } from "drizzle-orm";
import type {
  KPIData,
  AdminPerformanceStat,
  HeatmapCell,
  RecentWinItem,
  FullAnalyticsPayload,
  ExportLeadItem,
} from "@/types";
import {
  getLeadVolumeOverTime,
  getLeadsByStatus,
  getPriorityMatrix,
  getLeadsBySource,
  getTopIndustries,
  getStaleLeads,
  getCompletionTrend,
} from "@/db/queries/business-requests";

/**
 * Calculates high-level KPI tiles with period-over-period comparative deltas
 */
export async function getKPISummary(days: number = 30): Promise<KPIData> {
  const currentIntervalSql = sql`${businessRequests.createdAt} >= NOW() - (${days} || ' days')::INTERVAL`;
  const priorIntervalSql = sql`${businessRequests.createdAt} >= NOW() - (${days * 2} || ' days')::INTERVAL AND ${businessRequests.createdAt} < NOW() - (${days} || ' days')::INTERVAL`;

  // Total Leads (Current vs Prior)
  const [currTotal] = await db.select({ total: count() }).from(businessRequests).where(currentIntervalSql);
  const [priorTotal] = await db.select({ total: count() }).from(businessRequests).where(priorIntervalSql);
  const totalLeads = currTotal?.total || 0;
  const priorLeads = priorTotal?.total || 0;
  const totalLeadsDelta = priorLeads > 0 ? Math.round(((totalLeads - priorLeads) / priorLeads) * 100) : 0;

  // Completed Leads & Completion Rate
  const [currCompleted] = await db
    .select({ count: count() })
    .from(businessRequests)
    .where(and(currentIntervalSql, inArray(businessRequests.status, ["COMPLETED", "COMMISSION_COLLECTED"])));
  const [priorCompleted] = await db
    .select({ count: count() })
    .from(businessRequests)
    .where(and(priorIntervalSql, inArray(businessRequests.status, ["COMPLETED", "COMMISSION_COLLECTED"])));

  const completedLeads = currCompleted?.count || 0;
  const priorCompletedCount = priorCompleted?.count || 0;
  const completionRate = totalLeads > 0 ? Math.round((completedLeads / totalLeads) * 100) : 0;
  const priorCompletionRate = priorLeads > 0 ? Math.round((priorCompletedCount / priorLeads) * 100) : 0;
  const completionRateDelta = completionRate - priorCompletionRate;

  // Active Pipeline (IN_PROGRESS + CONTACTED)
  const [currPipeline] = await db
    .select({ count: count() })
    .from(businessRequests)
    .where(sql`${businessRequests.status} IN ('IN_PROGRESS', 'QUALIFIED', 'SITE_VISIT_BOOKED', 'OFFER_EOI', 'RESERVED', 'CONTRACT_SIGNED', 'CONTACTED')`);
  const pipelineLeads = currPipeline?.count || 0;

  // Avg Days to Complete
  const [currAvg] = await db
    .select({
      avgDays: sql<number>`COALESCE(AVG(EXTRACT(EPOCH FROM (${businessRequests.updatedAt} - ${businessRequests.createdAt})) / 86400), 0)`,
    })
    .from(businessRequests)
    .where(and(currentIntervalSql, inArray(businessRequests.status, ["COMPLETED", "COMMISSION_COLLECTED"])));

  const [priorAvg] = await db
    .select({
      avgDays: sql<number>`COALESCE(AVG(EXTRACT(EPOCH FROM (${businessRequests.updatedAt} - ${businessRequests.createdAt})) / 86400), 0)`,
    })
    .from(businessRequests)
    .where(and(priorIntervalSql, inArray(businessRequests.status, ["COMPLETED", "COMMISSION_COLLECTED"])));

  const avgDaysToComplete = Math.round(Number(currAvg?.avgDays || 0) * 10) / 10;
  const priorAvgDays = Math.round(Number(priorAvg?.avgDays || 0) * 10) / 10;
  const avgDaysDelta = Math.round((avgDaysToComplete - priorAvgDays) * 10) / 10;

  // New This Week (Last 7 Days vs Previous 7 Days)
  const [thisWeek] = await db
    .select({ count: count() })
    .from(businessRequests)
    .where(sql`${businessRequests.createdAt} >= NOW() - INTERVAL '7 days'`);
  const [lastWeek] = await db
    .select({ count: count() })
    .from(businessRequests)
    .where(sql`${businessRequests.createdAt} >= NOW() - INTERVAL '14 days' AND ${businessRequests.createdAt} < NOW() - INTERVAL '7 days'`);

  const newThisWeek = thisWeek?.count || 0;
  const newLastWeek = lastWeek?.count || 0;
  const newThisWeekDelta = newLastWeek > 0 ? Math.round(((newThisWeek - newLastWeek) / newLastWeek) * 100) : 0;

  // High/Urgent Ratio
  const [currHighUrgent] = await db
    .select({ count: count() })
    .from(businessRequests)
    .where(
      and(
        currentIntervalSql,
        sql`${businessRequests.priority} IN ('HIGH', 'URGENT')`
      )
    );
  const [priorHighUrgent] = await db
    .select({ count: count() })
    .from(businessRequests)
    .where(
      and(
        priorIntervalSql,
        sql`${businessRequests.priority} IN ('HIGH', 'URGENT')`
      )
    );

  const highUrgentCount = currHighUrgent?.count || 0;
  const priorHighUrgentCount = priorHighUrgent?.count || 0;
  const highUrgentPercent = totalLeads > 0 ? Math.round((highUrgentCount / totalLeads) * 100) : 0;
  const priorHighUrgentPercent = priorLeads > 0 ? Math.round((priorHighUrgentCount / priorLeads) * 100) : 0;
  const highUrgentDelta = highUrgentPercent - priorHighUrgentPercent;

  // Unassigned Leads
  const [unassigned] = await db
    .select({ count: count() })
    .from(businessRequests)
    .where(sql`${businessRequests.assignedTo} IS NULL`);
  const unassignedLeads = unassigned?.count || 0;

  return {
    totalLeads,
    totalLeadsDelta,
    completedLeads,
    completionRate,
    completionRateDelta,
    pipelineLeads,
    avgDaysToComplete,
    avgDaysDelta,
    newThisWeek,
    newThisWeekDelta,
    highUrgentPercent,
    highUrgentDelta,
    unassignedLeads,
  };
}

/**
 * Team member velocity and completion statistics
 */
export async function getAdminPerformanceStats(): Promise<AdminPerformanceStat[]> {
  const result = await db
    .select({
      adminId: user.id,
      adminName: user.name,
      adminEmail: user.email,
      totalAssigned: sql<number>`COUNT(${businessRequests.id})`,
      completed: sql<number>`SUM(CASE WHEN ${businessRequests.status} IN ('COMPLETED', 'COMMISSION_COLLECTED') THEN 1 ELSE 0 END)`,
      inProgress: sql<number>`SUM(CASE WHEN ${businessRequests.status} IN ('IN_PROGRESS', 'QUALIFIED', 'SITE_VISIT_BOOKED', 'OFFER_EOI', 'RESERVED', 'CONTRACT_SIGNED') THEN 1 ELSE 0 END)`,
      avgDays: sql<number>`COALESCE(AVG(CASE WHEN ${businessRequests.status} IN ('COMPLETED', 'COMMISSION_COLLECTED') THEN EXTRACT(EPOCH FROM (${businessRequests.updatedAt} - ${businessRequests.createdAt})) / 86400 ELSE NULL END), 0)`,
    })
    .from(user)
    .leftJoin(businessRequests, eq(businessRequests.assignedTo, user.id))
    .where(sql`${user.role} IN ('ADMIN', 'SUPER_ADMIN') AND ${user.isActive} = true`)
    .groupBy(user.id, user.name, user.email)
    .orderBy(desc(sql`SUM(CASE WHEN ${businessRequests.status} IN ('COMPLETED', 'COMMISSION_COLLECTED') THEN 1 ELSE 0 END)`));

  return result.map((r) => {
    const total = Number(r.totalAssigned) || 0;
    const completed = Number(r.completed) || 0;
    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

    return {
      adminId: r.adminId,
      adminName: r.adminName || "Admin",
      adminEmail: r.adminEmail,
      totalAssigned: total,
      completed,
      inProgress: Number(r.inProgress) || 0,
      avgDays: Math.round(Number(r.avgDays) * 10) / 10,
      completionRate,
    };
  });
}

/**
 * Recent successfully completed leads (Wins)
 */
export async function getRecentWins(limit: number = 8): Promise<RecentWinItem[]> {
  const wins = await db
    .select({
      id: businessRequests.id,
      requestId: businessRequests.requestId,
      companyName: businessRequests.companyName,
      name: businessRequests.name,
      industry: businessRequests.industry,
      assignedAdminName: user.name,
      updatedAt: businessRequests.updatedAt,
    })
    .from(businessRequests)
    .leftJoin(user, eq(businessRequests.assignedTo, user.id))
    .where(inArray(businessRequests.status, ["COMPLETED", "COMMISSION_COLLECTED"]))
    .orderBy(desc(businessRequests.updatedAt))
    .limit(limit);

  return wins.map((w) => ({
    id: w.id,
    requestId: w.requestId,
    companyName: w.companyName,
    name: w.name,
    industry: w.industry,
    assignedAdminName: w.assignedAdminName || "Unassigned",
    updatedAt: w.updatedAt.toISOString(),
  }));
}

/**
 * Intake intensity aggregated by Day of Week (0-6) and Cairo Hour (0-23)
 */
export async function getWeeklyIntakeHeatmap(): Promise<HeatmapCell[]> {
  const rawCells = await db
    .select({
      dayOfWeek: sql<number>`EXTRACT(DOW FROM ${businessRequests.createdAt})`,
      hour: sql<number>`EXTRACT(HOUR FROM ${businessRequests.createdAt})`,
      count: count(),
    })
    .from(businessRequests)
    .groupBy(
      sql`EXTRACT(DOW FROM ${businessRequests.createdAt})`,
      sql`EXTRACT(HOUR FROM ${businessRequests.createdAt})`
    );

  return rawCells.map((c) => ({
    dayOfWeek: Number(c.dayOfWeek) || 0,
    hour: Number(c.hour) || 0,
    count: Number(c.count) || 0,
  }));
}

/**
 * Fetches all business setup leads for tabular/export reporting
 */
export async function getExportLeads(days: number = 90): Promise<ExportLeadItem[]> {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - days);

  const raw = await db
    .select({
      id: businessRequests.id,
      requestId: businessRequests.requestId,
      name: businessRequests.name,
      phone: businessRequests.phone,
      secondaryPhone: businessRequests.secondaryPhone,
      whatsapp: businessRequests.whatsapp,
      email: businessRequests.email,
      companyName: businessRequests.companyName,
      industry: businessRequests.industry,
      businessType: businessRequests.businessType,
      status: businessRequests.status,
      priority: businessRequests.priority,
      assignedAdminName: user.name,
      createdAt: businessRequests.createdAt,
      source: businessRequests.source,
    })
    .from(businessRequests)
    .leftJoin(user, eq(businessRequests.assignedTo, user.id))
    .where(gte(businessRequests.createdAt, cutoff))
    .orderBy(desc(businessRequests.createdAt));

  return raw.map((r) => ({
    id: r.id,
    requestId: r.requestId,
    name: r.name,
    phone: r.phone,
    secondaryPhone: r.secondaryPhone || null,
    whatsapp: r.whatsapp || null,
    email: r.email || null,
    companyName: r.companyName,
    industry: r.industry,
    businessType: r.businessType,
    status: r.status,
    priority: r.priority,
    assignedAdminName: r.assignedAdminName || null,
    createdAt: r.createdAt.toISOString(),
    source: r.source,
  }));
}

/**
 * Bundles all analytics data in a unified parallel query
 */
export async function getFullAnalyticsData(days: number = 30): Promise<FullAnalyticsPayload> {
  const [
    kpi,
    volume,
    statusDistribution,
    priorityMatrix,
    sources,
    topIndustries,
    adminPerformance,
    staleLeads,
    recentWins,
    completionTrend,
    heatmap,
    leads,
  ] = await Promise.all([
    getKPISummary(days),
    getLeadVolumeOverTime(days),
    getLeadsByStatus(),
    getPriorityMatrix(),
    getLeadsBySource(),
    getTopIndustries(8),
    getAdminPerformanceStats(),
    getStaleLeads(7),
    getRecentWins(8),
    getCompletionTrend(days),
    getWeeklyIntakeHeatmap(),
    getExportLeads(Math.max(days, 90)),
  ]);

  return {
    kpi,
    volume,
    statusDistribution,
    priorityMatrix,
    sources,
    topIndustries,
    adminPerformance,
    staleLeads,
    recentWins,
    completionTrend,
    heatmap,
    leads,
  };
}
