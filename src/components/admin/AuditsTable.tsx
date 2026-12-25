"use client";

import React, { useState } from "react";
import Link from "next/link";
import { DetailedActivityLog } from "@/db/queries/activity";
import AuditDetailModal from "@/components/admin/AuditDetailModal";
import {
  ShieldCheck,
  Clock,
  User,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  Eye,
  FileText,
} from "lucide-react";
import { useLanguage } from "@/components/LanguageContext";

interface AuditsTableProps {
  logs: DetailedActivityLog[];
  total: number;
  page: number;
  totalPages: number;
  currentSearch?: string;
  currentAction?: string;
  currentAdminId?: string;
}

function getActionColor(action: string) {
  if (action.includes("created") || action.includes("paid")) {
    return "bg-[#2F6B3A]/15 text-[#2F6B3A] dark:text-[#A7F3D0] border-[#2F6B3A]/30";
  }
  if (action.includes("status") || action.includes("priority") || action.includes("stage")) {
    return "bg-[#F0DCA0] text-[#0B1428] border-[#D4AF37]/50";
  }
  if (action.includes("assigned") || action.includes("reserved")) {
    return "bg-[#D4AF37]/20 text-[#5C4810] dark:text-[#F0DCA0] border-[#D4AF37]/40";
  }
  if (action.includes("disabled") || action.includes("deleted") || action.includes("clear") || action.includes("cancelled")) {
    return "bg-[#9A2F2F]/15 text-[#9A2F2F] dark:text-[#F0DCA0] border-[#9A2F2F]/30";
  }
  return "bg-chip text-ink border-line";
}

import { translateActivityAction } from "@/lib/translate-lead";


export default function AuditsTable({
  logs,
  total,
  page,
  totalPages,
  currentSearch = "",
  currentAction = "",
  currentAdminId = "",
}: AuditsTableProps) {
  const [selectedLog, setSelectedLog] = useState<DetailedActivityLog | null>(null);
  const { language } = useLanguage();
  const isArabic = language === "ar";

  return (
    <>
      <div className="rounded-2xl border border-line bg-surface overflow-hidden shadow-xl">
        {logs.length === 0 ? (
          <div className="p-16 text-center text-xs text-faint font-sans">
            {isArabic
              ? "لا توجد أحداث تدقيق مطابقة لمعايير البحث المحددة."
              : "No audit events found matching the selected criteria."}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left rtl:text-right text-xs">
              <thead className="bg-elevated border-b border-line text-[10px] font-sans uppercase tracking-wider text-soft">
                <tr>
                  <th className="py-3.5 px-4">{isArabic ? "معرف الحدث" : "Event ID"}</th>
                  <th className="py-3.5 px-4">{isArabic ? "نوع الإجراء" : "Action Type"}</th>
                  <th className="py-3.5 px-4">{isArabic ? "القائم بالإجراء (الموظف)" : "Actor (Staff)"}</th>
                  <th className="py-3.5 px-4">{isArabic ? "الهدف / العميل" : "Target / Lead"}</th>
                  <th className="py-3.5 px-4">{isArabic ? "التوقيت (القاهرة)" : "Timestamp (Cairo)"}</th>
                  <th className="py-3.5 px-4 text-right rtl:text-left">{isArabic ? "التفاصيل" : "Details"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {logs.map((log) => (
                  <tr
                    key={log.id}
                    className="hover:bg-elevated transition-colors cursor-pointer group"
                    onClick={() => setSelectedLog(log)}
                  >
                    <td className="py-4 px-4 font-sans font-bold text-soft">
                      #{log.id}
                    </td>

                    <td className="py-4 px-4">
                      <span
                        className={`inline-flex items-center gap-1 font-sans text-[10px] font-bold px-2.5 py-1 rounded-md border uppercase ${getActionColor(
                          log.action
                        )}`}
                      >
                        {translateActivityAction(log.action, isArabic)}
                      </span>
                    </td>

                    <td className="py-4 px-4 text-ink font-medium">
                      <div>{log.adminName || (isArabic ? "النظام / البوابة العامة" : "System / Public Portal")}</div>
                      {log.adminEmail && (
                        <div className="text-[10px] text-faint font-sans" dir="ltr">
                          {log.adminEmail}
                        </div>
                      )}
                    </td>

                    <td className="py-4 px-4 font-sans text-muted">
                      {log.leadId ? (
                        <span className="text-[var(--crm-accent)] font-bold flex items-center gap-1">
                          <FileText size={12} />
                          {log.leadRequestId || (isArabic ? `طلب #${log.leadId}` : `Lead #${log.leadId}`)}
                        </span>
                      ) : (
                        <span className="text-faint">{String(log.metadata?.requestId || log.metadata?.leadId || "—")}</span>
                      )}
                    </td>

                    <td className="py-4 px-4 font-sans text-[11px] text-faint">
                      {new Date(log.createdAt).toLocaleString(isArabic ? "ar-EG" : "en-US", {
                        timeZone: "Africa/Cairo",
                        dateStyle: "short",
                        timeStyle: "short",
                      })}
                    </td>

                    <td className="py-4 px-4 text-right rtl:text-left">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedLog(log);
                        }}
                        className="inline-flex items-center gap-1 bg-chip hover:bg-[#D4AF37] text-ink hover:text-white text-[10px] font-sans font-bold px-3 py-1.5 rounded-lg transition-colors uppercase border border-line hover:border-[#D4AF37]"
                      >
                        <Eye size={12} />
                        <span>{isArabic ? "فحص السجل" : "Inspect"}</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="p-4 border-t border-line flex items-center justify-between text-xs font-sans text-soft">
            <span>
              {isArabic
                ? `صفحة ${page} من ${totalPages} (${total} حدث مسجل)`
                : `Page ${page} of ${totalPages} ({total} events logged)`}
            </span>

            <div className="flex items-center gap-2">
              {page > 1 && (
                <Link
                  href={`/admin/audit-trail?page=${page - 1}${currentSearch ? `&search=${currentSearch}` : ""}${currentAction ? `&action=${currentAction}` : ""}${currentAdminId ? `&adminId=${currentAdminId}` : ""}`}
                  className="p-2 rounded-lg bg-chip hover:bg-chip-hover text-ink border border-line transition-colors"
                >
                  <ChevronLeft size={14} className="rtl:rotate-180" />
                </Link>
              )}
              {page < totalPages && (
                <Link
                  href={`/admin/audit-trail?page=${page + 1}${currentSearch ? `&search=${currentSearch}` : ""}${currentAction ? `&action=${currentAction}` : ""}${currentAdminId ? `&adminId=${currentAdminId}` : ""}`}
                  className="p-2 rounded-lg bg-chip hover:bg-chip-hover text-ink border border-line transition-colors"
                >
                  <ChevronRight size={14} className="rtl:rotate-180" />
                </Link>
              )}
            </div>
          </div>
        )}
      </div>

      {/* JSON Inspection Modal */}
      <AuditDetailModal
        log={selectedLog}
        onClose={() => setSelectedLog(null)}
      />
    </>
  );
}
