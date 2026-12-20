"use client";

import React, { useState, useEffect } from "react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import { useLanguage } from "@/components/LanguageContext";
import type { CategoryMetric } from "@/types";
import { translateLeadSource } from "@/lib/translate-lead";

interface SourceDonutChartProps {
  data: CategoryMetric[];
}

const COLORS = ["#D4AF37", "#10b981", "#8b5cf6", "#f59e0b"];

export default function SourceDonutChart({ data }: SourceDonutChartProps) {
  const { t, language } = useLanguage();
  const isArabic = language === "ar";
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const total = data.reduce((acc, curr) => acc + curr.count, 0);

  const formattedData = data.map((d) => ({
    ...d,
    displayName: translateLeadSource(d.key, isArabic) || d.name,
  }));

  if (!mounted) {
    return (
      <div className="w-full h-72 rounded-2xl bg-surface border border-line p-6 animate-pulse" />
    );
  }

  return (
    <div className="w-full rounded-2xl bg-surface border border-line p-5 sm:p-6 shadow-sm flex flex-col justify-between">
      <div className="pb-4 border-b border-line mb-3">
        <h3 className="text-sm font-sans font-bold uppercase tracking-wider text-ink">
          {t.admin.chartSources}
        </h3>
        <p className="text-[11px] text-muted font-sans mt-0.5">
          {t.admin.chartSourcesDesc}
        </p>
      </div>

      <div className="relative flex items-center justify-center h-48">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={formattedData}
              cx="50%"
              cy="50%"
              innerRadius={55}
              outerRadius={80}
              paddingAngle={4}
              dataKey="count"
            >
              {formattedData.map((_, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={COLORS[index % COLORS.length]}
                  stroke="var(--bg-surface, #05060b)"
                  strokeWidth={2}
                />
              ))}
            </Pie>
            <Tooltip
              content={({ active, payload }) => {
                if (!active || !payload || !payload.length) return null;
                const p = payload[0];
                return (
                  <div className="p-2.5 rounded-xl bg-surface/95 backdrop-blur-md border border-line shadow-xl text-xs font-sans">
                    <span className="font-semibold text-ink">{p.name}: </span>
                    <strong className="text-[var(--crm-accent)]">{p.value}</strong>
                  </div>
                );
              }}
            />
          </PieChart>
        </ResponsiveContainer>

        {/* Center Total Count Overlay */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-2xl font-sans font-extrabold text-ink">{total}</span>
          <span className="text-[9px] font-sans uppercase tracking-widest text-muted">
            {t.admin.kpiTotalLeads}
          </span>
        </div>
      </div>

      {/* Legend & Breakdown List */}
      <div className="flex flex-col gap-2 pt-2 border-t border-line">
        {formattedData.map((item, idx) => (
          <div
            key={item.key}
            className="flex items-center justify-between text-xs font-sans"
          >
            <div className="flex items-center gap-2 truncate">
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: COLORS[idx % COLORS.length] }}
              />
              <span className="text-muted truncate">{item.displayName}</span>
            </div>
            <div className="flex items-center gap-2 font-bold text-ink shrink-0">
              <span>{item.count}</span>
              <span className="text-[10px] text-muted font-normal">
                ({item.percent}%)
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
