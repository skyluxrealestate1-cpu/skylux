"use client";

import { translateLeadStatus } from "@/lib/translate-lead";
import React from "react";
import type { LeadStatus } from "@/types";
import { useLanguage } from "@/components/LanguageContext";

interface StatusBadgeProps {
  status: LeadStatus | string;
  size?: "sm" | "md";
}

const statusColorConfig: Record<
  string,
  { bg: string; text: string; border: string }
> = {
  NEW: {
    bg: "bg-blue-500/10",
    text: "text-blue-700 dark:text-blue-400",
    border: "border-blue-500/30",
  },
  CONTACTED: {
    bg: "bg-purple-500/10",
    text: "text-purple-700 dark:text-purple-400",
    border: "border-purple-500/30",
  },
  IN_PROGRESS: {
    bg: "bg-amber-500/10",
    text: "text-amber-700 dark:text-amber-400",
    border: "border-amber-500/30",
  },
  COMPLETED: {
    bg: "bg-emerald-500/10",
    text: "text-emerald-700 dark:text-emerald-400",
    border: "border-emerald-500/30",
  },
  CANCELLED: {
    bg: "bg-rose-500/10",
    text: "text-rose-700 dark:text-rose-400",
    border: "border-rose-500/30",
  },
  ON_HOLD: {
    bg: "bg-zinc-500/10",
    text: "text-zinc-700 dark:text-zinc-400",
    border: "border-zinc-500/30",
  },
};

export default function StatusBadge({ status, size = "md" }: StatusBadgeProps) {
  const { t, language } = useLanguage();

  const colors = statusColorConfig[status] || {
    bg: "bg-zinc-500/10",
    text: "text-zinc-700 dark:text-zinc-400",
    border: "border-zinc-500/30",
  };

  const statusLabelMap: Record<string, string> = {
    NEW: t.admin.statusNew,
    CONTACTED: t.admin.statusContacted,
    IN_PROGRESS: t.admin.statusInProgress,
    COMPLETED: t.admin.statusCompleted,
    CANCELLED: t.admin.statusCancelled,
    ON_HOLD: t.admin.statusOnHold,
  };

  const label = statusLabelMap[status] || translateLeadStatus(status, language === "ar");
  const sizeClass = size === "sm" ? "px-2 py-0.5 text-[10px]" : "px-2.5 py-1 text-xs";

  return (
    <span
      className={`inline-flex items-center font-mono font-bold tracking-wider rounded-md border ${colors.bg} ${colors.text} ${colors.border} ${sizeClass}`}
    >
      {label}
    </span>
  );
}
