import { getScopedTeamUserIds, normalizeSkyLuxRole } from "@/lib/rbac";
import React from "react";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth/permissions";
import { getSkyLuxDealsFull } from "@/db/queries/skylux";
import DealsClient from "@/components/admin/skylux/DealsClient";

export const dynamic = "force-dynamic";

export default async function AdminDealsPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const role = normalizeSkyLuxRole(session.user.role);
  if (role === "HR") redirect("/admin/dashboard");
  const isManager = role === "ADMIN" || role === "MANAGER";
  const data = await getSkyLuxDealsFull(await getScopedTeamUserIds(session.user), role === "AGENT", role === "FINANCE");

  return <DealsClient viewerId={session.user.id} role={role} canUpload={isManager||role==="SALES"} external={role==="AGENT"} data={data} isManager={isManager} />;
}
