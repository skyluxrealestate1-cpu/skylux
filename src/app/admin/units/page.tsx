import {getScopedTeamUserIds,normalizeSkyLuxRole} from "@/lib/rbac";
import React from "react";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth/permissions";
import { listDevelopersWithInventory } from "@/db/queries/developers";
import DevelopersInventoryClient from "@/components/admin/DevelopersInventoryClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Developers & Unit Inventory | SkyLux CRM",
  robots: "noindex, nofollow",
};

export default async function AdminDevelopersPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");
  const role=normalizeSkyLuxRole(session.user.role);
  const scope=await getScopedTeamUserIds(session.user);
  if(role==="HR")redirect("/admin/dashboard");

  const isSuperAdmin =
    role==="ADMIN"||role==="MANAGER";

  if(role==="AGENT")redirect("/admin/inventory");
  const developers = await listDevelopersWithInventory();

  const areas = ["future-city-developments", "tmg-madinaty", "wesal-east-cairo"];
  const rank = (slug: string) => areas.includes(slug) ? areas.indexOf(slug) : areas.length;
  developers.sort((a, b) => rank(a.slug) - rank(b.slug));
  const future = developers.find(d => d.slug === areas[0]);
  const sectorRank = (prefix: string) => prefix === "U" ? 0 : prefix === "T" ? 1 : 2;
  future?.sectors.sort((a, b) => sectorRank(a.unitPrefix) - sectorRank(b.unitPrefix));

  return (
    <DevelopersInventoryClient
      developers={developers}
      isSuperAdmin={isSuperAdmin} canDelete={role==="ADMIN"}
      currentUserName={session.user.name}
    />
  );
}
