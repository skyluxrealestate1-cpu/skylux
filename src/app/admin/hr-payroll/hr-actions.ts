"use server";

import { revalidatePath } from "next/cache";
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
import { and, desc, eq, or } from "drizzle-orm";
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
      jobTitle: session.user.role === "SUPER_ADMIN" || session.user.role === "DEV_ADMIN" ? "Managing Director" : "Property Consultant",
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

async function requireHrSession() {
  const session = await getAdminSession();
  if (!session) throw new Error("Unauthorized");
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

export async function updateEmployeeStatusAction(employeeId: number, status: "ACTIVE" | "ON_LEAVE" | "TERMINATED") {
  try {
    await requireHrSession();
    await db
      .update(hrEmployees)
      .set({ status, updatedAt: new Date() })
      .where(eq(hrEmployees.id, employeeId));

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
      checkIn: input.checkIn || "09:30",
      checkOut: input.checkOut || "17:30",
      workLocation: input.workLocation || "HQ_OFFICE",
      siteName: input.siteName?.trim() || null,
      status: input.status || "PRESENT",
      hoursWorked: Number(input.hoursWorked || 8).toFixed(2),
      notes: input.notes?.trim() || null,
    });

    revalidatePath("/admin/hr-payroll");
    return { success: true };
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : "Failed to log attendance" };
  }
}

export async function workerCheckInAction(input: {
  workLocation: "HQ_OFFICE" | "PROJECT_SITE" | "CLIENT_VIEWING" | "REMOTE";
  siteName?: string;
  notes?: string;
}) {
  try {
    const session = await requireHrSession();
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

export async function workerCheckOutAction(input?: {
  attendanceId?: number;
  notes?: string;
}) {
  try {
    const session = await requireHrSession();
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

export async function markEmployeeAbsentAction(input: {
  employeeId: number;
  date?: string;
  notes?: string;
}) {
  try {
    const session = await requireHrSession();
    const isManager =
      session.user.role === "SUPER_ADMIN" ||
      session.user.role === "DEV_ADMIN" ||
      session.user.permissions.includes("hr.manage");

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
    await requireHrSession();
    await db.insert(hrLeaveRequests).values({
      employeeId: input.employeeId,
      leaveType: input.leaveType || "ANNUAL",
      startDate: input.startDate,
      endDate: input.endDate,
      daysCount: Math.max(1, Number(input.daysCount || 1)),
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
    const session = await requireHrSession();
    await db
      .update(hrLeaveRequests)
      .set({ status, reviewedBy: session.user.name })
      .where(eq(hrLeaveRequests.id, leaveId));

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

    const activeEmployees = await db
      .select()
      .from(hrEmployees)
      .where(eq(hrEmployees.status, "ACTIVE"));

    if (activeEmployees.length === 0) {
      return { success: false, error: "No active employees found." };
    }

    const approvedCommissions = input.includeApprovedCommissions
      ? await db
          .select()
          .from(financeCommissions)
          .where(eq(financeCommissions.status, "APPROVED"))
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

    const slipPayloads = activeEmployees.map((emp) => {
      const base = parseFloat(emp.baseSalary || "0");
      const allowances =
        parseFloat(emp.housingAllowance || "0") + parseFloat(emp.transportAllowance || "0");
      const commission = commissionByEmp.get(emp.id) || 0;
      const gross = base + allowances + commission;
      // Simplified Egyptian payroll statutory demo estimates: 10% income tax on base + 11% capped social insurance
      const tax = Math.round(base * 0.08);
      const insurance = Math.min(Math.round(base * 0.07), 1650);
      const deductions = tax + insurance;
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
        absenceDeduction: "0.00",
        netSalary: net.toFixed(2),
        paymentStatus: "PENDING",
        notes:
          commission > 0
            ? "Includes approved real estate deal commissions"
            : "Standard monthly salary & allowances",
      };
    });

    const [run] = await db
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

    await db.insert(hrPayslips).values(
      slipPayloads.map((s) => ({
        ...s,
        payrollRunId: run.id,
      }))
    );

    await db.insert(activityLogs).values({
      adminId: session.user.id,
      action: "hr.payroll_generated",
      metadata: {
        periodMonth: input.periodMonth,
        employeeCount: activeEmployees.length,
        totalNetPayout,
        totalCommissions,
      },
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

export async function markPayrollRunPaidAction(payrollRunId: number) {
  try {
    const session = await requireHrSession();
    const [run] = await db
      .select()
      .from(hrPayrollRuns)
      .where(eq(hrPayrollRuns.id, payrollRunId))
      .limit(1);

    if (!run) return { success: false, error: "Payroll run not found" };
    if (run.status === "PAID") return { success: true };

    await db
      .update(hrPayrollRuns)
      .set({ status: "PAID", paidAt: new Date() })
      .where(eq(hrPayrollRuns.id, payrollRunId));

    await db
      .update(hrPayslips)
      .set({ paymentStatus: "PAID" })
      .where(eq(hrPayslips.payrollRunId, payrollRunId));

    // Mark approved commissions as PAID_IN_PAYROLL if commissions were included
    if (parseFloat(run.totalCommissions || "0") > 0) {
      await db
        .update(financeCommissions)
        .set({ status: "PAID_IN_PAYROLL", payrollRunId })
        .where(eq(financeCommissions.status, "APPROVED"));
    }

    // Automatically post Payroll Outflow into Finance General Ledger
    const refNo = `TXN-PAY-${run.periodMonth.replace("-", "")}-${Date.now().toString().slice(-3)}`;
    await db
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

    await db.insert(activityLogs).values({
      adminId: session.user.id,
      action: "hr.payroll_paid",
      metadata: {
        payrollRunId,
        periodLabel: run.periodLabel,
        totalNetPayout: run.totalNetPayout,
        ledgerReference: refNo,
      },
    });

    revalidatePath("/admin/hr-payroll");
    revalidatePath("/admin/finance-installments");
    return { success: true };
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : "Failed to disburse payroll" };
  }
}
