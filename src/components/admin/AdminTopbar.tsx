"use client";

import React from "react";
import type { AdminRole } from "@/types";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "@/components/ThemeContext";
import { useLanguage } from "@/components/LanguageContext";
import NotificationBell from "@/components/admin/NotificationBell";
import WorkerCheckInButton from "@/components/admin/WorkerCheckInButton";
import type { MyTodayAttendanceStatus } from "@/db/queries/hr";

interface AdminTopbarProps {
  userName?: string;
  userEmail?: string;
  userRole?: AdminRole | string;
  todayAttendance?: MyTodayAttendanceStatus;
}

export default function AdminTopbar({
  userName = "Sales manager",
  userRole = "ADMIN",
  todayAttendance,
}: AdminTopbarProps) {
  const pathname = usePathname();
  const isDev = userRole === "DEV_ADMIN";
  const isSuper = userRole === "SUPER_ADMIN" || isDev;
  const { theme, setTheme } = useTheme();
  const { language, setLanguage } = useLanguage();
  const isAr = language === "ar";

  const getScreenLabel = () => {
    if (pathname === "/admin/dashboard") return isAr ? "لوحة التحكم" : "Dashboard";
    if (pathname === "/admin/buyer-inquiries") return isAr ? "استفسارات المشترين" : "Buyer Inquiries";
    if (pathname === "/admin/notification-audit") return isAr ? "سجل الإشعارات" : "Notification Audit";
    if (pathname === "/admin/staff-permissions") return isAr ? "الموظفون والصلاحيات" : "Staff & Permissions";
    if (pathname === "/admin/subscription") return isAr ? "إدارة الترخيص" : "Subscription";
    if (pathname === "/admin/analytics") return isAr ? "التحليلات" : "Analytics";
    if (pathname === "/admin/units") return isAr ? "المطورون والوحدات" : "Developers & Units";
    if (pathname === "/admin/team-overview") return isAr ? "نظرة عامة على الفريق" : "Team overview";
    if (pathname === "/admin/buyer-workspace") return isAr ? "مساحة المشترين" : "Buyer workspace";
    if (pathname.startsWith("/admin/leads/")) return isAr ? "ملف المشتري" : "Leads › Buyer profile";
    if (pathname.startsWith("/admin/leads")) return isAr ? "العملاء" : "Leads";
    if (pathname.startsWith("/admin/pipeline")) return isAr ? "مسار المبيعات · 9 مراحل" : "Pipeline · 9 stages";
    if (pathname.startsWith("/admin/inventory/")) return isAr ? "بطاقة الوحدة" : "Inventory › Unit card";
    if (pathname.startsWith("/admin/inventory"))
      return isAr ? "الوحدات والمشاريع" : "Inventory";
    if (pathname.startsWith("/admin/deals")) return isAr ? "الصفقات والعمولات" : "Deals";
    if (pathname.startsWith("/admin/tasks")) return isAr ? "المهام والمكالمات" : "Tasks";
    if (pathname.startsWith("/admin/reports"))
      return isAr ? "التقارير والحملات" : "Reports";
    if (pathname.startsWith("/admin/hr-payroll")) return isAr ? "الموارد البشرية والرواتب" : "HR & Payroll";
    if (pathname.startsWith("/admin/finance-installments")) return isAr ? "دفتر الأستاذ والأقساط" : "Finance & Installments";
    if (pathname.startsWith("/admin/audit-trail")) return isAr ? "سجل التدقيق" : "Audit Trail";
    if (pathname.startsWith("/admin/backups")) return isAr ? "النسخ الاحتياطي" : "Backups";
    if (pathname.startsWith("/admin/settings")) return isAr ? "الإعدادات" : "Settings";
    return "CRM";
  };

  const shortName = userName.split(" (")[0];
  const roleBadgeLabel = isDev
    ? isAr
      ? "المالك / المطور"
      : "Owner"
    : isSuper
    ? isAr
      ? `مدير المبيعات · ${shortName}`
      : `Sales manager · ${shortName}`
    : isAr
    ? `المستشار: ${shortName}`
    : `Agent: ${shortName}`;

  return (
    <header
      data-theme-isolated="dark"
      className="min-h-16 py-2 flex-wrap gap-y-2 border-b border-[#D4AF37]/25 bg-[#0B1428] text-[#FCFBF7] px-4 sm:px-6 md:px-8 flex items-center justify-between sticky top-0 z-20 shadow-sm"
    >
      {/* Left: Brand + Current Screen Title */}
      <div className="flex items-center gap-3 min-w-0 max-lg:hidden">
        <Link href="/admin/dashboard" className="md:hidden font-serif-lux font-bold text-lg text-[#D4AF37] shrink-0">
          SkyLux CRM
        </Link>
        <span className="hidden md:inline font-serif-lux font-bold text-lg text-[#D4AF37]">
          SkyLux CRM
        </span>
        <span className="text-[#9AA6C0]">·</span>
        <span className="text-xs sm:text-sm font-medium text-[#FCFBF7] truncate">
          {getScreenLabel()}
        </span>
      </div>

      {/* Right Controls: Attendance, Notifications, EN/ع Switch, Light/Dark Switch, Role Pill */}
      <div className="flex items-center gap-2 sm:gap-2.5 max-lg:w-full max-lg:justify-between flex-wrap">
        <div className="shrink-0">
          <WorkerCheckInButton initialStatus={todayAttendance} />
        </div>

        <NotificationBell isSuperAdmin={isSuper} />

        {/* EN | ع Switch */}
        <div className="flex items-center rounded-full bg-[#16223D] p-0.5 border border-[#D4AF37]/30">
          <button
            type="button"
            onClick={() => setLanguage("en")}
            className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition-all ${
              !isAr
                ? "bg-[#D4AF37] text-[#0B1428]"
                : "text-[#FCFBF7]/85 hover:text-[#FCFBF7]"
            }`}
          >
            EN
          </button>
          <button
            type="button"
            onClick={() => setLanguage("ar")}
            className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition-all ${
              isAr
                ? "bg-[#D4AF37] text-[#0B1428]"
                : "text-[#FCFBF7]/85 hover:text-[#FCFBF7]"
            }`}
          >
            ع
          </button>
        </div>

        {/* Light | Dark Switch */}
        <div className="hidden sm:flex items-center rounded-full bg-[#16223D] p-0.5 border border-[#D4AF37]/30">
          <button
            type="button"
            onClick={() => setTheme("light")}
            className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition-all ${
              theme === "light"
                ? "bg-[#D4AF37] text-[#0B1428]"
                : "text-[#FCFBF7]/85 hover:text-[#FCFBF7]"
            }`}
          >
            {isAr ? "نهاري" : "Light"}
          </button>
          <button
            type="button"
            onClick={() => setTheme("dark")}
            className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition-all ${
              theme === "dark"
                ? "bg-[#D4AF37] text-[#0B1428]"
                : "text-[#FCFBF7]/85 hover:text-[#FCFBF7]"
            }`}
          >
            {isAr ? "ليلي" : "Dark"}
          </button>
        </div>

        {/* Active Role / Agent Pill — Cloud Cream with Sky Navy text in Light Mode, Deep Navy with Ivory text in Dark Mode */}
        <div
          className={`hidden lg:inline-flex px-3.5 py-1.5 rounded-full text-[11px] font-bold whitespace-nowrap border transition-colors ${
            theme === "light"
              ? "bg-[#F6F2E8] text-[#0B1428] border-[#D4AF37] shadow-xs"
              : "bg-[#16223D] text-[#FCFBF7] border-[#D4AF37]/40"
          }`}
        >
          {roleBadgeLabel}
        </div>
      </div>
    </header>
  );
}
