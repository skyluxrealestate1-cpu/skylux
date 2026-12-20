import React from "react";
import { redirect } from "next/navigation";
import { getAdminSession, hasPermission } from "@/lib/auth/permissions";
import { getHrDashboardData } from "@/db/queries/hr";
import HrPayrollClient from "@/components/admin/hr/HrPayrollClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "HR & Payroll | SkyLux CRM",
  robots: "noindex, nofollow",
};

export default async function AdminHrPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const isSuper = session.user.role === "SUPER_ADMIN" || session.user.role === "DEV_ADMIN";
  const canViewHr = isSuper || hasPermission(session.user, "hr.view");
  if (!canViewHr) redirect("/admin/dashboard");

  const isManager = isSuper || hasPermission(session.user, "hr.manage");

  const data = await getHrDashboardData();
  return <HrPayrollClient data={data} isManager={isManager} />;
}
