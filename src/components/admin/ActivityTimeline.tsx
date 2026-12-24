"use client";

import React from "react";
import type { ActivityLogWithAdmin } from "@/db/queries/activity";
import { History, Clock, ShieldCheck } from "lucide-react";
import { useLanguage } from "@/components/LanguageContext";
import { translateLeadStatus, translateLeadPriority } from "@/lib/translate-lead";

interface ActivityTimelineProps {
  logs: ActivityLogWithAdmin[];
}

export default function ActivityTimeline({ logs }: ActivityTimelineProps) {
  const { t, language } = useLanguage();
  const isArabic = language === "ar";

  function formatActionTitle(action: string, metadata: Record<string,unknown>|null): string {
    if (isArabic) {
      switch (action) {
        case "lead.created":
          return "تم إنشاء الطلب عبر البوابة العامة";
        case "lead.status_changed":
          return `تم تغيير المرحلة: ${translateLeadStatus(String(metadata?.from??""), true)} ← ${translateLeadStatus(String(metadata?.to??""), true)}`;
        case "lead.priority_changed":
          return `تم تغيير الأولوية: ${translateLeadPriority(String(metadata?.from??""), true)} ← ${translateLeadPriority(String(metadata?.to??""), true)}`;
        case "lead.assigned":
          return `تم إسناد الطلب إلى: ${metadata?.assignedName || metadata?.assignedTo || t.admin.unassigned}`;
        case "lead.follow_up_updated":
          return metadata?.followUpAt
            ? `تمت جدولة موعد متابعة: ${metadata.followUpDateStr || metadata.followUpAt}`
            : "تم إلغاء موعد المتابعة";
        case "note.added":
          return "تمت إضافة ملاحظة داخلية جديدة";
        case "note.deleted":
          return "تم حذف ملاحظة داخلية";
        case "lead.updated":
          return "تم تحديث بيانات الطلب";
        default:
          return action.replace(".", " ");
      }
    }

    switch (action) {
      case "lead.created":
        return "Lead Created via Public Portal";
      case "lead.status_changed":
        return `Status changed: ${metadata?.from || "—"} → ${metadata?.to || "—"}`;
      case "lead.priority_changed":
        return `Priority changed: ${metadata?.from || "—"} → ${metadata?.to || "—"}`;
      case "lead.assigned":
        return `Assigned to: ${metadata?.assignedName || metadata?.assignedTo || "Unassigned"}`;
      case "lead.follow_up_updated":
        return metadata?.followUpAt
          ? `Follow-up scheduled: ${metadata.followUpDateStr || metadata.followUpAt}`
          : "Follow-up schedule cleared";
      case "note.added":
        return "Internal note logged";
      case "note.deleted":
        return "Internal note deleted";
      case "lead.updated":
        return "Lead details updated";
      default:
        return action.replace(".", " ").toUpperCase();
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center gap-2 pb-3 border-b border-line">
        <History size={16} className="text-[var(--crm-accent)]" />
        <h3 className="text-sm font-sans font-bold uppercase tracking-wider text-ink">
          {t.admin.auditHistory} ({logs.length})
        </h3>
      </div>

      <div className="flex flex-col gap-3">
        {logs.length === 0 ? (
          <div className="p-6 rounded-xl border border-line bg-chip/40 text-center text-xs text-muted">
            {t.admin.noAuditHistory}
          </div>
        ) : (
          logs.map((log) => (
            <div
              key={log.id}
              className="p-4 rounded-xl border border-line bg-chip/40 flex items-start justify-between gap-4 text-xs shadow-sm"
            >
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-md bg-[#D4AF37]/10 text-[var(--crm-accent)] flex items-center justify-center shrink-0 mt-0.5">
                  <ShieldCheck size={12} />
                </div>

                <div className="flex flex-col gap-1">
                  <span className="font-semibold text-ink">
                    {formatActionTitle(log.action, log.metadata)}
                  </span>
                  <span className="text-[11px] text-muted">
                    {isArabic ? "بواسطة" : "by"}{" "}
                    {log.adminName || (isArabic ? "النظام / البوابة العامة" : "System / Public Portal")}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1 text-[10px] font-sans text-muted shrink-0" dir="ltr">
                <Clock size={10} />
                <span>
                  {new Date(log.createdAt).toLocaleString(isArabic ? "ar-EG" : "en-US", {
                    timeZone: "Africa/Cairo",
                    dateStyle: "short",
                    timeStyle: "short",
                  })}
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
