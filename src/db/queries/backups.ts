// ============================================================
// DB Queries — Database Backups & Restore Points
// ============================================================
import { db } from "@/db";
import { databaseBackups, user } from "@/db/schema";
import { eq, desc } from "drizzle-orm";

export type DatabaseBackup = typeof databaseBackups.$inferSelect;
export type NewDatabaseBackup = typeof databaseBackups.$inferInsert;

export interface DatabaseBackupWithCreator extends DatabaseBackup {
  creatorName: string | null;
  creatorEmail: string | null;
}

/**
 * Get all backups sorted by createdAt descending
 */
export async function getRecentBackups(limit: number = 30): Promise<DatabaseBackupWithCreator[]> {
  const rows = await db
    .select({
      id: databaseBackups.id,
      filename: databaseBackups.filename,
      storagePath: databaseBackups.storagePath,
      fileSizeBytes: databaseBackups.fileSizeBytes,
      backupType: databaseBackups.backupType,
      status: databaseBackups.status,
      tablesIncluded: databaseBackups.tablesIncluded,
      recordCounts: databaseBackups.recordCounts,
      checksum: databaseBackups.checksum,
      createdBy: databaseBackups.createdBy,
      createdAt: databaseBackups.createdAt,
      restoredAt: databaseBackups.restoredAt,
      restoredBy: databaseBackups.restoredBy,
      creatorName: user.name,
      creatorEmail: user.email,
    })
    .from(databaseBackups)
    .leftJoin(user, eq(databaseBackups.createdBy, user.id))
    .orderBy(desc(databaseBackups.createdAt))
    .limit(limit);

  return rows;
}

/**
 * Get single backup by ID
 */
export async function getBackupById(id: number): Promise<DatabaseBackup | null> {
  const [found] = await db
    .select()
    .from(databaseBackups)
    .where(eq(databaseBackups.id, id));
  return found || null;
}

/**
 * Record a new backup in the database
 */
export async function createBackupRecord(data: NewDatabaseBackup) {
  const [created] = await db
    .insert(databaseBackups)
    .values(data)
    .returning();
  return created;
}

/**
 * Update backup status when restored
 */
export async function markBackupRestored(id: number, restoredBy: string) {
  const [updated] = await db
    .update(databaseBackups)
    .set({
      status: "RESTORED",
      restoredAt: new Date(),
      restoredBy,
    })
    .where(eq(databaseBackups.id, id))
    .returning();
  return updated || null;
}

/**
 * Delete backup record
 */
export async function deleteBackupRecord(id: number) {
  const [deleted] = await db
    .delete(databaseBackups)
    .where(eq(databaseBackups.id, id))
    .returning();
  return deleted || null;
}
