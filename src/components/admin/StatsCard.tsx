import React from "react";
import type { LucideIcon } from "lucide-react";

interface StatsCardProps {
  label: string;
  value: number | string;
  icon: LucideIcon;
  color?: "blue" | "purple" | "amber" | "emerald" | "rose" | "zinc";
  description?: string;
}

const colorMap = {
  blue: {
    bg: "bg-[#D4AF37]/10",
    text: "text-[var(--crm-accent)]",
    border: "border-[#D4AF37]/25",
    valueText: "text-ink",
  },
  purple: {
    bg: "bg-purple-500/10",
    text: "text-purple-700 dark:text-purple-400",
    border: "border-purple-500/25",
    valueText: "text-ink",
  },
  amber: {
    bg: "bg-amber-500/10",
    text: "text-amber-700 dark:text-amber-400",
    border: "border-amber-500/25",
    valueText: "text-ink",
  },
  emerald: {
    bg: "bg-emerald-500/10",
    text: "text-emerald-700 dark:text-emerald-400",
    border: "border-emerald-500/25",
    valueText: "text-ink",
  },
  rose: {
    bg: "bg-rose-500/10",
    text: "text-rose-700 dark:text-rose-400",
    border: "border-rose-500/25",
    valueText: "text-rose-700 dark:text-rose-400",
  },
  zinc: {
    bg: "bg-chip",
    text: "text-muted",
    border: "border-line",
    valueText: "text-ink",
  },
};

export default function StatsCard({
  label,
  value,
  icon: Icon,
  color = "blue",
  description,
}: StatsCardProps) {
  const styles = colorMap[color] || colorMap.blue;

  return (
    <div
      className={`p-5 sm:p-6 rounded-2xl bg-surface border ${styles.border} flex flex-col justify-between gap-4 transition-all hover:border-opacity-60 shadow-sm`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-sans font-bold uppercase tracking-wider text-muted">
          {label}
        </span>
        <div
          className={`w-9 h-9 rounded-xl ${styles.bg} ${styles.text} flex items-center justify-center shrink-0`}
        >
          <Icon size={18} />
        </div>
      </div>

      <div className="flex flex-col">
        <span
          className={`text-2xl sm:text-3xl font-sans font-extrabold tracking-tight ${styles.valueText}`}
        >
          {value}
        </span>
        {description && (
          <span className="text-[11px] text-muted mt-1 font-medium">
            {description}
          </span>
        )}
      </div>
    </div>
  );
}
