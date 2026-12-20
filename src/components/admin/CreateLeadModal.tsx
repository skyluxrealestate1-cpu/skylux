"use client";

import React, { useState, useEffect, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  X,
  UserPlus,
  Building2,
  Phone,
  Mail,
  MessageSquare,
  Tag,
  StickyNote,
  ChevronDown,
  Loader2,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { createLeadAction } from "@/app/admin-actions";
import { useLanguage } from "@/components/LanguageContext";
import { getLenisInstance } from "@/lib/animations/smooth-scroll";
import {
  FORM_SERVICES,
  FORM_SPACE_OPTIONS,
  FORM_BRAND_STYLES,
  FORM_BRAND_ELEMENTS,
  FORM_INDUSTRIES,
  FORM_BUSINESS_TYPES,
} from "@/data/form-options";

interface CreateLeadModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const CONTACT_CHANNELS = [
  { id: "Phone", labelEn: "Phone", labelAr: "هاتف" },
  { id: "WhatsApp", labelEn: "WhatsApp", labelAr: "واتساب" },
  { id: "Email", labelEn: "Email", labelAr: "بريد إلكتروني" },
];

const inputClass =
  "w-full px-3 py-2.5 rounded-xl bg-chip border border-line text-xs font-sans text-ink placeholder:text-muted/60 focus:outline-none focus:border-[#D4AF37]/50 focus:ring-1 focus:ring-[#D4AF37]/20 transition-all";

function CheckboxChip({
  label,
  checked,
  onToggle,
}: {
  label: string;
  checked: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className={`px-2.5 py-1.5 rounded-lg text-[10px] font-sans font-bold border transition-all text-left rtl:text-right ${
        checked
          ? "bg-[#D4AF37] text-[#0B1428] border-[#D4AF37]"
          : "bg-chip text-muted border-line hover:text-ink hover:border-[#D4AF37]/30"
      }`}
    >
      {label}
    </button>
  );
}

function SectionLabel({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <div className="flex items-center gap-2 -mb-1">
      <div className="text-[var(--crm-accent)]">{icon}</div>
      <span className="text-[10px] font-sans font-bold uppercase tracking-widest text-muted">
        {label}
      </span>
      <div className="flex-1 h-px bg-line" />
    </div>
  );
}

function FieldWrapper({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-[10px] font-sans font-bold uppercase tracking-wider text-muted">
        {label}
      </label>
      {children}
    </div>
  );
}

export default function CreateLeadModal({ isOpen, onClose }: CreateLeadModalProps) {
  const router = useRouter();
  const { language } = useLanguage();
  const isArabic = language === "ar";
  const [isPending, startTransition] = useTransition();

  const emptyForm = {
    name: "",
    phone: "",
    secondaryPhone: "",
    email: "",
    whatsapp: "",
    companyName: "",
    industry: "",
    businessType: "",
    preferredContact: "Phone",
    priority: "NORMAL",
    status: "NEW",
    additionalNotes: "",
    services: [] as string[],
    spaceRequirement: "",
    workspaceDescription: "",
    brandStyles: [] as string[],
    brandRequirements: [] as string[],
    brandVision: "",
  };

  const [form, setForm] = useState(emptyForm);
  const [result, setResult] = useState<{
    type: "success" | "error";
    message: string;
    requestId?: string;
    leadId?: number;
  } | null>(null);

  // Lock background scroll, pause Lenis smooth scroll, handle Escape key
  useEffect(() => {
    if (!isOpen) return;

    // Pause Lenis so mousewheel events are not hijacked by smooth scroll
    const lenis = getLenisInstance();
    lenis?.stop();

    // Lock page background scrolling to remove the dual scrollbars
    const originalBodyOverflow = document.body.style.overflow;
    const originalHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        if (!isPending) {
          setForm(emptyForm);
          setResult(null);
          onClose();
        }
      }
    }
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = originalBodyOverflow;
      document.documentElement.style.overflow = originalHtmlOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      lenis?.start();
    };
  }, [isOpen, isPending]);

  const set = (k: string, v: string) => setForm((p) => ({ ...p, [k]: v }));

  const toggleArray = (key: "services" | "brandStyles" | "brandRequirements", val: string) =>
    setForm((p) => {
      const arr = p[key] as string[];
      return {
        ...p,
        [key]: arr.includes(val) ? arr.filter((x) => x !== val) : [...arr, val],
      };
    });

  function handleClose() {
    if (isPending) return;
    setForm(emptyForm);
    setResult(null);
    onClose();
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setResult(null);
    startTransition(async () => {
      const res = await createLeadAction(form);
      if (res.success) {
        setResult({
          type: "success",
          message: isArabic ? "تم إنشاء العميل المحتمل بنجاح!" : "Lead created successfully!",
          requestId: res.requestId,
          leadId: res.leadId,
        });
        router.refresh();
      } else {
        setResult({ type: "error", message: res.error || "Failed to create lead." });
      }
    });
  }

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
        onClick={handleClose}
      />

      {/* Side Panel */}
      <div
        data-lenis-prevent="true"
        data-lenis-prevent-wheel="true"
        onWheel={(e) => e.stopPropagation()}
        className="fixed inset-y-0 right-0 z-50 w-full max-w-[540px] bg-surface shadow-2xl flex flex-col border-l border-line overflow-hidden"
        style={{ animation: "slideInRight 0.25s cubic-bezier(0.4,0,0.2,1)" }}
      >
        {/* Header - fixed at top */}
        <div className="shrink-0 flex items-center justify-between px-6 py-5 border-b border-line bg-surface">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#D4AF37]/10 border border-[#D4AF37]/20 flex items-center justify-center text-[var(--crm-accent)]">
              <UserPlus size={17} />
            </div>
            <div>
              <h2 className="text-sm font-sans font-extrabold uppercase tracking-wider text-ink">
                {isArabic ? "إنشاء عميل محتمل" : "Create New Lead"}
              </h2>
              <p className="text-[10px] font-sans text-muted mt-0.5">
                {isArabic ? "سيتم توليد معرّف الطلب تلقائياً" : "Request ID is auto-generated"}
              </p>
            </div>
          </div>
          <button
            onClick={handleClose}
            disabled={isPending}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-muted hover:text-ink hover:bg-chip transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        {/* Success State */}
        {result?.type === "success" ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-5 px-8 text-center overflow-y-auto">
            <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-500">
              <CheckCircle2 size={32} />
            </div>
            <div>
              <p className="text-base font-bold text-ink mb-1">{result.message}</p>
              {result.requestId && (
                <p className="text-xs font-sans text-muted">
                  {isArabic ? "رقم الطلب:" : "Request ID:"}{" "}
                  <span className="text-[var(--crm-accent)] font-bold">{result.requestId}</span>
                </p>
              )}
            </div>
            <div className="flex gap-3 mt-2">
              {result.leadId && (
                <button
                  onClick={() => {
                    handleClose();
                    router.push(`/admin/leads/${result.leadId}`);
                  }}
                  className="px-5 py-2.5 rounded-xl bg-[#D4AF37] text-[#0B1428] text-xs font-sans font-bold hover:bg-[#D4AF37]/90 transition-colors"
                >
                  {isArabic ? "فتح الطلب" : "Open Lead"}
                </button>
              )}
              <button
                onClick={() => {
                  setResult(null);
                  setForm(emptyForm);
                }}
                className="px-5 py-2.5 rounded-xl bg-chip border border-line text-xs font-sans font-bold text-ink hover:bg-chip-hover transition-colors"
              >
                {isArabic ? "إضافة آخر" : "Add Another"}
              </button>
            </div>
          </div>
        ) : (
          /* Form Container with isolated scrollable body and fixed footer */
          <form
            onSubmit={handleSubmit}
            className="flex-1 flex flex-col min-h-0 overflow-hidden"
          >
            {/* Scrollable Form Body */}
            <div
              data-lenis-prevent="true"
              data-lenis-prevent-wheel="true"
              onWheel={(e) => e.stopPropagation()}
              className="flex-1 overflow-y-auto min-h-0 overscroll-contain px-6 py-5 flex flex-col gap-5"
            >
              {/* Error Banner */}
              {result?.type === "error" && (
                <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-sans">
                  <AlertCircle size={14} className="mt-0.5 shrink-0" />
                  <span>{result.message}</span>
                </div>
              )}

              {/* Contact Info */}
              <SectionLabel
                icon={<Phone size={12} />}
                label={isArabic ? "معلومات التواصل" : "Contact Information"}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <FieldWrapper label={isArabic ? "الاسم الكامل *" : "Full Name *"}>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => set("name", e.target.value)}
                    placeholder={isArabic ? "أحمد محمد" : "John Smith"}
                    className={inputClass}
                  />
                </FieldWrapper>
                <FieldWrapper label={isArabic ? "رقم الهاتف *" : "Phone *"}>
                  <div className="relative">
                    <Phone
                      size={13}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-muted pointer-events-none"
                    />
                    <input
                      type="tel"
                      required
                      value={form.phone}
                      onChange={(e) => set("phone", e.target.value)}
                      placeholder="+20 1XX XXX XXXX"
                      dir="ltr"
                      className={`${inputClass} pl-8`}
                    />
                  </div>
                </FieldWrapper>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <FieldWrapper label={isArabic ? "رقم الهاتف الإضافي (اختياري)" : "Secondary Phone (Optional)"}>
                  <div className="relative">
                    <Phone
                      size={13}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-muted pointer-events-none"
                    />
                    <input
                      type="tel"
                      value={form.secondaryPhone}
                      onChange={(e) => set("secondaryPhone", e.target.value)}
                      placeholder="+20 1XX XXX XXXX"
                      dir="ltr"
                      className={`${inputClass} pl-8`}
                    />
                  </div>
                </FieldWrapper>
                <FieldWrapper label="WhatsApp">
                  <div className="relative">
                    <MessageSquare
                      size={13}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-muted pointer-events-none"
                    />
                    <input
                      type="tel"
                      value={form.whatsapp}
                      onChange={(e) => set("whatsapp", e.target.value)}
                      placeholder="+20 1XX XXX XXXX"
                      dir="ltr"
                      className={`${inputClass} pl-8`}
                    />
                  </div>
                </FieldWrapper>
              </div>

              <FieldWrapper label={isArabic ? "البريد الإلكتروني" : "Email"}>
                <div className="relative">
                  <Mail
                    size={13}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-muted pointer-events-none"
                  />
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => set("email", e.target.value)}
                    placeholder="email@company.com"
                    dir="ltr"
                    className={`${inputClass} pl-8`}
                  />
                </div>
              </FieldWrapper>

              <FieldWrapper label={isArabic ? "طريقة التواصل المفضّلة" : "Preferred Contact"}>
                <div className="flex gap-2">
                  {CONTACT_CHANNELS.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => set("preferredContact", c.id)}
                      className={`flex-1 py-2 rounded-lg text-[11px] font-sans font-bold border transition-all ${
                        form.preferredContact === c.id
                          ? "bg-[#D4AF37] text-[#0B1428] border-[#D4AF37]"
                          : "bg-chip text-muted border-line hover:text-ink"
                      }`}
                    >
                      {isArabic ? c.labelAr : c.labelEn}
                    </button>
                  ))}
                </div>
              </FieldWrapper>

              {/* Business Info */}
              <SectionLabel
                icon={<Building2 size={12} />}
                label={isArabic ? "معلومات الشركة" : "Business Information"}
              />

              <FieldWrapper label={isArabic ? "اسم الشركة *" : "Company Name *"}>
                <div className="relative">
                  <Building2
                    size={13}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-muted pointer-events-none"
                  />
                  <input
                    type="text"
                    required
                    value={form.companyName}
                    onChange={(e) => set("companyName", e.target.value)}
                    placeholder={isArabic ? "اسم الشركة أو المشروع" : "Company or project name"}
                    className={`${inputClass} pl-8`}
                  />
                </div>
              </FieldWrapper>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <FieldWrapper label={isArabic ? "القطاع *" : "Industry *"}>
                  <div className="relative">
                    <select
                      required
                      value={form.industry}
                      onChange={(e) => set("industry", e.target.value)}
                      className={`${inputClass} appearance-none rtl:pl-8 rtl:pr-3 ltr:pr-8 ltr:pl-3`}
                    >
                      <option value="">{isArabic ? "اختر القطاع" : "Select industry"}</option>
                      {FORM_INDUSTRIES.map((ind) => (
                        <option key={ind.id} value={ind.labelEn}>
                          {isArabic ? ind.labelAr : ind.labelEn}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      size={13}
                      className="absolute rtl:left-3 ltr:right-3 top-1/2 -translate-y-1/2 text-muted pointer-events-none"
                    />
                  </div>
                </FieldWrapper>

                <FieldWrapper label={isArabic ? "نوع النشاط *" : "Business Type *"}>
                  <div className="relative">
                    <select
                      required
                      value={form.businessType}
                      onChange={(e) => set("businessType", e.target.value)}
                      className={`${inputClass} appearance-none rtl:pl-8 rtl:pr-3 ltr:pr-8 ltr:pl-3`}
                    >
                      <option value="">{isArabic ? "اختر نوع النشاط" : "Select business type"}</option>
                      {FORM_BUSINESS_TYPES.map((bt) => (
                        <option key={bt.id} value={bt.labelEn}>
                          {isArabic ? bt.labelAr : bt.labelEn}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      size={13}
                      className="absolute rtl:left-3 ltr:right-3 top-1/2 -translate-y-1/2 text-muted pointer-events-none"
                    />
                  </div>
                </FieldWrapper>
              </div>

              {/* CRM Settings */}
              <SectionLabel
                icon={<Tag size={12} />}
                label={isArabic ? "إعدادات العميل المحتمل" : "Lead Settings"}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <FieldWrapper label={isArabic ? "الأولوية" : "Priority"}>
                  <div className="relative">
                    <select
                      value={form.priority}
                      onChange={(e) => set("priority", e.target.value)}
                      className={`${inputClass} appearance-none rtl:pl-8 rtl:pr-3 ltr:pr-8 ltr:pl-3`}
                    >
                      {[
                        { v: "LOW", l: isArabic ? "منخفضة" : "Low" },
                        { v: "NORMAL", l: isArabic ? "عادية" : "Normal" },
                        { v: "HIGH", l: isArabic ? "عالية" : "High" },
                        { v: "URGENT", l: isArabic ? "عاجل" : "Urgent" },
                      ].map(({ v, l }) => (
                        <option key={v} value={v}>
                          {l}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      size={13}
                      className="absolute rtl:left-3 ltr:right-3 top-1/2 -translate-y-1/2 text-muted pointer-events-none"
                    />
                  </div>
                </FieldWrapper>

                <FieldWrapper label={isArabic ? "الحالة" : "Status"}>
                  <div className="relative">
                    <select
                      value={form.status}
                      onChange={(e) => set("status", e.target.value)}
                      className={`${inputClass} appearance-none rtl:pl-8 rtl:pr-3 ltr:pr-8 ltr:pl-3`}
                    >
                      {[
                        { v: "NEW", l: isArabic ? "جديد" : "New" },
                        { v: "CONTACTED", l: isArabic ? "تم التواصل" : "Contacted" },
                        { v: "IN_PROGRESS", l: isArabic ? "قيد المعالجة" : "In Progress" },
                      ].map(({ v, l }) => (
                        <option key={v} value={v}>
                          {l}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      size={13}
                      className="absolute rtl:left-3 ltr:right-3 top-1/2 -translate-y-1/2 text-muted pointer-events-none"
                    />
                  </div>
                </FieldWrapper>
              </div>

              {/* ── Requested Services ── */}
              <SectionLabel
                icon={
                  <svg
                    width="12"
                    height="12"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                  >
                    <path d="M9 12l2 2 4-4" />
                    <rect x="3" y="3" width="18" height="18" rx="2" />
                  </svg>
                }
                label={isArabic ? "الخدمات المطلوبة" : "Requested Services"}
              />
              <div className="flex flex-wrap gap-1.5">
                {FORM_SERVICES.map((s) => (
                  <CheckboxChip
                    key={s.id}
                    label={isArabic ? s.labelAr : s.labelEn}
                    checked={form.services.includes(s.labelEn)}
                    onToggle={() => toggleArray("services", s.labelEn)}
                  />
                ))}
              </div>
              {form.services.length > 0 && (
                <p className="text-[10px] font-sans text-[var(--crm-accent)]">
                  {form.services.length} {isArabic ? "خدمة محددة" : "selected"}
                </p>
              )}

              {/* ── Workspace & Physical Office ── */}
              <SectionLabel
                icon={<Building2 size={12} />}
                label={isArabic ? "مساحة العمل والمكتب" : "Workspace & Physical Office"}
              />
              <FieldWrapper label={isArabic ? "حجم المساحة المطلوبة" : "Space Scale"}>
                <div className="relative">
                  <select
                    value={form.spaceRequirement}
                    onChange={(e) => set("spaceRequirement", e.target.value)}
                    className={`${inputClass} appearance-none rtl:pl-8 rtl:pr-3 ltr:pr-8 ltr:pl-3`}
                  >
                    <option value="">
                      {isArabic ? "اختر حجم المساحة" : "Select space scale"}
                    </option>
                    {FORM_SPACE_OPTIONS.map((o) => (
                      <option key={o.id} value={o.labelEn}>
                        {isArabic ? o.labelAr : o.labelEn}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    size={13}
                    className="absolute rtl:left-3 ltr:right-3 top-1/2 -translate-y-1/2 text-muted pointer-events-none"
                  />
                </div>
              </FieldWrapper>
              <FieldWrapper label={isArabic ? "ملاحظات المساحة" : "Specific Workspace Notes"}>
                <textarea
                  value={form.workspaceDescription}
                  onChange={(e) => set("workspaceDescription", e.target.value)}
                  rows={2}
                  placeholder={
                    isArabic
                      ? "وصف احتياجات المساحة..."
                      : "Describe workspace needs..."
                  }
                  className={`${inputClass} resize-none`}
                />
              </FieldWrapper>

              {/* ── Brand & Digital Identity ── */}
              <SectionLabel
                icon={
                  <svg
                    width="12"
                    height="12"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                  >
                    <circle cx="12" cy="12" r="3" />
                    <path d="M12 1v4M12 19v4M4.22 4.22l2.83 2.83M16.95 16.95l2.83 2.83M1 12h4M19 12h4M4.22 19.78l2.83-2.83M16.95 7.05l2.83-2.83" />
                  </svg>
                }
                label={isArabic ? "الهوية البصرية والرقمية" : "Brand & Digital Identity"}
              />
              <FieldWrapper label={isArabic ? "الأسلوب البصري" : "Visual Styles"}>
                <div className="flex flex-wrap gap-1.5">
                  {FORM_BRAND_STYLES.map((s) => (
                    <CheckboxChip
                      key={s.id}
                      label={isArabic ? s.labelAr : s.labelEn}
                      checked={form.brandStyles.includes(s.labelEn)}
                      onToggle={() => toggleArray("brandStyles", s.labelEn)}
                    />
                  ))}
                </div>
              </FieldWrapper>
              <FieldWrapper label={isArabic ? "المتطلبات التصميمية" : "Deliverables Needed"}>
                <div className="flex flex-wrap gap-1.5">
                  {FORM_BRAND_ELEMENTS.map((s) => (
                    <CheckboxChip
                      key={s.id}
                      label={isArabic ? s.labelAr : s.labelEn}
                      checked={form.brandRequirements.includes(s.labelEn)}
                      onToggle={() => toggleArray("brandRequirements", s.labelEn)}
                    />
                  ))}
                </div>
              </FieldWrapper>
              <FieldWrapper label={isArabic ? "رؤية العلامة التجارية" : "Brand Vision"}>
                <textarea
                  value={form.brandVision}
                  onChange={(e) => set("brandVision", e.target.value)}
                  rows={2}
                  placeholder={
                    isArabic
                      ? "ما الانطباع الذي تريد إيصاله؟"
                      : "What impression do you want your brand to convey?"
                  }
                  className={`${inputClass} resize-none`}
                />
              </FieldWrapper>

              {/* Notes */}
              <SectionLabel icon={<StickyNote size={12} />} label={isArabic ? "ملاحظات" : "Notes"} />
              <FieldWrapper label={isArabic ? "ملاحظات إضافية" : "Additional Notes"}>
                <textarea
                  value={form.additionalNotes}
                  onChange={(e) => set("additionalNotes", e.target.value)}
                  rows={3}
                  placeholder={
                    isArabic
                      ? "أي تفاصيل إضافية..."
                      : "Any additional details about the client or request..."
                  }
                  className={`${inputClass} resize-none`}
                />
              </FieldWrapper>
            </div>

            {/* Fixed Footer Bar */}
            <div className="shrink-0 px-6 py-4 border-t border-line bg-surface flex items-center gap-3">
              <button
                type="submit"
                disabled={isPending}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#D4AF37] text-[#0B1428] text-xs font-sans font-bold hover:bg-[#D4AF37]/90 transition-colors disabled:opacity-60 disabled:cursor-not-allowed shadow-sm"
              >
                {isPending ? (
                  <>
                    <Loader2 size={14} className="animate-spin" />
                    <span>{isArabic ? "جارٍ الإنشاء..." : "Creating..."}</span>
                  </>
                ) : (
                  <>
                    <UserPlus size={14} />
                    <span>{isArabic ? "إنشاء العميل المحتمل" : "Create Lead"}</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={handleClose}
                disabled={isPending}
                className="px-4 py-2.5 rounded-xl bg-chip border border-line text-xs font-sans font-bold text-ink hover:bg-chip-hover transition-colors disabled:opacity-50"
              >
                {isArabic ? "إلغاء" : "Cancel"}
              </button>
            </div>
          </form>
        )}
      </div>

      <style jsx>{`
        @keyframes slideInRight {
          from {
            transform: translateX(100%);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
      `}</style>
    </>
  );
}
