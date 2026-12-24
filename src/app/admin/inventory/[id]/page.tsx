import {getScopedTeamUserIds} from "@/lib/rbac";
import React from "react";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth/permissions";
import { getSkyLuxUnitCardById } from "@/db/queries/skylux";
import UnitCardClient from "@/components/admin/skylux/UnitCardClient";

export const dynamic = "force-dynamic";

interface UnitDetailProps {
  params: Promise<{ id: string }>;
}

export default async function AdminUnitCardPage({ params }: UnitDetailProps) {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const { id } = await params;
  const unitId = parseInt(id, 10);
  if (isNaN(unitId)) redirect("/admin/inventory");

  const data = await getSkyLuxUnitCardById(unitId,await getScopedTeamUserIds(session.user));
  if (!data||session.user.role==="HR"||(session.user.role==="AGENT"&&data.unit.status!=="AVAILABLE")) redirect("/admin/inventory");

  const isManager =
    ["ADMIN","SUPER_ADMIN","DEV_ADMIN","MANAGER"].includes(session.user.role);

  return <UnitCardClient data={data} isManager={isManager} />;
}
