"use client";

import React from "react";
import Link from "next/link";
import StatsCard from "@/components/admin/StatsCard";
import StatusBadge from "@/components/admin/StatusBadge";
import PriorityBadge from "@/components/admin/PriorityBadge";
import {
  Inbox,
  Sparkles,
  PhoneCall,
  Clock,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  ShieldCheck,
  BarChart2,
  Briefcase,
  Landmark,
} from "lucide-react";
import { useLanguage } from "@/components/LanguageContext";
import type { BusinessRequest } from "@/db/queries/business-requests";
import type { ActivityLogWithAdmin } from "@/db/queries/activity";
import type { SalesAgentPersonalSummary } from "@/db/queries/hr";

import { SKYLUX_STAGE_DEFINITIONS } from "@/lib/skylux-stages";

interface DashboardStats {
  stageCounts: Record<string, number>;
  totalLeads: number;
  newLeads: number;
  contactedLeads: number;
  inProgressLeads: number;
  completedLeads: number;
  highPriorityLeads: number;
  recentLeads: BusinessRequest[];
}

interface AdminDashboardClientProps {
  stats: DashboardStats;
  recentLogs: ActivityLogWithAdmin[];
  isSuperAdmin: boolean;
  userName: string;
  personalSummary?: SalesAgentPersonalSummary | null;
}

export default function AdminDashboardClient({
  stats,
  recentLogs,
  isSuperAdmin,
  userName,
  personalSummary,
}: AdminDashboardClientProps) {
  const { t, language } = useLanguage();
  const isArabic = language === "ar";

  // Real Estate Sales Disposition Breakdown (inspired by field brokerage workflow)
  const totalBase = Math.max(stats.totalLeads, 1);
  const dispositionCards = [
    ...SKYLUX_STAGE_DEFINITIONS,
    { code: "ON_HOLD", labelEn: "On hold", labelAr: "قيد الانتظار" },
    { code: "IN_PROGRESS", labelEn: "In progress", labelAr: "قيد التنفيذ" },
    { code: "COMPLETED", labelEn: "Completed", labelAr: "مكتمل" },
    { code: "CANCELLED", labelEn: "Cancelled", labelAr: "ملغى" },
  ].filter(stage => "order" in stage || stats.stageCounts[stage.code])
    .map(stage => ({
      ...stage,
      count: stats.stageCounts[stage.code] ?? 0,
      href: "/admin/leads?status=" + stage.code,
      accent: stage.code === "LOST" ? "bg-rose-500" :
        stage.code === "COMMISSION_COLLECTED" ? "bg-emerald-500" : "bg-[#D4AF37]",
    }));

  return (
    <div className="flex flex-col gap-8">
      {/* Header banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif-lux font-bold tracking-tight text-ink">
            {isSuperAdmin ? t.admin.operationsDashboard : t.admin.myOperationsDesk}
          </h1>
          <p className="text-xs text-muted font-sans mt-1">
            {isSuperAdmin
              ? t.admin.globalMetricsSub
              : `${t.admin.myWorkloadSub} (${userName})`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {isSuperAdmin && (
            <>
              <Link
                href="/admin/hr-payroll"
                className="inline-flex items-center gap-2 bg-chip hover:bg-chip-hover text-ink border border-line font-bold text-xs tracking-wider px-3.5 py-2.5 rounded-xl uppercase transition-all shadow-sm"
              >
                <Briefcase size={14} className="text-emerald-600 dark:text-emerald-400" />
                <span>{isArabic ? "الموارد البشرية" : "HR & Payroll"}</span>
              </Link>
              <Link
                href="/admin/finance-installments"
                className="inline-flex items-center gap-2 bg-chip hover:bg-chip-hover text-ink border border-line font-bold text-xs tracking-wider px-3.5 py-2.5 rounded-xl uppercase transition-all shadow-sm"
              >
                <Landmark size={14} className="text-amber-600 dark:text-amber-400" />
                <span>{isArabic ? "المالية والأقساط" : "Finance ERP"}</span>
              </Link>
              <Link
                href="/admin/analytics"
                className="inline-flex items-center gap-2 bg-chip hover:bg-chip-hover text-ink border border-line font-bold text-xs tracking-wider px-3.5 py-2.5 rounded-xl uppercase transition-all shadow-sm"
              >
                <BarChart2 size={14} className="text-[var(--crm-accent)]" />
                <span>{t.admin.navAnalytics}</span>
              </Link>
            </>
          )}

          <Link
            href="/admin/leads"
            className="inline-flex items-center gap-2 bg-[#D4AF37] hover:bg-[#DEC164] text-[#0B1428] font-bold text-xs tracking-wider px-5 py-2.5 rounded-xl uppercase transition-all shadow-lg shadow-[#D4AF37]/20"
          >
            <span>{isSuperAdmin ? t.admin.viewAllLeads : t.admin.viewMyLeads}</span>
            <ArrowRight size={14} className="rtl:rotate-180 transition-transform" />
          </Link>
        </div>
      </div>

      {/* Personal Sales Agent Profile & Commission Summary (Non-Super Admin Only) */}
      {!isSuperAdmin && personalSummary && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div className="p-4 rounded-2xl bg-surface border border-emerald-500/25 shadow-sm">
            <div className="text-[10px] font-sans font-bold uppercase text-muted">
              {isArabic ? "ملفي الشخصي" : "My Broker Profile"}
            </div>
            <div className="text-sm font-bold text-ink mt-1.5 truncate">{userName}</div>
            <div className="text-[11px] font-sans text-emerald-700 dark:text-emerald-400 mt-0.5">
              {personalSummary.employeeCode || "BROKER"} • {personalSummary.commissionRate || "2.00"}% Comm.
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-surface border border-amber-500/25 shadow-sm">
            <div className="text-[10px] font-sans font-bold uppercase text-muted">
              {isArabic ? "عمولاتي المعتمدة / المصروفة" : "My Earned Commissions"}
            </div>
            <div className="text-xl font-sans font-extrabold text-amber-700 dark:text-amber-400 mt-1.5 tabular-nums">
              {personalSummary.totalEarnedCommissions.toLocaleString("en-US")} EGP
            </div>
            <div className="text-[10px] text-muted mt-0.5">
              {isArabic ? "من صفقاتي المغلقة" : "From my closed deals"}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-surface border border-line shadow-sm">
            <div className="text-[10px] font-sans font-bold uppercase text-muted">
              {isArabic ? "عمولات قيد الاعتماد" : "My Pending Commissions"}
            </div>
            <div className="text-xl font-sans font-extrabold text-ink mt-1.5 tabular-nums">
              {personalSummary.pendingCommissions.toLocaleString("en-US")} EGP
            </div>
            <div className="text-[10px] text-muted mt-0.5">
              {isArabic ? "بانتظار الاعتماد المالي" : "Awaiting finance approval"}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-surface border border-line shadow-sm">
            <div className="text-[10px] font-sans font-bold uppercase text-muted">
              {isArabic ? "حالة حضوري اليوم" : "My Today Attendance"}
            </div>
            <div className="text-sm font-sans font-extrabold text-ink mt-1.5">
              {personalSummary.todayStatus === "CLOCKED_IN"
                ? isArabic
                  ? `حاضر (${personalSummary.todayCheckIn})`
                  : `ON DUTY (${personalSummary.todayCheckIn})`
                : personalSummary.todayStatus === "CHECKED_OUT"
                ? isArabic
                  ? `انصرف (${personalSummary.todayHours}س)`
                  : `DONE (${personalSummary.todayHours}h)`
                : isArabic
                ? "لم يسجل بعد"
                : "NOT CHECKED IN"}
            </div>
            <div className="text-[10px] text-muted mt-0.5">
              {isArabic ? "استخدم زر الحضور بالأعلى" : "Use Check-In button in topbar"}
            </div>
          </div>
        </div>
      )}

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatsCard
          label={t.admin.kpiTotalLeads}
          value={stats.totalLeads}
          icon={Inbox}
          color="blue"
        />
        <StatsCard
          label={t.admin.statusNew}
          value={stats.newLeads}
          icon={Sparkles}
          color="blue"
          description={t.admin.kpiNeedsTriage}
        />
        <StatsCard
          label={t.admin.statusContacted}
          value={stats.contactedLeads}
          icon={PhoneCall}
          color="purple"
        />
        <StatsCard
          label={isArabic ? "قيد التنفيذ" : "Active pipeline"}
          value={stats.inProgressLeads}
          icon={Clock}
          color="amber"
        />
        <StatsCard
          label={t.admin.statusCompleted}
          value={stats.completedLeads}
          icon={CheckCircle2}
          color="emerald"
        />
        <StatsCard
          label={t.admin.priorityHigh}
          value={stats.highPriorityLeads}
          icon={AlertTriangle}
          color="rose"
          description={t.admin.kpiRequiresAttention}
        />
      </div>

      {/* Real Estate Brokerage Call Dispositions & Stage Tracker */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-sans font-bold uppercase tracking-wider text-ink">
            {isArabic ? "مراحل المبيعات" : "Sales stages"}
          </h2>
          <span className="text-[11px] font-sans text-muted">
            {isArabic ? "اضغط على أي حالة للفلترة" : "Click any stage to filter leads"}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 gap-3">
          {dispositionCards.map((card) => {
            const pct = Math.min(100, Math.round((card.count / totalBase) * 100));
            return (
              <Link
                key={card.labelEn}
                href={card.href}
                className="p-4 rounded-2xl bg-surface border border-line hover:border-emerald-500/40 shadow-sm hover:shadow-md transition-all flex flex-col justify-between gap-3 group"
              >
                <span className="text-xs font-semibold text-muted group-hover:text-ink">
                  {isArabic ? card.labelAr : card.labelEn}
                </span>
                <div className="text-2xl font-sans font-extrabold text-ink tabular-nums">
                  {card.count}
                </div>
                <div className="w-full h-1.5 rounded-full bg-chip overflow-hidden">
                  <div
                    className={`h-full rounded-full ${card.accent} transition-all duration-500`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Two Column Layout: Recent Leads & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Recent Leads Table */}
        <div className="lg:col-span-8 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-sans font-bold uppercase tracking-wider text-ink">
              {t.admin.recentInquiries}
            </h2>
            <Link
              href="/admin/leads"
              className="text-xs text-[var(--crm-accent)] hover:underline font-semibold"
            >
              {t.admin.seeAllLeadsCount} ({stats.totalLeads})
            </Link>
          </div>

          <div className="rounded-2xl border border-line bg-surface overflow-hidden shadow-sm">
            {stats.recentLeads.length === 0 ? (
              <div className="p-12 text-center text-xs text-muted">
                {t.admin.noRequestsYet}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-start text-xs">
                  <thead className="bg-chip/50 border-b border-line text-[10px] font-sans uppercase tracking-wider text-muted">
                    <tr>
                      <th className="py-3 px-4 text-start">{t.admin.requestId}</th>
                      <th className="py-3 px-4 text-start">{t.admin.company}</th>
                      <th className="py-3 px-4 text-start">{t.admin.contact}</th>
                      <th className="py-3 px-4 text-start">{t.admin.status}</th>
                      <th className="py-3 px-4 text-start">{t.admin.priority}</th>
                      <th className="py-3 px-4 text-end">{t.admin.action}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {stats.recentLeads.map((lead) => (
                      <tr
                        key={lead.id}
                        className="hover:bg-chip/50 transition-colors"
                      >
                        <td className="py-3.5 px-4 font-sans font-bold text-ink">
                          <Link
                            href={`/admin/leads/${lead.id}`}
                            className="text-[var(--crm-accent)] hover:underline"
                            dir="ltr"
                          >
                            {lead.requestId}
                          </Link>
                        </td>
                        <td className="py-3.5 px-4 font-medium text-ink">
                          <div>{lead.companyName}</div>
                          <div className="text-[10px] text-muted font-sans">
                            {lead.industry}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-ink">
                          <div>{lead.name}</div>
                          <div className="text-[10px] text-muted font-sans" dir="ltr">
                            {lead.phone}
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <StatusBadge status={lead.status} size="sm" />
                        </td>
                        <td className="py-3.5 px-4">
                          <PriorityBadge priority={lead.priority} size="sm" />
                        </td>
                        <td className="py-3.5 px-4 text-end">
                          <Link
                            href={`/admin/leads/${lead.id}`}
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-[var(--crm-accent)] hover:text-[var(--crm-accent)]/80 transition-colors"
                          >
                            <span>{t.admin.manage}</span>
                            <ArrowRight size={12} className="rtl:rotate-180" />
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Right: Activity Log */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          <h2 className="text-sm font-sans font-bold uppercase tracking-wider text-ink">
            {t.admin.auditStream}
          </h2>

          <div className="rounded-2xl border border-line bg-surface p-4 flex flex-col gap-3 shadow-sm">
            {recentLogs.length === 0 ? (
              <div className="p-8 text-center text-xs text-muted">
                {t.admin.noAuditsYet}
              </div>
            ) : (
              recentLogs.map((log) => (
                <div
                  key={log.id}
                  className="p-3 rounded-xl border border-line bg-chip/40 flex items-start gap-3 text-xs"
                >
                  <div className="w-6 h-6 rounded-md bg-[#D4AF37]/10 text-[var(--crm-accent)] flex items-center justify-center shrink-0 mt-0.5">
                    <ShieldCheck size={12} />
                  </div>
                  <div className="flex flex-col flex-1 min-w-0">
                    <span className="font-semibold text-ink truncate">
                      {log.action.replace(".", " ").toUpperCase()}
                    </span>
                    <span className="text-[10px] text-muted font-sans" dir="ltr">
                      {new Date(log.createdAt).toLocaleTimeString("en-US", {
                        timeZone: "Africa/Cairo",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}{" "}
                      • {log.adminName || "System"}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
