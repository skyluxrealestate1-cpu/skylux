"use client";

import { validateEgyptOrIntlPhone } from "@/lib/phone-validation";
import SkySelect from "@/components/admin/SkySelect";
import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { X, Plus, AlertTriangle, ExternalLink, Loader2 } from "lucide-react";
import { createSkyLuxLeadAction } from "@/app/admin/skylux-actions";
import { useLanguage } from "@/components/LanguageContext";

interface NewLeadModalProps {
  open: boolean;
  onClose: () => void;
  agents?: Array<{ id: string; name: string }>;
  isManager?: boolean;
}

const AREAS = ["Madinaty", "Future City", "Wesal", "New Cairo", "New Capital"];
const UNIT_TYPES = [
  "Apartment",
  "Garden unit",
  "Standalone Villa",
  "Townhouse",
  "Twin House",
  "Commercial Suite",
];
const SOURCES = [
  { value: "WALK_IN", labelEn: "Walk-in", labelAr: "زيارة مباشرة" },
  { value: "PHONE_CALL", labelEn: "Phone call", labelAr: "مكالمة هاتفية" },
  { value: "META_AD", labelEn: "Meta ad", labelAr: "إعلان ميتا" },
  { value: "WHATSAPP", labelEn: "WhatsApp", labelAr: "واتساب" },
  { value: "WEBSITE", labelEn: "Website", labelAr: "الموقع الإلكتروني" },
];

export default function NewLeadModal({
  open,
  onClose,
  agents = [],
  isManager = false,
}: NewLeadModalProps) {
  const { language } = useLanguage();
  const isAr = language === "ar";
  const router = useRouter();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [area, setArea] = useState("");
  const [unitType, setUnitType] = useState("");
  const [budgetLabel, setBudgetLabel] = useState("");
  const [source, setSource] = useState("PHONE_CALL");
  const [campaign, setCampaign] = useState("");
  const [assignedTo, setAssignedTo] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [matchedLeadId, setMatchedLeadId] = useState<number | null>(null);

  const [nameAr, setNameAr] = useState("");
  const [bedrooms, setBedrooms] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("");
  if (!open) return null;

  const submitLead = async (allowDuplicate = false) => {
    const check = validateEgyptOrIntlPhone(phone);
    if (!check.valid) { setError((isAr ? check.errorAr : check.errorEn) || "Invalid phone"); return; }
    setLoading(true);
    setError("");
    const res = await createSkyLuxLeadAction({
      name, nameAr, bedrooms: bedrooms ? Number(bedrooms) : null, paymentMethod, lang: isAr ? "ar" : "en",
      phone,
      area,
      unitType,
      budgetLabel,
      source,
      campaign,
      assignedTo: assignedTo || undefined,
      notes,
      allowDuplicate,
    });
    setLoading(false);

    if (!res.success) {
      setError(res.error || "Failed to add lead");
      if (res.data?.matchedExisting && res.data.id) {
        setMatchedLeadId(res.data.id);
      }
      return;
    }

    onClose();
    setName("");
    setPhone(""); setArea(""); setUnitType(""); setBudgetLabel(""); setNameAr(""); setBedrooms(""); setPaymentMethod(""); setAssignedTo(""); setCampaign("");
    setNotes("");
    setMatchedLeadId(null);
    router.refresh();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1428]/70 backdrop-blur-sm p-4">
      <div className="w-full max-w-lg rounded-2xl bg-surface border border-line shadow-2xl overflow-hidden">
        {/* Sky Navy Header */}
        <div
          data-theme-isolated="dark"
          className="bg-[#0B1428] px-6 py-4 flex items-center justify-between border-b border-[#D4AF37]/25"
        >
          <div>
            <h3 className="font-serif-lux text-xl font-bold text-[#D4AF37]">
              {isAr ? "+ إضافة عميل جديد" : "+ New lead"}
            </h3>
            <p className="text-xs text-[#C3CBDB]">
              {isAr
                ? "فحص تلقائي لرقم الموبايل وتعيين فوري للمستشار بالدور"
                : "Walk-in or phone lead in under a minute · mobile duplicate check"}
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-[#FCFBF7] flex items-center justify-center transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            submitLead(false);
          }}
          className="p-6 space-y-4"
        >
          {error && (
            <div className="p-3.5 rounded-xl bg-[#9A2F2F]/10 border border-[#9A2F2F]/30 text-xs text-[#9A2F2F] dark:text-[#F0DCA0] space-y-2">
              <div className="flex items-start gap-2 font-semibold">
                <AlertTriangle size={15} className="shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
              {matchedLeadId && (
                <div className="flex items-center gap-3 pt-1">
                  <Link
                    href={`/admin/leads/${matchedLeadId}`}
                    onClick={onClose}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0B1428] text-[#D4AF37] font-semibold hover:opacity-90"
                  >
                    <span>{isAr ? "فتح سجل العميل الحالي" : "Open existing buyer record"}</span>
                    <ExternalLink size={12} />
                  </Link>
                  <button
                    type="button"
                    onClick={() => submitLead(true)}
                    className="underline font-medium opacity-80 hover:opacity-100"
                  >
                    {isAr ? "إنشاء سجل منفصل على أي حال" : "Create separate inquiry anyway"}
                  </button>
                </div>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-muted mb-1">
                {isAr ? "اسم المشتري *" : "Buyer name *"}
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={isAr ? "مثال: أحمد سمير" : "e.g. Ahmed Samir"}
                className="field-input !py-2.5"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-muted mb-1">
                {isAr ? "رقم الموبايل *" : "Mobile number *"}
              </label>
              <input
                type="tel"
                required
                dir="ltr"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  setMatchedLeadId(null);
                }}
                placeholder="01012344821"
                className="field-input !py-2.5"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-muted mb-1">
                {isAr ? "الاسم بالعربية" : "Arabic name"}
              </label><input className="field-input" dir="rtl" value={nameAr} onChange={e=>setNameAr(e.target.value)}/>
            </div>
            <label>{isAr ? "عدد الغرف" : "Bedrooms"}<input className="field-input" type="number" min="0" max="100" value={bedrooms} onChange={e=>setBedrooms(e.target.value)}/></label>
            <label>{isAr ? "طريقة الدفع" : "Payment method"}<select className="field-input" value={paymentMethod} onChange={e=>setPaymentMethod(e.target.value)}>
              <option value="">—</option><option value="CASH">{isAr ? "نقدي" : "Cash"}</option><option value="INSTALLMENTS">{isAr ? "تقسيط" : "Installments"}</option><option value="MORTGAGE">{isAr ? "تمويل عقاري" : "Mortgage"}</option>
            </select></label>
            <div><label className="block text-xs font-semibold text-muted mb-1">
                {isAr ? "المنطقة / المشروع" : "Area / project"}
              </label>
              <SkySelect
                value={area}
                onChange={(e) => setArea(e.target.value)}
                className="field-input !py-2.5"
              >
                <option value="">{isAr ? "غير محدد" : "Unspecified"}</option>{AREAS.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </SkySelect>
            </div>

            <div>
              <label className="block text-xs font-semibold text-muted mb-1">
                {isAr ? "المصدر" : "Source"}
              </label>
              <SkySelect
                value={source}
                onChange={(e) => setSource(e.target.value)}
                className="field-input !py-2.5"
              >
                {SOURCES.map((s) => (
                  <option key={s.value} value={s.value}>
                    {isAr ? s.labelAr : s.labelEn}
                  </option>
                ))}
              </SkySelect>
            </div>

            <div>
              <label className="block text-xs font-semibold text-muted mb-1">
                {isAr ? "نوع الوحدة" : "Unit type"}
              </label>
              <SkySelect
                value={unitType}
                onChange={(e) => setUnitType(e.target.value)}
                className="field-input !py-2.5"
              >
                <option value="">{isAr ? "غير محدد" : "Unspecified"}</option>{UNIT_TYPES.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </SkySelect>
            </div>

            <div>
              <label className="block text-xs font-semibold text-muted mb-1">
                {isAr ? "الميزانية التقديرية" : "Budget (EGP)"}
              </label>
              <input
                type="text"
                value={budgetLabel}
                onChange={(e) => setBudgetLabel(e.target.value)}
                placeholder="EGP 6–8M"
                className="field-input !py-2.5"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-muted mb-1">
                {isAr ? "الحملة الإعلانية" : "Campaign (optional)"}
              </label>
              <input
                type="text"
                value={campaign}
                onChange={(e) => setCampaign(e.target.value)}
                placeholder={`${area} apartments`}
                className="field-input !py-2.5"
              />
            </div>

            {isManager && agents.length > 0 && (
              <div>
                <label className="block text-xs font-semibold text-muted mb-1">
                  {isAr ? "المستشار المسؤول" : "Owner (Auto round-robin if blank)"}
                </label>
                <SkySelect
                  value={assignedTo}
                  onChange={(e) => setAssignedTo(e.target.value)}
                  className="field-input !py-2.5"
                >
                  <option value="">
                    {isAr ? "تلقائي بالدور (Round-Robin)" : "Automatic (Next agent in turn)"}
                  </option>
                  {agents.map((ag) => (
                    <option key={ag.id} value={ag.id}>
                      {ag.name}
                    </option>
                  ))}
                </SkySelect>
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-muted mb-1">
              {isAr ? "ملاحظات أولية" : "Initial note"}
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={
                isAr
                  ? "مثال: يبحث عن استلام قريب في الصيف..."
                  : "e.g. Wants ready to move in by summer..."
              }
              className="field-input !py-2"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-line">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-chip hover:bg-chip-hover text-xs font-semibold text-ink transition-colors"
            >
              {isAr ? "إلغاء" : "Cancel"}
            </button>
            <button
              type="submit"
              disabled={loading}
              className="btn-lux-gold px-5 py-2.5 text-xs inline-flex items-center gap-2 disabled:opacity-50"
            >
              {loading ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />}
              <span>{isAr ? "حفظ وتعيين الخطوة التالية" : "Save & assign lead"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
