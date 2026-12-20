"use client";

import React, { useState, useEffect, useMemo } from "react";
import AnalyticsHeader from "@/components/admin/analytics/AnalyticsHeader";
import SalesPerformance from "./SalesPerformance";
import { salesPerformance } from "@/lib/sales-performance";
import type { getSalesPerformanceData } from "@/db/queries/skylux";
import KPITiles from "@/components/admin/analytics/KPITiles";
import LeadVolumeChart from "@/components/admin/analytics/LeadVolumeChart";
import StatusFunnelChart from "@/components/admin/analytics/StatusFunnelChart";
import SourceDonutChart from "@/components/admin/analytics/SourceDonutChart";
import PriorityMatrixChart from "@/components/admin/analytics/PriorityMatrixChart";
import TopIndustriesChart from "@/components/admin/analytics/TopIndustriesChart";
import AdminPerformanceTable from "@/components/admin/analytics/AdminPerformanceTable";
import StaleLeadsTable from "@/components/admin/analytics/StaleLeadsTable";
import RecentWinsTable from "@/components/admin/analytics/RecentWinsTable";
import HeatmapGrid from "@/components/admin/analytics/HeatmapGrid";
import type {
  AnalyticsMode,
  AnalyticsTimeRange,
  FullAnalyticsPayload,
} from "@/types";

interface AnalyticsDashboardClientProps {
  initialData: FullAnalyticsPayload;
  sales: Awaited<ReturnType<typeof getSalesPerformanceData>>;
}

export default function AnalyticsDashboardClient({
  initialData, sales,
}: AnalyticsDashboardClientProps) {
  const [mode, setMode] = useState<AnalyticsMode>("command");
  const [timeRange, setTimeRange] = useState<AnalyticsTimeRange>("30d");

  // Default dates for custom filter
  const todayStr = useMemo(() => new Date().toISOString().split("T")[0], []);
  const thirtyDaysAgoStr = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() - 30);
    return d.toISOString().split("T")[0];
  }, []);

  const [startDate, setStartDate] = useState(thirtyDaysAgoStr);
  const [endDate, setEndDate] = useState(todayStr);

  // Restore persisted mode preference
  useEffect(() => {
    try {
      const savedMode = localStorage.getItem("startup_analytics_mode") as AnalyticsMode;
      if (savedMode === "command" || savedMode === "report") {
        setMode(savedMode);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const handleModeChange = (newMode: AnalyticsMode) => {
    setMode(newMode);
    try {
      localStorage.setItem("startup_analytics_mode", newMode);
    } catch {
      // Ignore storage errors
    }
  };

  const handleDateChange = (start: string, end: string) => {
    setStartDate(start);
    setEndDate(end);
  };

  // Client-side slice of lead volume based on selected time range
  const filteredVolume = useMemo(() => {
    if (timeRange === "7d") {
      return initialData.volume.slice(-7);
    }
    if (timeRange === "30d") {
      return initialData.volume.slice(-30);
    }
    if (timeRange === "90d") {
      return initialData.volume.slice(-90);
    }
    if (timeRange === "custom" && startDate && endDate) {
      return initialData.volume.filter((v) => v.date >= startDate && v.date <= endDate);
    }
    return initialData.volume;
  }, [initialData.volume, timeRange, startDate, endDate]);

  const performance = useMemo(() => {
    const date = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Cairo" });
    const today = date.format(new Date());
    const first = new Date(today);
    first.setUTCDate(first.getUTCDate() - (parseInt(timeRange, 10) - 1 || 0));
    const from = timeRange === "custom" ? startDate : first.toISOString().slice(0, 10);
    const to = timeRange === "custom" ? endDate : today;
    const inRange = ({ createdAt }: { createdAt: Date }) => {
      const day = date.format(new Date(createdAt));
      return (!from || day >= from) && (!to || day <= to);
    };
    return salesPerformance(sales.leads.filter(inRange), sales.agents, sales.contracts.filter(inRange));
  }, [sales, timeRange, startDate, endDate]);

  const isReport = mode === "report";

  return (
    <div className={`flex flex-col ${isReport ? "gap-8" : "gap-5"} transition-all`}>
      {/* Top Controls: Header, Range Filter & Mode Switcher */}
      <AnalyticsHeader
        mode={mode}
        onModeChange={handleModeChange}
        timeRange={timeRange}
        onTimeRangeChange={setTimeRange}
        startDate={startDate}
        endDate={endDate}
        onDateChange={handleDateChange}
        data={initialData}
      />

      {/* Row 1: KPI Counter Tiles */}
      <KPITiles data={initialData.kpi} mode={mode} />

      {/* Row 2: Lead Volume Trend & Status Progression Funnel */}
      <div
        className={`grid gap-5 ${
          isReport
            ? "grid-cols-1"
            : "grid-cols-1 lg:grid-cols-12 items-stretch"
        }`}
      >
        <div className={isReport ? "w-full" : "lg:col-span-8 flex"}>
          <LeadVolumeChart
            data={filteredVolume}
            height={isReport ? 340 : 280}
          />
        </div>
        <div className={isReport ? "w-full" : "lg:col-span-4 flex"}>
          <StatusFunnelChart data={initialData.statusDistribution} />
        </div>
      </div>

      <SalesPerformance data={performance} />

      {/* Row 3: Acquisition Sources & Priority Distribution Matrix */}
      <div
        className={`grid gap-5 ${
          isReport
            ? "grid-cols-1"
            : "grid-cols-1 lg:grid-cols-12 items-stretch"
        }`}
      >
        <div className={isReport ? "w-full" : "lg:col-span-4 flex"}>
          <SourceDonutChart data={initialData.sources} />
        </div>
        <div className={isReport ? "w-full" : "lg:col-span-8 flex"}>
          <PriorityMatrixChart
            data={initialData.priorityMatrix}
            height={isReport ? 300 : 250}
          />
        </div>
      </div>

      {/* Row 4: Top Company Industries & Admin Workload/Performance */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-5 flex">
          <TopIndustriesChart data={initialData.topIndustries} />
        </div>
        <div className="lg:col-span-7 flex">
          <AdminPerformanceTable data={initialData.adminPerformance} />
        </div>
      </div>

      {/* Row 5: Weekly Intake Heatmap Grid */}
      <div className="w-full">
        <HeatmapGrid data={initialData.heatmap} />
      </div>

      {/* Row 6: Stale Leads Alert & Recent Wins */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-6 flex">
          <StaleLeadsTable data={initialData.staleLeads} />
        </div>
        <div className="lg:col-span-6 flex">
          <RecentWinsTable data={initialData.recentWins} />
        </div>
      </div>
    </div>
  );
}
