import React from "react";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth/permissions";
import { getSkyLuxDashboardData } from "@/db/queries/skylux";
import AdminDashboardClient from "@/components/admin/AdminDashboardClient";

export const dynamic = "force-dynamic";

interface DashboardProps {
  searchParams?: Promise<{ period?: string }>;
}

export default async function AdminDashboardPage({ searchParams }: DashboardProps) {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");
  if(["HR","FINANCE"].includes(session.user.role))redirect("/admin/dashboard");

  const isManager =
    ["ADMIN","SUPER_ADMIN","DEV_ADMIN"].includes(session.user.role);
  const resolved = searchParams ? await searchParams : {};
  const period =
    resolved.period === "today" ||
    resolved.period === "week" ||
    resolved.period === "month" ||
    resolved.period === "all"
      ? resolved.period
      : "week";

  const dashboard = await getSkyLuxDashboardData({
    period,
    scopedAgentId: isManager ? undefined : session.user.id,
  });

  return (
    <AdminDashboardClient
      data={dashboard}
      period={period}
      isManager={isManager}
      userName={session.user.name}
    />
  );
}
