"use client";

import React from "react";
import type { LeadPriority } from "@/types";
import { useLanguage } from "@/components/LanguageContext";

interface PriorityBadgeProps {
  priority: LeadPriority | string;
  size?: "sm" | "md";
}

const priorityColorConfig: Record<
  string,
  { bg: string; text: string; border: string; dot: string }
> = {
  LOW: {
    bg: "bg-zinc-500/10",
    text: "text-zinc-700 dark:text-zinc-400",
    border: "border-zinc-500/20",
    dot: "bg-zinc-500",
  },
  NORMAL: {
    bg: "bg-blue-500/10",
    text: "text-blue-700 dark:text-blue-400",
    border: "border-blue-500/20",
    dot: "bg-blue-500",
  },
  HIGH: {
    bg: "bg-amber-500/10",
    text: "text-amber-700 dark:text-amber-400",
    border: "border-amber-500/20",
    dot: "bg-amber-500",
  },
  URGENT: {
    bg: "bg-red-500/10",
    text: "text-red-700 dark:text-red-400",
    border: "border-red-500/30",
    dot: "bg-red-500 animate-pulse",
  },
};

export default function PriorityBadge({ priority, size = "md" }: PriorityBadgeProps) {
  const { t } = useLanguage();

  const colors = priorityColorConfig[priority] || priorityColorConfig.NORMAL;

  const priorityLabelMap: Record<string, string> = {
    LOW: t.admin.priorityLow,
    NORMAL: t.admin.priorityNormal,
    HIGH: t.admin.priorityHigh,
    URGENT: t.admin.priorityUrgent,
  };

  const label = priorityLabelMap[priority] || priority;
  const sizeClass = size === "sm" ? "px-2 py-0.5 text-[10px]" : "px-2.5 py-1 text-xs";

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-mono font-bold tracking-wider rounded-md border ${colors.bg} ${colors.text} ${colors.border} ${sizeClass}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${colors.dot} shrink-0`} />
      {label}
    </span>
  );
}
