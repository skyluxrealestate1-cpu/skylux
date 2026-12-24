"use server";
import { db } from "@/db";
import { dealReviews, activityLogs, financeContracts } from "@/db/schema";
import { and, eq } from "drizzle-orm";
import { requireAuth } from "@/lib/auth/permissions";
import { normalizeSkyLuxRole, getScopedTeamUserIds } from "@/lib/rbac";
import { revalidatePath } from "next/cache";
import { cancelLockedDeal } from "@/lib/review-transaction";

type Decision = { id: number; reviewId: number; decision: "APPROVED" | "REJECTED" };
type Proposal = { id: number; kind: "CANCEL" | "DISCOUNT"; price?: number; reason: string };
export async function submitReview(input: Proposal | Decision) {
  try {
    const { user } = await requireAuth();
    const role = normalizeSkyLuxRole(user.role);
    const reviewing = "decision" in input;
    if (!(reviewing ? ["ADMIN", "MANAGER"] : ["ADMIN", "MANAGER", "SALES", "AGENT"]).includes(role))
      throw Error("Forbidden");
    const scope = await getScopedTeamUserIds(user);
    await db.transaction(async (tx) => {
      const [deal] = await tx
        .select()
        .from(financeContracts)
        .where(eq(financeContracts.id, input.id))
        .for("update");
      if (!deal || deal.status === "CANCELLED" || (scope && !scope.includes(deal.agentUserId || "")))
        throw Error("Deal unavailable");
      const [pending] = await tx
        .select()
        .from(dealReviews)
        .where(and(eq(dealReviews.contractId, deal.id), eq(dealReviews.status, "PENDING")))
        .for("update");
      if (!reviewing) {
        if (pending) throw Error("Request already pending / يوجد طلب معلق");
        if (!["DISCOUNT", "CANCEL"].includes(input.kind) || !input.reason.trim() || input.reason.length > 500)
          throw Error("Reason required / السبب مطلوب");
        if (
          input.kind === "DISCOUNT" &&
          (!["OFFER_EOI", "RESERVED"].includes(deal.dealStage) ||
            !Number.isFinite(input.price) ||
            !(Number(input.price) > 0 && Number(input.price) < Number(deal.unitPrice)))
        )
          throw Error("Enter a lower price before signing / أدخل سعراً أقل قبل التوقيع");
        await tx
          .insert(dealReviews)
          .values({
            contractId: deal.id,
            kind: input.kind,
            requestedBy: user.id,
            assignedAgent: deal.agentUserId,
            reason: input.reason.trim(),
            previousPrice: deal.unitPrice,
            previousStage: deal.dealStage,
            proposedPrice: input.kind === "DISCOUNT" ? Number(input.price).toFixed(2) : null,
          });
      } else {
        if (!pending || pending.id !== input.reviewId || !["APPROVED", "REJECTED"].includes(input.decision))
          throw Error("Refresh the request");
        if ([pending.requestedBy, deal.agentUserId].includes(user.id))
          throw Error("Another manager must review / يلزم مدير آخر");
        if (input.decision === "APPROVED") {
          if (
            pending.previousStage !== deal.dealStage ||
            pending.assignedAgent !== deal.agentUserId ||
            Number(pending.previousPrice) !== Number(deal.unitPrice)
          )
            throw Error("Deal changed. Reject the stale request.");
          if (pending.kind === "CANCEL") await cancelLockedDeal(tx, deal, pending.reason);
          else {
            const price = Number(pending.proposedPrice);
            if (
              !["OFFER_EOI", "RESERVED"].includes(deal.dealStage) ||
              price < Number(deal.eoiAmount) + Number(deal.reservationAmount)
            )
              throw Error("Check price and payments");
            await tx
              .update(financeContracts)
              .set({
                unitPrice: price.toFixed(2),
                commissionAmount: String(Math.round((price * Number(deal.commissionRate)) / 100)),
              })
              .where(eq(financeContracts.id, deal.id));
          }
        }
        await tx
          .update(dealReviews)
          .set({ status: input.decision, reviewedBy: user.id, reviewedAt: new Date() })
          .where(eq(dealReviews.id, pending.id));
      }
      await tx
        .insert(activityLogs)
        .values({
          adminId: user.id,
          leadId: deal.leadId,
          action: reviewing ? "deal.review_" + input.decision.toLowerCase() : "deal.review_requested",
          metadata: { contractNo: deal.contractNo, ...input },
        });
    });
    for (const path of ["deals", "units", "inventory", "leads", "finance-installments", "pipeline"])
      revalidatePath("/admin/" + path);
    return { success: true };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Review failed" };
  }
}
