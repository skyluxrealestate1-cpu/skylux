"use client";

import React, { useState } from "react";
import { Calendar } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useLanguage } from "@/components/LanguageContext";
import AnalyticsModeSwitcher from "@/components/admin/analytics/AnalyticsModeSwitcher";
import type { AnalyticsMode, AnalyticsTimeRange, FullAnalyticsPayload } from "@/types";

interface AnalyticsHeaderProps {
  mode: AnalyticsMode;
  onModeChange: (mode: AnalyticsMode) => void;
  timeRange: AnalyticsTimeRange;
  onTimeRangeChange: (range: AnalyticsTimeRange) => void;
  startDate: string;
  endDate: string;
  onDateChange: (start: string, end: string) => void;
  data?: FullAnalyticsPayload;
}

export default function AnalyticsHeader({
  mode,
  onModeChange,
  timeRange,
  onTimeRangeChange,
  startDate,
  endDate,
  onDateChange,
}: AnalyticsHeaderProps) {
  const { t } = useLanguage();
  const [customOpen, setCustomOpen] = useState(timeRange === "custom");

  const ranges: { key: AnalyticsTimeRange; label: string }[] = [
    { key: "7d", label: t.admin.range7d },
    { key: "30d", label: t.admin.range30d },
    { key: "90d", label: t.admin.range90d },
    { key: "custom", label: t.admin.customRange },
  ];

  const handleRangeSelect = (key: AnalyticsTimeRange) => {
    onTimeRangeChange(key);
    if (key === "custom") {
      setCustomOpen(true);
    } else {
      setCustomOpen(false);
    }
  };

  return (
    <div className="flex flex-col gap-5 pb-2">
      {/* Top Title & Primary Actions */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-serif-lux font-bold tracking-tight text-ink">
            {t.admin.analyticsTitle}
          </h1>
          <p className="text-xs text-muted font-sans mt-1">
            {t.admin.analyticsSubtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Mode Switcher */}
          <AnalyticsModeSwitcher mode={mode} onModeChange={onModeChange} />
        </div>
      </div>

      {/* Timeline Controls & Custom Date Pickers */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-2 sm:p-2.5 rounded-2xl bg-surface border border-line shadow-sm">
        {/* Preset Range Tabs */}
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-chip border border-line">
          <Calendar size={13} className="text-muted ml-2 mr-1 rtl:ml-1 rtl:mr-2 shrink-0" />
          {ranges.map((r) => {
            const isSelected = timeRange === r.key;
            return (
              <button
                key={r.key}
                type="button"
                onClick={() => handleRangeSelect(r.key)}
                className={`relative px-3 py-1 text-xs font-sans font-bold tracking-wide rounded-lg transition-colors ${
                  isSelected ? "text-[#0B1428]" : "text-muted hover:text-ink"
                }`}
              >
                {isSelected && (
                  <motion.div
                    layoutId="analytics-range-pill"
                    className="absolute inset-0 bg-[#D4AF37] rounded-lg shadow-[0_0_10px_rgba(212,175,55,0.4)]"
                    transition={{ type: "spring", stiffness: 380, damping: 28 }}
                  />
                )}
                <span className="relative z-10">{r.label}</span>
              </button>
            );
          })}
        </div>

        {/* Custom Date Picker Section */}
        <AnimatePresence>
          {customOpen && (
            <motion.div
              initial={{ opacity: 0, y: -6, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.98 }}
              className="flex flex-wrap items-center gap-2.5"
            >
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-chip border border-line focus-within:border-[#D4AF37] transition-colors">
                <span className="text-[11px] font-sans text-muted uppercase font-semibold">
                  {t.admin.from}:
                </span>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => onDateChange(e.target.value, endDate)}
                  className="bg-transparent text-ink text-xs font-sans font-bold outline-none cursor-pointer [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-60 hover:[&::-webkit-calendar-picker-indicator]:opacity-100"
                />
              </div>

              <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-chip border border-line focus-within:border-[#D4AF37] transition-colors">
                <span className="text-[11px] font-sans text-muted uppercase font-semibold">
                  {t.admin.to}:
                </span>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => onDateChange(startDate, e.target.value)}
                  className="bg-transparent text-ink text-xs font-sans font-bold outline-none cursor-pointer [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-60 hover:[&::-webkit-calendar-picker-indicator]:opacity-100"
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
