"use client";

import React, { useState, useEffect } from "react";
import { createAdminUserAction } from "@/app/admin-actions";
import {
  UserPlus,
  X,
  AlertTriangle,
  Mail,
  Eye,
  EyeOff,
  Sparkles,
  Send,
  Info,
} from "lucide-react";
import { useRouter } from "next/navigation";
import {getRoleLabel} from "@/lib/rbac-shared";
import type {AdminRole} from "@/types";
import AdminSelect from "@/components/admin/AdminSelect";
import { useLanguage } from "@/components/LanguageContext";

export default function CreateAdminModal({managers=[],allowAdmin=false}:{managers?:{id:string;name:string}[];allowAdmin?:boolean}) {
  const { language } = useLanguage();
  const isArabic = language === "ar";
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState<AdminRole>("SALES");
  const [managerId,setManagerId]=useState("");
  const [sendInvitation, setSendInvitation] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen && !loading) {
        setIsOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, loading]);

  const handleGeneratePassword = () => {
    const letters = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz";
    const numbers = "23456789";
    const symbols = "!@#$%&*";
    let pass = "Admin@";
    for (let i = 0; i < 4; i++) pass += letters.charAt(Math.floor(Math.random() * letters.length));
    for (let i = 0; i < 2; i++) pass += numbers.charAt(Math.floor(Math.random() * numbers.length));
    pass += symbols.charAt(Math.floor(Math.random() * symbols.length));
    setPassword(pass);
    setShowPassword(true);
    setError("");
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      setError(isArabic ? "يرجى كتابة الاسم والبريد الإلكتروني." : "Name and email are required.");
      return;
    }

    if (password.trim() && password.trim().length < 8) {
      setError(
        isArabic
          ? "يجب ألا تقل كلمة المرور عن 8 أحرف في حال تحديدها."
          : "Password must be at least 8 characters if provided."
      );
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await createAdminUserAction({
        name: name.trim(),
        email: email.trim(),
        password: password.trim() || undefined,
        role, managerId:managerId||undefined,
        sendInvitation,
        appUrl: typeof window !== "undefined" ? window.location.origin : undefined,
      });

      if (!res.success) {
        setError(res.error || (isArabic ? "فشل إنشاء حساب المسؤول." : "Failed to create admin."));
      } else {
        setIsOpen(false);
        setName("");
        setEmail("");
        setPassword("");
        router.refresh();
      }
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : isArabic
          ? "فشل إنشاء حساب المسؤول"
          : "Failed to create admin";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="inline-flex items-center gap-2 bg-[#D4AF37] hover:bg-[#DEC164] text-[#0B1428] font-bold text-xs tracking-wider px-5 py-2.5 rounded-xl uppercase transition-all shadow-sm font-sans"
      >
        <UserPlus size={14} />
        <span>{isArabic ? "إضافة مستخدم" : "Add User"}</span>
      </button>

      {isOpen && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget && !loading) {
              setIsOpen(false);
            }
          }}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 cursor-pointer"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-md w-full bg-surface border border-line rounded-2xl p-6 shadow-2xl relative flex flex-col gap-5 max-h-[92vh] overflow-y-auto cursor-default"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-[#D4AF37]/15 border border-[#D4AF37]/30 flex items-center justify-center text-[var(--crm-accent)]">
                  <UserPlus size={16} />
                </div>
                <h2 className="text-sm font-sans font-bold uppercase tracking-wider text-ink">
                  {isArabic ? "إضافة عضو فريق جديد" : "New Staff Account"}
                </h2>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1 rounded-lg text-muted hover:text-ink hover:bg-chip transition-colors"
              >
                <X size={16} />
              </button>
            </div>

            {/* Info notice about Google Auth & Password dual login */}
            <div className="p-3 rounded-xl bg-[#D4AF37]/10 border border-[#D4AF37]/30 text-[11px] text-ink flex items-start gap-2.5 font-sans">
              <Info size={15} className="shrink-0 text-[var(--crm-accent)] mt-0.5" />
              <div className="flex flex-col gap-0.5">
                <span className="font-bold text-ink">
                  {isArabic ? "تسجيل الدخول المزدوج (Google أو كلمة مرور):" : "Dual Login Enabled:"}
                </span>
                <span className="text-muted leading-relaxed">
                  {isArabic
                    ? "أدخل بريد Gmail نشط للموظف. سيتم إرسال دعوة بالبريد، وسيتمكن الموظف من تسجيل الدخول إما عبر Google بنقرة واحدة أو بكلمة المرور المحددة."
                    : "Enter a working Gmail. An invitation email will be sent, and staff can log in using either 1-click Google Sign-In or their assigned password."}
                </span>
              </div>
            </div>

            <form onSubmit={handleCreate} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <label className="text-[11px] font-sans font-bold uppercase text-ink">
                  {isArabic ? "اسم الموظف / المسؤول" : "Staff Full Name"}
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={isArabic ? "مثال: أحمد حسن" : "e.g. Ahmed Hassan"}
                  required
                  className="bg-chip/50 border border-line rounded-xl px-4 py-2.5 text-xs text-ink placeholder:text-muted/50 focus:outline-none focus:border-[#D4AF37] font-sans transition-colors"
                />
              </div>

              <div className="flex flex-col gap-1">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-sans font-bold uppercase text-ink">
                    {isArabic ? "بريد Gmail المعتمد" : "Staff Gmail / Email"}
                  </label>
                  <span className="text-[10px] font-sans text-[var(--crm-accent)] bg-[#D4AF37]/10 px-2 py-0.5 rounded border border-[#D4AF37]/20">
                    Google OAuth
                  </span>
                </div>
                <div className="relative flex items-center">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="staff.name@gmail.com"
                    required
                    dir="ltr"
                    className="w-full bg-chip/50 border border-line rounded-xl px-4 py-2.5 pl-9 text-xs text-ink placeholder:text-muted/50 focus:outline-none focus:border-[#D4AF37] font-sans transition-colors"
                  />
                  <Mail size={14} className="absolute left-3 text-muted pointer-events-none" />
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-sans font-bold uppercase text-ink">
                    {isArabic
                      ? "كلمة المرور (اختيارية في حال الدخول عبر Google)"
                      : "Assigned Password (Optional)"}
                  </label>
                  <button
                    type="button"
                    onClick={handleGeneratePassword}
                    className="inline-flex items-center gap-1 text-[10px] font-sans font-bold text-[var(--crm-accent)] hover:underline"
                  >
                    <Sparkles size={11} />
                    <span>{isArabic ? "توليد كلمة سر" : "Generate"}</span>
                  </button>
                </div>
                <div className="relative flex items-center">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={isArabic ? "•••••••••••• (٨ أحرف كحد أدنى)" : "•••••••••••• (min 8 chars)"}
                    dir="ltr"
                    className="w-full bg-chip/50 border border-line rounded-xl px-4 py-2.5 pr-10 text-xs text-ink placeholder:text-muted/50 focus:outline-none focus:border-[#D4AF37] font-sans transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 text-muted hover:text-ink transition-colors p-1"
                    title={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
                <p className="text-[10px] text-muted font-sans">
                  {isArabic
                    ? "إذا تركتها فارغة، سيسجل الموظف الدخول باستخدام حسابه في Google مباشرة."
                    : "If left blank, the staff member can sign in directly using their Google account."}
                </p>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[11px] font-sans font-bold uppercase text-ink">
                  {isArabic ? "مستوى الصلاحية" : "Role"}
                </label>
                <AdminSelect
                  value={role}
                  options={["SALES","AGENT","MANAGER","HR","FINANCE",...(allowAdmin?["ADMIN"]:[])].map(value=>({value,label:getRoleLabel(value,isArabic)}))}
                  onChange={val=>setRole(val as AdminRole)}
                />
                <label>{isArabic?"المدير المباشر":"Direct manager"}
                  <select className="field-input" value={managerId} onChange={e=>setManagerId(e.target.value)}>
                    <option value="">—</option>{managers.map(m=><option key={m.id} value={m.id}>{m.name}</option>)}
                  </select>
                </label>
                </div>

              {/* Send Invitation Checkbox */}
              <div className="pt-2 border-t border-line">
                <label className="flex items-center gap-2.5 cursor-pointer text-xs font-sans text-ink select-none">
                  <input
                    type="checkbox"
                    checked={sendInvitation}
                    onChange={(e) => setSendInvitation(e.target.checked)}
                    className="w-4 h-4 rounded bg-chip border-line text-[var(--crm-accent)] focus:ring-0 focus:outline-none cursor-pointer"
                  />
                  <span className="flex items-center gap-1.5">
                    <Send size={12} className="text-[var(--crm-accent)]" />
                    <span>
                      {isArabic
                        ? "إرسال رسالة دعوة وترحيب إلى بريد الموظف"
                        : "Send invitation & login instructions to staff Gmail"}
                    </span>
                  </span>
                </label>
              </div>

              {error && (
                <div className="p-3 rounded-lg border border-red-500/20 bg-red-500/10 text-xs text-red-500 flex items-center gap-2">
                  <AlertTriangle size={14} className="shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div className="flex justify-end gap-3 mt-2">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="px-4 py-2 text-xs font-sans text-muted hover:text-ink hover:bg-chip rounded-xl transition-colors"
                >
                  {isArabic ? "إلغاء" : "Cancel"}
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex items-center gap-2 bg-[#D4AF37] hover:bg-[#DEC164] text-[#0B1428] font-bold text-xs tracking-wider px-6 py-2.5 rounded-xl uppercase transition-all font-sans disabled:opacity-50"
                >
                  {loading
                    ? isArabic
                      ? "جارٍ الإنشاء والإرسال..."
                      : "Creating & Inviting..."
                    : isArabic
                    ? "حفظ وإرسال الدعوة"
                    : "Save & Invite Staff"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
