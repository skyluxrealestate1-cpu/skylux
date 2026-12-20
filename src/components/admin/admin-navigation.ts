import {
  LayoutDashboard, Users, ChartSpline, Building, Handshake, Briefcase, Landmark, Inbox,
  BarChart3, History, Bell, ShieldCheck, DatabaseBackup, KeyRound, Settings,
} from "lucide-react";

export function adminNavigation(role: string | undefined, permissions: string[]) {
  const manager = role === "SUPER_ADMIN" || role === "DEV_ADMIN";
  const coreMenu = [
    { labelEn: "Dashboard", labelAr: "لوحة التحكم", href: "/admin", icon: LayoutDashboard, show: true },
    { labelEn: "Leads", labelAr: "العملاء", href: "/admin/leads", icon: Users, show: true },
    { labelEn: "Analytics", labelAr: "التحليلات", href: "/admin/analytics", icon: ChartSpline, show: manager },
    { labelEn: "Developers & Units", labelAr: "المطورون والوحدات", href: "/admin/offices", icon: Building, show: true },
    { labelEn: "Deals", labelAr: "الصفقات والعمولات", href: "/admin/deals", icon: Handshake, show: true },
    { labelEn: "HR & Payroll", labelAr: "الموارد البشرية والرواتب", href: "/admin/hr", icon: Briefcase, show: manager || permissions.includes("hr.view") },
  ].filter(item => item.show).map((item, index) => ({
    ...item, num: index + 1, exact: item.href === "/admin",
  }));
  const extraModules = [
    { labelEn: "Finance & Installments", labelAr: "المالية والأقساط", href: "/admin/finance", icon: Landmark, show: manager || permissions.includes("finance.view") },
    { labelEn: "Buyer Inquiries", labelAr: "استفسارات المشترين", href: "/admin/contacts", icon: Inbox, show: manager },
    { labelEn: "Reports", labelAr: "التقارير والحملات", href: "/admin/reports", icon: BarChart3, show: true },
    { labelEn: "Audit Trail", labelAr: "سجل التدقيق", href: "/admin/audits", icon: History, show: manager },
    { labelEn: "Notification Audit", labelAr: "سجل الإشعارات", href: "/admin/notifications/audit", icon: Bell, show: manager },
    { labelEn: "Staff & Permissions", labelAr: "الموظفون والصلاحيات", href: "/admin/admins", icon: ShieldCheck, show: manager || permissions.includes("admins.view") },
    { labelEn: "Backups", labelAr: "النسخ الاحتياطي", href: "/admin/backups", icon: DatabaseBackup, show: manager },
    { labelEn: "Subscription", labelAr: "إدارة الترخيص", href: "/admin/subscription", icon: KeyRound, show: role === "DEV_ADMIN" },
    { labelEn: "Settings", labelAr: "الإعدادات", href: "/admin/settings", icon: Settings, show: manager },
  ].filter(item => item.show);
  return { coreMenu, extraModules };
}
