import { getScopedTeamUserIds, normalizeSkyLuxRole } from "@/lib/rbac";
import React from "react";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth/permissions";
import { db } from "@/db";
import { reDevelopers, crmCampaigns } from "@/db/schema";
import { listAdmins } from "@/db/queries/admins";
import { getOrCreateSkyLuxSettings } from "@/db/queries/skylux";
import { getRecentBackups } from "@/db/queries/backups";
import SkyLuxSettingsClient from "@/components/admin/skylux/SkyLuxSettingsClient";

export const dynamic = "force-dynamic";

interface SettingsPageProps {
  searchParams?: Promise<{ tab?: string }>;
}

export default async function SettingsPage({ searchParams }: SettingsPageProps) {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const role = normalizeSkyLuxRole(session.user.role);
  if (!["ADMIN", "MANAGER"].includes(role)) redirect("/admin/dashboard");
  const restricted = role === "MANAGER";
  const scope = await getScopedTeamUserIds(session.user);
  const [settings, admins, developers, campaigns, backups, resolved] = await Promise.all([
    getOrCreateSkyLuxSettings(),
    listAdmins(),
    restricted ? [] : db.select().from(reDevelopers),
    restricted ? [] : db.select().from(crmCampaigns),
    restricted ? [] : getRecentBackups(50),
    searchParams ? searchParams : Promise.resolve({ tab: undefined }),
  ]);

  return (
    <SkyLuxSettingsClient
      restricted={restricted}
      settings={{
        roundRobinEnabled: settings.roundRobinEnabled,
        roundRobinOrder: settings.roundRobinOrder || [],
        skipAgentsOnLeave: settings.skipAgentsOnLeave,
        autoReassignEnabled: settings.autoReassignEnabled,
        autoReassignMinutes: settings.autoReassignMinutes,
        defaultAgentSharePercent: Number(settings.defaultAgentSharePercent),
        lostReasons: settings.lostReasons,
        whatsappTemplates: settings.whatsappTemplates,
      }}
      users={admins
        .filter((a) => a.role !== "DEV_ADMIN" && (!scope || scope.includes(a.id)))
        .map((a) => ({
          id: a.id,
          name: a.name,
          email: a.email,
          role: a.role,
          isActive: a.isActive,
        }))}
      developers={developers.map((d) => ({
        id: d.id,
        nameEn: d.nameEn,
        nameAr: d.nameAr,
        commissionRate: Number(d.commissionRate),
      }))}
      campaigns={campaigns.map((c) => ({
        id: c.id,
        nameEn: c.nameEn,
        nameAr: c.nameAr,
        source: c.source,
        area: c.area,
        leadsCount: c.leadsCount,
        costPerLeadEgp: Number(c.costPerLeadEgp),
        dealsCount: c.dealsCount,
      }))}
      backups={backups}
      initialTab={restricted ? undefined : resolved.tab}
    />
  );
}
