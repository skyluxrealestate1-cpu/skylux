"use client";

import SkySelect from "@/components/admin/SkySelect";
import React, { useState } from "react";
import Link from "next/link";
import {
  Shield,
  Clock,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Trash2,
  Mail,
  User,
  Search,
  Filter,
  ArrowLeft,
  Bell,
  Sparkles,
  FileText,
} from "lucide-react";
import { useLanguage } from "@/components/LanguageContext";
import {
  translateNotificationType,
  translateNotificationMessage,
} from "@/lib/translate-lead";

export interface NotificationAuditItem {
  id: number;
  userId: string;
  recipientName: string | null;
  recipientEmail: string | null;
  actorId: string | null;
  leadId: number | null;
  type: string;
  titleEn: string;
  titleAr: string;
  messageEn: string;
  messageAr: string;
  link: string;
  isRead: boolean;
  readAt: Date | null;
  isDeleted: boolean;
  createdAt: Date;
}

interface NotificationAuditClientProps {
  logs: NotificationAuditItem[];
}

export default function NotificationAuditClient({ logs }: NotificationAuditClientProps) {
  const { t, language } = useLanguage();
  const isArabic = language === "ar";
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const types = [
    { key: "ALL", labelEn: "All Events", labelAr: "كافة الأحداث" },
    { key: "LEAD_CREATED", labelEn: "Lead Created", labelAr: "طلب جديد" },
    { key: "LEAD_ASSIGNED", labelEn: "Lead Assigned", labelAr: "إسناد عميل" },
    { key: "STATUS_CHANGED", labelEn: "Status Change", labelAr: "تغيير مرحلة" },
    { key: "PRIORITY_CHANGED", labelEn: "Priority Change", labelAr: "تغيير أولوية" },
    { key: "NOTE_ADDED", labelEn: "Note Added", labelAr: "إضافة ملاحظة" },
    { key: "FOLLOW_UP", labelEn: "Follow-up", labelAr: "متابعة مجدولة" },
  ];

  const filteredLogs = logs.filter((item) => {
    // Type filter
    if (typeFilter !== "ALL" && item.type !== typeFilter) return false;

    // Status filter
    if (statusFilter === "UNREAD" && item.isRead) return false;
    if (statusFilter === "READ" && !item.isRead) return false;
    if (statusFilter === "DELETED" && !item.isDeleted) return false;

    // Search filter
    if (search.trim()) {
      const q = search.toLowerCase();
      const matchRecipient =
        item.recipientName?.toLowerCase().includes(q) ||
        item.recipientEmail?.toLowerCase().includes(q);
      const matchContent =
        item.titleEn.toLowerCase().includes(q) ||
        item.titleAr.toLowerCase().includes(q) ||
        item.messageEn.toLowerCase().includes(q) ||
        item.messageAr.toLowerCase().includes(q);
      const matchLead = item.leadId?.toString().includes(q);
      return matchRecipient || matchContent || matchLead;
    }

    return true;
  });

  const getTypeBadgeStyle = (type: string) => {
    switch (type) {
      case "LEAD_CREATED":
        return "bg-emerald-500/10 text-emerald-400 border-emerald-500/30";
      case "LEAD_ASSIGNED":
        return "bg-indigo-500/10 text-indigo-400 border-indigo-500/30";
      case "STATUS_CHANGED":
        return "bg-[#D4AF37]/10 text-[var(--crm-accent)] border-[#D4AF37]/30";
      case "PRIORITY_CHANGED":
        return "bg-amber-500/10 text-amber-400 border-amber-500/30";
      case "NOTE_ADDED":
        return "bg-purple-500/10 text-purple-400 border-purple-500/30";
      case "FOLLOW_UP":
        return "bg-cyan-500/10 text-cyan-400 border-cyan-500/30";
      default:
        return "bg-chip text-muted border-line";
    }
  };

  const formatTimestamp = (date: Date | string) => {
    try {
      const d = new Date(date);
      return d.toLocaleString(isArabic ? "ar-EG" : "en-US", {
        dateStyle: "short",
        timeStyle: "short",
        timeZone: "Africa/Cairo",
      });
    } catch {
      return "";
    }
  };

  const totalCount = logs.length;
  const unreadCount = logs.filter((l) => !l.isRead).length;
  const deletedCount = logs.filter((l) => l.isDeleted).length;

  return (
    <div className="flex flex-col gap-6 pb-16">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/leads"
            className="p-2.5 rounded-xl bg-chip hover:bg-chip-hover border border-line text-ink transition-colors"
            title={t.admin.backToLeads}
          >
            <ArrowLeft size={16} className="rtl:rotate-180" />
          </Link>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="font-serif-lux text-3xl sm:text-4xl font-bold text-ink">
                {isArabic ? "سجل إشعارات النظام الموثق" : "Notification Audit Stream"}
              </h1>
              <span className="px-2.5 py-0.5 rounded-md text-[10px] font-sans font-bold bg-[#D4AF37]/10 text-[var(--crm-accent)] border border-[#D4AF37]/30">
                {isArabic ? "مشرف عام" : "SUPER ADMIN"}
              </span>
            </div>
            <p className="text-xs text-muted font-sans mt-1">
              {isArabic
                ? "سجل رقابي شامل لجميع التنبيهات المرسلة وحالات القراءة والحذف المؤرشفة"
                : "Full audit record of all notifications, read receipts, and soft-deletions across the CRM."}
            </p>
          </div>
        </div>

        {/* Counter Badges */}
        <div className="flex items-center gap-2 font-sans text-xs">
          <div className="px-3 py-1.5 rounded-xl bg-chip border border-line flex items-center gap-2 text-ink">
            <Bell size={13} className="text-[var(--crm-accent)]" />
            <span>{isArabic ? `${totalCount} إجمالي` : `${totalCount} Total`}</span>
          </div>
          <div className="px-3 py-1.5 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center gap-2 text-rose-400">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
            <span>{isArabic ? `${unreadCount} غير مقروء` : `${unreadCount} Unread`}</span>
          </div>
          <div className="px-3 py-1.5 rounded-xl bg-muted/10 border border-line flex items-center gap-2 text-soft">
            <Trash2 size={12} />
            <span>{isArabic ? `${deletedCount} محذوف` : `${deletedCount} Dismissed`}</span>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-2xl bg-surface border border-line flex flex-col md:flex-row items-center justify-between gap-3 shadow-sm">
        {/* Search */}
        <div className="relative w-full md:w-80">
          <Search size={14} className="absolute top-3 left-3 text-soft rtl:left-auto rtl:right-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={
              isArabic ? "...بحث بالمستلم أو محتوى الإشعار أو كود العميل" : "Search recipient, content, or lead ID..."
            }
            className="w-full bg-chip border border-line rounded-xl pl-9 pr-3 py-2 text-xs text-ink placeholder:text-soft focus:outline-none focus:border-[#D4AF37] rtl:pl-3 rtl:pr-9 font-sans"
          />
        </div>

        {/* Type Filter Buttons */}
        <div className="flex flex-wrap items-center gap-1.5 w-full md:w-auto">
          {types.map((tp) => (
            <button
              key={tp.key}
              type="button"
              onClick={() => setTypeFilter(tp.key)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-sans font-bold transition-all ${
                typeFilter === tp.key
                  ? "bg-[#D4AF37] hover:bg-[#DEC164] text-[#0B1428] shadow-sm"
                  : "bg-chip text-muted hover:text-ink border border-line"
              }`}
            >
              {isArabic ? tp.labelAr : tp.labelEn}
            </button>
          ))}
        </div>

        {/* Status Filter */}
        <div className="flex items-center gap-1.5 shrink-0 self-end md:self-auto">
          <SkySelect
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-chip border border-line rounded-xl px-2.5 py-1.5 text-xs text-ink font-sans focus:outline-none focus:border-[#D4AF37]"
          >
            <option value="ALL">{isArabic ? "كل الحالات" : "All Status"}</option>
            <option value="UNREAD">{isArabic ? "غير مقروء فقط" : "Unread Only"}</option>
            <option value="READ">{isArabic ? "مقروء فقط" : "Read Only"}</option>
            <option value="DELETED">{isArabic ? "محذوف من الجرس" : "Dismissed Only"}</option>
          </SkySelect>
        </div>
      </div>

      {/* Audit Table */}
      <div className="rounded-2xl border border-line bg-surface overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left rtl:text-right font-sans">
            <thead className="bg-chip/60 border-b border-line text-soft uppercase font-sans text-[10px] tracking-wider">
              <tr>
                <th className="py-3 px-4">ID</th>
                <th className="py-3 px-4">{isArabic ? "نوع الإشعار" : "Event Type"}</th>
                <th className="py-3 px-4">{isArabic ? "المستلم" : "Recipient"}</th>
                <th className="py-3 px-4">{isArabic ? "عنوان التنبيه" : "Title & Summary"}</th>
                <th className="py-3 px-4">{isArabic ? "العميل المرتبط" : "Linked Lead"}</th>
                <th className="py-3 px-4">{isArabic ? "حالة الإشعار" : "Status"}</th>
                <th className="py-3 px-4">{isArabic ? "الوقت" : "Dispatched At"}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/40">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-soft font-sans">
                    {isArabic ? "لا توجد إشعارات مطابقة لمعايير البحث" : "No audit records found"}
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log) => {
                  const title = isArabic ? log.titleAr : log.titleEn;
                  const message = isArabic ? log.messageAr : log.messageEn;

                  return (
                    <tr
                      key={log.id}
                      className="hover:bg-chip/30 transition-colors"
                    >
                      {/* ID */}
                      <td className="py-3 px-4 font-sans text-soft">
                        #{log.id}
                      </td>

                      {/* Type Badge */}
                      <td className="py-3 px-4">
                        <span
                          className={`inline-block px-2 py-0.5 rounded-md text-[10px] font-sans font-bold uppercase border ${getTypeBadgeStyle(
                            log.type
                          )}`}
                        >
                          {translateNotificationType(log.type, isArabic)}
                        </span>
                      </td>

                      {/* Recipient */}
                      <td className="py-3 px-4 font-sans">
                        <div className="flex flex-col">
                          <span className="font-bold text-ink">
                            {log.recipientName || (isArabic ? "المسؤول" : "Admin")}
                          </span>
                          <span className="text-[10px] text-soft">
                            {log.recipientEmail || log.userId}
                          </span>
                        </div>
                      </td>

                      {/* Title & Message */}
                      <td className="py-3 px-4 max-w-sm">
                        <div className="flex flex-col">
                          <span className="font-bold text-ink line-clamp-1">
                            {translateNotificationMessage(title, isArabic)}
                          </span>
                          <span className="text-muted text-[11px] line-clamp-2 mt-0.5">
                            {translateNotificationMessage(message, isArabic)}
                          </span>
                        </div>
                      </td>

                      {/* Linked Lead */}
                      <td className="py-3 px-4 font-sans">
                        {log.leadId ? (
                          <Link
                            href={log.link}
                            className="inline-flex items-center gap-1 text-[var(--crm-accent)] hover:underline font-bold"
                          >
                            <span>{isArabic ? `طلب عميل #${log.leadId}` : `Lead #${log.leadId}`}</span>
                            <ExternalLink size={10} className="rtl:rotate-180" />
                          </Link>
                        ) : (
                          <span className="text-soft">—</span>
                        )}
                      </td>

                      {/* Status */}
                      <td className="py-3 px-4 font-sans text-[10px]">
                        <div className="flex flex-col gap-1">
                          {log.isRead ? (
                            <span className="inline-flex items-center gap-1 text-emerald-500 font-bold">
                              <CheckCircle2 size={11} />
                              <span>{isArabic ? "مقروء" : "Read"}</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-rose-400 font-bold">
                              <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                              <span>{isArabic ? "غير مقروء" : "Unread"}</span>
                            </span>
                          )}

                          {log.isDeleted && (
                            <span className="inline-flex items-center gap-1 text-soft italic">
                              <Trash2 size={9} />
                              <span>{isArabic ? "تم الإخفاء" : "Dismissed"}</span>
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Dispatched At */}
                      <td className="py-3 px-4 font-sans text-[11px] text-soft whitespace-nowrap">
                        <div className="flex items-center gap-1">
                          <Clock size={11} />
                          <span>{formatTimestamp(log.createdAt)}</span>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
