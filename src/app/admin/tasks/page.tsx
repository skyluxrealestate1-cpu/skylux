import {getScopedTeamUserIds,normalizeSkyLuxRole} from "@/lib/rbac";
import React from "react";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth/permissions";
import { getSkyLuxTasksFull } from "@/db/queries/skylux";
import TasksClient from "@/components/admin/skylux/TasksClient";

export const dynamic = "force-dynamic";

export default async function AdminTasksPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const isManager =
    ["ADMIN","MANAGER"].includes(normalizeSkyLuxRole(session.user.role));
  if(["HR","FINANCE"].includes(session.user.role))redirect("/admin/dashboard");

  const data = await getSkyLuxTasksFull(await getScopedTeamUserIds(session.user));

  return <TasksClient data={data} isManager={isManager} />;
}
