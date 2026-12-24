import Link from "next/link";
import React from "react";
import { getAdminSession } from "@/lib/auth/permissions";
import { listNotificationAudit } from "@/db/queries/notifications";
import NotificationAuditClient from "@/components/admin/NotificationAuditClient";
import { ShieldCheck } from "lucide-react";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Notification Audit Stream — SkyLux CRM",
  robots: "noindex, nofollow",
};

export default async function NotificationAuditPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const isSuper = session.user.role === "ADMIN" || session.user.role === "SUPER_ADMIN" || session.user.role === "DEV_ADMIN";

  if (!isSuper) {
    return (
      <div className="p-16 rounded-2xl border border-rose-500/20 bg-rose-500/5 text-center flex flex-col items-center justify-center gap-4 my-8">
        <div className="w-12 h-12 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400">
          <ShieldCheck size={24} />
        </div>
        <div>
          <h2 className="text-sm font-sans font-bold text-ink uppercase tracking-wider">
            Super Admin Access Restricted
          </h2>
          <p className="text-xs text-muted font-sans mt-1 max-w-md">
            The enterprise notification audit trail is strictly restricted to Super Administrators.
          </p>
        </div>
        <Link
          href="/admin/leads"
          className="inline-flex items-center gap-2 bg-chip hover:bg-chip-hover text-ink font-sans text-xs px-4 py-2 rounded-xl border border-line transition-colors mt-2"
        >
          <span>Return to CRM Leads</span>
        </Link>
      </div>
    );
  }

  const logs = await listNotificationAudit({ limit: 250 });

  return <NotificationAuditClient logs={logs} />;
}
