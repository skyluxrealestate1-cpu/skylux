import { StaffLabel, TransferPortfolio } from "@/components/admin/StaffTools";
import { getScopedTeamUserIds } from "@/lib/rbac";
import React from "react";
import { listAdmins } from "@/db/queries/admins";
import { getAdminSession, hasPermission } from "@/lib/auth/permissions";
import AdminRowActions from "@/components/admin/AdminRowActions";
import CreateAdminModal from "@/components/admin/CreateAdminModal";
import { ShieldCheck, User, Mail, Calendar, KeyRound } from "lucide-react";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function AdminsPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const isSuper =
    session.user.role === "ADMIN" || session.user.role === "SUPER_ADMIN" || session.user.role === "DEV_ADMIN";
  const canViewAdmins =
    session.user.role === "MANAGER" ||
    session.user.role === "HR" ||
    isSuper ||
    hasPermission(session.user, "admins.view");

  if (!canViewAdmins) {
    return (
      <div className="p-12 text-center text-xs text-rose-400 font-sans">
        Access Denied: You do not have permission to manage admin users.
      </div>
    );
  }

  const scope = session.user.role === "MANAGER" ? await getScopedTeamUserIds(session.user) : null;
  const admins = (await listAdmins()).filter((a) => !scope || scope.includes(a.id));
  const targets = admins
    .filter((a) => a.isActive && ["SALES", "AGENT", "MANAGER"].includes(a.role))
    .map(({ id, name }) => ({ id, name }));

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif-lux text-3xl sm:text-4xl font-bold text-ink">
            <StaffLabel en="Team & Admin Access" ar="الفريق والصلاحيات" /> ({admins.length})
          </h1>
          <p className="text-xs text-muted font-sans mt-1">
            <StaffLabel
              en="Manage authorized staff accounts, roles, and access credentials"
              ar="إدارة حسابات الموظفين وأدوارهم وصلاحياتهم"
            />
          </p>
        </div>

        {(isSuper || session.user.role === "HR") && (
          <CreateAdminModal
            allowAdmin={isSuper}
            managers={admins
              .filter((a) => a.isActive && ["ADMIN", "MANAGER", "SUPER_ADMIN"].includes(a.role))
              .map(({ id, name }) => ({ id, name }))}
          />
        )}
      </div>

      <div className="rounded-2xl border border-line bg-surface overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-start text-xs">
            <thead className="bg-elevated border-b border-line text-[10px] font-sans uppercase tracking-wider text-soft">
              <tr>
                <th className="py-3.5 px-4">
                  <StaffLabel en="Staff Member" ar="الموظف" />
                </th>
                <th className="py-3.5 px-4">
                  <StaffLabel en="Email Address" ar="البريد الإلكتروني" />
                </th>
                <th className="py-3.5 px-4">
                  <StaffLabel en="Role Tier" ar="الدور" />
                </th>
                <th className="py-3.5 px-4">
                  <StaffLabel en="Status" ar="الحالة" />
                </th>
                <th className="py-3.5 px-4">
                  <StaffLabel en="Account Created" ar="تاريخ الإنشاء" />
                </th>
                <th className="py-3.5 px-4 text-right">
                  <StaffLabel en="Actions" ar="الإجراءات" />
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {admins.map((admin) => (
                <tr key={admin.id} className="hover:bg-elevated transition-colors">
                  <td className="py-4 px-4 font-medium text-ink flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-full bg-[#D4AF37]/10 text-[var(--crm-accent)] border border-[#D4AF37]/20 flex items-center justify-center font-bold font-sans text-xs">
                      {admin.name.charAt(0).toUpperCase()}
                    </div>
                    <span>{admin.name}</span>
                    {admin.id === session.user.id && (
                      <span className="text-[10px] font-sans px-2 py-0.5 rounded bg-chip text-soft">You</span>
                    )}
                  </td>
                  <td className="py-4 px-4 text-muted font-sans">{admin.email}</td>
                  <td className="py-4 px-4">
                    <span className="font-sans text-muted-strong">
                      <StaffLabel role={admin.role} />
                    </span>
                  </td>
                  <td className="py-4 px-4">
                    <span
                      className={`inline-flex items-center gap-1 text-[11px] font-sans font-bold ${
                        admin.isActive ? "text-emerald-400" : "text-rose-400"
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${admin.isActive ? "bg-emerald-400" : "bg-rose-400"}`}
                      />
                      <StaffLabel
                        en={admin.isActive ? "Active" : "Disabled"}
                        ar={admin.isActive ? "نشط" : "موقوف"}
                      />
                    </span>
                  </td>
                  <td className="py-4 px-4 font-sans text-[11px] text-faint">
                    {new Date(admin.createdAt).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </td>
                  <td className="py-4 px-4 text-right">
                    {isSuper && (
                      <AdminRowActions admin={admin} currentUserId={session.user.id} isSuperAdmin={isSuper} />
                    )}
                    {isSuper && <TransferPortfolio id={admin.id} targets={targets} />}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
