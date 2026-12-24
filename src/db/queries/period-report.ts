import { db } from "@/db";
import { businessRequests as leads, user } from "@/db/schema";
import { and, eq, gte, lt, inArray } from "drizzle-orm";
import { getCairoParts, parseCairoLocalToDate } from "@/lib/cairo-time";
import { SKYLUX_STAGE_DEFINITIONS as stages, normalizeToSkyLuxStage } from "@/lib/skylux-stages";
import type { FullAnalyticsPayload, LeadPriority } from "@/types";

const day = 86400000;
const shift = (s: string, n: number) => new Date(Date.parse(s) + day * n).toISOString().slice(0, 10);
const valid = (s: string) => /^\d{4}-\d\d-\d\d$/.test(s) && Number.isFinite(Date.parse(s)) && shift(s, 0) === s;
export function reportRange(q: { from?: string; to?: string; range?: string }) {
  const today = getCairoParts().dateStr;
  if (q.from || q.to) {
    const { from = "", to = "" } = q;
    if (!valid(from) || !valid(to) || from > to) return null;
    return { from, to, range: "custom" as const };
  }
  const range = q.range === "7d" ? "7d" : q.range === "90d" ? "90d" : "30d";
  return { from: shift(today, 1 - parseInt(range)), to: today, range } as const;
}
export async function getAnalytics(
  from: string,
  to: string,
  scope: string[] | null,
): Promise<FullAnalyticsPayload> {
  const days = 1 + (Date.parse(to) - Date.parse(from)) / day;
  const start = (s: string) => parseCairoLocalToDate(s + "T00:00");
  const rows = await db
    .select({ l: leads, admin: user.name, email: user.email })
    .from(leads)
    .leftJoin(user, eq(user.id, leads.assignedTo))
    .where(
      and(
        eq(leads.isArchived, false),
        scope ? inArray(leads.assignedTo, scope) : undefined,
        gte(leads.createdAt, start(shift(from, -days))),
        lt(leads.createdAt, start(shift(to, 1))),
      ),
    );
  const all = rows.map(({ l, admin, email }) => {
    const { dateStr, hour } = getCairoParts(l.createdAt);
    const status = normalizeToSkyLuxStage(l.status);
    return {
      ...l,
      dateStr,
      hour,
      status,
      adminEmail: email || "",
      assignedAdminName: admin,
      companyName: l.area || "—",
      industry: l.unitType || "—",
      priority: l.priority as LeadPriority,
      createdAt: l.createdAt.toISOString(),
      updatedAt: l.updatedAt.toISOString(),
      daysStuck: Math.floor((Date.now() - l.updatedAt.getTime()) / day),
      won: status === "COMMISSION_COLLECTED",
      active: status !== "LOST" && status !== "COMMISSION_COLLECTED",
    };
  });
  const current = all.filter((l) => l.dateStr >= from),
    prior = all.filter((l) => l.dateStr < from);
  const round = (n: number) => Math.round(n * 10) / 10;
  const ratio = (n: number, d: number) => (d ? round((100 * n) / d) : 0);
  const delta = (a: number, b: number) => (b ? ratio(a - b, b) : 0);
  function stats(list: typeof all, end: string) {
    const wins = list.filter((l) => l.won);
    return {
      totalLeads: list.length,
      completedLeads: wins.length,
      completionRate: ratio(wins.length, list.length),
      pipelineLeads: list.filter((l) => l.active).length,
      unassignedLeads: list.filter((l) => !l.assignedTo).length,
      avgDaysToComplete: round(
        wins.reduce((n, l) => n + Date.parse(l.updatedAt) - Date.parse(l.createdAt), 0) / day / (wins.length || 1),
      ),
      newThisWeek: list.filter((l) => l.dateStr >= shift(end, -6)).length,
      highUrgentPercent: ratio(list.filter((l) => ["HIGH", "URGENT"].includes(l.priority)).length, list.length),
    };
  }
  const a = stats(current, to),
    b = stats(prior, shift(from, -1));
  const metric = (key: string, count: number, name = key) => ({
    key,
    name,
    count,
    percent: ratio(count, current.length),
  });
  const group = (key: "source" | "industry") =>
    Array.from(new Set(current.map((l) => l[key])))
      .map((k) => metric(k, current.filter((l) => l[key] === k).length))
      .sort((a, b) => b.count - a.count);
  const heatmap = Array.from({ length: 168 }, (_, i) => ({
    dayOfWeek: Math.floor(i / 24),
    hour: i % 24,
    count: 0,
  }));
  const dates = new Map<string, { date: string; count: number; completed: number; cancelled: number }>();
  for (const l of current) {
    heatmap[new Date(l.dateStr).getUTCDay() * 24 + l.hour].count++;
    const point = dates.get(l.dateStr) ?? { date: l.dateStr, count: 0, completed: 0, cancelled: 0 };
    point.count++;
    if (l.won) point.completed++;
    if (l.status === "LOST") point.cancelled++;
    dates.set(l.dateStr, point);
  }
  const volume = [...dates.values()].sort((a, b) => a.date.localeCompare(b.date));
  const priorityMatrix = stages.map((s) => {
    const list = current.filter((l) => l.status === s.code);
    const count = (p: string) => list.filter((l) => l.priority === p).length;
    return {
      status: s.labelEn,
      statusKey: s.code,
      total: list.length,
      LOW: count("LOW"),
      NORMAL: count("NORMAL"),
      HIGH: count("HIGH"),
      URGENT: count("URGENT"),
    };
  });
  const adminPerformance = Array.from(new Set(current.flatMap((l) => (l.assignedTo ? [l.assignedTo] : [])))).map(
    (adminId) => {
      const list = current.filter((l) => l.assignedTo === adminId),
        s = stats(list, to);
      return {
        adminId,
        adminName: list[0].assignedAdminName || "—",
        adminEmail: list[0].adminEmail,
        totalAssigned: s.totalLeads,
        completed: s.completedLeads,
        inProgress: s.pipelineLeads,
        avgDays: s.avgDaysToComplete,
        completionRate: s.completionRate,
      };
    },
  );
  return {
    kpi: {
      ...a,
      totalLeadsDelta: delta(a.totalLeads, b.totalLeads),
      completionRateDelta: delta(a.completionRate, b.completionRate),
      avgDaysDelta: delta(a.avgDaysToComplete, b.avgDaysToComplete),
      newThisWeekDelta: delta(a.newThisWeek, b.newThisWeek),
      highUrgentDelta: delta(a.highUrgentPercent, b.highUrgentPercent),
    },
    volume,
    completionTrend: volume,
    priorityMatrix,
    statusDistribution: priorityMatrix.map((s) => metric(s.statusKey, s.total, s.status)),
    sources: group("source"),
    topIndustries: group("industry").slice(0, 8),
    heatmap,
    adminPerformance,
    staleLeads: current.filter((l) => l.active && l.daysStuck >= 7).sort((a, b) => b.daysStuck - a.daysStuck),
    recentWins: current
      .filter((l) => l.won)
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
      .slice(0, 8),
    leads: current.map(
      ({
        id,
        requestId,
        name,
        phone,
        secondaryPhone,
        whatsapp,
        email,
        companyName,
        industry,
        businessType,
        status,
        priority,
        assignedAdminName,
        createdAt,
        source,
      }) => ({
        id,
        requestId,
        name,
        phone,
        secondaryPhone,
        whatsapp,
        email,
        companyName,
        industry,
        businessType,
        status,
        priority,
        assignedAdminName,
        createdAt,
        source,
      }),
    ),
  };
}
