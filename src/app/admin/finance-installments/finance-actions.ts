"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/db";
import {
  financeContracts,
  reUnits,
  reDevelopers,
  hrEmployees,
  financeInstallments,
  financeCommissions,
  financeTransactions,
  activityLogs,
} from "@/db/schema";
import { and, eq } from "drizzle-orm";
import { getAdminSession } from "@/lib/auth/permissions";

async function requireFinanceSession() {
  const session = await getAdminSession();
  if (
    !session ||
    session.isDeactivated ||
    !["ADMIN", "SUPER_ADMIN", "DEV_ADMIN", "FINANCE"].includes(session.user.role)
  )
    throw new Error("Unauthorized");
  return session;
}

export async function createPropertyContractAction(input: {
  clientName: string;
  clientPhone: string;
  projectName: string;
  unitCode: string;
  propertyType: string;
  unitPrice: number;
  downPayment: number;
  installmentYears: number;
  paymentPlan: string;
  brokerId?: number | null;
  commissionRate: number;
  signedAt: string;
}) {
  try {
    const session = await requireFinanceSession();
    const unitPrice = Number(input.unitPrice || 0);
    const downPayment = Number(input.downPayment || 0);
    const contractNo = `CNT-${Date.now()}`;

    if (
      !Number.isFinite(unitPrice) ||
      unitPrice <= 0 ||
      !Number.isFinite(downPayment) ||
      downPayment < 0 ||
      downPayment > unitPrice ||
      !Number.isInteger(input.installmentYears) ||
      input.installmentYears < 0 ||
      input.installmentYears > 50
    )
      throw new Error("Invalid price or term");
    if (input.paymentPlan === "CASH" && downPayment !== unitPrice)
      throw new Error("Cash sale requires payment in full");
    const contract = await db.transaction(async (tx) => {
      const [unit] = await tx
        .select()
        .from(reUnits)
        .where(eq(reUnits.unitCode, input.unitCode.trim().toUpperCase()))
        .for("update");
      if (!unit || unit.status !== "AVAILABLE") throw new Error("Select an available inventory unit");
      if (Number(unit.price) !== unitPrice) throw new Error("Use the approved inventory price");
      const [developer] = await tx.select().from(reDevelopers).where(eq(reDevelopers.id, unit.developerId));
      const commissionRate = Number(developer?.commissionRate);
      if (!Number.isFinite(commissionRate) || commissionRate < 0 || commissionRate > 100)
        throw Error("Invalid developer commission rate");
      const commissionAmount = Math.round((unitPrice * commissionRate) / 100);
      const [employee] = input.brokerId
        ? await tx.select().from(hrEmployees).where(eq(hrEmployees.id, input.brokerId))
        : [];
      if (input.brokerId && !employee) throw new Error("Invalid broker");
      const [contract] = await tx
        .insert(financeContracts)
        .values({
          contractNo,
          unitId: unit.id,
          developerId: unit.developerId,
          dealStage: "CONTRACT_SIGNED",
          agentUserId: employee?.userId,
          agentName: employee?.fullName,
          clientName: input.clientName.trim(),
          clientPhone: input.clientPhone.trim(),
          projectName: input.projectName.trim(),
          unitCode: input.unitCode.trim().toUpperCase(),
          propertyType: input.propertyType,
          unitPrice: unitPrice.toFixed(2),
          downPayment: downPayment.toFixed(2),
          installmentYears: Math.max(1, Number(input.installmentYears || 5)),
          paymentPlan: input.paymentPlan || "QUARTERLY",
          brokerId: input.brokerId || null,
          commissionRate: commissionRate.toFixed(2),
          commissionAmount: commissionAmount.toFixed(2),
          status: "CONTRACTED",
          signedAt: input.signedAt || new Date().toISOString().split("T")[0],
        })
        .returning();

      // Auto-generate installment schedule (Down Payment + next 4 upcoming installments for clean demo visibility)
      const remaining = Math.max(0, unitPrice - downPayment);
      const periodsPerYear = input.paymentPlan === "MONTHLY" ? 12 : input.paymentPlan === "SEMI_ANNUAL" ? 2 : 4;
      const totalInstallments =
        input.paymentPlan === "CASH" ? 0 : Math.max(1, input.installmentYears) * periodsPerYear;
      const perInstallment = totalInstallments > 0 ? Math.floor((remaining * 100) / totalInstallments) / 100 : 0;

      const baseDate = new Date(input.signedAt || Date.now());
      const scheduleRows = [
        {
          contractId: contract.id,
          installmentNo: 1,
          title: "Down Payment (Contract Signing)",
          dueDate: baseDate.toISOString().split("T")[0],
          amount: downPayment.toFixed(2),
          paidAmount: downPayment.toFixed(2),
          paymentMethod: "BANK_TRANSFER",
          chequeNumber: null as string | null,
          pdcStatus: "CLEARED",
          status: "PAID",
          paidAt: new Date(),
          notes: "Initial reservation & contract down payment collected",
        },
      ];

      const monthStep = input.paymentPlan === "MONTHLY" ? 1 : input.paymentPlan === "SEMI_ANNUAL" ? 6 : 3;
      for (let i = 1; i <= totalInstallments; i++) {
        const d = new Date(baseDate);
        d.setMonth(d.getMonth() + i * monthStep);
        scheduleRows.push({
          contractId: contract.id,
          installmentNo: i + 1,
          title: `Installment #${i} (${input.paymentPlan})`,
          dueDate: d.toISOString().split("T")[0],
          amount: (i === totalInstallments ? remaining - perInstallment * (i - 1) : perInstallment).toFixed(2),
          paidAmount: "0.00",
          paymentMethod: "BANK_TRANSFER",
          chequeNumber: null,
          pdcStatus: "NA",
          status: "UPCOMING",
          paidAt: null as unknown as Date,
          notes: "Post-dated cheque collected on signing",
        });
      }

      await tx.insert(financeInstallments).values(scheduleRows);

      // Auto-post Down Payment Income into General Ledger
      if (downPayment > 0) {
        await tx.insert(financeTransactions).values({
          referenceNo: `TXN-DP-${contract.id}-${Date.now().toString().slice(-3)}`,
          type: "INCOME",
          category: "DOWN_PAYMENT",
          projectTag: contract.projectName,
          unitTag: contract.unitCode,
          description: `Down payment received — ${contract.clientName} (${contract.contractNo})`,
          amount: downPayment.toFixed(2),
          paymentMethod: "BANK_TRANSFER",
          status: "CLEARED",
          transactionDate: contract.signedAt,
          createdBy: session.user.name,
        });
      }

      // Auto-accrue Broker Commission
      if (input.brokerId && commissionAmount > 0) {
        await tx.insert(financeCommissions).values({
          contractId: contract.id,
          employeeId: input.brokerId,
          dealValue: unitPrice.toFixed(2),
          ratePercent: commissionRate.toFixed(2),
          commissionAmount: commissionAmount.toFixed(2),
          milestoneStage: "ON_CONTRACT",
          status: "ACCRUED",
        });
      }

      await tx.insert(activityLogs).values({
        adminId: session.user.id,
        action: "finance.contract_created",
        metadata: {
          contractNo: contract.contractNo,
          projectName: contract.projectName,
          unitCode: contract.unitCode,
          unitPrice,
          commissionAmount,
        },
      });

      await tx
        .update(reUnits)
        .set({
          status: "SOLD",
          buyerName: contract.clientName,
          soldAt: new Date(),
          soldByUserId: employee?.userId,
          soldByName: employee?.fullName,
        })
        .where(eq(reUnits.id, unit.id));
      return contract;
    });
    revalidatePath("/admin/finance-installments");
    revalidatePath("/admin/hr-payroll");
    return { success: true, data: contract };
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : "Failed to create contract" };
  }
}

export async function recordInstallmentPaymentAction(installmentId: number) {
  try {
    const session = await requireFinanceSession();
    const result = await db.transaction(async (tx) => {
      const [inst] = await tx
        .select()
        .from(financeInstallments)
        .where(eq(financeInstallments.id, installmentId))
        .limit(1)
        .for("update");

      if (!inst) return { success: false, error: "Installment not found" };
      if (inst.status === "PAID") return { success: true };

      const [contract] = await tx
        .select()
        .from(financeContracts)
        .where(eq(financeContracts.id, inst.contractId))
        .limit(1);

      if (!contract || contract.status === "CANCELLED") throw Error("Inactive contract");
      await tx
        .update(financeInstallments)
        .set({
          status: "PAID",
          pdcStatus: inst.paymentMethod === "PDC_CHEQUE" ? "CLEARED" : "NA",
          paidAmount: inst.amount,
          paidAt: new Date(),
        })
        .where(eq(financeInstallments.id, installmentId));

      // Post developer collection separately from company revenue
      await tx.insert(financeTransactions).values({
        referenceNo: `TXN-INST-${inst.id}-${Date.now().toString().slice(-3)}`,
        type: "INCOME",
        category: "INSTALLMENT_COLLECTION",
        projectTag: contract?.projectName || "Real Estate Portfolio",
        unitTag: contract?.unitCode || "Unit",
        description: `${inst.title} collected — ${contract?.clientName || "Client"} (${contract?.contractNo || ""})`,
        amount: inst.amount,
        paymentMethod: inst.paymentMethod,
        status: "CLEARED",
        transactionDate: new Date().toISOString().split("T")[0],
        createdBy: session.user.name,
      });

      await tx.insert(activityLogs).values({
        adminId: session.user.id,
        action: "finance.installment_paid",
        metadata: { installmentId, amount: inst.amount, contractNo: contract?.contractNo },
      });

      return { success: true };
    });
    if (!result.success) return { success: false, error: "Payment not recorded" };
    revalidatePath("/admin/finance-installments");
    return { success: true };
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : "Failed to record payment" };
  }
}

export async function updatePdcStatusAction(
  installmentId: number,
  pdcStatus: "IN_HAND" | "DEPOSITED" | "CLEARED" | "BOUNCED",
) {
  try {
    await requireFinanceSession();
    await db
      .update(financeInstallments)
      .set({
        pdcStatus,
        status: pdcStatus === "BOUNCED" ? "OVERDUE" : pdcStatus === "CLEARED" ? "PAID" : "DUE",
      })
      .where(eq(financeInstallments.id, installmentId));

    revalidatePath("/admin/finance-installments");
    return { success: true };
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : "Failed to update PDC status" };
  }
}

export async function approveCommissionAction(commissionId: number) {
  try {
    const session = await requireFinanceSession();
    if (session.user.role === "FINANCE") throw new Error("Admin approval required");
    const [item] = await db
      .select({ owner: hrEmployees.userId, email: hrEmployees.email })
      .from(financeCommissions)
      .innerJoin(hrEmployees, eq(financeCommissions.employeeId, hrEmployees.id))
      .where(eq(financeCommissions.id, commissionId));
    if (!item || item.owner === session.user.id || item.email.toLowerCase() === session.user.email.toLowerCase())
      throw new Error("Approval by a different administrator required");
    await db
      .update(financeCommissions)
      .set({ status: "APPROVED", approvedAt: new Date(), approvedBy: session.user.id })
      .where(and(eq(financeCommissions.id, commissionId), eq(financeCommissions.status, "ACCRUED")));

    await db.insert(activityLogs).values({
      adminId: session.user.id,
      action: "finance.commission_approved",
      metadata: { commissionId },
    });

    revalidatePath("/admin/finance-installments");
    revalidatePath("/admin/hr-payroll");
    return { success: true };
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : "Failed to approve commission" };
  }
}

export async function createLedgerTransactionAction(input: {
  type: "INCOME" | "EXPENSE";
  category: string;
  projectTag?: string;
  unitTag?: string;
  description: string;
  amount: number;
  paymentMethod: string;
  transactionDate: string;
}) {
  try {
    if (!Number.isFinite(input.amount) || input.amount <= 0) throw Error("Positive amount required");
    const session = await requireFinanceSession();
    const refNo = `TXN-${input.type === "INCOME" ? "IN" : "EX"}-${Date.now().toString().slice(-5)}`;

    await db.insert(financeTransactions).values({
      referenceNo: refNo,
      type: input.type,
      category: input.category,
      projectTag: input.projectTag?.trim() || "HQ Operations",
      unitTag: input.unitTag?.trim() || null,
      description: input.description.trim(),
      amount: Number(input.amount || 0).toFixed(2),
      paymentMethod: input.paymentMethod || "BANK_TRANSFER",
      status: "CLEARED",
      transactionDate: input.transactionDate || new Date().toISOString().split("T")[0],
      createdBy: session.user.name,
    });

    await db.insert(activityLogs).values({
      adminId: session.user.id,
      action: "finance.transaction_created",
      metadata: { referenceNo: refNo, type: input.type, category: input.category, amount: input.amount },
    });

    revalidatePath("/admin/finance-installments");
    return { success: true };
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : "Failed to post ledger entry" };
  }
}
