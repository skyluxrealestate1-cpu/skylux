import React from "react";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth/permissions";
import { getSkyLuxPipelineData } from "@/db/queries/skylux";
import PipelineBoardClient from "@/components/admin/skylux/PipelineBoardClient";

export const dynamic = "force-dynamic";

export default async function AdminPipelinePage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const isManager =
    session.user.role === "SUPER_ADMIN" || session.user.role === "DEV_ADMIN";

  const data = await getSkyLuxPipelineData(
    isManager ? undefined : session.user.id
  );

  return <PipelineBoardClient data={data} isManager={isManager} />;
}
