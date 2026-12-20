"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import * as XLSX from "xlsx";
import { FileSpreadsheet, BarChart2, TrendingUp } from "lucide-react";
import { useLanguage } from "@/components/LanguageContext";
import { logSkyLuxReportExportAction } from "@/app/admin/skylux-actions";

interface ReportsClientProps {
  data: {
    campaigns: Array<{
      id: number;
      nameEn: string;
      nameAr: string;
      source: string;
      area: string;
      leadsCount: number;
      cplNum: number;
      dealsCount: number;
      totalSpendEgp: number;
    }>;
    funnel: {
      contactedPct: number;
      qualifiedPct: number;
      visitPct: number;
      offerPct: number;
      reservedPct: number;
      contractPct: number;
      wonPct: number;
    };
    agentStats: Array<{
      id: string;
      name: string;
      role: string;
      leadsCount: number;
      avgReplyMin: number;
      visitsCount: number;
      dealsCount: number;
      conversionPct: number;
    }>;
    agents: Array<{ id: string; name: string }>;
    exportRows: Array<Record<string, unknown>>;
  };
  period: "month" | "quarter" | "all";
  source: string;
  agentId: string;
  isManager: boolean;
}

export default function ReportsClient({
  data,
  period,
  source,
  agentId,
  isManager,
}: ReportsClientProps) {
  const { language } = useLanguage();
  const isAr = language === "ar";
  const router = useRouter();
  const [toast, setToast] = useState("");

  const updateFilter = (next: Partial<{ period: string; source: string; agentId: string }>) => {
    const p = new URLSearchParams();
    p.set("period", next.period ?? period);
    p.set("source", next.source ?? source);
    if (isManager) p.set("agentId", next.agentId ?? agentId);
    router.push(`/admin/reports?${p.toString()}`);
  };

  // 4 Export to Excel (Managers only, and every export is logged — PDF Page 17)
  const handleExportExcel = async () => {
    const logRes = await logSkyLuxReportExportAction({ period, source, agentId });
    if (!logRes.success) {
      setToast(logRes.error || "Managers only");
      return;
    }

    const wb = XLSX.utils.book_new();
    const wsCampaigns = XLSX.utils.json_to_sheet(
      data.campaigns.map((c) => ({
        Campaign: c.nameEn,
        Area: c.area,
        Source: c.source,
        Leads: c.leadsCount,
        CostPerLeadEGP: c.cplNum,
        TotalSpendEGP: c.totalSpendEgp,
        Deals: c.dealsCount,
      }))
    );
    const wsLeads = XLSX.utils.json_to_sheet(data.exportRows);
    XLSX.utils.book_append_sheet(wb, wsCampaigns, "Campaign ROI");
    XLSX.utils.book_append_sheet(wb, wsLeads, "Leads Funnel");
    XLSX.writeFile(wb, `SkyLux-Reports-${new Date().toISOString().slice(0, 10)}.xlsx`);
    setToast("Excel report downloaded and logged in Audit Trail.");
  };

  return (
    <div className="space-y-6">
      {/* Header & Filter Controls: 1 This month ▾ | 2 Source ▾ | 3 Agent ▾ | 4 Export (PDF Page 17) */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#A0801F] dark:text-[#D4AF37]">
            {isAr ? "التقارير والحملات" : "REPORTS"}
          </div>
          <h1 className="font-serif-lux text-3xl sm:text-4xl font-bold text-ink mt-0.5">
            {isAr ? "أي الإعلانات والمستشارين يحققون المبيعات" : "Which ads and agents bring sales"}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* 1 This month ▾ */}
          <select
            value={period}
            onChange={(e) => updateFilter({ period: e.target.value })}
            className="px-3.5 py-2 rounded-xl bg-surface border border-line text-xs font-bold text-ink shadow-sm"
          >
            <option value="month">{isAr ? "هذا الشهر" : "This month"}</option>
            <option value="quarter">{isAr ? "الربع الحالي" : "This quarter"}</option>
            <option value="all">{isAr ? "كل الفترات" : "All time"}</option>
          </select>

          {/* 2 Source ▾ */}
          <select
            value={source}
            onChange={(e) => updateFilter({ source: e.target.value })}
            className="px-3.5 py-2 rounded-xl bg-surface border border-line text-xs font-bold text-ink shadow-sm"
          >
            <option value="ALL">{isAr ? "المصدر: الكل" : "Source: All"}</option>
            <option value="META_AD">Meta campaign</option>
            <option value="WEBSITE">Website</option>
            <option value="WHATSAPP">WhatsApp</option>
            <option value="PHONE_CALL">Phone calls</option>
          </select>

          {/* 3 Agent ▾ */}
          {isManager && (
            <select
              value={agentId}
              onChange={(e) => updateFilter({ agentId: e.target.value })}
              className="px-3.5 py-2 rounded-xl bg-surface border border-line text-xs font-bold text-ink shadow-sm"
            >
              <option value="ALL">{isAr ? "المستشار: الكل" : "Agent: All"}</option>
              {data.agents.map((ag) => (
                <option key={ag.id} value={ag.id}>
                  {ag.name}
                </option>
              ))}
            </select>
          )}

          {/* 4 Export (Managers only) */}
          {isManager && (
            <button
              type="button"
              onClick={handleExportExcel}
              className="btn-lux-gold px-4 py-2 text-xs inline-flex items-center gap-1.5"
            >
              <FileSpreadsheet size={14} />
              <span>{isAr ? "تصدير Excel" : "Export"}</span>
            </button>
          )}
        </div>
      </div>

      {toast && (
        <div className="p-3 rounded-xl bg-surface border border-[#D4AF37]/40 text-xs font-semibold text-ink flex items-center justify-between">
          <span>{toast}</span>
          <button onClick={() => setToast("")}>✕</button>
        </div>
      )}

      {/* 5 Leads and cost by campaign (PDF Page 17) */}
      <div className="p-6 rounded-2xl bg-surface border border-line shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-sm text-ink flex items-center gap-2">
            <TrendingUp size={16} className="text-[#D4AF37]" />
            <span>{isAr ? "العملاء وتكلفة العميل حسب الحملة الإعلانية" : "Leads and cost by campaign"}</span>
          </h2>
          {isManager && (
            <Link
              href="/admin/analytics"
              className="inline-flex items-center gap-1 text-xs font-bold text-[#A0801F] dark:text-[#D4AF37] hover:underline"
            >
              <BarChart2 size={13} />
              <span>{isAr ? "لوحة التحليلات المتقدمة ←" : "Advanced BI Heatmap →"}</span>
            </Link>
          )}
        </div>

        <div className="divide-y divide-line">
          {data.campaigns.map((camp) => (
            <div
              key={camp.id}
              className="py-3.5 flex flex-wrap items-center justify-between gap-3 text-sm"
            >
              <div>
                <span className="font-bold text-ink">
                  {isAr ? camp.nameAr : camp.nameEn}
                </span>
                <span className="text-xs text-muted"> · {camp.area}</span>
              </div>
              <div className="font-semibold text-ink text-xs sm:text-sm">
                {camp.leadsCount} {isAr ? "عميل" : "leads"} · EGP {camp.cplNum}{" "}
                {isAr ? "للعميل" : "each"} ·{" "}
                <span className="font-bold text-[#2F6B3A] dark:text-[#D4AF37]">
                  {camp.dealsCount} {isAr ? "صفقات" : camp.dealsCount === 1 ? "deal" : "deals"}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 6 How far leads get — Stage Funnel (PDF Page 17) */}
      <div className="p-6 rounded-2xl bg-surface border border-line shadow-sm space-y-4">
        <div>
          <h2 className="font-bold text-sm text-ink">
            {isAr ? "إلى أي مرحلة يصل العملاء (نسب التحويل)" : "How far leads get"}
          </h2>
          <p className="text-xs text-muted mt-0.5">
            {isAr ? "النسبة المئوية للعملاء الذين يصلون لكل مرحلة بيعية" : "The share of buyers reaching each sales stage"}
          </p>
        </div>

        <div className="text-sm font-semibold text-ink">
          Contacted {data.funnel.contactedPct}% · Qualified {data.funnel.qualifiedPct}% · Visit{" "}
          {data.funnel.visitPct}% · Offer/EOI {data.funnel.offerPct}% · Reserved{" "}
          {data.funnel.reservedPct}%
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-1">
          {[
            { label: isAr ? "تم التواصل" : "Contacted", pct: data.funnel.contactedPct },
            { label: isAr ? "مؤهل" : "Qualified", pct: data.funnel.qualifiedPct },
            { label: isAr ? "معاينة" : "Site visit", pct: data.funnel.visitPct },
            { label: isAr ? "عرض EOI" : "Offer / EOI", pct: data.funnel.offerPct },
            { label: isAr ? "حجز وتعاقد" : "Reserved+", pct: data.funnel.reservedPct },
          ].map((step) => (
            <div key={step.label} className="p-3.5 rounded-xl bg-page/70 border border-line space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-ink">
                <span>{step.label}</span>
                <span>{step.pct}%</span>
              </div>
              <div className="h-2 rounded-full bg-chip overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#D4AF37]"
                  style={{ width: `${Math.max(step.pct, 5)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Agent Conversion & Reply Time Table */}
      <div className="p-6 rounded-2xl bg-surface border border-line shadow-sm space-y-4">
        <h2 className="font-bold text-sm text-ink">
          {isAr ? "سرعة الرد والمعاينات والصفقات لكل مستشار" : "Agent reply time, visits and deals"}
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-start border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-line text-[11px] uppercase text-muted">
                <th className="py-2.5 px-3 text-start">{isAr ? "المستشار" : "Agent"}</th>
                <th className="py-2.5 px-3 text-start">{isAr ? "العملاء" : "Leads"}</th>
                <th className="py-2.5 px-3 text-start">{isAr ? "متوسط سرعة الرد" : "Avg reply time"}</th>
                <th className="py-2.5 px-3 text-start">{isAr ? "المعاينات" : "Site visits"}</th>
                <th className="py-2.5 px-3 text-start">{isAr ? "الصفقات" : "Deals"}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {data.agentStats.map((ag) => (
                <tr key={ag.id}>
                  <td className="py-3 px-3 font-bold text-ink">{ag.name}</td>
                  <td className="py-3 px-3 text-ink">{ag.leadsCount}</td>
                  <td className="py-3 px-3 text-muted">{ag.avgReplyMin} min</td>
                  <td className="py-3 px-3 text-ink">{ag.visitsCount}</td>
                  <td className="py-3 px-3 font-bold text-[#2F6B3A] dark:text-[#D4AF37]">
                    {ag.dealsCount}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
