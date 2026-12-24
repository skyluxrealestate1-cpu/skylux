"use client";

import SkySelect from "@/components/admin/SkySelect";
import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, AlertCircle, GripVertical, Loader2 } from "lucide-react";
import type { SkyLuxStage } from "@/types";
import type { SkyLuxLostReason } from "@/db/schema";
import type { SkyLuxStageDefinition } from "@/lib/skylux-stages";
import { formatEgpShort } from "@/lib/skylux-stages";
import { useLanguage } from "@/components/LanguageContext";
import {
  moveLeadStageAction,
  createSkyLuxDealAction,
} from "@/app/admin/skylux-actions";

interface PipelineLeadItem {
  id: number;
  requestId: string;
  name: string;
  phone: string;
  area: string;
  unitType: string;
  budgetLabel: string;
  eoiAmount: number;
  stage: SkyLuxStage;
  nextStep: string;
  assignedTo: string;
  agentName: string;
  daysInStage: number;
  isOverdue: boolean;
  lostReason: string;
}

interface PipelineBoardClientProps {
  data: {
    leads: PipelineLeadItem[];
    stages: SkyLuxStageDefinition[];
    agents: Array<{ id: string; name: string }>;
    availableUnits: Array<{
      id: number;
      title: string;
      unitCode: string;
      areaName: string;
      price: number;
    }>;
    lostReasons: SkyLuxLostReason[];
  };
  isManager: boolean;
}

export default function PipelineBoardClient({
  data,
  isManager,
}: PipelineBoardClientProps) {
  const { language } = useLanguage();
  const isAr = language === "ar";
  const router = useRouter();

  const [agentFilter, setAgentFilter] = useState("ALL");
  const [areaFilter, setAreaFilter] = useState("ALL");
  const [draggingLeadId, setDraggingLeadId] = useState<number | null>(null);
  const [hoverStage, setHoverStage] = useState<SkyLuxStage | null>(null);

  // Lost reason prompt when dragging onto LOST
  const [pendingLostLead, setPendingLostLead] = useState<PipelineLeadItem | null>(null);
  const [lostReason, setLostReason] = useState("");

  // + Deal modal (PDF Page 12 Button 3)
  const [dealModalOpen, setDealModalOpen] = useState(false);
  const [dealLeadId, setDealLeadId] = useState<number>(0);
  const [dealUnitId, setDealUnitId] = useState<number>(0);
  const [dealStage, setDealStage] = useState<"OFFER_EOI" | "RESERVED">("OFFER_EOI");
  const [dealEoi, setDealEoi] = useState("");
  const [failure,setFailure]=useState("");
  const [busy, setBusy] = useState(false);

  const filteredLeads = data.leads.filter((l) => {
    if (agentFilter !== "ALL" && l.assignedTo !== agentFilter) return false;
    if (
      areaFilter !== "ALL" &&
      l.area.toLowerCase() !== areaFilter.toLowerCase()
    )
      return false;
    return true;
  });

  const handleDropOnStage = async (targetStage: SkyLuxStage) => {
    setHoverStage(null);
    if (!draggingLeadId) return;
    const lead = data.leads.find((l) => l.id === draggingLeadId);
    setDraggingLeadId(null);
    if (!lead || lead.stage === targetStage) return;

    if (targetStage === "LOST") {
      setPendingLostLead(lead);
      return;
    }

    setBusy(true);
    const result=await moveLeadStageAction({
      leadId: lead.id,
      targetStage,
      lang:isAr?"ar":"en",
    });
    setBusy(false);
    if(!result.success){setFailure(result.error||"Update failed");return;}
    setFailure("");
    router.refresh();
  };

  const confirmLostDrop = async () => {
    if (!pendingLostLead || !lostReason) return;
    setBusy(true);
    const result=await moveLeadStageAction({
      leadId: pendingLostLead.id,
      targetStage: "LOST",
      lostReason,
    });
    setBusy(false);
    if(!result.success){setFailure(result.error||"Update failed");return;}
    setFailure("");
    setPendingLostLead(null);
    router.refresh();
  };

  const handleCreateDeal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dealLeadId || !dealUnitId||!(Number(dealEoi)>0)){setFailure(isAr?"حدد العميل والوحدة والمبلغ":"Select a buyer, unit and payment amount");return;}
    setBusy(true);
    const result=await createSkyLuxDealAction({
      leadId: dealLeadId,
      unitId: dealUnitId,
      dealStage,
      eoiAmount: dealStage==="OFFER_EOI"?Number(dealEoi):undefined,
      reservationAmount: dealStage === "RESERVED" ? Number(dealEoi) : undefined,
    });
    setBusy(false);
    if(!result.success){setFailure(result.error||"Update failed");return;}
    setFailure("");
    setDealModalOpen(false);
    router.refresh();
  };

  return (
    <div className="space-y-5">
      {failure&&<button type="button" role="alert" className="fixed top-6 right-6 z-[200] bg-rose-100 text-rose-900 p-4 rounded-xl" onClick={()=>setFailure("")}>{failure} ×</button>}
      {/* Header & Filters: 1 Agent: All ▾ | 2 Area: All ▾ | 3 + Deal (PDF Page 12) */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#A0801F] dark:text-[#D4AF37]">
            {isAr ? "الشاشة 4 · مسار المبيعات" : "SCREEN 4 · PIPELINE"}
          </div>
          <h1 className="font-serif-lux text-3xl sm:text-4xl font-bold text-ink mt-0.5">
            {isAr ? "كل صفقة وعميل في لوحة واحدة (9 مراحل)" : "Every deal on one board"}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {busy && <Loader2 size={16} className="animate-spin text-[#D4AF37]" />}

          {/* 1 Agent: All ▾ */}
          {isManager && (
            <SkySelect
              value={agentFilter}
              onChange={(e) => setAgentFilter(e.target.value)}
              className="px-3.5 py-2 rounded-xl bg-surface border border-line text-xs font-bold text-ink shadow-sm"
            >
              <option value="ALL">{isAr ? "المستشار: الكل" : "Agent: All"}</option>
              {data.agents.map((ag) => (
                <option key={ag.id} value={ag.id}>
                  {isAr ? `المستشار: ${ag.name}` : `Agent: ${ag.name}`}
                </option>
              ))}
            </SkySelect>
          )}

          {/* 2 Area: All ▾ */}
          <SkySelect
            value={areaFilter}
            onChange={(e) => setAreaFilter(e.target.value)}
            className="px-3.5 py-2 rounded-xl bg-surface border border-line text-xs font-bold text-ink shadow-sm"
          >
            <option value="ALL">{isAr ? "المنطقة: الكل" : "Area: All"}</option>
            <option value="Madinaty">Madinaty</option>
            <option value="Future City">Future City</option>
            <option value="Wesal">Wesal</option>
            <option value="New Cairo">New Cairo</option>
          </SkySelect>

          {/* 3 + Deal */}
          <button
            type="button"
            onClick={() => {setDealEoi("");setDealUnitId(0);setDealLeadId(0);setDealModalOpen(true)}}
            className="btn-lux-gold px-4 py-2 text-xs inline-flex items-center gap-1.5"
          >
            <Plus size={14} />
            <span>{isAr ? "+ صفقة جديدة" : "+ Deal"}</span>
          </button>
        </div>
      </div>

      {/* Helper Legend */}
      <div className="flex flex-wrap items-center gap-4 text-xs text-muted">
        <span>
          {isAr
            ? "اسحب أي بطاقة لنقلها للمرحلة التالية."
            : "Drag any buyer card across the nine sales stages to move it."}
        </span>
        <span className="inline-flex items-center gap-1.5 text-[#9A2F2F] dark:text-[#F0DCA0] font-semibold">
          <span className="w-2.5 h-2.5 rounded-full bg-[#9A2F2F]" />
          <span>{isAr ? "البطاقات الحمراء تأخرت في المتابعة" : "Red cards have waited too long"}</span>
        </span>
      </div>

      {/* Horizontal 9-Stage Kanban Board */}
      <div className="flex gap-3.5 overflow-x-auto pb-4 pt-1">
        {data.stages.map((stage) => {
          const cards = filteredLeads.filter((l) => l.stage === stage.code);
          const isDragTarget = hoverStage === stage.code;

          return (
            <div
              key={stage.code}
              onDragOver={(e) => {
                e.preventDefault();
                if (hoverStage !== stage.code) setHoverStage(stage.code);
              }}
              onDragLeave={() => setHoverStage(null)}
              onDrop={() => handleDropOnStage(stage.code)}
              className={`w-64 shrink-0 rounded-2xl p-3.5 border transition-all flex flex-col gap-3 min-h-[420px] ${
                isDragTarget
                  ? "border-[#D4AF37] bg-[#F0DCA0]/25"
                  : stage.code === "COMMISSION_COLLECTED"
                  ? "border-[#2F6B3A]/30 bg-[#2F6B3A]/5"
                  : stage.code === "LOST"
                  ? "border-[#9A2F2F]/25 bg-[#9A2F2F]/5"
                  : "border-line bg-page/60"
              }`}
            >
              {/* Column Header + 6 Stage totals */}
              <div className="flex items-center justify-between px-1">
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] font-bold text-[#A0801F] dark:text-[#D4AF37]">
                    {stage.numberLabel}
                  </span>
                  <h3 className="text-xs font-bold text-ink">
                    {isAr ? stage.labelAr : stage.labelEn}
                  </h3>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-surface border border-line text-xs font-bold text-muted">
                  {cards.length}
                </span>
              </div>

              {/* Cards */}
              <div className="flex flex-col gap-2.5 flex-1">
                {cards.map((card) => (
                  <div
                    key={card.id}
                    draggable
                    onDragStart={() => setDraggingLeadId(card.id)}
                    className={`group p-3.5 rounded-xl bg-surface border shadow-sm cursor-grab active:cursor-grabbing transition-all hover:shadow-md ${
                      card.isOverdue
                        ? "border-l-4 border-l-[#9A2F2F] border-[#9A2F2F]/40"
                        : "border-line hover:border-[#D4AF37]"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={`/admin/leads/${card.id}`}
                        className="font-bold text-sm text-ink hover:text-[#A0801F] dark:hover:text-[#D4AF37] hover:underline"
                      >
                        {card.name}
                      </Link>
                      <GripVertical size={14} className="text-soft opacity-60 shrink-0 mt-0.5" />
                    </div>

                    <div className="text-xs text-muted mt-1">
                      {card.area}
                      {card.eoiAmount > 0
                        ? ` · EOI ${formatEgpShort(card.eoiAmount)}`
                        : card.budgetLabel
                        ? ` · ${card.budgetLabel.replace("EGP ", "")}`
                        : ""}
                    </div>

                    {/* Overdue Red Alert or Next Step */}
                    {card.isOverdue ? (
                      <div className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-[#9A2F2F] dark:text-[#F0DCA0]">
                        <AlertCircle size={11} />
                        <span>
                          {card.daysInStage >= 2
                            ? isAr
                              ? `${card.daysInStage} أيام في هذه المرحلة`
                              : `${card.daysInStage} days here`
                            : isAr
                            ? "متابعة متأخرة"
                            : "Follow-up overdue"}
                        </span>
                      </div>
                    ) : card.nextStep ? (
                      <div className="mt-2 text-[11px] font-medium text-soft truncate">
                        {card.nextStep}
                      </div>
                    ) : null}

                    <div className="mt-2.5 pt-2 border-t border-line flex items-center justify-between text-[10px] text-soft">
                      <span>{card.agentName}</span>
                      <Link
                        href={`/admin/leads/${card.id}`}
                        className="font-bold text-[#A0801F] dark:text-[#D4AF37] hover:underline"
                      >
                        {isAr ? "فتح ←" : "Open →"}
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Lost Reason Modal when dropping onto Lost */}
      {pendingLostLead && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1428]/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl bg-surface border border-line p-6 space-y-4 shadow-2xl">
            <h3 className="font-serif-lux text-2xl font-bold text-[#9A2F2F] dark:text-[#F0DCA0]">
              {isAr ? `سبب إغلاق ${pendingLostLead.name}` : `Lost reason for ${pendingLostLead.name}`}
            </h3>
            <p className="text-xs text-muted">
              {isAr
                ? "لا يمكن نقل البطاقة إلى مفقود بدون تحديد السبب."
                : "A lead can only be closed as lost with a required reason."}
            </p>
            <SkySelect
              value={lostReason}
              onChange={(e) => setLostReason(e.target.value)}
              className="field-input !py-2.5"
            >
              {data.lostReasons.map((r) => {
                const lbl = isAr ? r.labelAr : r.labelEn;
                return (
                  <option key={r.id} value={lbl}>
                    {lbl}
                  </option>
                );
              })}
            </SkySelect>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setPendingLostLead(null)}
                className="px-4 py-2 rounded-xl bg-chip text-xs font-semibold"
              >
                {isAr ? "إلغاء" : "Cancel"}
              </button>
              <button
                onClick={confirmLostDrop}
                className="px-5 py-2 rounded-xl bg-[#9A2F2F] text-white text-xs font-bold"
              >
                {isAr ? "تأكيد الإغلاق" : "Mark Lost"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* + Deal Modal */}
      {dealModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1428]/70 backdrop-blur-sm p-4">
          <form
            onSubmit={handleCreateDeal}
            className="w-full max-w-md rounded-2xl bg-surface border border-line p-6 space-y-4 shadow-2xl"
          >
            <h3 className="font-serif-lux text-2xl font-bold text-ink">
              {isAr ? "+ إنشاء صفقة لعميل حالي" : "+ Deal for an existing lead"}
            </h3>

            <div>
              <label className="block text-xs font-semibold text-muted mb-1">
                {isAr ? "المشتري" : "Buyer lead"}
              </label>
              <SkySelect
                value={dealLeadId}
                onChange={(e) => setDealLeadId(Number(e.target.value))}
                className="field-input !py-2.5"
              >
                <option value={0}>{isAr?"اختيار":"Select"}</option>{data.leads.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.name} ({l.area})
                  </option>
                ))}
              </SkySelect>
            </div>

            <div>
              <label className="block text-xs font-semibold text-muted mb-1">
                {isAr ? "الوحدة المتاحة" : "Available unit"}
              </label>
              <SkySelect
                value={dealUnitId}
                onChange={(e) => setDealUnitId(Number(e.target.value))}
                className="field-input !py-2.5"
              >
                <option value={0}>{isAr?"اختيار":"Select"}</option>{data.availableUnits.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.title} · {u.areaName} ({formatEgpShort(u.price)})
                  </option>
                ))}
              </SkySelect>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-muted mb-1">
                  {isAr ? "مرحلة الصفقة" : "Initial stage"}
                </label>
                <SkySelect
                  value={dealStage}
                  onChange={(e) => {setDealEoi("");setDealStage(e.target.value as "OFFER_EOI" | "RESERVED")}}
                  className="field-input !py-2.5"
                >
                  <option value="OFFER_EOI">5. Offer / EOI</option>
                  <option value="RESERVED">6. Reserved</option>
                </SkySelect>
              </div>
              <div>
                <label className="block text-xs font-semibold text-muted mb-1">
                  {dealStage==="RESERVED"?"Reservation / الحجز (EGP)":"EOI / جدية الشراء (EGP)"}
                </label>
                <input
                  type="number"
                  value={dealEoi}
                  onChange={(e) => setDealEoi(e.target.value)}
                  className="field-input !py-2.5"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDealModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-chip text-xs font-semibold"
              >
                {isAr ? "إلغاء" : "Cancel"}
              </button>
              <button type="submit" disabled={busy} className="btn-lux-gold px-5 py-2 text-xs">
                {isAr ? "إنشاء الصفقة" : "Create deal"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
