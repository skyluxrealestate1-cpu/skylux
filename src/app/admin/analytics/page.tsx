import Link from "next/link";
import { getSalesPerformanceData } from "@/db/queries/skylux";
import React from "react";
import { getAdminSession } from "@/lib/auth/permissions";
import { redirect, notFound } from "next/navigation";
import { getAnalytics, reportRange } from "@/db/queries/period-report";
import { canAccessModule, getScopedTeamUserIds, normalizeSkyLuxRole } from "@/lib/rbac";
import AnalyticsDashboardClient from "@/components/admin/analytics/AnalyticsDashboardClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "التحليلات والتقارير | Analytics — SkyLux Properties",
  robots: "noindex, nofollow",
};

export default async function AdminAnalyticsPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string; to?: string; range?: string }>;
}) {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const role = normalizeSkyLuxRole(session.user.role);
  if (role === "FINANCE") redirect("/admin/finance-installments");
  if (session.isDeactivated || !canAccessModule(role,"analytics")) redirect("/admin/dashboard");
  const range = reportRange(await searchParams);
  if (!range)
    return <Link href="/admin/analytics">Invalid dates. Reset period / فترة غير صالحة، إعادة تعيين</Link>;
  const scope = await getScopedTeamUserIds(session.user);
  const [analyticsData, sales] = await Promise.all([
    getAnalytics(range.from, range.to, scope),
    getSalesPerformanceData(scope),
  ]);
  return (
    <AnalyticsDashboardClient
      key={range.from + range.to + range.range}
      period={range}
      initialData={analyticsData}
      sales={sales}
    />
  );
}
