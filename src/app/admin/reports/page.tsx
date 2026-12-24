import React from "react";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth/permissions";
import { getSkyLuxReportsFull } from "@/db/queries/skylux";
import ReportsClient from "@/components/admin/skylux/ReportsClient";

export const dynamic = "force-dynamic";

interface ReportsProps {
  searchParams?: Promise<{
    period?: string;
    source?: string;
    agentId?: string;
  }>;
}

export default async function AdminReportsPage({ searchParams }: ReportsProps) {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");
  if(["HR","FINANCE"].includes(session.user.role))redirect("/admin/dashboard");

  const isManager =
    ["ADMIN","SUPER_ADMIN","DEV_ADMIN"].includes(session.user.role);
  const resolved = searchParams ? await searchParams : {};

  const period =
    resolved.period === "quarter" || resolved.period === "all"
      ? resolved.period
      : "month";
  const source = resolved.source || "ALL";
  const agentId = isManager ? resolved.agentId || "ALL" : session.user.id;

  const data = await getSkyLuxReportsFull({ period, source, agentId });

  return (
    <ReportsClient
      data={data}
      period={period}
      source={source}
      agentId={agentId}
      isManager={isManager}
    />
  );
}
