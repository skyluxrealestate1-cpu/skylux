// ============================================================
// SkyLux Sales Stage Gates (Bug #9) — pure, shared by server actions & UI
// - Forward moves must be sequential (no skipping) unless an ADMIN/MANAGER
//   provides a written override reason (logged to the audit trail).
// - Backward moves & re-opening terminal stages also need an ADMIN/MANAGER override.
// - Every target stage has mandatory data that can never be bypassed.
// ============================================================
import type { SkyLuxStage } from "@/types";
import { getSkyLuxStageDef, normalizeToSkyLuxStage } from "@/lib/skylux-stages";
import { normalizeSkyLuxRole } from "@/lib/rbac-shared";

export interface StageGateInput {
  currentStatus: string | null | undefined;
  targetStage: SkyLuxStage;
  actorRole: string;
  overrideReason?: string | null;
  // merged (payload ?? lead) values
  area?: string | null;
  unitType?: string | null;
  budgetLabel?: string | null;
  budgetMin?: number | string | null;
  budgetMax?: number | string | null;
  siteVisitAt?: Date | string | null;
  unitId?: number | null;
  eoiAmount?: number | null;
  reservationAmount?: number | null;
  contractDate?: string | null;
  finalPrice?: number | null;
  commissionAmount?: number | null;
  agentSharePercent?: number | null;
  lostReason?: string | null;
}

export interface StageGateResult {
  ok: boolean;
  errorEn?: string;
  errorAr?: string;
  usedOverride: boolean;
}

const has = (v: unknown) =>
  v !== null && v !== undefined && String(v).trim() !== "" && String(v).trim() !== "0";

export function canOverrideStages(role: string): boolean {
  const r = normalizeSkyLuxRole(role);
  return r === "ADMIN" || r === "MANAGER";
}

export function checkStageGate(input: StageGateInput): StageGateResult {
  const current = normalizeToSkyLuxStage(input.currentStatus);
  const target = input.targetStage;
  const curOrder = getSkyLuxStageDef(current).order;
  const tgtOrder = getSkyLuxStageDef(target).order;
  const reason = (input.overrideReason || "").trim();
  const mayOverride = canOverrideStages(input.actorRole);
  let usedOverride = false;

  const fail = (en: string, ar: string): StageGateResult => ({ ok: false, errorEn: en, errorAr: ar, usedOverride });

  if (current === target) {
    return fail("The lead is already in this stage.", "العميل بالفعل في هذه المرحلة.");
  }

  // ---- Movement rules ----
  if (target !== "LOST") {
    const terminal = current === "COMMISSION_COLLECTED" || current === "LOST";
    const isBackward = tgtOrder < curOrder;
    const isSkip = tgtOrder > curOrder + 1;
    if (terminal || isBackward || isSkip) {
      if (!mayOverride) {
        return fail(
          terminal
            ? "This lead is closed. Only a Manager or Admin can re-open it, with a written reason."
            : isBackward
            ? "Moving a lead backwards requires a Manager or Admin override with a written reason."
            : `Stages must be completed in order: move to stage ${curOrder + 1} first. Skipping requires a Manager/Admin override.`,
          terminal
            ? "هذا العميل مغلق. إعادة فتحه تتطلب موافقة المدير مع ذكر السبب كتابياً."
            : isBackward
            ? "إرجاع العميل لمرحلة سابقة يتطلب موافقة المدير مع ذكر السبب كتابياً."
            : `يجب إتمام المراحل بالترتيب: انقل العميل إلى المرحلة ${curOrder + 1} أولاً. التخطي يتطلب موافقة المدير.`
        );
      }
      if (reason.length < 5) {
        return fail(
          "Manager override: please write the reason for skipping / reversing stages (min 5 characters).",
          "تجاوز المدير: يرجى كتابة سبب تخطي أو إرجاع المراحل (5 أحرف على الأقل)."
        );
      }
      usedOverride = true;
    }
  }

  // ---- Mandatory data per target stage (never bypassed) ----
  switch (target) {
    case "QUALIFIED":
      if (!has(input.area) || !has(input.unitType) || !(has(input.budgetLabel) || has(input.budgetMin) || has(input.budgetMax))) {
        return fail("Qualified requires area / project, unit type and budget.", "مرحلة التأهيل تتطلب المنطقة/المشروع ونوع الوحدة والميزانية.");
      }
      break;
    case "SITE_VISIT_BOOKED":
      if (!has(input.siteVisitAt)) {
        return fail("A site visit date & time is required.", "موعد المعاينة (التاريخ والوقت) مطلوب.");
      }
      break;
    case "OFFER_EOI":
      if (!has(input.unitId) || !(Number(input.eoiAmount) > 0)) {
        return fail("Offer / EOI requires the selected unit and the EOI amount paid.", "مرحلة العرض تتطلب تحديد الوحدة وقيمة إبداء الرغبة المدفوعة.");
      }
      break;
    case "RESERVED":
      if (!has(input.unitId) || !(Number(input.reservationAmount) > 0)) {
        return fail("Reserved requires the unit and the reservation amount paid.", "مرحلة الحجز تتطلب الوحدة وقيمة الحجز المدفوعة.");
      }
      break;
    case "CONTRACT_SIGNED":
      if (!has(input.contractDate) || !(Number(input.finalPrice) > 0)) {
        return fail("Contract signed requires the contract date and the final price.", "توقيع العقد يتطلب تاريخ التعاقد والسعر النهائي.");
      }
      break;
    case "COMMISSION_COLLECTED": {
      const share = Number(input.agentSharePercent);
      if (!(Number(input.commissionAmount) > 0) || !(share >= 0 && share <= 100)) {
        return fail("Commission collected requires the commission amount and a valid agent share (0–100%).", "تحصيل العمولة يتطلب قيمة العمولة ونسبة المستشار (0–100%).");
      }
      break;
    }
    case "LOST":
      if (!has(input.lostReason)) {
        return fail("A lost reason is required to close a lead as Lost.", "سبب الإغلاق إلزامي لإغلاق العميل كمفقود.");
      }
      break;
  }

  return { ok: true, usedOverride };
}

export const TERMINAL_STAGES: SkyLuxStage[] = ["COMMISSION_COLLECTED", "LOST"];
export function isTerminalStage(status: string | null | undefined): boolean {
  return TERMINAL_STAGES.includes(normalizeToSkyLuxStage(status));
}
