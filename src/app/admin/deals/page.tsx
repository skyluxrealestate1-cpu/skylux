import React from "react";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth/permissions";
import { getSkyLuxDealsFull } from "@/db/queries/skylux";
import DealsClient from "@/components/admin/skylux/DealsClient";

export const dynamic = "force-dynamic";

export default async function AdminDealsPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const isManager =
    session.user.role === "SUPER_ADMIN" || session.user.role === "DEV_ADMIN";

  const data = await getSkyLuxDealsFull(isManager ? undefined : session.user.id);

  return <DealsClient data={data} isManager={isManager} />;
}
