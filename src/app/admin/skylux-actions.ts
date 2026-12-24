"use server";

// ============================================================
// SkyLux Properties × B-Blox — Server Actions for All 10 Screens
// Server-enforced 6-role RBAC, sequential stage gates (Bug #9),
// unit locking (Bug #3), real unit prices (Bug #4), Cairo time (Bug #14/#16)
// ============================================================
import {cancelLockedDeal,supersede} from "@/lib/review-transaction";
import { db } from "@/db";
import {
  businessRequests,
  activityLogs,
  leadNotes,
  reDevelopers,
  reSectors,
  reUnits,
  financeContracts,
  financeInstallments,
  financeTransactions,
  financeCommissions,
  hrEmployees,
  crmTasks,
  crmCampaigns,
  skyluxSettings,
  user,
  type SkyLuxLostReason,
  type SkyLuxWhatsappTemplate,
} from "@/db/schema";
import { and, eq, inArray, ne } from "drizzle-orm";
import { requireAuth, requirePermission } from "@/lib/auth/permissions";
import { logActivity } from "@/db/queries/activity";
import { dispatchNotification } from "@/db/queries/notifications";
import { pickNextRoundRobinAgent, getOrCreateSkyLuxSettings } from "@/db/queries/skylux";
import { normalizeToSkyLuxStage, getSkyLuxStageDef, formatEgpShort } from "@/lib/skylux-stages";
import { checkStageGate, isTerminalStage } from "@/lib/stage-gates";
import { getScopedTeamUserIds, normalizeSkyLuxRole } from "@/lib/rbac";
import { validateEgyptOrIntlPhone, canonicalPhoneKey } from "@/lib/phone-validation";
import {
  parseCairoLocalToDate,
  isPastInCairo,
  formatCairoShortDay,
  formatCairoTime,
  getCairoParts,
} from "@/lib/cairo-time";
import type { ActionResult, SkyLuxStage } from "@/types";
import { revalidatePath } from "next/cache";

type Actor = { id: string; name: string; email: string; role: string };
type Lead = typeof businessRequests.$inferSelect;

function revalidateAllCrmPaths(leadId?: number, unitId?: number) {
  revalidatePath("/admin/dashboard");
  revalidatePath("/admin/leads");
  revalidatePath("/admin/pipeline");
  revalidatePath("/admin/inventory");
  revalidatePath("/admin/units");
  revalidatePath("/admin/deals");
  revalidatePath("/admin/finance-installments");
  revalidatePath("/admin/tasks");
  revalidatePath("/admin/analytics");
  revalidatePath("/admin/settings");
  revalidatePath("/admin/audit-trail");
  if (leadId) revalidatePath(`/admin/leads/${leadId}`);
  if (unitId) revalidatePath(`/admin/inventory/${unitId}`);
}

function pickLang(lang: string | undefined, en: string, ar?: string) {
  return lang === "ar" && ar ? ar : en;
}

/**
 * Server-side lead ownership guard (Bug #5 + Section 3 RBAC).
 * ADMIN: all leads · MANAGER: own + direct reports + unassigned · SALES/AGENT: own only · HR/FINANCE: no lead work.
 */
async function assertLeadAccess(actor: Actor, lead: Lead) {
  const norm = normalizeSkyLuxRole(actor.role);
  if (norm === "ADMIN") return;
  if (norm === "HR" || norm === "FINANCE") {
    throw new Error("Forbidden: your role cannot work on buyer leads.");
  }
  const scope = await getScopedTeamUserIds(actor);
  if (scope === null) return;
  if (norm === "MANAGER" && !lead.assignedTo) return;
  if (!lead.assignedTo || !scope.includes(lead.assignedTo)) {
    throw new Error("Forbidden: this buyer is assigned to another consultant.");
  }
}

async function getLeadOr404(leadId: number) {
  const [lead] = await db.select().from(businessRequests).where(eq(businessRequests.id, leadId)).limit(1);
  return lead?.isArchived ? null : lead || null;
}

function clean(v: string | null | undefined): string | null {
  const t = (v || "").trim();
  return t ? t : null;
}

// ============================================================
// 1. LEADS: CREATE (+ NEW LEAD), DUPLICATE CHECK, IMPORT & ASSIGN
// ============================================================
export async function createSkyLuxLeadAction(payload: {
  name: string;
  nameAr?: string;
  phone: string;
  email?: string;
  area?: string;
  unitType?: string;
  bedrooms?: number | null;
  budgetLabel?: string;
  budgetMin?: number;
  budgetMax?: number;
  paymentMethod?: string;
  source?: string;
  campaign?: string;
  notes?: string;
  assignedTo?: string;
  nextStep?: string;
  allowDuplicate?: boolean;
  lang?: "ar" | "en";
}): Promise<ActionResult<{ id: number; matchedExisting?: boolean; matchedName?: string }>> {
  try {
    const { user: actor } = await requirePermission("leads.create");
    const norm = normalizeSkyLuxRole(actor.role);
    const cleanName = payload.name.trim();
    if (!cleanName) {
      return { success: false, error: pickLang(payload.lang, "Buyer name is required.", "اسم المشتري مطلوب.") };
    }

    // Bug #6: strict Egyptian / international phone validation on the server
    const phoneCheck = validateEgyptOrIntlPhone(payload.phone);
    if (!phoneCheck.valid) {
      return {
        success: false,
        error: pickLang(payload.lang, phoneCheck.errorEn || "Invalid phone", phoneCheck.errorAr),
      };
    }
    const cleanPhone = phoneCheck.normalized;
    const key = phoneCheck.digitsKey;

    const existingAll = await db
      .select({
        id: businessRequests.id,
        name: businessRequests.name,
        requestId: businessRequests.requestId,
        phone: businessRequests.phone,
        secondaryPhone: businessRequests.secondaryPhone,
        whatsapp: businessRequests.whatsapp,
      })
      .from(businessRequests);
    const duplicate = existingAll.find(
      (l) =>
        canonicalPhoneKey(l.phone) === key ||
        canonicalPhoneKey(l.whatsapp) === key ||
        (l.secondaryPhone && canonicalPhoneKey(l.secondaryPhone) === key),
    );

    if (duplicate) {
      const scope = await getScopedTeamUserIds(actor);
      const existing = await getLeadOr404(duplicate.id);
      if (!existing || (scope && !scope.includes(existing.assignedTo || "")))
        return {
          success: false,
          error: pickLang(
            payload.lang,
            "Number already registered. Contact a manager.",
            "الرقم مسجل بالفعل. تواصل مع المدير.",
          ),
        };
    }
    if (duplicate && !payload.allowDuplicate) {
      return {
        success: false,
        error: pickLang(
          payload.lang,
          `Repeated mobile number: ${duplicate.name} (${duplicate.requestId}) already uses ${duplicate.phone}.`,
          `رقم موبايل مكرر: ${duplicate.name} (${duplicate.requestId}) مسجل بنفس الرقم ${duplicate.phone}.`,
        ),
        data: { id: duplicate.id, matchedExisting: true, matchedName: duplicate.name },
      };
    }

    // Owner resolution: SALES/AGENT always own their own leads; MANAGER may assign within team; ADMIN anyone.
    let ownerId = "";
    let ownerName = actor.name.split(" (")[0];
    if (norm === "SALES" || norm === "AGENT") {
      ownerId = actor.id;
    } else if (payload.assignedTo) {
      const scope = await getScopedTeamUserIds(actor);
      if (scope !== null && !scope.includes(payload.assignedTo)) {
        return {
          success: false,
          error: pickLang(
            payload.lang,
            "You can only assign leads to your own team.",
            "يمكنك إسناد العملاء لفريقك فقط.",
          ),
        };
      }
      const [found] = await db.select().from(user).where(eq(user.id, payload.assignedTo)).limit(1);
      if (!found?.isActive || ["HR", "FINANCE"].includes(found.role))
        return { success: false, error: "Invalid sales employee." };
      ownerId = found.id;
      ownerName = found.name.split(" (")[0];
    } else {
      const picked = await pickNextRoundRobinAgent();
      if (picked) {
        ownerId = picked.id;
        ownerName = picked.name.split(" (")[0];
      } else {
        ownerId = actor.id;
      }
    }

    const reqId = `SLX-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const firstCallAt = new Date(Date.now() + 30 * 60000);
    const nextStepText = payload.nextStep?.trim() || `Call today ${formatCairoTime(firstCallAt)}`;

    // Bug #10: never inject fake defaults — store null when not entered
    const area = clean(payload.area);
    const unitType = clean(payload.unitType);
    const budgetLabel = clean(payload.budgetLabel);

    const [inserted] = await db
      .insert(businessRequests)
      .values({
        requestId: reqId,
        name: cleanName,
        nameAr: clean(payload.nameAr),
        phone: cleanPhone,
        whatsapp: cleanPhone,
        email: clean(payload.email),
        companyName: "",
        industry: "",
        businessType: "",
        area,
        unitType,
        bedrooms: payload.bedrooms && payload.bedrooms > 0 ? Math.round(payload.bedrooms) : null,
        paymentMethod: clean(payload.paymentMethod),
        budgetLabel,
        budgetMin: payload.budgetMin ? String(payload.budgetMin) : null,
        budgetMax: payload.budgetMax ? String(payload.budgetMax) : null,
        source: payload.source || "WALK_IN",
        campaign: clean(payload.campaign),
        additionalNotes: clean(payload.notes),
        status: "NEW",
        priority: "NORMAL",
        assignedTo: ownerId || null,
        assignedAt: new Date(),
        followUpAt: firstCallAt,
        nextStep: nextStepText,
      })
      .returning();

    await db.insert(crmTasks).values({
      leadId: inserted.id,
      leadName: cleanName,
      leadPhone: cleanPhone,
      area,
      assignedTo: ownerId || actor.id,
      assignedName: ownerName,
      taskType: "CALL",
      title: `Call ${cleanName}`,
      subtitle: `${area || "—"} · first contact`,
      dueAt: firstCallAt,
      status: "OPEN",
    });

    await logActivity({
      adminId: actor.id,
      leadId: inserted.id,
      action: "lead.created",
      metadata: {
        requestId: reqId,
        buyer: cleanName,
        area,
        source: payload.source || "WALK_IN",
        assignedAgent: ownerName,
      },
    });

    if (ownerId && ownerId !== actor.id) {
      await dispatchNotification({
        type: "LEAD_ASSIGNED",
        leadId: inserted.id,
        actorId: actor.id,
        targetUserIds: [ownerId],
        titleEn: `New Lead Assigned: ${cleanName}`,
        titleAr: `تم إسناد عميل جديد: ${payload.nameAr?.trim() || cleanName}`,
        messageEn: `${cleanName} (${area || "area not specified"}) arrived via ${payload.source || "Walk-in"}. Next step: ${nextStepText}.`,
        messageAr: `وصل العميل ${payload.nameAr?.trim() || cleanName} (${area || "منطقة غير محددة"}) وتم إسناده إليك. الخطوة التالية: ${nextStepText}.`,
        link: `/admin/leads/${inserted.id}`,
        includeSuperAdmins: true,
      });
    }

    revalidateAllCrmPaths(inserted.id);
    return { success: true, data: { id: inserted.id } };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Failed to create lead" };
  }
}

export async function importSkyLuxLeadsAction(
  rows: Array<{ name: string; phone: string; area?: string; source?: string; unitType?: string; budget?: string }>,
): Promise<ActionResult<{ created: number; matched: number; rejected: number }>> {
  try {
    const { user: actor } = await requirePermission("leads.create");
    const norm = normalizeSkyLuxRole(actor.role);
    const existingAll = await db.select().from(businessRequests);
    const phoneMap = new Map(
      existingAll.flatMap((l) =>
        [l.phone, l.secondaryPhone, l.whatsapp].filter(Boolean).map((v) => [canonicalPhoneKey(v), l] as const),
      ),
    );

    let created = 0;
    let matched = 0;
    let rejected = 0;

    for (const r of rows) {
      if (!r.name?.trim()) continue;
      const check = validateEgyptOrIntlPhone(r.phone);
      if (!check.valid) {
        rejected++;
        continue;
      }
      const match = phoneMap.get(check.digitsKey);
      if (match) {
        matched++;
        continue;
      }

      const picked =
        norm === "SALES" || norm === "AGENT"
          ? { id: actor.id, name: actor.name }
          : await pickNextRoundRobinAgent();
      const reqId = `SLX-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}-${created}`;
      const due = new Date(Date.now() + (created + 1) * 3600000);
      const [ins] = await db
        .insert(businessRequests)
        .values({
          requestId: reqId,
          name: r.name.trim(),
          phone: check.normalized,
          whatsapp: check.normalized,
          companyName: "",
          industry: "",
          businessType: "",
          area: clean(r.area),
          unitType: clean(r.unitType),
          budgetLabel: clean(r.budget),
          source: r.source || "EXCEL_IMPORT",
          status: "NEW",
          priority: "NORMAL",
          assignedTo: picked?.id || actor.id,
          assignedAt: new Date(),
          followUpAt: due,
          nextStep: "New, not called",
        })
        .returning();

      phoneMap.set(check.digitsKey, ins);
      await db.insert(crmTasks).values({
        leadId: ins.id,
        leadName: ins.name,
        leadPhone: ins.phone,
        area: ins.area,
        assignedTo: picked?.id || actor.id,
        assignedName: picked?.name.split(" (")[0] || actor.name.split(" (")[0],
        taskType: "CALL",
        title: `Call ${ins.name}`,
        subtitle: `${ins.area || "—"} · imported lead`,
        dueAt: due,
        status: "OPEN",
      });
      created++;
    }

    await logActivity({
      adminId: actor.id,
      action: "lead.imported_excel",
      metadata: { created, matchedByMobile: matched, rejectedInvalidPhone: rejected },
    });

    revalidateAllCrmPaths();
    return { success: true, data: { created, matched, rejected } };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Excel import failed" };
  }
}

export async function bulkAssignSkyLuxLeadsAction(
  leadIds: number[],
  targetAgentId: string,
): Promise<ActionResult> {
  try {
    const { user: actor } = await requirePermission("leads.assign");
    if (!leadIds.length || !targetAgentId) {
      return { success: false, error: "Select at least one lead and an agent." };
    }

    const scope = await getScopedTeamUserIds(actor);
    if (scope !== null && !scope.includes(targetAgentId)) {
      return { success: false, error: "Managers can only reassign leads within their own team." };
    }

    const [agent] = await db.select().from(user).where(eq(user.id, targetAgentId)).limit(1);
    if (!agent || agent.isActive === false)
      return { success: false, error: "Target agent not found or inactive." };
    const agentRole = normalizeSkyLuxRole(agent.role);
    if (agentRole === "HR" || agentRole === "FINANCE") {
      return { success: false, error: "Leads can only be assigned to Sales, Agent or Manager accounts." };
    }

    if (scope !== null) {
      const leads = await db.select().from(businessRequests).where(inArray(businessRequests.id, leadIds));
      const outside = leads.filter((l) => l.assignedTo && !scope.includes(l.assignedTo));
      if (outside.length > 0) {
        return { success: false, error: "Some selected leads belong to another team." };
      }
    }

    await db.transaction(async (tx) => {
      await tx
        .update(businessRequests)
        .set({ assignedTo: targetAgentId, assignedAt: new Date(), updatedAt: new Date() })
        .where(inArray(businessRequests.id, leadIds));

      await tx
        .update(crmTasks)
        .set({ assignedTo: targetAgentId, assignedName: agent.name.split(" (")[0], updatedAt: new Date() })
        .where(and(inArray(crmTasks.leadId, leadIds), eq(crmTasks.status, "OPEN")));
    });
    await logActivity({
      adminId: actor.id,
      action: "lead.assigned",
      metadata: { leadIds, assignedTo: agent.name, assignedToId: agent.id },
    });

    revalidateAllCrmPaths();
    return { success: true };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Bulk assign failed" };
  }
}

// ============================================================
// 2. LEAD PROFILE — THE 8 BUYER ACTIONS (PDF PAGE 11)
// ============================================================
export async function logLeadInteractionAction(payload: {
  leadId: number;
  channel: "CALL" | "WHATSAPP" | "NOTE";
  summary: string;
  durationMinutes?: number;
}): Promise<ActionResult> {
  try {
    const { user: actor } = await requirePermission("leads.add_notes");
    const lead = await getLeadOr404(payload.leadId);
    if (!lead) return { success: false, error: "Lead not found." };
    await assertLeadAccess(actor, lead);

    const prefix =
      payload.channel === "CALL"
        ? `Call${payload.durationMinutes ? `, ${payload.durationMinutes} min` : ""}: `
        : payload.channel === "WHATSAPP"
          ? "WhatsApp: "
          : "Note: ";

    await db.insert(leadNotes).values({
      leadId: lead.id,
      adminId: actor.id,
      section: payload.channel,
      content: `${prefix}${payload.summary.trim()}`,
    });

    const currentStage = normalizeToSkyLuxStage(lead.status);
    const shouldMoveToContacted =
      currentStage === "NEW" && (payload.channel === "CALL" || payload.channel === "WHATSAPP");

    const replyMin =
      lead.replyMinutes || Math.max(1, Math.round((Date.now() - new Date(lead.createdAt).getTime()) / 60000));

    await db
      .update(businessRequests)
      .set({
        status: shouldMoveToContacted ? "CONTACTED" : lead.status,
        replyMinutes: replyMin,
        nextStep:
          shouldMoveToContacted && lead.nextStep === "New, not called" ? "Confirm budget & area" : lead.nextStep,
        updatedAt: new Date(),
      })
      .where(eq(businessRequests.id, lead.id));

    await logActivity({
      adminId: actor.id,
      leadId: lead.id,
      action:
        payload.channel === "CALL"
          ? "lead.call_logged"
          : payload.channel === "WHATSAPP"
            ? "lead.whatsapp_logged"
            : "note.added",
      metadata: { summary: payload.summary, movedToContacted: shouldMoveToContacted },
    });

    revalidateAllCrmPaths(lead.id);
    return { success: true };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Failed to log interaction" };
  }
}

export async function scheduleLeadFollowUpOrVisitAction(payload: {
  leadId: number;
  kind: "FOLLOW_UP" | "SITE_VISIT";
  dueAtIso: string; // Cairo wall-clock "YYYY-MM-DDTHH:mm" from datetime-local
  note?: string;
  lang?: "ar" | "en";
}): Promise<ActionResult> {
  try {
    const { user: actor } = await requirePermission("leads.update");
    const lead = await getLeadOr404(payload.leadId);
    if (!lead) return { success: false, error: "Lead not found." };
    await assertLeadAccess(actor, lead);

    if (isTerminalStage(lead.status)) {
      return {
        success: false,
        error: pickLang(
          payload.lang,
          "This lead is closed — follow-ups and visits are not allowed.",
          "هذا العميل مغلق — لا يمكن جدولة متابعة أو معاينة.",
        ),
      };
    }

    // Bug #14: interpret the input as Cairo wall-clock time
    const due = parseCairoLocalToDate(payload.dueAtIso);
    if (isNaN(due.getTime()))
      return {
        success: false,
        error: pickLang(payload.lang, "Valid date & time required.", "يرجى إدخال تاريخ ووقت صحيحين."),
      };
    // Bug #16: no past dates
    if (isPastInCairo(due)) {
      return {
        success: false,
        error: pickLang(
          payload.lang,
          "The date & time cannot be in the past (Cairo time).",
          "لا يمكن اختيار تاريخ أو وقت في الماضي (بتوقيت القاهرة).",
        ),
      };
    }

    const dayLabel = formatCairoShortDay(due);
    const timeLabel = formatCairoTime(due);
    const nextStepText =
      payload.kind === "SITE_VISIT" ? `Visit ${dayLabel} ${timeLabel}` : `Call ${dayLabel} ${timeLabel}`;

    const currentOrder = getSkyLuxStageDef(lead.status).order;
    // Booking a visit only auto-advances from QUALIFIED (sequential rule, Bug #9)
    const nextStatus = payload.kind === "SITE_VISIT" && currentOrder === 3 ? "SITE_VISIT_BOOKED" : lead.status;

    await db
      .update(businessRequests)
      .set({
        followUpAt: due,
        siteVisitAt: payload.kind === "SITE_VISIT" ? due : lead.siteVisitAt,
        nextStep: nextStepText,
        status: nextStatus,
        updatedAt: new Date(),
      })
      .where(eq(businessRequests.id, lead.id));

    const [owner] = lead.assignedTo
      ? await db.select().from(user).where(eq(user.id, lead.assignedTo)).limit(1)
      : [undefined];

    await db.insert(crmTasks).values({
      leadId: lead.id,
      leadName: lead.name,
      leadPhone: lead.phone,
      area: lead.area,
      assignedTo: lead.assignedTo || actor.id,
      assignedName: (owner?.name || actor.name).split(" (")[0],
      taskType: payload.kind === "SITE_VISIT" ? "SITE_VISIT" : "CALL",
      title: payload.kind === "SITE_VISIT" ? "Site visit" : `Call ${lead.name}`,
      subtitle: `${lead.area || "—"}${payload.note ? ` · ${payload.note}` : ""}`,
      dueAt: due,
      status: "OPEN",
    });

    await db.insert(leadNotes).values({
      leadId: lead.id,
      adminId: actor.id,
      section: payload.kind,
      content:
        payload.kind === "SITE_VISIT"
          ? `Site visit booked for ${dayLabel} at ${timeLabel} (Cairo)${payload.note ? ` — ${payload.note}` : ""}`
          : `Follow-up call scheduled for ${dayLabel} at ${timeLabel} (Cairo)${payload.note ? ` — ${payload.note}` : ""}`,
    });

    await logActivity({
      adminId: actor.id,
      leadId: lead.id,
      action: payload.kind === "SITE_VISIT" ? "lead.site_visit_booked" : "lead.follow_up_updated",
      metadata: { dueAt: due.toISOString(), note: payload.note },
    });

    revalidateAllCrmPaths(lead.id);
    return { success: true };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Failed to schedule" };
  }
}

export async function sendUnitToLeadAction(payload: {
  leadId: number;
  unitId: number;
}): Promise<ActionResult<{ whatsappUrl: string }>> {
  try {
    const { user: actor } = await requirePermission("leads.add_notes");
    const [lead, [unit]] = await Promise.all([
      getLeadOr404(payload.leadId),
      db.select().from(reUnits).where(eq(reUnits.id, payload.unitId)).limit(1),
    ]);
    if (!lead || !unit) return { success: false, error: "Lead or unit not found." };
    await assertLeadAccess(actor, lead);

    // Bug #11: only AVAILABLE units can be offered
    if (unit.status !== "AVAILABLE") {
      return { success: false, error: `Unit ${unit.unitCode} is ${unit.status} and cannot be offered.` };
    }

    const title = unit.unitTitle || `${unit.unitType || "Unit"} ${unit.unitCode}`;
    const priceLabel = formatEgpShort(unit.price);
    const summary = `WhatsApp: sent ${title} (${unit.areaName || "—"} · ${unit.areaSqm} m² · ${priceLabel} · ${unit.paymentPlanSummary || "—"})`;

    await db
      .insert(leadNotes)
      .values({ leadId: lead.id, adminId: actor.id, section: "UNIT_SENT", content: summary });

    await db
      .update(businessRequests)
      .set({
        linkedUnitId: unit.id,
        status: normalizeToSkyLuxStage(lead.status) === "NEW" ? "CONTACTED" : lead.status,
        updatedAt: new Date(),
      })
      .where(eq(businessRequests.id, lead.id));

    await logActivity({
      adminId: actor.id,
      leadId: lead.id,
      action: "lead.unit_sent",
      metadata: { unitId: unit.id, unitCode: unit.unitCode, price: unit.price },
    });

    const digits = lead.phone.replace(/\D/g, "");
    const intlPhone = digits.startsWith("20") ? digits : digits.startsWith("0") ? `2${digits}` : digits;
    const msg = encodeURIComponent(
      `Hello ${lead.name}, here is ${title} in ${unit.areaName || ""} (${unit.areaSqm} m², ${unit.bedrooms ?? "—"} bedrooms) — Price: ${priceLabel}, Plan: ${unit.paymentPlanSummary || "—"}, Delivery: ${unit.deliveryYear || "—"}. Sent by ${actor.name.split(" (")[0]} · SkyLux Properties.`,
    );

    revalidateAllCrmPaths(lead.id, unit.id);
    return { success: true, data: { whatsappUrl: `https://wa.me/${intlPhone}?text=${msg}` } };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Failed to send unit" };
  }
}

const DEAL_STAGES: SkyLuxStage[] = ["OFFER_EOI", "RESERVED", "CONTRACT_SIGNED", "COMMISSION_COLLECTED"];

/**
 * THE single validated stage engine (Bug #4, #9, #3, #17).
 * Used by the lead profile "Move stage", the management bar status selector, Deals and Units.
 */
export async function moveLeadStageAction(payload: {
  leadId: number;
  targetStage: SkyLuxStage;
  area?: string;
  unitType?: string;
  bedrooms?: number;
  paymentMethod?: string;
  budgetLabel?: string;
  siteVisitAtIso?: string;
  siteVisitFeedback?: string;
  unitId?: number;
  eoiAmount?: number;
  reservationAmount?: number;
  contractDate?: string;
  finalPrice?: number;
  commissionAmount?: number;
  agentSharePercent?: number;
  lostReason?: string;
  nextStep?: string;
  overrideReason?: string;
  lang?: "ar" | "en";
}): Promise<ActionResult> {
  try {
    const { user: actor } = await requirePermission("leads.change_status");
    const lead = await getLeadOr404(payload.leadId);
    if (!lead) return { success: false, error: "Lead not found." };
    if (lead.isArchived) return { success: false, error: "This lead is archived." };
    await assertLeadAccess(actor, lead);

    const target = payload.targetStage;
    if (
      [
        payload.eoiAmount,
        payload.reservationAmount,
        payload.commissionAmount,
        payload.finalPrice,
        payload.agentSharePercent,
      ].some((n) => n !== undefined && (!Number.isFinite(n) || n < 0))
    )
      throw new Error("Invalid amount");
    const oldStage = normalizeToSkyLuxStage(lead.status);
    const isDealStage = DEAL_STAGES.includes(target);

    // ---- Active deal & unit resolution ----
    const leadDeals = await db.select().from(financeContracts).where(eq(financeContracts.leadId, lead.id));
    const existingDeal = leadDeals.find((d) => d.status !== "CANCELLED" && d.dealStage !== "CANCELLED");
    const resolvedUnitId = payload.unitId || existingDeal?.unitId || lead.linkedUnitId || null;
    const [unitRow] =
      isDealStage && resolvedUnitId
        ? await db.select().from(reUnits).where(eq(reUnits.id, resolvedUnitId)).limit(1)
        : [undefined];

    // ---- Bug #3: unit lock — one active deal per unit ----
    if (isDealStage && unitRow) {
      const ownedByThisLead = unitRow.reservedForLeadId === lead.id || existingDeal?.unitId === unitRow.id;
      if (unitRow.status !== "AVAILABLE" && !(unitRow.status==="HELD" && unitRow.holdBy===actor.id) && !ownedByThisLead) {
        return {
          success: false,
          error: pickLang(
            payload.lang,
            `Unit ${unitRow.unitCode} is already ${unitRow.status} for another buyer.`,
            `الوحدة ${unitRow.unitCode} محجوزة أو مباعة لعميل آخر.`,
          ),
        };
      }
      const competing = await db
        .select({ id: financeContracts.id, leadId: financeContracts.leadId })
        .from(financeContracts)
        .where(and(eq(financeContracts.unitId, unitRow.id), ne(financeContracts.status, "CANCELLED")));
      if (competing.some((c) => c.leadId !== lead.id)) {
        return {
          success: false,
          error: pickLang(
            payload.lang,
            `Unit ${unitRow.unitCode} already has an active deal.`,
            `الوحدة ${unitRow.unitCode} عليها صفقة نشطة بالفعل.`,
          ),
        };
      }
    }

    // ---- Site visit (Bug #14 / #16) ----
    let siteVisitDate: Date | null = lead.siteVisitAt;
    if (target === "SITE_VISIT_BOOKED" && payload.siteVisitAtIso) {
      const parsed = parseCairoLocalToDate(payload.siteVisitAtIso);
      if (isNaN(parsed.getTime())) return { success: false, error: "Valid site visit date required." };
      if (isPastInCairo(parsed)) {
        return {
          success: false,
          error: pickLang(
            payload.lang,
            "The visit date cannot be in the past (Cairo time).",
            "لا يمكن حجز معاينة بتاريخ في الماضي (بتوقيت القاهرة).",
          ),
        };
      }
      siteVisitDate = parsed;
    }

    // ---- Bug #4: prices & commission from real data, never hardcoded ----
    const settings = await getOrCreateSkyLuxSettings();
    const devId = unitRow?.developerId || existingDeal?.developerId || null;
    const [devRow] = devId
      ? await db.select().from(reDevelopers).where(eq(reDevelopers.id, devId)).limit(1)
      : [undefined];
    const rate=existingDeal?.commissionRate ?? devRow?.commissionRate;
    const commissionRate=Number(rate);
    if(isDealStage && (rate==null || !Number.isFinite(commissionRate) || commissionRate<0 || commissionRate>100))
      throw Error("Set the developer commission rate first / حدد نسبة عمولة المطور أولاً");
    const unitListPrice = unitRow ? Number(unitRow.price) : Number(existingDeal?.unitPrice || 0);
    const contractPrice =
      target === "CONTRACT_SIGNED"
        ? Number(payload.finalPrice ?? existingDeal?.unitPrice ?? unitListPrice)
        : Number(existingDeal?.unitPrice || unitListPrice);
    if (
      isDealStage &&
      contractPrice !== unitListPrice &&
      contractPrice !== Number(existingDeal?.unitPrice) &&
      (lead.assignedTo === actor.id || existingDeal?.agentUserId===actor.id || !["ADMIN", "MANAGER"].includes(normalizeSkyLuxRole(actor.role)))
    )
      throw new Error("Manager approval required for discounts");
    const computedCommission = Math.round((contractPrice * commissionRate) / 100);
    const agentShare =
      payload.agentSharePercent !== undefined
        ? payload.agentSharePercent
        : Number(existingDeal?.agentSharePercent ?? settings.defaultAgentSharePercent);

    if (
      isDealStage &&
      payload.agentSharePercent !== undefined &&
      payload.agentSharePercent !== Number(existingDeal?.agentSharePercent ?? settings.defaultAgentSharePercent)
    ) {
      if (lead.assignedTo === actor.id || existingDeal?.agentUserId===actor.id || !["ADMIN", "MANAGER"].includes(normalizeSkyLuxRole(actor.role)))
        throw new Error("Commission split requires independent manager approval");
    }
    if (
      isDealStage &&
      payload.commissionAmount !== undefined &&
      Math.abs(payload.commissionAmount - computedCommission) > 0.5
    )
      throw new Error("Commission must match the configured rate");
    const merged = {
      area: clean(payload.area) ?? lead.area,
      unitType: clean(payload.unitType) ?? lead.unitType,
      budgetLabel: clean(payload.budgetLabel) ?? lead.budgetLabel,
    };

    // ---- Bug #9: sequential gates + Manager override ----
    const gate = checkStageGate({
      currentStatus: lead.status,
      targetStage: target,
      actorRole: actor.role,
      overrideReason: payload.overrideReason,
      area: merged.area,
      unitType: merged.unitType,
      budgetLabel: merged.budgetLabel,
      budgetMin: lead.budgetMin,
      budgetMax: lead.budgetMax,
      siteVisitAt: siteVisitDate,
      unitId: unitRow?.id ?? null,
      eoiAmount:
        payload.eoiAmount ??
        (existingDeal ? Number(existingDeal.eoiAmount) : lead.eoiAmount ? Number(lead.eoiAmount) : null),
      reservationAmount:
        payload.reservationAmount ?? (existingDeal ? Number(existingDeal.reservationAmount) : null),
      contractDate: payload.contractDate ?? null,
      finalPrice: target === "CONTRACT_SIGNED" ? contractPrice : null,
      commissionAmount:
        target === "COMMISSION_COLLECTED" ? (payload.commissionAmount ?? computedCommission) : null,
      agentSharePercent: agentShare,
      lostReason: payload.lostReason,
    });
    if (!gate.ok) {
      return {
        success: false,
        error: pickLang(payload.lang, gate.errorEn || "Stage move not allowed", gate.errorAr),
      };
    }

    const stageDef = getSkyLuxStageDef(target);
    const terminal = target === "COMMISSION_COLLECTED" || target === "LOST";

    let nextStepText = payload.nextStep?.trim() || stageDef.neededToMoveOnEn;
    if (target === "LOST") nextStepText = `Lost · ${payload.lostReason!.trim()}`;
    else if (target === "COMMISSION_COLLECTED") nextStepText = "Won · Commission collected";
    else if (target === "SITE_VISIT_BOOKED" && siteVisitDate)
      nextStepText = `Visit ${formatCairoShortDay(siteVisitDate)} ${formatCairoTime(siteVisitDate)}`;

    if (target === "LOST" && existingDeal && (existingDeal.agentUserId===actor.id || !["ADMIN", "MANAGER"].includes(normalizeSkyLuxRole(actor.role))))
      throw new Error("Manager approval required to cancel a deal");
    if (existingDeal?.dealStage === "COMMISSION_COLLECTED")
      throw new Error("Closed commission requires financial review");
    if (existingDeal && isDealStage && existingDeal.unitId !== unitRow?.id) {
      return { success: false, error: "Cancel the current deal before changing units." };
    }
    if (isDealStage && (!unitRow || !Number.isFinite(contractPrice) || contractPrice <= 0)) {
      return { success: false, error: "Select a valid unit and price." };
    }
    await db.transaction(async (tx) => {
      const [current] = await tx
        .select()
        .from(businessRequests)
        .where(eq(businessRequests.id, lead.id))
        .for("update");
      if (
        !current ||
        current.isArchived ||
        current.status !== lead.status ||
        current.assignedTo !== lead.assignedTo ||
        current.updatedAt.getTime() !== lead.updatedAt.getTime()
      ) {
        throw new Error("Lead changed. Refresh and retry.");
      }
      if(existingDeal && (isDealStage || target==="LOST")){
        const [current]=await tx.select().from(financeContracts).where(eq(financeContracts.id,existingDeal.id)).for("update");
        if(!current || current.unitPrice!==existingDeal.unitPrice || current.dealStage!==existingDeal.dealStage || current.status==="CANCELLED")throw Error("Deal changed. Refresh and retry.");
        await supersede(tx,current.id);
      }
      if (unitRow) {
        const [locked] = await tx.select().from(reUnits).where(eq(reUnits.id, unitRow.id)).for("update");
        if (
          !locked ||
          locked.status !== unitRow.status ||
          locked.holdBy !== unitRow.holdBy ||
          locked.price !== unitRow.price ||
          locked.reservedForLeadId !== unitRow.reservedForLeadId
        ) {
          throw new Error("Unit changed. Refresh and retry.");
        }
      }
      await tx
        .update(businessRequests)
        .set({
          status: target,
          area: merged.area,
          unitType: merged.unitType,
          budgetLabel: merged.budgetLabel,
          bedrooms: payload.bedrooms ?? lead.bedrooms,
          paymentMethod: clean(payload.paymentMethod) ?? lead.paymentMethod,
          siteVisitAt: siteVisitDate,
          siteVisitFeedback: clean(payload.siteVisitFeedback) ?? lead.siteVisitFeedback,
          linkedUnitId: unitRow?.id ?? lead.linkedUnitId,
          eoiAmount: payload.eoiAmount !== undefined ? String(payload.eoiAmount) : lead.eoiAmount,
          lostReason: target === "LOST" ? payload.lostReason!.trim() : lead.lostReason,
          stageOverrideReason: gate.usedOverride ? payload.overrideReason!.trim() : lead.stageOverrideReason,
          // Bug #17: closed leads never carry a follow-up / overdue badge
          followUpAt: terminal
            ? null
            : target === "SITE_VISIT_BOOKED" && siteVisitDate
              ? siteVisitDate
              : lead.followUpAt,
          nextStep: nextStepText,
          updatedAt: new Date(),
        })
        .where(eq(businessRequests.id, lead.id));

      if (terminal) {
        await tx
          .update(crmTasks)
          .set({
            status: "DONE",
            outcome: `Auto-closed: lead moved to ${stageDef.labelEn}`,
            completedAt: new Date(),
            updatedAt: new Date(),
          })
          .where(and(eq(crmTasks.leadId, lead.id), eq(crmTasks.status, "OPEN")));
      }

      if (target === "SITE_VISIT_BOOKED" && siteVisitDate && payload.siteVisitAtIso) {
        await tx.insert(crmTasks).values({
          leadId: lead.id,
          leadName: lead.name,
          leadPhone: lead.phone,
          area: merged.area,
          assignedTo: lead.assignedTo || actor.id,
          assignedName: actor.name.split(" (")[0],
          taskType: "SITE_VISIT",
          title: "Site visit",
          subtitle: merged.area || "—",
          dueAt: siteVisitDate,
          status: "OPEN",
        });
      }

      // ---- LOST while a deal is still open: cancel it and free the unit ----
      if (target === "LOST" && existingDeal) {
        await tx
          .update(financeContracts)
          .set({ dealStage: "CANCELLED", status: "CANCELLED", cancelReason: payload.lostReason!.trim() })
          .where(eq(financeContracts.id, existingDeal.id));
        if (existingDeal.unitId) {
          await tx
            .update(reUnits)
            .set({
              status: "AVAILABLE",
              buyerName: null,
              reservedForLeadId: null,
              soldByUserId: null,
              soldByName: null,
              soldAt: null,
              updatedAt: new Date(),
            })
            .where(eq(reUnits.id, existingDeal.unitId));
        }
      }

      // ---- Deal & unit synchronisation (stage 5+) ----
      if (isDealStage && unitRow) {
        const ownerUserId = lead.assignedTo || actor.id;
        const [ownerUser] = await tx.select().from(user).where(eq(user.id, ownerUserId)).limit(1);
        const [brokerEmp] = await tx
          .select()
          .from(hrEmployees)
          .where(eq(hrEmployees.userId, ownerUserId))
          .limit(1);
        const ownerName = (ownerUser?.name || actor.name).split(" (")[0];
        const contracted = target === "CONTRACT_SIGNED" || target === "COMMISSION_COLLECTED";
        const todayCairo = getCairoParts().dateStr;
        let dealId = existingDeal?.id;

        if (existingDeal) {
          await tx
            .update(financeContracts)
            .set({
              dealStage: target,
              status: contracted ? "CONTRACTED" : "RESERVED",
              unitPrice: String(contractPrice),
              commissionRate: String(commissionRate),
              commissionAmount: String(
                target === "COMMISSION_COLLECTED"
                  ? (payload.commissionAmount ?? computedCommission)
                  : computedCommission,
              ),
              eoiAmount: payload.eoiAmount !== undefined ? String(payload.eoiAmount) : existingDeal.eoiAmount,
              reservationAmount:
                payload.reservationAmount !== undefined
                  ? String(payload.reservationAmount)
                  : existingDeal.reservationAmount,
              agentSharePercent: String(agentShare),
              signedAt:
                target === "CONTRACT_SIGNED" && payload.contractDate
                  ? payload.contractDate
                  : existingDeal.signedAt,
              brokerId: existingDeal.brokerId ?? brokerEmp?.id ?? null,
              agentUserId: existingDeal.agentUserId || ownerUserId,
              agentName: existingDeal.agentName || ownerName,
            })
            .where(eq(financeContracts.id, existingDeal.id));
        } else {
          const contractNo = `SLX-DL-${Math.floor(1000 + Math.random() * 9000)}`;
          const [created] = await tx
            .insert(financeContracts)
            .values({
              contractNo,
              leadId: lead.id,
              clientName: lead.name,
              clientPhone: lead.phone,
              projectName: unitRow.areaName || merged.area || "—",
              areaName: unitRow.areaName || merged.area,
              unitId: unitRow.id,
              developerId: unitRow.developerId,
              unitCode: unitRow.unitCode,
              propertyType: unitRow.unitTitle || unitRow.unitType || merged.unitType || "Unit",
              unitPrice: String(contractPrice),
              downPayment: String(payload.reservationAmount ?? 0),
              installmentYears: 8,
              paymentPlan: "QUARTERLY",
              brokerId: brokerEmp?.id ?? null,
              commissionRate: String(commissionRate),
              commissionAmount: String(computedCommission),
              agentUserId: ownerUserId,
              agentName: ownerName,
              dealStage: target,
              eoiAmount: String(payload.eoiAmount ?? 0),
              reservationAmount: String(payload.reservationAmount ?? 0),
              agentSharePercent: String(agentShare),
              status: contracted ? "CONTRACTED" : "RESERVED",
              signedAt: payload.contractDate || todayCairo,
            })
            .returning();
          dealId = created.id;
        }

        await tx
          .update(reUnits)
          .set({
            status: contracted ? "SOLD" : "RESERVED",
            holdBy:null,holdUntil:null,
            buyerName: lead.name,
            reservedForLeadId: lead.id,
            soldByUserId: ownerUserId,
            soldByName: ownerName,
            soldAt: contracted ? new Date() : null,
            updatedAt: new Date(),
          })
          .where(eq(reUnits.id, unitRow.id));

        // Commission collected → SkyLux brokerage revenue + agent commission accrual (awaits Admin approval)
        if (target === "COMMISSION_COLLECTED" && dealId) {
          const totalComm = payload.commissionAmount ?? computedCommission;
          await tx.insert(financeTransactions).values({
            referenceNo: `SLX-COM-${Date.now().toString().slice(-7)}`,
            type: "INCOME",
            category: "BROKERAGE_FEE",
            projectTag: unitRow.areaName,
            unitTag: unitRow.unitCode,
            description: `SkyLux brokerage commission — ${lead.name} (${unitRow.unitCode})`,
            amount: String(totalComm),
            paymentMethod: "BANK_TRANSFER",
            status: "CLEARED",
            transactionDate: todayCairo,
            createdBy: actor.id,
          });
          if (brokerEmp) {
            const [already] = await tx
              .select()
              .from(financeCommissions)
              .where(eq(financeCommissions.contractId, dealId))
              .limit(1);
            if (!already) {
              await tx.insert(financeCommissions).values({
                contractId: dealId,
                employeeId: brokerEmp.id,
                dealValue: String(contractPrice),
                ratePercent: String(agentShare),
                commissionAmount: String(Math.round((totalComm * agentShare) / 100)),
                milestoneStage: "ON_CONTRACT",
                status: "ACCRUED",
              });
            }
          }
        }
      }

      await tx.insert(leadNotes).values({
        leadId: lead.id,
        adminId: actor.id,
        section: "STAGE_MOVE",
        content:
          target === "LOST"
            ? `Marked Lost (Reason: ${payload.lostReason})`
            : `Moved stage from ${getSkyLuxStageDef(oldStage).labelEn} to ${stageDef.labelEn}${gate.usedOverride ? ` · Manager override: ${payload.overrideReason}` : ""}${payload.siteVisitFeedback ? ` · Feedback: ${payload.siteVisitFeedback}` : ""}`,
      });
    });
    await logActivity({
      adminId: actor.id,
      leadId: lead.id,
      action: gate.usedOverride ? "lead.stage_override" : "lead.status_changed",
      metadata: {
        from: oldStage,
        to: target,
        lostReason: payload.lostReason || undefined,
        overrideReason: gate.usedOverride ? payload.overrideReason : undefined,
        unitCode: unitRow?.unitCode,
        price: isDealStage ? contractPrice : undefined,
      },
    });

    revalidateAllCrmPaths(lead.id, unitRow?.id);
    return { success: true };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Stage update failed" };
  }
}

// ============================================================
// 3. INVENTORY & UNIT CARD ACTIONS (SCREENS 5 & 6)
// ============================================================
export async function createSkyLuxUnitAction(payload: {
  floor?:number;
  unitCode: string;
  unitTitle: string;
  areaName: string;
  unitType: string;
  bedrooms: number;
  areaSqm: number;
  price: number;
  deliveryYear: string;
  paymentPlanSummary: string;
  photoUrl?: string;
  developerId?: number;
  sectorId?: number;
}): Promise<ActionResult<{ id: number }>> {
  try {
    const { user: actor } = await requirePermission("units.manage");
    if(!payload.sectorId||!payload.unitCode.trim()||!payload.areaName?.trim()||!payload.unitType?.trim()||!Number.isFinite(payload.price)||payload.price<=0||!Number.isInteger(payload.areaSqm)||payload.areaSqm<=0)throw new Error("Choose project and enter code, area, type, size and positive price.");
    const [sector]=await db.select().from(reSectors).where(eq(reSectors.id,payload.sectorId));
    if(!sector||payload.developerId&&sector.developerId!==payload.developerId)throw new Error("Invalid project");
    const devId=sector.developerId,secId=sector.id;
    const photos=payload.photoUrl?.trim()?[payload.photoUrl.trim()]:[];
    const unitNumber=Number(payload.unitCode.trim().match(/\d+$/)?.[0]);
    if(!Number.isSafeInteger(unitNumber))throw new Error("Unit code must end with the unit number");
    const [existing]=await db.select({id:reUnits.id}).from(reUnits).where(eq(reUnits.unitCode,payload.unitCode.trim()));
    if(existing)throw new Error("Unit code already exists");
    const [created] = await db
      .insert(reUnits)
      .values({
        developerId: devId!,
        sectorId: secId!,
        unitCode: payload.unitCode.trim(),
        unitTitle: payload.unitTitle.trim() || `${payload.unitType} ${payload.unitCode.trim()}`,
        areaName: payload.areaName || "Madinaty",
        unitType: payload.unitType || "Apartment",
        bedrooms: payload.bedrooms||null,
        areaSqm: payload.areaSqm,
        price: String(payload.price),
        deliveryYear: payload.deliveryYear || null,
        paymentPlanSummary: payload.paymentPlanSummary||null,
        photos,
        unitNumber,
        floor: payload.floor ?? 0,
        status: "AVAILABLE",
      })
      .returning();

    await logActivity({
      adminId: actor.id,
      action: "inventory.unit_created",
      metadata: { unitId: created.id, unitCode: created.unitCode, price: created.price },
    });

    revalidateAllCrmPaths(undefined, created.id);
    return { success: true, data: { id: created.id } };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Failed to create unit" };
  }
}

export async function importDeveloperPriceListAction(
  rows: Array<{
    sectorId?:number; floor?:number;
    unitCode: string;
    unitTitle?: string;
    areaName?: string;
    unitType?: string;
    areaSqm?: number;
    bedrooms?: number;
    price?: number;
    deliveryYear?: string;
    paymentPlan?: string;
  }>,
): Promise<ActionResult<{ imported: number }>> {
  try {
    let imported = 0;
    for (const r of rows) {
      if (!r.unitCode?.trim()) continue;
      const res = await createSkyLuxUnitAction({
        unitCode: r.unitCode.trim(), sectorId:r.sectorId,floor:r.floor,
        unitTitle: r.unitTitle || `${r.unitType||""} ${r.unitCode.trim()}`,
        areaName: r.areaName||"",
        unitType: r.unitType||"",
        bedrooms: Number(r.bedrooms||0),
        areaSqm: Number(r.areaSqm),
        price: Number(r.price),
        deliveryYear: r.deliveryYear||"",
        paymentPlanSummary: r.paymentPlan||"",
      });
      if (res.success) imported++;
    }
    revalidateAllCrmPaths();
    return { success: true, data: { imported } };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Price list upload failed" };
  }
}

export async function reserveUnitForBuyerAction(payload: {
  unitId: number;
  leadId: number;
  reservationAmount?: number;
}): Promise<ActionResult> {
  try {
    const { user: actor } = await requirePermission("leads.change_status");
    const [[unit], [lead]] = await Promise.all([
      db.select().from(reUnits).where(eq(reUnits.id, payload.unitId)).limit(1),
      db.select().from(businessRequests).where(eq(businessRequests.id, payload.leadId)).limit(1),
    ]);
    if (!unit || !lead) return { success: false, error: "Unit or buyer not found." };
    if (unit.status !== "AVAILABLE" && !(unit.status==="HELD" && unit.holdBy===actor.id) && unit.reservedForLeadId !== lead.id) {
      return { success: false, error: `Unit ${unit.unitCode} is already ${unit.status}.` };
    }
    if (!(Number(payload.reservationAmount) > 0)) {
      return { success: false, error: "Enter the reservation amount actually paid." };
    }

    const moved = await moveLeadStageAction({
      leadId: lead.id,
      targetStage: "RESERVED",
      unitId: unit.id,
      reservationAmount: payload.reservationAmount,
      nextStep: `Upload reservation receipt for ${unit.unitCode}`,
    });
    if (!moved.success) return moved;

    await logActivity({
      adminId: actor.id,
      leadId: lead.id,
      action: "inventory.unit_reserved",
      metadata: { unitCode: unit.unitCode, buyer: lead.name },
    });

    revalidateAllCrmPaths(lead.id, unit.id);
    return { success: true };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Reservation failed" };
  }
}

export async function updateUnitPriceOrStatusAction(payload: {
  unitId: number;
  price: number;
  status: "AVAILABLE" | "RESERVED" | "SOLD";
  paymentPlanSummary?: string;
}): Promise<ActionResult> {
  try {
    const { user: actor } = await requirePermission("units.manage");

    const [unit] = await db.select().from(reUnits).where(eq(reUnits.id, payload.unitId)).limit(1);
    if (!unit) return { success: false, error: "Unit not found." };

    if(!Number.isFinite(payload.price)||payload.price<=0||!["AVAILABLE","RESERVED","SOLD"].includes(payload.status)||unit.status==="HELD")throw Error("Check unit status and price");
    // Price edits are ADMIN-only (Section 3) and always audited
    if (Number(payload.price) !== Number(unit.price) && normalizeSkyLuxRole(actor.role) !== "ADMIN") {
      return { success: false, error: "Only the General Admin can change unit prices." };
    }
    // Status changes away from a live deal must go through the deal (cancel / stage) — never manual
    if (payload.status !== unit.status) {
      const activeDeals = await db
        .select({ id: financeContracts.id })
        .from(financeContracts)
        .where(and(eq(financeContracts.unitId, unit.id), ne(financeContracts.status, "CANCELLED")));
      if (activeDeals.length > 0) {
        return {
          success: false,
          error:
            "This unit has an active deal. Change its status from the Deals screen (advance or cancel the deal).",
        };
      }
    }

    const oldPrice = unit.price;
    const oldStatus = unit.status;

    await db
      .update(reUnits)
      .set({
        price: String(payload.price),
        status: payload.status,
        paymentPlanSummary: payload.paymentPlanSummary || unit.paymentPlanSummary,
        buyerName: payload.status === "AVAILABLE" ? null : unit.buyerName,
        reservedForLeadId: payload.status === "AVAILABLE" ? null : unit.reservedForLeadId,
        updatedAt: new Date(),
      })
      .where(eq(reUnits.id, unit.id));

    await logActivity({
      adminId: actor.id,
      action: "inventory.price_updated",
      metadata: {
        unitCode: unit.unitCode,
        oldPrice,
        newPrice: String(payload.price),
        oldStatus,
        newStatus: payload.status,
      },
    });

    revalidateAllCrmPaths(undefined, unit.id);
    return { success: true };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Failed to update unit" };
  }
}

// ============================================================
// 4. DEALS ACTIONS (SCREEN 7 — RESERVATION TO COMMISSION)
// ============================================================
export async function createSkyLuxDealAction(payload: {
  leadId: number;
  unitId: number;
  dealStage: "OFFER_EOI" | "RESERVED" | "CONTRACT_SIGNED";
  eoiAmount?: number;
  reservationAmount?: number;
}): Promise<ActionResult> {
  return moveLeadStageAction({
    leadId: payload.leadId,
    targetStage: payload.dealStage,
    unitId: payload.unitId,
    eoiAmount: payload.eoiAmount,
    reservationAmount: payload.reservationAmount,
  });
}

async function checkDealScope(
  actor: Actor,
  deal: { agentUserId: string | null; status: string },
  access: "manage" | "approve" | "payment",
) {
  const role = normalizeSkyLuxRole(actor.role);
  if (deal.status === "CANCELLED") throw new Error("Cancelled contract");
  if (role === "ADMIN" || (role === "FINANCE" && access === "payment")) return;
  if (role !== "MANAGER" && !(role === "SALES" && access === "manage")) throw new Error("Forbidden");
  const scope = await getScopedTeamUserIds(actor);
  if (!deal.agentUserId || !scope?.includes(deal.agentUserId)) throw new Error("Deal outside your team");
}

export async function attachDealDocumentAction(payload: {
  dealId: number;
  name: string;
  docType: "EOI_FORM" | "RESERVATION_RECEIPT" | "SIGNED_CONTRACT" | "COMMISSION_INVOICE";
  url: string;
}): Promise<ActionResult> {
  try {
    const prefix = "/api/deal-documents?key=";
    const key = payload.url?.slice(prefix.length);
    if (
      !payload.url?.startsWith(prefix) ||
      !key?.startsWith(payload.dealId + "/") ||
      !/^\d+\/[a-f0-9-]{36}$/.test(key)
    )
      throw new Error("Upload a valid file first");
    const { user: actor } = await requireAuth();
    const [deal] = await db
      .select()
      .from(financeContracts)
      .where(eq(financeContracts.id, payload.dealId))
      .limit(1);
    if (!deal) return { success: false, error: "Deal not found." };
    await checkDealScope(actor, deal, "manage");

    const { supabaseAdmin } = await import("@/lib/supabase");
    const { data: exists } = await supabaseAdmin.storage.from("skylux-private-documents").exists(key);
    if (!exists) throw new Error("Document not found in storage");
    if (!["EOI_FORM","RESERVATION_RECEIPT","SIGNED_CONTRACT","COMMISSION_INVOICE"].includes(payload.docType) || !payload.name?.trim()) throw Error("Invalid document details");
    await db.transaction(async tx=>{
      const [current]=await tx.select().from(financeContracts).where(eq(financeContracts.id,deal.id)).for("update");
      if(!current || current.status==="CANCELLED" || current.agentUserId!==deal.agentUserId) throw Error("Deal changed. Refresh and retry.");
      const docs=current.documents||[];
      if(docs.some(doc=>doc.url===payload.url))return;
      const document={id:crypto.randomUUID(),name:payload.name.trim(),docType:payload.docType,url:payload.url,uploadedAt:new Date().toISOString()};
      await tx.update(financeContracts).set({documents:[...docs,document]}).where(eq(financeContracts.id,current.id));
      await tx.insert(activityLogs).values({
        adminId:actor.id,leadId:current.leadId,action:"deal.document_uploaded",
        metadata:{contractNo:current.contractNo,docName:document.name,docType:document.docType}
      });
    });

    revalidateAllCrmPaths(deal.leadId || undefined);
    return { success: true };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Document upload failed" };
  }
}

export async function recordSkyLuxDealPaymentAction(payload: {
  dealId: number;
  paymentKind: "EOI" | "RESERVATION" | "CONTRACT_DOWNPAYMENT" | "INSTALLMENT";
  amount: number;
  paymentMethod: string;
  paidDate: string;
}): Promise<ActionResult> {
  try {
    const { user: actor } = await requireAuth();
    const [deal] = await db
      .select()
      .from(financeContracts)
      .where(eq(financeContracts.id, payload.dealId))
      .limit(1);
    if (!deal) return { success: false, error: "Deal not found." };
    await checkDealScope(actor, deal, "payment");
    if (!Number.isFinite(payload.amount) || payload.amount <= 0) throw new Error("Positive payment required");

    await db.transaction(async (tx) => {
      const [locked] = await tx
        .select()
        .from(financeContracts)
        .where(eq(financeContracts.id, deal.id))
        .for("update");
      if (!locked || locked.status === "CANCELLED") throw new Error("Inactive deal");
      if (payload.paymentKind === "EOI") {
        await tx
          .update(financeContracts)
          .set({ eoiAmount: String(Number(locked.eoiAmount || 0) + payload.amount) })
          .where(eq(financeContracts.id, deal.id));
      } else if (payload.paymentKind === "RESERVATION") {
        await tx
          .update(financeContracts)
          .set({ reservationAmount: String(Number(locked.reservationAmount || 0) + payload.amount) })
          .where(eq(financeContracts.id, deal.id));
      } else {
        await tx.insert(financeInstallments).values({
          contractId: deal.id,
          installmentNo: Math.floor(10 + Math.random() * 90),
          title:
            payload.paymentKind === "CONTRACT_DOWNPAYMENT" ? "Contract Down Payment" : "Buyer Installment Payment",
          dueDate: payload.paidDate,
          amount: String(payload.amount),
          paidAmount: String(payload.amount),
          paymentMethod: payload.paymentMethod || "BANK_TRANSFER",
          pdcStatus: "CLEARED",
          status: "PAID",
          paidAt: new Date(payload.paidDate),
        });
      }

      await tx.insert(financeTransactions).values({
        referenceNo: `SLX-PAY-${Date.now().toString().slice(-6)}`,
        type: "INCOME",
        category: "DOWN_PAYMENT",
        projectTag: deal.projectName,
        unitTag: deal.unitCode,
        description: `${payload.paymentKind} payment from ${deal.clientName} (${deal.unitCode})`,
        amount: String(payload.amount),
        paymentMethod: payload.paymentMethod || "BANK_TRANSFER",
        status: "CLEARED",
        transactionDate: payload.paidDate,
        createdBy: actor.id,
      });
    });
    await logActivity({
      adminId: actor.id,
      leadId: deal.leadId || undefined,
      action: "finance.installment_paid",
      metadata: { contractNo: deal.contractNo, kind: payload.paymentKind, amount: payload.amount },
    });

    revalidateAllCrmPaths(deal.leadId || undefined);
    return { success: true };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Payment recording failed" };
  }
}

export async function updateDealCommissionSplitAction(payload: {
  dealId: number;
  commissionRate: number;
  agentSharePercent: number;
}): Promise<ActionResult> {
  try {
    const { user: actor } = await requireAuth();
    const [deal] = await db
      .select()
      .from(financeContracts)
      .where(eq(financeContracts.id, payload.dealId))
      .limit(1);
    if (!deal) return { success: false, error: "Deal not found." };
    await checkDealScope(actor, deal, "approve");

    if (deal.agentUserId === actor.id || deal.dealStage === "COMMISSION_COLLECTED")
      throw new Error("Cannot approve your own or a settled commission");
    if ([payload.commissionRate, payload.agentSharePercent].some((n) => !Number.isFinite(n) || n < 0 || n > 100))
      throw new Error("Enter percentages between 0 and 100");
    const totalComm = (Number(deal.unitPrice || 0) * payload.commissionRate) / 100;

    await db
      .update(financeContracts)
      .set({
        commissionRate: String(payload.commissionRate),
        commissionAmount: String(totalComm),
        agentSharePercent: String(payload.agentSharePercent),
      })
      .where(eq(financeContracts.id, deal.id));

    await logActivity({
      adminId: actor.id,
      leadId: deal.leadId || undefined,
      action: "deal.commission_updated",
      metadata: {
        contractNo: deal.contractNo,
        commissionRate: payload.commissionRate,
        agentSharePercent: payload.agentSharePercent,
      },
    });

    revalidateAllCrmPaths(deal.leadId || undefined);
    return { success: true };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Commission update failed" };
  }
}

export async function advanceSkyLuxDealStageAction(payload: {
  dealId: number;
  nextStage: "OFFER_EOI" | "RESERVED" | "CONTRACT_SIGNED" | "COMMISSION_COLLECTED";
}): Promise<ActionResult> {
  try {
    const { user: actor } = await requireAuth();
    const [deal] = await db
      .select()
      .from(financeContracts)
      .where(eq(financeContracts.id, payload.dealId))
      .limit(1);
    if (!deal) return { success: false, error: "Deal not found." };
    await checkDealScope(actor, deal, "manage");

    if (!deal.leadId || !deal.unitId) throw new Error("Resolve missing lead or unit first");
    return await moveLeadStageAction({
      leadId: deal.leadId,
      unitId: deal.unitId,
      targetStage: payload.nextStage,
      eoiAmount: Number(deal.eoiAmount),
      reservationAmount: Number(deal.reservationAmount),
      contractDate: deal.signedAt || undefined,
      finalPrice: Number(deal.unitPrice),
      commissionAmount: Number(deal.commissionAmount) || undefined,
    });
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Failed to advance deal" };
  }
}

export async function cancelSkyLuxDealAction(payload: { dealId: number; reason: string }): Promise<ActionResult> {
  try {
    const { user: actor } = await requireAuth();
    if (!payload.reason?.trim()) {
      return { success: false, error: "A cancellation reason is required to free the unit." };
    }

    const [deal] = await db
      .select()
      .from(financeContracts)
      .where(eq(financeContracts.id, payload.dealId))
      .limit(1);
    if (!deal) return { success: false, error: "Deal not found." };
    await checkDealScope(actor, deal, "approve");
    if(deal.agentUserId===actor.id)throw Error("A different manager must approve cancellation");

    await db.transaction(async (tx) => {
      const [locked]=await tx.select().from(financeContracts).where(eq(financeContracts.id,deal.id)).for("update");
      if(!locked || locked.agentUserId!==deal.agentUserId || locked.dealStage!==deal.dealStage)throw Error("Deal changed");
      await cancelLockedDeal(tx,locked,payload.reason.trim());
      await supersede(tx,deal.id);
    });
    await logActivity({
      adminId: actor.id,
      leadId: deal.leadId || undefined,
      action: "deal.cancelled",
      metadata: {
        contractNo: deal.contractNo,
        unitFreed: deal.unitCode,
        reason: payload.reason.trim(),
      },
    });

    revalidateAllCrmPaths(deal.leadId || undefined, deal.unitId || undefined);
    return { success: true };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Failed to cancel deal" };
  }
}

// ============================================================
// 5. TASKS ACTIONS (SCREEN 8 — LATE FIRST, DONE + NEXT STEP, RESCHEDULE)
// ============================================================
export async function createSkyLuxTaskAction(payload: {
  leadId?: number;
  leadName?: string;
  area?: string;
  taskType: "CALL" | "SITE_VISIT" | "WHATSAPP";
  title: string;
  subtitle?: string;
  dueAtIso: string;
  assignedTo?: string;
}): Promise<ActionResult> {
  try {
    const { user: actor } = await requireAuth();
    const taskScope = await getScopedTeamUserIds(actor);
    if (payload.assignedTo && taskScope && !taskScope.includes(payload.assignedTo)) throw new Error("Forbidden");
    const due = parseCairoLocalToDate(payload.dueAtIso);
    if (isPastInCairo(due, 0)) throw new Error("Date must be in the future");
    if (isNaN(due.getTime())) return { success: false, error: "Valid due date & time required." };

    let leadName = payload.leadName || "Walk-in Client";
    let leadPhone = "";
    let area = payload.area || "Madinaty";
    let ownerId = payload.assignedTo || actor.id;

    if (payload.leadId) {
      const [l] = await db.select().from(businessRequests).where(eq(businessRequests.id, payload.leadId)).limit(1);
      if (l) {
        await assertLeadAccess(actor, l);
        leadName = l.name;
        leadPhone = l.phone;
        area = l.area || area;
        ownerId = payload.assignedTo || l.assignedTo || actor.id;

        const timeLabel = due.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
        const dayLabel = due.toLocaleDateString("en-GB", { weekday: "short" });
        await db
          .update(businessRequests)
          .set({
            followUpAt: due,
            nextStep: `${payload.taskType === "SITE_VISIT" ? "Visit" : "Call"} ${dayLabel} ${timeLabel}`,
            updatedAt: new Date(),
          })
          .where(eq(businessRequests.id, l.id));
      }
    }

    const [ownerRow] = await db.select().from(user).where(eq(user.id, ownerId)).limit(1);

    await db.insert(crmTasks).values({
      leadId: payload.leadId || null,
      leadName,
      leadPhone,
      area,
      assignedTo: ownerId,
      assignedName: ownerRow?.name.split(" (")[0] || actor.name.split(" (")[0],
      taskType: payload.taskType,
      title: payload.title.trim() || `Call ${leadName}`,
      subtitle: payload.subtitle?.trim() || area,
      dueAt: due,
      status: "OPEN",
    });

    revalidateAllCrmPaths(payload.leadId);
    return { success: true };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Failed to create task" };
  }
}

export async function completeSkyLuxTaskAction(payload: {
  taskId: number;
  outcome: string;
  nextStepTitle: string;
  nextStepDueIso: string;
}): Promise<ActionResult> {
  try {
    const { user: actor } = await requireAuth();
    if (!payload.outcome?.trim() || !payload.nextStepTitle?.trim() || !payload.nextStepDueIso) {
      return {
        success: false,
        error: "Both the call/visit result AND the next step date are required so nothing is left open.",
      };
    }

    const [task] = await db.select().from(crmTasks).where(eq(crmTasks.id, payload.taskId)).limit(1);
    if (!task) return { success: false, error: "Task not found." };
    const taskScope = await getScopedTeamUserIds(actor);
    if (taskScope && !taskScope.includes(task.assignedTo || "")) throw new Error("Forbidden");

    const nextDue = parseCairoLocalToDate(payload.nextStepDueIso);
    if (isPastInCairo(nextDue, 0)) throw new Error("Date must be in the future");
    if (isNaN(nextDue.getTime())) return { success: false, error: "Valid next step date required." };

    await db
      .update(crmTasks)
      .set({
        status: "DONE",
        outcome: payload.outcome.trim(),
        nextStepNote: payload.nextStepTitle.trim(),
        completedAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(crmTasks.id, task.id));

    // Create the follow-on task automatically so every open lead keeps a next step!
    await db.insert(crmTasks).values({
      leadId: task.leadId,
      leadName: task.leadName,
      leadPhone: task.leadPhone,
      area: task.area,
      assignedTo: task.assignedTo || actor.id,
      assignedName: task.assignedName || actor.name.split(" (")[0],
      taskType: "CALL",
      title: payload.nextStepTitle.trim(),
      subtitle: `${task.area || "Madinaty"} · after: ${payload.outcome.trim().slice(0, 40)}`,
      dueAt: nextDue,
      status: "OPEN",
    });

    if (task.leadId) {
      const dayLabel = nextDue.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
      await db
        .update(businessRequests)
        .set({
          followUpAt: nextDue,
          nextStep: `${payload.nextStepTitle.trim()} (${dayLabel})`,
          updatedAt: new Date(),
        })
        .where(eq(businessRequests.id, task.leadId));

      await db.insert(leadNotes).values({
        leadId: task.leadId,
        adminId: actor.id,
        section: "TASK_DONE",
        content: `Completed "${task.title}": ${payload.outcome.trim()} → Next: ${payload.nextStepTitle.trim()} (${dayLabel})`,
      });
    }

    await logActivity({
      adminId: actor.id,
      leadId: task.leadId || undefined,
      action: "task.completed",
      metadata: { taskTitle: task.title, outcome: payload.outcome, nextStep: payload.nextStepTitle },
    });

    revalidateAllCrmPaths(task.leadId || undefined);
    return { success: true };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Failed to complete task" };
  }
}

export async function rescheduleSkyLuxTaskAction(payload: {
  taskId: number;
  newDueIso: string;
}): Promise<ActionResult> {
  try {
    const { user: actor } = await requireAuth();
    const [task] = await db.select().from(crmTasks).where(eq(crmTasks.id, payload.taskId)).limit(1);
    if (!task) return { success: false, error: "Task not found." };
    const taskScope = await getScopedTeamUserIds(actor);
    if (taskScope && !taskScope.includes(task.assignedTo || "")) throw new Error("Forbidden");

    const nextDue = parseCairoLocalToDate(payload.newDueIso);
    if (isPastInCairo(nextDue, 0)) throw new Error("Date must be in the future");
    if (isNaN(nextDue.getTime())) return { success: false, error: "Valid reschedule date required." };

    const moves = (task.rescheduleCount || 0) + 1;

    await db
      .update(crmTasks)
      .set({
        dueAt: nextDue,
        rescheduleCount: moves,
        updatedAt: new Date(),
      })
      .where(eq(crmTasks.id, task.id));

    if (task.leadId) {
      const dayLabel = nextDue.toLocaleDateString("en-GB", { weekday: "short" });
      const timeLabel = nextDue.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
      await db
        .update(businessRequests)
        .set({
          followUpAt: nextDue,
          nextStep: `Call ${dayLabel} ${timeLabel}`,
          updatedAt: new Date(),
        })
        .where(eq(businessRequests.id, task.leadId));
    }

    await logActivity({
      adminId: actor.id,
      leadId: task.leadId || undefined,
      action: "task.rescheduled",
      metadata: {
        taskTitle: task.title,
        newDueAt: nextDue.toISOString(),
        rescheduleCount: moves,
      },
    });

    revalidateAllCrmPaths(task.leadId || undefined);
    return { success: true };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Reschedule failed" };
  }
}

// ============================================================
// 6. REPORTS & SETTINGS ACTIONS (SCREENS 9 & 10)
// ============================================================
export async function logSkyLuxReportExportAction(filters: Record<string, string>): Promise<ActionResult> {
  try {
    const { user: actor } = await requirePermission("export.execute");
    await logActivity({
      adminId: actor.id,
      action: filters.format === "PDF" ? "report.exported_pdf" : "report.exported_excel",
      metadata: { exportedBy: actor.email, filters },
    });
    revalidatePath("/admin/audit-trail");
    return { success: true };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Export logging failed" };
  }
}

export async function updateSkyLuxSettingsAction(payload: {
  roundRobinEnabled?: boolean;
  roundRobinOrder?: string[];
  skipAgentsOnLeave?: boolean;
  autoReassignEnabled?: boolean;
  autoReassignMinutes?: number;
  defaultAgentSharePercent?: number;
  lostReasons?: SkyLuxLostReason[];
  whatsappTemplates?: SkyLuxWhatsappTemplate[];
  developerCommissions?: Array<{ developerId: number; commissionRate: number }>;
  campaigns?: Array<{
    id?: number;
    nameEn: string;
    nameAr: string;
    source: string;
    area: string;
    leadsCount: number;
    costPerLeadEgp: number;
    dealsCount: number;
  }>;
}): Promise<ActionResult> {
  try {
    const { user: actor } = await requireAuth();
    const role=normalizeSkyLuxRole(actor.role);
    if(role!=="ADMIN" && !(role==="MANAGER"&&Object.keys(payload).every(k=>["roundRobinEnabled","skipAgentsOnLeave","autoReassignEnabled","autoReassignMinutes","whatsappTemplates"].includes(k))))throw Error("Forbidden");
    const rates=[...(payload.developerCommissions||[]).map(c=>c.commissionRate),payload.defaultAgentSharePercent];
    if(rates.some(rate=>rate!==undefined&&(!Number.isFinite(rate)||rate<0||rate>100)))throw Error("Invalid percentage");
    if(payload.autoReassignMinutes!==undefined&&(!Number.isInteger(payload.autoReassignMinutes)||payload.autoReassignMinutes<=0))throw Error("Invalid duration");

    const current = await getOrCreateSkyLuxSettings();

    await db
      .update(skyluxSettings)
      .set({
        roundRobinEnabled: payload.roundRobinEnabled ?? current.roundRobinEnabled,
        roundRobinOrder: payload.roundRobinOrder ?? current.roundRobinOrder,
        skipAgentsOnLeave: payload.skipAgentsOnLeave ?? current.skipAgentsOnLeave,
        autoReassignEnabled: payload.autoReassignEnabled ?? current.autoReassignEnabled,
        autoReassignMinutes: payload.autoReassignMinutes ?? current.autoReassignMinutes,
        defaultAgentSharePercent:
          payload.defaultAgentSharePercent !== undefined
            ? String(payload.defaultAgentSharePercent)
            : String(current.defaultAgentSharePercent),
        lostReasons: payload.lostReasons ?? current.lostReasons,
        whatsappTemplates: payload.whatsappTemplates ?? current.whatsappTemplates,
        updatedAt: new Date(),
      })
      .where(eq(skyluxSettings.id, "default"));

    if (payload.developerCommissions) {
      for (const dc of payload.developerCommissions) {
        await db
          .update(reDevelopers)
          .set({ commissionRate: String(dc.commissionRate) })
          .where(eq(reDevelopers.id, dc.developerId));
      }
    }

    if (payload.campaigns) {
      for (const camp of payload.campaigns) {
        if (camp.id) {
          await db
            .update(crmCampaigns)
            .set({
              nameEn: camp.nameEn,
              nameAr: camp.nameAr,
              source: camp.source,
              area: camp.area,
              leadsCount: camp.leadsCount,
              costPerLeadEgp: String(camp.costPerLeadEgp),
              dealsCount: camp.dealsCount,
            })
            .where(eq(crmCampaigns.id, camp.id));
        } else {
          await db.insert(crmCampaigns).values({
            nameEn: camp.nameEn,
            nameAr: camp.nameAr,
            source: camp.source,
            area: camp.area,
            leadsCount: camp.leadsCount,
            costPerLeadEgp: String(camp.costPerLeadEgp),
            dealsCount: camp.dealsCount,
          });
        }
      }
    }

    await logActivity({
      adminId: actor.id,
      action: "settings.skylux_updated",
      metadata: { updatedBy: actor.email },
    });

    revalidateAllCrmPaths();
    return { success: true };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Failed to save settings" };
  }
}
export async function transferPortfolio(from: string, to: string) {
  try {
    const { user: actor } = await requirePermission("leads.assign");
    if (normalizeSkyLuxRole(actor.role) !== "ADMIN" || from === to) throw Error("Invalid transfer");
    const ids = await db
      .select({ id: businessRequests.id })
      .from(businessRequests)
      .where(and(eq(businessRequests.isArchived, false), eq(businessRequests.assignedTo, from)));
    if (!ids.length) return { success: false, error: "No active leads" };
    return bulkAssignSkyLuxLeadsAction(
      ids.map((v) => v.id),
      to,
    );
  } catch {
    return { success: false, error: "Transfer failed" };
  }
}
