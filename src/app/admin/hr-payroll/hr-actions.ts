"use server";

import { revalidatePath } from "next/cache";
import { getScopedEmployeeIds } from "@/lib/rbac";
import { db } from "@/db";
import {
  hrEmployees,
  hrAttendance,
  hrLeaveRequests,
  hrPayrollRuns,
  hrPayslips,
  financeCommissions,
  financeTransactions,
  activityLogs,
} from "@/db/schema";
import { and, desc, eq, or, inArray, isNull } from "drizzle-orm";
import { getAdminSession } from "@/lib/auth/permissions";

function getCairoDateAndTime(): { date: string; time: string } {
  const now = new Date();
  const date = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Cairo" }).format(now);
  const time = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Cairo",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(now);
  return { date, time };
}

function computeHoursBetween(checkIn: string | null, checkOut: string): number {
  if (!checkIn) return 0.1;
  const [inH, inM] = checkIn.split(":").map((n) => parseInt(n, 10));
  const [outH, outM] = checkOut.split(":").map((n) => parseInt(n, 10));
  if ([inH, inM, outH, outM].some((v) => Number.isNaN(v))) return 0.1;
  let diffMins = outH * 60 + outM - (inH * 60 + inM);
  if (diffMins < 0) diffMins += 24 * 60;
  return Math.max(0.1, Math.round((diffMins / 60) * 100) / 100);
}

async function resolveEmployeeForSession(session: NonNullable<Awaited<ReturnType<typeof getAdminSession>>>) {
  const normalizedEmail = session.user.email.trim().toLowerCase();
  const [existing] = await db
    .select()
    .from(hrEmployees)
    .where(or(eq(hrEmployees.userId, session.user.id), eq(hrEmployees.email, normalizedEmail)))
    .limit(1);

  if (existing) {
    if (!existing.userId) {
      await db
        .update(hrEmployees)
        .set({ userId: session.user.id, updatedAt: new Date() })
        .where(eq(hrEmployees.id, existing.id));
    }
    return existing;
  }

  const allEmps = await db.select().from(hrEmployees);
  const code = `EMP-${101 + allEmps.length}`;
  const { date } = getCairoDateAndTime();
  const [created] = await db
    .insert(hrEmployees)
    .values({
      employeeCode: code,
      userId: session.user.id,
      fullName: session.user.name || "Brokerage Staff",
      email: normalizedEmail,
      phone: "+201000000000",
      department: "SALES_BROKERAGE",
      jobTitle:
        session.user.role === "SUPER_ADMIN" || session.user.role === "DEV_ADMIN"
          ? "Managing Director"
          : "Property Consultant",
      employmentType: "FULL_TIME",
      baseSalary: "15000.00",
      housingAllowance: "2000.00",
      transportAllowance: "1500.00",
      commissionRate: "1.75",
      hireDate: date,
      status: "ACTIVE",
    })
    .returning();

  return created;
}

async function requireHrSession(extra: string[] = ["HR"]) {
  const session = await getAdminSession();
  if (
    !session ||
    session.isDeactivated ||
    !["ADMIN", "DEV_ADMIN", "SUPER_ADMIN", ...extra].includes(session.user.role)
  )
    throw new Error("Unauthorized");
  return session;
}

export async function createEmployeeAction(input: {
  fullName: string;
  email: string;
  phone: string;
  department: string;
  jobTitle: string;
  employmentType: string;
  baseSalary: number;
  housingAllowance: number;
  transportAllowance: number;
  commissionRate: number;
  brokerLicenseNo?: string;
  bankAccountIban?: string;
  hireDate: string;
}) {
  try {
    const session = await requireHrSession();
    const existing = await db.select().from(hrEmployees);
    const code = `EMP-${(101 + existing.length).toString()}`;

    const [created] = await db
      .insert(hrEmployees)
      .values({
        employeeCode: code,
        fullName: input.fullName.trim(),
        email: input.email.trim().toLowerCase(),
        phone: input.phone.trim(),
        department: input.department || "SALES_BROKERAGE",
        jobTitle: input.jobTitle.trim(),
        employmentType: input.employmentType || "FULL_TIME",
        baseSalary: Number(input.baseSalary || 0).toFixed(2),
        housingAllowance: Number(input.housingAllowance || 0).toFixed(2),
        transportAllowance: Number(input.transportAllowance || 0).toFixed(2),
        commissionRate: Number(input.commissionRate || 0).toFixed(2),
        brokerLicenseNo: input.brokerLicenseNo?.trim() || null,
        bankAccountIban: input.bankAccountIban?.trim() || null,
        hireDate: input.hireDate || new Date().toISOString().split("T")[0],
        status: "ACTIVE",
      })
      .returning();

    await db.insert(activityLogs).values({
      adminId: session.user.id,
      action: "hr.employee_created",
      metadata: { employeeCode: code, fullName: created.fullName, department: created.department },
    });

    revalidatePath("/admin/hr-payroll");
    return { success: true, data: created };
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : "Failed to create employee" };
  }
}

export async function updateEmployeeStatusAction(
  employeeId: number,
  status: "ACTIVE" | "ON_LEAVE" | "TERMINATED",
) {
  try {
    await requireHrSession();
    await db.update(hrEmployees).set({ status, updatedAt: new Date() }).where(eq(hrEmployees.id, employeeId));

    revalidatePath("/admin/hr-payroll");
    return { success: true };
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : "Failed to update employee status" };
  }
}

export async function logAttendanceAction(input: {
  employeeId: number;
  date: string;
  checkIn: string;
  checkOut: string;
  workLocation: string;
  siteName?: string;
  status: string;
  hoursWorked: number;
  notes?: string;
}) {
  try {
    await requireHrSession();
    await db.insert(hrAttendance).values({
      employeeId: input.employeeId,
      date: input.date,
      checkIn: input.checkIn || null,
      checkOut: input.checkOut || null,
      workLocation: input.workLocation || "HQ_OFFICE",
      siteName: input.siteName?.trim() || null,
      status: input.status || "PRESENT",
      hoursWorked: (input.checkIn && input.checkOut
        ? computeHoursBetween(input.checkIn, input.checkOut)
        : 0
      ).toFixed(2),
      notes: input.notes?.trim() || null,
    });

    revalidatePath("/admin/hr-payroll");
    return { success: true };
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : "Failed to log attendance" };
  }
}

export async function workerCheckInAction(input: {
  latitude?: number;
  longitude?: number;
  workLocation: "HQ_OFFICE" | "PROJECT_SITE" | "CLIENT_VIEWING" | "REMOTE";
  siteName?: string;
  notes?: string;
}) {
  try {
    const session = await requireHrSession(["SALES", "MANAGER", "HR"]);
    if (input.latitude !== undefined || input.longitude !== undefined) {
      if (
        !Number.isFinite(input.latitude) ||
        !Number.isFinite(input.longitude) ||
        Math.abs(input.latitude!) > 90 ||
        Math.abs(input.longitude!) > 180
      )
        throw new Error("Invalid location");
    }
    const emp = await resolveEmployeeForSession(session);
    const { date, time } = getCairoDateAndTime();

    const todayRows = await db
      .select()
      .from(hrAttendance)
      .where(and(eq(hrAttendance.employeeId, emp.id), eq(hrAttendance.date, date)))
      .orderBy(desc(hrAttendance.id));

    const openShift = todayRows.find((r) => !r.checkOut && r.status !== "ABSENT");
    if (openShift) {
      return { success: false, error: `You are already checked in since ${openShift.checkIn}.` };
    }

    const workLocation = input.workLocation || "HQ_OFFICE";
    let status = "PRESENT";
    if (workLocation === "PROJECT_SITE" || workLocation === "CLIENT_VIEWING") {
      status = "SITE_VISIT";
    } else if (time > "09:30") {
      status = "LATE";
    }

    const [inserted] = await db
      .insert(hrAttendance)
      .values({
        employeeId: emp.id,
        date,
        checkIn: time,
        latitude: input.latitude,
        longitude: input.longitude,
        checkOut: null,
        workLocation,
        siteName: input.siteName?.trim() || null,
        status,
        hoursWorked: "0.00",
        notes: input.notes?.trim() || null,
      })
      .returning();

    await db.insert(activityLogs).values({
      adminId: session.user.id,
      action: "hr.worker_checked_in",
      metadata: {
        employeeId: emp.id,
        employeeName: emp.fullName,
        date,
        time,
        workLocation,
        siteName: input.siteName?.trim() || null,
        status,
      },
    });

    revalidatePath("/admin/dashboard");
    revalidatePath("/admin/hr-payroll");
    return { success: true, data: inserted };
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : "Failed to check in" };
  }
}

export async function workerCheckOutAction(input?: { attendanceId?: number; notes?: string }) {
  try {
    const session = await requireHrSession(["SALES", "MANAGER", "HR"]);
    const emp = await resolveEmployeeForSession(session);
    const { date, time } = getCairoDateAndTime();

    let shift: typeof hrAttendance.$inferSelect | undefined;
    if (input?.attendanceId) {
      const [found] = await db
        .select()
        .from(hrAttendance)
        .where(and(eq(hrAttendance.id, input.attendanceId), eq(hrAttendance.employeeId, emp.id)))
        .limit(1);
      shift = found;
    } else {
      const rows = await db
        .select()
        .from(hrAttendance)
        .where(and(eq(hrAttendance.employeeId, emp.id), eq(hrAttendance.date, date)))
        .orderBy(desc(hrAttendance.id));
      shift = rows.find((r) => !r.checkOut && r.status !== "ABSENT");
    }

    if (!shift) {
      return { success: false, error: "No active check-in found to check out." };
    }

    const hoursWorked = computeHoursBetween(shift.checkIn, time);
    const mergedNotes = input?.notes?.trim()
      ? shift.notes
        ? `${shift.notes} • Checkout: ${input.notes.trim()}`
        : input.notes.trim()
      : shift.notes;

    await db
      .update(hrAttendance)
      .set({
        checkOut: time,
        hoursWorked: hoursWorked.toFixed(2),
        notes: mergedNotes,
      })
      .where(eq(hrAttendance.id, shift.id));

    await db.insert(activityLogs).values({
      adminId: session.user.id,
      action: "hr.worker_checked_out",
      metadata: {
        employeeId: emp.id,
        employeeName: emp.fullName,
        checkIn: shift.checkIn,
        checkOut: time,
        hoursWorked,
      },
    });

    revalidatePath("/admin/dashboard");
    revalidatePath("/admin/hr-payroll");
    return { success: true, hoursWorked };
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : "Failed to check out" };
  }
}

export async function markEmployeeAbsentAction(input: { employeeId: number; date?: string; notes?: string }) {
  try {
    const session = await requireHrSession();
    const isManager =
      session.user.role === "SUPER_ADMIN" ||
      session.user.role === "DEV_ADMIN" ||
      ["ADMIN", "HR"].includes(session.user.role);

    if (!isManager) {
      return { success: false, error: "Only HR managers can mark an employee absent." };
    }

    const { date: today } = getCairoDateAndTime();
    const targetDate = input.date || today;

    await db.insert(hrAttendance).values({
      employeeId: input.employeeId,
      date: targetDate,
      checkIn: null,
      checkOut: null,
      workLocation: "HQ_OFFICE",
      siteName: null,
      status: "ABSENT",
      hoursWorked: "0.00",
      notes: input.notes?.trim() || `Marked absent by ${session.user.name}`,
    });

    revalidatePath("/admin/hr-payroll");
    return { success: true };
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : "Failed to mark employee absent" };
  }
}

export async function createLeaveRequestAction(input: {
  employeeId: number;
  leaveType: string;
  startDate: string;
  endDate: string;
  daysCount: number;
  reason: string;
}) {
  try {
    const { user } = await requireHrSession(["HR", "SALES", "MANAGER"]);
    const scope = await getScopedEmployeeIds(user);
    if (scope && !scope.includes(input.employeeId)) throw Error("Unauthorized");
    const { startDate, endDate, employeeId } = input;
    const valid = (date: string) =>
      /^\d{4}-\d{2}-\d{2}$/.test(date) &&
      Number.isFinite(Date.parse(date)) &&
      new Date(date).toISOString().slice(0, 10) === date;
    if (!valid(startDate) || !valid(endDate) || startDate > endDate || !input.reason.trim())
      throw Error("Invalid leave dates or reason");
    if (startDate.slice(0, 4) !== endDate.slice(0, 4))
      throw Error("Submit separate requests for each calendar year");
    const daysCount = 1 + (Date.parse(endDate) - Date.parse(startDate)) / 86400000;
    await db
      .insert(hrLeaveRequests)
      .values({
        employeeId,
        leaveType: "ANNUAL",
        startDate,
        endDate,
        daysCount,
        reason: input.reason.trim(),
        status: "PENDING",
      });

    revalidatePath("/admin/hr-payroll");
    return { success: true };
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : "Failed to submit leave request" };
  }
}

export async function reviewLeaveRequestAction(leaveId: number, status: "APPROVED" | "REJECTED") {
  try {
    const { user } = await requireHrSession(["HR", "MANAGER"]);
    const scope = await getScopedEmployeeIds(user);
    if (!["APPROVED", "REJECTED"].includes(status)) throw Error("Invalid decision");
    await db.transaction(async (tx) => {
      const [request] = await tx
        .select()
        .from(hrLeaveRequests)
        .where(eq(hrLeaveRequests.id, leaveId))
        .for("update");
      if (!request || request.status !== "PENDING" || (scope && !scope.includes(request.employeeId)))
        throw Error("Request unavailable");
      const [employee] = await tx
        .select()
        .from(hrEmployees)
        .where(eq(hrEmployees.id, request.employeeId))
        .for("update");
      if (!employee || employee.userId === user.id || employee.email?.toLowerCase() === user.email.toLowerCase())
        throw Error("Another reviewer is required");
      if (status === "APPROVED") {
        const approved = await tx
          .select()
          .from(hrLeaveRequests)
          .where(and(eq(hrLeaveRequests.employeeId, employee.id), eq(hrLeaveRequests.status, "APPROVED")));
        if (approved.some((r) => r.startDate <= request.endDate && r.endDate >= request.startDate))
          throw Error("Overlapping approved leave");
        const used = approved
          .filter((r) => r.leaveType === "ANNUAL" && r.startDate.slice(0, 4) === request.startDate.slice(0, 4))
          .reduce((sum, r) => sum + r.daysCount, 0);
        if (
          request.leaveType === "ANNUAL" &&
          employee.annualLeaveDays != null &&
          used + request.daysCount > employee.annualLeaveDays
        )
          throw Error("Insufficient leave balance");
      }
      await tx
        .update(hrLeaveRequests)
        .set({ status, reviewedBy: user.name })
        .where(eq(hrLeaveRequests.id, leaveId));
    });

    revalidatePath("/admin/hr-payroll");
    return { success: true };
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : "Failed to review leave request" };
  }
}

export async function generatePayrollRunAction(input: {
  periodMonth: string; // YYYY-MM
  periodLabel: string; // e.g. "December 2026"
  includeApprovedCommissions: boolean;
}) {
  try {
    const session = await requireHrSession();

    const activeEmployees = await db.select().from(hrEmployees).where(eq(hrEmployees.status, "ACTIVE"));

    if (activeEmployees.length === 0) {
      return { success: false, error: "No active employees found." };
    }

    const run = await db.transaction(async (tx) => {
      const approvedCommissions = input.includeApprovedCommissions
        ? await tx
            .select()
            .from(financeCommissions)
            .where(
              and(
                eq(financeCommissions.status, "APPROVED"),
                isNull(financeCommissions.payrollRunId),
                inArray(
                  financeCommissions.employeeId,
                  activeEmployees.map((e) => e.id),
                ),
              ),
            )
            .for("update")
        : [];

      // Aggregate approved commissions by employeeId
      const commissionByEmp = new Map<number, number>();
      for (const c of approvedCommissions) {
        const prev = commissionByEmp.get(c.employeeId) || 0;
        commissionByEmp.set(c.employeeId, prev + parseFloat(c.commissionAmount || "0"));
      }

      let totalBase = 0;
      let totalAllowances = 0;
      let totalCommissions = 0;
      let totalDeductions = 0;
      let totalNetPayout = 0;

      const lateDays = await tx
        .select({ employee: hrAttendance.employeeId, date: hrAttendance.date })
        .from(hrAttendance)
        .where(eq(hrAttendance.status, "LATE"));
      const slipPayloads = activeEmployees.map((emp) => {
        const base = parseFloat(emp.baseSalary || "0");
        const allowances = parseFloat(emp.housingAllowance || "0") + parseFloat(emp.transportAllowance || "0");
        const commission = commissionByEmp.get(emp.id) || 0;
        const gross = base + allowances + commission;
        // Simplified Egyptian payroll statutory demo estimates: 10% income tax on base + 11% capped social insurance
        const tax = Math.round(base * 0.08);
        const insurance = Math.min(Math.round(base * 0.07), 1650);
        const lateCount = new Set(
          lateDays
            .filter((row) => row.employee === emp.id && row.date.slice(0, 7) === input.periodMonth)
            .map((r) => r.date),
        ).size;
        const lateDeduction = lateCount * Number(emp.lateFee || 0);
        const deductions = tax + insurance + lateDeduction;
        const net = Math.max(0, gross - deductions);

        totalBase += base;
        totalAllowances += allowances;
        totalCommissions += commission;
        totalDeductions += deductions;
        totalNetPayout += net;

        return {
          employeeId: emp.id,
          periodMonth: input.periodMonth,
          baseSalary: base.toFixed(2),
          allowances: allowances.toFixed(2),
          salesCommission: commission.toFixed(2),
          bonuses: "0.00",
          taxDeduction: tax.toFixed(2),
          insuranceDeduction: insurance.toFixed(2),
          advancesDeduction: "0.00",
          absenceDeduction: lateDeduction.toFixed(2),
          netSalary: net.toFixed(2),
          paymentStatus: "PENDING",
          notes: lateDeduction
            ? "Late attendance: " + lateCount + " days"
            : commission > 0
              ? "Includes approved real estate deal commissions"
              : "Standard monthly salary & allowances",
        };
      });

      const [run] = await tx
        .insert(hrPayrollRuns)
        .values({
          periodMonth: input.periodMonth,
          periodLabel: input.periodLabel,
          status: "DRAFT",
          totalBase: totalBase.toFixed(2),
          totalAllowances: totalAllowances.toFixed(2),
          totalCommissions: totalCommissions.toFixed(2),
          totalDeductions: totalDeductions.toFixed(2),
          totalNetPayout: totalNetPayout.toFixed(2),
          employeeCount: activeEmployees.length,
          processedBy: session.user.name,
        })
        .returning();

      await tx.insert(hrPayslips).values(
        slipPayloads.map((s) => ({
          ...s,
          payrollRunId: run.id,
        })),
      );

      await tx.insert(activityLogs).values({
        adminId: session.user.id,
        action: "hr.payroll_generated",
        metadata: {
          periodMonth: input.periodMonth,
          employeeCount: activeEmployees.length,
          totalNetPayout,
          totalCommissions,
        },
      });

      if (approvedCommissions.length)
        await tx
          .update(financeCommissions)
          .set({ payrollRunId: run.id })
          .where(
            inArray(
              financeCommissions.id,
              approvedCommissions.map((c) => c.id),
            ),
          );
      return run;
    });
    revalidatePath("/admin/hr-payroll");
    return { success: true, data: run };
  } catch (err: unknown) {
    return {
      success: false,
      error:
        err instanceof Error && err.message.includes("unique")
          ? "A payroll run for this month already exists."
          : err instanceof Error
            ? err.message
            : "Failed to generate payroll run",
    };
  }
}

export async function approvePayrollAction(id: number) {
  try {
    const { user } = await requireHrSession([]);
    const [own] = await db
      .select({ id: hrPayslips.id })
      .from(hrPayslips)
      .innerJoin(hrEmployees, eq(hrPayslips.employeeId, hrEmployees.id))
      .where(
        and(
          eq(hrPayslips.payrollRunId, id),
          or(eq(hrEmployees.userId, user.id), eq(hrEmployees.email, user.email)),
        ),
      );
    if (own) throw new Error("An administrator outside this payroll must approve it.");
    const [run] = await db
      .update(hrPayrollRuns)
      .set({ status: "APPROVED", approvedBy: user.id, approvedAt: new Date() })
      .where(and(eq(hrPayrollRuns.id, id), eq(hrPayrollRuns.status, "DRAFT")))
      .returning();
    if (!run) throw new Error("Draft not found");
    await db.insert(activityLogs).values({ adminId: user.id, action: "hr.payroll_approved", metadata: { id } });
    revalidatePath("/admin/hr-payroll");
    return { success: true };
  } catch (e) {
    return { success: false, error: e instanceof Error ? e.message : "Denied" };
  }
}

export async function markPayrollRunPaidAction(payrollRunId: number) {
  try {
    const session = await requireHrSession(["FINANCE"]);
    const [run] = await db.select().from(hrPayrollRuns).where(eq(hrPayrollRuns.id, payrollRunId)).limit(1);

    if (!run) return { success: false, error: "Payroll run not found" };
    if (run.status === "PAID") return { success: true };

    if (run.status !== "APPROVED") throw new Error("Admin approval required");
    await db.transaction(async (tx) => {
      const [paid] = await tx
        .update(hrPayrollRuns)
        .set({ status: "PAID", paidAt: new Date(), paidBy: session.user.id })
        .where(and(eq(hrPayrollRuns.id, payrollRunId), eq(hrPayrollRuns.status, "APPROVED")))
        .returning();
      if (!paid) throw new Error("Already processed");

      await tx.update(hrPayslips).set({ paymentStatus: "PAID" }).where(eq(hrPayslips.payrollRunId, payrollRunId));

      // Mark approved commissions as PAID_IN_PAYROLL if commissions were included
      if (parseFloat(run.totalCommissions || "0") > 0) {
        await tx
          .update(financeCommissions)
          .set({ status: "PAID_IN_PAYROLL", payrollRunId })
          .where(
            and(eq(financeCommissions.status, "APPROVED"), eq(financeCommissions.payrollRunId, payrollRunId)),
          );
      }

      // Automatically post Payroll Outflow into Finance General Ledger
      const refNo = `TXN-PAY-${run.periodMonth.replace("-", "")}-${Date.now().toString().slice(-3)}`;
      await tx
        .insert(financeTransactions)
        .values({
          referenceNo: refNo,
          type: "EXPENSE",
          category: "PAYROLL",
          projectTag: "HQ & Brokerage Operations",
          unitTag: `${run.employeeCount} Staff`,
          description: `Monthly Payroll & Broker Commissions Disbursement — ${run.periodLabel}`,
          amount: run.totalNetPayout,
          paymentMethod: "BANK_TRANSFER",
          status: "CLEARED",
          transactionDate: new Date().toISOString().split("T")[0],
          createdBy: session.user.name,
        })
        .onConflictDoNothing();

      await tx.insert(activityLogs).values({
        adminId: session.user.id,
        action: "hr.payroll_paid",
        metadata: {
          payrollRunId,
          periodLabel: run.periodLabel,
          totalNetPayout: run.totalNetPayout,
          ledgerReference: refNo,
        },
      });
    });
    revalidatePath("/admin/hr-payroll");
    revalidatePath("/admin/finance-installments");
    return { success: true };
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : "Failed to disburse payroll" };
  }
}
export async function updateStaffPolicy(
  id: number,
  target: number | null,
  leave: number | null,
  late: number | null,
) {
  const { user } = await requireHrSession();
  if (
    [target, leave, late].some((v) => v !== null && (!Number.isFinite(v) || v < 0)) ||
    (leave !== null && (!Number.isInteger(leave) || leave > 366))
  )
    throw Error("Invalid allowance");
  await db.transaction(async (tx) => {
    await tx
      .update(hrEmployees)
      .set({
        monthlyTarget: target?.toFixed(2) ?? null,
        annualLeaveDays: leave,
        lateFee: late?.toFixed(2) ?? null,
      })
      .where(eq(hrEmployees.id, id));
    await tx
      .insert(activityLogs)
      .values({ adminId: user.id, action: "hr.policy_changed", metadata: { id, target, leave, late } });
  });
  revalidatePath("/admin/hr-payroll");
}
