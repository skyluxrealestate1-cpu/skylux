import {getScopedTeamUserIds,normalizeSkyLuxRole} from "@/lib/rbac";
import React from "react";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth/permissions";
import { getSkyLuxInventoryFull } from "@/db/queries/skylux";
import InventoryClient from "@/components/admin/skylux/InventoryClient";

export const dynamic = "force-dynamic";

export default async function AdminInventoryPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");
  const role=normalizeSkyLuxRole(session.user.role);
  const scope=await getScopedTeamUserIds(session.user);
  if(role==="HR")redirect("/admin/dashboard");

  const isManager =
    role==="ADMIN"||role==="MANAGER";

  const data = await getSkyLuxInventoryFull(scope);
  if(role==="AGENT")data.units=data.units.filter(u=>u.status==="AVAILABLE");

  return <InventoryClient viewerId={session.user.id} canHold={isManager||role==="SALES"} data={data} isManager={isManager} />;
}
