"use client";

import React from "react";
import { useLanguage } from "@/components/LanguageContext";
import type { CategoryMetric } from "@/types";
import { translateLeadTerm } from "@/lib/translate-lead";

interface TopIndustriesChartProps {
  data: CategoryMetric[];
}

export default function TopIndustriesChart({ data }: TopIndustriesChartProps) {
  const { t, language } = useLanguage();
  const isArabic = language === "ar";
  const maxCount = Math.max(...data.map((d) => d.count), 1);

  return (
    <div className="w-full rounded-2xl bg-surface border border-line p-5 sm:p-6 shadow-sm flex flex-col justify-between">
      <div className="pb-4 border-b border-line mb-3">
        <h3 className="text-sm font-sans font-bold uppercase tracking-wider text-ink">
          {t.admin.chartIndustries}
        </h3>
        <p className="text-[11px] text-muted font-sans mt-0.5">
          {t.admin.chartIndustriesDesc}
        </p>
      </div>

      {data.length === 0 ? (
        <div className="p-8 text-center text-xs text-muted">
          {t.admin.noRequestsYet}
        </div>
      ) : (
        <div className="flex flex-col gap-3 py-1">
          {data.map((item, idx) => {
            const widthPercent = Math.max(6, Math.round((item.count / maxCount) * 100));

            return (
              <div key={item.key || idx} className="flex flex-col gap-1 text-xs">
                <div className="flex items-center justify-between font-sans text-[11px]">
                  <span className="font-semibold text-ink truncate pr-2">
                    {translateLeadTerm(item.name, isArabic)}
                  </span>
                  <span className="text-muted shrink-0">
                    <strong className="text-ink">{item.count}</strong>{" "}
                    <span className="text-[10px] text-muted">({item.percent}%)</span>
                  </span>
                </div>

                <div className="w-full h-2 rounded-full bg-chip overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#D4AF37] to-[#3367E0] transition-all duration-700 ease-out"
                    style={{ width: `${widthPercent}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
