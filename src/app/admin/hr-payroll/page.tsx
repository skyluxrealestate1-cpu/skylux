import { getScopedEmployeeIds, normalizeSkyLuxRole } from "@/lib/rbac";
import React from "react";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth/permissions";
import { getHrDashboardData } from "@/db/queries/hr";
import HrPayrollClient from "@/components/admin/hr/HrPayrollClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "HR & Payroll | SkyLux CRM",
  robots: "noindex, nofollow",
};

export default async function AdminHrPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string; to?: string; employee?: string }>;
}) {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const role = normalizeSkyLuxRole(session.user.role);
  if (role === "AGENT") redirect("/admin/dashboard");
  const scope = await getScopedEmployeeIds(session.user);
  const { from = "", to = "", employee = "" } = await searchParams;
  const valid = (v: string) =>
    typeof v === "string" &&
    (!v ||
      (/^\d{4}-\d{2}-\d{2}$/.test(v) &&
        Number.isFinite(Date.parse(v)) &&
        new Date(v).toISOString().slice(0, 10) === v));
  if (!valid(from) || !valid(to) || (from && to && from > to))
    return (
      <div role="alert">
        Invalid date range / فترة غير صالحة <a href="/admin/hr-payroll">Reset / إعادة ضبط</a>
      </div>
    );
  const full = await getHrDashboardData(from, to, scope);
  const usedDays: Record<string, number> = {};
  if (["ADMIN", "HR"].includes(role)) {
    const { db } = await import("@/db");
    const { hrLeaveRequests: l } = await import("@/db/schema");
    const { and, eq, like } = await import("drizzle-orm");
    for (const r of await db
      .select()
      .from(l)
      .where(
        and(
          eq(l.status, "APPROVED"),
          eq(l.leaveType, "ANNUAL"),
          like(l.startDate, full.todayDate.slice(0, 4) + "-%"),
        ),
      ))
      usedDays[r.employeeId] = (usedDays[r.employeeId] || 0) + r.daysCount;
  }
  const visible = (id: number) => !scope || scope.includes(id);
  const payroll = role !== "MANAGER";
  const employees = full.employees
    .filter((e) => visible(e.id))
    .map((e) =>
      payroll
        ? e
        : {
            ...e,
            baseSalary: "0",
            housingAllowance: "0",
            transportAllowance: "0",
            bankAccountIban: null,
            commissionRate: "0",
            lateFee: null,
          },
    );
  const payslips = payroll ? full.payslips.filter((r) => visible(r.employeeId)) : [];
  const payrollRuns = scope
    ? full.payrollRuns.flatMap((run) => {
        const slip = payslips.find((p) => p.payrollRunId === run.id);
        return slip
          ? [
              {
                ...run,
                totalBase: slip.baseSalary,
                totalAllowances: slip.allowances,
                totalCommissions: slip.salesCommission,
                totalNetPayout: slip.netSalary,
                totalDeductions: String(
                  Number(slip.baseSalary) +
                    Number(slip.allowances) +
                    Number(slip.salesCommission) -
                    Number(slip.netSalary),
                ),
                employeeCount: 1,
              },
            ]
          : [];
      })
    : full.payrollRuns;
  const attendance =
    role === "FINANCE"
      ? []
      : full.attendance
          .filter((r) => visible(r.employeeId))
          .map((r) => (role === "MANAGER" ? { ...r, latitude: null, longitude: null } : r));
  const leaves = role === "FINANCE" ? [] : full.leaves.filter((r) => visible(r.employeeId));
  const liveTodayRoster = role === "FINANCE" ? [] : full.liveTodayRoster.filter((r) => visible(r.employeeId));
  const summary = scope
    ? {
        totalEmployees: employees.length,
        activeBrokers: employees.filter((e) => e.status === "ACTIVE").length,
        monthlyBaseCommitment: employees.reduce((n, e) => n + Number(e.baseSalary), 0),
        approvedPendingCommissions: 0,
        onSiteOrPresentToday: attendance.filter((r) => r.date === full.todayDate && r.checkIn).length,
        currentlyClockedInCount: liveTodayRoster.filter((r) => r.clockStatus === "CLOCKED_IN").length,
        pendingLeaves: leaves.filter((r) => r.status === "PENDING").length,
        lastPaidPayrollTotal: Number(payrollRuns.find((r) => r.status === "PAID")?.totalNetPayout || 0),
      }
    : full.summary;
  return (
    <HrPayrollClient
      role={role}
      usedDays={usedDays}
      from={from}
      to={to}
      employee={employees.some((e) => String(e.id) === employee) ? employee : ""}
      data={{ ...full, employees, payslips, payrollRuns, attendance, leaves, liveTodayRoster, summary }}
      isManager={role === "ADMIN" || role === "HR"}
    />
  );
}
