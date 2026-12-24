"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { authClient } from "@/lib/auth/auth-client";
import { autoConfirmStaffUserAction, demoQuickLoginAction } from "@/app/admin-actions";
import { useTheme } from "@/components/ThemeContext";
import { useLanguage } from "@/components/LanguageContext";
import {
  ShieldCheck,
  Lock,
  Mail,
  ArrowRight,
  AlertTriangle,
  Eye,
  EyeOff,
  Sparkles,
  Briefcase,
  Handshake,
  Users,
  Landmark,
  Building2,
  Loader2,
} from "lucide-react";

interface DemoAccount {
  id: string;
  roleTitleEn: string;
  roleTitleAr: string;
  roleBadge: string;
  name: string;
  email: string;
  password: string;
  descEn: string;
  descAr: string;
  icon: React.ElementType;
}

const DEMO_ACCOUNTS: DemoAccount[] = [
  {
    id: "role-admin",
    roleTitleEn: "General Admin — Hany El-Masry",
    roleTitleAr: "المدير العام (Admin) — هاني المصري",
    roleBadge: "ADMIN",
    name: "Hany El-Masry",
    email: "admin@enterprise-demo.com",
    password: "Demo@2026!",
    descEn: "Full company overview, unit price approvals, payroll & commission approvals, audit trail, backups & settings.",
    descAr: "كامل صلاحيات الشركة، تعديل أسعار الوحدات، اعتماد المرتبات والعمولات، سجل التدقيق، النسخ الاحتياطي والإعدادات.",
    icon: ShieldCheck,
  },
  {
    id: "role-manager",
    roleTitleEn: "Sales Manager — Khaled El-Shazly",
    roleTitleAr: "مدير مبيعات (Manager) — خالد الشاذلي",
    roleBadge: "MANAGER",
    name: "Khaled El-Shazly",
    email: "manager@enterprise-demo.com",
    password: "Demo@2026!",
    descEn: "Manages Omar & Sara's sales team, lead distribution, stage-skip overrides, unit management & team leave approvals.",
    descAr: "إدارة فريق عمر وسارة، توزيع العملاء، اعتماد تجاوز المراحل، إضافة الوحدات، واعتماد إجازات الفريق.",
    icon: Users,
  },
  {
    id: "role-sales-omar",
    roleTitleEn: "In-House Sales — Omar",
    roleTitleAr: "مبيعات داخلي (Sales) — عمر",
    roleBadge: "SALES",
    name: "Omar",
    email: "sales@enterprise-demo.com",
    password: "Demo@2026!",
    descEn: "6 assigned buyers (Ahmed Samir, Karim Fathy), site visits, unit reservation requests, own attendance & payslip.",
    descAr: "6 عملاء مسندين (أحمد سمير، كريم فتحي)، المعاينات وطلبات الحجز، وحضوره وقسيمة راتبه وعمولاته فقط.",
    icon: Briefcase,
  },
  {
    id: "role-sales-sara",
    roleTitleEn: "In-House Sales — Sara",
    roleTitleAr: "مبيعات داخلي (Sales) — سارة",
    roleBadge: "SALES",
    name: "Sara",
    email: "operations@enterprise-demo.com",
    password: "Demo@2026!",
    descEn: "4 assigned buyers (Tarek Gamal Villa V-18, Hisham El-Kady, Mona Adel), closed deals & EGP 74,000 commission.",
    descAr: "4 عملاء مسندين (طارق جمال فيلا V-18، هشام القاضي، منى عادل)، صفقاتها الخاصة وعمولتها المعتمدة (74,000 ج.م).",
    icon: Handshake,
  },
  {
    id: "role-agent",
    roleTitleEn: "External Broker — Nabil",
    roleTitleAr: "وسيط خارجي (Agent) — نبيل",
    roleBadge: "AGENT",
    name: "Nabil",
    email: "agent@enterprise-demo.com",
    password: "Demo@2026!",
    descEn: "Commission-only external freelancer: views available units only, assigned leads, and own deals without SkyLux net share.",
    descAr: "وسيط خارجي بالعمولة: يرى الوحدات المتاحة فقط، والعملاء المحولين له، وصفقاته بدون صافي ربح الشركة (وبدون HR).",
    icon: Building2,
  },
  {
    id: "role-hr",
    roleTitleEn: "HR & Payroll — Mariam",
    roleTitleAr: "الموارد البشرية (HR) — مريم",
    roleBadge: "HR",
    name: "Mariam",
    email: "hr@enterprise-demo.com",
    password: "Demo@2026!",
    descEn: "Workforce attendance, leaves, payroll run preparation, approved commissions view, and staff onboarding (non-Admin).",
    descAr: "إدارة الحضور والإجازات، تجهيز مسير الرواتب، عرض العمولات المعتمدة، وإضافة الموظفين (عدا دور Admin).",
    icon: Users,
  },
  {
    id: "role-finance",
    roleTitleEn: "Finance & Accounting — Yasser",
    roleTitleAr: "المالية والمحاسبة (Finance) — ياسر",
    roleBadge: "FINANCE",
    name: "Yasser",
    email: "finance@enterprise-demo.com",
    password: "Demo@2026!",
    descEn: "General ledger, active contracts & installments, deal payments, commission review & payout, and payroll disbursement.",
    descAr: "دفتر الأستاذ والأقساط، تحصيل دفعات الصفقات، مراجعة وصرف العمولات، وصرف مسيرات الرواتب المعتمدة.",
    icon: Landmark,
  },
];

function LoginForm() {
  const [email, setEmail] = useState("admin@enterprise-demo.com");
  const [password, setPassword] = useState("Demo@2026!");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [activeQuickRole, setActiveQuickRole] = useState<string | null>(null);

  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/admin/dashboard";
  const urlError = searchParams.get("error");
  const { theme, setTheme } = useTheme();
  const { language, setLanguage } = useLanguage();
  const isAr = language === "ar";

  useEffect(() => {
    if (urlError === "unauthorized") {
      setError("Access Denied: Account not authorized.");
    } else if (urlError === "deactivated") {
      setError("Your staff account has been deactivated.");
    }

    const supabase = createBrowserSupabaseClient();
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        router.push(callbackUrl);
        router.refresh();
      }
    });
  }, [urlError, callbackUrl, router]);

  const executeLogin = async (targetEmail: string, targetPass: string) => {
    setLoading(true);
    setError("");
    const cleanEmail = targetEmail.trim().toLowerCase();

    try {
      const supabase = createBrowserSupabaseClient();
      let { data, error: sbError } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password: targetPass,
      });

      if (
        sbError &&
        (sbError.message.toLowerCase().includes("not confirmed") ||
          sbError.message.toLowerCase().includes("email not confirmed"))
      ) {
        const autoRes = await autoConfirmStaffUserAction(cleanEmail);
        if (autoRes.success) {
          const retry = await supabase.auth.signInWithPassword({
            email: cleanEmail,
            password: targetPass,
          });
          data = retry.data;
          sbError = retry.error;
        }
      }

      await demoQuickLoginAction(cleanEmail);

      if (!sbError && data?.user) {
        router.push(callbackUrl);
        router.refresh();
        return;
      }

      try {
        const legacyRes = await authClient.signIn.email({
          email: cleanEmail,
          password: targetPass,
        });
        if (!legacyRes.error) {
          router.push(callbackUrl);
          router.refresh();
          return;
        }
      } catch {}

      const isKnownDemo = DEMO_ACCOUNTS.some(
        (acc) => acc.email.toLowerCase() === cleanEmail && targetPass === acc.password
      );
      if (isKnownDemo) {
        router.push(callbackUrl);
        router.refresh();
        return;
      }

      setError(sbError?.message || "Invalid email or password.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed.");
    } finally {
      setLoading(false);
      setActiveQuickRole(null);
    }
  };

  return (
    <div className="min-h-screen bg-page text-ink flex flex-col">
      {/* Sky Navy Topbar */}
      <div
        data-theme-isolated="dark"
        className="h-16 bg-[#0B1428] border-b border-[#D4AF37]/25 px-6 flex items-center justify-between"
      >
        <Link href="/" className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full border border-[#D4AF37] bg-[#16223D] flex items-center justify-center">
            <span className="font-serif-lux font-bold text-xs text-[#D4AF37]">SL</span>
          </div>
          <span className="font-serif-lux font-bold text-xl text-[#D4AF37]">SkyLux CRM</span>
        </Link>

        <div className="flex items-center gap-2">
          <div className="flex items-center rounded-full bg-[#16223D] p-0.5 border border-white/15">
            <button
              type="button"
              onClick={() => setLanguage("en")}
              className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                !isAr ? "bg-[#D4AF37] text-[#0B1428]" : "text-[#C3CBDB]"
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLanguage("ar")}
              className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                isAr ? "bg-[#D4AF37] text-[#0B1428]" : "text-[#C3CBDB]"
              }`}
            >
              ع
            </button>
          </div>
          <div className="flex items-center rounded-full bg-[#16223D] p-0.5 border border-white/15">
            <button
              type="button"
              onClick={() => setTheme("light")}
              className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                theme === "light" ? "bg-[#D4AF37] text-[#0B1428]" : "text-[#C3CBDB]"
              }`}
            >
              {isAr ? "نهاري" : "Light"}
            </button>
            <button
              type="button"
              onClick={() => setTheme("dark")}
              className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                theme === "dark" ? "bg-[#D4AF37] text-[#0B1428]" : "text-[#C3CBDB]"
              }`}
            >
              {isAr ? "ليلي" : "Dark"}
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-5xl mx-auto space-y-8">
          {/* Editorial Title */}
          <div className="text-center space-y-2">
            <div className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#A0801F] dark:text-[#D4AF37]">
              SKYLUX PROPERTIES × B-BLOX
            </div>
            <h1 className="font-serif-lux text-4xl sm:text-5xl font-bold text-ink">
              {isAr ? "كل عميل ووحدة وصفقة، في مكان واحد" : "Every lead, unit and deal, in one place"}
            </h1>
            <p className="text-sm text-muted max-w-xl mx-auto">
              {isAr
                ? "اختر أحد حسابات العرض التجريبي للدخول بضغطة واحدة وتجربة المراحل التسع والشاشات الكاملة."
                : "Select a SkyLux role below for 1-click access to the live Supabase-backed prototype."}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* 1-Click Role Cards */}
            <div className="lg:col-span-7 space-y-3">
              <div className="flex items-center justify-between px-1">
                <span className="text-xs font-bold uppercase tracking-wider text-muted flex items-center gap-1.5">
                  <Sparkles size={14} className="text-[#D4AF37]" />
                  <span>{isAr ? "دخول فوري بضغطة واحدة" : "1-Click Prototype Personas"}</span>
                </span>
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#2F6B3A]/15 text-[#2F6B3A] dark:text-[#F0DCA0]">
                  Supabase Live
                </span>
              </div>

              {DEMO_ACCOUNTS.map((acc) => {
                const Icon = acc.icon;
                const isRunning = activeQuickRole === acc.id && loading;
                return (
                  <button
                    key={acc.id}
                    type="button"
                    disabled={loading}
                    onClick={() => {
                      setEmail(acc.email);
                      setPassword(acc.password);
                      setActiveQuickRole(acc.id);
                      executeLogin(acc.email, acc.password);
                    }}
                    className="w-full text-start p-5 rounded-2xl bg-surface border border-line hover:border-[#D4AF37] shadow-sm hover:shadow-md transition-all group"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3.5">
                        <div className="w-10 h-10 rounded-xl bg-[#0B1428] text-[#D4AF37] flex items-center justify-center shrink-0">
                          {isRunning ? <Loader2 size={18} className="animate-spin" /> : <Icon size={18} />}
                        </div>
                        <div>
                          <div className="font-bold text-sm text-ink group-hover:text-[#A0801F] dark:group-hover:text-[#D4AF37] transition-colors">
                            {isAr ? acc.roleTitleAr : acc.roleTitleEn}
                          </div>
                          <div className="text-xs text-muted">{acc.email}</div>
                        </div>
                      </div>
                      <span className="px-3 py-1 rounded-full bg-[#F0DCA0] text-[#0B1428] text-[10px] font-bold">
                        {acc.roleBadge}
                      </span>
                    </div>
                    <p className="text-xs text-muted mt-3 leading-relaxed">
                      {isAr ? acc.descAr : acc.descEn}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Direct Sign-In Box */}
            <div className="lg:col-span-5 p-6 rounded-2xl bg-surface border border-line shadow-sm space-y-5">
              <div>
                <h2 className="font-serif-lux text-2xl font-bold text-ink">
                  {isAr ? "تسجيل الدخول المباشر" : "Staff Sign In"}
                </h2>
                <p className="text-xs text-muted mt-0.5">
                  {isAr ? "كلمة المرور الافتراضية للعرض: Demo@2026!" : "Default demo password: Demo@2026!"}
                </p>
              </div>

              {error && (
                <div className="p-3 rounded-xl bg-[#9A2F2F]/10 border border-[#9A2F2F]/30 text-xs text-[#9A2F2F] dark:text-[#F0DCA0] flex items-center gap-2">
                  <AlertTriangle size={15} className="shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  executeLogin(email, password);
                }}
                className="space-y-4"
              >
                <div>
                  <label className="block text-xs font-semibold text-muted mb-1.5">
                    {isAr ? "البريد الإلكتروني" : "Email address"}
                  </label>
                  <div className="relative">
                    <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-soft" />
                    <input
                      type="email"
                      required
                      dir="ltr"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="field-input !pl-10"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-muted mb-1.5">
                    {isAr ? "كلمة المرور" : "Password"}
                  </label>
                  <div className="relative">
                    <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-soft" />
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      dir="ltr"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="field-input !pl-10 !pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-soft hover:text-ink"
                    >
                      {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="btn-lux-gold w-full py-3 text-sm flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {loading ? <Loader2 size={16} className="animate-spin" /> : null}
                  <span>{isAr ? "الدخول إلى SkyLux CRM" : "Enter SkyLux CRM"}</span>
                  <ArrowRight size={15} />
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-page" />}>
      <LoginForm />
    </Suspense>
  );
}
