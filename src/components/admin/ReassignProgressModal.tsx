"use client";

import React, { useEffect } from "react";
import {
  UserCheck,
  X,
  ArrowRight,
  Eye,
  EyeOff,
} from "lucide-react";
import { useLanguage } from "@/components/LanguageContext";

interface ReassignProgressModalProps {
  isOpen: boolean;
  targetAdminName: string;
  leadRequestId?: string;
  companyName?: string;
  notesCount?: number;
  currentStatus?: string;
  loading?: boolean;
  onSelectChoice: (allowPreviousProgress: boolean) => void;
  onCancel: () => void;
}

export default function ReassignProgressModal({
  isOpen,
  targetAdminName,
  leadRequestId,
  companyName,
  notesCount = 0,
  loading = false,
  onSelectChoice,
  onCancel,
}: ReassignProgressModalProps) {
  const { language } = useLanguage();
  const isArabic = language === "ar";

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen && !loading) {
        onCancel();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, loading, onCancel]);

  if (!isOpen) return null;

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget && !loading) {
          onCancel();
        }
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn cursor-pointer"
    >
      {/* Click outside backdrop */}
      <div
        className="fixed inset-0"
        onClick={() => !loading && onCancel()}
        aria-hidden="true"
      />

      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-xl bg-surface border border-line rounded-3xl p-6 sm:p-8 shadow-2xl z-10 flex flex-col gap-6 text-start overflow-hidden animate-scaleUp cursor-default"
        dir={isArabic ? "rtl" : "ltr"}
      >
        {/* Subtle background glow */}
        <div className="absolute -top-24 -right-24 w-56 h-56 bg-[#D4AF37]/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-56 h-56 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-[#D4AF37]/10 border border-[#D4AF37]/30 text-[var(--crm-accent)] flex items-center justify-center shrink-0 shadow-[0_0_20px_rgba(212,175,55,0.25)]">
              <UserCheck size={22} />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-ink font-sans tracking-tight">
                {isArabic
                  ? "إعادة إسناد العميل — سجل المتابعة"
                  : "Reassign Lead — Progress Access"}
              </h3>
              <p className="text-xs text-muted font-sans mt-0.5">
                {isArabic
                  ? "يحتوي هذا الطلب على تقدم وملاحظات سابقة. حدد صلاحية الموظف الجديد:"
                  : "This lead has recorded progress. Choose what the new assignee can access:"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="p-1.5 rounded-xl hover:bg-chip text-muted hover:text-ink transition-colors disabled:opacity-40"
            title={isArabic ? "إلغاء" : "Cancel"}
          >
            <X size={18} />
          </button>
        </div>

        {/* Lead Context Pill */}
        <div className="p-3.5 rounded-2xl bg-chip/60 border border-line flex flex-wrap items-center justify-between gap-2.5 text-xs">
          <div className="flex items-center gap-2">
            <span className="font-sans font-bold text-ink" dir="ltr">
              {leadRequestId}
            </span>
            {companyName && (
              <>
                <span className="text-muted/40">•</span>
                <span className="text-ink/90 font-medium truncate max-w-[200px]">
                  {companyName}
                </span>
              </>
            )}
          </div>
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded-md bg-[#D4AF37]/10 border border-[#D4AF37]/20 text-[var(--crm-accent)] font-sans text-[11px] font-bold">
              {isArabic ? "الموظف الجديد:" : "New Assignee:"} {targetAdminName}
            </span>
            {notesCount > 0 && (
              <span className="px-2 py-0.5 rounded-md bg-purple-500/10 border border-purple-500/20 text-purple-400 font-sans text-[11px]">
                {notesCount} {isArabic ? "ملاحظة" : "note(s)"}
              </span>
            )}
          </div>
        </div>

        {/* The Two Action Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {/* Option 1: Allow Full Progress History */}
          <button
            type="button"
            disabled={loading}
            onClick={() => onSelectChoice(true)}
            className="group relative p-4 rounded-2xl bg-chip/40 hover:bg-[#D4AF37]/10 border border-line hover:border-[#D4AF37]/50 transition-all flex flex-col justify-between gap-3 text-start cursor-pointer hover:shadow-[0_0_20px_rgba(212,175,55,0.15)] disabled:opacity-50"
          >
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <div className="w-8 h-8 rounded-xl bg-[#D4AF37]/10 text-[var(--crm-accent)] flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Eye size={16} />
                </div>
                <span className="text-[10px] font-sans uppercase tracking-wider font-bold px-2 py-0.5 rounded-md bg-[#D4AF37]/15 text-[var(--crm-accent)] border border-[#D4AF37]/30">
                  {isArabic ? "مُستحسن" : "Recommended"}
                </span>
              </div>
              <h4 className="text-xs sm:text-sm font-bold text-ink group-hover:text-[var(--crm-accent)] transition-colors">
                {isArabic
                  ? "السماح بالاطلاع على التقدم السابق"
                  : "Allow Viewing Previous Progress"}
              </h4>
              <p className="text-[11px] text-muted leading-relaxed">
                {isArabic
                  ? "يتمكن الموظف الجديد من قراءة كافة الملاحظات وسجل المتابعة السابق لضمان استمرارية خدمة العميل."
                  : "New staff can see all prior internal notes and progress history to preserve context and service continuity."}
              </p>
            </div>

            <div className="flex items-center gap-1 text-[11px] font-sans font-bold text-[var(--crm-accent)] pt-2 border-t border-line/40">
              <span>{isArabic ? "اختيار هذا المسار" : "Select Full History"}</span>
              <ArrowRight size={12} className="rtl:rotate-180 group-hover:translate-x-1 rtl:group-hover:-translate-x-1 transition-transform" />
            </div>
          </button>

          {/* Option 2: Start Fresh (Hide Previous Progress) */}
          <button
            type="button"
            disabled={loading}
            onClick={() => onSelectChoice(false)}
            className="group relative p-4 rounded-2xl bg-chip/40 hover:bg-purple-500/10 border border-line hover:border-purple-500/50 transition-all flex flex-col justify-between gap-3 text-start cursor-pointer hover:shadow-[0_0_20px_rgba(168,85,247,0.15)] disabled:opacity-50"
          >
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <div className="w-8 h-8 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <EyeOff size={16} />
                </div>
                <span className="text-[10px] font-sans uppercase tracking-wider font-bold px-2 py-0.5 rounded-md bg-purple-500/15 text-purple-400 border border-purple-500/30">
                  {isArabic ? "صفحة جديدة" : "Fresh Slate"}
                </span>
              </div>
              <h4 className="text-xs sm:text-sm font-bold text-ink group-hover:text-purple-400 transition-colors">
                {isArabic
                  ? "بدء صفحة جديدة (إخفاء التقدم السابق)"
                  : "Start Fresh (Hide Previous Progress)"}
              </h4>
              <p className="text-[11px] text-muted leading-relaxed">
                {isArabic
                  ? "إخفاء الملاحظات والتقدم السابق عن الموظف الجديد. (يحتفظ المسؤول العام بكامل الصلاحيات لرؤيتها)."
                  : "Prior notes and progress remain hidden from the new staff member. Super Admins still see everything."}
              </p>
            </div>

            <div className="flex items-center gap-1 text-[11px] font-sans font-bold text-purple-400 pt-2 border-t border-line/40">
              <span>{isArabic ? "بدء صفحة جديدة" : "Start Fresh"}</span>
              <ArrowRight size={12} className="rtl:rotate-180 group-hover:translate-x-1 rtl:group-hover:-translate-x-1 transition-transform" />
            </div>
          </button>
        </div>

        {/* Footer / Cancel */}
        <div className="flex items-center justify-between pt-2 border-t border-line">
          <p className="text-[10px] text-muted font-sans">
            {isArabic
              ? "* لا يؤثر هذا الخيار على صلاحيات المسؤول العام"
              : "* Super Admins always retain 100% visibility"}
          </p>

          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="px-4 py-2 rounded-xl text-xs font-sans text-muted hover:text-ink hover:bg-chip border border-transparent hover:border-line transition-colors disabled:opacity-40 cursor-pointer"
          >
            {isArabic ? "إلغاء الأمر" : "Cancel"}
          </button>
        </div>
      </div>
    </div>
  );
}
