"use client";

import React, { useRef, useEffect } from "react";
import {
  X,
  Phone,
  User,
  ShieldCheck,
} from "lucide-react";
import { useLanguage } from "@/components/LanguageContext";
import type { FullAnalyticsPayload } from "@/types";

interface ExecutiveReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: FullAnalyticsPayload;
  timeRangeLabel: string;
}

export default function ExecutiveReportModal({
  isOpen,
  onClose,
  data,
  timeRangeLabel,
}: ExecutiveReportModalProps) {
  const { t, language } = useLanguage();
  const isArabic = language === "ar";
  const reportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const currentDateCairo = new Date().toLocaleString(isArabic ? "ar-EG" : "en-US", {
    timeZone: "Africa/Cairo",
    dateStyle: "full",
    timeStyle: "short",
  });

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-6 bg-black/85 backdrop-blur-md overflow-y-auto cursor-pointer"
    >
      {/* Container */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-6xl max-h-[94vh] flex flex-col bg-white text-slate-900 rounded-3xl shadow-2xl overflow-hidden border border-slate-300 animate-fadeIn cursor-default"
      >
        {/* Modal Action Bar */}
        <div className="flex items-center justify-between px-6 py-4 bg-slate-950 text-white border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-[#D4AF37] flex items-center justify-center text-[#0B1428] font-bold font-sans">
              ST
            </div>
            <div>
              <h2 className="text-sm font-bold tracking-wide uppercase font-sans">
                {t.admin.executiveReport}
              </h2>
              <p className="text-[11px] text-slate-400 font-sans">
                {timeRangeLabel} • {data.leads?.length || 0} {isArabic ? "عميل مسجل" : "leads included"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
              aria-label="Close"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Printable Document Body — Rendered and captured by jsPDF */}
        <div className="flex-1 overflow-y-auto p-6 sm:p-10 bg-slate-100">
          <div
            ref={reportRef}
            className="w-full bg-white text-slate-900 p-8 sm:p-12 space-y-8 rounded-2xl shadow-sm border border-slate-200"
            style={{ minWidth: "980px" }}
          >
            {/* Document Header */}
            <div className="flex items-center justify-between gap-6 pb-6 border-b-2 border-slate-900">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-[#D4AF37] text-[#0B1428] flex flex-col items-center justify-center font-extrabold shadow-md">
                  <span className="text-lg leading-none font-sans">EC</span>
                  <span className="text-[8px] font-sans tracking-widest uppercase mt-0.5">CRM</span>
                </div>
                <div>
                  <h1 className="text-2xl font-black tracking-tight text-slate-950 uppercase font-sans">
                    SkyLux CRM OPERATIONS
                  </h1>
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-wider font-sans">
                    {isArabic ? "تقرير المتابعة والتحليلات وقائمة بيانات العملاء" : "Executive Analytics & Client Operations Report"}
                  </p>
                  <p className="text-[11px] text-slate-400 font-sans mt-0.5">
                    Enterprise Business Hub • Cairo, Egypt • Operational Telemetry & Audit
                  </p>
                </div>
              </div>

              <div className="text-end text-xs font-sans text-slate-600 space-y-1">
                <div>
                  <strong className="text-slate-900">{isArabic ? "الفترة:" : "Scope:"}</strong>{" "}
                  <span className="px-2 py-0.5 rounded bg-slate-100 font-bold text-slate-800">{timeRangeLabel}</span>
                </div>
                <div>
                  <strong className="text-slate-900">{isArabic ? "التاريخ:" : "Date:"}</strong>{" "}
                  <span>{currentDateCairo}</span>
                </div>
                <div>
                  <strong className="text-slate-900">{isArabic ? "التصنيف:" : "Classification:"}</strong>{" "}
                  <span className="text-rose-600 font-bold uppercase">{isArabic ? "سري • إدارة عليا" : "Confidential • Internal"}</span>
                </div>
              </div>
            </div>

            {/* Key Executive KPI Metrics */}
            <div>
              <h3 className="text-xs font-sans font-bold uppercase tracking-wider text-slate-500 mb-3 flex items-center gap-1.5">
                <ShieldCheck size={14} className="text-[var(--crm-accent)]" />
                <span>{isArabic ? "ملخص المؤشرات التشغيلية (KPIs)" : "Executive Performance Summary"}</span>
              </h3>

              <div className="grid grid-cols-4 gap-3">
                <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex flex-col gap-1">
                  <span className="text-[11px] font-sans text-slate-500 uppercase">{t.admin.kpiTotalLeads}</span>
                  <div className="text-2xl font-black font-sans text-slate-900">{data.kpi.totalLeads}</div>
                  <div className="text-[10px] font-sans font-semibold text-emerald-600">
                    {data.kpi.totalLeadsDelta >= 0 ? "+" : ""}{data.kpi.totalLeadsDelta}% {isArabic ? "مقارنة بالفترة السابقة" : "vs prior period"}
                  </div>
                </div>

                <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50/60 flex flex-col gap-1">
                  <span className="text-[11px] font-sans text-emerald-800 uppercase">{t.admin.kpiCompletedRate}</span>
                  <div className="text-2xl font-black font-sans text-emerald-700">
                    {data.kpi.completedLeads} <span className="text-xs font-normal">({data.kpi.completionRate}%)</span>
                  </div>
                  <div className="text-[10px] font-sans text-emerald-700 font-semibold">
                    {isArabic ? "شركات مؤسسة بنجاح" : "Successfully Closed"}
                  </div>
                </div>

                <div className="p-4 rounded-xl border border-blue-200 bg-blue-50/60 flex flex-col gap-1">
                  <span className="text-[11px] font-sans text-blue-800 uppercase">{t.admin.kpiPipeline}</span>
                  <div className="text-2xl font-black font-sans text-[var(--crm-accent)]">{data.kpi.pipelineLeads}</div>
                  <div className="text-[10px] font-sans text-blue-700 font-semibold">
                    {isArabic ? "قيد المتابعة والتشغيل" : "Active In-Flight"}
                  </div>
                </div>

                <div className="p-4 rounded-xl border border-amber-200 bg-amber-50/60 flex flex-col gap-1">
                  <span className="text-[11px] font-sans text-amber-800 uppercase">{t.admin.kpiAvgDays}</span>
                  <div className="text-2xl font-black font-sans text-amber-800">
                    {data.kpi.avgDaysToComplete} <span className="text-xs font-normal">{isArabic ? "أيام" : "days"}</span>
                  </div>
                  <div className="text-[10px] font-sans text-amber-700 font-semibold">
                    {isArabic ? "متوسط سرعة الإنجاز" : "Avg Turnaround"}
                  </div>
                </div>
              </div>
            </div>

            {/* MASTER LEADS TABLE — Specially highlighting CLIENT NAME & PHONE NUMBER */}
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <h3 className="text-xs font-sans font-bold uppercase tracking-wider text-slate-900 flex items-center gap-1.5">
                  <User size={14} className="text-[var(--crm-accent)]" />
                  <span>
                    {isArabic ? "قائمة بيانات العملاء وأرقام الهواتف المباشرة" : "Client Register & Direct Contact Directory"}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-slate-900 text-white text-[10px] font-sans font-bold">
                    {data.leads?.length || 0}
                  </span>
                </h3>
                <span className="text-[10px] font-sans font-semibold text-[var(--crm-accent)]">
                  {isArabic ? "• أرقام الهواتف موضحة بالخط العريض ومميزة لسهولة التواصل المباشر" : "• Client phone numbers prominent & formatted for outbound communication"}
                </span>
              </div>

              <div className="rounded-xl border border-slate-300 overflow-hidden">
                <table className="w-full text-xs text-start border-collapse">
                  <thead>
                    <tr className="bg-slate-950 text-white font-sans text-[10px] uppercase tracking-wider">
                      <th className="py-2.5 px-3 text-start">#</th>
                      <th className="py-2.5 px-3 text-start">{isArabic ? "كود الطلب" : "Request ID"}</th>
                      <th className="py-2.5 px-3 text-start bg-slate-900 text-amber-300 font-bold">
                        {isArabic ? "اسم العميل" : "Client Name"}
                      </th>
                      <th className="py-2.5 px-3 text-start bg-blue-900 text-white font-bold">
                        {isArabic ? "رقم هاتف العميل" : "Client Phone Number"}
                      </th>
                      <th className="py-2.5 px-3 text-start">{isArabic ? "الشركة والقطاع" : "Company / Industry"}</th>
                      <th className="py-2.5 px-3 text-start">{isArabic ? "الحالة" : "Status"}</th>
                      <th className="py-2.5 px-3 text-start">{isArabic ? "الأولوية" : "Priority"}</th>
                      <th className="py-2.5 px-3 text-start">{isArabic ? "المسؤول" : "Specialist"}</th>
                      <th className="py-2.5 px-3 text-start">{isArabic ? "التاريخ" : "Date"}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {(!data.leads || data.leads.length === 0) ? (
                      <tr>
                        <td colSpan={9} className="py-8 text-center text-slate-400 font-sans">
                          {isArabic ? "لا توجد طلبات مسجلة في هذه الفترة" : "No leads found for the selected period"}
                        </td>
                      </tr>
                    ) : (
                      data.leads.map((lead, idx) => {
                        let formattedDate = lead.createdAt;
                        try {
                          formattedDate = new Date(lead.createdAt).toLocaleDateString(isArabic ? "ar-EG" : "en-US", {
                            timeZone: "Africa/Cairo",
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          });
                        } catch {}

                        return (
                          <tr
                            key={lead.id}
                            className={idx % 2 === 0 ? "bg-white" : "bg-slate-50"}
                          >
                            <td className="py-2.5 px-3 font-sans text-[10px] text-slate-400">{idx + 1}</td>
                            <td className="py-2.5 px-3 font-sans font-bold text-slate-800" dir="ltr">
                              {lead.requestId}
                            </td>

                            {/* CLIENT NAME — BOLD & HIGH CONTRAST */}
                            <td className="py-2.5 px-3 bg-amber-50/50 font-bold text-slate-950">
                              <span className="text-[13px]">{lead.name}</span>
                            </td>

                            {/* CLIENT PHONE NUMBER — SPECIALLY HIGHLIGHTED AS REQUESTED */}
                            <td className="py-2.5 px-3 bg-blue-50/80">
                              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-blue-100 border border-blue-300 font-sans font-black text-blue-950 text-xs shadow-xs" dir="ltr">
                                <Phone size={11} className="text-[var(--crm-accent)] shrink-0" />
                                <span>{lead.phone}</span>
                              </div>
                              {lead.whatsapp && lead.whatsapp !== lead.phone && (
                                <div className="text-[10px] font-sans text-emerald-800 mt-0.5" dir="ltr">
                                  WA: {lead.whatsapp}
                                </div>
                              )}
                            </td>

                            <td className="py-2.5 px-3">
                              <div className="font-semibold text-slate-900">{lead.companyName || "—"}</div>
                              <div className="text-[10px] text-slate-500 font-sans">{lead.industry || "General"}</div>
                            </td>
                            <td className="py-2.5 px-3">
                              <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold font-sans uppercase bg-slate-200 text-slate-800">
                                {lead.status.replace(/_/g, " ")}
                              </span>
                            </td>
                            <td className="py-2.5 px-3">
                              <span
                                className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold font-sans uppercase ${
                                  lead.priority === "URGENT"
                                    ? "bg-rose-100 text-rose-900 border border-rose-200"
                                    : lead.priority === "HIGH"
                                    ? "bg-amber-100 text-amber-900 border border-amber-200"
                                    : "bg-slate-100 text-slate-700"
                                }`}
                              >
                                {lead.priority}
                              </span>
                            </td>
                            <td className="py-2.5 px-3 text-slate-800 font-medium">
                              {lead.assignedAdminName || (
                                <span className="text-amber-800 italic text-[11px] font-sans">
                                  {isArabic ? "غير مُسنَد" : "Unassigned"}
                                </span>
                              )}
                            </td>
                            <td className="py-2.5 px-3 font-sans text-[11px] text-slate-600 whitespace-nowrap">
                              {formattedDate}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Breakdown Summaries: Status & Admin Leaderboard */}
            <div className="grid grid-cols-2 gap-6 pt-4 border-t border-slate-200">
              {/* Status Distribution */}
              <div>
                <h4 className="text-[11px] font-sans font-bold uppercase tracking-wider text-slate-700 mb-2">
                  {isArabic ? "توزيع مراحل خط التأسيس" : "Pipeline Stage Breakdown"}
                </h4>
                <div className="rounded-xl border border-slate-200 overflow-hidden">
                  <table className="w-full text-xs text-start">
                    <thead className="bg-slate-100 text-slate-800 font-sans text-[10px] uppercase">
                      <tr>
                        <th className="py-2 px-3 text-start">{isArabic ? "المرحلة" : "Stage"}</th>
                        <th className="py-2 px-3 text-start">{isArabic ? "العدد" : "Count"}</th>
                        <th className="py-2 px-3 text-end">{isArabic ? "النسبة" : "Share"}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {data.statusDistribution.map((s) => (
                        <tr key={s.name}>
                          <td className="py-1.5 px-3 font-medium text-slate-800">{s.name.replace(/_/g, " ")}</td>
                          <td className="py-1.5 px-3 font-sans font-bold">{s.count}</td>
                          <td className="py-1.5 px-3 font-sans text-end text-slate-600">{s.percent}%</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Admin Performance */}
              <div>
                <h4 className="text-[11px] font-sans font-bold uppercase tracking-wider text-slate-700 mb-2">
                  {isArabic ? "إنتاجية وسرعة مسؤولي التأسيس" : "Specialist Velocity & Completion"}
                </h4>
                <div className="rounded-xl border border-slate-200 overflow-hidden">
                  <table className="w-full text-xs text-start">
                    <thead className="bg-slate-100 text-slate-800 font-sans text-[10px] uppercase">
                      <tr>
                        <th className="py-2 px-3 text-start">{isArabic ? "المسؤول" : "Admin"}</th>
                        <th className="py-2 px-3 text-start">{isArabic ? "المُسند" : "Assigned"}</th>
                        <th className="py-2 px-3 text-start">{isArabic ? "المنجز" : "Closed"}</th>
                        <th className="py-2 px-3 text-end">{isArabic ? "معدل النجاح" : "Success %"}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {data.adminPerformance.map((a) => (
                        <tr key={a.adminId}>
                          <td className="py-1.5 px-3 font-semibold text-slate-800">{a.adminName}</td>
                          <td className="py-1.5 px-3 font-sans">{a.totalAssigned}</td>
                          <td className="py-1.5 px-3 font-sans text-emerald-700 font-bold">{a.completed}</td>
                          <td className="py-1.5 px-3 font-sans text-end font-bold text-slate-800">{a.completionRate}%</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Document Footer */}
            <div className="pt-6 border-t border-slate-200 flex items-center justify-between text-[10px] font-sans text-slate-500">
              <div>
                SkyLux CRM • Official Executive Telemetry Document • Export & Downloads Restricted
              </div>
              <div>
                {isArabic ? "جميع الحقوق محفوظة للمنصة • سري للغاية" : "SkyLux CRM • Strictly Confidential"}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
