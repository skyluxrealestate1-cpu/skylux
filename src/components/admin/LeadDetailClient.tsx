"use client";

import { getDefaultCairoDateTimeInput } from "@/lib/cairo-time";
import SkySelect from "@/components/admin/SkySelect";
import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Phone,
  MessageCircle,
  FileText,
  Clock,
  Calendar,
  Building2,
  ArrowRightCircle,
  XCircle,
  UserCheck,
  AlertTriangle,
  Loader2,
} from "lucide-react";
import type { BusinessRequest } from "@/db/queries/business-requests";
import type { SkyLuxLostReason, SkyLuxWhatsappTemplate } from "@/db/schema";
import type { SkyLuxStage } from "@/types";
import { useLanguage } from "@/components/LanguageContext";
import { translateLeadSource } from "@/lib/translate-lead";
import {
  getSkyLuxStageDef,
  getNextSkyLuxStage,
  SKYLUX_STAGE_DEFINITIONS,
  formatEgpShort,
} from "@/lib/skylux-stages";
import {
  logLeadInteractionAction,
  scheduleLeadFollowUpOrVisitAction,
  sendUnitToLeadAction,
  moveLeadStageAction,
  bulkAssignSkyLuxLeadsAction,
} from "@/app/admin/skylux-actions";

interface LeadDetailClientProps {
  lead: BusinessRequest;
  duplicates: Array<{ id: number; requestId: string; companyName: string; status: string }>;
  notes: Array<{
    id: number;
    content: string;
    section: string | null;
    createdAt: Date | string;
    adminName?: string | null;
  }>;
  logs: Array<{
    id: number;
    action: string;
    metadata: Record<string, unknown> | null;
    createdAt: Date | string;
    adminName?: string | null;
  }>;
  admins: Array<{ id: string; name: string; email: string; role: string }>;
  availableUnits: Array<{
    id: number;
    unitCode: string;
    displayTitle: string;
    areaName: string;
    areaSqm: number;
    bedrooms: number;
    priceNum: number;
    paymentPlanSummary: string;
    status: string;
  }>;
  lostReasons: SkyLuxLostReason[];
  whatsappTemplates: SkyLuxWhatsappTemplate[];
  isSuperAdmin: boolean;
  canAssign: boolean;
  currentAgentName: string;
}

type ActiveModal =
  | null
  | "CALL"
  | "WHATSAPP"
  | "NOTE"
  | "FOLLOW_UP"
  | "BOOK_VISIT"
  | "SEND_UNIT"
  | "MOVE_STAGE"
  | "MARK_LOST"
  | "REASSIGN";

export default function LeadDetailClient({
  lead,
  duplicates,
  notes,
  admins,
  availableUnits,
  lostReasons,
  whatsappTemplates,
  isSuperAdmin,
  canAssign,
  currentAgentName,
}: LeadDetailClientProps) {
  const { language } = useLanguage();
  const isAr = language === "ar";
  const router = useRouter();

  const [modal, setModal] = useState<ActiveModal>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  // Form states for the 8 modals
  const [callDuration, setCallDuration] = useState("6");
  const [textSummary, setTextSummary] = useState("");
  const [scheduleIso, setScheduleIso] = useState(() => {
    return getDefaultCairoDateTimeInput(1440);
  });
  const [selectedUnitId, setSelectedUnitId] = useState<number>(
    0
  );

  const stageDef = getSkyLuxStageDef(lead.status);
  const nextStageDef = getNextSkyLuxStage(lead.status);

  const [targetStage, setTargetStage] = useState<SkyLuxStage>(
    nextStageDef?.code || stageDef.code
  );
  const [overrideReason,setOverrideReason]=useState("");
  const [gateArea, setGateArea] = useState(lead.area || "");
  const [gateUnitType, setGateUnitType] = useState(lead.unitType || "");
  const [gateBudget, setGateBudget] = useState(lead.budgetLabel || "");
  const [gateVisitFeedback, setGateVisitFeedback] = useState(lead.siteVisitFeedback || "");
  const [gateEoiAmount, setGateEoiAmount] = useState(
    lead.eoiAmount ? String(lead.eoiAmount) : ""
  );
  const [gateReservationAmount, setGateReservationAmount] = useState("");
  const [gateFinalPrice, setGateFinalPrice] = useState("");
  const [gateContractDate, setGateContractDate] = useState(
    getDefaultCairoDateTimeInput(0).slice(0, 10)
  );
  const [gateCommission, setGateCommission] = useState("");
  const [gateAgentShare, setGateAgentShare] = useState("");
  const [lostReason, setLostReason] = useState("");
  const [reassignAgentId, setReassignAgentId] = useState(lead.assignedTo || "");

  const assignedAgent =
    admins.find((a) => a.id === lead.assignedTo)?.name.split(" (")[0] ||
    (isAr ? "غير معين" : "Unassigned");


  const matchingUnitsFirst = [...availableUnits].sort((a, b) => {
    const score=(u:typeof a)=>{
      const priceOk=(!lead.budgetMin||u.priceNum>=Number(lead.budgetMin))&&(!lead.budgetMax||u.priceNum<=Number(lead.budgetMax));
      return Number(u.areaName.toLowerCase()===(lead.area||"").toLowerCase())*4+Number(priceOk)*3+Number(lead.bedrooms===u.bedrooms)*2+Number(!!lead.unitType&&u.displayTitle.toLowerCase().includes(lead.unitType.toLowerCase()));
    };
    return score(b)-score(a);
  });

  const fillTemplate = (tpl: string) =>
    tpl
      .replace(/\{\{name\}\}/g, lead.name)
      .replace(/\{\{area\}\}/g, lead.area || (isAr ? "غير محدد" : "Unspecified"))
      .replace(/\{\{agent\}\}/g, currentAgentName.split(" (")[0]);

  const openModal = (m: ActiveModal) => {
    setError("");
    setTextSummary("");
    if (m === "MOVE_STAGE") {
      setTargetStage(nextStageDef?.code || "QUALIFIED");
    }
    if (m === "WHATSAPP" && whatsappTemplates[0]) {
      setTextSummary(
        fillTemplate(isAr ? whatsappTemplates[0].bodyAr : whatsappTemplates[0].bodyEn)
      );
    }
    setModal(m);
  };

  const handleSaveInteraction = async (channel: "CALL" | "WHATSAPP" | "NOTE") => {
    if (!textSummary.trim()) {
      setError(isAr ? "يرجى كتابة ملخص السجل" : "Please enter what happened.");
      return;
    }
    setBusy(true);
    const res = await logLeadInteractionAction({
      leadId: lead.id,
      channel,
      summary: textSummary,
      durationMinutes: channel === "CALL" ? Number(callDuration || 5) : undefined,
    });
    setBusy(false);
    if (!res.success) {
      setError(res.error || "Failed");
      return;
    }
    if (channel === "WHATSAPP") {
      const digits = lead.phone.replace(/\D/g, "").replace(/^0/, "20");
      window.open(`https://wa.me/${digits}?text=${encodeURIComponent(textSummary)}`, "_blank");
    } else if (channel === "CALL") {
      window.open(`tel:${lead.phone}`, "_self");
    }
    setModal(null);
    router.refresh();
  };

  const handleSchedule = async (kind: "FOLLOW_UP" | "SITE_VISIT") => {
    setBusy(true);
    const res = await scheduleLeadFollowUpOrVisitAction({
      leadId: lead.id,
      kind,
      dueAtIso: scheduleIso,
      note: textSummary,
    });
    setBusy(false);
    if (!res.success) {
      setError(res.error || "Failed");
      return;
    }
    setModal(null);
    router.refresh();
  };

  const handleSendUnit = async () => {
    if (!selectedUnitId) return;
    setBusy(true);
    const res = await sendUnitToLeadAction({
      leadId: lead.id,
      unitId: selectedUnitId,
    });
    setBusy(false);
    if (!res.success) {
      setError(res.error || "Failed");
      return;
    }
    if (res.data?.whatsappUrl) {
      window.open(res.data.whatsappUrl, "_blank");
    }
    setModal(null);
    router.refresh();
  };

  const handleMoveStage = async (forceLost = false) => {
    const stageToSet = forceLost ? "LOST" : targetStage;
    if (stageToSet === "LOST" && !lostReason.trim()) {
      setError(isAr ? "سبب إغلاق العميل إلزامي!" : "A lost reason is required.");
      return;
    }
    setBusy(true);
    const res = await moveLeadStageAction({
      leadId: lead.id,
      targetStage: stageToSet, overrideReason:overrideReason.trim()||undefined,
      area: gateArea,
      unitType: gateUnitType,
      budgetLabel: gateBudget,
      siteVisitAtIso: stageToSet === "SITE_VISIT_BOOKED" ? scheduleIso : undefined,
      siteVisitFeedback: gateVisitFeedback || undefined,
      unitId: selectedUnitId || undefined,
      eoiAmount: gateEoiAmount ? Number(gateEoiAmount) : undefined,
      reservationAmount: gateReservationAmount ? Number(gateReservationAmount) : undefined,
      contractDate: gateContractDate,
      finalPrice: gateFinalPrice ? Number(gateFinalPrice) : undefined,
      commissionAmount: gateCommission ? Number(gateCommission) : undefined,
      agentSharePercent: gateAgentShare ? Number(gateAgentShare) : undefined,
      lostReason: stageToSet === "LOST" ? lostReason : undefined,
    });
    setBusy(false);
    if (!res.success) {
      setError(res.error || "Failed");
      return;
    }
    setModal(null);
    router.refresh();
  };

  const handleReassign = async () => {
    if (!reassignAgentId) return;
    setBusy(true);
    const res = await bulkAssignSkyLuxLeadsAction([lead.id], reassignAgentId);
    setBusy(false);
    if (res.success) {
      setModal(null);
      router.refresh();
    } else {
      setError(res.error || "Reassign failed");
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Breadcrumb */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-muted">
          <Link href="/admin/leads" className="hover:text-ink hover:underline">
            {isAr ? "العملاء" : "Leads"}
          </Link>
          <span>›</span>
          <Link className="text-ink font-bold hover:underline" href={`/admin/leads/${lead.id}`}>{lead.name}</Link>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-full bg-chip border border-line text-xs font-bold text-ink">
            {isAr ? `المستشار: ${assignedAgent}` : `Agent: ${assignedAgent}`}
          </span>
          {canAssign && (
            <button
              type="button"
              onClick={() => openModal("REASSIGN")}
              className="px-3 py-1 rounded-full bg-surface border border-line hover:border-[#D4AF37] text-xs font-semibold text-ink inline-flex items-center gap-1"
            >
              <UserCheck size={12} className="text-[#D4AF37]" />
              <span>{isAr ? "تغيير المستشار" : "Reassign"}</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Buyer Profile Card (PDF Page 11) */}
      <div className="p-6 sm:p-8 rounded-2xl bg-surface border border-line shadow-sm space-y-6">
        {/* Buyer Header */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-serif-lux text-3xl sm:text-4xl font-bold text-ink">
              {lead.name}
            </h1>
            <span
              className={`px-3.5 py-1 rounded-full text-xs font-bold ${
                stageDef.code === "LOST"
                  ? "bg-[#9A2F2F]/15 text-[#9A2F2F] dark:text-[#F0DCA0]"
                  : stageDef.code === "COMMISSION_COLLECTED"
                  ? "bg-[#2F6B3A]/15 text-[#2F6B3A] dark:text-[#A7F3D0]"
                  : "bg-[#F0DCA0] text-[#0B1428]"
              }`}
            >
              {isAr
                ? `المرحلة ${stageDef.numberLabel} · ${stageDef.labelAr}`
                : `Stage ${stageDef.numberLabel} · ${stageDef.labelEn}`}
            </span>
          </div>

          <p className="text-sm sm:text-base font-medium text-ink">
            {lead.area || lead.industry || (isAr ? "غير محدد" : "Unspecified")} ·{" "}
            {lead.unitType || lead.spaceRequirement || (isAr ? "غير محدد" : "Unspecified")}
            {lead.budgetLabel ? ` · Budget ${lead.budgetLabel}` : (isAr ? " · الميزانية غير محددة" : " · Budget unspecified")}
          </p>

          <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
            <span>
              {isAr ? "المصدر:" : "Source:"} {translateLeadSource(lead.source, isAr)}
              {lead.campaign ? `, ${lead.campaign}` : ""}
            </span>
            <span>·</span>
            <span dir="ltr" className="font-mono font-semibold text-ink">
              {lead.phone}
            </span>
          </div>

          {lead.nextStep && (
            <div className="pt-1 text-xs font-semibold text-muted">
              {isAr ? "الخطوة التالية:" : "Next step:"}{" "}
              <span className="text-ink font-bold">{lead.nextStep}</span>
            </div>
          )}

          {duplicates.length > 0 && (
            <div className="p-3 rounded-xl bg-[#F0DCA0]/40 border border-[#D4AF37]/50 text-xs text-ink flex items-center gap-2">
              <AlertTriangle size={14} className="text-[#A0801F] shrink-0" />
              <span>
                {isAr
                  ? `تنبيه: رقم الموبايل مرتبط أيضاً بـ ${duplicates.length} سجل آخر.`
                  : `Mobile number also linked to: ${duplicates.map((d) => d.companyName).join(", ")}`}
              </span>
            </div>
          )}
        </div>

        {/* THE 8 BUYER ACTION BUTTONS (PDF Page 11) */}
        <div className="space-y-2.5 pt-2 border-t border-line">
          <div className="flex flex-wrap items-center gap-2.5">
            {/* 1 Call */}
            <button
              type="button"
              onClick={() => openModal("CALL")}
              className="btn-sky-navy px-4 py-2.5 text-xs inline-flex items-center gap-2"
            >
              <span className="w-5 h-5 rounded-full bg-[#D4AF37] text-[#0B1428] text-[10px] font-bold flex items-center justify-center">
                1
              </span>
              <Phone size={13} className="text-[#D4AF37]" />
              <span>{isAr ? "اتصال" : "Call"}</span>
            </button>

            {/* 2 WhatsApp */}
            <button
              type="button"
              onClick={() => openModal("WHATSAPP")}
              className="btn-sky-navy px-4 py-2.5 text-xs inline-flex items-center gap-2"
            >
              <span className="w-5 h-5 rounded-full bg-[#D4AF37] text-[#0B1428] text-[10px] font-bold flex items-center justify-center">
                2
              </span>
              <MessageCircle size={13} className="text-[#D4AF37]" />
              <span>{isAr ? "واتساب" : "WhatsApp"}</span>
            </button>

            {/* 3 Log note */}
            <button
              type="button"
              onClick={() => openModal("NOTE")}
              className="px-4 py-2.5 rounded-xl bg-chip hover:bg-chip-hover text-xs font-bold text-ink inline-flex items-center gap-2 transition-colors"
            >
              <span className="w-5 h-5 rounded-full bg-[#D4AF37] text-[#0B1428] text-[10px] font-bold flex items-center justify-center">
                3
              </span>
              <FileText size={13} />
              <span>{isAr ? "تسجيل ملاحظة" : "Log note"}</span>
            </button>

            {/* 4 Follow-up */}
            <button
              type="button"
              onClick={() => openModal("FOLLOW_UP")}
              className="px-4 py-2.5 rounded-xl bg-chip hover:bg-chip-hover text-xs font-bold text-ink inline-flex items-center gap-2 transition-colors"
            >
              <span className="w-5 h-5 rounded-full bg-[#D4AF37] text-[#0B1428] text-[10px] font-bold flex items-center justify-center">
                4
              </span>
              <Clock size={13} />
              <span>{isAr ? "متابعة" : "Follow-up"}</span>
            </button>

            {/* 5 Book visit */}
            <button
              type="button"
              onClick={() => openModal("BOOK_VISIT")}
              className="px-4 py-2.5 rounded-xl bg-chip hover:bg-chip-hover text-xs font-bold text-ink inline-flex items-center gap-2 transition-colors"
            >
              <span className="w-5 h-5 rounded-full bg-[#D4AF37] text-[#0B1428] text-[10px] font-bold flex items-center justify-center">
                5
              </span>
              <Calendar size={13} />
              <span>{isAr ? "حجز معاينة" : "Book visit"}</span>
            </button>

            {/* 6 Send unit */}
            <button
              type="button"
              onClick={() => openModal("SEND_UNIT")}
              className="px-4 py-2.5 rounded-xl bg-chip hover:bg-chip-hover text-xs font-bold text-ink inline-flex items-center gap-2 transition-colors"
            >
              <span className="w-5 h-5 rounded-full bg-[#D4AF37] text-[#0B1428] text-[10px] font-bold flex items-center justify-center">
                6
              </span>
              <Building2 size={13} />
              <span>{isAr ? "إرسال وحدة" : "Send unit"}</span>
            </button>

            {/* 7 Move stage */}
            <button
              type="button"
              onClick={() => openModal("MOVE_STAGE")}
              className="btn-lux-gold px-4 py-2.5 text-xs inline-flex items-center gap-2"
            >
              <span className="w-5 h-5 rounded-full bg-[#0B1428] text-[#D4AF37] text-[10px] font-bold flex items-center justify-center">
                7
              </span>
              <ArrowRightCircle size={13} />
              <span>{isAr ? "نقل للمرحلة التالية" : "Move stage"}</span>
            </button>

            {/* 8 Mark lost */}
            <button
              type="button"
              onClick={() => openModal("MARK_LOST")}
              className="px-4 py-2.5 rounded-xl bg-[#9A2F2F]/12 hover:bg-[#9A2F2F]/20 border border-[#9A2F2F]/30 text-xs font-bold text-[#9A2F2F] dark:text-[#F0DCA0] inline-flex items-center gap-2 transition-colors"
            >
              <span className="w-5 h-5 rounded-full bg-[#9A2F2F] text-white text-[10px] font-bold flex items-center justify-center">
                8
              </span>
              <XCircle size={13} />
              <span>{isAr ? "إغلاق (مفقود)" : "Mark lost"}</span>
            </button>
          </div>
        </div>

        {/* Chronological Buyer Activity Box (PDF Page 11) */}
        <div className="p-5 rounded-2xl bg-page/70 border border-line space-y-3">
          <h2 className="text-sm font-bold text-ink">
            {isAr ? "سجل النشاط والمحادثات" : "Activity"}
          </h2>

          <div className="space-y-2.5">
            {notes.map((n) => {
              const dt = new Date(n.createdAt);
              const dateStr = dt.toLocaleDateString("en-GB", { timeZone: "Africa/Cairo",
                weekday: "short",
                day: "numeric",
                month: "short",
              });
              const timeStr = dt.toLocaleTimeString("en-GB", { timeZone: "Africa/Cairo",
                hour: "2-digit",
                minute: "2-digit",
              });
              return (
                <div key={n.id} className="text-xs sm:text-sm leading-relaxed">
                  <span className="font-bold text-[#7E6418] dark:text-[#D4AF37]">
                    {dateStr} {timeStr}
                  </span>
                  <span className="text-muted"> · </span>
                  <span className="text-ink">{n.content}</span>
                </div>
              );
            })}

            {/* Initial arrival entry */}
            <div className="text-xs sm:text-sm leading-relaxed">
              <span className="font-bold text-[#7E6418] dark:text-[#D4AF37]">
                {new Date(lead.createdAt).toLocaleDateString("en-GB", { timeZone: "Africa/Cairo",
                  weekday: "short",
                  day: "numeric",
                  month: "short",
                })}{" "}
                {new Date(lead.createdAt).toLocaleTimeString("en-GB", { timeZone: "Africa/Cairo",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
              <span className="text-muted"> · </span>
              <span className="text-ink">
                {isAr
                  ? `وصل العميل من ${translateLeadSource(lead.source, true)} وتم تعيينه إلى ${assignedAgent}`
                  : `Lead arrived from ${translateLeadSource(lead.source, false)}, assigned to ${assignedAgent}`}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ============================================================
          INTERACTIVE ACTION MODALS FOR ALL 8 ACTIONS
         ============================================================ */}
      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1428]/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl bg-surface border border-line p-6 space-y-4 shadow-2xl">
            {error && (
              <div className="p-3 rounded-xl bg-[#9A2F2F]/12 border border-[#9A2F2F]/30 text-xs text-[#9A2F2F] dark:text-[#F0DCA0] font-semibold">
                {error}
              </div>
            )}

            {/* 1. CALL MODAL */}
            {modal === "CALL" && (
              <>
                <h3 className="font-serif-lux text-2xl font-bold text-ink">
                  {isAr ? `اتصال بـ ${lead.name}` : `Call ${lead.name}`}
                </h3>
                <div>
                  <label className="block text-xs font-semibold text-muted mb-1">
                    {isAr ? "مدة المكالمة (دقائق)" : "Duration (minutes)"}
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={callDuration}
                    onChange={(e) => setCallDuration(e.target.value)}
                    className="field-input !py-2"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-muted mb-1">
                    {isAr ? "ماذا قال العميل؟" : "Call summary"}
                  </label>
                  <textarea
                    rows={3}
                    value={textSummary}
                    onChange={(e) => setTextSummary(e.target.value)}
                    placeholder="e.g. Wants ready to move in by summer, budget EGP 6–8M"
                    className="field-input"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <button onClick={() => setModal(null)} className="px-4 py-2 rounded-xl bg-chip text-xs font-semibold">
                    {isAr ? "إلغاء" : "Cancel"}
                  </button>
                  <button
                    disabled={busy}
                    onClick={() => handleSaveInteraction("CALL")}
                    className="btn-lux-gold px-5 py-2 text-xs inline-flex items-center gap-1.5"
                  >
                    {busy && <Loader2 size={13} className="animate-spin" />}
                    <span>{isAr ? "اتصال وحفظ في السجل" : "Ring & log call"}</span>
                  </button>
                </div>
              </>
            )}

            {/* 2. WHATSAPP MODAL */}
            {modal === "WHATSAPP" && (
              <>
                <h3 className="font-serif-lux text-2xl font-bold text-ink">
                  {isAr ? "إرسال رسالة واتساب معتمدة" : "Send WhatsApp & save on record"}
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {whatsappTemplates.map((tpl) => (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() =>
                        setTextSummary(fillTemplate(isAr ? tpl.bodyAr : tpl.bodyEn))
                      }
                      className="px-2.5 py-1 rounded-full bg-[#F0DCA0] text-[#0B1428] text-[11px] font-bold"
                    >
                      {isAr ? tpl.titleAr : tpl.titleEn}
                    </button>
                  ))}
                </div>
                <textarea
                  rows={4}
                  value={textSummary}
                  onChange={(e) => setTextSummary(e.target.value)}
                  className="field-input"
                />
                <div className="flex justify-end gap-2">
                  <button onClick={() => setModal(null)} className="px-4 py-2 rounded-xl bg-chip text-xs font-semibold">
                    {isAr ? "إلغاء" : "Cancel"}
                  </button>
                  <button
                    disabled={busy}
                    onClick={() => handleSaveInteraction("WHATSAPP")}
                    className="btn-lux-gold px-5 py-2 text-xs"
                  >
                    {isAr ? "فتح واتساب وحفظ" : "Open WhatsApp & log"}
                  </button>
                </div>
              </>
            )}

            {/* 3. LOG NOTE MODAL */}
            {modal === "NOTE" && (
              <>
                <h3 className="font-serif-lux text-2xl font-bold text-ink">
                  {isAr ? "تسجيل ملاحظة العميل" : "Log note"}
                </h3>
                <textarea
                  rows={4}
                  value={textSummary}
                  onChange={(e) => setTextSummary(e.target.value)}
                  placeholder={isAr ? "اكتب تفاصيل طلبات المشتري..." : "Save what the buyer said..."}
                  className="field-input"
                />
                <div className="flex justify-end gap-2">
                  <button onClick={() => setModal(null)} className="px-4 py-2 rounded-xl bg-chip text-xs font-semibold">
                    {isAr ? "إلغاء" : "Cancel"}
                  </button>
                  <button
                    disabled={busy}
                    onClick={() => handleSaveInteraction("NOTE")}
                    className="btn-lux-gold px-5 py-2 text-xs"
                  >
                    {isAr ? "حفظ الملاحظة" : "Save note"}
                  </button>
                </div>
              </>
            )}

            {/* 4 & 5. FOLLOW-UP / BOOK VISIT MODAL */}
            {(modal === "FOLLOW_UP" || modal === "BOOK_VISIT") && (
              <>
                <h3 className="font-serif-lux text-2xl font-bold text-ink">
                  {modal === "BOOK_VISIT"
                    ? isAr
                      ? "حجز موعد معاينة ميدانية"
                      : "Book site visit"
                    : isAr
                    ? "تحديد موعد المتابعة القادم"
                    : "Schedule next follow-up"}
                </h3>
                <div>
                  <label className="block text-xs font-semibold text-muted mb-1">
                    {isAr ? "التاريخ والوقت" : "Date & time"}
                  </label>
                  <input
                    type="datetime-local"
                    value={scheduleIso}
                    onChange={(e) => setScheduleIso(e.target.value)}
                    className="field-input !py-2.5"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-muted mb-1">
                    {isAr ? "تفاصيل / مشروع المعاينة" : "Reminder note"}
                  </label>
                  <input
                    type="text"
                    value={textSummary}
                    onChange={(e) => setTextSummary(e.target.value)}
                    placeholder={
                      modal === "BOOK_VISIT"
                        ? `${lead.area || (isAr ? "غير محدد" : "Unspecified")} model unit tour`
                        : "Send 2 more matching units"
                    }
                    className="field-input !py-2.5"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <button onClick={() => setModal(null)} className="px-4 py-2 rounded-xl bg-chip text-xs font-semibold">
                    {isAr ? "إلغاء" : "Cancel"}
                  </button>
                  <button
                    disabled={busy}
                    onClick={() =>
                      handleSchedule(modal === "BOOK_VISIT" ? "SITE_VISIT" : "FOLLOW_UP")
                    }
                    className="btn-lux-gold px-5 py-2 text-xs"
                  >
                    {modal === "BOOK_VISIT"
                      ? isAr
                        ? "تثبيت المعاينة في الجدول"
                        : "Put visit on calendar"
                      : isAr
                      ? "حفظ المتابعة"
                      : "Set follow-up"}
                  </button>
                </div>
              </>
            )}

            {/* 6. SEND UNIT MODAL */}
            {modal === "SEND_UNIT" && (
              <>
                <h3 className="font-serif-lux text-2xl font-bold text-ink">
                  {isAr ? "مشاركة وحدة مطابقة عبر واتساب" : "Send matching unit"}
                </h3>
                <p className="text-xs text-muted">
                  {isAr
                    ? "يتم إرسال الصور والسعر وخطة السداد وتسجيلها تلقائياً في ملف العميل."
                    : "Shares unit specs, price & payment plan on WhatsApp and logs it on this buyer record."}
                </p>
                <div className="max-h-60 overflow-y-auto space-y-2">
                  {matchingUnitsFirst.map((u) => (
                    <label
                      key={u.id}
                      className={`block p-3 rounded-xl border cursor-pointer transition-all ${
                        selectedUnitId === u.id
                          ? "border-[#D4AF37] bg-[#F0DCA0]/25"
                          : "border-line bg-page/40"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-xs text-ink">
                          <input
                            type="radio"
                            name="unitPick"
                            checked={selectedUnitId === u.id}
                            onChange={() => setSelectedUnitId(u.id)}
                            className="mr-2 accent-[#D4AF37]"
                          />
                          {u.displayTitle} · {u.areaName}
                        </span>
                        <span className="text-xs font-bold text-[#A0801F] dark:text-[#D4AF37]">
                          {formatEgpShort(u.priceNum)}
                        </span>
                      </div>
                      <div className="text-[11px] text-muted mt-1">
                        {u.areaSqm} m² · {u.bedrooms} bedrooms · {u.paymentPlanSummary}
                      </div>
                    </label>
                  ))}
                </div>
                <div className="flex justify-end gap-2">
                  <button onClick={() => setModal(null)} className="px-4 py-2 rounded-xl bg-chip text-xs font-semibold">
                    {isAr ? "إلغاء" : "Cancel"}
                  </button>
                  <button
                    disabled={busy || !selectedUnitId}
                    onClick={handleSendUnit}
                    className="btn-lux-gold px-5 py-2 text-xs"
                  >
                    {isAr ? "إرسال عبر واتساب" : "Send on WhatsApp"}
                  </button>
                </div>
              </>
            )}

            {/* 7. MOVE STAGE MODAL (Asks ONLY what that stage needs — PDF Page 3 & 11) */}
            {modal === "MOVE_STAGE" && (
              <>
                <h3 className="font-serif-lux text-2xl font-bold text-ink">
                  {isAr ? "نقل العميل للمرحلة التالية" : "Move stage"}
                </h3>
                <div>
                  <label className="block text-xs font-semibold text-muted mb-1">
                    {isAr ? "المرحلة المستهدفة" : "Target sales stage"}
                  </label>
                  <SkySelect
                    value={targetStage}
                    onChange={(e) => setTargetStage(e.target.value as SkyLuxStage)}
                    className="field-input !py-2.5"
                  >
                    {SKYLUX_STAGE_DEFINITIONS.filter((s) => s.code !== "LOST").map((st) => (
                      <option key={st.code} value={st.code}>
                        {st.numberLabel}. {isAr ? st.labelAr : st.labelEn}
                      </option>
                    ))}
                  </SkySelect>
                  <p className="text-[11px] text-[#A0801F] dark:text-[#D4AF37] mt-1 font-medium">
                    {isAr
                      ? `المطلوب: ${getSkyLuxStageDef(targetStage).neededToMoveOnAr}`
                      : `Stage requirement: ${getSkyLuxStageDef(targetStage).neededToMoveOnEn}`}
                  </p>{canAssign&&<input className="field-input" value={overrideReason} onChange={e=>setOverrideReason(e.target.value)} placeholder={isAr?"سبب تجاوز المرحلة للمدير":"Manager reason for skipping stages"}/>}
                </div>

                {(targetStage === "CONTACTED" || targetStage === "QUALIFIED") && (
                  <div className="space-y-3">
                    <input
                      type="text"
                      value={gateArea}
                      onChange={(e) => setGateArea(e.target.value)}
                      placeholder="Area (e.g. Madinaty)"
                      className="field-input !py-2"
                    />
                    <input
                      type="text"
                      value={gateUnitType}
                      onChange={(e) => setGateUnitType(e.target.value)}
                      placeholder="Unit type (e.g. Apartment, 3 bedrooms)"
                      className="field-input !py-2"
                    />
                    <input
                      type="text"
                      value={gateBudget}
                      onChange={(e) => setGateBudget(e.target.value)}
                      placeholder="Budget (e.g. EGP 6–8M)"
                      className="field-input !py-2"
                    />
                  </div>
                )}

                {targetStage === "SITE_VISIT_BOOKED" && (
                  <div className="space-y-3">
                    <label className="block text-xs font-semibold text-muted">
                      {isAr ? "موعد المعاينة" : "Site visit date & time"}
                    </label>
                    <input
                      type="datetime-local"
                      value={scheduleIso}
                      onChange={(e) => setScheduleIso(e.target.value)}
                      className="field-input !py-2"
                    />
                    <input
                      type="text"
                      value={gateVisitFeedback}
                      onChange={(e) => setGateVisitFeedback(e.target.value)}
                      placeholder="Visit notes / feedback (optional)"
                      className="field-input !py-2"
                    />
                  </div>
                )}

                {(targetStage === "OFFER_EOI" || targetStage === "RESERVED") && (
                  <div className="space-y-3">
                    <label className="block text-xs font-semibold text-muted">
                      {isAr ? "الوحدة المختارة" : "Selected unit"}
                    </label>
                    <SkySelect
                      value={selectedUnitId}
                      onChange={(e) => {
                        const id = Number(e.target.value);
                        setSelectedUnitId(id);
                        setGateFinalPrice(String(availableUnits.find(u => u.id === id)?.priceNum ?? ""));
                      }}
                      className="field-input !py-2"
                    >
                      <option value={0}>{isAr ? "اختر الوحدة" : "Select unit"}</option>
                      {matchingUnitsFirst.map((u) => (
                        <option key={u.id} value={u.id}>
                          {u.displayTitle} ({u.areaName}) — {formatEgpShort(u.priceNum)}
                        </option>
                      ))}
                    </SkySelect>
                    <div>
                      <label className="block text-xs font-semibold text-muted mb-1">
                        {targetStage === "OFFER_EOI"
                          ? "EOI amount paid (EGP)"
                          : "Reservation amount paid (EGP)"}
                      </label>
                      <input
                        type="number"
                        value={
                          targetStage === "OFFER_EOI" ? gateEoiAmount : gateReservationAmount
                        }
                        onChange={(e) =>
                          targetStage === "OFFER_EOI"
                            ? setGateEoiAmount(e.target.value)
                            : setGateReservationAmount(e.target.value)
                        }
                        className="field-input !py-2"
                      />
                    </div>
                  </div>
                )}

                {targetStage === "CONTRACT_SIGNED" && (
                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs font-semibold text-muted mb-1">
                        Contract date
                      </label>
                      <input
                        type="date"
                        value={gateContractDate}
                        onChange={(e) => setGateContractDate(e.target.value)}
                        className="field-input !py-2"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-muted mb-1">
                        Final contract price (EGP)
                      </label>
                      <input
                        type="number"
                        value={gateFinalPrice}
                        onChange={(e) => setGateFinalPrice(e.target.value)}
                        className="field-input !py-2"
                      />
                    </div>
                  </div>
                )}

                {targetStage === "COMMISSION_COLLECTED" && (
                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs font-semibold text-muted mb-1">
                        Commission collected (EGP)
                      </label>
                      <input
                        type="number"
                        value={gateCommission}
                        onChange={(e) => setGateCommission(e.target.value)}
                        className="field-input !py-2"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-muted mb-1">
                        Agent share (%)
                      </label>
                      <input
                        type="number"
                        value={gateAgentShare}
                        onChange={(e) => setGateAgentShare(e.target.value)}
                        className="field-input !py-2"
                      />
                    </div>
                  </div>
                )}

                <div className="flex justify-end gap-2 pt-2">
                  <button onClick={() => setModal(null)} className="px-4 py-2 rounded-xl bg-chip text-xs font-semibold">
                    {isAr ? "إلغاء" : "Cancel"}
                  </button>
                  <button
                    disabled={busy}
                    onClick={() => handleMoveStage(false)}
                    className="btn-lux-gold px-5 py-2 text-xs"
                  >
                    {isAr ? "تأكيد النقل" : "Confirm stage move"}
                  </button>
                </div>
              </>
            )}

            {/* 8. MARK LOST MODAL (Lost reason REQUIRED — PDF Page 2, 3, 11) */}
            {modal === "MARK_LOST" && (
              <>
                <h3 className="font-serif-lux text-2xl font-bold text-[#9A2F2F] dark:text-[#F0DCA0]">
                  {isAr ? "إغلاق العميل (سبب الإغلاق إلزامي)" : "Mark lead as Lost"}
                </h3>
                <p className="text-xs text-muted">
                  {isAr
                    ? "القاعدة: لا يمكن إغلاق أي عميل كمفقود إلا بتحديد السبب."
                    : "SkyLux rule: a lead can only be closed as lost with a required reason."}
                </p>
                <div className="space-y-2">
                  {lostReasons.map((r) => {
                    const label = isAr ? r.labelAr : r.labelEn;
                    return (
                      <label
                        key={r.id}
                        className={`flex items-center gap-2.5 p-2.5 rounded-xl border cursor-pointer text-xs font-semibold ${
                          lostReason === label
                            ? "border-[#9A2F2F] bg-[#9A2F2F]/10 text-ink"
                            : "border-line text-muted"
                        }`}
                      >
                        <input
                          type="radio"
                          name="lostReasonPick"
                          checked={lostReason === label}
                          onChange={() => setLostReason(label)}
                          className="accent-[#9A2F2F]"
                        />
                        <span>{label}</span>
                      </label>
                    );
                  })}
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button onClick={() => setModal(null)} className="px-4 py-2 rounded-xl bg-chip text-xs font-semibold">
                    {isAr ? "إلغاء" : "Cancel"}
                  </button>
                  <button
                    disabled={busy || !lostReason}
                    onClick={() => handleMoveStage(true)}
                    className="px-5 py-2 rounded-xl bg-[#9A2F2F] text-white text-xs font-bold disabled:opacity-40"
                  >
                    {isAr ? "تأكيد الإغلاق" : "Close as Lost"}
                  </button>
                </div>
              </>
            )}

            {/* REASSIGN MODAL */}
            {modal === "REASSIGN" && (
              <>
                <h3 className="font-serif-lux text-2xl font-bold text-ink">
                  {isAr ? "تغيير المستشار المسؤول" : "Reassign buyer"}
                </h3>
                <SkySelect
                  value={reassignAgentId}
                  onChange={(e) => setReassignAgentId(e.target.value)}
                  className="field-input !py-2.5"
                >
                  {admins
                    .filter((a) => a.role !== "DEV_ADMIN")
                    .map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.name}
                      </option>
                    ))}
                </SkySelect>
                <div className="flex justify-end gap-2">
                  <button onClick={() => setModal(null)} className="px-4 py-2 rounded-xl bg-chip text-xs font-semibold">
                    {isAr ? "إلغاء" : "Cancel"}
                  </button>
                  <button onClick={handleReassign} className="btn-lux-gold px-5 py-2 text-xs">
                    {isAr ? "حفظ" : "Save owner"}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
