"use server";

// ============================================================
// SkyLux Properties × B-Blox — Server Actions for All 10 Screens
// ============================================================
import { db } from "@/db";
import {
  businessRequests,
  leadNotes,
  reDevelopers,
  reSectors,
  reUnits,
  financeContracts,
  financeInstallments,
  financeTransactions,
  crmTasks,
  crmCampaigns,
  skyluxSettings,
  user,
  type SkyLuxLostReason,
  type SkyLuxWhatsappTemplate,
} from "@/db/schema";
import { eq, inArray } from "drizzle-orm";
import { requireAuth } from "@/lib/auth/permissions";
import { logActivity } from "@/db/queries/activity";
import { dispatchNotification } from "@/db/queries/notifications";
import { pickNextRoundRobinAgent, getOrCreateSkyLuxSettings } from "@/db/queries/skylux";
import { normalizeToSkyLuxStage, getSkyLuxStageDef, formatEgpShort } from "@/lib/skylux-stages";
import type { ActionResult, SkyLuxStage } from "@/types";
import { revalidatePath } from "next/cache";

function normalizePhoneDigits(phone: string): string {
  return (phone || "").replace(/\D/g, "").slice(-10);
}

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

// ============================================================
// 1. LEADS: CREATE (+ NEW LEAD), DUPLICATE CHECK, IMPORT & ASSIGN
// ============================================================
export async function createSkyLuxLeadAction(payload: {
  name: string;
  phone: string;
  email?: string;
  area: string;
  unitType?: string;
  budgetLabel?: string;
  budgetMin?: number;
  budgetMax?: number;
  source?: string;
  campaign?: string;
  notes?: string;
  assignedTo?: string;
  nextStep?: string;
  allowDuplicate?: boolean;
}): Promise<ActionResult<{ id: number; matchedExisting?: boolean; matchedName?: string }>> {
  try {
    const { user: actor } = await requireAuth();
    const cleanName = payload.name.trim();
    const cleanPhone = payload.phone.trim();
    if (!cleanName || !cleanPhone) {
      return { success: false, error: "Buyer name and mobile number are required." };
    }

    const digits = normalizePhoneDigits(cleanPhone);
    const existingAll = await db.select().from(businessRequests);
    const duplicate = existingAll.find(
      (l) =>
        normalizePhoneDigits(l.phone) === digits ||
        (l.secondaryPhone && normalizePhoneDigits(l.secondaryPhone) === digits)
    );

    if (duplicate && !payload.allowDuplicate) {
      return {
        success: false,
        error: `Repeated mobile number caught! ${duplicate.name} (${duplicate.requestId}) already uses ${duplicate.phone}.`,
        data: { id: duplicate.id, matchedExisting: true, matchedName: duplicate.name },
      };
    }

    // Automatic Round-Robin Agent Assignment (PDF Page 2 Step 3)
    let ownerId = payload.assignedTo || "";
    let ownerName = actor.name.split(" (")[0];
    if (!ownerId) {
      if (actor.role === "ADMIN") {
        ownerId = actor.id;
      } else {
        const picked = await pickNextRoundRobinAgent();
        if (picked) {
          ownerId = picked.id;
          ownerName = picked.name.split(" (")[0];
        }
      }
    } else {
      const [found] = await db.select().from(user).where(eq(user.id, ownerId)).limit(1);
      if (found) ownerName = found.name.split(" (")[0];
    }

    const reqId = `SLX-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const firstCallAt = new Date(Date.now() + 30 * 60000);
    const timeStr = firstCallAt.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
    const nextStepText = payload.nextStep?.trim() || `Call today ${timeStr}`;

    const [inserted] = await db
      .insert(businessRequests)
      .values({
        requestId: reqId,
        name: cleanName,
        phone: cleanPhone,
        whatsapp: cleanPhone,
        email: payload.email?.trim() || null,
        companyName: `${cleanName} · ${payload.area || "Madinaty"}`,
        industry: payload.area || "Madinaty",
        businessType: payload.unitType || "Apartment, 3 bedrooms",
        spaceRequirement: payload.unitType || "Apartment, 3 bedrooms",
        area: payload.area || "Madinaty",
        unitType: payload.unitType || "Apartment, 3 bedrooms",
        budgetLabel: payload.budgetLabel || "EGP 6–8M",
        budgetMin: payload.budgetMin ? String(payload.budgetMin) : "6000000",
        budgetMax: payload.budgetMax ? String(payload.budgetMax) : "8000000",
        source: payload.source || "WALK_IN",
        campaign: payload.campaign || `${payload.area || "Madinaty"} campaign`,
        additionalNotes: payload.notes || null,
        status: "NEW",
        priority: "HIGH",
        assignedTo: ownerId || null,
        assignedAt: new Date(),
        followUpAt: firstCallAt,
        nextStep: nextStepText,
      })
      .returning();

    // Every open lead ALWAYS has a next step task!
    await db.insert(crmTasks).values({
      leadId: inserted.id,
      leadName: cleanName,
      leadPhone: cleanPhone,
      area: payload.area || "Madinaty",
      assignedTo: ownerId || actor.id,
      assignedName: ownerName,
      taskType: "CALL",
      title: `Call ${cleanName}`,
      subtitle: `${payload.area || "Madinaty"} · first contact`,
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
        area: payload.area,
        source: payload.source || "WALK_IN",
        assignedAgent: ownerName,
      },
    });

    if (ownerId) {
      await dispatchNotification({
        type: "LEAD_ASSIGNED",
        leadId: inserted.id,
        actorId: actor.id,
        targetUserIds: [ownerId],
        titleEn: `New Lead Assigned: ${cleanName}`,
        titleAr: `تم إسناد عميل جديد: ${cleanName}`,
        messageEn: `${cleanName} (${payload.area || "Madinaty"}) arrived via ${payload.source || "Walk-in"}. Next step: ${nextStepText}.`,
        messageAr: `وصل العميل ${cleanName} (${payload.area || "مدينتي"}) وتم إسناده إليك. الخطوة التالية: ${nextStepText}.`,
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
  rows: Array<{
    name: string;
    phone: string;
    area?: string;
    source?: string;
    unitType?: string;
    budget?: string;
  }>
): Promise<ActionResult<{ created: number; matched: number }>> {
  try {
    const { user: actor } = await requireAuth();
    const existingAll = await db.select().from(businessRequests);
    const phoneMap = new Map(
      existingAll.map((l) => [normalizePhoneDigits(l.phone), l])
    );

    let created = 0;
    let matched = 0;

    for (const r of rows) {
      if (!r.name?.trim() || !r.phone?.trim()) continue;
      const digits = normalizePhoneDigits(r.phone);
      const match = phoneMap.get(digits);
      if (match) {
        matched++;
        await db
          .update(businessRequests)
          .set({
            area: r.area || match.area,
            budgetLabel: r.budget || match.budgetLabel,
            updatedAt: new Date(),
          })
          .where(eq(businessRequests.id, match.id));
        continue;
      }

      const picked = await pickNextRoundRobinAgent();
      const reqId = `SLX-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}-${created}`;
      const due = new Date(Date.now() + (created + 1) * 3600000);
      const [ins] = await db
        .insert(businessRequests)
        .values({
          requestId: reqId,
          name: r.name.trim(),
          phone: r.phone.trim(),
          whatsapp: r.phone.trim(),
          companyName: `${r.name.trim()} · ${r.area || "Madinaty"}`,
          industry: r.area || "Madinaty",
          businessType: r.unitType || "Apartment",
          area: r.area || "Madinaty",
          unitType: r.unitType || "Apartment",
          budgetLabel: r.budget || "EGP 6–8M",
          source: r.source || "EXCEL_IMPORT",
          status: "NEW",
          priority: "NORMAL",
          assignedTo: picked?.id || actor.id,
          assignedAt: new Date(),
          followUpAt: due,
          nextStep: "New, not called",
        })
        .returning();

      phoneMap.set(digits, ins);
      await db.insert(crmTasks).values({
        leadId: ins.id,
        leadName: ins.name,
        leadPhone: ins.phone,
        area: ins.area || "Madinaty",
        assignedTo: picked?.id || actor.id,
        assignedName: picked?.name.split(" (")[0] || actor.name.split(" (")[0],
        taskType: "CALL",
        title: `Call ${ins.name}`,
        subtitle: `${ins.area || "Madinaty"} · imported lead`,
        dueAt: due,
        status: "OPEN",
      });
      created++;
    }

    await logActivity({
      adminId: actor.id,
      action: "lead.imported_excel",
      metadata: { created, matchedByMobile: matched },
    });

    revalidateAllCrmPaths();
    return { success: true, data: { created, matched } };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Excel import failed" };
  }
}

export async function bulkAssignSkyLuxLeadsAction(
  leadIds: number[],
  targetAgentId: string
): Promise<ActionResult> {
  try {
    const { user: actor } = await requireAuth();
    if (actor.role !== "SUPER_ADMIN" && actor.role !== "DEV_ADMIN") {
      return { success: false, error: "Only Sales Managers / Owners can reassign leads." };
    }
    if (!leadIds.length || !targetAgentId) {
      return { success: false, error: "Select at least one lead and an agent." };
    }

    const [agent] = await db.select().from(user).where(eq(user.id, targetAgentId)).limit(1);
    if (!agent) return { success: false, error: "Target agent not found." };

    await db
      .update(businessRequests)
      .set({
        assignedTo: targetAgentId,
        assignedAt: new Date(),
        updatedAt: new Date(),
      })
      .where(inArray(businessRequests.id, leadIds));

    await db
      .update(crmTasks)
      .set({
        assignedTo: targetAgentId,
        assignedName: agent.name.split(" (")[0],
        updatedAt: new Date(),
      })
      .where(inArray(crmTasks.leadId, leadIds));

    await logActivity({
      adminId: actor.id,
      action: "lead.assigned",
      metadata: { leadIds, assignedTo: agent.name },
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
    const { user: actor } = await requireAuth();
    const [lead] = await db
      .select()
      .from(businessRequests)
      .where(eq(businessRequests.id, payload.leadId))
      .limit(1);
    if (!lead) return { success: false, error: "Lead not found." };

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
      lead.replyMinutes ||
      Math.max(
        3,
        Math.min(
          45,
          Math.round((Date.now() - new Date(lead.createdAt).getTime()) / 60000)
        )
      );

    await db
      .update(businessRequests)
      .set({
        status: shouldMoveToContacted ? "CONTACTED" : lead.status,
        replyMinutes: replyMin,
        nextStep:
          shouldMoveToContacted && lead.nextStep === "New, not called"
            ? "Confirm budget & area"
            : lead.nextStep,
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
  dueAtIso: string;
  note?: string;
}): Promise<ActionResult> {
  try {
    const { user: actor } = await requireAuth();
    const [lead] = await db
      .select()
      .from(businessRequests)
      .where(eq(businessRequests.id, payload.leadId))
      .limit(1);
    if (!lead) return { success: false, error: "Lead not found." };

    const due = new Date(payload.dueAtIso);
    if (isNaN(due.getTime())) return { success: false, error: "Valid date & time required." };

    const dayLabel = due.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
    const timeLabel = due.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
    const nextStepText =
      payload.kind === "SITE_VISIT"
        ? `Visit ${dayLabel} ${timeLabel}`
        : `Call ${dayLabel} ${timeLabel}`;

    const currentStage = normalizeToSkyLuxStage(lead.status);
    const currentOrder = getSkyLuxStageDef(currentStage).order;
    const nextStatus =
      payload.kind === "SITE_VISIT" && currentOrder < 4
        ? "SITE_VISIT_BOOKED"
        : lead.status;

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

    await db.insert(crmTasks).values({
      leadId: lead.id,
      leadName: lead.name,
      leadPhone: lead.phone,
      area: lead.area || "Madinaty",
      assignedTo: lead.assignedTo || actor.id,
      assignedName: actor.name.split(" (")[0],
      taskType: payload.kind === "SITE_VISIT" ? "SITE_VISIT" : "CALL",
      title: payload.kind === "SITE_VISIT" ? "Site visit" : `Call ${lead.name}`,
      subtitle: `${lead.area || "Madinaty"}${payload.note ? ` · ${payload.note}` : ""}`,
      dueAt: due,
      status: "OPEN",
    });

    await db.insert(leadNotes).values({
      leadId: lead.id,
      adminId: actor.id,
      section: payload.kind,
      content:
        payload.kind === "SITE_VISIT"
          ? `Site visit booked for ${dayLabel} at ${timeLabel}${payload.note ? ` — ${payload.note}` : ""}`
          : `Follow-up call scheduled for ${dayLabel} at ${timeLabel}${payload.note ? ` — ${payload.note}` : ""}`,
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
    const { user: actor } = await requireAuth();
    const [[lead], [unit]] = await Promise.all([
      db.select().from(businessRequests).where(eq(businessRequests.id, payload.leadId)).limit(1),
      db.select().from(reUnits).where(eq(reUnits.id, payload.unitId)).limit(1),
    ]);
    if (!lead || !unit) return { success: false, error: "Lead or unit not found." };

    const title = unit.unitTitle || `${unit.unitType || "Apartment"} ${unit.unitCode}`;
    const priceLabel = formatEgpShort(unit.price);
    const summary = `WhatsApp: sent ${title} (${unit.areaName || "Madinaty"} · ${unit.areaSqm} m² · ${priceLabel} · ${unit.paymentPlanSummary || "10% down, 8 years"})`;

    await db.insert(leadNotes).values({
      leadId: lead.id,
      adminId: actor.id,
      section: "UNIT_SENT",
      content: summary,
    });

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
    const intlPhone = digits.startsWith("20") ? digits : digits.startsWith("0") ? `2${digits}` : `20${digits}`;
    const msg = encodeURIComponent(
      `Hello ${lead.name}, here is ${title} in ${unit.areaName || "Madinaty"} (${unit.areaSqm} m², ${unit.bedrooms || 3} bedrooms) — Price: ${priceLabel}, Plan: ${unit.paymentPlanSummary || "10% down, 8 years"}, Delivery: ${unit.deliveryYear || "2028"}. Sent by ${actor.name.split(" (")[0]} · SkyLux Properties.`
    );

    revalidateAllCrmPaths(lead.id, unit.id);
    return { success: true, data: { whatsappUrl: `https://wa.me/${intlPhone}?text=${msg}` } };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Failed to send unit" };
  }
}

export async function moveLeadStageAction(payload: {
  leadId: number;
  targetStage: SkyLuxStage;
  area?: string;
  unitType?: string;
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
}): Promise<ActionResult> {
  try {
    const { user: actor } = await requireAuth();
    const [lead] = await db
      .select()
      .from(businessRequests)
      .where(eq(businessRequests.id, payload.leadId))
      .limit(1);
    if (!lead) return { success: false, error: "Lead not found." };

    // THE SKYLUX RULE (PDF Page 2 & Page 3): A lead can ONLY be closed as lost with a reason!
    if (payload.targetStage === "LOST" && !payload.lostReason?.trim()) {
      return { success: false, error: "A lost reason is required to close a lead as Lost." };
    }

    const oldStage = normalizeToSkyLuxStage(lead.status);
    const stageDef = getSkyLuxStageDef(payload.targetStage);

    let nextStepText = payload.nextStep?.trim() || lead.nextStep || stageDef.neededToMoveOnEn;
    if (payload.targetStage === "LOST") {
      nextStepText = `Lost · ${payload.lostReason!.trim()}`;
    } else if (payload.targetStage === "COMMISSION_COLLECTED") {
      nextStepText = "Won · Commission collected";
    } else if (payload.targetStage === "SITE_VISIT_BOOKED" && payload.siteVisitAtIso) {
      const vd = new Date(payload.siteVisitAtIso);
      nextStepText = `Visit ${vd.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" })}`;
    }

    await db
      .update(businessRequests)
      .set({
        status: payload.targetStage,
        area: payload.area || lead.area,
        unitType: payload.unitType || lead.unitType,
        budgetLabel: payload.budgetLabel || lead.budgetLabel,
        siteVisitAt: payload.siteVisitAtIso ? new Date(payload.siteVisitAtIso) : lead.siteVisitAt,
        siteVisitFeedback: payload.siteVisitFeedback || lead.siteVisitFeedback,
        linkedUnitId: payload.unitId || lead.linkedUnitId,
        eoiAmount: payload.eoiAmount !== undefined ? String(payload.eoiAmount) : lead.eoiAmount,
        lostReason: payload.targetStage === "LOST" ? payload.lostReason!.trim() : lead.lostReason,
        nextStep: nextStepText,
        updatedAt: new Date(),
      })
      .where(eq(businessRequests.id, lead.id));

    // Sync Unit & Deal when reaching Stage 5+ (OFFER_EOI, RESERVED, CONTRACT_SIGNED, COMMISSION_COLLECTED)
    const dealStages: SkyLuxStage[] = [
      "OFFER_EOI",
      "RESERVED",
      "CONTRACT_SIGNED",
      "COMMISSION_COLLECTED",
    ];
    if (dealStages.includes(payload.targetStage)) {
      const targetUnitId = payload.unitId || lead.linkedUnitId;
      const [unitRow] = targetUnitId
        ? await db.select().from(reUnits).where(eq(reUnits.id, targetUnitId)).limit(1)
        : [undefined];

      const [existingDeal] = await db
        .select()
        .from(financeContracts)
        .where(eq(financeContracts.leadId, lead.id))
        .limit(1);

      const finalUnitPrice =
        payload.finalPrice || (unitRow ? Number(unitRow.price) : Number(existingDeal?.unitPrice || 7200000));

      if (existingDeal) {
        await db
          .update(financeContracts)
          .set({
            dealStage: payload.targetStage,
            status:
              payload.targetStage === "CONTRACT_SIGNED" || payload.targetStage === "COMMISSION_COLLECTED"
                ? "CONTRACTED"
                : "RESERVED",
            unitPrice: String(finalUnitPrice),
            eoiAmount:
              payload.eoiAmount !== undefined
                ? String(payload.eoiAmount)
                : existingDeal.eoiAmount,
            reservationAmount:
              payload.reservationAmount !== undefined
                ? String(payload.reservationAmount)
                : existingDeal.reservationAmount,
            commissionAmount:
              payload.commissionAmount !== undefined
                ? String(payload.commissionAmount)
                : existingDeal.commissionAmount,
            agentSharePercent:
              payload.agentSharePercent !== undefined
                ? String(payload.agentSharePercent)
                : existingDeal.agentSharePercent,
            signedAt: payload.contractDate || existingDeal.signedAt,
          })
          .where(eq(financeContracts.id, existingDeal.id));
      } else {
        const settings = await getOrCreateSkyLuxSettings();
        const contractNo = `SLX-DL-${Math.floor(1000 + Math.random() * 9000)}`;
        await db.insert(financeContracts).values({
          contractNo,
          leadId: lead.id,
          clientName: lead.name,
          clientPhone: lead.phone,
          projectName: unitRow?.areaName || lead.area || "Madinaty",
          areaName: unitRow?.areaName || lead.area || "Madinaty",
          unitId: unitRow?.id || null,
          developerId: unitRow?.developerId || null,
          unitCode: unitRow?.unitCode || "UNIT-01",
          propertyType: unitRow?.unitTitle || lead.unitType || "Apartment",
          unitPrice: String(finalUnitPrice),
          downPayment: String(Math.round(finalUnitPrice * 0.1)),
          installmentYears: 8,
          paymentPlan: "QUARTERLY",
          commissionRate: "2.50",
          commissionAmount: String(payload.commissionAmount || Math.round(finalUnitPrice * 0.025)),
          agentUserId: lead.assignedTo || actor.id,
          agentName: actor.name.split(" (")[0],
          dealStage: payload.targetStage,
          eoiAmount: String(payload.eoiAmount || 100000),
          reservationAmount: String(payload.reservationAmount || 0),
          agentSharePercent: String(payload.agentSharePercent || settings.defaultAgentSharePercent || "40.00"),
          status:
            payload.targetStage === "CONTRACT_SIGNED" || payload.targetStage === "COMMISSION_COLLECTED"
              ? "CONTRACTED"
              : "RESERVED",
          signedAt: payload.contractDate || new Date().toISOString().slice(0, 10),
        });
      }

      if (unitRow) {
        const newUnitStatus =
          payload.targetStage === "CONTRACT_SIGNED" || payload.targetStage === "COMMISSION_COLLECTED"
            ? "SOLD"
            : "RESERVED";
        await db
          .update(reUnits)
          .set({
            status: newUnitStatus,
            buyerName: lead.name,
            reservedForLeadId: lead.id,
            soldByUserId: lead.assignedTo || actor.id,
            soldByName: actor.name.split(" (")[0],
            updatedAt: new Date(),
          })
          .where(eq(reUnits.id, unitRow.id));
      }
    }

    await db.insert(leadNotes).values({
      leadId: lead.id,
      adminId: actor.id,
      section: "STAGE_MOVE",
      content:
        payload.targetStage === "LOST"
          ? `Marked Lost (Reason: ${payload.lostReason})`
          : `Moved stage from ${oldStage} to ${stageDef.labelEn}${payload.siteVisitFeedback ? ` · Feedback: ${payload.siteVisitFeedback}` : ""}`,
    });

    await logActivity({
      adminId: actor.id,
      leadId: lead.id,
      action: "lead.status_changed",
      metadata: {
        from: oldStage,
        to: payload.targetStage,
        lostReason: payload.lostReason || undefined,
      },
    });

    revalidateAllCrmPaths(lead.id, payload.unitId);
    return { success: true };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Stage update failed" };
  }
}

// ============================================================
// 3. INVENTORY & UNIT CARD ACTIONS (SCREENS 5 & 6)
// ============================================================
export async function createSkyLuxUnitAction(payload: {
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
    const { user: actor } = await requireAuth();
    let devId = payload.developerId;
    let secId = payload.sectorId;

    if (!devId) {
      const [firstDev] = await db.select().from(reDevelopers).limit(1);
      if (firstDev) devId = firstDev.id;
      else {
        const [createdDev] = await db
          .insert(reDevelopers)
          .values({
            slug: "tmg-madinaty",
            nameEn: "Talaat Moustafa Group (TMG)",
            nameAr: "مجموعة طلعت مصطفى",
            logoInitials: "TMG",
            locationEn: "Madinaty & Noor City",
            locationAr: "مدينتي ومدينة نور",
            coverImage: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1200&q=80",
            commissionRate: "2.50",
          })
          .returning();
        devId = createdDev.id;
      }
    }

    if (!secId) {
      const [firstSec] = await db
        .select()
        .from(reSectors)
        .where(eq(reSectors.developerId, devId!))
        .limit(1);
      if (firstSec) secId = firstSec.id;
      else {
        const [createdSec] = await db
          .insert(reSectors)
          .values({
            developerId: devId!,
            nameEn: payload.areaName || "Madinaty",
            nameAr: payload.areaName || "مدينتي",
            unitPrefix: "SLX",
            totalUnits: 20,
            avgPrice: String(payload.price || 7200000),
            avgAreaSqm: payload.areaSqm || 165,
            paymentPlans: [
              {
                id: "std-8y",
                labelEn: payload.paymentPlanSummary || "10% down, 8 years",
                labelAr: "10% مقدم وتقسيط 8 سنوات",
                downPaymentPercent: 10,
                years: 8,
                frequency: "QUARTERLY",
              },
            ],
          })
          .returning();
        secId = createdSec.id;
      }
    }

    const photos = payload.photoUrl?.trim()
      ? [payload.photoUrl.trim()]
      : ["https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80"];

    const [created] = await db
      .insert(reUnits)
      .values({
        developerId: devId!,
        sectorId: secId!,
        unitCode: payload.unitCode.trim(),
        unitTitle: payload.unitTitle.trim() || `${payload.unitType} ${payload.unitCode.trim()}`,
        areaName: payload.areaName || "Madinaty",
        unitType: payload.unitType || "Apartment",
        bedrooms: payload.bedrooms || 3,
        areaSqm: payload.areaSqm || 165,
        price: String(payload.price || 7200000),
        deliveryYear: payload.deliveryYear || "2028",
        paymentPlanSummary: payload.paymentPlanSummary || "10% down, 8 years",
        photos,
        unitNumber: Math.floor(100 + Math.random() * 900),
        floor: 3,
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
    unitCode: string;
    unitTitle?: string;
    areaName?: string;
    unitType?: string;
    areaSqm?: number;
    bedrooms?: number;
    price?: number;
    deliveryYear?: string;
    paymentPlan?: string;
  }>
): Promise<ActionResult<{ imported: number }>> {
  try {
    let imported = 0;
    for (const r of rows) {
      if (!r.unitCode?.trim()) continue;
      const res = await createSkyLuxUnitAction({
        unitCode: r.unitCode.trim(),
        unitTitle: r.unitTitle || `${r.unitType || "Apartment"} ${r.unitCode.trim()}`,
        areaName: r.areaName || "Madinaty",
        unitType: r.unitType || "Apartment",
        bedrooms: Number(r.bedrooms || 3),
        areaSqm: Number(r.areaSqm || 160),
        price: Number(r.price || 7000000),
        deliveryYear: r.deliveryYear || "2028",
        paymentPlanSummary: r.paymentPlan || "10% down, 8 years",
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
    const { user: actor } = await requireAuth();
    const [[unit], [lead]] = await Promise.all([
      db.select().from(reUnits).where(eq(reUnits.id, payload.unitId)).limit(1),
      db.select().from(businessRequests).where(eq(businessRequests.id, payload.leadId)).limit(1),
    ]);
    if (!unit || !lead) return { success: false, error: "Unit or buyer not found." };
    if (unit.status !== "AVAILABLE") {
      return { success: false, error: `Unit ${unit.unitCode} is already ${unit.status}.` };
    }

    await moveLeadStageAction({
      leadId: lead.id,
      targetStage: "RESERVED",
      unitId: unit.id,
      reservationAmount: payload.reservationAmount || 250000,
      nextStep: `Upload reservation receipt for ${unit.unitCode}`,
    });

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
    const { user: actor } = await requireAuth();
    if (actor.role !== "SUPER_ADMIN" && actor.role !== "DEV_ADMIN") {
      return { success: false, error: "Managers only: price & status updates require manager permissions." };
    }

    const [unit] = await db.select().from(reUnits).where(eq(reUnits.id, payload.unitId)).limit(1);
    if (!unit) return { success: false, error: "Unit not found." };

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
  eoiAmount: number;
  reservationAmount?: number;
}): Promise<ActionResult> {
  return moveLeadStageAction({
    leadId: payload.leadId,
    targetStage: payload.dealStage,
    unitId: payload.unitId,
    eoiAmount: payload.eoiAmount,
    reservationAmount: payload.reservationAmount || 0,
  });
}

export async function attachDealDocumentAction(payload: {
  dealId: number;
  name: string;
  docType: "EOI_FORM" | "RESERVATION_RECEIPT" | "SIGNED_CONTRACT" | "COMMISSION_INVOICE";
  url: string;
}): Promise<ActionResult> {
  try {
    const { user: actor } = await requireAuth();
    const [deal] = await db
      .select()
      .from(financeContracts)
      .where(eq(financeContracts.id, payload.dealId))
      .limit(1);
    if (!deal) return { success: false, error: "Deal not found." };

    const docs = [
      ...(deal.documents || []),
      {
        id: `doc-${Date.now()}`,
        name: payload.name,
        docType: payload.docType,
        url: payload.url,
        uploadedAt: new Date().toISOString(),
      },
    ];

    await db
      .update(financeContracts)
      .set({ documents: docs })
      .where(eq(financeContracts.id, deal.id));

    await logActivity({
      adminId: actor.id,
      leadId: deal.leadId || undefined,
      action: "deal.document_uploaded",
      metadata: { contractNo: deal.contractNo, docName: payload.name, docType: payload.docType },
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

    if (payload.paymentKind === "EOI") {
      await db
        .update(financeContracts)
        .set({ eoiAmount: String(Number(deal.eoiAmount || 0) + payload.amount) })
        .where(eq(financeContracts.id, deal.id));
    } else if (payload.paymentKind === "RESERVATION") {
      await db
        .update(financeContracts)
        .set({ reservationAmount: String(Number(deal.reservationAmount || 0) + payload.amount) })
        .where(eq(financeContracts.id, deal.id));
    } else {
      await db.insert(financeInstallments).values({
        contractId: deal.id,
        installmentNo: Math.floor(10 + Math.random() * 90),
        title:
          payload.paymentKind === "CONTRACT_DOWNPAYMENT"
            ? "Contract Down Payment"
            : "Buyer Installment Payment",
        dueDate: payload.paidDate,
        amount: String(payload.amount),
        paidAmount: String(payload.amount),
        paymentMethod: payload.paymentMethod || "BANK_TRANSFER",
        pdcStatus: "CLEARED",
        status: "PAID",
        paidAt: new Date(payload.paidDate),
      });
    }

    await db.insert(financeTransactions).values({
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

    await db
      .update(financeContracts)
      .set({
        dealStage: payload.nextStage,
        status:
          payload.nextStage === "CONTRACT_SIGNED" || payload.nextStage === "COMMISSION_COLLECTED"
            ? "CONTRACTED"
            : "RESERVED",
      })
      .where(eq(financeContracts.id, deal.id));

    if (deal.leadId) {
      await db
        .update(businessRequests)
        .set({
          status: payload.nextStage,
          nextStep:
            payload.nextStage === "COMMISSION_COLLECTED"
              ? "Won · Commission collected"
              : getSkyLuxStageDef(payload.nextStage).neededToMoveOnEn,
          updatedAt: new Date(),
        })
        .where(eq(businessRequests.id, deal.leadId));
    }

    if (deal.unitId) {
      await db
        .update(reUnits)
        .set({
          status:
            payload.nextStage === "CONTRACT_SIGNED" || payload.nextStage === "COMMISSION_COLLECTED"
              ? "SOLD"
              : "RESERVED",
          updatedAt: new Date(),
        })
        .where(eq(reUnits.id, deal.unitId));
    }

    await logActivity({
      adminId: actor.id,
      leadId: deal.leadId || undefined,
      action: "deal.stage_advanced",
      metadata: { contractNo: deal.contractNo, nextStage: payload.nextStage },
    });

    revalidateAllCrmPaths(deal.leadId || undefined, deal.unitId || undefined);
    return { success: true };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Failed to advance deal" };
  }
}

export async function cancelSkyLuxDealAction(payload: {
  dealId: number;
  reason: string;
}): Promise<ActionResult> {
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

    await db
      .update(financeContracts)
      .set({
        dealStage: "CANCELLED",
        status: "CANCELLED",
        cancelReason: payload.reason.trim(),
      })
      .where(eq(financeContracts.id, deal.id));

    // Free unit back to AVAILABLE (PDF Page 15 Button 5!)
    if (deal.unitId) {
      await db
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
        .where(eq(reUnits.id, deal.unitId));
    }

    if (deal.leadId) {
      await db
        .update(businessRequests)
        .set({
          status: "LOST",
          lostReason: payload.reason.trim(),
          nextStep: `Deal cancelled · ${payload.reason.trim()}`,
          updatedAt: new Date(),
        })
        .where(eq(businessRequests.id, deal.leadId));
    }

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
    const due = new Date(payload.dueAtIso);
    if (isNaN(due.getTime())) return { success: false, error: "Valid due date & time required." };

    let leadName = payload.leadName || "Walk-in Client";
    let leadPhone = "";
    let area = payload.area || "Madinaty";
    let ownerId = payload.assignedTo || actor.id;

    if (payload.leadId) {
      const [l] = await db
        .select()
        .from(businessRequests)
        .where(eq(businessRequests.id, payload.leadId))
        .limit(1);
      if (l) {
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

    const nextDue = new Date(payload.nextStepDueIso);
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

    const nextDue = new Date(payload.newDueIso);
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
    const { user: actor } = await requireAuth();
    if (actor.role !== "SUPER_ADMIN" && actor.role !== "DEV_ADMIN") {
      return { success: false, error: "Managers only: exporting reports is restricted to Sales Managers & Owners." };
    }
    await logActivity({
      adminId: actor.id,
      action: "report.exported_excel",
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
  campaigns?: Array<{ id?: number; nameEn: string; nameAr: string; source: string; area: string; leadsCount: number; costPerLeadEgp: number; dealsCount: number }>;
}): Promise<ActionResult> {
  try {
    const { user: actor } = await requireAuth();
    if (actor.role !== "SUPER_ADMIN" && actor.role !== "DEV_ADMIN") {
      return { success: false, error: "Managers only." };
    }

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
