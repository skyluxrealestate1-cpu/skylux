"use client";

import React from "react";
import { motion } from "framer-motion";
import { LayoutGrid, FileText } from "lucide-react";
import { useLanguage } from "@/components/LanguageContext";
import type { AnalyticsMode } from "@/types";

interface AnalyticsModeSwitcherProps {
  mode: AnalyticsMode;
  onModeChange: (mode: AnalyticsMode) => void;
}

export default function AnalyticsModeSwitcher({
  mode,
  onModeChange,
}: AnalyticsModeSwitcherProps) {
  const { t } = useLanguage();

  return (
    <div className="flex items-center p-1 rounded-xl bg-chip border border-line select-none">
      <button
        type="button"
        onClick={() => onModeChange("command")}
        className={`relative flex items-center gap-1.5 px-3 py-1.5 text-xs font-sans font-bold tracking-wide rounded-lg transition-colors ${
          mode === "command" ? "text-[#0B1428]" : "text-muted hover:text-ink"
        }`}
        aria-label={t.admin.commandMode}
      >
        {mode === "command" && (
          <motion.div
            layoutId="analytics-mode-pill"
            className="absolute inset-0 bg-[#D4AF37] rounded-lg shadow-[0_0_12px_rgba(212,175,55,0.4)]"
            transition={{ type: "spring", stiffness: 380, damping: 28 }}
          />
        )}
        <LayoutGrid size={13} className="relative z-10" />
        <span className="relative z-10">{t.admin.commandMode}</span>
      </button>

      <button
        type="button"
        onClick={() => onModeChange("report")}
        className={`relative flex items-center gap-1.5 px-3 py-1.5 text-xs font-sans font-bold tracking-wide rounded-lg transition-colors ${
          mode === "report" ? "text-[#0B1428]" : "text-muted hover:text-ink"
        }`}
        aria-label={t.admin.reportMode}
      >
        {mode === "report" && (
          <motion.div
            layoutId="analytics-mode-pill"
            className="absolute inset-0 bg-[#D4AF37] rounded-lg shadow-[0_0_12px_rgba(212,175,55,0.4)]"
            transition={{ type: "spring", stiffness: 380, damping: 28 }}
          />
        )}
        <FileText size={13} className="relative z-10" />
        <span className="relative z-10">{t.admin.reportMode}</span>
      </button>
    </div>
  );
}
