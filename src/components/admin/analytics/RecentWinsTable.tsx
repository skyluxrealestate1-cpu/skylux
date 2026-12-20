"use client";

import React from "react";
import Link from "next/link";
import { Award, ArrowRight } from "lucide-react";
import { useLanguage } from "@/components/LanguageContext";
import type { RecentWinItem } from "@/types";
import { translateLeadTerm, translateCompanyName } from "@/lib/translate-lead";

interface RecentWinsTableProps {
  data: RecentWinItem[];
}

export default function RecentWinsTable({ data }: RecentWinsTableProps) {
  const { t, language } = useLanguage();
  const isArabic = language === "ar";

  return (
    <div className="w-full rounded-2xl bg-surface border border-line p-5 sm:p-6 shadow-sm flex flex-col justify-between">
      <div className="flex items-center justify-between pb-4 border-b border-line mb-3">
        <div>
          <div className="flex items-center gap-2">
            <Award size={15} className="text-emerald-400 shrink-0" />
            <h3 className="text-sm font-sans font-bold uppercase tracking-wider text-ink">
              {t.admin.tableRecentWins}
            </h3>
          </div>
          <p className="text-[11px] text-muted font-sans mt-0.5">
            {t.admin.tableRecentWinsDesc}
          </p>
        </div>
        <span className="px-2 py-0.5 text-[10px] font-sans font-bold rounded-md bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
          {data.length} {t.admin.statusCompleted}
        </span>
      </div>

      {data.length === 0 ? (
        <div className="p-8 text-center text-xs text-muted font-sans">
          {t.admin.noRequestsYet}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-start text-xs font-sans">
            <thead className="bg-chip/50 border-b border-line text-[10px] uppercase tracking-wider text-muted">
              <tr>
                <th className="py-2.5 px-3 text-start">{t.admin.requestId}</th>
                <th className="py-2.5 px-3 text-start">{t.admin.company}</th>
                <th className="py-2.5 px-3 text-start">{t.admin.colCompletedBy}</th>
                <th className="py-2.5 px-3 text-end">{t.admin.colCompletionDate}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {data.map((lead) => {
                let formattedDate = "";
                try {
                  formattedDate = new Date(lead.updatedAt).toLocaleDateString(
                    isArabic ? "ar-EG" : "en-US",
                    { month: "short", day: "numeric" }
                  );
                } catch {
                  formattedDate = lead.updatedAt;
                }

                return (
                  <tr
                    key={lead.id}
                    className="hover:bg-chip/50 transition-colors border-l-2 border-emerald-500/40 rtl:border-l-0 rtl:border-r-2"
                  >
                    <td className="py-2.5 px-3 font-bold">
                      <Link
                        href={`/admin/leads/${lead.id}`}
                        className="text-[var(--crm-accent)] hover:underline"
                        dir="ltr"
                      >
                        {lead.requestId}
                      </Link>
                    </td>
                    <td className="py-2.5 px-3 text-ink font-sans">
                      <div className="font-semibold text-xs">
                        {translateCompanyName(lead.companyName, isArabic)}
                      </div>
                      <div className="text-[10px] text-muted">
                        {translateLeadTerm(lead.industry, isArabic)}
                      </div>
                    </td>
                    <td className="py-2.5 px-3 text-muted">
                      {lead.assignedAdminName || (isArabic ? "فريق العمليات المركزي" : "Operations Team")}
                    </td>
                    <td className="py-2.5 px-3 text-end text-muted">
                      {formattedDate}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
