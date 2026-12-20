// ============================================================
// DB Queries — Admins Management
// ============================================================
import { db } from "@/db";
import { user } from "@/db/schema";
import { eq, ne, desc } from "drizzle-orm";
import type { AdminRole } from "@/types";

export type AdminUser = typeof user.$inferSelect;

/**
 * List all admin users (Excludes shadow DEV_ADMIN role from team views & lead assignees)
 */
export async function listAdmins(includeDevAdmin: boolean = false) {
  const query = db
    .select({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      permissions: user.permissions,
      isActive: user.isActive,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    })
    .from(user);

  if (!includeDevAdmin) {
    return query
      .where(ne(user.role, "DEV_ADMIN"))
      .orderBy(desc(user.createdAt));
  }

  return query.orderBy(desc(user.createdAt));
}

/**
 * Get single admin by ID
 */
export async function getAdminById(id: string) {
  const [found] = await db
    .select({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      permissions: user.permissions,
      isActive: user.isActive,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    })
    .from(user)
    .where(eq(user.id, id));
  return found || null;
}

/**
 * Update admin permissions or active status
 */
export async function updateAdmin(
  id: string,
  data: {
    role?: AdminRole;
    permissions?: string[];
    isActive?: boolean;
    name?: string;
  }
) {
  const [updated] = await db
    .update(user)
    .set({
      ...data,
      updatedAt: new Date(),
    })
    .where(eq(user.id, id))
    .returning({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      permissions: user.permissions,
      isActive: user.isActive,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    });

  return updated || null;
}

/**
 * Delete admin user with full cascade cleanup (unassigns leads, removes sessions, accounts & notifications)
 */
export async function deleteAdmin(id: string) {
  const { businessRequests, session, account, notifications } = await import("@/db/schema");

  // 1. Unassign all business requests
  await db
    .update(businessRequests)
    .set({ assignedTo: null, updatedAt: new Date() })
    .where(eq(businessRequests.assignedTo, id));

  // 2. Remove session and account records to avoid foreign key violations
  await db.delete(session).where(eq(session.userId, id));
  await db.delete(account).where(eq(account.userId, id));
  await db.delete(notifications).where(eq(notifications.userId, id));

  // 3. Delete admin from user table
  const [deleted] = await db
    .delete(user)
    .where(eq(user.id, id))
    .returning();

  return deleted || null;
}
