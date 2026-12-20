"use client";

import React, { useEffect } from "react";
import { AlertTriangle, Info, X, ShieldAlert } from "lucide-react";
import { useLanguage } from "@/components/LanguageContext";

interface ConfirmModalProps {
  isOpen: boolean;
  title: string;
  description: string;
  confirmText?: string;
  cancelText?: string;
  variant?: "danger" | "primary" | "warning";
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function ConfirmModal({
  isOpen,
  title,
  description,
  confirmText,
  cancelText,
  variant = "primary",
  loading = false,
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  const { language } = useLanguage();
  const isArabic = language === "ar";

  const resolvedConfirmText = confirmText || (isArabic ? "تأكيد" : "Confirm");
  const resolvedCancelText = cancelText || (isArabic ? "إلغاء" : "Cancel");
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

  const isDanger = variant === "danger";
  const isWarning = variant === "warning";

  const iconBg = isDanger
    ? "bg-rose-500/10 text-rose-400 border-rose-500/30 shadow-[0_0_15px_rgba(244,63,94,0.3)]"
    : isWarning
    ? "bg-amber-500/10 text-amber-400 border-amber-500/30 shadow-[0_0_15px_rgba(245,158,11,0.3)]"
    : "bg-[#D4AF37]/10 text-[var(--crm-accent)] border-[#D4AF37]/30 shadow-sm";

  const confirmBtnClass = isDanger
    ? "bg-rose-600 hover:bg-rose-700 text-white shadow-[0_0_15px_rgba(244,63,94,0.4)]"
    : isWarning
    ? "bg-amber-600 hover:bg-amber-700 text-white shadow-[0_0_15px_rgba(245,158,11,0.4)]"
    : "bg-[#D4AF37] hover:bg-[#DEC164] text-[#0B1428] shadow-sm";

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
        className="max-w-md w-full glass-panel border border-white/10 rounded-2xl p-6 shadow-2xl relative z-10 flex flex-col gap-6 scale-in cursor-default"
      >
        {/* Header with Icon */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${iconBg}`}
            >
              {isDanger ? (
                <ShieldAlert size={20} />
              ) : isWarning ? (
                <AlertTriangle size={20} />
              ) : (
                <Info size={20} />
              )}
            </div>

            <div className="flex flex-col">
              <h3 className="text-sm font-sans font-bold uppercase tracking-wider text-white">
                {title}
              </h3>
              <span className="text-[10px] font-sans text-white/40 uppercase">
                {isArabic ? "مطلوب تأكيد الإجراء" : "Confirmation Required"}
              </span>
            </div>
          </div>

          <button
            onClick={onCancel}
            disabled={loading}
            className="p-1 rounded-lg text-white/30 hover:text-white hover:bg-white/5 transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        {/* Description */}
        <p className="text-xs text-white/70 leading-relaxed font-sans">
          {description}
        </p>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 pt-3 border-t border-white/5 font-sans">
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-white/60 hover:text-white hover:bg-white/5 transition-colors"
          >
            {resolvedCancelText}
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className={`px-5 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all disabled:opacity-50 ${confirmBtnClass}`}
          >
            {loading ? (isArabic ? "جارٍ المعالجة..." : "Processing...") : resolvedConfirmText}
          </button>
        </div>
      </div>
    </div>
  );
}
