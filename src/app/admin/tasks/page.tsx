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
    session.user.role === "SUPER_ADMIN" || session.user.role === "DEV_ADMIN";

  const data = await getSkyLuxTasksFull(isManager ? undefined : session.user.id);

  return <TasksClient data={data} isManager={isManager} />;
}
