"use client";

import { translateLeadStatus } from "@/lib/translate-lead";
import React from "react";
import { useLanguage } from "@/components/LanguageContext";
import type { CategoryMetric } from "@/types";

interface StatusFunnelChartProps {
  data: CategoryMetric[];
}

const statusColorConfig: Record<string, { bar: string; text: string }> = {
  NEW: { bar: "bg-[#D4AF37]", text: "text-[var(--crm-accent)]" },
  CONTACTED: { bar: "bg-purple-500", text: "text-purple-400" },
  IN_PROGRESS: { bar: "bg-amber-500", text: "text-amber-400" },
  COMPLETED: { bar: "bg-emerald-500", text: "text-emerald-400" },
  ON_HOLD: { bar: "bg-zinc-500", text: "text-zinc-400" },
  CANCELLED: { bar: "bg-rose-500", text: "text-rose-400" },
};

export default function StatusFunnelChart({ data }: StatusFunnelChartProps) {
  const { t, language } = useLanguage();

  const statusLabelMap: Record<string, string> = {
    NEW: t.admin.statusNew,
    CONTACTED: t.admin.statusContacted,
    IN_PROGRESS: t.admin.statusInProgress,
    COMPLETED: t.admin.statusCompleted,
    CANCELLED: t.admin.statusCancelled,
    ON_HOLD: t.admin.statusOnHold,
  };

  // Expected operational stage order
  const order = ["NEW", "CONTACTED", "IN_PROGRESS", "COMPLETED", "ON_HOLD", "CANCELLED"];
  const sortedData = [...data].sort(
    (a, b) => order.indexOf(a.key) - order.indexOf(b.key)
  );

  const maxCount = Math.max(...data.map((d) => d.count), 1);

  return (
    <div className="w-full rounded-2xl bg-surface border border-line p-5 sm:p-6 shadow-sm flex flex-col justify-between">
      <div className="pb-4 border-b border-line mb-4">
        <h3 className="text-sm font-sans font-bold uppercase tracking-wider text-ink">
          {t.admin.chartStatusFunnel}
        </h3>
        <p className="text-[11px] text-muted font-sans mt-0.5">
          {t.admin.chartStatusFunnelDesc}
        </p>
      </div>

      <div className="flex flex-col gap-3 py-1">
        {sortedData.map((item) => {
          const colors = statusColorConfig[item.key] || {
            bar: "bg-[#D4AF37]",
            text: "text-[var(--crm-accent)]",
          };
          const label = statusLabelMap[item.key] || translateLeadStatus(item.key, language === "ar");
          const widthPercent = Math.max(8, Math.round((item.count / maxCount) * 100));

          return (
            <div key={item.key} className="flex flex-col gap-1 text-xs">
              <div className="flex items-center justify-between font-sans text-[11px]">
                <span className="font-semibold text-ink">{label}</span>
                <span className="text-muted">
                  <strong className={colors.text}>{item.count}</strong>{" "}
                  <span className="text-[10px] opacity-70">({item.percent}%)</span>
                </span>
              </div>

              {/* Funnel Progress Track */}
              <div className="w-full h-2.5 rounded-full bg-chip overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-700 ease-out ${colors.bar}`}
                  style={{ width: `${widthPercent}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
