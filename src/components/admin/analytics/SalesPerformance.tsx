"use client";

import { useLanguage } from "@/components/LanguageContext";
import type { salesPerformance } from "@/lib/sales-performance";

export default function SalesPerformance({ data }: { data: ReturnType<typeof salesPerformance> }) {
  const { language } = useLanguage();
  const isAr = language === "ar";
  return (
    <>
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

        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 pt-1">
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
                  style={{ width: `${step.pct}%` }}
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
          <table className="w-full min-w-[520px] text-start border-collapse text-xs sm:text-sm">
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
                  <td className="py-3 px-3 text-muted">{ag.avgReplyMin === null ? "—" : isAr ? `${ag.avgReplyMin} دقيقة` : `${ag.avgReplyMin} min`}</td>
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
    </>
  );
}
