"use client";

import React from "react";
import { X, ShieldCheck, Clock, User, FileText, ArrowRight } from "lucide-react";
import Link from "next/link";
import type { DetailedActivityLog } from "@/db/queries/activity";
import { useLanguage } from "@/components/LanguageContext";
import { translateActivityAction } from "@/lib/translate-lead";

interface AuditDetailModalProps {
  log: DetailedActivityLog | null;
  onClose: () => void;
}

export default function AuditDetailModal({ log, onClose }: AuditDetailModalProps) {
  const { language } = useLanguage();
  const isArabic = language === "ar";

  if (!log) return null;

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn cursor-pointer"
    >
      <div
        className="fixed inset-0"
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        onClick={(e) => e.stopPropagation()}
        className="max-w-xl w-full glass-panel border border-white/10 rounded-2xl p-6 shadow-2xl relative z-10 flex flex-col gap-6 scale-in max-h-[85vh] overflow-y-auto cursor-default"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-white/5 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#D4AF37]/10 text-[var(--crm-accent)] border border-[#D4AF37]/30 flex items-center justify-center shrink-0 shadow-sm">
              <ShieldCheck size={20} />
            </div>

            <div className="flex flex-col">
              <span className="font-sans font-bold text-sm uppercase text-white tracking-wider">
                {isArabic ? `حدث تدقيق رقابي #${log.id}` : `Audit Event #${log.id}`}
              </span>
              <span className="text-[11px] font-sans text-[var(--crm-accent)] font-semibold">
                {translateActivityAction(log.action, isArabic)}
              </span>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1 rounded-lg text-white/40 hover:text-white hover:bg-white/5 transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        {/* Metadata Details Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="p-3.5 rounded-xl bg-white/[0.02] border border-white/5 flex flex-col gap-1">
            <span className="text-[10px] font-sans uppercase text-white/40 flex items-center gap-1">
              <User size={10} className="text-[var(--crm-accent)]" />
              {isArabic ? "المسؤول المنفذ (القائم بالإجراء)" : "Actor (Administrator)"}
            </span>
            <div className="font-semibold text-white text-sm">
              {log.adminName || (isArabic ? "النظام / البوابة العامة" : "System / Public Webhook")}
            </div>
            {log.adminEmail && (
              <span className="text-[11px] font-sans text-white/50" dir="ltr">{log.adminEmail}</span>
            )}
          </div>

          <div className="p-3.5 rounded-xl bg-white/[0.02] border border-white/5 flex flex-col gap-1">
            <span className="text-[10px] font-sans uppercase text-white/40 flex items-center gap-1">
              <Clock size={10} className="text-[var(--crm-accent)]" />
              {isArabic ? "توقيت الحدث (توقيت القاهرة)" : "Timestamp (Cairo Time)"}
            </span>
            <div className="font-sans text-white text-xs font-semibold">
              {new Date(log.createdAt).toLocaleString(isArabic ? "ar-EG" : "en-US", {
                timeZone: "Africa/Cairo",
                dateStyle: "full",
                timeStyle: "medium",
              })}
            </div>
          </div>
        </div>

        {/* Linked Lead (if any) */}
        {log.leadId && (
          <div className="p-3.5 rounded-xl bg-[#D4AF37]/5 border border-[#D4AF37]/20 flex items-center justify-between gap-4 text-xs">
            <div className="flex items-center gap-2.5">
              <FileText size={16} className="text-[var(--crm-accent)]" />
              <div>
                <span className="text-[10px] font-sans uppercase text-white/40 block">
                  {isArabic ? "طلب العميل المرتبط" : "Associated Lead Blueprint"}
                </span>
                <span className="font-sans font-bold text-white">
                  {log.leadRequestId || (isArabic ? `طلب عميل #${log.leadId}` : `Lead #${log.leadId}`)}
                </span>
                {log.leadCompanyName && (
                  <span className="text-white/60 mx-2">({log.leadCompanyName})</span>
                )}
              </div>
            </div>

            <Link
              href={`/admin/leads/${log.leadId}`}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#D4AF37] hover:bg-[#DEC164] text-[#0B1428] font-sans font-bold text-[10px] uppercase transition-all"
            >
              <span>{isArabic ? "عرض تفاصيل الطلب" : "View Lead"}</span>
              <ArrowRight size={10} className="rtl:rotate-180" />
            </Link>
          </div>
        )}

        {/* Raw Event Context / Payload (JSON) */}
        <div className="flex flex-col gap-2">
          <span className="text-[10px] font-sans uppercase tracking-wider text-white/40">
            {isArabic ? "سياق وبيانات الحدث التقنية (JSON)" : "Event Context & Payload Data"}
          </span>

          <pre className="p-4 rounded-xl bg-[#0B1428] border border-white/10 text-[11px] font-sans text-emerald-400 overflow-x-auto leading-relaxed max-h-60" dir="ltr">
            {JSON.stringify(log.metadata || {}, null, 2)}
          </pre>
        </div>

        <div className="flex justify-end pt-2 border-t border-white/5">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-white text-xs font-sans font-semibold transition-colors"
          >
            {isArabic ? "إغلاق نافذة الفحص" : "Close Audit Inspector"}
          </button>
        </div>
      </div>
    </div>
  );
}

