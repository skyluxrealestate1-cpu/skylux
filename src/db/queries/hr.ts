import { db } from "@/db";
import {
  hrEmployees,
  hrAttendance,
  hrLeaveRequests,
  hrPayrollRuns,
  hrPayslips,
  financeCommissions, financeContracts,
} from "@/db/schema";
import { and, desc, eq, or, gte, lte, inArray } from "drizzle-orm";

export function getCairoTodayString(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Cairo" }).format(new Date());
}

export type HrEmployee = typeof hrEmployees.$inferSelect;
export type HrAttendanceRecord = typeof hrAttendance.$inferSelect & {
  employeeName: string;
  employeeCode: string;
  department: string;
};
export type HrLeaveRecord = typeof hrLeaveRequests.$inferSelect & {
  employeeName: string;
  employeeCode: string;
  department: string;
};
export type HrPayrollRun = typeof hrPayrollRuns.$inferSelect;
export type HrPayslipRecord = typeof hrPayslips.$inferSelect & {
  employeeName: string;
  employeeCode: string;
  jobTitle: string;
  department: string;
  brokerLicenseNo: string | null;
  bankAccountIban: string | null;
};

export interface MyTodayAttendanceStatus {
  employeeId: number | null;
  employeeCode: string | null;
  todayDate: string;
  activeShift: typeof hrAttendance.$inferSelect | null;
  latestShiftToday: typeof hrAttendance.$inferSelect | null;
  totalHoursToday: number;
}

export interface LiveTodayRosterItem {
  employeeId: number;
  employeeCode: string;
  fullName: string;
  jobTitle: string;
  department: string;
  clockStatus: "CLOCKED_IN" | "CHECKED_OUT" | "ABSENT" | "NOT_IN";
  todayRecord: HrAttendanceRecord | null;
}

export interface HrDashboardData {
  summary: {
    totalEmployees: number;
    activeBrokers: number;
    monthlyBaseCommitment: number;
    approvedPendingCommissions: number;
    onSiteOrPresentToday: number;
    currentlyClockedInCount: number;
    pendingLeaves: number;
    lastPaidPayrollTotal: number;
  };
  todayDate: string;
  liveTodayRoster: LiveTodayRosterItem[];
  employees: HrEmployee[];
  attendance: HrAttendanceRecord[];
  leaves: HrLeaveRecord[];
  payrollRuns: HrPayrollRun[];
  payslips: HrPayslipRecord[];
}

export async function getMyTodayAttendanceStatus(
  userId: string,
  userEmail: string,
): Promise<MyTodayAttendanceStatus> {
  const todayDate = getCairoTodayString();
  try {
    const normalizedEmail = userEmail.trim().toLowerCase();
    const [emp] = await db
      .select()
      .from(hrEmployees)
      .where(or(eq(hrEmployees.userId, userId), eq(hrEmployees.email, normalizedEmail)))
      .limit(1);

    if (!emp) {
      return {
        employeeId: null,
        employeeCode: null,
        todayDate,
        activeShift: null,
        latestShiftToday: null,
        totalHoursToday: 0,
      };
    }

    const rows = await db
      .select()
      .from(hrAttendance)
      .where(and(eq(hrAttendance.employeeId, emp.id), eq(hrAttendance.date, todayDate)))
      .orderBy(desc(hrAttendance.id));

    const activeShift = rows.find((r) => !r.checkOut && r.status !== "ABSENT") || null;
    const latestShiftToday = rows[0] || null;
    const totalHoursToday = rows.reduce((sum, r) => sum + parseFloat(r.hoursWorked || "0"), 0);

    return {
      employeeId: emp.id,
      employeeCode: emp.employeeCode,
      todayDate,
      activeShift,
      latestShiftToday,
      totalHoursToday: Math.round(totalHoursToday * 100) / 100,
    };
  } catch {
    return {
      employeeId: null,
      employeeCode: null,
      todayDate,
      activeShift: null,
      latestShiftToday: null,
      totalHoursToday: 0,
    };
  }
}

export async function getHrDashboardData(
  from = "",
  to = "",
  scope: number[] | null = null,
): Promise<HrDashboardData> {
  const today = getCairoTodayString();

  const includeToday = (!from || from <= today) && (!to || to >= today);
  const ids = scope ?? [];
  const [employees, rawAttendance, rawLeaves, payrollRuns, rawPayslips, commissions] = await Promise.all([
    db
      .select()
      .from(hrEmployees)
      .where(scope ? inArray(hrEmployees.id, ids) : undefined)
      .orderBy(desc(hrEmployees.createdAt)),
    db
      .select()
      .from(hrAttendance)
      .where(
        and(
          scope ? inArray(hrAttendance.employeeId, ids) : undefined,
          from ? gte(hrAttendance.date, from) : undefined,
          to ? lte(hrAttendance.date, to) : undefined,
        ),
      )
      .orderBy(desc(hrAttendance.date), desc(hrAttendance.id)),
    db
      .select()
      .from(hrLeaveRequests)
      .where(
        and(
          scope ? inArray(hrLeaveRequests.employeeId, ids) : undefined,
          from ? gte(hrLeaveRequests.endDate, from) : undefined,
          to ? lte(hrLeaveRequests.startDate, to) : undefined,
        ),
      )
      .orderBy(desc(hrLeaveRequests.createdAt)),
    db
      .select()
      .from(hrPayrollRuns)
      .where(
        and(
          from ? gte(hrPayrollRuns.periodMonth, from.slice(0, 7)) : undefined,
          to ? lte(hrPayrollRuns.periodMonth, to.slice(0, 7)) : undefined,
        ),
      )
      .orderBy(desc(hrPayrollRuns.periodMonth)),
    db
      .select()
      .from(hrPayslips)
      .where(
        and(
          scope ? inArray(hrPayslips.employeeId, ids) : undefined,
          from ? gte(hrPayslips.periodMonth, from.slice(0, 7)) : undefined,
          to ? lte(hrPayslips.periodMonth, to.slice(0, 7)) : undefined,
        ),
      )
      .orderBy(desc(hrPayslips.createdAt)),
    db.select().from(financeCommissions).where(eq(financeCommissions.status, "APPROVED")),
  ]);

  const empMap = new Map(employees.map((e) => [e.id, e]));

  const cutoff = getCairoTodayString();
  const attendance: HrAttendanceRecord[] = rawAttendance.map((a) => {
    const emp = empMap.get(a.employeeId);
    return {
      ...a,
      ...(a.date < cutoff && a.checkIn && !a.checkOut && a.status !== "ABSENT"
        ? { status: "INCOMPLETE_CHECKOUT", hoursWorked: "0.00" }
        : {}),
      employeeName: emp?.fullName || "Unknown Staff",
      employeeCode: emp?.employeeCode || "—",
      department: emp?.department || "OPERATIONS",
    };
  });

  const leaves: HrLeaveRecord[] = rawLeaves.map((l) => {
    const emp = empMap.get(l.employeeId);
    return {
      ...l,
      employeeName: emp?.fullName || "Unknown Staff",
      employeeCode: emp?.employeeCode || "—",
      department: emp?.department || "OPERATIONS",
    };
  });

  const payslips: HrPayslipRecord[] = rawPayslips.map((p) => {
    const emp = empMap.get(p.employeeId);
    return {
      ...p,
      employeeName: emp?.fullName || "Unknown Staff",
      employeeCode: emp?.employeeCode || "—",
      jobTitle: emp?.jobTitle || "Staff",
      department: emp?.department || "OPERATIONS",
      brokerLicenseNo: emp?.brokerLicenseNo || null,
      bankAccountIban: emp?.bankAccountIban || null,
    };
  });

  const activeEmployees = employees.filter((e) => e.status === "ACTIVE");
  const activeBrokers = activeEmployees.filter((e) => e.department === "SALES_BROKERAGE").length;
  const monthlyBaseCommitment = activeEmployees.reduce(
    (sum, e) =>
      sum +
      parseFloat(e.baseSalary || "0") +
      parseFloat(e.housingAllowance || "0") +
      parseFloat(e.transportAllowance || "0"),
    0,
  );

  const approvedPendingCommissions = commissions.reduce(
    (sum, c) => sum + parseFloat(c.commissionAmount || "0"),
    0,
  );

  const todayDate = getCairoTodayString();
  const todayAttendanceRows = includeToday
    ? attendance.filter((a) => a.date === todayDate)
    : await db
        .select()
        .from(hrAttendance)
        .where(and(eq(hrAttendance.date, today), scope ? inArray(hrAttendance.employeeId, ids) : undefined))
        .orderBy(desc(hrAttendance.id));

  const liveTodayRoster: LiveTodayRosterItem[] = activeEmployees.map((emp) => {
    const empTodayRows = todayAttendanceRows.filter((a) => a.employeeId === emp.id);
    const activeRow = empTodayRows.find((r) => !r.checkOut && r.status !== "ABSENT") || null;
    const latestRow = activeRow || empTodayRows[0] || null;

    let clockStatus: LiveTodayRosterItem["clockStatus"] = "NOT_IN";
    if (activeRow) {
      clockStatus = "CLOCKED_IN";
    } else if (latestRow) {
      clockStatus = latestRow.status === "ABSENT" ? "ABSENT" : "CHECKED_OUT";
    }

    return {
      employeeId: emp.id,
      employeeCode: emp.employeeCode,
      fullName: emp.fullName,
      jobTitle: emp.jobTitle,
      department: emp.department,
      clockStatus,
      todayRecord: latestRow
        ? { ...latestRow, employeeName: emp.fullName, employeeCode: emp.employeeCode, department: emp.department }
        : null,
    };
  });

  const currentlyClockedInCount = liveTodayRoster.filter((r) => r.clockStatus === "CLOCKED_IN").length;

  const targetDate = todayDate;
  const onSiteOrPresentToday = targetDate
    ? attendance.filter(
        (a) =>
          a.date === targetDate && (a.status === "PRESENT" || a.status === "SITE_VISIT" || a.status === "LATE"),
      ).length
    : 0;

  const pendingLeaves = leaves.filter((l) => l.status === "PENDING").length;
  const lastPaidRun = payrollRuns.find((r) => r.status === "PAID");
  const lastPaidPayrollTotal = lastPaidRun ? parseFloat(lastPaidRun.totalNetPayout || "0") : 0;

  return {
    summary: {
      totalEmployees: activeEmployees.length,
      activeBrokers,
      monthlyBaseCommitment,
      approvedPendingCommissions,
      onSiteOrPresentToday,
      currentlyClockedInCount,
      pendingLeaves,
      lastPaidPayrollTotal,
    },
    todayDate,
    liveTodayRoster,
    employees,
    attendance,
    leaves,
    payrollRuns,
    payslips,
  };
}

export interface SalesAgentPersonalSummary {
  employeeCode: string | null;
  jobTitle: string | null;
  dealCommissions: {unit:string; rate:number; amount:number; share:number; payout:number}[];
  totalEarnedCommissions: number;
  pendingCommissions: number;
  todayStatus: "CLOCKED_IN" | "CHECKED_OUT" | "NOT_IN";
  todayCheckIn: string | null;
  todayHours: number;
}

export async function getSalesAgentPersonalSummary(
  userId: string,
  userEmail: string,
): Promise<SalesAgentPersonalSummary> {
  const todayDate = getCairoTodayString();
  try {
    const normalizedEmail = userEmail.trim().toLowerCase();
    const [emp] = await db
      .select()
      .from(hrEmployees)
      .where(or(eq(hrEmployees.userId, userId), eq(hrEmployees.email, normalizedEmail)))
      .limit(1);

    if (!emp) {
      return {
        employeeCode: null,
        jobTitle: null,
        dealCommissions: [],
        totalEarnedCommissions: 0,
        pendingCommissions: 0,
        todayStatus: "NOT_IN",
        todayCheckIn: null,
        todayHours: 0,
      };
    }

    const [myComms, myTodayAtt, signed] = await Promise.all([
      db.select().from(financeCommissions).where(eq(financeCommissions.employeeId, emp.id)),
      db
        .select()
        .from(hrAttendance)
        .where(and(eq(hrAttendance.employeeId, emp.id), eq(hrAttendance.date, todayDate)))
        .orderBy(desc(hrAttendance.id)),
      db.select().from(financeContracts).where(and(
        eq(financeContracts.agentUserId,userId),
        inArray(financeContracts.dealStage,["CONTRACT_SIGNED","COMMISSION_COLLECTED"])
      )),
    ]);

    const totalEarnedCommissions = myComms
      .filter((c) => c.status === "PAID_IN_PAYROLL" || c.status === "APPROVED")
      .reduce((sum, c) => sum + parseFloat(c.commissionAmount || "0"), 0);

    const pendingCommissions = myComms
      .filter((c) => c.status === "ACCRUED")
      .reduce((sum, c) => sum + parseFloat(c.commissionAmount || "0"), 0);

    const active = myTodayAtt.find((r) => !r.checkOut && r.status !== "ABSENT");
    const latest = myTodayAtt[0];
    const todayHours = myTodayAtt.reduce((sum, r) => sum + parseFloat(r.hoursWorked || "0"), 0);

    return {
      employeeCode: emp.employeeCode,
      jobTitle: emp.jobTitle,
      dealCommissions: signed.filter(c=>c.status!=="CANCELLED").map(c=>({
        unit:c.unitCode, rate:Number(c.commissionRate), amount:Number(c.commissionAmount),
        share:Number(c.agentSharePercent),
        payout:Math.round(Number(c.commissionAmount)*Number(c.agentSharePercent)/100)
      })),
      totalEarnedCommissions,
      pendingCommissions,
      todayStatus: active ? "CLOCKED_IN" : latest?.checkOut ? "CHECKED_OUT" : "NOT_IN",
      todayCheckIn: active?.checkIn || latest?.checkIn || null,
      todayHours: Math.round(todayHours * 100) / 100,
    };
  } catch {
    return {
      employeeCode: null,
      jobTitle: null,
      dealCommissions: [],
      totalEarnedCommissions: 0,
      pendingCommissions: 0,
      todayStatus: "NOT_IN",
      todayCheckIn: null,
      todayHours: 0,
    };
  }
}
