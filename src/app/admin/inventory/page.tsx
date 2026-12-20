import React from "react";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth/permissions";
import { getSkyLuxInventoryFull } from "@/db/queries/skylux";
import InventoryClient from "@/components/admin/skylux/InventoryClient";

export const dynamic = "force-dynamic";

export default async function AdminInventoryPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const isManager =
    session.user.role === "SUPER_ADMIN" || session.user.role === "DEV_ADMIN";

  const data = await getSkyLuxInventoryFull();

  return <InventoryClient data={data} isManager={isManager} />;
}
