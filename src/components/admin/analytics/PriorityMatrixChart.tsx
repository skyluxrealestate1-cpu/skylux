"use client";

import { translateLeadStatus } from "@/lib/translate-lead";
import React, { useState, useEffect } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { useLanguage } from "@/components/LanguageContext";
import type { PriorityMatrixPoint } from "@/types";

interface PriorityMatrixChartProps {
  data: PriorityMatrixPoint[];
  height?: number;
}

export default function PriorityMatrixChart({
  data,
  height = 250,
}: PriorityMatrixChartProps) {
  const { t, language } = useLanguage();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isArabic = language === "ar";

  const statusMap: Record<string, string> = {
    NEW: t.admin.statusNew,
    CONTACTED: t.admin.statusContacted,
    IN_PROGRESS: t.admin.statusInProgress,
    COMPLETED: t.admin.statusCompleted,
    CANCELLED: t.admin.statusCancelled,
    ON_HOLD: t.admin.statusOnHold,
  };

  const formattedData = data.map((d) => ({
    ...d,
    displayStatus: statusMap[d.statusKey] || translateLeadStatus(d.statusKey, language === "ar"),
  }));

  if (!mounted) {
    return (
      <div
        className="w-full rounded-2xl bg-surface border border-line p-6 animate-pulse"
        style={{ height }}
      />
    );
  }

  return (
    <div className="w-full rounded-2xl bg-surface border border-line p-5 sm:p-6 shadow-sm flex flex-col justify-between">
      <div className="pb-4 border-b border-line mb-3">
        <h3 className="text-sm font-sans font-bold uppercase tracking-wider text-ink">
          {t.admin.chartPriorityMatrix}
        </h3>
        <p className="text-[11px] text-muted font-sans mt-0.5">
          {t.admin.chartPriorityMatrixDesc}
        </p>
      </div>

      <div style={{ height, width: "100%" }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={formattedData}
            margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="var(--line, rgba(255,255,255,0.06))"
              vertical={false}
            />

            <XAxis
              dataKey="displayStatus"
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
              content={({ active, payload, label }) => {
                if (!active || !payload || !payload.length) return null;
                return (
                  <div className="p-3 rounded-xl bg-surface/95 backdrop-blur-md border border-line shadow-xl text-xs font-sans">
                    <div className="font-semibold text-ink pb-1 border-b border-line">
                      {label}
                    </div>
                    <div className="pt-2 flex flex-col gap-1">
                      {payload.map((p, idx) => {
                        const priorityMap: Record<string, string> = {
                          LOW: t.admin.priorityLow,
                          NORMAL: t.admin.priorityNormal,
                          HIGH: t.admin.priorityHigh,
                          URGENT: t.admin.priorityUrgent,
                        };
                        const labelName = priorityMap[String(p.name)] || p.name;

                        return (
                          <div
                            key={String(p.dataKey || idx)}
                            className="flex items-center justify-between gap-4"
                          >
                            <span className="flex items-center gap-1.5 text-muted">
                              <span
                                className="w-2 h-2 rounded-full"
                                style={{ backgroundColor: p.color }}
                              />
                              <span>{labelName}</span>
                            </span>
                            <span className="font-bold text-ink">{p.value}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              }}
            />

            <Legend
              formatter={(value) => {
                const map: Record<string, string> = {
                  LOW: t.admin.priorityLow,
                  NORMAL: t.admin.priorityNormal,
                  HIGH: t.admin.priorityHigh,
                  URGENT: t.admin.priorityUrgent,
                };
                return (
                  <span className="text-[11px] font-sans text-muted">
                    {map[value] || value}
                  </span>
                );
              }}
            />

            <Bar dataKey="LOW" fill="#71717a" radius={[3, 3, 0, 0]} />
            <Bar dataKey="NORMAL" fill="#D4AF37" radius={[3, 3, 0, 0]} />
            <Bar dataKey="HIGH" fill="#f59e0b" radius={[3, 3, 0, 0]} />
            <Bar dataKey="URGENT" fill="#ef4444" radius={[3, 3, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
