"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { adminNavigation } from "./admin-navigation";
import { LogOut, ExternalLink } from "lucide-react";
import { authClient } from "@/lib/auth/auth-client";
import { useLanguage } from "@/components/LanguageContext";
import { useTheme } from "@/components/ThemeContext";

interface AdminSidebarProps {
  userRole?: string;
  permissions?: string[];
}

export default function AdminSidebar({ userRole, permissions = [] }: AdminSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { language, setLanguage } = useLanguage();
  const { theme, setTheme } = useTheme();
  const isAr = language === "ar";

  const { coreMenu, extraModules } = adminNavigation(userRole, permissions);

  const handleLogout = async () => {
    try {
      const { createBrowserSupabaseClient } = await import("@/lib/supabase/client");
      const supabase = createBrowserSupabaseClient();
      await supabase.auth.signOut();
    } catch {}
    try {
      const { logoutAdminAction } = await import("@/app/admin-actions");
      await logoutAdminAction();
    } catch {}
    try {
      await authClient.signOut();
    } catch {}
    router.push("/admin/login");
    router.refresh();
  };

  return (
    <aside
      data-theme-isolated="dark"
      className="hidden md:flex w-64 bg-[#0B1428] text-[#FCFBF7] border-r rtl:border-r-0 rtl:border-l border-[#D4AF37]/20 flex-col justify-between shrink-0 min-h-screen select-none"
    >
      <div>
        {/* SkyLux Brand Header */}
        <div className="h-16 px-6 border-b border-white/10 flex items-center justify-between">
          <Link href="/admin/dashboard" className="flex items-center gap-3 group">
            <div className="w-9 h-9 rounded-full border border-[#D4AF37] bg-[#16223D] flex items-center justify-center shadow-[0_0_16px_rgba(212,175,55,0.22)]">
              <span className="font-serif-lux font-bold text-sm text-[#D4AF37] tracking-wider">
                SL
              </span>
            </div>
            <div className="flex flex-col">
              <span className="font-serif-lux font-bold text-xl leading-none text-[#D4AF37] tracking-wide">
                SkyLux CRM
              </span>
              <span className="text-[9px] tracking-[0.18em] uppercase text-[#C3CBDB] mt-1 font-medium">
                SkyLux × B-Blox
              </span>
            </div>
          </Link>
        </div>

        {/* 8 Core SkyLux Navigation Buttons */}
        <nav className="p-3.5 flex flex-col gap-1">
          <div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#9AA6C0] px-3 py-1.5">
            {isAr ? "القائمة الرئيسية" : "Main Menu"}
          </div>

          {coreMenu
            .map((item) => {
              const isActive = item.exact
                ? pathname === item.href
                : pathname.startsWith(item.href);
              const Icon = item.icon;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all duration-200 ${
                    isActive
                      ? "bg-[#22304F] text-[#FCFBF7] border border-[#D4AF37]/40 shadow-sm"
                      : "text-[#C3CBDB] hover:text-[#FCFBF7] hover:bg-[#16223D]"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <span
                      className={`w-5 h-5 rounded-full text-[10px] font-bold flex items-center justify-center shrink-0 ${
                        isActive
                          ? "bg-[#D4AF37] text-[#0B1428]"
                          : "bg-[#16223D] text-[#D4AF37] border border-[#D4AF37]/30"
                      }`}
                    >
                      {item.num}
                    </span>
                    <Icon size={15} className={isActive ? "text-[#D4AF37]" : "text-[#9AA6C0]"} />
                    <span className="text-[#FCFBF7]">{isAr ? item.labelAr : item.labelEn}</span>
                  </span>
                </Link>
              );
            })}

          {extraModules.length > 0 && (
            <>
              <div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#9AA6C0] px-3 pt-4 pb-1">
                {isAr ? "الإدارة والحوكمة" : "ERP & Governance"}
              </div>
              {extraModules
                .filter((m) => m.show)
                .map((item) => {
                  const isActive = pathname.startsWith(item.href);
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                        isActive
                          ? "bg-[#22304F] text-[#FCFBF7] border border-[#D4AF37]/40"
                          : "text-[#C3CBDB] hover:text-[#FCFBF7] hover:bg-[#16223D]"
                      }`}
                    >
                      <Icon size={15} className={isActive ? "text-[#D4AF37]" : "text-[#9AA6C0]"} />
                      <span className="text-[#FCFBF7]">{isAr ? item.labelAr : item.labelEn}</span>
                    </Link>
                  );
                })}
            </>
          )}
        </nav>
      </div>

      {/* Bottom Switches (9: EN / ع, 10: Light / Dark) & Logout */}
      <div className="p-3.5 border-t border-[#D4AF37]/20 space-y-2.5">
        <div className="flex items-center justify-between gap-2 px-1">
          {/* Switch 9: EN | ع */}
          <div className="flex items-center rounded-full bg-[#16223D] p-0.5 border border-[#D4AF37]/30">
            <button
              type="button"
              onClick={() => setLanguage("en")}
              className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition-all ${
                !isAr ? "bg-[#D4AF37] text-[#0B1428]" : "text-[#FCFBF7]/85 hover:text-[#FCFBF7]"
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLanguage("ar")}
              className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition-all ${
                isAr ? "bg-[#D4AF37] text-[#0B1428]" : "text-[#FCFBF7]/85 hover:text-[#FCFBF7]"
              }`}
            >
              ع
            </button>
          </div>

          {/* Switch 10: Light | Dark */}
          <div className="flex items-center rounded-full bg-[#16223D] p-0.5 border border-[#D4AF37]/30">
            <button
              type="button"
              onClick={() => setTheme("light")}
              className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition-all ${
                theme === "light" ? "bg-[#D4AF37] text-[#0B1428]" : "text-[#FCFBF7]/85 hover:text-[#FCFBF7]"
              }`}
            >
              {isAr ? "نهاري" : "Light"}
            </button>
            <button
              type="button"
              onClick={() => setTheme("dark")}
              className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition-all ${
                theme === "dark" ? "bg-[#D4AF37] text-[#0B1428]" : "text-[#FCFBF7]/85 hover:text-[#FCFBF7]"
              }`}
            >
              {isAr ? "ليلي" : "Dark"}
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 pt-1">
          <Link
            href="/admin/dashboard"
            className="flex-1 flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl text-[11px] font-medium text-[#FCFBF7] hover:bg-[#22304F] bg-[#16223D] border border-[#D4AF37]/20 transition-colors"
          >
            <span>{isAr ? "لوحة التحكم" : "Dashboard"}</span>
            <ExternalLink size={11} className="text-[#D4AF37]" />
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex-1 flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl text-[11px] font-medium text-[#F0DCA0] hover:bg-[#9A2F2F]/35 bg-[#16223D] border border-[#D4AF37]/20 transition-colors"
          >
            <LogOut size={12} />
            <span>{isAr ? "خروج" : "Sign out"}</span>
          </button>
        </div>
      </div>
    </aside>
  );
}
