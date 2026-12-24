import {getScopedTeamUserIds} from "@/lib/rbac";
import React from "react";
import { getDashboardStats } from "@/db/queries/business-requests";
import { getRecentActivityLogs } from "@/db/queries/activity";
import { getSalesAgentPersonalSummary } from "@/db/queries/hr";
import { getAdminSession } from "@/lib/auth/permissions";
import { redirect } from "next/navigation";
import AdminDashboardClient from "@/components/admin/SalesAdminDashboardClient";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  if(session.user.role==="HR")redirect("/admin/hr-payroll");
  if(session.user.role==="FINANCE")redirect("/admin/finance-installments");
  const isSuperAdmin = ["ADMIN","SUPER_ADMIN","DEV_ADMIN"].includes(session.user.role);
  const scopedAdminId = isSuperAdmin ? undefined : session.user.id;

  const [stats, rawLogs, personalSummary] = await Promise.all([
    getDashboardStats(undefined,await getScopedTeamUserIds(session.user)),
    getRecentActivityLogs(6, scopedAdminId),
    !isSuperAdmin
      ? getSalesAgentPersonalSummary(session.user.id, session.user.email)
      : Promise.resolve(null),
  ]);

  // For Sales Agents, only show their own actions in the activity stream
  const recentLogs = isSuperAdmin
    ? rawLogs
    : rawLogs.filter((l) => l.adminId === session.user.id);

  return (
    <AdminDashboardClient
      stats={stats}
      recentLogs={recentLogs}
      isSuperAdmin={isSuperAdmin}
      userName={session.user.name}
      personalSummary={personalSummary}
    />
  );
}
