import Link from "next/link";
import React from "react";
import { listAllActivityLogs } from "@/db/queries/activity";
import { listAdmins } from "@/db/queries/admins";
import { getAdminSession, hasPermission } from "@/lib/auth/permissions";
import AuditFilterBar from "@/components/admin/AuditFilterBar";
import AuditsTable from "@/components/admin/AuditsTable";
import { ShieldCheck, History, Sparkles } from "lucide-react";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

interface AuditsPageProps {
  searchParams: Promise<{
    search?: string;
    action?: string;
    adminId?: string;
    page?: string;
  }>;
}

export default async function AuditsPage({ searchParams }: AuditsPageProps) {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const isSuper = session.user.role === "ADMIN" || session.user.role === "SUPER_ADMIN" || session.user.role === "DEV_ADMIN";

  if (!isSuper) {
    return (
      <div className="p-16 rounded-2xl glass-panel border border-rose-500/20 bg-rose-500/5 text-center flex flex-col items-center justify-center gap-4">
        <div className="w-12 h-12 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400">
          <ShieldCheck size={24} />
        </div>
        <div>
          <h2 className="text-sm font-sans font-bold text-ink uppercase tracking-wider">
            Super Admin Access Restricted
          </h2>
          <p className="text-xs text-muted font-sans mt-1 max-w-md">
            The system audit trail and activity log is strictly restricted to Super Administrators.
          </p>
        </div>
        <Link
          href="/admin/leads"
          className="inline-flex items-center gap-2 bg-chip hover:bg-chip-hover text-ink font-sans text-xs px-4 py-2 rounded-xl border border-line transition-colors mt-2"
        >
          <span>Return to Assigned Leads</span>
        </Link>
      </div>
    );
  }

  const params = await searchParams;
  const page = parseInt(params.page || "1", 10);
  const search = params.search || "";
  const action = params.action || "";
  const adminId = params.adminId || "";

  const result = await listAllActivityLogs({
    search,
    action,
    adminId,
    page,
    pageSize: 20,
  });

  const admins = await listAdmins();

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif-lux text-3xl sm:text-4xl font-bold text-ink flex items-center gap-3">
            <History size={24} className="text-[var(--crm-accent)]" />
            Audit Trail & Event Stream ({result.total})
          </h1>
          <p className="text-xs text-muted font-sans mt-1">
            Immutable system logs, administrator actions, pipeline changes & client submissions
          </p>
        </div>
      </div>

      {/* Filter Bar */}
      <AuditFilterBar
        currentSearch={search}
        currentAction={action}
        currentAdminId={adminId}
        admins={admins}
      />

      {/* Interactive Table with JSON Inspector Modal */}
      <AuditsTable
        logs={result.data}
        total={result.total}
        page={result.page}
        totalPages={result.totalPages}
        currentSearch={search}
        currentAction={action}
        currentAdminId={adminId}
      />
    </div>
  );
}
