"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, AlertCircle } from "lucide-react";
import StatusBadge from "@/components/admin/StatusBadge";
import PriorityBadge from "@/components/admin/PriorityBadge";
import { useLanguage } from "@/components/LanguageContext";
import type { StaleLeadItem } from "@/types";
import { translateCompanyName } from "@/lib/translate-lead";

interface StaleLeadsTableProps {
  data: StaleLeadItem[];
}

export default function StaleLeadsTable({ data }: StaleLeadsTableProps) {
  const { t, language } = useLanguage();
  const isArabic = language === "ar";

  return (
    <div className="w-full rounded-2xl bg-surface border border-line p-5 sm:p-6 shadow-sm flex flex-col justify-between">
      <div className="flex items-center justify-between pb-4 border-b border-line mb-3">
        <div>
          <div className="flex items-center gap-2">
            <AlertCircle size={15} className="text-amber-400 shrink-0" />
            <h3 className="text-sm font-sans font-bold uppercase tracking-wider text-ink">
              {t.admin.tableStaleLeads}
            </h3>
          </div>
          <p className="text-[11px] text-muted font-sans mt-0.5">
            {t.admin.tableStaleLeadsDesc}
          </p>
        </div>
        <span className="px-2 py-0.5 text-[10px] font-sans font-bold rounded-md bg-amber-500/10 text-amber-400 border border-amber-500/20">
          {data.length} {t.admin.kpiNeedsTriage}
        </span>
      </div>

      {data.length === 0 ? (
        <div className="p-8 text-center text-xs text-muted font-sans">
          {isArabic
            ? "✓ جميع الطلبات يتم التواصل معها وتحديثها بانتظام دون تأخير."
            : "✓ All leads have been actively contacted and updated."}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-start text-xs font-sans">
            <thead className="bg-chip/50 border-b border-line text-[10px] uppercase tracking-wider text-muted">
              <tr>
                <th className="py-2.5 px-3 text-start">{t.admin.requestId}</th>
                <th className="py-2.5 px-3 text-start">{t.admin.company}</th>
                <th className="py-2.5 px-3 text-start">{t.admin.status}</th>
                <th className="py-2.5 px-3 text-start">{t.admin.priority}</th>
                <th className="py-2.5 px-3 text-center">{t.admin.colDaysStuck}</th>
                <th className="py-2.5 px-3 text-end">{t.admin.action}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {data.map((lead) => {
                const isVeryStale = lead.daysStuck > 14;

                return (
                  <tr key={lead.id} className="hover:bg-chip/50 transition-colors">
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
                      <div className="text-[10px] text-muted">{lead.name}</div>
                    </td>
                    <td className="py-2.5 px-3">
                      <StatusBadge status={lead.status} size="sm" />
                    </td>
                    <td className="py-2.5 px-3">
                      <PriorityBadge priority={lead.priority} size="sm" />
                    </td>
                    <td className="py-2.5 px-3 text-center">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold ${
                          isVeryStale
                            ? "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                            : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                        }`}
                        dir="ltr"
                      >
                        {lead.daysStuck}{isArabic ? " يوم" : "d"}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-end">
                      <Link
                        href={`/admin/leads/${lead.id}`}
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-[var(--crm-accent)] hover:text-[var(--crm-accent)]/80 transition-colors"
                      >
                        <span>{t.admin.manage}</span>
                        <ArrowRight size={11} className="rtl:rotate-180" />
                      </Link>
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
