"use client";

import SkySelect from "@/components/admin/SkySelect";
import React, { useState, useTransition } from "react";
import {
  Lock,
  Unlock,
  Calendar,
  Clock,
  DollarSign,
  Plus,
  Trash2,
  Eye,
  AlertTriangle,
  CheckCircle2,
  Smartphone,
  Monitor,
  Globe,
  Save,
  ShieldAlert,
  Flame,
  ChevronDown,
  Sparkles,
  Sun,
  Moon,
} from "lucide-react";
import { useTheme } from "@/components/ThemeContext";
import type { SubscriptionRecord, ReasonPoint } from "@/db/queries/subscription";
import {
  saveSubscriptionSettingsAction,
  triggerImmediateLockAction,
  unlockSystemAction,
} from "./subscription-actions";
import LockoutScreen from "@/components/admin/LockoutScreen";
import LockoutWarningBanner from "@/components/admin/LockoutWarningBanner";

interface Props {
  initialConfig: SubscriptionRecord;
}

const PRESET_REASON_OPTIONS = [
  {
    category: "HOSTING",
    labelEn: "High-Availability Cloud Servers & Edge Compute",
    labelAr: "بنية تحتية سحابية عالية الاستقرار وخوادم إيدج السريعة",
  },
  {
    category: "DATABASE",
    labelEn: "Automated Real-Time Database Redundancy & Cold Storage",
    labelAr: "نسخ احتياطي فوري متكرر وتخزين سحابي لقواعد البيانات",
  },
  {
    category: "AI_QUOTAS",
    labelEn: "24/7 AI Lead Bot & WhatsApp Token Infrastructure Quotas",
    labelAr: "حصص واجهة برمجة بوت الذكاء الاصطناعي وبوابة واتساب للأعمال",
  },
  {
    category: "SECURITY",
    labelEn: "Enterprise RBAC Security, SSL & Data Encryption Audits",
    labelAr: "نظام حماية وتشفير متقدم وسجلات التدقيق ومطابقة الأمان",
  },
  {
    category: "SUPPORT",
    labelEn: "Dedicated Developer SLA & Incident Response",
    labelAr: "اتفاقية صيانة برمجية ودعم فني مخصص على مدار الساعة",
  },
  {
    category: "MAINTENANCE",
    labelEn: "Framework Upgrades, Bug Fixes & Ongoing Performance Optimization",
    labelAr: "تحديثات أطر العمل البرمجية وإصلاح الأخطاء وتحسين سرعة النظام",
  },
];

export default function SubscriptionDashboardClient({ initialConfig }: Props) {
  const [isPending, startTransition] = useTransition();

  // Form State
  const [isLocked, setIsLocked] = useState(initialConfig.isLocked);
  const [lockAt, setLockAt] = useState<string>(
    initialConfig.lockAt
      ? new Date(initialConfig.lockAt).toISOString().slice(0, 16)
      : ""
  );
  const [amount, setAmount] = useState(initialConfig.amount || "15000");
  const [currency, setCurrency] = useState(initialConfig.currency || "EGP");
  const [billingPeriod, setBillingPeriod] = useState(
    initialConfig.billingPeriod || "Annual Renewal"
  );
  const [gracePeriodHours, setGracePeriodHours] = useState(
    initialConfig.gracePeriodHours || 24
  );
  const [reasonPoints, setReasonPoints] = useState<ReasonPoint[]>(
    (initialConfig.reasonPoints as ReasonPoint[]) || []
  );

  const [titleEn, setTitleEn] = useState(initialConfig.titleEn);
  const [titleAr, setTitleAr] = useState(initialConfig.titleAr);
  const [messageEn, setMessageEn] = useState(initialConfig.messageEn);
  const [messageAr, setMessageAr] = useState(initialConfig.messageAr);

  const [paymentMethodEn, setPaymentMethodEn] = useState(
    initialConfig.paymentMethodEn || "Instapay (Mobile Transfer)"
  );
  const [paymentMethodAr, setPaymentMethodAr] = useState(
    initialConfig.paymentMethodAr || "انستاباي (تحويل لرقم الهاتف المحمول)"
  );
  const [paymentDetailsEn, setPaymentDetailsEn] = useState(
    initialConfig.paymentDetailsEn || "Instapay Mobile: 01018102365"
  );
  const [paymentDetailsAr, setPaymentDetailsAr] = useState(
    initialConfig.paymentDetailsAr || "رقم انستاباي (الهاتف المحمول): 01018102365"
  );
  const [contactWhatsapp, setContactWhatsapp] = useState(initialConfig.contactWhatsapp);

  // Instapay Mobile Number state & live two-way synchronizer
  const initialPhone = (() => {
    const raw = initialConfig.paymentDetailsEn || initialConfig.paymentDetailsAr || initialConfig.contactWhatsapp || "";
    const match = raw.match(/(01[0-2,5]{1}[0-9]{8}|\+?20[0-9]{10})/);
    return match ? match[0] : (initialConfig.contactWhatsapp || "01018102365");
  })();
  const [instapayPhone, setInstapayPhone] = useState(initialPhone);

  const handleInstapayPhoneChange = (newNum: string) => {
    setInstapayPhone(newNum);
    const trimmed = newNum.trim();
    if (trimmed) {
      setPaymentDetailsEn(`Instapay Mobile: ${trimmed}`);
      setPaymentDetailsAr(`رقم انستاباي (الهاتف المحمول): ${trimmed}`);
      setPaymentMethodEn("Instapay (Mobile Transfer)");
      setPaymentMethodAr("انستاباي (تحويل لرقم الهاتف المحمول)");
    }
  };

  const handleUseWhatsappForInstapay = () => {
    if (!contactWhatsapp) return;
    let clean = contactWhatsapp.trim().replace(/[^0-9+]/g, "");
    if (clean.startsWith("+20")) clean = "0" + clean.slice(3);
    else if (clean.startsWith("20") && clean.length > 10) clean = "0" + clean.slice(2);
    handleInstapayPhoneChange(clean);
  };

  // New Custom Reason Inputs
  const [newReasonEn, setNewReasonEn] = useState("");
  const [newReasonAr, setNewReasonAr] = useState("");

  // Feedback & Modal state
  const [notice, setNotice] = useState<{ type: "success" | "error"; msg: string } | null>(null);
  const [confirmLockModalOpen, setConfirmLockModalOpen] = useState(false);
  const [lockConfirmInput, setLockConfirmInput] = useState("");

  // Sensitive Preview Controller State
  const { theme } = useTheme();
  const [previewTheme, setPreviewTheme] = useState<"light" | "dark">("light");
  const [previewMode, setPreviewMode] = useState<"LOCK_SCREEN" | "NOTIFICATION_BOX">("LOCK_SCREEN");
  const [previewDevice, setPreviewDevice] = useState<"DESKTOP" | "MOBILE">("DESKTOP");
  const [previewLang, setPreviewLang] = useState<"en" | "ar">("ar");

  // Sync preview theme with active CRM theme on mount/change
  React.useEffect(() => {
    if (theme === "light" || theme === "dark") {
      setPreviewTheme(theme);
    }
  }, [theme]);

  // Handlers
  const handleAddPresetReason = (preset: typeof PRESET_REASON_OPTIONS[number]) => {
    const alreadyExists = reasonPoints.some((r) => r.labelEn === preset.labelEn);
    if (alreadyExists) return;
    const newPoint: ReasonPoint = {
      id: Date.now().toString(),
      labelEn: preset.labelEn,
      labelAr: preset.labelAr,
      category: preset.category,
      active: true,
    };
    setReasonPoints([...reasonPoints, newPoint]);
  };

  const handleAddCustomReason = () => {
    if (!newReasonEn.trim() && !newReasonAr.trim()) return;
    const newPoint: ReasonPoint = {
      id: Date.now().toString(),
      labelEn: newReasonEn.trim() || newReasonAr.trim(),
      labelAr: newReasonAr.trim() || newReasonEn.trim(),
      category: "CUSTOM",
      active: true,
    };
    setReasonPoints([...reasonPoints, newPoint]);
    setNewReasonEn("");
    setNewReasonAr("");
  };

  const handleToggleReason = (id: string) => {
    setReasonPoints(
      reasonPoints.map((r) => (r.id === id ? { ...r, active: !r.active } : r))
    );
  };

  const handleRemoveReason = (id: string) => {
    setReasonPoints(reasonPoints.filter((r) => r.id !== id));
  };

  const handleSetQuickPresetHours = (hours: number) => {
    const target = new Date(Date.now() + hours * 60 * 60 * 1000);
    // Format to YYYY-MM-DDTHH:mm for datetime-local
    const pad = (n: number) => String(n).padStart(2, "0");
    const formatted = `${target.getFullYear()}-${pad(target.getMonth() + 1)}-${pad(
      target.getDate()
    )}T${pad(target.getHours())}:${pad(target.getMinutes())}`;
    setLockAt(formatted);
  };

  const handleSaveSettings = () => {
    startTransition(async () => {
      setNotice(null);
      const res = await saveSubscriptionSettingsAction({
        amount,
        currency,
        billingPeriod,
        lockAt: lockAt ? new Date(lockAt).toISOString() : null,
        gracePeriodHours: Number(gracePeriodHours),
        reasonPoints,
        titleEn,
        titleAr,
        messageEn,
        messageAr,
        paymentMethodEn,
        paymentMethodAr,
        paymentDetailsEn,
        paymentDetailsAr,
        contactWhatsapp,
      });

      if (res.success) {
        setNotice({ type: "success", msg: "Subscription configuration successfully saved & active!" });
      } else {
        setNotice({ type: "error", msg: res.error || "Failed to save configuration." });
      }
    });
  };

  const handleImmediateLock = () => {
    startTransition(async () => {
      const res = await triggerImmediateLockAction();
      if (res.success) {
        setIsLocked(true);
        setConfirmLockModalOpen(false);
        setLockConfirmInput("");
        setNotice({
          type: "success",
          msg: "SYSTEM IS NOW LOCKED for all Super Admins, Sales, and Staff accounts! Dev Admin remains active.",
        });
      } else {
        setNotice({ type: "error", msg: res.error || "Failed to trigger lockout." });
      }
    });
  };

  const handleUnlockSystem = () => {
    startTransition(async () => {
      const res = await unlockSystemAction(false);
      if (res.success) {
        setIsLocked(false);
        setNotice({ type: "success", msg: "System unlocked successfully! Normal access restored." });
      } else {
        setNotice({ type: "error", msg: res.error || "Failed to unlock system." });
      }
    });
  };

  return (
    <div className="flex flex-col gap-8 pb-16">
      {/* Page Title & Status Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-line pb-6">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#D4AF37]/10 border border-[#D4AF37]/20 flex items-center justify-center text-[var(--crm-accent)] shadow-inner">
              <Lock size={20} />
            </div>
            <div>
              <h1 className="font-serif-lux text-3xl sm:text-4xl font-bold text-ink flex items-center gap-2">
                Dev Admin Subscription Control
                <span className="text-[10px] font-sans font-bold px-2 py-0.5 rounded-full bg-[#D4AF37]/20 text-[var(--crm-accent)] border border-[#D4AF37]/30">
                  Shadow Module
                </span>
              </h1>
              <p className="text-xs text-muted font-sans mt-0.5">
                Schedule system lockouts, specify custom prices with justification breakdown, and live preview alerts.
              </p>
            </div>
          </div>
        </div>

        {/* Current State Badges & Emergency Buttons */}
        <div className="flex items-center gap-2.5 flex-wrap">
          {isLocked ? (
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-sans font-bold">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping" />
              <span>SYSTEM LOCKED</span>
            </div>
          ) : lockAt ? (
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-sans font-bold">
              <Clock size={14} className="animate-pulse" />
              <span>LOCK SCHEDULED</span>
            </div>
          ) : (
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-sans font-bold">
              <CheckCircle2 size={14} />
              <span>SYSTEM ACTIVE & UNLOCKED</span>
            </div>
          )}

          {isLocked ? (
            <button
              type="button"
              onClick={handleUnlockSystem}
              disabled={isPending}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#D4AF37] hover:bg-[#DEC164] text-[#0B1428] text-xs font-sans font-bold shadow-md transition-all active:scale-95"
            >
              <Unlock size={14} />
              <span>Unlock System</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmLockModalOpen(true)}
              disabled={isPending}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-600/90 hover:bg-rose-600 text-white text-xs font-sans font-bold shadow-md shadow-rose-900/30 transition-all active:scale-95"
            >
              <Flame size={14} />
              <span>Emergency Lock Now</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleSaveSettings}
            disabled={isPending}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#D4AF37] hover:bg-[#DEC164] text-[#0B1428] text-xs font-sans font-bold shadow-md shadow-[#D4AF37]/20 transition-all active:scale-95"
          >
            <Save size={14} />
            <span>{isPending ? "Saving..." : "Save Config"}</span>
          </button>
        </div>
      </div>

      {/* Notice Banner */}
      {notice && (
        <div
          className={`p-4 rounded-2xl border text-xs font-sans flex items-center justify-between gap-3 animate-fadeIn ${
            notice.type === "success"
              ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
              : "bg-rose-500/10 border-rose-500/30 text-rose-300"
          }`}
        >
          <div className="flex items-center gap-2.5">
            {notice.type === "success" ? <CheckCircle2 size={16} /> : <AlertTriangle size={16} />}
            <span>{notice.msg}</span>
          </div>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="opacity-60 hover:opacity-100 text-xs"
          >
            ✕
          </button>
        </div>
      )}

      {/* Main Two-Column Master Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* ========================================================= */}
        {/* LEFT COLUMN: Controls & Configurations (7 cols)          */}
        {/* ========================================================= */}
        <div className="lg:col-span-6 xl:col-span-5 flex flex-col gap-6">
          
          {/* 1. Timing & Scheduler Section */}
          <div className="rounded-2xl border border-line bg-surface p-5 shadow-sm flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <span className="text-xs font-sans font-bold uppercase tracking-wider text-ink flex items-center gap-2">
                <Calendar size={14} className="text-[var(--crm-accent)]" />
                1. System Lockout Schedule
              </span>
              {lockAt && (
                <button
                  type="button"
                  onClick={() => setLockAt("")}
                  className="text-[10px] font-sans text-rose-400 hover:underline"
                >
                  Clear Date
                </button>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-muted font-sans">
                Choose Date & Time to Lock Site for All Users:
              </label>
              <input
                type="datetime-local"
                value={lockAt}
                onChange={(e) => setLockAt(e.target.value)}
                className="w-full bg-elevated border border-line rounded-xl px-3.5 py-2.5 text-xs font-sans text-ink focus:outline-none focus:border-[#D4AF37] transition-colors"
              />
            </div>

            {/* Quick Presets */}
            <div className="flex flex-col gap-1.5 pt-1">
              <span className="text-[11px] text-muted font-sans">Quick Scheduling Presets:</span>
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={() => handleSetQuickPresetHours(24)}
                  className="px-2.5 py-1.5 rounded-lg bg-chip hover:bg-elevated border border-line text-[11px] font-sans text-ink transition-colors"
                >
                  +24 Hours
                </button>
                <button
                  type="button"
                  onClick={() => handleSetQuickPresetHours(48)}
                  className="px-2.5 py-1.5 rounded-lg bg-chip hover:bg-elevated border border-line text-[11px] font-sans text-ink transition-colors"
                >
                  +48 Hours
                </button>
                <button
                  type="button"
                  onClick={() => handleSetQuickPresetHours(168)}
                  className="px-2.5 py-1.5 rounded-lg bg-chip hover:bg-elevated border border-line text-[11px] font-sans text-ink transition-colors"
                >
                  +7 Days
                </button>
              </div>
            </div>
          </div>

          {/* 2. Subscription Amount & Currency */}
          <div className="rounded-2xl border border-line bg-surface p-5 shadow-sm flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <span className="text-xs font-sans font-bold uppercase tracking-wider text-ink flex items-center gap-2">
                <DollarSign size={14} className="text-emerald-400" />
                2. Subscription Price & Billing
              </span>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="col-span-2 flex flex-col gap-1.5">
                <label className="text-xs text-muted font-sans">Subscription Amount:</label>
                <input
                  type="text"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="e.g. 15000"
                  className="w-full bg-elevated border border-line rounded-xl px-3.5 py-2.5 text-sm font-sans font-bold text-ink focus:outline-none focus:border-[#D4AF37] transition-colors"
                />
              </div>

              <div className="col-span-1 flex flex-col gap-1.5">
                <label className="text-xs text-muted font-sans">Currency:</label>
                <SkySelect
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className="w-full bg-elevated border border-line rounded-xl px-3 py-2.5 text-xs font-sans text-ink focus:outline-none focus:border-[#D4AF37] transition-colors"
                >
                  <option value="EGP">EGP (ج.م)</option>
                  <option value="USD">USD ($)</option>
                  <option value="SAR">SAR (ر.س)</option>
                  <option value="AED">AED (د.إ)</option>
                  <option value="EUR">EUR (€)</option>
                </SkySelect>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-muted font-sans">Billing Cycle Label:</label>
              <input
                type="text"
                value={billingPeriod}
                onChange={(e) => setBillingPeriod(e.target.value)}
                placeholder="e.g. Annual Maintenance & Infrastructure Renewal"
                className="w-full bg-elevated border border-line rounded-xl px-3.5 py-2 text-xs font-sans text-ink focus:outline-none focus:border-[#D4AF37] transition-colors"
              />
            </div>
          </div>

          {/* 3. "Why This Price" Points Builder */}
          <div className="rounded-2xl border border-line bg-surface p-5 shadow-sm flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <span className="text-xs font-sans font-bold uppercase tracking-wider text-ink flex items-center gap-2">
                <Sparkles size={14} className="text-amber-400" />
                3. "Why This Price" Points & Breakdown
              </span>
              <span className="text-[10px] font-sans text-muted">
                {reasonPoints.filter((r) => r.active).length} Active
              </span>
            </div>

            {/* Presets Dropdown Selector */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-muted font-sans flex items-center gap-1.5">
                <span>Select & Add Architecture Reasons:</span>
              </label>
              <div className="flex items-center gap-2">
                <SkySelect
                  onChange={(e) => {
                    const selected = PRESET_REASON_OPTIONS.find((p) => p.category === e.target.value);
                    if (selected) {
                      handleAddPresetReason(selected);
                      e.target.value = "";
                    }
                  }}
                  defaultValue=""
                  className="flex-1 bg-elevated border border-line rounded-xl px-3 py-2 text-xs font-sans text-ink focus:outline-none focus:border-[#D4AF37] transition-colors"
                >
                  <option value="" disabled>
                    -- Choose Reason to Add to Breakdown --
                  </option>
                  {PRESET_REASON_OPTIONS.map((opt) => (
                    <option key={opt.category} value={opt.category}>
                      {opt.labelEn}
                    </option>
                  ))}
                </SkySelect>
              </div>
            </div>

            {/* Current Active Reasons List */}
            <div className="flex flex-col gap-2 max-h-60 overflow-y-auto pr-1">
              {reasonPoints.map((point) => (
                <div
                  key={point.id}
                  className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-elevated border border-line text-xs"
                >
                  <div className="flex items-center gap-2.5 flex-1 min-w-0">
                    <input
                      type="checkbox"
                      checked={point.active}
                      onChange={() => handleToggleReason(point.id)}
                      className="rounded accent-[#D4AF37] cursor-pointer"
                    />
                    <div className="flex flex-col min-w-0">
                      <span className={`truncate text-xs ${point.active ? "text-ink" : "text-muted line-through"}`}>
                        {point.labelEn}
                      </span>
                      <span className={`text-[11px] truncate opacity-70 ${point.active ? "text-ink" : "text-muted"}`}>
                        {point.labelAr}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleRemoveReason(point.id)}
                    className="p-1 text-muted hover:text-rose-400 transition-colors"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              ))}
            </div>

            {/* Add Custom Point Row */}
            <div className="pt-2 border-t border-line flex flex-col gap-2">
              <span className="text-[11px] text-muted font-sans">Add Custom Cost Point:</span>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  placeholder="Reason in English..."
                  value={newReasonEn}
                  onChange={(e) => setNewReasonEn(e.target.value)}
                  className="bg-elevated border border-line rounded-lg px-2.5 py-1.5 text-xs font-sans text-ink focus:outline-none focus:border-[#D4AF37]"
                />
                <input
                  type="text"
                  dir="rtl"
                  placeholder="سبب التكلفة بالعربية..."
                  value={newReasonAr}
                  onChange={(e) => setNewReasonAr(e.target.value)}
                  className="bg-elevated border border-line rounded-lg px-2.5 py-1.5 text-xs text-ink focus:outline-none focus:border-[#D4AF37]"
                />
              </div>
              <button
                type="button"
                onClick={handleAddCustomReason}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-chip hover:bg-elevated border border-line text-xs font-sans text-ink transition-colors"
              >
                <Plus size={13} />
                <span>Add Bullet Point</span>
              </button>
            </div>
          </div>

          {/* 4. Contact & Payment Settlement Details */}
          <div className="rounded-2xl border border-line bg-surface p-5 shadow-sm flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <span className="text-xs font-sans font-bold uppercase tracking-wider text-ink">
                4. Settlement Details & Instapay Mobile Rail
              </span>
              <span className="text-[10px] font-sans font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                Direct Mobile Number
              </span>
            </div>

            {/* Dev Admin WhatsApp Contact */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-muted font-sans">Dev Admin WhatsApp Contact:</label>
              <input
                type="text"
                value={contactWhatsapp}
                onChange={(e) => setContactWhatsapp(e.target.value)}
                placeholder="+201018102365"
                className="w-full bg-elevated border border-line rounded-xl px-3.5 py-2 text-xs font-sans text-ink focus:outline-none focus:border-[#D4AF37]"
              />
            </div>

            {/* Instapay Phone Number (Primary Settlement Number) */}
            <div className="flex flex-col gap-2 p-3.5 rounded-xl bg-[#D4AF37]/5 border border-[#D4AF37]/25">
              <div className="flex items-center justify-between flex-wrap gap-1">
                <label className="text-xs font-sans font-bold text-[var(--crm-accent)] flex items-center gap-1.5">
                  <span>Instapay Mobile Number (رقم الهاتف المحمول للدفع):</span>
                </label>
                <button
                  type="button"
                  onClick={handleUseWhatsappForInstapay}
                  className="text-[10px] font-sans text-[var(--crm-accent)] hover:text-[var(--crm-accent)] underline font-semibold transition-colors"
                >
                  Use WhatsApp Number ({contactWhatsapp})
                </button>
              </div>
              <input
                type="text"
                value={instapayPhone}
                onChange={(e) => handleInstapayPhoneChange(e.target.value)}
                placeholder="01018102365"
                className="w-full bg-elevated border border-[#D4AF37]/40 rounded-xl px-3.5 py-2 text-sm font-sans font-bold text-[var(--crm-accent)] focus:outline-none focus:border-[#D4AF37]"
              />
              <span className="text-[10px] text-muted font-sans leading-relaxed">
                Typing your phone number automatically updates and synchronizes both English & Arabic Instapay instructions with zero need for IBAN or username.
              </span>
            </div>

            {/* Bilingual Editable Instructions */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
              {/* English Payment Instructions */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] text-muted font-sans flex items-center justify-between">
                  <span>Payment Instructions (EN):</span>
                  <span className="text-[9px] text-[var(--crm-accent)] font-bold">English Preview</span>
                </label>
                <textarea
                  rows={2}
                  value={paymentDetailsEn}
                  onChange={(e) => setPaymentDetailsEn(e.target.value)}
                  className="w-full bg-elevated border border-line rounded-xl px-3 py-2 text-xs font-sans text-ink focus:outline-none focus:border-[#D4AF37]"
                />
              </div>

              {/* Arabic Payment Instructions */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] text-muted font-sans flex items-center justify-between">
                  <span className="text-[9px] text-[var(--crm-accent)] font-bold">المعاينة العربية</span>
                  <span>تعليمات الدفع (بالعربية):</span>
                </label>
                <textarea
                  rows={2}
                  dir="rtl"
                  value={paymentDetailsAr}
                  onChange={(e) => setPaymentDetailsAr(e.target.value)}
                  className="w-full bg-elevated border border-line rounded-xl px-3 py-2 text-xs text-ink focus:outline-none focus:border-[#D4AF37]"
                />
              </div>
            </div>
          </div>
        </div>

        {/* ========================================================= */}
        {/* RIGHT COLUMN: Live Interactive Sensitive Preview (7 cols) */}
        {/* ========================================================= */}
        <div className="lg:col-span-6 xl:col-span-7 flex flex-col gap-4 sticky top-6">
          
          {/* Preview Controller Bar */}
          <div className="rounded-2xl border border-line bg-surface p-4 shadow-sm flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-[#D4AF37]/10 border border-[#D4AF37]/20 flex items-center justify-center text-[var(--crm-accent)]">
                <Eye size={16} />
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-sans font-bold uppercase tracking-wider text-ink">
                  Live Sensitive Preview
                </span>
                <span className="text-[10px] text-muted font-sans">
                  Review the exact alert users see before activating
                </span>
              </div>
            </div>

            {/* Preview Modifiers */}
            <div className="flex flex-wrap items-center gap-2">
              {/* Theme Switch: Light vs Dark */}
              <div className="flex items-center rounded-lg bg-elevated border border-line p-0.5 text-[11px] font-sans">
                <button
                  type="button"
                  onClick={() => setPreviewTheme("light")}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md transition-all ${
                    previewTheme === "light"
                      ? "bg-amber-500 text-white font-bold shadow-xs"
                      : "text-muted hover:text-ink"
                  }`}
                >
                  <Sun size={13} />
                  <span>Light</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewTheme("dark")}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md transition-all ${
                    previewTheme === "dark"
                      ? "bg-[#D4AF37] hover:bg-[#DEC164] text-[#0B1428] font-bold shadow-xs"
                      : "text-muted hover:text-ink"
                  }`}
                >
                  <Moon size={13} />
                  <span>Dark</span>
                </button>
              </div>

              {/* Language Switch */}
              <div className="flex items-center rounded-lg bg-elevated border border-line p-0.5 text-[11px] font-sans">
                <button
                  type="button"
                  onClick={() => setPreviewLang("ar")}
                  className={`px-2.5 py-1 rounded-md transition-all ${
                    previewLang === "ar" ? "bg-[#D4AF37] hover:bg-[#DEC164] text-[#0B1428] font-bold" : "text-muted hover:text-ink"
                  }`}
                >
                  AR
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewLang("en")}
                  className={`px-2.5 py-1 rounded-md transition-all ${
                    previewLang === "en" ? "bg-[#D4AF37] hover:bg-[#DEC164] text-[#0B1428] font-bold" : "text-muted hover:text-ink"
                  }`}
                >
                  EN
                </button>
              </div>

              {/* Mode Switch: Screen vs Banner */}
              <div className="flex items-center rounded-lg bg-elevated border border-line p-0.5 text-[11px] font-sans">
                <button
                  type="button"
                  onClick={() => setPreviewMode("LOCK_SCREEN")}
                  className={`px-2.5 py-1 rounded-md transition-all ${
                    previewMode === "LOCK_SCREEN" ? "bg-[#D4AF37] hover:bg-[#DEC164] text-[#0B1428] font-bold" : "text-muted hover:text-ink"
                  }`}
                >
                  Full Lock
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewMode("NOTIFICATION_BOX")}
                  className={`px-2.5 py-1 rounded-md transition-all ${
                    previewMode === "NOTIFICATION_BOX" ? "bg-[#D4AF37] hover:bg-[#DEC164] text-[#0B1428] font-bold" : "text-muted hover:text-ink"
                  }`}
                >
                  Top Banner
                </button>
              </div>

              {/* Device Viewport: Desktop vs Mobile */}
              <div className="flex items-center rounded-lg bg-elevated border border-line p-0.5 text-[11px] font-sans">
                <button
                  type="button"
                  onClick={() => setPreviewDevice("DESKTOP")}
                  title="Desktop Viewport"
                  className={`p-1.5 rounded-md transition-all ${
                    previewDevice === "DESKTOP" ? "bg-[#D4AF37] hover:bg-[#DEC164] text-[#0B1428]" : "text-muted hover:text-ink"
                  }`}
                >
                  <Monitor size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewDevice("MOBILE")}
                  title="Mobile Viewport"
                  className={`p-1.5 rounded-md transition-all ${
                    previewDevice === "MOBILE" ? "bg-[#D4AF37] hover:bg-[#DEC164] text-[#0B1428]" : "text-muted hover:text-ink"
                  }`}
                >
                  <Smartphone size={14} />
                </button>
              </div>
            </div>
          </div>

          {/* Device Mockup Canvas Container */}
          <div
            data-theme-isolated={previewTheme}
            className={`rounded-3xl border p-3 sm:p-6 shadow-2xl flex items-center justify-center min-h-[580px] overflow-hidden relative transition-colors duration-300 ${
              previewTheme === "light"
                ? "bg-slate-100/90 border-slate-300/80 shadow-slate-300/30"
                : "bg-[#0B1428] border-line shadow-black/80"
            }`}
          >
            <div
              className={`transition-all duration-300 w-full ${
                previewDevice === "MOBILE"
                  ? previewTheme === "light"
                    ? "max-w-[390px] border-[5px] border-slate-300 rounded-[2.5rem] bg-white shadow-2xl overflow-hidden min-h-[640px]"
                    : "max-w-[390px] border-[5px] border-slate-800 rounded-[2.5rem] bg-[#16223D] shadow-[0_0_50px_rgba(0,0,0,0.8)] overflow-hidden min-h-[640px]"
                  : "w-full rounded-2xl overflow-hidden"
              }`}
            >
              {previewMode === "LOCK_SCREEN" ? (
                <LockoutScreen
                  amount={amount}
                  currency={currency}
                  billingPeriod={billingPeriod}
                  titleEn={titleEn}
                  titleAr={titleAr}
                  messageEn={messageEn}
                  messageAr={messageAr}
                  reasonPoints={reasonPoints}
                  paymentMethodEn={paymentMethodEn}
                  paymentMethodAr={paymentMethodAr}
                  paymentDetailsEn={paymentDetailsEn}
                  paymentDetailsAr={paymentDetailsAr}
                  contactWhatsapp={contactWhatsapp}
                  isPreview={true}
                  forcedLanguage={previewLang}
                  forcedTheme={previewTheme}
                />
              ) : (
                <div className="w-full flex flex-col gap-4 p-4">
                  <div
                    className={`text-[11px] font-sans mb-2 text-center ${
                      previewTheme === "light" ? "text-slate-600 font-semibold" : "text-muted"
                    }`}
                  >
                    {previewLang === "ar"
                      ? "محاكاة لوحة تحكم المنصة مع شريط التنبيه النشط:"
                      : "Simulating CRM Dashboard with Active Alert Banner:"}
                  </div>
                  <LockoutWarningBanner
                    amount={amount}
                    currency={currency}
                    lockAt={lockAt}
                    hoursRemaining={14}
                    titleEn={titleEn}
                    titleAr={titleAr}
                    contactWhatsapp={contactWhatsapp}
                    isArabic={previewLang === "ar"}
                    isPreview={true}
                    forcedTheme={previewTheme}
                  />
                  <div
                    className={`h-48 rounded-2xl border flex items-center justify-center text-xs font-sans transition-colors ${
                      previewTheme === "light"
                        ? "bg-white border-slate-200 text-slate-400 shadow-xs"
                        : "bg-white/[0.02] border-white/5 text-white/30"
                    }`}
                  >
                    {previewLang === "ar"
                      ? "[معاينة واجهة النظام الرئيسية - الطلبات والإحصائيات والمحتوى]"
                      : "[CRM Main Interface Preview - Leads, Stats & Content]"}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Sensitive Double-Confirmation Modal for Emergency Lockout */}
      {confirmLockModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-fadeIn">
          <div className="w-full max-w-md rounded-3xl bg-[#16223D] border border-rose-500/30 p-6 sm:p-8 shadow-2xl flex flex-col gap-5 text-white">
            <div className="w-12 h-12 rounded-2xl bg-rose-500/20 border border-rose-500/30 flex items-center justify-center text-rose-400">
              <ShieldAlert size={24} />
            </div>

            <div className="flex flex-col gap-1.5">
              <h3 className="text-lg font-bold tracking-tight text-white">
                Sensitive Action: Immediate System Lockout
              </h3>
              <p className="text-xs text-white/60 leading-relaxed">
                This will immediately lock access for <strong>Super Admins, Sales Agents, and all other team members</strong>. Only your Dev Admin account will retain access.
              </p>
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-[11px] font-sans text-white/50">
                Type <span className="text-rose-400 font-bold">LOCK</span> to confirm:
              </label>
              <input
                type="text"
                value={lockConfirmInput}
                onChange={(e) => setLockConfirmInput(e.target.value.toUpperCase())}
                placeholder="LOCK"
                className="bg-black/50 border border-white/10 rounded-xl px-3.5 py-2 text-sm font-sans font-bold text-center text-rose-400 focus:outline-none focus:border-rose-500"
              />
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setConfirmLockModalOpen(false);
                  setLockConfirmInput("");
                }}
                className="flex-1 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-sans text-white/70 transition-colors"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={lockConfirmInput !== "LOCK" || isPending}
                onClick={handleImmediateLock}
                className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 disabled:opacity-40 text-xs font-sans font-bold text-white shadow-lg shadow-rose-900/40 transition-all active:scale-95"
              >
                Confirm Lock
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
