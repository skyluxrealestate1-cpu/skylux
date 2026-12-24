"use client";

import React from "react";
import type { LeadStatus } from "@/types";
import { useLanguage } from "@/components/LanguageContext";
import { getSkyLuxStageDef } from "@/lib/skylux-stages";

interface StatusBadgeProps {
  status: LeadStatus | string;
  size?: "sm" | "md";
}

const stageStyleConfig: Record<
  string,
  { bg: string; text: string; border: string }
> = {
  NEW: {
    bg: "bg-blue-500/10",
    text: "text-blue-700 dark:text-blue-300",
    border: "border-blue-500/30",
  },
  CONTACTED: {
    bg: "bg-indigo-500/10",
    text: "text-indigo-700 dark:text-indigo-300",
    border: "border-indigo-500/30",
  },
  QUALIFIED: {
    bg: "bg-[#D4AF37]/15",
    text: "text-[#7E6418] dark:text-[#F0DCA0]",
    border: "border-[#D4AF37]/40",
  },
  SITE_VISIT_BOOKED: {
    bg: "bg-purple-500/10",
    text: "text-purple-700 dark:text-purple-300",
    border: "border-purple-500/30",
  },
  OFFER_EOI: {
    bg: "bg-amber-500/15",
    text: "text-amber-800 dark:text-amber-300",
    border: "border-amber-500/35",
  },
  RESERVED: {
    bg: "bg-[#0B1428]/10 dark:bg-[#D4AF37]/20",
    text: "text-[#0B1428] dark:text-[#F0DCA0]",
    border: "border-[#D4AF37]/45",
  },
  CONTRACT_SIGNED: {
    bg: "bg-emerald-500/12",
    text: "text-emerald-800 dark:text-emerald-300",
    border: "border-emerald-500/35",
  },
  COMMISSION_COLLECTED: {
    bg: "bg-[#2F6B3A]/15 dark:bg-[#2F6B3A]/30",
    text: "text-[#2F6B3A] dark:text-[#A7F3D0]",
    border: "border-[#2F6B3A]/40",
  },
  LOST: {
    bg: "bg-[#9A2F2F]/12 dark:bg-[#9A2F2F]/25",
    text: "text-[#9A2F2F] dark:text-[#FCA5A5]",
    border: "border-[#9A2F2F]/35",
  },
};

export default function StatusBadge({ status, size = "md" }: StatusBadgeProps) {
  const { language } = useLanguage();
  const isAr = language === "ar";
  const def = getSkyLuxStageDef(status);
  const colors = stageStyleConfig[def.code] || stageStyleConfig.NEW;
  const label = isAr ? def.labelAr : def.labelEn;
  const sizeClass = size === "sm" ? "px-2 py-0.5 text-[10px]" : "px-2.5 py-1 text-xs";

  return (
    <span
      className={`inline-flex items-center font-sans font-bold tracking-wide rounded-md border ${colors.bg} ${colors.text} ${colors.border} ${sizeClass}`}
    >
      {label}
    </span>
  );
}
