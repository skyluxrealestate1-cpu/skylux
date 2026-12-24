"use client";

import ReportExport from "@/components/admin/ReportExport";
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
  period:{from:string;to:string;range:AnalyticsTimeRange};
  initialData: FullAnalyticsPayload;
  sales: Awaited<ReturnType<typeof getSalesPerformanceData>>;
}

export default function AnalyticsDashboardClient({
  initialData, sales, period,
}: AnalyticsDashboardClientProps) {
  const [mode, setMode] = useState<AnalyticsMode>("command");
  const [timeRange,setTimeRange]=useState<AnalyticsTimeRange>(period.range);
  const [startDate,setStartDate]=useState(period.from);
  const [endDate,setEndDate]=useState(period.to);
  // Restore persisted mode preference
  useEffect(() => {
    try {
      const savedMode = localStorage.getItem("startup_analytics_mode") as AnalyticsMode;
      if (savedMode === "command" || savedMode === "report") {
        const frame=requestAnimationFrame(()=>setMode(savedMode));
        return ()=>cancelAnimationFrame(frame);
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

  const filteredVolume=initialData.volume;
  const performance = useMemo(() => {
    const date = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Cairo" });
    const {from,to}=period;
    const inRange = ({ createdAt }: { createdAt: Date }) => {
      const day = date.format(new Date(createdAt));
      return (!from || day >= from) && (!to || day <= to);
    };
    return salesPerformance(sales.leads.filter(inRange), sales.agents, sales.contracts.filter(inRange));
  }, [sales, period]);

  const isReport = mode === "report";

  return (
    <div className={`flex flex-col ${isReport ? "gap-8" : "gap-5"} transition-all`}>
      {/* Top Controls: Header, Range Filter & Mode Switcher */}
      <AnalyticsHeader
        mode={mode}
        onModeChange={handleModeChange}
        timeRange={timeRange}
        onTimeRangeChange={v=>{setTimeRange(v); if(v!=="custom") window.location.search="?range="+v;}}
        startDate={startDate}
        endDate={endDate}
        onDateChange={handleDateChange}
        data={initialData}
      />
      {timeRange==="custom" && <button className="btn-primary" disabled={!startDate||!endDate||startDate>endDate} onClick={()=>{window.location.search="?from="+startDate+"&to="+endDate}}>Apply dates / تطبيق الفترة</button>}
      {timeRange==="custom" && startDate>endDate && <p role="alert">Start must precede end / تاريخ البداية بعد النهاية</p>}
      <ReportExport title="Analytics / التحليلات" period={period.from+" — "+period.to} headers={["Metric / المؤشر","Count / العدد","%"]} rows={[["Leads / العملاء",initialData.kpi.totalLeads,100],["Won / مكتملة",initialData.kpi.completedLeads,initialData.kpi.completionRate],...[...initialData.statusDistribution,...initialData.sources,...initialData.topIndustries].map(m=>[m.name,m.count,m.percent])]}/>
      <p dir="ltr">SkyLux · {period.from} — {period.to}</p>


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
