"use client";

import React, { useState, useEffect } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { useLanguage } from "@/components/LanguageContext";
import type { LeadVolumePoint } from "@/types";

interface LeadVolumeChartProps {
  data: LeadVolumePoint[];
  height?: number;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ value: number; dataKey: string; stroke: string }>;
  label?: string;
  isArabic: boolean;
}

function CustomTooltip({ active, payload, label, isArabic }: CustomTooltipProps) {
  if (!active || !payload || !payload.length) return null;

  return (
    <div className="p-3 rounded-xl bg-surface/95 backdrop-blur-md border border-line shadow-xl text-xs font-sans">
      <div className="text-muted font-semibold pb-1.5 border-b border-line">
        {label}
      </div>
      <div className="pt-2 flex flex-col gap-1.5">
        <div className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-1.5 text-muted">
            <span className="w-2 h-2 rounded-full bg-[#D4AF37]" />
            <span>{isArabic ? "الوارد" : "Intake"}</span>
          </span>
          <span className="font-bold text-ink">{payload[0]?.value || 0}</span>
        </div>
        {payload[1] && (
          <div className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-muted">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              <span>{isArabic ? "المكتمل" : "Completed"}</span>
            </span>
            <span className="font-bold text-emerald-400">{payload[1]?.value || 0}</span>
          </div>
        )}
      </div>
    </div>
  );
}

export default function LeadVolumeChart({ data, height = 280 }: LeadVolumeChartProps) {
  const { t, language } = useLanguage();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isArabic = language === "ar";

  if (!mounted) {
    return (
      <div
        className="w-full rounded-2xl bg-surface border border-line p-6 animate-pulse"
        style={{ height }}
      />
    );
  }

  if (!data || data.length === 0) {
    return (
      <div
        className="w-full rounded-2xl bg-surface border border-line p-6 flex items-center justify-center text-xs text-muted"
        style={{ height }}
      >
        {t.admin.noRequestsYet}
      </div>
    );
  }

  // Format date display for chart axis
  const formattedData = data.map((d) => {
    let formattedLabel = d.date;
    try {
      const dateObj = new Date(d.date);
      formattedLabel = dateObj.toLocaleDateString(isArabic ? "ar-EG" : "en-US", {
        month: "short",
        day: "numeric",
      });
    } catch {
      formattedLabel = d.date;
    }
    return {
      ...d,
      displayDate: formattedLabel,
    };
  });

  return (
    <div className="w-full rounded-2xl bg-surface border border-line p-5 sm:p-6 shadow-sm flex flex-col justify-between">
      <div className="flex items-center justify-between pb-4 border-b border-line mb-4">
        <div>
          <h3 className="text-sm font-sans font-bold uppercase tracking-wider text-ink">
            {t.admin.chartLeadVolume}
          </h3>
          <p className="text-[11px] text-muted font-sans mt-0.5">
            {t.admin.chartLeadVolumeDesc}
          </p>
        </div>
        <div className="flex items-center gap-3 text-[11px] font-sans">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#D4AF37]" />
            <span className="text-muted">{isArabic ? "إجمالي الوارد" : "Total In"}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-emerald-400" />
            <span className="text-muted">{isArabic ? "مكتمل" : "Closed"}</span>
          </div>
        </div>
      </div>

      <div style={{ height, width: "100%" }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={formattedData}
            margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
          >
            <defs>
              <linearGradient id="leadVolumeGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#D4AF37" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#D4AF37" stopOpacity={0.0} />
              </linearGradient>
              <linearGradient id="completedVolumeGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
              </linearGradient>
            </defs>

            <CartesianGrid
              strokeDasharray="3 3"
              stroke="var(--line, rgba(255,255,255,0.06))"
              vertical={false}
            />

            <XAxis
              dataKey="displayDate"
              stroke="var(--muted, rgba(255,255,255,0.4))"
              fontSize={10}
              tickLine={false}
              reversed={isArabic}
            />

            <YAxis
              stroke="var(--muted, rgba(255,255,255,0.4))"
              fontSize={10}
              tickLine={false}
              axisLine={false}
              allowDecimals={false}
              orientation={isArabic ? "right" : "left"}
            />

            <Tooltip
              content={<CustomTooltip isArabic={isArabic} />}
              cursor={{ stroke: "rgba(212,175,55,0.2)", strokeWidth: 1.5 }}
            />

            <Area
              type="monotone"
              dataKey="count"
              stroke="#D4AF37"
              strokeWidth={2.5}
              fillOpacity={1}
              fill="url(#leadVolumeGrad)"
            />

            <Area
              type="monotone"
              dataKey="completed"
              stroke="#10b981"
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#completedVolumeGrad)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
