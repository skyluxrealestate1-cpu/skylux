import React from "react";
import { redirect } from "next/navigation";
import { getAdminSession, hasPermission } from "@/lib/auth/permissions";
import { getFinanceDashboardData } from "@/db/queries/finance";
import FinanceDashboardClient from "@/components/admin/finance/FinanceDashboardClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Finance & Accounting | SkyLux CRM",
  robots: "noindex, nofollow",
};

export default async function AdminFinancePage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const isSuper = session.user.role === "SUPER_ADMIN" || session.user.role === "DEV_ADMIN";
  const canViewFinance = isSuper || hasPermission(session.user, "finance.view");
  if (!canViewFinance) redirect("/admin/dashboard");

  const data = await getFinanceDashboardData();
  return <FinanceDashboardClient data={data} />;
}
