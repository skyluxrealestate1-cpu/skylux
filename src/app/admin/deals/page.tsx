import { db } from "@/db";
import { dealReviews } from "@/db/schema";
import { and, eq, inArray } from "drizzle-orm";
import DealReviewPanel from "@/components/admin/DealReviewPanel";
import { getScopedTeamUserIds, normalizeSkyLuxRole } from "@/lib/rbac";
import React from "react";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth/permissions";
import { getSkyLuxDealsFull } from "@/db/queries/skylux";
import DealsClient from "@/components/admin/skylux/DealsClient";

export const dynamic = "force-dynamic";

export default async function AdminDealsPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const role = normalizeSkyLuxRole(session.user.role);
  if (role === "HR") redirect("/admin/dashboard");
  const isManager = role === "ADMIN" || role === "MANAGER";
  const data = await getSkyLuxDealsFull(
    await getScopedTeamUserIds(session.user),
    role === "AGENT",
    role === "FINANCE",
  );

  const reviews =
    role === "FINANCE" || !data.deals.length
      ? []
      : await db
          .select()
          .from(dealReviews)
          .where(
            and(
              eq(dealReviews.status, "PENDING"),
              inArray(
                dealReviews.contractId,
                data.deals.map((d) => d.id),
              ),
            ),
          );
  return (
    <>
      {role !== "FINANCE" && (
        <DealReviewPanel
          viewer={session.user.id}
          manager={isManager}
          rows={reviews}
          deals={data.deals
            .filter((d) => d.status !== "CANCELLED")
            .map((d) => ({
              id: d.id,
              code: d.contractNo + " · " + d.unitCode,
              price: d.unitPriceNum,
              owner: d.agentUserId,
              discount: ["OFFER_EOI", "RESERVED"].includes(d.dealStage),
            }))}
        />
      )}
      <DealsClient
        viewerId={session.user.id}
        role={role}
        canUpload={isManager || role === "SALES"}
        external={role === "AGENT"}
        data={data}
        isManager={isManager}
      />
    </>
  );
}
