"use client";

import React from "react";
import { AlertTriangle, Clock, PhoneCall } from "lucide-react";
import { useTheme } from "@/components/ThemeContext";

interface LockoutWarningBannerProps {
  amount: string;
  currency: string;
  lockAt?: string | null;
  hoursRemaining?: number | null;
  titleEn?: string;
  titleAr?: string;
  contactWhatsapp?: string;
  isArabic?: boolean;
  isPreview?: boolean;
  forcedTheme?: "light" | "dark";
}

export default function LockoutWarningBanner({
  amount = "15000",
  currency = "EGP",
  lockAt,
  hoursRemaining,
  titleEn = "Platform Maintenance Subscription Due",
  titleAr = "تنبيه: اشتراك صيانة وترخيص المنصة مستحق",
  contactWhatsapp = "+201000002026",
  isArabic = false,
  isPreview = false,
  forcedTheme,
}: LockoutWarningBannerProps) {
  const { theme } = useTheme();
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

  const cleanWhatsappNumber = contactWhatsapp.replace(/[^0-9]/g, "");
  const whatsappUrl = `https://wa.me/${cleanWhatsappNumber}?text=${encodeURIComponent(
    `Hello, contacting regarding the scheduled platform subscription renewal (${formattedAmount} ${currency}).`
  )}`;

  return (
    <div
      dir={isArabic ? "rtl" : "ltr"}
      data-theme-isolated={effectiveTheme}
      style={{
        backgroundColor: isDark ? "rgba(245, 158, 11, 0.12)" : "#fffbeb",
        borderColor: isDark ? "rgba(245, 158, 11, 0.3)" : "#fde68a",
        color: isDark ? "#ffffff" : "#1e293b",
      }}
      className="w-full border-b px-4 py-3 shadow-md backdrop-blur-md relative z-40 transition-colors"
    >
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
        {/* Left Side: Alert icon & Title */}
        <div className="flex items-center gap-3">
          <div
            style={{
              backgroundColor: isDark ? "rgba(245, 158, 11, 0.2)" : "#fef3c7",
              borderColor: isDark ? "rgba(245, 158, 11, 0.4)" : "#fcd34d",
              color: isDark ? "#fbbf24" : "#b45309",
            }}
            className="w-8 h-8 rounded-lg border flex items-center justify-center shrink-0"
          >
            <AlertTriangle className="w-4 h-4 animate-pulse" />
          </div>

          <div className="flex flex-col">
            <span
              style={{ color: isDark ? "#fcd34d" : "#78350f" }}
              className="font-bold text-xs sm:text-sm"
            >
              {isArabic ? titleAr : titleEn}
            </span>
            <span
              style={{ color: isDark ? "rgba(255, 255, 255, 0.7)" : "#64748b" }}
              className="text-[11px] font-mono flex items-center gap-1.5 mt-0.5"
            >
              <Clock
                className="w-3 h-3"
                style={{ color: isDark ? "#fbbf24" : "#d97706" }}
              />
              {hoursRemaining !== null && hoursRemaining !== undefined ? (
                isArabic ? (
                  `سيتم قفل النظام تلقائياً خلال ${hoursRemaining} ساعة`
                ) : (
                  `Platform will lock automatically in ${hoursRemaining} hours`
                )
              ) : lockAt ? (
                isArabic ? (
                  `تاريخ القفل المجدول: ${new Date(lockAt).toLocaleString("ar-EG")}`
                ) : (
                  `Scheduled lockout: ${new Date(lockAt).toLocaleString("en-US")}`
                )
              ) : isArabic ? (
                "مطلوب سداد التجديد لتجنب توقف المنصة"
              ) : (
                "Renewal required to avoid platform suspension"
              )}
            </span>
          </div>
        </div>

        {/* Right Side: Fee & WhatsApp Settlement CTA */}
        <div className="flex items-center gap-3 shrink-0 w-full sm:w-auto justify-between sm:justify-end">
          <div
            style={{
              backgroundColor: isDark ? "rgba(0, 0, 0, 0.45)" : "#ffffff",
              borderColor: isDark ? "rgba(245, 158, 11, 0.25)" : "#fde68a",
            }}
            className="flex items-baseline gap-1.5 font-mono px-3 py-1.5 rounded-lg border shadow-xs"
          >
            <span
              style={{ color: isDark ? "rgba(255, 255, 255, 0.5)" : "#94a3b8" }}
              className="text-[10px] uppercase font-semibold"
            >
              {isArabic ? "المستحق:" : "Fee:"}
            </span>
            <span
              style={{ color: isDark ? "#fcd34d" : "#b45309" }}
              className="font-bold text-xs sm:text-sm"
            >
              {formattedAmount}
            </span>
            <span
              style={{ color: isDark ? "#fbbf24" : "#d97706" }}
              className="text-[10px] font-bold"
            >
              {currency}
            </span>
          </div>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-[11px] shadow-sm transition-all active:scale-95"
          >
            <PhoneCall className="w-3.5 h-3.5" />
            <span>{isArabic ? "سداد الآن" : "Settle Now"}</span>
          </a>
        </div>
      </div>
    </div>
  );
}
