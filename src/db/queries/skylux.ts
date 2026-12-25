import {getCairoParts,getCairoStartOfToday} from "@/lib/cairo-time";
import {expireHolds} from "@/lib/holds";
import { salesPerformance } from "@/lib/sales-performance";
// ============================================================
// SkyLux Properties × B-Blox — Unified CRM Database Queries
// ============================================================
import { db } from "@/db";
import {
  businessRequests,
  leadNotes,
  activityLogs,
  user,
  reDevelopers,
  reSectors,
  reUnits,
  financeContracts,
  financeInstallments,
  crmTasks,
  crmCampaigns,
  skyluxSettings,
  hrLeaveRequests,
  hrEmployees,
  type SkyLuxLostReason,
  type SkyLuxWhatsappTemplate,
} from "@/db/schema";
import { desc, eq, asc, and, inArray } from "drizzle-orm";
import { normalizeToSkyLuxStage, SKYLUX_STAGE_DEFINITIONS } from "@/lib/skylux-stages";

export const DEFAULT_LOST_REASONS: SkyLuxLostReason[] = [
  { id: "budget", labelEn: "Budget lower than market", labelAr: "الميزانية أقل من الأسعار المتاحة" },
  { id: "another_broker", labelEn: "Bought through another broker", labelAr: "اشترى عن طريق وسيط آخر" },
  { id: "postponed", labelEn: "Postponed buying decision", labelAr: "تأجيل قرار الشراء حالياً" },
  { id: "area_changed", labelEn: "Changed preferred location", labelAr: "تغيير المنطقة المطلوبة" },
  { id: "unreachable", labelEn: "Unreachable / wrong number", labelAr: "الرقم غير متاح أو خاطئ" },
  { id: "payment_plan", labelEn: "Installment plan didn't fit", labelAr: "خطة التقسيط غير مناسبة" },
];

export const DEFAULT_WHATSAPP_TEMPLATES: SkyLuxWhatsappTemplate[] = [
  {
    id: "first_contact",
    titleEn: "First Contact Greeting",
    titleAr: "رسالة الترحيب الأولى",
    bodyEn: "Hello {{name}}, this is {{agent}} from SkyLux Properties regarding your inquiry in {{area}}. When is a good time for a quick 2-minute call?",
    bodyAr: "أهلاً أستاذ {{name}}، معك {{agent}} من SkyLux Properties بخصوص استفسارك عن وحدات {{area}}. ما هو الوقت المناسب لمكالمة سريعة؟",
  },
  {
    id: "unit_brochure",
    titleEn: "Send Matching Unit & Plan",
    titleAr: "إرسال تفاصيل الوحدة وخطة السداد",
    bodyEn: "Hello {{name}}, here is a matching option in {{area}}: {{unit}} — {{price}} ({{plan}}). Let me know if you'd like to book a site visit this weekend.",
    bodyAr: "أهلاً أستاذ {{name}}، إليك وحدة مميزة في {{area}}: {{unit}} بسعر {{price}} ({{plan}}). يسعدني تنسيق معاينة ميدانية لك هذا الأسبوع.",
  },
  {
    id: "visit_confirm",
    titleEn: "Site Visit Confirmation",
    titleAr: "تأكيد موعد المعاينة",
    bodyEn: "Hello {{name}}, confirming our SkyLux site visit in {{area}} with {{agent}}. Looking forward to meeting you!",
    bodyAr: "أهلاً أستاذ {{name}}، نؤكد موعد معاينة مشروع {{area}} مع المستشار {{agent}} من SkyLux Properties. بانتظار تشريفك!",
  },
];

export async function getOrCreateSkyLuxSettings(conn: Pick<typeof db,"select"|"insert"|"update">=db) {
  const [existing] = await conn
    .select()
    .from(skyluxSettings)
    .where(eq(skyluxSettings.id, "default"))
    .limit(1);

  if (existing) {
    return {
      ...existing,
      lostReasons:
        existing.lostReasons && existing.lostReasons.length > 0
          ? existing.lostReasons
          : DEFAULT_LOST_REASONS,
      whatsappTemplates:
        existing.whatsappTemplates && existing.whatsappTemplates.length > 0
          ? existing.whatsappTemplates
          : DEFAULT_WHATSAPP_TEMPLATES,
    };
  }

  const allAgents = await conn
    .select()
    .from(user)
    .where(eq(user.isActive, true));
  const agentOrder = allAgents
    .filter((u) => ["SALES","AGENT"].includes(u.role))
    .map((u) => u.id);

  const [created] = await conn
    .insert(skyluxSettings)
    .values({
      id: "default",
      roundRobinEnabled: true,
      roundRobinOrder: agentOrder,
      roundRobinIndex: 0,
      skipAgentsOnLeave: true,
      autoReassignEnabled: true,
      autoReassignMinutes: 30,
      defaultAgentSharePercent: "40.00",
      lostReasons: DEFAULT_LOST_REASONS,
      whatsappTemplates: DEFAULT_WHATSAPP_TEMPLATES,
      stageLabels: {},
    })
    .onConflictDoNothing()
    .returning();

  return created || {
    id: "default",
    roundRobinEnabled: true,
    roundRobinOrder: agentOrder,
    roundRobinIndex: 0,
    skipAgentsOnLeave: true,
    autoReassignEnabled: true,
    autoReassignMinutes: 30,
    defaultAgentSharePercent: "40.00",
    lostReasons: DEFAULT_LOST_REASONS,
    whatsappTemplates: DEFAULT_WHATSAPP_TEMPLATES,
    stageLabels: {},
    updatedAt: new Date(),
  };
}

export async function pickNextRoundRobinAgent(conn: Pick<typeof db,"select"|"insert"|"update">=db): Promise<{ id: string; name: string } | null> {
  const settings = await getOrCreateSkyLuxSettings(conn);
  const allUsers = await conn.select().from(user).where(eq(user.isActive, true));
  const activeAgents = allUsers.filter((u) => ["SALES","AGENT"].includes(u.role));
  if (activeAgents.length === 0) {
    const fallback = allUsers.find(u=>["MANAGER","ADMIN","SUPER_ADMIN"].includes(u.role));
    return fallback ? { id: fallback.id, name: fallback.name } : null;
  }

  let candidateIds =
    settings.roundRobinOrder && settings.roundRobinOrder.length > 0
      ? settings.roundRobinOrder.filter((id) => activeAgents.some((a) => a.id === id))
      : activeAgents.map((a) => a.id);

  if (candidateIds.length === 0) {
    candidateIds = activeAgents.map((a) => a.id);
  }

  // Skip agents currently on approved leave if enabled
  if (settings.skipAgentsOnLeave) {
    const todayStr = new Date().toISOString().slice(0, 10);
    const [leaves, employees] = await Promise.all([
      conn.select().from(hrLeaveRequests).where(eq(hrLeaveRequests.status, "APPROVED")),
      conn.select().from(hrEmployees),
    ]);
    const onLeaveUserIds = new Set<string>();
    for (const lv of leaves) {
      if (lv.startDate <= todayStr && lv.endDate >= todayStr) {
        const emp = employees.find((e) => e.id === lv.employeeId);
        if (emp?.userId) onLeaveUserIds.add(emp.userId);
      }
    }
    const available = candidateIds.filter((id) => !onLeaveUserIds.has(id));
    if (available.length > 0) candidateIds = available;
  }

  if (!settings.roundRobinEnabled) {
    const first = activeAgents.find((a) => a.id === candidateIds[0]) || activeAgents[0];
    return { id: first.id, name: first.name };
  }

  const idx = (settings.roundRobinIndex || 0) % candidateIds.length;
  const chosenId = candidateIds[idx];
  const chosen = activeAgents.find((a) => a.id === chosenId) || activeAgents[0];

  await conn
    .update(skyluxSettings)
    .set({ roundRobinIndex: idx + 1, updatedAt: new Date() })
    .where(eq(skyluxSettings.id, "default"));

  return { id: chosen.id, name: chosen.name };
}

export async function getSkyLuxDashboardData(options: {
  period?: "today" | "week" | "month" | "all";
  scopedAgentId?: string;
}) {
  const period = options.period || "week";
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfWeek = new Date(startOfToday.getTime() - 7 * 86400000);
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const periodStart =
    period === "today"
      ? startOfToday
      : period === "week"
      ? startOfWeek
      : period === "month"
      ? startOfMonth
      : new Date(0);

  const [allLeads, allTasks, allContracts, allUsers] = await Promise.all([
    db.select().from(businessRequests).where(eq(businessRequests.isArchived, false)).orderBy(desc(businessRequests.createdAt)),
    db.select().from(crmTasks).orderBy(asc(crmTasks.dueAt)),
    db.select().from(financeContracts).orderBy(desc(financeContracts.createdAt)),
    db.select().from(user).where(eq(user.isActive, true)),
  ]);

  const scopedLeads = options.scopedAgentId
    ? allLeads.filter((l) => l.assignedTo === options.scopedAgentId)
    : allLeads;

  const periodLeads = scopedLeads.filter((l) => new Date(l.createdAt) >= periodStart);

  const scopedTasks = options.scopedAgentId
    ? allTasks.filter((t) => t.assignedTo === options.scopedAgentId)
    : allTasks;

  const openTasks = scopedTasks.filter((t) => t.status === "OPEN");
  const endOfToday = new Date(startOfToday.getTime() + 86400000);

  const callsDueTasks = openTasks.filter(
    (t) => t.taskType !== "SITE_VISIT" && new Date(t.dueAt) <= endOfToday
  );

  const visitsBookedLeads = scopedLeads.filter((l) => {
    const st = normalizeToSkyLuxStage(l.status);
    return st === "SITE_VISIT_BOOKED" || Boolean(l.siteVisitAt);
  });

  const scopedDeals = options.scopedAgentId
    ? allContracts.filter((c) => c.agentUserId === options.scopedAgentId)
    : allContracts;

  const dealsInPeriod = scopedDeals.filter((d) => d.dealStage !== "CANCELLED" && d.status !== "CANCELLED");

  // Source breakdown
  const sourceBase = periodLeads.length > 0 ? periodLeads : scopedLeads;
  const totalForSource = Math.max(sourceBase.length, 1);
  let metaCount = 0;
  let webCount = 0;
  let waCallCount = 0;

  for (const l of sourceBase) {
    const s = (l.source || "").toUpperCase();
    if (s === "META_AD" || s === "FACEBOOK" || s === "INSTAGRAM") metaCount++;
    else if (s === "WEBSITE" || s === "6_STEP_FORM" || s === "CONTACT_FORM" || s === "SERVICE_CARD") webCount++;
    else waCallCount++;
  }

  const metaPct = Math.round((metaCount / totalForSource) * 100);
  const webPct = Math.round((webCount / totalForSource) * 100);
  const waCallPct = Math.max(0, 100 - metaPct - webPct);

  // Agent board
  const visibleAgents = allUsers.filter((u) => {
    if (u.role === "DEV_ADMIN") return false;
    if (options.scopedAgentId) return u.id === options.scopedAgentId;
    return ["SALES","AGENT"].includes(u.role) || allLeads.some((l) => l.assignedTo === u.id);
  });

  const agentBoard = visibleAgents.map((ag) => {
    const agLeads = allLeads.filter((l) => l.assignedTo === ag.id);
    const replySamples = agLeads
      .map((l) => l.replyMinutes)
      .filter((m): m is number => typeof m === "number" && m > 0);
    const avgReplyMin =
      replySamples.length > 0
        ? Math.round(replySamples.reduce((a, b) => a + b, 0) / replySamples.length)
        : 14;
    const visits = agLeads.filter(
      (l) => normalizeToSkyLuxStage(l.status) === "SITE_VISIT_BOOKED" || Boolean(l.siteVisitAt)
    ).length;
    const deals = allContracts.filter(
      (c) => c.agentUserId === ag.id && c.dealStage !== "CANCELLED"
    ).length;

    return {
      id: ag.id,
      name: ag.name.split(" (")[0],
      fullName: ag.name,
      leadsCount: agLeads.length,
      avgReplyMin,
      visitsCount: visits,
      dealsCount: deals,
    };
  });

  // Calls due now list (oldest / overdue first)
  const callsDueNow = openTasks.slice(0, 6).map((t) => {
    const due = new Date(t.dueAt);
    const isLate = due.getTime() < now.getTime();
    const daysLate = Math.max(1, Math.floor((now.getTime() - due.getTime()) / 86400000));
    const timeStr = due.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
    return {
      id: t.id,
      leadId: t.leadId,
      leadName: t.leadName,
      leadPhone: t.leadPhone || "",
      area: t.area || "Madinaty",
      taskType: t.taskType,
      title: t.title,
      subtitle: t.subtitle || "",
      timeStr,
      dueAtIso: due.toISOString(),
      isLate,
      daysLate: due.getTime() < startOfToday.getTime() ? daysLate : 0,
    };
  });

  const newStageLeadsCount = periodLeads.filter(
    (l) => normalizeToSkyLuxStage(l.status) === "NEW"
  ).length;

  return {
    numbers: {
      newLeads: period === "all" ? scopedLeads.length : Math.max(newStageLeadsCount, periodLeads.length),
      callsDue: callsDueTasks.length,
      visitsBooked: visitsBookedLeads.length,
      dealsCount: dealsInPeriod.length,
    },
    callsDueNow,
    sources: {
      total: sourceBase.length,
      metaPct,
      webPct,
      waCallPct,
      metaCount,
      webCount,
      waCallCount,
    },
    agentBoard,
    agents: allUsers
      .filter((u) => u.role !== "DEV_ADMIN")
      .map((u) => ({ id: u.id, name: u.name.split(" (")[0], fullName: u.name, role: u.role })),
  };
}

export async function getSkyLuxPipelineData(scope:string[]|null) {
  const [allLeads, allUsers, allUnits] = await Promise.all([
    db.select().from(businessRequests).where(eq(businessRequests.isArchived, false)).orderBy(desc(businessRequests.updatedAt)),
    db.select().from(user).where(and(eq(user.isActive,true),scope?inArray(user.id,scope):undefined)),
    db.select().from(reUnits).where(eq(reUnits.status, "AVAILABLE")),
  ]);

  const userMap = new Map(allUsers.map((u) => [u.id, u.name.split(" (")[0]]));
  const now = Date.now();

  const leads = (scope
    ? allLeads.filter((l) => scope.includes(l.assignedTo||""))
    : allLeads
  ).map((l) => {
    const stage = normalizeToSkyLuxStage(l.status);
    const updatedMs = new Date(l.updatedAt || l.createdAt).getTime();
    const daysInStage = Math.floor((now - updatedMs) / 86400000);
    const followUpMs = l.followUpAt ? new Date(l.followUpAt).getTime() : null;
    const isOverdue =
      stage !== "COMMISSION_COLLECTED" &&
      stage !== "LOST" &&
      (daysInStage >= 5 || (followUpMs !== null && followUpMs < now));

    return {
      id: l.id,
      requestId: l.requestId,
      name: l.name,
      phone: l.phone,
      area: l.area || "—",
      unitType: l.unitType || l.spaceRequirement || "—",
      budgetLabel: l.budgetLabel || "",
      eoiAmount: l.eoiAmount ? Number(l.eoiAmount) : 0,
      stage,
      nextStep: l.nextStep || "",
      assignedTo: l.assignedTo || "",
      agentName: (l.assignedTo && userMap.get(l.assignedTo)) || "Unassigned",
      daysInStage,
      isOverdue,
      lostReason: l.lostReason || "",
    };
  });

  const settings = await getOrCreateSkyLuxSettings();

  return {
    leads,
    stages: SKYLUX_STAGE_DEFINITIONS,
    agents: allUsers
      .filter((u) => u.role !== "DEV_ADMIN")
      .map((u) => ({ id: u.id, name: u.name.split(" (")[0] })),
    availableUnits: allUnits.filter(u => u.status === "AVAILABLE").map((u) => ({
      id: u.id,
      title: u.unitTitle || `${u.unitType || "Unit"} ${u.unitCode}`,
      unitCode: u.unitCode,
      areaName: u.areaName || "Madinaty",
      price: Number(u.price),
    })),
    lostReasons: settings.lostReasons,
  };
}

export async function getSkyLuxInventoryFull(scope:string[]|null=null) {
  await expireHolds();
  const [developers, sectors, units, leads, settings] = await Promise.all([
    db.select().from(reDevelopers).orderBy(asc(reDevelopers.id)),
    db.select().from(reSectors).orderBy(asc(reSectors.id)),
    db.select().from(reUnits).orderBy(asc(reUnits.id)),
    db.select().from(businessRequests).where(and(eq(businessRequests.isArchived,false),scope?inArray(businessRequests.assignedTo,scope):undefined)).orderBy(desc(businessRequests.createdAt)),
    getOrCreateSkyLuxSettings(),
  ]);

  const devMap = new Map(developers.map((d) => [d.id, d]));
  const secMap = new Map(sectors.map((s) => [s.id, s]));

  const enrichedUnits = units.map((u) => {
    const dev = devMap.get(u.developerId);
    const sec = secMap.get(u.sectorId);
    return {
      ...u,
      priceNum: Number(u.price || 0),
      developerNameEn: dev?.nameEn || "SkyLux Partner Developer",
      developerNameAr: dev?.nameAr || "مطور عقاري شريك",
      projectNameEn: sec?.nameEn || u.areaName || "Madinaty",
      projectNameAr: sec?.nameAr || u.areaName || "مدينتي",
      displayTitle: u.unitTitle || `${u.unitType || "Apartment"} ${u.unitCode}`,
    };
  });

  const openLeads = leads
    .filter((l) => {
      const st = normalizeToSkyLuxStage(l.status);
      return st !== "LOST" && st !== "COMMISSION_COLLECTED";
    })
    .map((l) => ({
      id: l.id,
      name: l.name,
      phone: l.phone,
      area: l.area || "Madinaty",
      budgetLabel: l.budgetLabel || "",
      budgetMin: l.budgetMin ? Number(l.budgetMin) : null,
      budgetMax: l.budgetMax ? Number(l.budgetMax) : null,
      stage: normalizeToSkyLuxStage(l.status),
    }));

  return {
    developers,
    sectors,
    units: enrichedUnits,
    openLeads,
    whatsappTemplates: settings.whatsappTemplates,
  };
}

export async function getSkyLuxUnitCardById(unitId: number,scope:string[]|null=null) {
  const full = await getSkyLuxInventoryFull(scope);
  const unit = full.units.find((u) => u.id === unitId);
  if (!unit) return null;

  const unitPrice = unit.priceNum;
  const matchingLeads = full.openLeads.filter((l) => {
    const areaMatch =
      !l.area ||
      !unit.areaName ||
      l.area.toLowerCase() === unit.areaName.toLowerCase();
    const budgetMatch =
      l.budgetMin && l.budgetMax
        ? unitPrice >= l.budgetMin * 0.75 && unitPrice <= l.budgetMax * 1.25
        : true;
    return areaMatch && budgetMatch;
  });

  const sector = full.sectors.find((s) => s.id === unit.sectorId);

  return {
    unit,
    paymentPlans: sector?.paymentPlans || [],
    matchingLeads,
    allOpenLeads: full.openLeads,
    whatsappTemplates: full.whatsappTemplates,
  };
}

export async function getSkyLuxDealsFull(scope: string[] | null, external: boolean, paymentsOnly: boolean) {
  const [contracts, installments, developers, units, leads, users, settings] = await Promise.all([
    db.select().from(financeContracts).orderBy(desc(financeContracts.createdAt)),
    db.select().from(financeInstallments).orderBy(asc(financeInstallments.installmentNo)),
    db.select().from(reDevelopers),
    db.select().from(reUnits),
    db.select().from(businessRequests).where(and(eq(businessRequests.isArchived, false), scope ? inArray(businessRequests.assignedTo, scope) : undefined)),
    db.select().from(user).where(eq(user.isActive, true)),
    getOrCreateSkyLuxSettings(),
  ]);

  const devMap = new Map(developers.map((d) => [d.id, d]));

  const filteredContracts = scope && !paymentsOnly
    ? contracts.filter((c) => scope.includes(c.agentUserId ?? ""))
    : contracts;

  const deals = filteredContracts.map((c) => {
    const dealPayments = installments.filter((i) => i.contractId === c.id);
    const dev = c.developerId ? devMap.get(c.developerId) : undefined;
    const paidTotal =
      Number(c.eoiAmount || 0) +
      Number(c.reservationAmount || 0) +
      dealPayments
        .filter((p) => p.status === "PAID")
        .reduce((acc, p) => acc + Number(p.paidAmount || p.amount || 0), 0);

    const unitPriceNum = Number(c.unitPrice || 0);
    const commRate = Number(c.commissionRate ?? dev?.commissionRate);
    const totalCommission = Number(c.commissionAmount ?? Math.round(unitPriceNum * commRate / 100));
    const agentSharePct = Number(c.agentSharePercent ?? settings.defaultAgentSharePercent);
    const agentCommission = Math.round(totalCommission * agentSharePct / 100);
    const skyluxNetCommission = totalCommission - agentCommission;

    return {
      ...c,
      documents:external?[]:c.documents,
      unitPriceNum,
      eoiAmountNum: Number(c.eoiAmount || 0),
      reservationAmountNum: Number(c.reservationAmount || 0),
      paidTotal,
      commRate,
      totalCommission,
      agentSharePct,
      agentCommission,
      skyluxNetCommission: external ? 0 : skyluxNetCommission,
      ...(external ? {commissionRate: "0", commissionAmount: "0", agentSharePercent: "0", commRate: 0, totalCommission: 0, agentSharePct: 0} : {}),
      developerName: dev?.nameEn || c.projectName,
      payments: dealPayments,
    };
  });

  return {
    deals,
    leads: (paymentsOnly ? [] : leads).map((l) => ({
      id: l.id,
      name: l.name,
      phone: l.phone,
      area: l.area || "—",
      assignedTo: l.assignedTo,
    })),
    availableUnits: (paymentsOnly?[]:units)
      .filter((u) => u.status === "AVAILABLE")
      .map((u) => ({
        id: u.id,
        unitCode: u.unitCode,
        title: u.unitTitle || `${u.unitType || "Unit"} ${u.unitCode}`,
        areaName: u.areaName || "—",
        price: Number(u.price || 0),
        developerId: u.developerId,
      })),
    agents: users
      .filter((u) => !paymentsOnly&&u.role!=="DEV_ADMIN"&&(!scope||scope.includes(u.id)))
      .map((u) => ({ id: u.id, name: u.name.split(" (")[0] })),
    defaultAgentSharePercent: Number(settings.defaultAgentSharePercent),
  };
}

export async function getSkyLuxTasksFull(scope:string[]|null) {
  const [tasks, leads, users] = await Promise.all([
    db.select().from(crmTasks).orderBy(asc(crmTasks.dueAt)),
    db.select().from(businessRequests).where(and(eq(businessRequests.isArchived,false),scope?inArray(businessRequests.assignedTo,scope):undefined)).orderBy(desc(businessRequests.createdAt)),
    db.select().from(user).where(and(eq(user.isActive,true),scope?inArray(user.id,scope):undefined)),
  ]);

  const scoped = scope
    ? tasks.filter((t) => scope.includes(t.assignedTo||""))
    : tasks;

  const now = new Date();
  const startOfToday = getCairoStartOfToday(now);
  const endOfToday = new Date(startOfToday.getTime() + 86400000);
  const endOfWeek = new Date(startOfToday.getTime() + 7 * 86400000);

  const enriched = scoped.map((t) => {
    const due = new Date(t.dueAt);
    const isOpen = t.status === "OPEN";
    const isLate = isOpen && due.getTime() < startOfToday.getTime();
    const isDueToday =
      isOpen && due.getTime() >= startOfToday.getTime() && due.getTime() < endOfToday.getTime();
    const isThisWeek =
      isOpen && due.getTime() >= startOfToday.getTime() && due.getTime() < endOfWeek.getTime();
    const daysLate = isLate
      ? Math.max(1, Math.floor((startOfToday.getTime() - due.getTime()) / 86400000))
      : 0;

    return {
      ...t,
      dueAtIso: due.toISOString(),
      dateKey: getCairoParts(due).dateStr,
      timeStr: due.toLocaleTimeString("en-GB", { timeZone:"Africa/Cairo", hour: "2-digit", minute: "2-digit" }),
      isLate,
      isDueToday,
      isThisWeek,
      daysLate,
    };
  });

  return {
    tasks: enriched,
    counts: {
      late: enriched.filter((t) => t.isLate).length,
      today: enriched.filter((t) => t.isDueToday).length,
      thisWeek: enriched.filter((t) => t.isThisWeek || t.isLate).length,
      done: enriched.filter((t) => t.status === "DONE").length,
    },
    leads: leads.map((l) => ({
      id: l.id,
      name: l.name,
      phone: l.phone,
      area: l.area || "—",
      assignedTo: l.assignedTo,
    })),
    agents: users
      .filter((u) => u.role !== "DEV_ADMIN")
      .map((u) => ({ id: u.id, name: u.name.split(" (")[0] })),
  };
}

export async function getSkyLuxReportsFull(filters?: {
  period?: "month" | "quarter" | "all";
  source?: string;
  agentId?: string;
}) {
  const [campaigns, allLeads, allContracts, allUsers] = await Promise.all([
    db.select().from(crmCampaigns).orderBy(desc(crmCampaigns.leadsCount)),
    db.select().from(businessRequests).where(eq(businessRequests.isArchived, false)).orderBy(desc(businessRequests.createdAt)),
    db.select().from(financeContracts),
    db.select().from(user).where(eq(user.isActive, true)),
  ]);

  let filteredLeads = allLeads;
  if (filters?.source && filters.source !== "ALL") {
    filteredLeads = filteredLeads.filter(
      (l) => (l.source || "").toUpperCase() === filters.source!.toUpperCase()
    );
  }
  if (filters?.agentId && filters.agentId !== "ALL") {
    filteredLeads = filteredLeads.filter((l) => l.assignedTo === filters.agentId);
  }

  const filteredCampaigns =
    filters?.source && filters.source !== "ALL"
      ? campaigns.filter((c) => c.source.toUpperCase() === filters.source!.toUpperCase())
      : campaigns;

  const { funnel, agentStats } = salesPerformance(filteredLeads, allUsers, allContracts);

  return {
    campaigns: filteredCampaigns.map((c) => ({
      ...c,
      cplNum: Number(c.costPerLeadEgp || 0),
      totalSpendEgp: Number(c.costPerLeadEgp || 0) * c.leadsCount,
    })),
    funnel,
    agentStats,
    agents: allUsers
      .filter((u) => u.role !== "DEV_ADMIN")
      .map((u) => ({ id: u.id, name: u.name.split(" (")[0] })),
    exportRows: filteredLeads.map((l) => ({
      RequestID: l.requestId,
      BuyerName: l.name,
      Phone: l.phone,
      Area: l.area || "Madinaty",
      UnitType: l.unitType || "Apartment",
      Budget: l.budgetLabel || "",
      Source: l.source,
      Campaign: l.campaign || "",
      Stage: normalizeToSkyLuxStage(l.status),
      NextStep: l.nextStep || "",
      LostReason: l.lostReason || "",
      CreatedAt: new Date(l.createdAt).toISOString().slice(0, 10),
    })),
  };
}


export async function getSalesPerformanceData(scope:string[]|null=null) {
  const [leads, agents, contracts] = await Promise.all([
    db.select({
      createdAt: businessRequests.createdAt,
      status: businessRequests.status,
      assignedTo: businessRequests.assignedTo,
      replyMinutes: businessRequests.replyMinutes,
      siteVisitAt: businessRequests.siteVisitAt,
    }).from(businessRequests).where(and(eq(businessRequests.isArchived,false),scope?inArray(businessRequests.assignedTo,scope):undefined)),
    db.select({ id: user.id, name: user.name, role: user.role })
      .from(user).where(and(eq(user.isActive,true),scope?inArray(user.id,scope):undefined)),
    db.select({
      createdAt: financeContracts.createdAt,
      agentUserId: financeContracts.agentUserId,
      dealStage: financeContracts.dealStage,
    }).from(financeContracts).where(scope?inArray(financeContracts.agentUserId,scope):undefined),
  ]);
  return { leads, agents, contracts };
}
