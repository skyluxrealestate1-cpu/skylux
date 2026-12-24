import React from "react";
import { redirect } from "next/navigation";
import { listBusinessRequests, getDuplicateLeadsMapForLeads } from "@/db/queries/business-requests";
import { listAdmins } from "@/db/queries/admins";
import { getAdminSession } from "@/lib/auth/permissions";
import type { LeadStatus, LeadPriority, LeadSource } from "@/types";
import LeadsListClient from "@/components/admin/LeadsListClient";
import { parseLeadSort } from "@/lib/lead-sort";

export const dynamic = "force-dynamic";

interface LeadsPageProps {
  searchParams: Promise<{
    search?: string;
    source?: string;
    area?: string;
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
  if(["HR","FINANCE"].includes(session.user.role))redirect("/admin/dashboard");

  const isSuperAdmin = ["ADMIN","SUPER_ADMIN","DEV_ADMIN"].includes(session.user.role);
  const params = await searchParams;
  const page = parseInt(params.page || "1", 10);
  const search = params.search || "";
  const source = (params.source || "") as LeadSource | "";
  const area = params.area || "";
  const status = (params.status || "") as LeadStatus | "";
  const priority = (params.priority || "") as LeadPriority | "";
  const followUp = params.followUp || "";
  const sortRules = parseLeadSort(params.sort);

  const assignedTo = isSuperAdmin ? (params.assignedTo || "") : session.user.id;

  const result = await listBusinessRequests({
    search,
    source: source || undefined,
    area: area || undefined,
    status: status || undefined,
    priority: priority ? (priority as LeadPriority) : undefined,
    assignedTo: assignedTo || undefined,
    followUp: followUp || undefined,
    page,
    pageSize: 25,
    sort: sortRules,
  });

  const duplicateMap = await getDuplicateLeadsMapForLeads(
    result.data.map((l) => ({ id: l.id, phone: l.phone, secondaryPhone: l.secondaryPhone }))
  );

  const admins = await listAdmins();

  return (
    <LeadsListClient
      result={result}
      duplicateMap={duplicateMap}
      admins={admins}
      isSuperAdmin={isSuperAdmin}
      userName={session.user.name}
      search={search}
      source={source}
      area={area}
      status={status}
      priority={priority}
      assignedTo={assignedTo}
      followUp={followUp}
      page={page}
      sortRules={sortRules}
    />
  );
}
