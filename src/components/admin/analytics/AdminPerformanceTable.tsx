"use client";

import React, { useState } from "react";
import { ArrowUpDown, Shield } from "lucide-react";
import { useLanguage } from "@/components/LanguageContext";
import type { AdminPerformanceStat } from "@/types";

interface AdminPerformanceTableProps {
  data: AdminPerformanceStat[];
}

type SortField = "adminName" | "totalAssigned" | "completed" | "avgDays" | "completionRate";

export default function AdminPerformanceTable({ data }: AdminPerformanceTableProps) {
  const { t } = useLanguage();
  const [sortField, setSortField] = useState<SortField>("completed");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortOrder("desc");
    }
  };

  const sortedData = [...data].sort((a, b) => {
    const aVal = a[sortField];
    const bVal = b[sortField];
    if (typeof aVal === "string" && typeof bVal === "string") {
      return sortOrder === "asc"
        ? aVal.localeCompare(bVal)
        : bVal.localeCompare(aVal);
    }
    return sortOrder === "asc"
      ? (Number(aVal) || 0) - (Number(bVal) || 0)
      : (Number(bVal) || 0) - (Number(aVal) || 0);
  });

  return (
    <div className="w-full rounded-2xl bg-surface border border-line p-5 sm:p-6 shadow-sm flex flex-col justify-between">
      <div className="pb-4 border-b border-line mb-3">
        <h3 className="text-sm font-sans font-bold uppercase tracking-wider text-ink">
          {t.admin.chartAdminPerf}
        </h3>
        <p className="text-[11px] text-muted font-sans mt-0.5">
          {t.admin.chartAdminPerfDesc}
        </p>
      </div>

      {data.length === 0 ? (
        <div className="p-8 text-center text-xs text-muted">
          {t.admin.noAuditsYet}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-start text-xs font-sans">
            <thead className="bg-chip/50 border-b border-line text-[10px] uppercase tracking-wider text-muted">
              <tr>
                <th
                  onClick={() => handleSort("adminName")}
                  className="py-2.5 px-3 text-start cursor-pointer hover:text-ink transition-colors"
                >
                  <div className="inline-flex items-center gap-1.5">
                    <span>{t.admin.contact}</span>
                    <ArrowUpDown size={11} />
                  </div>
                </th>
                <th
                  onClick={() => handleSort("totalAssigned")}
                  className="py-2.5 px-3 text-center cursor-pointer hover:text-ink transition-colors"
                >
                  <div className="inline-flex items-center gap-1.5">
                    <span>{t.admin.colAssignedTotal}</span>
                    <ArrowUpDown size={11} />
                  </div>
                </th>
                <th
                  onClick={() => handleSort("completed")}
                  className="py-2.5 px-3 text-center cursor-pointer hover:text-ink transition-colors"
                >
                  <div className="inline-flex items-center gap-1.5">
                    <span>{t.admin.colCompletedTotal}</span>
                    <ArrowUpDown size={11} />
                  </div>
                </th>
                <th
                  onClick={() => handleSort("avgDays")}
                  className="py-2.5 px-3 text-center cursor-pointer hover:text-ink transition-colors"
                >
                  <div className="inline-flex items-center gap-1.5">
                    <span>{t.admin.colAvgSpeed}</span>
                    <ArrowUpDown size={11} />
                  </div>
                </th>
                <th
                  onClick={() => handleSort("completionRate")}
                  className="py-2.5 px-3 text-end cursor-pointer hover:text-ink transition-colors"
                >
                  <div className="inline-flex items-center gap-1.5">
                    <span>{t.admin.colSuccessRate}</span>
                    <ArrowUpDown size={11} />
                  </div>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {sortedData.map((admin) => (
                <tr key={admin.adminId} className="hover:bg-chip/50 transition-colors">
                  <td className="py-3 px-3">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-md bg-[#D4AF37]/10 text-[var(--crm-accent)] flex items-center justify-center shrink-0">
                        <Shield size={12} />
                      </div>
                      <div className="flex flex-col min-w-0">
                        <span className="font-semibold text-ink truncate">
                          {admin.adminName}
                        </span>
                        <span className="text-[10px] text-muted truncate" dir="ltr">
                          {admin.adminEmail}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-3 text-center font-bold text-ink">
                    {admin.totalAssigned}
                  </td>
                  <td className="py-3 px-3 text-center font-bold text-emerald-400">
                    {admin.completed}
                  </td>
                  <td className="py-3 px-3 text-center text-muted">
                    {admin.avgDays > 0 ? `${admin.avgDays}d` : "—"}
                  </td>
                  <td className="py-3 px-3 text-end">
                    <div className="inline-flex items-center gap-2">
                      <div className="w-16 h-1.5 rounded-full bg-chip overflow-hidden hidden sm:block">
                        <div
                          className="h-full rounded-full bg-emerald-400"
                          style={{ width: `${admin.completionRate}%` }}
                        />
                      </div>
                      <span className="font-bold text-ink">{admin.completionRate}%</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
