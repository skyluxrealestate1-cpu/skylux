import React from "react";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth/permissions";
import { getRecentBackups } from "@/db/queries/backups";
import BackupRestoreTab from "@/components/admin/settings/BackupRestoreTab";

export const dynamic = "force-dynamic";

export default async function AdminBackupsPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const isManager =
    session.user.role === "SUPER_ADMIN" || session.user.role === "DEV_ADMIN";
  if (!isManager) redirect("/admin/dashboard");

  const backups = await getRecentBackups(50);

  return (
    <div className="space-y-5">
      <div>
        <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#A0801F] dark:text-[#D4AF37]">
          DISASTER RECOVERY & SNAPSHOTS
        </div>
        <h1 className="font-serif-lux text-3xl sm:text-4xl font-bold text-ink mt-0.5">
          Cryptographic Database Backups
        </h1>
      </div>
      <BackupRestoreTab initialBackups={backups} isDevAdmin={true} />
    </div>
  );
}
