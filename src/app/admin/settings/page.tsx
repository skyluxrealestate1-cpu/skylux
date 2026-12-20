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

  const isManager =
    session.user.role === "SUPER_ADMIN" || session.user.role === "DEV_ADMIN";
  if (!isManager) redirect("/admin/dashboard");

  const [settings, admins, developers, campaigns, backups, resolved] = await Promise.all([
    getOrCreateSkyLuxSettings(),
    listAdmins(),
    db.select().from(reDevelopers),
    db.select().from(crmCampaigns),
    getRecentBackups(50),
    searchParams ? searchParams : Promise.resolve({ tab: undefined }),
  ]);

  return (
    <SkyLuxSettingsClient
      settings={{
        roundRobinEnabled: settings.roundRobinEnabled,
        roundRobinOrder: settings.roundRobinOrder || [],
        skipAgentsOnLeave: settings.skipAgentsOnLeave,
        autoReassignEnabled: settings.autoReassignEnabled,
        autoReassignMinutes: settings.autoReassignMinutes,
        defaultAgentSharePercent: Number(settings.defaultAgentSharePercent || 40),
        lostReasons: settings.lostReasons,
        whatsappTemplates: settings.whatsappTemplates,
      }}
      users={admins
        .filter((a) => a.role !== "DEV_ADMIN")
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
        commissionRate: Number(d.commissionRate || 2.5),
      }))}
      campaigns={campaigns.map((c) => ({
        id: c.id,
        nameEn: c.nameEn,
        nameAr: c.nameAr,
        source: c.source,
        area: c.area,
        leadsCount: c.leadsCount,
        costPerLeadEgp: Number(c.costPerLeadEgp || 95),
        dealsCount: c.dealsCount,
      }))}
      backups={backups}
      initialTab={resolved.tab}
    />
  );
}
