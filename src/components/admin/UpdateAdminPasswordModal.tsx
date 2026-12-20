"use client";

import React, { useState, useEffect, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  X,
  KeyRound,
  Eye,
  EyeOff,
  Copy,
  Check,
  Lock,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  User,
} from "lucide-react";
import { updateStaffPasswordAction } from "@/app/admin-actions";
import { useLanguage } from "@/components/LanguageContext";

interface UpdateAdminPasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
  admin: {
    id: string;
    name: string;
    email: string;
    role: string;
  };
}

function generateSecurePassword(): string {
  const letters = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz";
  const numbers = "23456789";
  const symbols = "!@#$%&*";

  let pass = "Admin@";
  for (let i = 0; i < 4; i++) {
    pass += letters.charAt(Math.floor(Math.random() * letters.length));
  }
  for (let i = 0; i < 2; i++) {
    pass += numbers.charAt(Math.floor(Math.random() * numbers.length));
  }
  pass += symbols.charAt(Math.floor(Math.random() * symbols.length));
  return pass;
}

export default function UpdateAdminPasswordModal({
  isOpen,
  onClose,
  admin,
}: UpdateAdminPasswordModalProps) {
  const router = useRouter();
  const { language } = useLanguage();
  const isArabic = language === "ar";
  const [isPending, startTransition] = useTransition();

  const [newPassword, setNewPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setNewPassword("");
      setShowPassword(false);
      setCopied(false);
      setError("");
      setSuccess(false);
      return;
    }

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && !isPending) {
        onClose();
      }
    }
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, isPending, onClose]);

  if (!isOpen) return null;

  function handleGenerate() {
    const generated = generateSecurePassword();
    setNewPassword(generated);
    setShowPassword(true);
    setError("");
  }

  function handleCopy() {
    if (!newPassword) return;
    navigator.clipboard.writeText(newPassword);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!newPassword || newPassword.length < 8) {
      setError(
        isArabic
          ? "يجب ألا تقل كلمة المرور عن 8 أحرف"
          : "Password must be at least 8 characters long"
      );
      return;
    }

    startTransition(async () => {
      const res = await updateStaffPasswordAction({
        userId: admin.id,
        newPassword,
      });

      if (res.success) {
        setSuccess(true);
        router.refresh();
      } else {
        setError(res.error || (isArabic ? "فشل تحديث كلمة المرور" : "Failed to update password"));
      }
    });
  }

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm transition-opacity"
        onClick={() => !isPending && onClose()}
      />

      {/* Modal Dialog */}
      <div
        onClick={(e) => {
          if (e.target === e.currentTarget && !isPending) {
            onClose();
          }
        }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4 cursor-pointer"
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-md bg-surface border border-line rounded-2xl shadow-2xl p-6 flex flex-col gap-5 text-ink relative cursor-default"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-line pb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-500 flex items-center justify-center">
                <KeyRound size={18} />
              </div>
              <div>
                <h2 className="text-sm font-sans font-bold uppercase tracking-wider text-ink">
                  {isArabic ? "تحديث كلمة مرور الموظف" : "Reset Staff Password"}
                </h2>
                <p className="text-[11px] font-sans text-muted mt-0.5">
                  {isArabic
                    ? "تعيين كلمة مرور جديدة للموظف للدخول بها"
                    : "Assign a new login password for this staff member"}
                </p>
              </div>
            </div>
            <button
              type="button"
              disabled={isPending}
              onClick={onClose}
              className="p-1.5 rounded-lg text-muted hover:text-ink hover:bg-chip transition-colors disabled:opacity-50"
            >
              <X size={16} />
            </button>
          </div>

          {/* Target Staff Member Card */}
          <div className="p-3 rounded-xl bg-chip/60 border border-line flex items-center justify-between text-xs font-sans">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#D4AF37]/10 border border-[#D4AF37]/20 text-[var(--crm-accent)] flex items-center justify-center font-bold">
                <User size={14} />
              </div>
              <div>
                <div className="font-bold text-ink">{admin.name}</div>
                <div className="text-[10px] text-muted">{admin.email}</div>
              </div>
            </div>
            <span className="px-2 py-0.5 rounded text-[10px] font-sans font-bold uppercase border bg-surface border-line text-muted">
              {admin.role}
            </span>
          </div>

          {/* Success Screen */}
          {success ? (
            <div className="flex flex-col gap-4 py-2 text-center">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 flex items-center justify-center mx-auto">
                <CheckCircle2 size={24} />
              </div>

              <div>
                <h3 className="text-sm font-bold text-ink">
                  {isArabic ? "تم تحديث كلمة المرور بنجاح!" : "Password Updated Successfully!"}
                </h3>
                <p className="text-xs text-muted font-sans mt-1">
                  {isArabic
                    ? "شارك كلمة المرور الجديدة مع الموظف ليتمكن من تسجيل الدخول فوراً:"
                    : "Share this new password with the staff member to log in immediately:"}
                </p>
              </div>

              {/* Password Display & Copy Box */}
              <div className="p-3.5 rounded-xl bg-chip border border-line flex items-center justify-between font-sans text-sm font-bold text-ink">
                <span className="tracking-wider select-all" dir="ltr">
                  {newPassword}
                </span>
                <button
                  type="button"
                  onClick={handleCopy}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-sans font-bold border transition-all ${
                    copied
                      ? "bg-emerald-500 text-white border-emerald-500 shadow-sm"
                      : "bg-[#D4AF37] hover:bg-[#DEC164] text-[#0B1428] border-[#D4AF37] hover:bg-[#DEC164]"
                  }`}
                >
                  {copied ? (
                    <>
                      <Check size={13} />
                      <span>{isArabic ? "تم النسخ" : "Copied"}</span>
                    </>
                  ) : (
                    <>
                      <Copy size={13} />
                      <span>{isArabic ? "نسخ" : "Copy"}</span>
                    </>
                  )}
                </button>
              </div>

              <p className="text-[11px] font-sans text-muted/70">
                {isArabic
                  ? "تم إلغاء جميع الجلسات القديمة للموظف لدواعي الأمان."
                  : "All previous active sessions were revoked for security."}
              </p>

              <button
                type="button"
                onClick={onClose}
                className="mt-2 w-full py-2.5 rounded-xl bg-chip hover:bg-chip-hover border border-line text-xs font-sans font-bold text-ink transition-colors"
              >
                {isArabic ? "إغلاق" : "Done"}
              </button>
            </div>
          ) : (
            /* Input Form */
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              {error && (
                <div className="flex items-start gap-2 p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-sans">
                  <AlertCircle size={14} className="mt-0.5 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-sans font-bold uppercase text-muted">
                    {isArabic ? "كلمة المرور الجديدة (8 أحرف كحد أدنى)" : "New Password (min 8 chars)"}
                  </label>
                  <button
                    type="button"
                    onClick={handleGenerate}
                    className="inline-flex items-center gap-1 text-[10px] font-sans font-bold text-[var(--crm-accent)] hover:underline"
                  >
                    <Sparkles size={11} />
                    <span>{isArabic ? "توليد تلقائي" : "Generate Secure"}</span>
                  </button>
                </div>

                <div className="relative flex items-center">
                  <Lock
                    size={14}
                    className="absolute rtl:right-3.5 ltr:left-3.5 text-muted pointer-events-none"
                  />
                  <input
                    type={showPassword ? "text" : "password"}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder={showPassword ? "Admin@X7k#" : "••••••••••••"}
                    required
                    dir="ltr"
                    className="w-full bg-chip border border-line rounded-xl py-2.5 rtl:pr-10 rtl:pl-10 ltr:pl-10 ltr:pr-10 text-xs font-sans text-ink placeholder:text-muted/50 focus:outline-none focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37]/30 transition-all"
                  />
                  {/* Eye Toggle to read password */}
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute rtl:left-3 ltr:right-3 text-muted hover:text-ink transition-colors p-1 rounded-md"
                    title={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-3 pt-2">
                <button
                  type="submit"
                  disabled={isPending || !newPassword}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#D4AF37] hover:bg-[#DEC164] text-[#0B1428] text-xs font-sans font-bold hover:bg-[#DEC164] transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
                >
                  {isPending ? (
                    <>
                      <Loader2 size={14} className="animate-spin" />
                      <span>{isArabic ? "جارٍ الحفظ..." : "Updating..."}</span>
                    </>
                  ) : (
                    <>
                      <KeyRound size={14} />
                      <span>{isArabic ? "تعيين كلمة المرور" : "Set New Password"}</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  disabled={isPending}
                  className="px-4 py-2.5 rounded-xl bg-chip border border-line text-xs font-sans font-bold text-ink hover:bg-chip-hover transition-colors disabled:opacity-50"
                >
                  {isArabic ? "إلغاء" : "Cancel"}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </>
  );
}
