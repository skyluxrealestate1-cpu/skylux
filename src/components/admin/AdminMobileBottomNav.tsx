"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { adminNavigation } from "./admin-navigation";
import { LogOut, Menu } from "lucide-react";
import { authClient } from "@/lib/auth/auth-client";
import { useLanguage } from "@/components/LanguageContext";
import { useTheme } from "@/components/ThemeContext";

interface AdminMobileBottomNavProps {
  userRole?: string;
  permissions?: string[];
  userName?: string;
  userEmail?: string;
}

export default function AdminMobileBottomNav({
  userRole,
  permissions = [],
  userName = "Sales manager",
  userEmail = "",
}: AdminMobileBottomNavProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [morePath,setMorePath]=useState<string|null>(null);
  const moreOpen=morePath!==null&&morePath===pathname;
  const { language } = useLanguage();
  const { theme, setTheme } = useTheme();
  const isAr = language === "ar";
  const { coreMenu, extraModules } = adminNavigation(userRole, permissions);

  if(morePath!==null && morePath!==pathname)setMorePath(null);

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

  const tabs = coreMenu.slice(0, 4);
  const sheetLinks = [...coreMenu.slice(4), ...extraModules];

  return (
    <>
      <nav
        data-theme-isolated="dark"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#0B1428] border-t border-[#D4AF37]/25 px-2 py-1.5 flex items-center justify-around pb-[max(0.375rem,env(safe-area-inset-bottom))]"
      >
        {tabs.map((tab) => {
          const isActive = tab.exact ? pathname === tab.href : pathname.startsWith(tab.href);
          const Icon = tab.icon;
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`flex flex-col items-center justify-center py-1 px-1.5 rounded-xl transition-all ${
                isActive ? "text-[#D4AF37]" : "text-[#9AA6C0]"
              }`}
            >
              <Icon size={18} />
              <span className="text-[10px] font-semibold mt-0.5">{tab.href === "/admin/units" ? (isAr ? "الوحدات" : "Units") : isAr ? tab.labelAr : tab.labelEn}</span>
            </Link>
          );
        })}

        <button
          type="button"
          onClick={() => setMorePath(pathname)}
          className="flex flex-col items-center justify-center py-1 px-2.5 rounded-xl text-[#9AA6C0]"
        >
          <Menu size={18} />
          <span className="text-[10px] font-semibold mt-0.5">{isAr ? "المزيد" : "More"}</span>
        </button>
      </nav>

      {moreOpen && (
        <div
          data-theme-isolated="dark"
          className="md:hidden fixed inset-0 z-50 flex flex-col justify-end bg-black/70 backdrop-blur-sm"
        >
          <div className="flex-1" onClick={() => setMorePath(null)} />
          <div className="w-full bg-[#0B1428] text-white border-t border-[#D4AF37]/30 rounded-t-3xl p-5 space-y-4 max-h-[82vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <div className="font-serif-lux text-lg font-bold text-[#D4AF37]">{userName}</div>
                <div className="text-[11px] text-[#9AA6C0]">{userEmail}</div>
              </div>
              <button
                type="button"
                onClick={() => setTheme(theme === "light" ? "dark" : "light")}
                className="px-3 py-1.5 rounded-full bg-[#D4AF37] text-[#0B1428] text-xs font-bold"
              >
                {theme === "light" ? (isAr ? "الوضع الليلي" : "Dark mode") : isAr ? "الوضع النهاري" : "Light mode"}
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {sheetLinks
                .map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className="flex items-center gap-2.5 p-3 rounded-xl bg-[#16223D] border border-white/10 text-xs font-semibold text-white"
                    >
                      <Icon size={15} className="text-[#D4AF37]" />
                      <span>{isAr ? item.labelAr : item.labelEn}</span>
                    </Link>
                  );
                })}
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="w-full py-2.5 rounded-xl bg-[#9A2F2F]/25 border border-[#9A2F2F]/50 text-[#F0DCA0] text-xs font-semibold flex items-center justify-center gap-2"
            >
              <LogOut size={14} />
              <span>{isAr ? "تسجيل الخروج" : "Sign out"}</span>
            </button>
          </div>
        </div>
      )}
    </>
  );
}
