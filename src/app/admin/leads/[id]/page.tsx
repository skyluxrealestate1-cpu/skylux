import {getScopedTeamUserIds,normalizeSkyLuxRole} from "@/lib/rbac";
import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getBusinessRequestById, getDuplicateLeadsForSingleLead } from "@/db/queries/business-requests";
import { getNotesByLeadId } from "@/db/queries/notes";
import { getActivityLogsByLeadId } from "@/db/queries/activity";
import { listAdmins } from "@/db/queries/admins";
import { getSkyLuxInventoryFull, getOrCreateSkyLuxSettings } from "@/db/queries/skylux";
import { getAdminSession, hasPermission } from "@/lib/auth/permissions";
import SalesLeadDetailClient from "@/components/admin/SalesLeadDetailClient";
import LeadDetailClient from "@/components/admin/LeadDetailClient";
import { ShieldCheck } from "lucide-react";

export const dynamic = "force-dynamic";

interface LeadDetailPageProps {
  searchParams: Promise<{ view?: string }>;
  params: Promise<{ id: string }>;
}

export default async function LeadDetailPage({ params, searchParams }: LeadDetailPageProps) {
  const { id: rawId } = await params;
  const leadId = parseInt(rawId, 10);
  if (isNaN(leadId)) redirect("/admin/leads");

  const lead = await getBusinessRequestById(leadId);
  if (!lead || lead.isArchived) redirect("/admin/leads");

  const session = await getAdminSession();
  if (!session) redirect("/admin/login");
  const role=normalizeSkyLuxRole(session.user.role);
  const scope=await getScopedTeamUserIds(session.user);
  if(role==="HR"||role==="FINANCE")redirect("/admin/dashboard");

  const isSuperAdmin = role==="ADMIN"||role==="MANAGER";
  const isAssignedToUser = lead.assignedTo === session.user.id;

  if (scope&&!scope.includes(lead.assignedTo||"")) {
    return (
      <div className="p-16 rounded-2xl bg-surface border border-[#9A2F2F]/30 text-center flex flex-col items-center justify-center gap-4 shadow-sm">
        <div className="w-12 h-12 rounded-xl bg-[#9A2F2F]/15 flex items-center justify-center text-[#9A2F2F]">
          <ShieldCheck size={24} />
        </div>
        <div>
          <h2 className="font-serif-lux text-2xl font-bold text-ink">
            Assigned Agent Access Only
          </h2>
          <p className="text-xs text-muted mt-1 max-w-md">
            This buyer record is assigned to another SkyLux consultant. Agents only view their own assigned buyers.
          </p>
        </div>
        <Link
          href="/admin/leads"
          className="btn-lux-gold px-5 py-2.5 text-xs"
        >
          Return to My Leads
        </Link>
      </div>
    );
  }

  const [rawNotes, logs, admins, duplicates] = await Promise.all([
    getNotesByLeadId(leadId),
    isSuperAdmin ? getActivityLogsByLeadId(leadId) : [],
    listAdmins().then(rows=>rows.filter(a=>!scope||scope.includes(a.id)).map(({id,name,email,role})=>({id,name,email,role}))),
    getDuplicateLeadsForSingleLead(lead.id, lead.phone, lead.secondaryPhone,scope),
  ]);

  const notes =
    !isSuperAdmin && lead.allowPreviousProgress === false && lead.assignedAt
      ? rawNotes.filter(
          (n) =>
            new Date(n.createdAt).getTime() >= new Date(lead.assignedAt!).getTime() ||
            n.adminId === session.user.id
        )
      : rawNotes;

  const canAssign = isSuperAdmin && hasPermission(session.user, "leads.assign");

  if ((await searchParams).view !== "actions") {
    return (
      <SalesLeadDetailClient
        lead={lead}
        duplicates={duplicates}
        notes={notes}
        logs={logs}
        admins={admins}
        isSuperAdmin={isSuperAdmin}
        canAssign={canAssign}
        canChangeStatus={hasPermission(session.user, "leads.change_status")}
        canChangePriority={hasPermission(session.user, "leads.change_priority")}
        canAddNotes={hasPermission(session.user, "leads.add_notes")}
        canDelete={isSuperAdmin && hasPermission(session.user, "leads.delete")}
      />
    );
  }

  const [inventory, settings] = await Promise.all([
    getSkyLuxInventoryFull(),
    getOrCreateSkyLuxSettings(),
  ]);
  return (
    <LeadDetailClient
      lead={lead}
      duplicates={duplicates}
      notes={notes}
      logs={logs}
      admins={admins}
      availableUnits={inventory.units.filter(u => u.status === "AVAILABLE").map((u) => ({
        id: u.id,
        unitCode: u.unitCode,
        displayTitle: u.displayTitle,
        areaName: u.areaName || "Madinaty",
        areaSqm: u.areaSqm,
        bedrooms: u.bedrooms || 3,
        priceNum: u.priceNum,
        paymentPlanSummary: u.paymentPlanSummary || "10% down, 8 years",
        status: u.status,
      }))}
      lostReasons={settings.lostReasons}
      whatsappTemplates={settings.whatsappTemplates}
      isSuperAdmin={isSuperAdmin}
      canAssign={canAssign}
      currentAgentName={session.user.name}
    />
  );
}
