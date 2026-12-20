"use client";

import React, { useState, useEffect } from "react";
import { Lock, Eye, EyeOff, X, ShieldCheck } from "lucide-react";
import { useLanguage } from "@/components/LanguageContext";

interface PasswordVerifyModalProps {
  isOpen: boolean;
  title: string;
  description: string;
  confirmText?: string;
  cancelText?: string;
  loading?: boolean;
  onConfirm: (password: string) => void;
  onCancel: () => void;
}

export default function PasswordVerifyModal({
  isOpen,
  title,
  description,
  confirmText,
  cancelText,
  loading = false,
  onConfirm,
  onCancel,
}: PasswordVerifyModalProps) {
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const { language } = useLanguage();
  const isArabic = language === "ar";

  useEffect(() => {
    if (isOpen) {
      setPassword("");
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

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!password.trim()) {
      setError(isArabic ? "يرجى إدخال كلمة المرور للمتابعة" : "Please enter your password to proceed");
      return;
    }
    setError("");
    onConfirm(password);
  };

  const resolvedConfirmText = confirmText || (isArabic ? "تأكيد ومتابعة" : "Verify & Proceed");
  const resolvedCancelText = cancelText || (isArabic ? "إلغاء" : "Cancel");

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget && !loading) {
          onCancel();
        }
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn cursor-pointer"
    >
      <div
        className="fixed inset-0"
        onClick={() => !loading && onCancel()}
        aria-hidden="true"
      />

      <div
        onClick={(e) => e.stopPropagation()}
        className="max-w-md w-full bg-surface border border-line rounded-2xl p-6 shadow-2xl relative z-10 flex flex-col gap-5 scale-in cursor-default"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#D4AF37]/10 text-[var(--crm-accent)] border border-[#D4AF37]/30 flex items-center justify-center shrink-0 shadow-sm">
              <Lock size={18} />
            </div>

            <div className="flex flex-col">
              <h3 className="text-sm font-sans font-bold uppercase tracking-wider text-ink">
                {title}
              </h3>
              <span className="text-[10px] font-sans text-muted uppercase flex items-center gap-1">
                <ShieldCheck size={10} className="text-[var(--crm-accent)]" />
                {isArabic ? "مطلوب تأكيد هوية المشرف العام" : "Super Admin Authorization Required"}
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

        {/* Description */}
        <p className="text-xs text-muted leading-relaxed font-sans">
          {description}
        </p>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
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
                autoFocus
                placeholder={isArabic ? "أدخل كلمة المرور الخاصة بحسابك..." : "Enter your account password..."}
                className="w-full bg-chip border border-line rounded-xl px-3.5 py-2.5 text-xs text-ink placeholder:text-muted/50 focus:outline-hidden focus:border-[#D4AF37] transition-colors pr-10 font-sans"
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
              {resolvedCancelText}
            </button>

            <button
              type="submit"
              disabled={loading || !password.trim()}
              className="px-5 py-2 rounded-xl text-xs font-bold uppercase tracking-wider bg-[#D4AF37] hover:bg-[#DEC164] text-[#0B1428] shadow-sm transition-all disabled:opacity-50"
            >
              {loading ? (isArabic ? "جارٍ التحقق..." : "Verifying...") : resolvedConfirmText}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
