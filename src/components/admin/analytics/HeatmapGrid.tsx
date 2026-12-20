"use client";

import React, { useState } from "react";
import { useLanguage } from "@/components/LanguageContext";
import type { HeatmapCell } from "@/types";

interface HeatmapGridProps {
  data: HeatmapCell[];
}

export default function HeatmapGrid({ data }: HeatmapGridProps) {
  const { t, language } = useLanguage();
  const [hovered, setHovered] = useState<{
    day: string;
    hour: number;
    count: number;
  } | null>(null);

  const days = [
    { idx: 0, label: t.admin.sun },
    { idx: 1, label: t.admin.mon },
    { idx: 2, label: t.admin.tue },
    { idx: 3, label: t.admin.wed },
    { idx: 4, label: t.admin.thu },
    { idx: 5, label: t.admin.fri },
    { idx: 6, label: t.admin.sat },
  ];

  // Map data to a fast lookup table: `${day}-${hour}` => count
  const cellMap = new Map<string, number>();
  let maxCount = 1;

  data.forEach((c) => {
    cellMap.set(`${c.dayOfWeek}-${c.hour}`, c.count);
    if (c.count > maxCount) maxCount = c.count;
  });

  const hours = Array.from({ length: 24 }, (_, i) => i);

  return (
    <div className="w-full rounded-2xl bg-surface border border-line p-5 sm:p-6 shadow-sm flex flex-col justify-between">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-line mb-3">
        <div>
          <h3 className="text-sm font-sans font-bold uppercase tracking-wider text-ink">
            {t.admin.chartHeatmap}
          </h3>
          <p className="text-[11px] text-muted font-sans mt-0.5">
            {t.admin.chartHeatmapDesc}
          </p>
        </div>

        {/* Hover inspector badge */}
        <div className="h-6 flex items-center">
          {hovered ? (
            <span className="text-[11px] font-sans font-bold text-ink bg-chip px-2.5 py-0.5 rounded-lg border border-line">
              {hovered.day} @ {String(hovered.hour).padStart(2, "0")}:00 →{" "}
              <strong className="text-[var(--crm-accent)]">{hovered.count}</strong>{" "}
              {t.admin.kpiTotalLeads}
            </span>
          ) : (
            <span className="text-[10px] font-sans text-muted">
              Hover cells to inspect traffic density
            </span>
          )}
        </div>
      </div>

      <div className="overflow-x-auto pb-2">
        <div className="min-w-[700px] flex flex-col gap-1.5 font-sans text-[10px]">
          {/* Hour header labels */}
          <div className="grid grid-cols-[60px_repeat(24,1fr)] gap-1 text-center text-muted">
            <span />
            {hours.map((h) => (
              <span key={h} className="text-[9px]">
                {h % 3 === 0 ? String(h).padStart(2, "0") : "·"}
              </span>
            ))}
          </div>

          {/* Day rows */}
          {days.map((day) => (
            <div
              key={day.idx}
              className="grid grid-cols-[60px_repeat(24,1fr)] gap-1 items-center"
            >
              <span className="text-muted text-[10px] truncate pr-1 rtl:pr-0 rtl:pl-1 font-semibold">
                {day.label}
              </span>

              {hours.map((hour) => {
                const count = cellMap.get(`${day.idx}-${hour}`) || 0;
                const ratio = count / maxCount;

                // Color calculation: if 0 count -> subtle bg-chip; else dynamic opacity of primary blue
                return (
                  <div
                    key={hour}
                    onMouseEnter={() =>
                      setHovered({ day: day.label, hour, count })
                    }
                    onMouseLeave={() => setHovered(null)}
                    className="h-6 rounded-md transition-all duration-200 cursor-pointer border border-line/30 hover:scale-110 hover:border-ink hover:z-10 relative"
                    style={{
                      backgroundColor:
                        count === 0
                          ? "var(--bg-chip, rgba(255,255,255,0.03))"
                          : `rgba(212, 175, 55, ${Math.max(0.2, ratio)})`,
                    }}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
