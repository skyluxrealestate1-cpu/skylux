// ============================================================
// RBAC — Permission System (Supabase Auth + Database Roles)
// ============================================================
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { db } from "@/db";
import { user } from "@/db/schema";
import { eq } from "drizzle-orm";
import type { Permission, AdminRole } from "@/types";
import { ALL_PERMISSIONS } from "@/types";

/**
 * Get the current admin session.
 * Checks Supabase Auth session first, then queries the PostgreSQL user table.
 * Returns null if not authenticated or not authorized.
 */
export async function getAdminSession() {
  try {
    const supabase = await createServerSupabaseClient();
    const {
      data: { user: authUser },
      error,
    } = await supabase.auth.getUser();

    if (!error && authUser?.email) {
      const userEmail = authUser.email.toLowerCase().trim();

      // Look up in database
      const [dbUser] = await db
        .select()
        .from(user)
        .where(eq(user.email, userEmail))
        .limit(1);

      if (dbUser) {
        const isDeactivated = dbUser.isActive === false;
        return {
          session: { id: authUser.id, userId: dbUser.id },
          isDeactivated,
          user: {
            id: dbUser.id,
            name: dbUser.name,
            email: dbUser.email,
            role: (dbUser.role || "ADMIN") as AdminRole,
            permissions: (dbUser.permissions || []) as Permission[],
            isActive: !isDeactivated,
          },
        };
      }

      // Check if this matches DEV_ADMIN
      const devAdminEmail = (
        process.env.DEV_ADMIN_EMAIL || "dev@enterprise-demo.com"
      )
        .toLowerCase()
        .trim();

      if (userEmail === devAdminEmail) {
        const [created] = await db
          .insert(user)
          .values({
            id: authUser.id,
            name:
              authUser.user_metadata?.name ||
              authUser.user_metadata?.full_name ||
              "System Developer",
            email: userEmail,
            role: "DEV_ADMIN",
            permissions: [...ALL_PERMISSIONS],
            isActive: true,
          })
          .onConflictDoUpdate({
            target: user.email,
            set: {
              role: "DEV_ADMIN",
              isActive: true,
              updatedAt: new Date(),
            },
          })
          .returning();

        return {
          session: { id: authUser.id, userId: created.id },
          isDeactivated: false,
          user: {
            id: created.id,
            name: created.name,
            email: created.email,
            role: "DEV_ADMIN" as AdminRole,
            permissions: [...ALL_PERMISSIONS] as Permission[],
            isActive: true,
          },
        };
      }

      // Check if this matches INITIAL_ADMIN_EMAIL
      const initialEmail = (
        process.env.INITIAL_ADMIN_EMAIL || "admin@enterprise-demo.com"
      )
        .toLowerCase()
        .trim();

      if (userEmail === initialEmail) {
        const [created] = await db
          .insert(user)
          .values({
            id: authUser.id,
            name:
              authUser.user_metadata?.name ||
              authUser.user_metadata?.full_name ||
              "Super Admin",
            email: userEmail,
            role: "SUPER_ADMIN",
            permissions: [...ALL_PERMISSIONS],
            isActive: true,
          })
          .onConflictDoUpdate({
            target: user.email,
            set: {
              role: "SUPER_ADMIN",
              isActive: true,
              updatedAt: new Date(),
            },
          })
          .returning();

        return {
          session: { id: authUser.id, userId: created.id },
          isDeactivated: false,
          user: {
            id: created.id,
            name: created.name,
            email: created.email,
            role: "SUPER_ADMIN" as AdminRole,
            permissions: [...ALL_PERMISSIONS] as Permission[],
            isActive: true,
          },
        };
      }
    }

    // 2. Demo Session Cookie (Fast 1-click access for client presentations)
    try {
      const { cookies } = await import("next/headers");
      const cookieStore = await cookies();
      const demoEmail = cookieStore.get("crm_demo_user_email")?.value;
      if (demoEmail) {
        const cleanDemoEmail = demoEmail.toLowerCase().trim();
        if (!["admin@enterprise-demo.com", "sales@enterprise-demo.com", "operations@enterprise-demo.com"].includes(cleanDemoEmail)) {
          return null;
        }
        const [dbUser] = await db
          .select()
          .from(user)
          .where(eq(user.email, cleanDemoEmail))
          .limit(1);

        if (dbUser && dbUser.role !== "DEV_ADMIN") {
          const isDeactivated = dbUser.isActive === false;
          return {
            session: { id: `demo-session-${dbUser.id}`, userId: dbUser.id },
            isDeactivated,
            user: {
              id: dbUser.id,
              name: dbUser.name,
              email: dbUser.email,
              role: (dbUser.role || "ADMIN") as AdminRole,
              permissions: (dbUser.permissions || []) as Permission[],
              isActive: !isDeactivated,
            },
          };
        }
      }
    } catch {
      // Ignore cookie errors
    }
    try {
      const { headers } = await import("next/headers");
      const { auth } = await import("./auth");
      const session = await auth.api.getSession({
        headers: await headers(),
      });
      if (session?.user) {
        const legacyUser = session.user as typeof session.user & {
          role?: AdminRole;
          permissions?: string[];
          isActive?: boolean;
        };
        const isDeactivated = legacyUser.isActive === false;
        return {
          session: session.session,
          isDeactivated,
          user: {
            id: legacyUser.id,
            name: legacyUser.name,
            email: legacyUser.email,
            role: (legacyUser.role || "ADMIN") as AdminRole,
            permissions: (legacyUser.permissions || []) as Permission[],
            isActive: !isDeactivated,
          },
        };
      }
    } catch {
      // Ignore legacy auth errors
    }

    return null;
  } catch (error) {
    console.error("[getAdminSession] Error retrieving admin session:", error);
    return null;
  }
}

/**
 * Check if the authenticated admin has a specific permission.
 * SUPER_ADMIN always has all permissions.
 */
export function hasPermission(
  user: { role: AdminRole; permissions: Permission[] },
  permission: Permission
): boolean {
  if (user.role === "SUPER_ADMIN" || user.role === "DEV_ADMIN") return true;
  if (user.permissions && user.permissions.length > 0) {
    return user.permissions.includes(permission);
  }
  // Fallback to default permissions for the role
  const defaults = getDefaultPermissions(user.role);
  return defaults.includes(permission);
}

/**
 * Require a specific permission — throws if not allowed.
 * Use in server actions and route handlers.
 */
export async function requirePermission(permission: Permission): Promise<{
  user: {
    id: string;
    name: string;
    email: string;
    role: AdminRole;
    permissions: Permission[];
    isActive: boolean;
  };
}> {
  const session = await getAdminSession();

  if (!session) {
    throw new Error("Unauthorized: Not authenticated");
  }

  if (session.isDeactivated) {
    throw new Error("Forbidden: Account has been deactivated");
  }

  if (!hasPermission(session.user, permission)) {
    throw new Error(`Forbidden: Missing permission '${permission}'`);
  }

  return { user: session.user };
}

/**
 * Require authentication only (no specific permission check).
 */
export async function requireAuth() {
  const session = await getAdminSession();
  if (!session) {
    throw new Error("Unauthorized: Not authenticated");
  }
  if (session.isDeactivated) {
    throw new Error("Forbidden: Account has been deactivated");
  }
  return { user: session.user };
}

/**
 * Get default permissions for a role.
 */
export function getDefaultPermissions(role: AdminRole): Permission[] {
  if (role === "SUPER_ADMIN" || role === "DEV_ADMIN") {
    return [...ALL_PERMISSIONS];
  }
  // Default ADMIN permissions
  return [
    "leads.view",
    "leads.update",
    "leads.change_status",
    "leads.change_priority",
    "leads.add_notes",
    "contacts.view",
    "activity_logs.view",
  ];
}
