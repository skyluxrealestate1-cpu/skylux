// ============================================================
// Server-Side SkyLux RBAC & Audit Helpers
// ============================================================
import { db } from "@/db";
import { user as userTable, hrEmployees, activityLogs } from "@/db/schema";
import { eq, inArray } from "drizzle-orm";
import { normalizeSkyLuxRole } from "@/lib/rbac-shared";

export * from "@/lib/rbac-shared";

export async function getScopedTeamUserIds(actor: {
  id: string;
  role: string;
}): Promise<string[] | null> {
  const norm = normalizeSkyLuxRole(actor.role);
  if (norm === "ADMIN") return null;

  if (norm === "MANAGER") {
    const reports = await db
      .select({ id: userTable.id })
      .from(userTable)
      .where(eq(userTable.managerId, actor.id));
    const ids = new Set<string>([actor.id, ...reports.map((r) => r.id)]);
    return Array.from(ids);
  }

  return [actor.id];
}

export async function getScopedEmployeeIds(actor: {
  id: string;
  email: string;
  role: string;
}): Promise<number[] | null> {
  const norm = normalizeSkyLuxRole(actor.role);
  if (norm === "ADMIN" || norm === "HR" || norm === "FINANCE") return null;

  if (norm === "MANAGER") {
    const teamUserIds = await getScopedTeamUserIds(actor);
    if (!teamUserIds || teamUserIds.length === 0) return [];
    const emps = await db
      .select({ id: hrEmployees.id })
      .from(hrEmployees)
      .where(inArray(hrEmployees.userId, teamUserIds));
    return emps.map((e) => e.id);
  }

  const ownEmps = await db
    .select({ id: hrEmployees.id })
    .from(hrEmployees)
    .where(eq(hrEmployees.userId, actor.id));
  if (ownEmps.length > 0) return ownEmps.map((e) => e.id);

  const byEmail = await db
    .select({ id: hrEmployees.id })
    .from(hrEmployees)
    .where(eq(hrEmployees.email, actor.email));
  return byEmail.map((e) => e.id);
}

export async function recordImmutableAudit(params: {
  adminId: string;
  action: string;
  leadId?: number | null;
  metadata?: Record<string, unknown>;
}) {
  await db.insert(activityLogs).values({
    adminId: params.adminId,
    leadId: params.leadId ?? null,
    action: params.action,
    metadata: params.metadata ?? {},
  });
}
