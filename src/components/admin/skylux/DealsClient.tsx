"use client";

import ReportExport from "@/components/admin/ReportExport";
import SkySelect from "@/components/admin/SkySelect";
import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Upload,
  DollarSign,
  PieChart,
  ArrowRightCircle,
  XCircle,
  Plus,
  FileText,
  Landmark,
  Loader2,
} from "lucide-react";
import { useLanguage } from "@/components/LanguageContext";
import { formatEgpShort } from "@/lib/skylux-stages";
import {
  createSkyLuxDealAction,
  attachDealDocumentAction,
  recordSkyLuxDealPaymentAction,
  updateDealCommissionSplitAction,
  advanceSkyLuxDealStageAction,
  cancelSkyLuxDealAction,
} from "@/app/admin/skylux-actions";

interface DealItem {
  id: number;
  contractNo: string;
  leadId: number | null;
  clientName: string;
  clientPhone: string;
  projectName: string;
  areaName: string | null;
  unitId: number | null;
  unitCode: string;
  propertyType: string;
  unitPriceNum: number;
  eoiAmountNum: number;
  reservationAmountNum: number;
  paidTotal: number;
  commRate: number;
  totalCommission: number;
  agentSharePct: number;
  agentCommission: number;
  skyluxNetCommission: number;
  agentUserId:string|null;
  agentName: string | null;
  dealStage: string;
  status: string;
  documents: Array<{
    id: string;
    name: string;
    docType: string;
    url: string;
    uploadedAt: string;
  }>;
  cancelReason: string | null;
}

interface DealsClientProps {
  viewerId:string;role:string;canUpload:boolean;
  external:boolean;
  data: {
    deals: DealItem[];
    leads: Array<{ id: number; name: string; phone: string; area: string }>;
    availableUnits: Array<{
      id: number;
      unitCode: string;
      title: string;
      areaName: string;
      price: number;
    }>;
    defaultAgentSharePercent: number;
  };
  isManager: boolean;
}

const DEAL_STEPS = [
  { code: "OFFER_EOI", labelEn: "Offer / EOI", labelAr: "عرض / EOI" },
  { code: "RESERVED", labelEn: "Reserved", labelAr: "محجوزة" },
  { code: "CONTRACT_SIGNED", labelEn: "Contract", labelAr: "العقد" },
  { code: "COMMISSION_COLLECTED", labelEn: "Commission", labelAr: "العمولة" },
] as const;

export default function DealsClient({ data, isManager,external,canUpload,viewerId,role }: DealsClientProps) {
  const { language } = useLanguage();
  const isAr = language === "ar";
  const router = useRouter();

  const activeDeals = data.deals.filter((d) => d.dealStage !== "CANCELLED");
  const [selectedDealId, setSelectedDealId] = useState<number>(
    activeDeals[0]?.id || data.deals[0]?.id || 0
  );

  const deal =
    data.deals.find((d) => d.id === selectedDealId) ||
    activeDeals[0] ||
    data.deals[0] ||
    null;

  const [modal, setModal] = useState<
    null | "NEW_DEAL" | "UPLOAD_DOC" | "PAYMENT" | "COMMISSION" | "CANCEL"
  >(null);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState("");

  // New Deal form
  const [newLeadId, setNewLeadId] = useState<number>(0);
  const [newUnitId, setNewUnitId] = useState<number>(0);
  const [newEoi, setNewEoi] = useState("");

  // Upload Doc form
  const [docError,setDocError]=useState("");
  const [docName, setDocName] = useState("Reservation Receipt");
  const [docType, setDocType] = useState<
    "EOI_FORM" | "RESERVATION_RECEIPT" | "SIGNED_CONTRACT" | "COMMISSION_INVOICE"
  >("RESERVATION_RECEIPT");
  const [docUrl, setDocUrl] = useState("");

  // Record Payment form
  const [payKind, setPayKind] = useState<
    "EOI" | "RESERVATION" | "CONTRACT_DOWNPAYMENT" | "INSTALLMENT"
  >("RESERVATION");
  const [payAmount, setPayAmount] = useState("");
  const [payMethod, setPayMethod] = useState("BANK_TRANSFER");
  const [payDate, setPayDate] = useState(new Date().toISOString().slice(0, 10));

  // Commission Split form
  const [commRate, setCommRate] = useState(String(deal?.commRate ?? ""));
  const [agentPct, setAgentPct] = useState(String(deal?.agentSharePct || 40));

  // Cancel reason
  const [cancelReason, setCancelReason] = useState("");

  const currentStepIdx = deal
    ? Math.max(
        0,
        DEAL_STEPS.findIndex((s) => s.code === deal.dealStage)
      )
    : 0;
  const nextStepObj =
    deal && deal.dealStage !== "CANCELLED" && currentStepIdx < DEAL_STEPS.length - 1
      ? DEAL_STEPS[currentStepIdx + 1]
      : null;

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setDocError("");setDocUrl("");setDocName("");
    if (!file || !deal) return;
    if(file.size>4194304||!file.size){setDocError(isAr?"اختر ملفًا غير فارغ حتى ٤ ميجابايت":"Choose a non-empty file up to 4 MB");return;}
    setBusy(true);
    try {
      setDocUrl("");
      const fd = new FormData();
      fd.append("file", file);fd.append("id",String(deal?.id));
      const r = await fetch("/api/deal-documents", { method: "POST", body: fd });
      const j = await r.json().catch(()=>({error:r.status===403?"Access denied":"Upload failed"}));
      if (!r.ok || !j.success || !j.url) throw new Error(j.error || "Upload failed");
      {
        setDocUrl(j.url);
        setDocName(file.name);
      }
    } catch (err) { setDocError(err instanceof Error ? err.message : "Upload failed"); }
    setBusy(false);
  };

  const handleSaveDoc = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!deal) return;
    setBusy(true);
    if (!docUrl) { setBusy(false); setToast("Upload a document first"); return; }
    setDocError("");
    const res = await attachDealDocumentAction({
      dealId: deal.id,
      name: docName || "Deal Document",
      docType,
      url: docUrl,
    }).catch(()=>({success:false,error:"Unable to save. Retry."}));
    setBusy(false);
    if (!res.success) {setDocError(res.error||"Unable to save");return;}
    if (res.success) {
      setModal(null);
      setDocUrl(""); setDocName(""); setToast(isAr?"تم إرفاق المستند بالصفقة":"Document attached to deal.");
      router.refresh();
    }
  };

  const handleSavePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!deal) return;
    setBusy(true);
    const res = await recordSkyLuxDealPaymentAction({
      dealId: deal.id,
      paymentKind: payKind,
      amount: Number(payAmount || 0),
      paymentMethod: payMethod,
      paidDate: payDate,
    });
    setBusy(false);
    if (!res.success) {setToast(res.error||"Unable to save");return;}
    if (res.success) {
      setModal(null);
      setToast("Buyer payment recorded on deal & ledger.");
      router.refresh();
    }
  };

  const handleSaveCommission = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!deal) return;
    setBusy(true);
    const res = await updateDealCommissionSplitAction({
      dealId: deal.id,
      commissionRate: Number(commRate),
      agentSharePercent: Number(agentPct),
    });
    setBusy(false);
    if (!res.success) {setToast(res.error||"Unable to save");return;}
    if (res.success) {
      setModal(null);
      setToast("Commission split updated.");
      router.refresh();
    }
  };

  const handleAdvanceStage = async () => {
    if (!deal || !nextStepObj) return;
    setBusy(true);
    const res = await advanceSkyLuxDealStageAction({
      dealId: deal.id,
      nextStage: nextStepObj.code,
    });
    setBusy(false);
    if (!res.success) {setToast(res.error||"Unable to save");return;}
    if (res.success) {
      setToast(`Deal moved to ${nextStepObj.labelEn}.`);
      router.refresh();
    }
  };

  const handleCancelDeal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!deal || !cancelReason.trim()) return;
    setBusy(true);
    const res = await cancelSkyLuxDealAction({
      dealId: deal.id,
      reason: cancelReason,
    });
    setBusy(false);
    if (!res.success) {setToast(res.error||"Unable to save");return;}
    if (res.success) {
      setModal(null);
      setCancelReason("");
      setToast(`Deal cancelled — unit ${deal.unitCode} freed back to Available.`);
      router.refresh();
    } else {
      setToast(res.error || "Failed to cancel");
    }
  };

  const handleNewDeal = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    if(!newLeadId||!newUnitId||!(Number(newEoi)>0)){setBusy(false);setToast(isAr?"حدد العميل والوحدة والمبلغ":"Select a buyer, unit and payment amount");return;}
    const res = await createSkyLuxDealAction({
      leadId: newLeadId,
      unitId: newUnitId,
      dealStage: "OFFER_EOI",
      eoiAmount: Number(newEoi),
    });
    setBusy(false);
    if (!res.success) {setToast(res.error||"Unable to save");return;}
    if (res.success) {
      setModal(null);
      setToast("New deal opened.");
      router.refresh();
    }
  };

  return (
    <div className="space-y-6">
      <ReportExport title="Deals / الصفقات" headers={["Contract / العقد","Buyer / العميل","Unit / الوحدة","EGP","Stage / المرحلة"]} rows={data.deals.map(d=>[d.contractNo,d.clientName,d.unitCode,d.unitPriceNum,d.dealStage])}/>
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#A0801F] dark:text-[#D4AF37]">
            {isAr ? "الصفقات والعمولات" : "DEALS"}
          </div>
          <h1 className="font-serif-lux text-3xl sm:text-4xl font-bold text-ink mt-0.5">
            {isAr ? "من الحجز حتى تحصيل العمولة" : "From reservation to commission"}
          </h1>
        </div>

        <div className="flex items-center gap-2.5">
          {["ADMIN","FINANCE"].includes(role)&&(<Link
            href="/admin/finance-installments"
            className="px-4 py-2.5 rounded-xl bg-surface hover:bg-chip border border-line text-xs font-bold text-ink inline-flex items-center gap-1.5 shadow-sm"
          >
            <Landmark size={14} className="text-[#D4AF37]" />
            <span>{isAr ? "دفتر الشيكات والأقساط (PDC)" : "PDC & Finance Ledger"}</span>
          </Link>)}
          {canUpload&&(<button
            type="button"
            onClick={() => setModal("NEW_DEAL")}
            className="btn-lux-gold px-4 py-2.5 text-xs inline-flex items-center gap-1.5"
          >
            <Plus size={14} />
            <span>{isAr ? "+ صفقة جديدة" : "+ Deal"}</span>
          </button>)}
        </div>
      </div>

      {toast && (
        <div className="p-3 rounded-xl bg-surface border border-[#D4AF37]/40 text-xs font-semibold text-ink flex items-center justify-between">
          <span>{toast}</span>
          <button onClick={() => setToast("")}>✕</button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left List of Deals */}
        <div className="lg:col-span-4 space-y-2.5">
          {data.deals.map((d) => {
            const isActive = deal?.id === d.id;
            const isCancelled = d.dealStage === "CANCELLED";
            return (
              <button
                key={d.id}
                type="button"
                onClick={() => {
                  setSelectedDealId(d.id);
                  setCommRate(String(d.commRate));
                  setAgentPct(String(d.agentSharePct));
                }}
                className={`w-full text-start p-4 rounded-2xl border transition-all ${
                  isActive
                    ? "bg-surface border-2 border-[#D4AF37] shadow-md"
                    : "bg-surface/70 border-line hover:border-[#D4AF37]/50"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-sm text-ink">
                    {d.propertyType} · {d.areaName || d.projectName}
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                      isCancelled
                        ? "bg-[#9A2F2F]/15 text-[#9A2F2F]"
                        : d.dealStage === "COMMISSION_COLLECTED"
                        ? "bg-[#2F6B3A]/15 text-[#2F6B3A] dark:text-emerald-300"
                        : "bg-[#F0DCA0] text-[#0B1428]"
                    }`}
                  >
                    {isAr?(DEAL_STEPS.find(step=>step.code===d.dealStage)?.labelAr||"ملغاة"):d.dealStage.replaceAll("_"," ")}
                  </span>
                </div>
                <div className="text-xs text-muted mt-1">
                  {d.clientName} · {formatEgpShort(d.unitPriceNum)}
                </div>
              </button>
            );
          })}
        </div>

        {/* Right Selected Deal Workspace (PDF Page 15) */}
        {deal && (
          <div className="lg:col-span-8 p-6 sm:p-8 rounded-2xl bg-surface border border-line shadow-sm space-y-6">
            <div>
              <div className="text-xs font-semibold text-muted mb-1">
                {isAr ? "الصفقات" : "Deals"} › {deal.clientName}
              </div>
              <h2 className="font-serif-lux text-3xl sm:text-4xl font-bold text-ink">
                {deal.propertyType} · {deal.areaName || deal.projectName}
              </h2>
              <p className="text-xs sm:text-sm text-muted mt-1">
                {isAr ? "المشتري:" : "Buyer:"}{" "}
                <span className="font-semibold text-ink">{deal.clientName}</span> ·{" "}
                {isAr ? "المستشار:" : "Agent:"}{" "}
                <span className="font-semibold text-ink">{deal.agentName || "—"}</span> ·{" "}
                {isAr ? "سعر المطور:" : "Developer price"}{" "}
                <span className="font-semibold text-ink">
                  {formatEgpShort(deal.unitPriceNum)}
                </span>
              </p>
            </div>

            {/* 4-Step Deal Progress Bar (Offer/EOI -> Reserved -> Contract -> Commission) */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {DEAL_STEPS.map((st, idx) => {
                const isCancelled = deal.dealStage === "CANCELLED";
                const isDone = !isCancelled && idx < currentStepIdx;
                const isNow = !isCancelled && idx === currentStepIdx;
                return (
                  <div
                    key={st.code}
                    className={`px-3.5 py-2.5 rounded-xl text-xs font-bold text-center transition-all ${
                      isNow
                        ? "bg-[#D4AF37] text-[#0B1428] border border-[#0B1428]/15 shadow-sm"
                        : isDone
                        ? "bg-[#2F6B3A]/15 text-[#2F6B3A] dark:text-emerald-300 dark:bg-[#2F6B3A]/30 dark:text-[#A7F3D0] border border-[#2F6B3A]/25"
                        : "bg-chip text-muted border border-line"
                    }`}
                  >
                    {isAr ? st.labelAr : st.labelEn}
                    {isDone ? (isAr ? " · تم" : " · done") : isNow ? (isAr ? " · الآن" : " · now") : ""}
                  </div>
                );
              })}
            </div>

            {/* Paid So Far & Commission Summary Card (PDF Page 15) */}
            <div className="p-5 rounded-xl bg-page/70 border border-line space-y-3 text-xs sm:text-sm">
              <div className="pb-3 border-b border-line">
                <span className="font-bold text-ink">
                  {isAr ? "المدفوع حتى الآن: " : "Paid so far: "}
                </span>
                <span className="text-ink">
                  {isAr?"إبداء الاهتمام ج.م":"EOI EGP"} {deal.eoiAmountNum.toLocaleString()} · {isAr?"الحجز ج.م":"Reservation EGP"}{" "}
                  {deal.reservationAmountNum.toLocaleString()}
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-bold text-ink">
                    {isAr ? "العمولة: " : "Commission: "}
                  </span>
                  <span className="text-muted">
                    {isAr
                      ? `${deal.commRate}% عمولة المطور (EGP ${Math.round(deal.totalCommission).toLocaleString()}) · ${deal.agentSharePct}% حصة المستشار (EGP ${Math.round(deal.agentCommission).toLocaleString()})`
                      : `${deal.commRate}% developer rate (EGP ${Math.round(deal.totalCommission).toLocaleString()}) · ${deal.agentSharePct}% agent share (EGP ${Math.round(deal.agentCommission).toLocaleString()})`}
                  </span>
                </div>
                {!external&&<span className="px-2.5 py-1 rounded-full bg-[#F0DCA0] text-[#0B1428] text-xs font-bold">
                  {isAr ? "صافي SkyLux:" : "SkyLux Net:"} EGP {Math.round(deal.skyluxNetCommission).toLocaleString()}
                </span>}
              </div>

              {deal.documents && deal.documents.length > 0 && (
                <div className="pt-2 border-t border-line flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-muted">
                    {isAr ? "المستندات المرفقة:" : "Attached documents:"}
                  </span>
                  {deal.documents.map((doc) => (
                    <a
                      key={doc.id}
                      href={doc.url.startsWith("/api/deal-documents?key=")||doc.url.startsWith("https://")?doc.url:undefined}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-surface border border-line text-xs font-semibold text-ink hover:border-[#D4AF37]"
                    >
                      <FileText size={11} className="text-[#D4AF37]" />
                      <span>{doc.name}</span>
                    </a>
                  ))}
                </div>
              )}
            </div>

            {/* THE 5 DEAL ACTION BUTTONS (PDF Page 15) */}
            {deal.dealStage !== "CANCELLED" ? (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2.5">
                  {canUpload && (
                  <button
                    type="button"
                    onClick={() => {setDocError("");setDocName("");setDocUrl("");setModal("UPLOAD_DOC")}}
                    className="px-4 py-2.5 rounded-xl bg-chip hover:bg-chip-hover text-xs font-bold text-ink inline-flex items-center gap-2"
                  >
                    <span className="w-5 h-5 rounded-full bg-[#D4AF37] text-[#0B1428] text-[10px] font-bold flex items-center justify-center">
                      1
                    </span>
                    <Upload size={13} />
                    <span>{isAr ? "رفع مستند" : "Upload document"}</span>
                  </button>)}

                  {/* 2 Record payment */}
                  {["ADMIN","FINANCE"].includes(role)&&(<button
                    type="button"
                    onClick={() => setModal("PAYMENT")}
                    className="px-4 py-2.5 rounded-xl bg-chip hover:bg-chip-hover text-xs font-bold text-ink inline-flex items-center gap-2"
                  >
                    <span className="w-5 h-5 rounded-full bg-[#D4AF37] text-[#0B1428] text-[10px] font-bold flex items-center justify-center">
                      2
                    </span>
                    <DollarSign size={13} />
                    <span>{isAr ? "تسجيل دفعة" : "Record payment"}</span>
                  </button>)}

                  {/* 3 Commission split */}
                  {isManager&&deal.agentUserId!==viewerId&&deal.dealStage!=="COMMISSION_COLLECTED"&&(<button
                    type="button"
                    onClick={() => {setCommRate(String(deal.commRate));setAgentPct(String(deal.agentSharePct));setModal("COMMISSION")}}
                    className="px-4 py-2.5 rounded-xl bg-chip hover:bg-chip-hover text-xs font-bold text-ink inline-flex items-center gap-2"
                  >
                    <span className="w-5 h-5 rounded-full bg-[#D4AF37] text-[#0B1428] text-[10px] font-bold flex items-center justify-center">
                      3
                    </span>
                    <PieChart size={13} />
                    <span>{isAr ? "توزيع العمولة" : "Commission split"}</span>
                  </button>)}
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  {/* 4 Move to next stage */}
                  {canUpload && nextStepObj && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={handleAdvanceStage}
                      className="btn-lux-gold px-5 py-2.5 text-xs inline-flex items-center gap-2"
                    >
                      <span className="w-5 h-5 rounded-full bg-[#0B1428] text-[#D4AF37] text-[10px] font-bold flex items-center justify-center">
                        4
                      </span>
                      {busy ? <Loader2 size={13} className="animate-spin" /> : <ArrowRightCircle size={14} />}
                      <span>
                        {isAr
                          ? `نقل إلى ${nextStepObj.labelAr}`
                          : `Move to ${
                              nextStepObj.code === "CONTRACT_SIGNED"
                                ? "Contract signed"
                                : nextStepObj.code === "COMMISSION_COLLECTED"
                                ? "Commission collected"
                                : nextStepObj.labelEn
                            }`}
                      </span>
                    </button>
                  )}

                  {/* 5 Cancel deal */}
                  {isManager&&deal.agentUserId!==viewerId&&(<button
                    type="button"
                    onClick={() => setModal("CANCEL")}
                    className="px-4 py-2.5 rounded-xl bg-[#9A2F2F]/12 hover:bg-[#9A2F2F]/20 border border-[#9A2F2F]/30 text-xs font-bold text-[#9A2F2F] dark:text-[#F0DCA0] inline-flex items-center gap-2"
                  >
                    <span className="w-5 h-5 rounded-full bg-[#9A2F2F] text-white text-[10px] font-bold flex items-center justify-center">
                      5
                    </span>
                    <XCircle size={13} />
                    <span>{isAr ? "إلغاء الصفقة وتحرير الوحدة" : "Cancel deal"}</span>
                  </button>)}
                </div>
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-[#9A2F2F]/10 border border-[#9A2F2F]/30 text-xs font-semibold text-[#9A2F2F] dark:text-[#F0DCA0]">
                Deal cancelled ({deal.cancelReason}) — Unit {deal.unitCode} returned to Available inventory.
              </div>
            )}
          </div>
        )}
      </div>

      {/* MODALS */}
      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1428]/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl bg-surface border border-line p-6 space-y-4 shadow-2xl">
            {modal === "UPLOAD_DOC" && (
              <form onSubmit={handleSaveDoc} className="space-y-4">
                <h3 className="font-serif-lux text-2xl font-bold text-ink">{isAr?"رفع مستند للصفقة":"Upload deal document"}</h3>
                <SkySelect
                  value={docType}
                  onChange={(e) =>
                    setDocType(
                      e.target.value as
                        | "EOI_FORM"
                        | "RESERVATION_RECEIPT"
                        | "SIGNED_CONTRACT"
                        | "COMMISSION_INVOICE"
                    )
                  }
                  className="field-input !py-2"
                >
                  <option value="EOI_FORM">{isAr?"نموذج إبداء الاهتمام":"EOI Form"}</option>
                  <option value="RESERVATION_RECEIPT">{isAr?"إيصال الحجز":"Reservation Receipt"}</option>
                  <option value="SIGNED_CONTRACT">{isAr?"عقد المطور الموقع":"Signed Developer Contract"}</option>
                  <option value="COMMISSION_INVOICE">{isAr?"فاتورة مطالبة العمولة":"Commission Claim Invoice"}</option>
                </SkySelect>
                <input
                  type="text"
                  value={docName}
                  onChange={(e) => setDocName(e.target.value)}
                  placeholder={isAr?"اسم المستند":"Document title"}
                  className="field-input !py-2"
                />
                <label className="block border border-dashed border-line rounded-xl p-4 text-sm cursor-pointer">
                  {isAr?"اختر مستندًا من الجهاز":"Choose a document from your device"}
                  <input type="file" disabled={busy} accept="application/pdf,image/jpeg,image/png,image/webp" onChange={handleFileUpload} className="block w-full my-2 text-xs text-muted" />
                  PDF, JPG, PNG, WebP · 4 MB
                </label>
                <p role="status" className="text-xs">{busy?(isAr?"جارٍ الحفظ…":"Working…"):docUrl?(isAr?"تم الرفع. اضغط إرفاق لحفظ المستند.":"Uploaded. Attach to save this document."):""}</p>
                {docError && <p role="alert" className="text-rose-500">{docError}</p>}
                <div className="flex justify-end gap-2">
                  <button type="button" disabled={busy} onClick={() => setModal(null)} className="px-4 py-2 rounded-xl bg-chip text-xs font-semibold">
                    {isAr?"إلغاء":"Cancel"}
                  </button>
                  <button type="submit" disabled={busy||!docUrl} className="btn-lux-gold px-5 py-2 text-xs">
                    {isAr?"إرفاق بالصفقة":"Attach to deal"}
                  </button>
                </div>
              </form>
            )}

            {modal === "PAYMENT" && (
              <form onSubmit={handleSavePayment} className="space-y-4">
                <h3 className="font-serif-lux text-2xl font-bold text-ink">{isAr?"تسجيل دفعة المشتري":"Record buyer payment"}</h3>
                <SkySelect
                  value={payKind}
                  onChange={(e) =>
                    setPayKind(
                      e.target.value as
                        | "EOI"
                        | "RESERVATION"
                        | "CONTRACT_DOWNPAYMENT"
                        | "INSTALLMENT"
                    )
                  }
                  className="field-input !py-2"
                >
                  <option value="EOI">{isAr?"دفعة إبداء الاهتمام":"EOI Payment"}</option>
                  <option value="RESERVATION">{isAr?"دفعة الحجز للمطور":"Developer Reservation Payment"}</option>
                  <option value="CONTRACT_DOWNPAYMENT">{isAr?"مقدم التعاقد":"Contract Down Payment"}</option>
                  <option value="INSTALLMENT">{isAr?"تحصيل قسط":"Installment Collection"}</option>
                </SkySelect>
                <input
                  type="number"
                  value={payAmount}
                  onChange={(e) => setPayAmount(e.target.value)}
                  placeholder={isAr?"المبلغ (ج.م)":"Amount (EGP)"}
                  className="field-input !py-2"
                />
                <input
                  type="date"
                  value={payDate}
                  onChange={(e) => setPayDate(e.target.value)}
                  className="field-input !py-2"
                />
                <SkySelect
                  value={payMethod}
                  onChange={(e) => setPayMethod(e.target.value)}
                  className="field-input !py-2"
                >
                  <option value="BANK_TRANSFER">{isAr?"تحويل بنكي":"Bank Transfer"}</option>
                  <option value="PDC_CHEQUE">{isAr?"شيك آجل":"PDC Cheque"}</option>
                  <option value="INSTAPAY">{isAr?"إنستاباي":"Instapay"}</option>
                </SkySelect>
                <div className="flex justify-end gap-2">
                  <button type="button" onClick={() => setModal(null)} className="px-4 py-2 rounded-xl bg-chip text-xs font-semibold">
                    {isAr?"إلغاء":"Cancel"}
                  </button>
                  <button type="submit" disabled={busy} className="btn-lux-gold px-5 py-2 text-xs">
                    {isAr?"حفظ الدفعة":"Save payment"}
                  </button>
                </div>
              </form>
            )}

            {modal === "COMMISSION" && deal && (
              <form onSubmit={handleSaveCommission} className="space-y-4">
                <h3 className="font-serif-lux text-2xl font-bold text-ink">{isAr?"توزيع العمولة":"Commission split"}</h3>
                <div>
                  <label className="block text-xs font-semibold text-muted mb-1">
                    {isAr?"نسبة عمولة المطور (%)":"Developer commission rate (%)"}
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    disabled={!isManager}
                    value={commRate}
                    onChange={(e) => setCommRate(e.target.value)}
                    className="field-input !py-2"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-muted mb-1">
                    {isAr?"نسبة المستشار":"Agent share"} ({deal.agentName || "—"}) %
                  </label>
                  <input
                    type="number"
                    step="1"
                    disabled={!isManager}
                    value={agentPct}
                    onChange={(e) => setAgentPct(e.target.value)}
                    className="field-input !py-2"
                  />
                </div>
                <div className="p-3.5 rounded-xl bg-page/70 border border-line text-xs space-y-1">
                  <div>
                    {isAr?"إجمالي عمولة المطور:":"Total from developer:"}{" "}
                    <strong>
                      EGP {Math.round((deal.unitPriceNum * Number(commRate || 0)) / 100).toLocaleString()}
                    </strong>
                  </div>
                  <div>
                    {isAr?"مستحقات المستشار:":"Agent payout:"}{" "}
                    <strong>
                      EGP{" "}
                      {Math.round(
                        (((deal.unitPriceNum * Number(commRate || 0)) / 100) *
                          Number(agentPct || 0)) /
                          100
                      ).toLocaleString()}
                    </strong>
                  </div>
                </div>
                <div className="flex justify-end gap-2">
                  <button type="button" onClick={() => setModal(null)} className="px-4 py-2 rounded-xl bg-chip text-xs font-semibold">
                    {isAr?"إغلاق":"Close"}
                  </button>
                  {isManager && (
                    <button type="submit" disabled={busy} className="btn-lux-gold px-5 py-2 text-xs">
                      {isAr?"حفظ التوزيع":"Save split"}
                    </button>
                  )}
                </div>
              </form>
            )}

            {modal === "CANCEL" && deal && (
              <form onSubmit={handleCancelDeal} className="space-y-4">
                <h3 className="font-serif-lux text-2xl font-bold text-[#9A2F2F] dark:text-[#F0DCA0]">
                  {isAr?"إلغاء الصفقة وتحرير الوحدة":"Cancel deal & free"} {deal.unitCode}
                </h3>
                <p className="text-xs text-muted">
                  {isAr?"سيتم إتاحة الوحدة بعد الإلغاء. السبب مطلوب.":"Cancellation releases the unit. A reason is required."}
                </p>
                <textarea
                  required
                  rows={3}
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  placeholder={isAr?"سبب الإلغاء":"Reason for cancellation"}
                  className="field-input"
                />
                <div className="flex justify-end gap-2">
                  <button type="button" onClick={() => setModal(null)} className="px-4 py-2 rounded-xl bg-chip text-xs font-semibold">
                    {isAr?"رجوع":"Back"}
                  </button>
                  <button type="submit" disabled={busy} className="px-5 py-2 rounded-xl bg-[#9A2F2F] text-white text-xs font-bold">
                    {isAr?"إلغاء الصفقة وتحرير الوحدة":"Cancel deal & free unit"}
                  </button>
                </div>
              </form>
            )}

            {modal === "NEW_DEAL" && (
              <form onSubmit={handleNewDeal} className="space-y-4">
                <h3 className="font-serif-lux text-2xl font-bold text-ink">{isAr?"فتح صفقة جديدة":"+ Open new deal"}</h3>
                <SkySelect
                  value={newLeadId}
                  onChange={(e) => setNewLeadId(Number(e.target.value))}
                  className="field-input !py-2"
                >
                  <option value={0}>{isAr?"اختيار":"Select"}</option>{data.leads.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.name} ({l.area})
                    </option>
                  ))}
                </SkySelect>
                <SkySelect
                  value={newUnitId}
                  onChange={(e) => setNewUnitId(Number(e.target.value))}
                  className="field-input !py-2"
                >
                  <option value={0}>{isAr?"اختيار":"Select"}</option>{data.availableUnits.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.title} · {u.areaName} ({formatEgpShort(u.price)})
                    </option>
                  ))}
                </SkySelect>
                <input
                  type="number"
                  value={newEoi}
                  onChange={(e) => setNewEoi(e.target.value)}
                  placeholder={isAr?"مبلغ إبداء الاهتمام (ج.م)":"EOI amount (EGP)"}
                  className="field-input !py-2"
                />
                <div className="flex justify-end gap-2">
                  <button type="button" onClick={() => setModal(null)} className="px-4 py-2 rounded-xl bg-chip text-xs font-semibold">
                    {isAr?"إلغاء":"Cancel"}
                  </button>
                  <button type="submit" disabled={busy} className="btn-lux-gold px-5 py-2 text-xs">
                    {isAr?"إنشاء الصفقة":"Create deal"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
