"use client";

import React, { useState } from "react";
import {
  Lock,
  CreditCard,
  PhoneCall,
  Copy,
  Check,
  LogOut,
  Server,
  Database,
  Cpu,
  ShieldCheck,
  Headphones,
} from "lucide-react";
import { authClient } from "@/lib/auth/auth-client";
import { useRouter } from "next/navigation";
import { useTheme } from "@/components/ThemeContext";
import type { ReasonPoint } from "@/db/queries/subscription";

interface LockoutScreenProps {
  amount: string;
  currency: string;
  billingPeriod?: string;
  titleEn?: string;
  titleAr?: string;
  messageEn?: string;
  messageAr?: string;
  reasonPoints?: ReasonPoint[];
  paymentMethodEn?: string;
  paymentMethodAr?: string;
  paymentDetailsEn?: string;
  paymentDetailsAr?: string;
  contactWhatsapp?: string;
  isPreview?: boolean;
  forcedLanguage?: "en" | "ar";
  forcedTheme?: "light" | "dark";
}

export default function LockoutScreen({
  amount = "15000",
  currency = "EGP",
  billingPeriod = "Monthly Subscription",
  titleEn = "Platform License Renewal Required",
  titleAr = "تجديد ترخيص النظام مطلوب للاستمرار",
  messageEn = "Your enterprise platform maintenance and infrastructure subscription is due. Please settle the pending invoice to resume operations.",
  messageAr = "انتهت فترة اشتراك البنية التحتية والصيانة للمنصة. يرجى سداد مستحقات التجديد لاستئناف العمل.",
  reasonPoints = [],
  paymentMethodEn = "Instapay / Bank Wire / Cashier",
  paymentMethodAr = "انستاباي / تحويل بنكي / استلام نقدي",
  paymentDetailsEn = "Instapay: dev-team@instapay | IBAN: EG00000000000000000000",
  paymentDetailsAr = "انستاباي: dev-team@instapay | الآيبان: EG00000000000000000000",
  contactWhatsapp = "+201000002026",
  isPreview = false,
  forcedLanguage,
  forcedTheme,
}: LockoutScreenProps) {
  const router = useRouter();
  const { theme } = useTheme();
  const [internalLang, setInternalLang] = useState<"en" | "ar">("ar");
  const [copied, setCopied] = useState(false);

  const activeLang = forcedLanguage || internalLang;
  const isArabic = activeLang === "ar";

  // Resolve theme: forcedTheme overrides system theme for preview simulation
  const effectiveTheme = forcedTheme || theme || "dark";
  const isDark = effectiveTheme === "dark";

  const formattedAmount = (() => {
    try {
      const num = parseFloat(amount.replace(/,/g, ""));
      return isNaN(num) ? amount : num.toLocaleString();
    } catch {
      return amount;
    }
  })();

  const handleCopyPayment = () => {
    const raw = isArabic ? paymentDetailsAr : paymentDetailsEn;
    const phoneMatch = raw?.match(/(01[0-2,5]{1}[0-9]{8}|\+?20[0-9]{10})/);
    const textToCopy = phoneMatch ? phoneMatch[0] : (raw || "");
    if (navigator?.clipboard) {
      navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleLogout = async () => {
    if (isPreview) return;
    try {
      const { createBrowserSupabaseClient } = await import("@/lib/supabase/client");
      const supabase = createBrowserSupabaseClient();
      await supabase.auth.signOut();
    } catch {}
    try {
      await authClient.signOut();
    } catch {}
    router.push("/admin/login");
    router.refresh();
  };

  const cleanWhatsappNumber = contactWhatsapp.replace(/[^0-9]/g, "");
  const whatsappUrl = `https://wa.me/${cleanWhatsappNumber}?text=${encodeURIComponent(
    `Hello, we are contacting you regarding the platform renewal payment (${formattedAmount} ${currency}).`
  )}`;

  const activeReasons = (reasonPoints || []).filter((r) => r.active !== false);

  const getCategoryIcon = (category?: string) => {
    switch (category) {
      case "HOSTING":
        return <Server className={`w-4 h-4 shrink-0 ${isDark ? "text-indigo-400" : "text-indigo-600"}`} />;
      case "DATABASE":
        return <Database className={`w-4 h-4 shrink-0 ${isDark ? "text-cyan-400" : "text-cyan-600"}`} />;
      case "AI_QUOTAS":
        return <Cpu className={`w-4 h-4 shrink-0 ${isDark ? "text-emerald-400" : "text-emerald-600"}`} />;
      case "SECURITY":
        return <ShieldCheck className={`w-4 h-4 shrink-0 ${isDark ? "text-amber-400" : "text-amber-600"}`} />;
      case "SUPPORT":
      default:
        return <Headphones className={`w-4 h-4 shrink-0 ${isDark ? "text-purple-400" : "text-purple-600"}`} />;
    }
  };

  return (
    <div
      dir={isArabic ? "rtl" : "ltr"}
      data-theme-isolated={effectiveTheme}
      style={{
        backgroundColor: isDark ? "#030307" : "#f8fafc",
        color: isDark ? "#ffffff" : "#0f172a",
      }}
      className={`w-full flex items-center justify-center p-4 sm:p-6 md:p-8 relative overflow-hidden select-none font-sans transition-colors duration-300 ${
        isPreview ? "min-h-full py-6" : "min-h-screen"
      }`}
    >
      {/* Ambient background glows */}
      <div
        className={`absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full blur-[140px] pointer-events-none ${
          isDark ? "bg-rose-600/10" : "bg-rose-400/15"
        }`}
      />
      <div
        className={`absolute bottom-10 left-10 w-[400px] h-[400px] rounded-full blur-[120px] pointer-events-none ${
          isDark ? "bg-indigo-600/10" : "bg-indigo-300/15"
        }`}
      />

      {/* Main Container Card */}
      <div
        style={{
          backgroundColor: isDark ? "rgba(10, 10, 18, 0.96)" : "#ffffff",
          borderColor: isDark ? "rgba(244, 63, 94, 0.22)" : "rgba(244, 63, 94, 0.25)",
          boxShadow: isDark
            ? "0 25px 60px -15px rgba(244, 63, 94, 0.15)"
            : "0 20px 50px -10px rgba(244, 63, 94, 0.12), 0 10px 25px rgba(0, 0, 0, 0.05)",
        }}
        className="relative z-10 w-full max-w-2xl backdrop-blur-2xl border rounded-3xl p-6 sm:p-8 md:p-10 flex flex-col gap-6 transition-all duration-300"
      >
        {/* Top Header Row with status badge and language switcher */}
        <div
          style={{ borderColor: isDark ? "rgba(255, 255, 255, 0.08)" : "#e2e8f0" }}
          className="flex items-center justify-between gap-4 border-b pb-5"
        >
          <div
            style={{
              backgroundColor: isDark ? "rgba(244, 63, 94, 0.1)" : "#fff1f2",
              borderColor: isDark ? "rgba(244, 63, 94, 0.3)" : "#fecdd3",
              color: isDark ? "#fb7185" : "#e11d48",
            }}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-mono font-bold"
          >
            <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
            <span>{isArabic ? "النظام مقفل مؤقتاً" : "Platform Access Suspended"}</span>
          </div>

          {!forcedLanguage && (
            <div
              style={{
                backgroundColor: isDark ? "rgba(255, 255, 255, 0.05)" : "#f1f5f9",
                borderColor: isDark ? "rgba(255, 255, 255, 0.1)" : "#cbd5e1",
              }}
              className="flex items-center rounded-lg border p-1 text-[11px] font-mono"
            >
              <button
                type="button"
                onClick={() => setInternalLang("ar")}
                style={{
                  backgroundColor: isArabic ? (isDark ? "rgba(244, 63, 94, 0.25)" : "#e11d48") : "transparent",
                  color: isArabic ? (isDark ? "#fda4af" : "#ffffff") : (isDark ? "rgba(255, 255, 255, 0.6)" : "#475569"),
                }}
                className="px-2.5 py-1 rounded-md transition-all font-semibold"
              >
                العربية
              </button>
              <button
                type="button"
                onClick={() => setInternalLang("en")}
                style={{
                  backgroundColor: !isArabic ? (isDark ? "rgba(244, 63, 94, 0.25)" : "#e11d48") : "transparent",
                  color: !isArabic ? (isDark ? "#fda4af" : "#ffffff") : (isDark ? "rgba(255, 255, 255, 0.6)" : "#475569"),
                }}
                className="px-2.5 py-1 rounded-md transition-all font-semibold"
              >
                English
              </button>
            </div>
          )}
        </div>

        {/* Lock Icon & Title */}
        <div className="flex flex-col items-center text-center gap-3">
          <div
            style={{
              background: isDark
                ? "linear-gradient(135deg, rgba(244,63,94,0.2) 0%, rgba(99,102,241,0.15) 100%)"
                : "linear-gradient(135deg, rgba(244,63,94,0.12) 0%, rgba(99,102,241,0.08) 100%)",
              borderColor: isDark ? "rgba(244, 63, 94, 0.3)" : "rgba(244, 63, 94, 0.3)",
              boxShadow: isDark
                ? "0 0 30px rgba(244,63,94,0.25)"
                : "0 0 25px rgba(244,63,94,0.15)",
            }}
            className="w-16 h-16 rounded-2xl border flex items-center justify-center"
          >
            <Lock className={`w-8 h-8 ${isDark ? "text-rose-400" : "text-rose-600"} animate-pulse`} />
          </div>

          <h1
            style={{ color: isDark ? "#ffffff" : "#0f172a" }}
            className="text-xl sm:text-2xl font-bold tracking-tight mt-1"
          >
            {isArabic ? titleAr : titleEn}
          </h1>

          <p
            style={{ color: isDark ? "rgba(255, 255, 255, 0.75)" : "#334155" }}
            className="text-xs sm:text-sm max-w-lg leading-relaxed font-normal"
          >
            {isArabic ? messageAr : messageEn}
          </p>
        </div>

        {/* Pricing Banner Box */}
        <div
          style={{
            background: isDark
              ? "linear-gradient(135deg, rgba(255,255,255,0.04) 0%, rgba(255,255,255,0.01) 100%)"
              : "linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)",
            borderColor: isDark ? "rgba(255, 255, 255, 0.1)" : "#e2e8f0",
          }}
          className="relative overflow-hidden rounded-2xl border p-5 flex flex-col sm:flex-row items-center justify-between gap-4"
        >
          <div className="flex flex-col items-center sm:items-start text-center sm:text-left rtl:sm:text-right">
            <span
              style={{ color: isDark ? "rgba(255, 255, 255, 0.55)" : "#64748b" }}
              className="text-[11px] font-mono uppercase tracking-wider font-semibold"
            >
              {isArabic ? "قيمة تجديد الاشتراك" : "Subscription Renewal Fee"}
            </span>
            <div className="flex items-baseline gap-2 mt-1">
              <span
                style={{ color: isDark ? "#ffffff" : "#0f172a" }}
                className="text-3xl sm:text-4xl font-extrabold font-mono tracking-tight tabular-nums"
              >
                {formattedAmount}
              </span>
              <span
                style={{ color: isDark ? "#fb7185" : "#e11d48" }}
                className="text-sm sm:text-base font-bold font-mono"
              >
                {currency}
              </span>
            </div>
            <span
              style={{ color: isDark ? "rgba(255, 255, 255, 0.45)" : "#64748b" }}
              className="text-[11px] font-mono mt-0.5"
            >
              {billingPeriod}
            </span>
          </div>

          <div className="w-full sm:w-auto flex flex-col items-center sm:items-end">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-medium text-xs shadow-lg shadow-emerald-600/25 active:scale-95 transition-all"
            >
              <PhoneCall className="w-4 h-4" />
              <span>{isArabic ? "سداد الآن / تواصل واتساب" : "Settle Now via WhatsApp"}</span>
            </a>
          </div>
        </div>

        {/* Price Breakdown / Why this price list */}
        {activeReasons.length > 0 && (
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <span
                style={{ color: isDark ? "rgba(255, 255, 255, 0.55)" : "#475569" }}
                className="text-xs font-mono uppercase tracking-wider font-semibold"
              >
                {isArabic ? "بنود التكلفة والخدمات المشمولة:" : "Included Services & Architecture Breakdown:"}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {activeReasons.map((point) => (
                <div
                  key={point.id}
                  style={{
                    backgroundColor: isDark ? "rgba(255, 255, 255, 0.03)" : "#f8fafc",
                    borderColor: isDark ? "rgba(255, 255, 255, 0.08)" : "#e2e8f0",
                  }}
                  className="flex items-start gap-2.5 p-3 rounded-xl border transition-colors shadow-xs"
                >
                  <div className="mt-0.5">{getCategoryIcon(point.category)}</div>
                  <span
                    style={{ color: isDark ? "#e2e8f0" : "#1e293b" }}
                    className="text-xs font-medium leading-snug"
                  >
                    {isArabic ? point.labelAr : point.labelEn}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Payment Settlement Instructions */}
        <div
          style={{
            backgroundColor: isDark ? "rgba(255, 255, 255, 0.03)" : "#f8fafc",
            borderColor: isDark ? "rgba(255, 255, 255, 0.08)" : "#e2e8f0",
          }}
          className="flex flex-col gap-2 p-4 rounded-2xl border shadow-xs"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CreditCard className={`w-4 h-4 ${isDark ? "text-indigo-400" : "text-indigo-600"}`} />
              <span
                style={{ color: isDark ? "#f1f5f9" : "#0f172a" }}
                className="text-xs font-bold"
              >
                {isArabic ? paymentMethodAr : paymentMethodEn}
              </span>
            </div>

            <button
              type="button"
              onClick={handleCopyPayment}
              style={{
                backgroundColor: isDark ? "rgba(255, 255, 255, 0.06)" : "#ffffff",
                borderColor: isDark ? "rgba(255, 255, 255, 0.1)" : "#cbd5e1",
                color: isDark ? "#e2e8f0" : "#334155",
              }}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-[11px] font-mono transition-all active:scale-95 shadow-xs"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-500" />
                  <span className="text-emerald-500 font-bold">{isArabic ? "تم نسخ الرقم" : "Copied"}</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>{isArabic ? "نسخ الرقم" : "Copy Number"}</span>
                </>
              )}
            </button>
          </div>

          <p
            style={{
              backgroundColor: isDark ? "rgba(0, 0, 0, 0.6)" : "#ffffff",
              borderColor: isDark ? "rgba(255, 255, 255, 0.08)" : "#cbd5e1",
              color: isDark ? "#cbd5e1" : "#0f172a",
            }}
            className="text-xs font-mono break-all select-text p-2.5 rounded-lg border mt-1 leading-relaxed"
          >
            {isArabic ? paymentDetailsAr : paymentDetailsEn}
          </p>
        </div>

        {/* Footer Actions */}
        <div
          style={{ borderColor: isDark ? "rgba(255, 255, 255, 0.08)" : "#e2e8f0" }}
          className="flex items-center justify-between pt-2 border-t text-xs"
        >
          <span style={{ color: isDark ? "rgba(255, 255, 255, 0.5)" : "#64748b" }}>
            {isArabic ? "لإلغاء القفل يرجى تأكيد التحويل المالي." : "Access will restore automatically once payment is confirmed."}
          </span>

          {!isPreview && (
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 text-rose-500 hover:text-rose-600 font-mono text-xs font-semibold transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{isArabic ? "تسجيل الخروج" : "Sign Out"}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
