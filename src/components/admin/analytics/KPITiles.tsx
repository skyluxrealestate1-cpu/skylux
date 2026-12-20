"use client";

import React, { useEffect, useState } from "react";
import {
  Inbox,
  CheckCircle2,
  GitPullRequest,
  Clock,
  Sparkles,
  AlertTriangle,
  UserX,
  TrendingUp,
  TrendingDown,
} from "lucide-react";
import { motion } from "framer-motion";
import { useLanguage } from "@/components/LanguageContext";
import type { KPIData, AnalyticsMode } from "@/types";

interface KPITilesProps {
  data: KPIData;
  mode: AnalyticsMode;
}

interface CounterProps {
  value: number;
  suffix?: string;
  decimals?: number;
}

function AnimatedCounter({ value, suffix = "", decimals = 0 }: CounterProps) {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    let startTimestamp: number | null = null;
    const duration = 900;
    const startValue = 0;

    const step = (timestamp: number) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      // Ease out cubic
      const easeProgress = 1 - Math.pow(1 - progress, 3);
      const current = startValue + (value - startValue) * easeProgress;

      if (decimals > 0) {
        setDisplayValue(Number(current.toFixed(decimals)));
      } else {
        setDisplayValue(Math.round(current));
      }

      if (progress < 1) {
        window.requestAnimationFrame(step);
      }
    };

    window.requestAnimationFrame(step);
  }, [value, decimals]);

  return (
    <span className="font-sans">
      {displayValue}
      {suffix}
    </span>
  );
}

export default function KPITiles({ data, mode }: KPITilesProps) {
  const { t, language } = useLanguage();

  const tiles = [
    {
      label: t.admin.kpiTotalLeads,
      value: data.totalLeads,
      delta: data.totalLeadsDelta,
      icon: Inbox,
      color: "blue",
      suffix: "",
      decimals: 0,
      description: t.admin.kpiVsPriorPeriod,
    },
    {
      label: t.admin.kpiCompletedRate,
      value: data.completionRate,
      delta: data.completionRateDelta,
      icon: CheckCircle2,
      color: "emerald",
      suffix: "%",
      decimals: 0,
      description: t.admin.kpiVsPriorPeriod,
    },
    {
      label: t.admin.kpiPipeline,
      value: data.pipelineLeads,
      icon: GitPullRequest,
      color: "purple",
      suffix: "",
      decimals: 0,
      description: language === "ar" ? "من التواصل إلى التعاقد" : "Contacted through contract",
    },
    {
      label: t.admin.kpiAvgDays,
      value: data.avgDaysToComplete,
      delta: data.avgDaysDelta,
      icon: Clock,
      color: "amber",
      suffix: ` ${t.admin.sun === "الأحد" ? "أيام" : "d"}`,
      decimals: 1,
      invertDelta: true, // Lower days is better
      description: t.admin.kpiVsPriorPeriod,
    },
    {
      label: t.admin.kpiNewThisWeek,
      value: data.newThisWeek,
      delta: data.newThisWeekDelta,
      icon: Sparkles,
      color: "blue",
      suffix: "",
      decimals: 0,
      description: t.admin.kpiVsPriorPeriod,
    },
    {
      label: t.admin.kpiHighUrgent,
      value: data.highUrgentPercent,
      delta: data.highUrgentDelta,
      icon: AlertTriangle,
      color: "rose",
      suffix: "%",
      decimals: 0,
      description: t.admin.kpiRequiresAttention,
    },
    {
      label: t.admin.kpiUnassigned,
      value: data.unassignedLeads,
      icon: UserX,
      color: data.unassignedLeads > 0 ? "rose" : "zinc",
      suffix: "",
      decimals: 0,
      badge: data.unassignedLeads > 0 ? t.admin.kpiNeedsTriage : undefined,
    },
  ];

  const colorStyles: Record<
    string,
    { border: string; bgIcon: string; textIcon: string }
  > = {
    blue: {
      border: "border-[#D4AF37]/20 hover:border-[#D4AF37]/50",
      bgIcon: "bg-[#D4AF37]/10",
      textIcon: "text-[var(--crm-accent)]",
    },
    emerald: {
      border: "border-emerald-500/20 hover:border-emerald-500/50",
      bgIcon: "bg-emerald-500/10",
      textIcon: "text-emerald-600 dark:text-emerald-400",
    },
    purple: {
      border: "border-purple-500/20 hover:border-purple-500/50",
      bgIcon: "bg-purple-500/10",
      textIcon: "text-purple-600 dark:text-purple-400",
    },
    amber: {
      border: "border-amber-500/20 hover:border-amber-500/50",
      bgIcon: "bg-amber-500/10",
      textIcon: "text-amber-600 dark:text-amber-400",
    },
    rose: {
      border: "border-rose-500/20 hover:border-rose-500/50",
      bgIcon: "bg-rose-500/10",
      textIcon: "text-rose-600 dark:text-rose-400",
    },
    zinc: {
      border: "border-line hover:border-muted/40",
      bgIcon: "bg-chip",
      textIcon: "text-muted",
    },
  };

  const isCommand = mode === "command";

  return (
    <div
      className={`grid gap-3 sm:gap-4 ${
        isCommand
          ? "grid-cols-2 md:grid-cols-4 lg:grid-cols-7"
          : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"
      }`}
    >
      {tiles.map((tile, idx) => {
        const Icon = tile.icon;
        const style = colorStyles[tile.color] || colorStyles.blue;
        const hasDelta = typeof tile.delta === "number" && tile.delta !== 0;
        const isGood = tile.invertDelta ? tile.delta! < 0 : tile.delta! > 0;

        return (
          <motion.div
            key={tile.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: idx * 0.05 }}
            className={`rounded-2xl bg-surface border ${style.border} transition-all shadow-sm flex flex-col justify-between ${
              isCommand ? "p-3.5 sm:p-4" : "p-5 sm:p-6"
            }`}
          >
            {/* Top row: Label & Icon */}
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-sans font-bold uppercase tracking-wider text-muted">
                {tile.label}
              </span>
              <div
                className={`w-7 h-7 rounded-lg ${style.bgIcon} ${style.textIcon} flex items-center justify-center shrink-0`}
              >
                <Icon size={14} />
              </div>
            </div>

            {/* Middle row: Big metric value */}
            <div className="my-2">
              <div className="text-2xl sm:text-3xl font-sans font-extrabold tracking-tight text-ink">
                <AnimatedCounter
                  value={tile.value}
                  suffix={tile.suffix}
                  decimals={tile.decimals}
                />
              </div>
            </div>

            {/* Bottom row: Comparative delta / badge */}
            <div className="flex items-center justify-between text-[10px] font-sans">
              {hasDelta ? (
                <div
                  className={`inline-flex items-center gap-1 font-bold ${
                    isGood ? "text-emerald-400" : "text-rose-400"
                  }`}
                  dir="ltr"
                >
                  {isGood ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
                  <span>
                    {tile.delta! > 0 ? `+${tile.delta}` : tile.delta}%
                  </span>
                </div>
              ) : tile.badge ? (
                <span className="inline-flex items-center gap-1 text-rose-400 font-bold animate-pulse">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                  {tile.badge}
                </span>
              ) : (
                <span className="text-muted/60">{tile.description || "—"}</span>
              )}
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
