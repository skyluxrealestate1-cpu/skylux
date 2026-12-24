import { db } from "@/db";
import { dealReviews, businessRequests, reUnits, financeContracts } from "@/db/schema";
import { and, eq, ne } from "drizzle-orm";
type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];
export async function supersede(tx: Tx, id: number) {
  await tx
    .update(dealReviews)
    .set({ status: "SUPERSEDED", reviewedAt: new Date() })
    .where(and(eq(dealReviews.contractId, id), eq(dealReviews.status, "PENDING")));
}
export async function cancelLockedDeal(tx: Tx, deal: typeof financeContracts.$inferSelect, reason: string) {
  const [cancelled] = await tx
    .update(financeContracts)
    .set({
      dealStage: "CANCELLED",
      status: "CANCELLED",
      cancelReason: reason,
    })
    .where(and(eq(financeContracts.id, deal.id), ne(financeContracts.status, "CANCELLED")))
    .returning();
  if (!cancelled) throw new Error("Already cancelled");

  // Free unit back to AVAILABLE (PDF Page 15 Button 5!)
  if (deal.unitId) {
    await tx
      .update(reUnits)
      .set({
        status: "AVAILABLE",
        holdBy: null,
        holdUntil: null,
        buyerName: null,
        reservedForLeadId: null,
        soldByUserId: null,
        soldByName: null,
        soldAt: null,
        updatedAt: new Date(),
      })
      .where(eq(reUnits.id, deal.unitId));
  }

  if (deal.leadId) {
    await tx
      .update(businessRequests)
      .set({
        status: "LOST",
        followUpAt: null,
        lostReason: reason,
        nextStep: `Deal cancelled · ${reason}`,
        updatedAt: new Date(),
      })
      .where(eq(businessRequests.id, deal.leadId));
  }
}
