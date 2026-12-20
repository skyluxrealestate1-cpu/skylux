import { getSalesPerformanceData } from "@/db/queries/skylux";
import React from "react";
import { getAdminSession } from "@/lib/auth/permissions";
import { redirect, notFound } from "next/navigation";
import { getFullAnalyticsData } from "@/db/queries/analytics";
import AnalyticsDashboardClient from "@/components/admin/analytics/AnalyticsDashboardClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "التحليلات والتقارير | Analytics — SkyLux Properties",
  robots: "noindex, nofollow",
};

export default async function AdminAnalyticsPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  // Role Gate: Super Admin & Dev Admin exclusive telemetry
  if (session.user.role !== "SUPER_ADMIN" && session.user.role !== "DEV_ADMIN") {
    redirect("/admin/dashboard");
  }

  // Fetch full analytics telemetry (90 days window for flexible client filtering)
  const [analyticsData, sales] = await Promise.all([getFullAnalyticsData(90), getSalesPerformanceData()]);

  return <AnalyticsDashboardClient initialData={analyticsData} sales={sales} />;
}
