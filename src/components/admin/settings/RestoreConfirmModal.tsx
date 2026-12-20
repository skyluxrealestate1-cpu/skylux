"use client";

import React, { useState, useEffect } from "react";
import { ShieldAlert, AlertTriangle, Eye, EyeOff, X, RefreshCw } from "lucide-react";
import { useLanguage } from "@/components/LanguageContext";
import type { DatabaseBackupWithCreator } from "@/db/queries/backups";

interface RestoreConfirmModalProps {
  isOpen: boolean;
  backup: DatabaseBackupWithCreator | null;
  loading?: boolean;
  onConfirm: (password: string, confirmationPhrase: string) => void;
  onCancel: () => void;
}

export default function RestoreConfirmModal({
  isOpen,
  backup,
  loading = false,
  onConfirm,
  onCancel,
}: RestoreConfirmModalProps) {
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [phrase, setPhrase] = useState("");
  const [error, setError] = useState("");
  const { language } = useLanguage();
  const isArabic = language === "ar";

  useEffect(() => {
    if (isOpen) {
      setPassword("");
      setPhrase("");
      setError("");
      setShowPassword(false);
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen && !loading) {
        onCancel();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, loading, onCancel]);

  if (!isOpen || !backup) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (phrase.trim().toUpperCase() !== "RESTORE DATABASE") {
      setError(
        isArabic
          ? "يجب كتابة العبارة التأكيدية 'RESTORE DATABASE' تماماً كما هي مطبوعة"
          : "You must type the confirmation phrase 'RESTORE DATABASE' exactly"
      );
      return;
    }
    if (!password.trim()) {
      setError(isArabic ? "كلمة مرور المطور (Dev Admin) مطلوبة" : "Dev Admin password is required");
      return;
    }
    setError("");
    onConfirm(password, phrase);
  };

  const formattedDate = new Date(backup.createdAt).toLocaleString(
    isArabic ? "ar-EG" : "en-US",
    {
      timeZone: "Africa/Cairo",
      dateStyle: "medium",
      timeStyle: "short",
    }
  );

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget && !loading) {
          onCancel();
        }
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fadeIn cursor-pointer"
    >
      <div
        className="fixed inset-0"
        onClick={() => !loading && onCancel()}
        aria-hidden="true"
      />

      <div
        onClick={(e) => e.stopPropagation()}
        className="max-w-lg w-full bg-surface border border-rose-500/30 rounded-2xl p-6 shadow-2xl relative z-10 flex flex-col gap-5 scale-in cursor-default"
      >
        {/* Danger Header */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-rose-500/15 text-rose-500 border border-rose-500/30 flex items-center justify-center shrink-0 shadow-[0_0_20px_rgba(244,63,94,0.35)]">
              <ShieldAlert size={22} />
            </div>

            <div className="flex flex-col">
              <h3 className="text-base font-sans font-extrabold uppercase tracking-wider text-rose-500">
                {isArabic ? "استعادة نقطة استرجاع قاعدة البيانات" : "Restore Database Point"}
              </h3>
              <span className="text-[10px] font-sans text-muted uppercase">
                {isArabic ? "إجراء عالي الحساسية • منطقة الخطر" : "High Sensitivity • Danger Zone"}
              </span>
            </div>
          </div>

          <button
            onClick={onCancel}
            disabled={loading}
            className="p-1 rounded-lg text-muted hover:text-ink hover:bg-chip transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        {/* Restore Target Summary */}
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 flex flex-col gap-2 text-xs">
          <div className="flex items-center justify-between text-ink font-sans">
            <span className="text-muted uppercase text-[10px]">
              {isArabic ? "تاريخ ووقت النقطة المختارة:" : "Snapshot Timestamp:"}
            </span>
            <span className="font-bold text-ink text-xs">{formattedDate}</span>
          </div>

          <div className="flex items-center justify-between text-ink font-sans">
            <span className="text-muted uppercase text-[10px]">
              {isArabic ? "ملف النسخة الاحتياطية:" : "Backup Archive:"}
            </span>
            <span className="text-rose-500 font-semibold text-[11px] truncate max-w-[200px]">
              {backup.filename}
            </span>
          </div>

          <div className="pt-2 border-t border-rose-500/20 text-[11px] text-ink/80 font-sans leading-relaxed">
            {isArabic
              ? "سيتم استبدال البيانات التشغيلية الحالية (العملاء، الملاحظات، والإشعارات) بما تحتويه هذه النسخة. سيتم تلقائياً حفظ نسخة تراجع أمان فورية قبل البدء."
              : "Current operational data (leads, notes, and notifications) will be rolled back to this snapshot. An automated safety rollback snapshot is captured immediately before execution."}
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {/* Confirmation Phrase */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] font-sans font-bold text-ink flex items-center justify-between">
              <span>{isArabic ? "اكتب للتأكيد:" : "Type to confirm:"}</span>
              <span className="px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-500 font-bold text-[10px] select-all">
                RESTORE DATABASE
              </span>
            </label>
            <input
              type="text"
              value={phrase}
              onChange={(e) => {
                setPhrase(e.target.value);
                setError("");
              }}
              placeholder="RESTORE DATABASE"
              className="w-full bg-chip border border-line rounded-xl px-3.5 py-2.5 text-xs text-ink placeholder:text-muted/40 focus:outline-hidden focus:border-rose-500 font-sans tracking-wider uppercase transition-colors"
            />
          </div>

          {/* Super Admin Password */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] font-sans font-semibold text-ink">
              {isArabic ? "كلمة مرور المشرف العام" : "Super Admin Password"}
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError("");
                }}
                placeholder={isArabic ? "أدخل كلمة المرور الخاصة بحسابك..." : "Enter your account password..."}
                className="w-full bg-chip border border-line rounded-xl px-3.5 py-2.5 text-xs text-ink placeholder:text-muted/40 focus:outline-hidden focus:border-rose-500 transition-colors pr-10 font-sans"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-ink transition-colors"
              >
                {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
            </div>
            {error && (
              <span className="text-[11px] text-rose-500 font-sans mt-0.5">
                {error}
              </span>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-line font-sans">
            <button
              type="button"
              onClick={onCancel}
              disabled={loading}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-muted hover:text-ink hover:bg-chip transition-colors"
            >
              {isArabic ? "إلغاء وتراجع" : "Cancel"}
            </button>

            <button
              type="submit"
              disabled={loading || phrase.trim().toUpperCase() !== "RESTORE DATABASE" || !password.trim()}
              className="px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider bg-rose-600 hover:bg-rose-700 text-white shadow-[0_0_20px_rgba(244,63,94,0.4)] transition-all disabled:opacity-40 flex items-center gap-1.5"
            >
              {loading ? (
                <>
                  <RefreshCw size={12} className="animate-spin" />
                  <span>{isArabic ? "جارٍ الاستعادة الفورية..." : "Restoring Database..."}</span>
                </>
              ) : (
                <span>{isArabic ? "تأكيد واستعادة قاعدة البيانات" : "Confirm & Restore"}</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
