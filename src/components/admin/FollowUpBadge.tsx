"use client";

import React from "react";
import { Calendar, AlertCircle, Clock } from "lucide-react";
import { useLanguage } from "@/components/LanguageContext";

interface FollowUpBadgeProps {
  followUpAt?: Date | string | null;
  size?: "sm" | "md";
  showEmpty?: boolean;
}

export function getFollowUpStatus(dateVal: Date | string): {
  status: "overdue" | "today" | "upcoming";
  daysDiff: number;
} {
  const target = new Date(dateVal);
  const now = new Date();

  // Strip time for clean day-level comparison
  const targetMidnight = new Date(target.getFullYear(), target.getMonth(), target.getDate()).getTime();
  const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const oneDayMs = 24 * 60 * 60 * 1000;
  const daysDiff = Math.round((targetMidnight - todayMidnight) / oneDayMs);

  if (daysDiff < 0) {
    return { status: "overdue", daysDiff };
  } else if (daysDiff === 0) {
    return { status: "today", daysDiff: 0 };
  } else {
    return { status: "upcoming", daysDiff };
  }
}

export default function FollowUpBadge({
  followUpAt,
  size = "md",
  showEmpty = false,
}: FollowUpBadgeProps) {
  const { t, language } = useLanguage();
  const isArabic = language === "ar";

  if (!followUpAt) {
    if (!showEmpty) return null;
    return (
      <span
        className={`inline-flex items-center gap-1 font-mono font-bold rounded-lg border border-line bg-chip/40 text-muted ${
          size === "sm" ? "text-[10px] px-1.5 py-0.5" : "text-xs px-2.5 py-1"
        }`}
      >
        <Calendar size={size === "sm" ? 10 : 12} />
        <span>{t.admin.noFollowUp}</span>
      </span>
    );
  }

  const dateObj = new Date(followUpAt);
  const { status, daysDiff } = getFollowUpStatus(dateObj);

  const formattedDate = dateObj.toLocaleDateString(isArabic ? "ar-EG" : "en-US", {
    month: "short",
    day: "numeric",
    year: dateObj.getFullYear() !== new Date().getFullYear() ? "numeric" : undefined,
  });

  if (status === "overdue") {
    const daysAgo = Math.abs(daysDiff);
    const label = isArabic
      ? `متابعة متأخرة (${daysAgo === 1 ? "منذ يوم" : `منذ ${daysAgo} أيام`} • ${formattedDate})`
      : `Overdue (${daysAgo === 1 ? "1d ago" : `${daysAgo}d ago`} • ${formattedDate})`;

    return (
      <span
        className={`inline-flex items-center gap-1.5 font-mono font-bold rounded-lg border border-rose-500/30 bg-rose-500/10 text-rose-400 ${
          size === "sm" ? "text-[10px] px-2 py-0.5" : "text-xs px-2.5 py-1"
        }`}
        title={label}
      >
        <AlertCircle size={size === "sm" ? 11 : 13} className="shrink-0 animate-pulse text-rose-400" />
        <span>{size === "sm" ? (isArabic ? `متأخرة (${formattedDate})` : `Overdue (${formattedDate})`) : label}</span>
      </span>
    );
  }

  if (status === "today") {
    const label = isArabic ? "متابعة مستحقة اليوم" : "Follow-up Due Today";
    return (
      <span
        className={`inline-flex items-center gap-1.5 font-mono font-bold rounded-lg border border-amber-500/30 bg-amber-500/10 text-amber-400 ${
          size === "sm" ? "text-[10px] px-2 py-0.5" : "text-xs px-2.5 py-1"
        }`}
        title={label}
      >
        <Clock size={size === "sm" ? 11 : 13} className="shrink-0 text-amber-400 animate-spin" style={{ animationDuration: "6s" }} />
        <span>{label}</span>
      </span>
    );
  }

  // Upcoming
  const isTomorrow = daysDiff === 1;
  const label = isArabic
    ? isTomorrow
      ? `متابعة غداً (${formattedDate})`
      : `متابعة: ${formattedDate}`
    : isTomorrow
    ? `Tomorrow (${formattedDate})`
    : `Follow-up: ${formattedDate}`;

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-mono font-bold rounded-lg border border-blue-500/30 bg-blue-500/10 text-blue-400 ${
        size === "sm" ? "text-[10px] px-2 py-0.5" : "text-xs px-2.5 py-1"
      }`}
      title={label}
    >
      <Calendar size={size === "sm" ? 11 : 13} className="shrink-0 text-blue-400" />
      <span>{label}</span>
    </span>
  );
}
