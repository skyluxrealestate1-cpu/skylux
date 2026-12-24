"use server";

// ============================================================
// Server Actions — Database Backups & Disaster Recovery
// ============================================================
import { revalidatePath } from "next/cache";
import { getAdminSession } from "@/lib/auth/permissions";
import { db } from "@/db";
import { account, user } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { getRecentBackups, getBackupById, DatabaseBackupWithCreator } from "@/db/queries/backups";
import { readBackupFile,executeDatabaseBackup, executeDatabaseRestore, BackupSnapshotData } from "@/lib/backup/backup-engine";
import fs from "fs/promises";
import fsSync from "fs";
import { createClient } from "@supabase/supabase-js";

export interface ActionResult<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}

/**
 * Verify current Super Admin password
 */
export async function verifySuperAdminPassword(password: string): Promise<{ valid: boolean; error?: string }> {
  const session = await getAdminSession();
  if (!session || session.isDeactivated || !["ADMIN","SUPER_ADMIN","DEV_ADMIN"].includes(session.user.role)) {
    return { valid: false, error: "Unauthorized: Dev Administrator privileges required." };
  }

  if (!password || password.trim().length === 0) {
    return { valid: false, error: "Password is required." };
  }

  const userId = session.user.id;
  const userEmail = session.user.email;

  // 1. Try checking Better Auth account table
  try {
    const [acc] = await db
      .select()
      .from(account)
      .where(and(eq(account.userId, userId), eq(account.providerId, "credential")));

    if (acc && acc.password) {
      const { verifyPassword } = await import("better-auth/crypto");
      const isValid = await verifyPassword({
        hash: acc.password,
        password: password.trim(),
      });
      if (isValid) return { valid: true };
    }
  } catch (err) {
    console.warn("[verifySuperAdminPassword] Better-auth check error:", err);
  }

  // 2. Try checking via Supabase Auth
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseAnon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (supabaseUrl && supabaseAnon && userEmail) {
      const sb = createClient(supabaseUrl, supabaseAnon);
      const { data, error } = await sb.auth.signInWithPassword({
        email: userEmail,
        password: password.trim(),
      });
      if (!error && data.user) {
        return { valid: true };
      }
    }
  } catch (err) {
    console.warn("[verifySuperAdminPassword] Supabase check error:", err);
  }

  // 3. Fallback: Check against INITIAL_ADMIN_PASSWORD if set
  if (session.user.role==="DEV_ADMIN" && process.env.INITIAL_ADMIN_PASSWORD && password.trim() === process.env.INITIAL_ADMIN_PASSWORD.trim()) {
    return { valid: true };
  }

  return { valid: false, error: "Incorrect password. Verification failed." };
}

/**
 * Fetch all backups list
 */
export async function getBackupsListAction(): Promise<ActionResult<DatabaseBackupWithCreator[]>> {
  try {
    const session = await getAdminSession();
    if (!session || session.isDeactivated || !["ADMIN","SUPER_ADMIN","DEV_ADMIN"].includes(session.user.role)) {
      return { success: false, error: "Unauthorized: Only Dev Admin can view backups." };
    }

    const backups = await getRecentBackups(50);
    return { success: true, data: backups };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to fetch backups list";
    return { success: false, error: msg };
  }
}

/**
 * Create a manual on-demand backup snapshot
 */
export async function createManualBackupAction(password: string): Promise<ActionResult> {
  try {
    const session = await getAdminSession();
    if (!session || session.isDeactivated || !["ADMIN","SUPER_ADMIN","DEV_ADMIN"].includes(session.user.role)) {
      return { success: false, error: "Unauthorized: Only Dev Admin can create backups." };
    }

    // Verify Super Admin password
    const pwdCheck = await verifySuperAdminPassword(password);
    if (!pwdCheck.valid) {
      return { success: false, error: pwdCheck.error || "Password verification failed." };
    }

    const result = await executeDatabaseBackup({
      backupType: "MANUAL_SUPERADMIN",
      createdByUserId: session.user.id,
      adminName: session.user.name,
    });

    revalidatePath("/admin/settings");
    return { success: true, data: result };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to generate database backup";
    return { success: false, error: msg };
  }
}

/**
 * Download a backup snapshot JSON file
 */
export async function downloadBackupAction(
  backupId: number,
  password: string
): Promise<ActionResult<{ filename: string; jsonContent: string }>> {
  try {
    const session = await getAdminSession();
    if (!session || session.isDeactivated || !["ADMIN","SUPER_ADMIN","DEV_ADMIN"].includes(session.user.role)) {
      return { success: false, error: "Unauthorized: Only Dev Admin can download backups." };
    }

    const pwdCheck = await verifySuperAdminPassword(password);
    if (!pwdCheck.valid) {
      return { success: false, error: pwdCheck.error || "Password verification failed." };
    }

    const backup = await getBackupById(backupId);
    if (!backup) {
      return { success: false, error: "Backup record not found." };
    }

    if (!backup.storagePath.startsWith("private:")&&!fsSync.existsSync(backup.storagePath)) {
      return { success: false, error: "Backup file no longer exists on storage." };
    }

    const jsonContent = await readBackupFile(backup.storagePath);
    return {
      success: true,
      data: {
        filename: backup.filename,
        jsonContent,
      },
    };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to read backup file";
    return { success: false, error: msg };
  }
}

/**
 * Restore database to a selected backup point
 */
export async function restoreBackupAction(data: {
  backupId: number;
  password: string;
  confirmationPhrase: string;
}): Promise<ActionResult> {
  try {
    const session = await getAdminSession();
    if (!session || session.isDeactivated || !["ADMIN","SUPER_ADMIN","DEV_ADMIN"].includes(session.user.role)) {
      return { success: false, error: "Unauthorized: Only Dev Admin can restore database." };
    }

    // Verify Password
    const pwdCheck = await verifySuperAdminPassword(data.password);
    if (!pwdCheck.valid) {
      return { success: false, error: pwdCheck.error || "Password verification failed." };
    }

    // Verify confirmation phrase
    if (data.confirmationPhrase.trim().toUpperCase() !== "RESTORE DATABASE") {
      return {
        success: false,
        error: "Confirmation phrase does not match. You must type 'RESTORE DATABASE'.",
      };
    }

    const backup = await getBackupById(data.backupId);
    if (!backup) {
      return { success: false, error: "Backup record not found." };
    }

    if (!backup.storagePath.startsWith("private:")&&!fsSync.existsSync(backup.storagePath)) {
      return { success: false, error: "Backup snapshot file not found on storage." };
    }

    const rawContent = await readBackupFile(backup.storagePath);
    const snapshotData = JSON.parse(rawContent) as BackupSnapshotData;

    const result = await executeDatabaseRestore({
      snapshotData,
      backupId: backup.id,
      restoredByUserId: session.user.id,
      adminName: session.user.name,
    });

    revalidatePath("/admin/settings");
    revalidatePath("/admin/leads");
    return { success: true, data: result };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Database restore failed";
    return { success: false, error: msg };
  }
}
