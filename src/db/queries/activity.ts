// ============================================================
// DB Queries — Activity Logs (Full Audit Trail)
// ============================================================
import { db } from "@/db";
import { activityLogs, user, businessRequests } from "@/db/schema";
import { eq, desc, and, count, ilike, or } from "drizzle-orm";
import type { ActivityAction, PaginatedResult } from "@/types";

export type ActivityLog = typeof activityLogs.$inferSelect;
export type NewActivityLog = typeof activityLogs.$inferInsert;

export interface DetailedActivityLog {
  id: number;
  adminId: string | null;
  leadId: number | null;
  action: string;
  metadata: Record<string, unknown> | null;
  createdAt: Date;
  adminName: string | null;
  adminEmail: string | null;
  leadRequestId: string | null;
  leadCompanyName: string | null;
}

export type ActivityLogWithAdmin = DetailedActivityLog;

/**
 * Record an activity action
 */
export async function logActivity(data: {
  adminId?: string | null;
  leadId?: number | null;
  action: ActivityAction | string;
  metadata?: Record<string, unknown> | null;
}) {
  try {
    const [created] = await db
      .insert(activityLogs)
      .values({
        adminId: data.adminId || null,
        leadId: data.leadId || null,
        action: data.action,
        metadata: data.metadata || null,
      })
      .returning();
    return created;
  } catch (err) {
    console.error("[Activity Log Error]", err);
    return null;
  }
}

/**
 * Get activity logs for a specific lead
 */
export async function getActivityLogsByLeadId(leadId: number) {
  const rows = await db
    .select({
      id: activityLogs.id,
      adminId: activityLogs.adminId,
      leadId: activityLogs.leadId,
      action: activityLogs.action,
      metadata: activityLogs.metadata,
      createdAt: activityLogs.createdAt,
      adminName: user.name,
      adminEmail: user.email,
      leadRequestId: businessRequests.requestId,
      leadCompanyName: businessRequests.companyName,
    })
    .from(activityLogs)
    .leftJoin(user, eq(activityLogs.adminId, user.id))
    .leftJoin(businessRequests, eq(activityLogs.leadId, businessRequests.id))
    .where(eq(activityLogs.leadId, leadId))
    .orderBy(desc(activityLogs.createdAt));

  return rows;
}

/**
 * Get recent activity logs across all CRM actions
 */
export async function getRecentActivityLogs(limit: number = 20, assignedTo?: string) {
  const baseQuery = db
    .select({
      id: activityLogs.id,
      adminId: activityLogs.adminId,
      leadId: activityLogs.leadId,
      action: activityLogs.action,
      metadata: activityLogs.metadata,
      createdAt: activityLogs.createdAt,
      adminName: user.name,
      adminEmail: user.email,
      leadRequestId: businessRequests.requestId,
      leadCompanyName: businessRequests.companyName,
    })
    .from(activityLogs)
    .leftJoin(user, eq(activityLogs.adminId, user.id))
    .leftJoin(businessRequests, eq(activityLogs.leadId, businessRequests.id));

  const rows = assignedTo
    ? await baseQuery
        .where(eq(businessRequests.assignedTo, assignedTo))
        .orderBy(desc(activityLogs.createdAt))
        .limit(limit)
    : await baseQuery
        .orderBy(desc(activityLogs.createdAt))
        .limit(limit);

  return rows;
}

/**
 * List all activity logs with full pagination, action filter, admin filter, and keyword search
 */
export async function listAllActivityLogs(filters: {
  search?: string;
  action?: string;
  adminId?: string;
  page?: number;
  pageSize?: number;
}): Promise<PaginatedResult<DetailedActivityLog>> {
  const page = Math.max(1, filters.page || 1);
  const pageSize = Math.min(100, Math.max(1, filters.pageSize || 25));
  const offset = (page - 1) * pageSize;

  const conditions = [];

  if (filters.action) {
    conditions.push(eq(activityLogs.action, filters.action));
  }

  if (filters.adminId) {
    conditions.push(eq(activityLogs.adminId, filters.adminId));
  }

  if (filters.search && filters.search.trim()) {
    const term = `%${filters.search.trim()}%`;
    conditions.push(
      or(
        ilike(activityLogs.action, term),
        ilike(user.name, term),
        ilike(user.email, term),
        ilike(businessRequests.requestId, term),
        ilike(businessRequests.companyName, term)
      )
    );
  }

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  const [countRes] = await db
    .select({ total: count() })
    .from(activityLogs)
    .leftJoin(user, eq(activityLogs.adminId, user.id))
    .leftJoin(businessRequests, eq(activityLogs.leadId, businessRequests.id))
    .where(whereClause);

  const total = countRes?.total || 0;
  const totalPages = Math.ceil(total / pageSize);

  const data = await db
    .select({
      id: activityLogs.id,
      adminId: activityLogs.adminId,
      leadId: activityLogs.leadId,
      action: activityLogs.action,
      metadata: activityLogs.metadata,
      createdAt: activityLogs.createdAt,
      adminName: user.name,
      adminEmail: user.email,
      leadRequestId: businessRequests.requestId,
      leadCompanyName: businessRequests.companyName,
    })
    .from(activityLogs)
    .leftJoin(user, eq(activityLogs.adminId, user.id))
    .leftJoin(businessRequests, eq(activityLogs.leadId, businessRequests.id))
    .where(whereClause)
    .orderBy(desc(activityLogs.createdAt))
    .limit(pageSize)
    .offset(offset);

  return {
    data,
    total,
    page,
    pageSize,
    totalPages,
  };
}
