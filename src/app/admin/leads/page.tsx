import {getScopedTeamUserIds,normalizeSkyLuxRole} from "@/lib/rbac";
import React from "react";
import { listBusinessRequests, getDuplicateLeadsMapForLeads } from "@/db/queries/business-requests";
import { listAdmins } from "@/db/queries/admins";
import { getAdminSession } from "@/lib/auth/permissions";
import type { LeadStatus, LeadPriority, LeadSource } from "@/types";
import { redirect } from "next/navigation";
import LeadsListClient from "@/components/admin/SalesLeadsListClient";
import { parseLeadSort } from "@/lib/lead-sort";

export const dynamic = "force-dynamic";

interface LeadsPageProps {
  searchParams: Promise<{
    search?: string;
    source?: string;
    status?: string;
    priority?: string;
    assignedTo?: string;
    followUp?: string;
    page?: string;
    sort?: string;
  }>;
}

export default async function AdminLeadsPage({ searchParams }: LeadsPageProps) {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");
  const role=normalizeSkyLuxRole(session.user.role);
  const scope=await getScopedTeamUserIds(session.user);
  if(role==="HR"||role==="FINANCE")redirect("/admin/dashboard");

  const isSuperAdmin = role==="ADMIN"||role==="MANAGER";
  const params = await searchParams;
  const page = parseInt(params.page || "1", 10);
  const search = params.search || "";
  const source = (params.source || "") as LeadSource | "";
  const status = (params.status || "") as LeadStatus | "";
  const priority = (params.priority || "") as LeadPriority | "";
  const followUp = params.followUp || "";
  const sortRules = parseLeadSort(params.sort);

  // Non-super admins only see what is assigned to them
  const assignedTo = isSuperAdmin ? (params.assignedTo || "") : session.user.id;

  const result = await listBusinessRequests({
    scope, search,
    source: source ? (source as LeadSource) : undefined,
    status: status ? (status as LeadStatus) : undefined,
    priority: priority ? (priority as LeadPriority) : undefined,
    assignedTo: assignedTo || undefined,
    followUp: followUp || undefined,
    page,
    pageSize: 15,
    sort: sortRules,
  });

  const duplicateMap = await getDuplicateLeadsMapForLeads(
    result.data.map((l) => ({ id: l.id, phone: l.phone, secondaryPhone: l.secondaryPhone })), scope
  );

  const admins = (await listAdmins()).filter(a=>!scope||scope.includes(a.id)).map(({id,name})=>({id,name}));

  return (
    <LeadsListClient
      result={result}
      duplicateMap={duplicateMap}
      admins={admins}
      isSuperAdmin={isSuperAdmin}
      userName={session.user.name}
      search={search}
      source={source}
      status={status}
      priority={priority}
      assignedTo={assignedTo}
      followUp={followUp}
      page={page}
      sortRules={sortRules}
    />
  );
}
