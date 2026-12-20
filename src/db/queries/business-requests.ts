// ============================================================
// DB Queries — Business Requests (Leads)
// ============================================================
import { db } from "@/db";
import { businessRequests, leadNotes, activityLogs, user } from "@/db/schema";
import { inArray, eq, ne, desc, asc, and, or, ilike, sql, count, isNull } from "drizzle-orm";
import type { SQL, SQLWrapper } from "drizzle-orm";
import type { LeadStatus, LeadPriority, LeadFilters, PaginatedResult } from "@/types";
import {
  DEFAULT_LEAD_SORT,
  PRIORITY_RANK,
  STATUS_RANK,
  isLeadSortField,
  type LeadSortField,
  type LeadSortRule,
} from "@/lib/lead-sort";

export type BusinessRequest = typeof businessRequests.$inferSelect;
export type NewBusinessRequest = typeof businessRequests.$inferInsert;

// ---------------- Sorting ----------------

/** Build a CASE expression that maps text enum values to their semantic rank. */
function rankCase(column: SQLWrapper, ranks: Record<string, number>): SQL {
  const branches = Object.entries(ranks).map(
    ([value, rank]) => sql`WHEN ${value} THEN ${sql.raw(String(rank))}`
  );
  return sql`(CASE ${column} ${sql.join(branches, sql` `)} ELSE 0 END)`;
}

/** Map each whitelisted sort field to a SQL expression. */
function sortExpression(field: LeadSortField): SQL {
  switch (field) {
    case "createdAt":
      return sql`${businessRequests.createdAt}`;
    case "updatedAt":
      return sql`${businessRequests.updatedAt}`;
    case "followUpAt":
      return sql`${businessRequests.followUpAt}`;
    case "assignedAt":
      return sql`${businessRequests.assignedAt}`;
    case "priority":
      return rankCase(businessRequests.priority, PRIORITY_RANK);
    case "status":
      return rankCase(businessRequests.status, STATUS_RANK);
    case "companyName":
      return sql`LOWER(${businessRequests.companyName})`;
    case "name":
      return sql`LOWER(${businessRequests.name})`;
    case "requestId":
      return sql`${businessRequests.requestId}`;
    case "source":
      return sql`${businessRequests.source}`;
    case "assignee":
      return sql`LOWER((SELECT ${user.name} FROM ${user} WHERE ${user.id} = ${businessRequests.assignedTo} LIMIT 1))`;
  }
}

/**
 * Build a stable multi-level ORDER BY.
 * - Empty values (no follow-up, unassigned…) always go last regardless of direction.
 * - `id` is appended as a final tiebreaker so pagination never shuffles rows.
 */
export function buildLeadOrderBy(rules: LeadSortRule[]): SQL[] {
  const safeRules = rules.filter((r) => isLeadSortField(r.field));
  const effective = safeRules.length > 0 ? safeRules : DEFAULT_LEAD_SORT;

  const clauses = effective.map(({ field, direction }) => {
    const expr = sortExpression(field);
    return direction === "asc"
      ? sql`${expr} ASC NULLS LAST`
      : sql`${expr} DESC NULLS LAST`;
  });

  const primaryDir = effective[0].direction;
  clauses.push(primaryDir === "asc" ? asc(businessRequests.id) : desc(businessRequests.id));
  return clauses;
}

/**
 * Create a new business request (Lead)
 */
export async function createBusinessRequest(data: NewBusinessRequest) {
  const [created] = await db
    .insert(businessRequests)
    .values(data)
    .returning();
  return created;
}

/**
 * Get a single lead by its ID (integer)
 */
export async function getBusinessRequestById(id: number) {
  const [found] = await db
    .select()
    .from(businessRequests)
    .where(eq(businessRequests.id, id));
  return found || null;
}

/**
 * Get a single lead by its unique public Request ID (e.g. ST-2026-4821)
 */
export async function getBusinessRequestByRequestId(requestId: string) {
  const [found] = await db
    .select()
    .from(businessRequests)
    .where(eq(businessRequests.requestId, requestId));
  return found || null;
}

/**
 * List business requests with server-side pagination, search, and filtering
 */
export async function listBusinessRequests(
  filters: LeadFilters = {}
): Promise<PaginatedResult<BusinessRequest>> {
  const page = Math.max(1, filters.page || 1);
  const pageSize = Math.min(100, Math.max(1, filters.pageSize || 10));
  const offset = (page - 1) * pageSize;

  const conditions = [];

  // Search by keyword across name, phone, email, company, requestId
  if (filters.search && filters.search.trim()) {
    const term = `%${filters.search.trim()}%`;
    conditions.push(
      or(
        ilike(businessRequests.requestId, term),
        ilike(businessRequests.name, term),
        ilike(businessRequests.companyName, term),
        ilike(businessRequests.phone, term),
        ilike(businessRequests.secondaryPhone, term),
        ilike(businessRequests.email, term)
      )
    );
  }

  // Filter by source
  if (filters.source) {
    conditions.push(filters.source === "CONTACT_FORM"
      ? inArray(businessRequests.source, ["CONTACT_FORM", "6_STEP_FORM", "WEBSITE", "META_AD", "PHONE_CALL", "WALK_IN", "EXCEL_IMPORT"])
      : eq(businessRequests.source, filters.source));
  }

  // Filter by status
  if (filters.status) {
    conditions.push(eq(businessRequests.status, filters.status));
  }

  // Filter by priority
  if (filters.priority) {
    conditions.push(eq(businessRequests.priority, filters.priority));
  }

  // Filter by assigned admin
  if (filters.assignedTo) {
    if (filters.assignedTo === "UNASSIGNED") {
      conditions.push(isNull(businessRequests.assignedTo));
    } else {
      conditions.push(eq(businessRequests.assignedTo, filters.assignedTo));
    }
  }

  // Filter by follow-up status
  if (filters.followUp) {
    if (filters.followUp === "UNSCHEDULED") {
      conditions.push(isNull(businessRequests.followUpAt));
    } else if (filters.followUp === "TODAY") {
      conditions.push(sql`DATE(timezone('Africa/Cairo', ${businessRequests.followUpAt})) = DATE(timezone('Africa/Cairo', now()))`);
    } else if (filters.followUp === "OVERDUE") {
      conditions.push(sql`DATE(timezone('Africa/Cairo', ${businessRequests.followUpAt})) < DATE(timezone('Africa/Cairo', now())) AND ${businessRequests.followUpAt} IS NOT NULL`);
    } else if (filters.followUp === "UPCOMING") {
      conditions.push(sql`DATE(timezone('Africa/Cairo', ${businessRequests.followUpAt})) > DATE(timezone('Africa/Cairo', now()))`);
    }
  }

  // Date filtering
  if (filters.dateFrom) {
    conditions.push(sql`${businessRequests.createdAt} >= ${new Date(filters.dateFrom)}`);
  }
  if (filters.dateTo) {
    conditions.push(sql`${businessRequests.createdAt} <= ${new Date(filters.dateTo)}`);
  }
  if (filters.area) {
    conditions.push(
      or(
        ilike(businessRequests.area, `%${filters.area}%`),
        ilike(businessRequests.industry, `%${filters.area}%`)
      )!
    );
  }

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  // Sorting — multi-level `sort` rules take precedence; legacy sortBy/sortOrder still supported
  let sortRules: LeadSortRule[] = filters.sort ?? [];
  if (sortRules.length === 0 && filters.sortBy && isLeadSortField(filters.sortBy)) {
    sortRules = [{ field: filters.sortBy, direction: filters.sortOrder === "asc" ? "asc" : "desc" }];
  }
  const orderBy = buildLeadOrderBy(sortRules);

  // Total count
  const [countResult] = await db
    .select({ total: count() })
    .from(businessRequests)
    .where(whereClause);

  const total = countResult?.total || 0;
  const totalPages = Math.ceil(total / pageSize);

  // Paginated query
  const data = await db
    .select()
    .from(businessRequests)
    .where(whereClause)
    .orderBy(...orderBy)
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

/**
 * Update business request fields
 */
export async function updateBusinessRequest(
  id: number,
  data: Partial<NewBusinessRequest>
) {
  const [updated] = await db
    .update(businessRequests)
    .set({
      ...data,
      updatedAt: new Date(),
    })
    .where(eq(businessRequests.id, id))
    .returning();
  return updated || null;
}

/**
 * Change status
 */
export async function changeBusinessRequestStatus(id: number, status: LeadStatus) {
  return updateBusinessRequest(id, { status });
}

/**
 * Change priority
 */
export async function changeBusinessRequestPriority(id: number, priority: LeadPriority) {
  return updateBusinessRequest(id, { priority });
}

/**
 * Assign lead to an admin
 */
export async function assignBusinessRequest(
  id: number,
  assignedTo: string | null,
  options?: {
    allowPreviousProgress?: boolean;
    assignedAt?: Date | null;
  }
) {
  return updateBusinessRequest(id, {
    assignedTo,
    ...(options?.allowPreviousProgress !== undefined
      ? { allowPreviousProgress: options.allowPreviousProgress }
      : {}),
    assignedAt: options?.assignedAt !== undefined ? options.assignedAt : (assignedTo ? new Date() : null),
  });
}

/**
 * Update follow up date
 */
export async function updateBusinessRequestFollowUp(id: number, followUpAt: Date | null) {
  return updateBusinessRequest(id, { followUpAt });
}

/**
 * Delete business request
 */
export async function deleteBusinessRequest(id: number) {
  // First delete associated notes and logs if any
  await db.delete(leadNotes).where(eq(leadNotes.leadId, id));
  await db.delete(activityLogs).where(eq(activityLogs.leadId, id));
  const [deleted] = await db
    .delete(businessRequests)
    .where(eq(businessRequests.id, id))
    .returning();
  return deleted || null;
}

/**
 * Get overview stats for the CRM dashboard (supports scoping to a specific assigned admin)
 */
export async function getDashboardStats(assignedTo?: string) {
  const baseWhere = assignedTo ? eq(businessRequests.assignedTo, assignedTo) : undefined;

  const groups = await db
    .select({ status: businessRequests.status, total: count() })
    .from(businessRequests)
    .where(baseWhere)
    .groupBy(businessRequests.status);
  const stageCounts: Record<string, number> = Object.fromEntries(
    groups.map(({ status, total }) => [status, total])
  );
  const sumStages = (...keys: string[]) =>
    keys.reduce((sum, key) => sum + (stageCounts[key] ?? 0), 0);

  const highPriorityWhere = or(eq(businessRequests.priority, "HIGH"), eq(businessRequests.priority, "URGENT"));
  const [highPriorityRes] = await db
    .select({ count: count() })
    .from(businessRequests)
    .where(baseWhere ? and(baseWhere, highPriorityWhere) : highPriorityWhere);

  const recentLeads = await db
    .select()
    .from(businessRequests)
    .where(baseWhere)
    .orderBy(desc(businessRequests.createdAt))
    .limit(5);

  return {
    stageCounts,
    totalLeads: sumStages(...Object.keys(stageCounts)),
    newLeads: sumStages("NEW"),
    contactedLeads: sumStages("CONTACTED"),
    inProgressLeads: sumStages("CONTACTED", "IN_PROGRESS", "QUALIFIED", "SITE_VISIT_BOOKED", "OFFER_EOI", "RESERVED", "CONTRACT_SIGNED"),
    completedLeads: sumStages("COMPLETED", "COMMISSION_COLLECTED"),
    highPriorityLeads: highPriorityRes?.count || 0,
    recentLeads,
  };
}

/**
 * Lead volume aggregated by date
 */
export async function getLeadVolumeOverTime(days: number = 30) {
  const result = await db
    .select({
      date: sql<string>`TO_CHAR(${businessRequests.createdAt}, 'YYYY-MM-DD')`,
      count: count(),
      completed: sql<number>`SUM(CASE WHEN ${businessRequests.status} = 'COMPLETED' THEN 1 ELSE 0 END)`,
    })
    .from(businessRequests)
    .where(sql`${businessRequests.createdAt} >= NOW() - (${days} || ' days')::INTERVAL`)
    .groupBy(sql`TO_CHAR(${businessRequests.createdAt}, 'YYYY-MM-DD')`)
    .orderBy(sql`TO_CHAR(${businessRequests.createdAt}, 'YYYY-MM-DD') ASC`);

  return result.map((r) => ({
    date: r.date,
    count: Number(r.count) || 0,
    completed: Number(r.completed) || 0,
  }));
}

/**
 * Breakdown of leads by current status
 */
export async function getLeadsByStatus() {
  const result = await db
    .select({
      status: businessRequests.status,
      count: count(),
    })
    .from(businessRequests)
    .groupBy(businessRequests.status);

  const total = result.reduce((acc, curr) => acc + (curr.count || 0), 0);

  return result.map((r) => ({
    key: r.status,
    name: r.status,
    count: r.count || 0,
    percent: total > 0 ? Math.round(((r.count || 0) / total) * 100) : 0,
  }));
}

/**
 * Priority cross matrix per status
 */
export async function getPriorityMatrix() {
  const result = await db
    .select({
      status: businessRequests.status,
      low: sql<number>`SUM(CASE WHEN ${businessRequests.priority} = 'LOW' THEN 1 ELSE 0 END)`,
      normal: sql<number>`SUM(CASE WHEN ${businessRequests.priority} = 'NORMAL' THEN 1 ELSE 0 END)`,
      high: sql<number>`SUM(CASE WHEN ${businessRequests.priority} = 'HIGH' THEN 1 ELSE 0 END)`,
      urgent: sql<number>`SUM(CASE WHEN ${businessRequests.priority} = 'URGENT' THEN 1 ELSE 0 END)`,
      total: count(),
    })
    .from(businessRequests)
    .groupBy(businessRequests.status);

  return result.map((r) => ({
    status: r.status,
    statusKey: r.status,
    LOW: Number(r.low) || 0,
    NORMAL: Number(r.normal) || 0,
    HIGH: Number(r.high) || 0,
    URGENT: Number(r.urgent) || 0,
    total: Number(r.total) || 0,
  }));
}

/**
 * Breakdown by acquisition channel
 */
export async function getLeadsBySource() {
  const result = await db
    .select({
      source: businessRequests.source,
      count: count(),
    })
    .from(businessRequests)
    .groupBy(businessRequests.source);

  const total = result.reduce((acc, curr) => acc + (curr.count || 0), 0);

  return result.map((r) => ({
    key: r.source,
    name: r.source === "6_STEP_FORM" ? "6-Step Form" : "Contact Form",
    count: r.count || 0,
    percent: total > 0 ? Math.round(((r.count || 0) / total) * 100) : 0,
  }));
}

/**
 * Top company industries
 */
export async function getTopIndustries(limit: number = 8) {
  const result = await db
    .select({
      industry: businessRequests.industry,
      count: count(),
    })
    .from(businessRequests)
    .groupBy(businessRequests.industry)
    .orderBy(desc(count()))
    .limit(limit);

  const [totalRes] = await db.select({ total: count() }).from(businessRequests);
  const total = totalRes?.total || 0;

  return result.map((r) => ({
    key: r.industry,
    name: r.industry || "General",
    count: r.count || 0,
    percent: total > 0 ? Math.round(((r.count || 0) / total) * 100) : 0,
  }));
}

/**
 * Stale leads with no updates for threshold days
 */
export async function getStaleLeads(thresholdDays: number = 7) {
  const staleRaw = await db
    .select({
      id: businessRequests.id,
      requestId: businessRequests.requestId,
      companyName: businessRequests.companyName,
      name: businessRequests.name,
      status: businessRequests.status,
      priority: businessRequests.priority,
      createdAt: businessRequests.createdAt,
      updatedAt: businessRequests.updatedAt,
      daysStuck: sql<number>`EXTRACT(DAY FROM (NOW() - ${businessRequests.updatedAt}))`,
    })
    .from(businessRequests)
    .where(
      and(
        sql`${businessRequests.status} IN ('NEW', 'CONTACTED', 'IN_PROGRESS', 'ON_HOLD')`,
        sql`${businessRequests.updatedAt} <= NOW() - (${thresholdDays} || ' days')::INTERVAL`
      )
    )
    .orderBy(desc(sql`EXTRACT(DAY FROM (NOW() - ${businessRequests.updatedAt}))`))
    .limit(8);

  return staleRaw.map((r) => ({
    id: r.id,
    requestId: r.requestId,
    companyName: r.companyName,
    name: r.name,
    status: r.status as LeadStatus,
    priority: r.priority as LeadPriority,
    assignedAdminName: null,
    daysStuck: Math.max(thresholdDays, Math.floor(Number(r.daysStuck) || 0)),
    createdAt: r.createdAt.toISOString(),
    updatedAt: r.updatedAt.toISOString(),
  }));
}

/**
 * Completed vs Cancelled outcome velocity
 */
export async function getCompletionTrend(days: number = 30) {
  const result = await db
    .select({
      date: sql<string>`TO_CHAR(${businessRequests.updatedAt}, 'YYYY-MM-DD')`,
      completed: sql<number>`SUM(CASE WHEN ${businessRequests.status} = 'COMPLETED' THEN 1 ELSE 0 END)`,
      cancelled: sql<number>`SUM(CASE WHEN ${businessRequests.status} = 'CANCELLED' THEN 1 ELSE 0 END)`,
    })
    .from(businessRequests)
    .where(
      and(
        sql`${businessRequests.status} IN ('COMPLETED', 'CANCELLED')`,
        sql`${businessRequests.updatedAt} >= NOW() - (${days} || ' days')::INTERVAL`
      )
    )
    .groupBy(sql`TO_CHAR(${businessRequests.updatedAt}, 'YYYY-MM-DD')`)
    .orderBy(sql`TO_CHAR(${businessRequests.updatedAt}, 'YYYY-MM-DD') ASC`);

  return result.map((r) => ({
    date: r.date,
    completed: Number(r.completed) || 0,
    cancelled: Number(r.cancelled) || 0,
  }));
}

// ============================================================
// Duplicate Phone Detection
// ============================================================

export interface DuplicateLeadInfo {
  id: number;
  requestId: string;
  name: string;
  phone: string;
  secondaryPhone: string | null;
  companyName: string;
  status: string;
  priority: string;
  assignedTo: string | null;
  assignedAdminName: string | null;
  createdAt: string;
}

/**
 * Extracts normalized digits for phone comparison.
 * Strips non-digits, leading international +20/0020, and leading 0 for 11-digit Egyptian numbers.
 */
export function normalizePhoneForMatch(phone?: string | null): string {
  if (!phone) return "";
  let digits = phone.replace(/\D/g, "");
  if (digits.startsWith("0020")) digits = digits.slice(4);
  else if (digits.startsWith("20") && digits.length >= 12) digits = digits.slice(2);
  else if (digits.startsWith("0") && digits.length === 11) digits = digits.slice(1);
  return digits;
}

/**
 * Checks if two phone numbers match under Egyptian or international formatting.
 */
export function arePhonesMatching(phoneA?: string | null, phoneB?: string | null): boolean {
  if (!phoneA || !phoneB) return false;
  const aRaw = phoneA.trim();
  const bRaw = phoneB.trim();
  if (aRaw === bRaw) return true;
  const normA = normalizePhoneForMatch(aRaw);
  const normB = normalizePhoneForMatch(bRaw);
  if (!normA || !normB) return false;
  if (normA === normB) return true;
  // If at least 9 significant digits match from the end
  if (normA.length >= 9 && normB.length >= 9 && normA.slice(-9) === normB.slice(-9)) {
    return true;
  }
  return false;
}

/**
 * Get all duplicate leads for a single lead by phone or secondary phone
 */
export async function getDuplicateLeadsForSingleLead(
  leadId: number,
  phone: string,
  secondaryPhone?: string | null
): Promise<DuplicateLeadInfo[]> {
  const normPrimary = normalizePhoneForMatch(phone);
  const normSec = normalizePhoneForMatch(secondaryPhone);

  const raw = await db
    .select({
      id: businessRequests.id,
      requestId: businessRequests.requestId,
      name: businessRequests.name,
      phone: businessRequests.phone,
      secondaryPhone: businessRequests.secondaryPhone,
      companyName: businessRequests.companyName,
      status: businessRequests.status,
      priority: businessRequests.priority,
      assignedTo: businessRequests.assignedTo,
      assignedAdminName: user.name,
      createdAt: businessRequests.createdAt,
    })
    .from(businessRequests)
    .leftJoin(user, eq(businessRequests.assignedTo, user.id))
    .where(
      and(
        ne(businessRequests.id, leadId),
        or(
          eq(businessRequests.phone, phone),
          secondaryPhone ? eq(businessRequests.phone, secondaryPhone) : undefined,
          eq(businessRequests.secondaryPhone, phone),
          secondaryPhone ? eq(businessRequests.secondaryPhone, secondaryPhone) : undefined,
          normPrimary && normPrimary.length >= 8
            ? sql`RIGHT(REGEXP_REPLACE(${businessRequests.phone}, '\D', '', 'g'), 9) = RIGHT(${normPrimary}, 9)`
            : undefined,
          normPrimary && normPrimary.length >= 8
            ? sql`RIGHT(REGEXP_REPLACE(COALESCE(${businessRequests.secondaryPhone}, ''), '\D', '', 'g'), 9) = RIGHT(${normPrimary}, 9)`
            : undefined,
          normSec && normSec.length >= 8
            ? sql`RIGHT(REGEXP_REPLACE(${businessRequests.phone}, '\D', '', 'g'), 9) = RIGHT(${normSec}, 9)`
            : undefined,
          normSec && normSec.length >= 8
            ? sql`RIGHT(REGEXP_REPLACE(COALESCE(${businessRequests.secondaryPhone}, ''), '\D', '', 'g'), 9) = RIGHT(${normSec}, 9)`
            : undefined
        )
      )
    )
    .orderBy(desc(businessRequests.createdAt));

  return raw.map((r) => ({
    id: r.id,
    requestId: r.requestId,
    name: r.name,
    phone: r.phone,
    secondaryPhone: r.secondaryPhone || null,
    companyName: r.companyName,
    status: r.status,
    priority: r.priority,
    assignedTo: r.assignedTo || null,
    assignedAdminName: r.assignedAdminName || null,
    createdAt: r.createdAt.toISOString(),
  }));
}

/**
 * Batch-fetch duplicate leads for a list of leads (e.g. current table page)
 */
export async function getDuplicateLeadsMapForLeads(
  leads: { id: number; phone: string; secondaryPhone?: string | null }[]
): Promise<Record<number, DuplicateLeadInfo[]>> {
  const result: Record<number, DuplicateLeadInfo[]> = {};
  if (!leads || leads.length === 0) return result;

  leads.forEach((l) => {
    result[l.id] = [];
  });

  // Query all potential candidates with left-joined user for assigned admin name
  const candidatesRaw = await db
    .select({
      id: businessRequests.id,
      requestId: businessRequests.requestId,
      name: businessRequests.name,
      phone: businessRequests.phone,
      secondaryPhone: businessRequests.secondaryPhone,
      companyName: businessRequests.companyName,
      status: businessRequests.status,
      priority: businessRequests.priority,
      assignedTo: businessRequests.assignedTo,
      assignedAdminName: user.name,
      createdAt: businessRequests.createdAt,
    })
    .from(businessRequests)
    .leftJoin(user, eq(businessRequests.assignedTo, user.id))
    .orderBy(desc(businessRequests.createdAt));

  const candidates: DuplicateLeadInfo[] = candidatesRaw.map((r) => ({
    id: r.id,
    requestId: r.requestId,
    name: r.name,
    phone: r.phone,
    secondaryPhone: r.secondaryPhone || null,
    companyName: r.companyName,
    status: r.status,
    priority: r.priority,
    assignedTo: r.assignedTo || null,
    assignedAdminName: r.assignedAdminName || null,
    createdAt: r.createdAt.toISOString(),
  }));

  for (const lead of leads) {
    const dups = candidates.filter((c) => {
      if (c.id === lead.id) return false;
      return (
        arePhonesMatching(lead.phone, c.phone) ||
        arePhonesMatching(lead.phone, c.secondaryPhone) ||
        arePhonesMatching(lead.secondaryPhone, c.phone) ||
        arePhonesMatching(lead.secondaryPhone, c.secondaryPhone)
      );
    });
    result[lead.id] = dups;
  }

  return result;
}
