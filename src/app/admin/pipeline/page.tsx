import { getScopedTeamUserIds } from "@/lib/rbac";
import { db } from "@/db";
import { hrEmployees, financeContracts } from "@/db/schema";
import { getCairoParts } from "@/lib/cairo-time";
import { inArray, and, isNotNull } from "drizzle-orm";
import React from "react";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth/permissions";
import { getSkyLuxPipelineData } from "@/db/queries/skylux";
import PipelineBoardClient from "@/components/admin/skylux/PipelineBoardClient";

export const dynamic = "force-dynamic";

export default async function AdminPipelinePage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const isManager = ["ADMIN", "SUPER_ADMIN", "DEV_ADMIN", "MANAGER"].includes(session.user.role);
  if (["HR", "FINANCE"].includes(session.user.role)) redirect("/admin/dashboard");
  const scope = await getScopedTeamUserIds(session.user);
  const month = getCairoParts().dateStr.slice(0, 7);
  const employees = await db
    .select({ id: hrEmployees.userId, name: hrEmployees.fullName, target: hrEmployees.monthlyTarget })
    .from(hrEmployees)
    .where(and(isNotNull(hrEmployees.monthlyTarget), scope ? inArray(hrEmployees.userId, scope) : undefined));
  const won = await db
    .select({
      id: financeContracts.agentUserId,
      price: financeContracts.unitPrice,
      date: financeContracts.signedAt,
    })
    .from(financeContracts)
    .where(inArray(financeContracts.dealStage, ["CONTRACT_SIGNED", "COMMISSION_COLLECTED"]));

  const data = await getSkyLuxPipelineData(scope);

  return (
    <>
      {employees.length > 0 && (
        <section className="p-4 rounded border mb-4">
          <h2>Monthly signed sales / المبيعات الشهرية · {month}</h2>
          {employees.map((e) => {
            const total = won
              .filter((c) => c.id === e.id && c.date?.startsWith(month))
              .reduce((sum, c) => sum + Number(c.price), 0);
            return (
              <p key={e.id}>
                {e.name} · EGP {total.toLocaleString("en-US")} / {Number(e.target).toLocaleString("en-US")}
              </p>
            );
          })}
        </section>
      )}
      <PipelineBoardClient data={data} isManager={isManager} />
    </>
  );
}
