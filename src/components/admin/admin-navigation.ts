import {
  LayoutDashboard, Users, ChartSpline, Building, Handshake, Briefcase, Landmark, Inbox,
  History, Bell, ShieldCheck, DatabaseBackup, KeyRound, Settings,
} from "lucide-react";
import { canAccessModule, normalizeSkyLuxRole } from "@/lib/rbac-shared";

export function adminNavigation(role: string | undefined, permissions: string[] = []) {
  const norm = normalizeSkyLuxRole(role);
  const isAdmin = norm === "ADMIN";
  const coreMenu = [
    { labelEn: "Dashboard", labelAr: "لوحة التحكم", href: "/admin/dashboard", icon: LayoutDashboard, show: canAccessModule(role, "dashboard") },
    { labelEn: "Leads", labelAr: "العملاء", href: "/admin/leads", icon: Users, show: canAccessModule(role, "leads") },
    { labelEn: "Analytics", labelAr: "التحليلات", href: "/admin/analytics", icon: ChartSpline, show: canAccessModule(role, "analytics") },
    { labelEn: "Developers & Units", labelAr: "المطورون والوحدات", href: "/admin/units", icon: Building, show: canAccessModule(role, "units") },
    { labelEn: "Deals", labelAr: "الصفقات والعمولات", href: "/admin/deals", icon: Handshake, show: canAccessModule(role, "deals") },
    { labelEn: "HR & Payroll", labelAr: "الموارد البشرية والرواتب", href: "/admin/hr-payroll", icon: Briefcase, show: canAccessModule(role, "hr") || permissions.includes("hr.view") },
  ].filter(item => item.show).map((item, index) => ({
    ...item, num: index + 1, exact: item.href === "/admin/dashboard",
  }));

  const showFullFinance = norm === "ADMIN" || norm === "FINANCE";
  const financeLabelEn = showFullFinance ? "Finance & Installments" : "Commissions";
  const financeLabelAr = showFullFinance ? "المالية والأقساط" : "العمولات المستحقة";

  const extraModules = [
    { labelEn: financeLabelEn, labelAr: financeLabelAr, href: "/admin/finance-installments", icon: Landmark, show: canAccessModule(role, "finance") || permissions.includes("finance.view") },
    { labelEn: "Buyer Inquiries", labelAr: "استفسارات المشترين", href: "/admin/buyer-inquiries", icon: Inbox, show: isAdmin && process.env.NEXT_PUBLIC_SHOW_BUYER_INQUIRIES === "true" },
    { labelEn: "Audit Trail", labelAr: "سجل التدقيق", href: "/admin/audit-trail", icon: History, show: canAccessModule(role, "audit") },
    { labelEn: "Notification Audit", labelAr: "سجل الإشعارات", href: "/admin/notification-audit", icon: Bell, show: isAdmin },
    { labelEn: "Staff & Permissions", labelAr: "الموظفون والصلاحيات", href: "/admin/staff-permissions", icon: ShieldCheck, show: canAccessModule(role, "staff") || permissions.includes("admins.view") },
    { labelEn: "Backups", labelAr: "النسخ الاحتياطي", href: "/admin/backups", icon: DatabaseBackup, show: canAccessModule(role, "backups") },
    { labelEn: "Subscription", labelAr: "إدارة الترخيص", href: "/admin/subscription", icon: KeyRound, show: role === "DEV_ADMIN" },
    { labelEn: "Settings", labelAr: "الإعدادات", href: "/admin/settings", icon: Settings, show: canAccessModule(role, "settings") },
  ].filter(item => item.show);
  return { coreMenu, extraModules };
}
