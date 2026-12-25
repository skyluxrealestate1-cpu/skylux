import { db } from "@/db";
import {
  financeContracts,
  financeInstallments,
  financeCommissions,
  financeTransactions,
  hrEmployees,
} from "@/db/schema";
import { and, inArray, ne, desc } from "drizzle-orm";

export type FinanceContract = typeof financeContracts.$inferSelect & {
  needsCommissionReview: boolean;
  brokerName: string;
  installments: (typeof financeInstallments.$inferSelect)[];
};

export type FinanceInstallmentRow = typeof financeInstallments.$inferSelect & {
  contractNo: string;
  clientName: string;
  projectName: string;
  unitCode: string;
};

export type FinanceCommissionRow = typeof financeCommissions.$inferSelect & {
  contractNo: string;
  projectName: string;
  unitCode: string;
  employeeName: string;
  employeeCode: string;
};

export type FinanceTransactionRow = typeof financeTransactions.$inferSelect;

export interface MonthlyCashFlowPoint {
  month: string;
  income: number;
  expense: number;
  net: number;
}

export interface ExpenseSlice {
  category: string;
  amount: number;
}

export interface FinanceDashboardData {
  signedDeals: FinanceContract[];
  summary: {
    grossSalesVolume: number;
    totalCollectedRevenue: number;
    pendingReceivables: number;
    overdueReceivables: number;
    totalExpenses: number;
    netCashFlow: number;
    accruedCommissions: number;
    pdcInHandTotal: number;
  };
  contracts: FinanceContract[];
  installments: FinanceInstallmentRow[];
  commissions: FinanceCommissionRow[];
  transactions: FinanceTransactionRow[];
  brokers: { id: number; fullName: string; employeeCode: string; commissionRate: string }[];
  monthlyCashFlow: MonthlyCashFlowPoint[];
  expenseBreakdown: ExpenseSlice[];
}

export async function getFinanceDashboardData(): Promise<FinanceDashboardData> {
  const [rawContracts, allInstallments, allCommissions, transactions, employees] =
    await Promise.all([
      db.select().from(financeContracts).where(and(ne(financeContracts.status, "CANCELLED"), inArray(financeContracts.dealStage, ["CONTRACT_SIGNED","COMMISSION_COLLECTED"]))).orderBy(desc(financeContracts.createdAt)),
      db.select().from(financeInstallments).orderBy(financeInstallments.dueDate, financeInstallments.installmentNo),
      db.select().from(financeCommissions).orderBy(desc(financeCommissions.createdAt)),
      db.select().from(financeTransactions).orderBy(desc(financeTransactions.transactionDate), desc(financeTransactions.id)),
      db.select().from(hrEmployees),
    ]);

  const empMap = new Map(employees.map((e) => [e.id, e]));
  const activeIds = new Set(rawContracts.map(c => c.id));
  const rawInstallments = allInstallments.filter(i => activeIds.has(i.contractId));
  const rawCommissions = allCommissions.filter(c => activeIds.has(c.contractId));
  const contractMap = new Map(rawContracts.map((c) => [c.id, c]));

  const installmentsByContract = new Map<number, (typeof financeInstallments.$inferSelect)[]>();
  for (const inst of rawInstallments) {
    const arr = installmentsByContract.get(inst.contractId) || [];
    arr.push(inst);
    installmentsByContract.set(inst.contractId, arr);
  }

  const contracts: FinanceContract[] = rawContracts.map((c) => ({
    ...c,
    needsCommissionReview: c.dealStage === "COMMISSION_COLLECTED" && (
      !transactions.some(t => t.unitTag === c.unitCode && t.category === "BROKERAGE_FEE" &&
        t.status === "CLEARED" && Number(t.amount) === Number(c.commissionAmount)) ||
      (Boolean(c.brokerId) && !rawCommissions.some(f => f.contractId === c.id &&
        f.employeeId === c.brokerId && Number(f.commissionAmount) === Math.round(Number(c.commissionAmount)*Number(c.agentSharePercent)/100)))
    ),
    brokerName: c.brokerId ? empMap.get(c.brokerId)?.fullName || "Direct Sales" : "Direct Sales",
    installments: installmentsByContract.get(c.id) || [],
  }));

  const installments: FinanceInstallmentRow[] = rawInstallments.map((inst) => {
    const c = contractMap.get(inst.contractId);
    return {
      ...inst,
    status:inst.status!=="PAID"&&inst.dueDate<new Intl.DateTimeFormat("en-CA",{timeZone:"Africa/Cairo"}).format(new Date())?"OVERDUE":inst.status,
      contractNo: c?.contractNo || "—",
      clientName: c?.clientName || "—",
      projectName: c?.projectName || "—",
      unitCode: c?.unitCode || "—",
    };
  });

  const commissions: FinanceCommissionRow[] = rawCommissions.map((com) => {
    const c = contractMap.get(com.contractId);
    const emp = empMap.get(com.employeeId);
    return {
      ...com,
      contractNo: c?.contractNo || "—",
      projectName: c?.projectName || "—",
      unitCode: c?.unitCode || "—",
      employeeName: emp?.fullName || "Agent",
      employeeCode: emp?.employeeCode || "—",
    };
  });

  // KPI calculations
  const grossSalesVolume = rawContracts
    .filter((c) => c.status !== "CANCELLED")
    .reduce((sum, c) => sum + parseFloat(c.unitPrice || "0"), 0);

  const totalCollectedRevenue = transactions
    .filter((t) => t.type === "INCOME" && !["DOWN_PAYMENT","INSTALLMENT","INSTALLMENT_PAYMENT","INSTALLMENT_COLLECTION"].includes(t.category) && t.status==="CLEARED")
    .reduce((sum, t) => sum + parseFloat(t.amount || "0"), 0);

  const totalExpenses = transactions
    .filter((t) => t.type === "EXPENSE")
    .reduce((sum, t) => sum + parseFloat(t.amount || "0"), 0);

  const pendingReceivables = rawInstallments
    .filter((i) => i.status !== "PAID")
    .reduce((sum, i) => sum + parseFloat(i.amount || "0"), 0);

  const overdueReceivables = rawInstallments
    .filter((i) => i.status === "OVERDUE" || i.pdcStatus === "BOUNCED")
    .reduce((sum, i) => sum + parseFloat(i.amount || "0"), 0);

  const pdcInHandTotal = rawInstallments
    .filter((i) => i.pdcStatus === "IN_HAND" || i.pdcStatus === "DEPOSITED")
    .reduce((sum, i) => sum + parseFloat(i.amount || "0"), 0);

  const accruedCommissions = rawCommissions
    .filter((c) => c.status === "ACCRUED" || c.status === "APPROVED")
    .reduce((sum, c) => sum + parseFloat(c.commissionAmount || "0"), 0);

  // Monthly cash flow aggregation (YYYY-MM)
  const monthMap = new Map<string, { income: number; expense: number }>();
  for (const t of transactions) {
    const m = (t.transactionDate || "").slice(0, 7) || "2026-11";
    const bucket = monthMap.get(m) || { income: 0, expense: 0 };
    if(t.status!=="CLEARED" || ["DOWN_PAYMENT","INSTALLMENT","INSTALLMENT_PAYMENT","INSTALLMENT_COLLECTION"].includes(t.category))continue;
    if (t.type === "INCOME") bucket.income += parseFloat(t.amount || "0");
    else bucket.expense += parseFloat(t.amount || "0");
    monthMap.set(m, bucket);
  }
  const monthlyCashFlow: MonthlyCashFlowPoint[] = Array.from(monthMap.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .slice(-6)
    .map(([month, v]) => ({
      month,
      income: Math.round(v.income),
      expense: Math.round(v.expense),
      net: Math.round(v.income - v.expense),
    }));

  // Expense category breakdown
  const expMap = new Map<string, number>();
  for (const t of transactions) {
    if (t.type !== "EXPENSE") continue;
    expMap.set(t.category, (expMap.get(t.category) || 0) + parseFloat(t.amount || "0"));
  }
  const expenseBreakdown: ExpenseSlice[] = Array.from(expMap.entries())
    .map(([category, amount]) => ({ category, amount: Math.round(amount) }))
    .sort((a, b) => b.amount - a.amount);

  return {
    summary: {
      grossSalesVolume,
      totalCollectedRevenue,
      pendingReceivables,
      overdueReceivables,
      totalExpenses,
      netCashFlow: totalCollectedRevenue - totalExpenses,
      accruedCommissions,
      pdcInHandTotal,
    },
    signedDeals: contracts.filter(c => c.dealStage === "CONTRACT_SIGNED" && c.leadId && c.unitId && !c.installments.length),contracts,
    installments,
    commissions,
    transactions,
    brokers: employees.map((e) => ({
      id: e.id,
      fullName: e.fullName,
      employeeCode: e.employeeCode,
      commissionRate: e.commissionRate,
    })),
    monthlyCashFlow,
    expenseBreakdown,
  };
}
