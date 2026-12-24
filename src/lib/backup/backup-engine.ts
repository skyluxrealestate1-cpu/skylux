// ============================================================
// Core Database Backup & Disaster Recovery Engine
// ============================================================
import fs from "fs/promises";
import fsSync from "fs";
import path from "path";
import crypto from "crypto";
import { db } from "@/db";
import {
  businessRequests,
  leadNotes,
  activityLogs,
  notifications,
  offices,
  siteSettings,
  user,
  account,
  verification,
} from "@/db/schema";
import { sql } from "drizzle-orm";
import { createBackupRecord, markBackupRestored } from "@/db/queries/backups";
import { logActivity } from "@/db/queries/activity";
import { dispatchNotification } from "@/db/queries/notifications";

export interface BackupSnapshotData {
  version: string;
  app: string;
  timestamp: string;
  backupType: "AUTOMATED_DAILY" | "MANUAL_SUPERADMIN" | "PRE_RESTORE_SAFETY";
  tablesIncluded: string[];
  recordCounts: Record<string, number>;
  checksum?: string;
  data: {
    [key: string]: Array<Record<string, unknown>>;
    business_requests: Array<Record<string, unknown>>;
    lead_notes: Array<Record<string, unknown>>;
    activity_logs: Array<Record<string, unknown>>;
    notifications: Array<Record<string, unknown>>;
    offices: Array<Record<string, unknown>>;
    site_settings: Array<Record<string, unknown>>;
    user: Array<Record<string, unknown>>;
    account: Array<Record<string, unknown>>;
    verification: Array<Record<string, unknown>>;
  };
}

const operationalTables = [
  "re_developers",
  "re_sectors",
  "re_units",
  "hr_employees",
  "hr_attendance",
  "hr_leave_requests",
  "hr_payroll_runs",
  "hr_payslips",
  "finance_contracts",
  "deal_reviews",
  "finance_installments",
  "finance_transactions",
  "finance_commissions",
  "crm_tasks",
  "crm_campaigns",
  "skylux_settings",
  "meta_chat_sessions",
  "contact_messages",
];
const BACKUP_DIR = path.join(process.cwd(), ".backups");

/**
 * Ensure backup directory exists
 */
async function ensureBackupDir(): Promise<string> {
  if (!fsSync.existsSync(BACKUP_DIR)) {
    await fs.mkdir(BACKUP_DIR, { recursive: true });
  }
  return BACKUP_DIR;
}

/**
 * Generate a complete snapshot of all CRM tables
 */
export async function executeDatabaseBackup(options: {
  backupType: "AUTOMATED_DAILY" | "MANUAL_SUPERADMIN" | "PRE_RESTORE_SAFETY";
  createdByUserId?: string;
  adminName?: string;
}) {
  const dir = process.env.VERCEL ? "" : await ensureBackupDir();
  const timestampStr = new Date().toISOString().replace(/[:.]/g, "-");
  const filename = `skylux_backup_${options.backupType.toLowerCase()}_${timestampStr}.json`;
  const filePath = process.env.VERCEL ? "private:" + filename : path.join(dir, filename);

  // 1. Fetch data from all core CRM tables
  const {
    allLeads,
    allNotes,
    allLogs,
    allNotifications,
    allOffices,
    allSettings,
    allUsers,
    allAccounts,
    allVerifications,
    extended,
  } = await db.transaction(
    async (tx) => {
      const [
        allLeads,
        allNotes,
        allLogs,
        allNotifications,
        allOffices,
        allSettings,
        allUsers,
        allAccounts,
        allVerifications,
      ] = await Promise.all([
        tx.select().from(businessRequests),
        tx.select().from(leadNotes),
        tx.select().from(activityLogs),
        tx.select().from(notifications),
        tx.select().from(offices),
        tx.select().from(siteSettings),
        tx.select().from(user),
        tx.select().from(account),
        tx.select().from(verification),
      ]);

      const extended: Record<string, Record<string, unknown>[]> = {};
      for (const table of operationalTables) {
        const result = await tx.execute(sql`SELECT * FROM ${sql.identifier(table)}`);
        extended[table] = result.rows;
      }
      return {
        allLeads,
        allNotes,
        allLogs,
        allNotifications,
        allOffices,
        allSettings,
        allUsers,
        allAccounts,
        allVerifications,
        extended,
      };
    },
    { isolationLevel: "repeatable read", accessMode: "read only" },
  );
  const recordCounts: Record<string, number> = {
    ...Object.fromEntries(Object.entries(extended).map(([name, rows]) => [name, rows.length])),
    business_requests: allLeads.length,
    lead_notes: allNotes.length,
    activity_logs: allLogs.length,
    notifications: allNotifications.length,
    offices: allOffices.length,
    site_settings: allSettings.length,
    user: allUsers.length,
    account: allAccounts.length,
    verification: allVerifications.length,
  };

  const tablesIncluded = Object.keys(recordCounts);

  const snapshot: BackupSnapshotData = {
    version: "2.0",
    app: "skylux-real-estate",
    timestamp: new Date().toISOString(),
    backupType: options.backupType,
    tablesIncluded,
    recordCounts,
    data: {
      ...extended,
      business_requests: allLeads,
      lead_notes: allNotes,
      activity_logs: allLogs,
      notifications: allNotifications,
      offices: allOffices,
      site_settings: allSettings,
      user: allUsers,
      account: allAccounts,
      verification: allVerifications,
    },
  };

  const jsonContent = JSON.stringify(snapshot, null, 2);
  const fileSizeBytes = Buffer.byteLength(jsonContent, "utf8");
  const checksum = crypto.createHash("sha256").update(jsonContent).digest("hex");

  snapshot.checksum = checksum;

  // 2. Write file to disk
  if (process.env.VERCEL) {
    const { supabaseAdmin } = await import("@/lib/supabase");
    const storage = supabaseAdmin.storage;
    const bucket = "skylux-private-backups";
    let { data } = await storage.getBucket(bucket);
    if (!data) {
      await storage.createBucket(bucket, { public: false });
      data = (await storage.getBucket(bucket)).data;
    }
    if (!data || data.public) throw new Error("Private backup storage unavailable");
    const { error } = await storage
      .from(bucket)
      .upload(filename, Buffer.from(JSON.stringify(snapshot, null, 2)), {
        contentType: "application/json",
        upsert: false,
      });
    if (error) throw error;
  } else await fs.writeFile(filePath, JSON.stringify(snapshot, null, 2), { encoding: "utf8", mode: 0o600 });

  // 3. Store record in database_backups
  const backupRecord = await createBackupRecord({
    filename,
    storagePath: filePath,
    fileSizeBytes,
    backupType: options.backupType,
    status: "COMPLETED",
    tablesIncluded,
    recordCounts,
    checksum,
    createdBy: options.createdByUserId || null,
  });

  // 4. Log in Super Admin audit trail
  if (options.createdByUserId) {
    await logActivity({
      adminId: options.createdByUserId,
      action: "database.backup_created",
      metadata: {
        backupId: backupRecord.id,
        filename,
        backupType: options.backupType,
        recordCounts,
        fileSizeBytes,
        checksum: checksum.slice(0, 12),
      },
    });
  }

  // 5. If manual or automated, dispatch notification strictly to Dev Admin (hidden from Super Admins)
  if (options.backupType !== "PRE_RESTORE_SAFETY") {
    const totalRecords = Object.values(recordCounts).reduce((a, b) => a + b, 0);
    await dispatchNotification({
      type: "STATUS_CHANGED",
      actorId: options.createdByUserId || null,
      targetUserIds: [],
      titleEn:
        options.backupType === "AUTOMATED_DAILY"
          ? "Automated Daily Backup Complete"
          : "Manual Backup Snapshot Created",
      titleAr:
        options.backupType === "AUTOMATED_DAILY"
          ? "اكتمل النسخ الاحتياطي اليومي التلقائي"
          : "تم إنشاء نقطة استعادة يدوية",
      messageEn: `${options.adminName || "System"} generated a backup snapshot with ${totalRecords} total records (${recordCounts.business_requests} leads, ${recordCounts.lead_notes} notes).`,
      messageAr: `تم إنشاء نسخة احتياطية تتضمن ${totalRecords} سجلاً إجمالياً (${recordCounts.business_requests} عميلاً، و ${recordCounts.lead_notes} ملاحظة).`,
      link: "/admin/settings?tab=backups",
      includeSuperAdmins: false,
      includeDevAdmin: true,
    });
  }

  return {
    success: true,
    backup: backupRecord,
    recordCounts,
    checksum,
    filePath,
  };
}

/**
 * Restore database from a snapshot with complete atomicity
 */
export async function executeDatabaseRestore(options: {
  snapshotData: BackupSnapshotData;
  backupId?: number;
  restoredByUserId: string;
  adminName?: string;
}) {
  const { snapshotData, backupId, restoredByUserId, adminName } = options;
  const { checksum, ...body } = snapshotData;
  if (
    !checksum ||
    checksum !==
      crypto
        .createHash("sha256")
        .update(JSON.stringify(body, null, 2))
        .digest("hex")
  )
    throw new Error("Snapshot checksum mismatch");
  for (const [key, rows] of Object.entries(snapshotData.data)) {
    if (!Array.isArray(rows) || snapshotData.recordCounts[key] !== rows.length)
      throw new Error("Invalid snapshot counts");
    for (const row of rows)
      for (const [field, value] of Object.entries(row)) {
        if (field.endsWith("At") && typeof value === "string" && /^\d{4}-\d{2}-\d{2}T/.test(value))
          row[field] = new Date(value);
      }
  }

  if (!snapshotData.data || !snapshotData.recordCounts) {
    throw new Error("Invalid backup snapshot format: missing table data.");
  }

  const requiredTables = [
    ...operationalTables,
    "lead_notes",
    "notifications",
    "business_requests",
    "offices",
    "site_settings",
    "activity_logs",
  ];
  if (
    snapshotData.app !== "skylux-real-estate" ||
    requiredTables.some((t) => !Array.isArray(snapshotData.data[t]))
  )
    throw Error("Incomplete backup. Use a matching schema and complete SkyLux snapshot.");
  // 1. Create safety snapshot of CURRENT state before wiping/restoring
  console.log("[executeDatabaseRestore] Taking pre-restore safety snapshot...");
  const safetyBackup = await executeDatabaseBackup({
    backupType: "PRE_RESTORE_SAFETY",
    createdByUserId: restoredByUserId,
    adminName: "Safety Rollback Service",
  });
  console.log("[executeDatabaseRestore] Safety snapshot saved:", safetyBackup.backup.filename);

  // 2. Execute restoration inside an atomic database transaction
  await db.transaction(async (tx) => {
    // Delete in reverse foreign key order
    console.log("[executeDatabaseRestore] Clearing existing operational tables...");
    // Credentials, sessions and audit history stay in place.
    for (const name of [...operationalTables].reverse())
      await tx.execute(sql`DELETE FROM ${sql.identifier(name)}`);
    await tx.delete(leadNotes);
    await tx.delete(notifications);
    // Preserve audit history including actions after this snapshot.
    await tx.delete(businessRequests);
    await tx.delete(offices);
    await tx.delete(siteSettings);

    // If snapshot contains offices
    if (snapshotData.data.offices && snapshotData.data.offices.length > 0) {
      console.log(`[executeDatabaseRestore] Restoring ${snapshotData.data.offices.length} offices...`);
      await tx.insert(offices).values(snapshotData.data.offices as (typeof offices.$inferInsert)[]);
    }

    // If snapshot contains site settings
    if (snapshotData.data.site_settings && snapshotData.data.site_settings.length > 0) {
      console.log(`[executeDatabaseRestore] Restoring ${snapshotData.data.site_settings.length} site settings...`);
      await tx
        .insert(siteSettings)
        .values(snapshotData.data.site_settings as (typeof siteSettings.$inferInsert)[]);
    }

    // If snapshot contains business requests (leads)
    if (snapshotData.data.business_requests && snapshotData.data.business_requests.length > 0) {
      console.log(`[executeDatabaseRestore] Restoring ${snapshotData.data.business_requests.length} leads...`);
      // Insert in chunks of 100 to avoid query size limits
      const chunkSize = 100;
      for (let i = 0; i < snapshotData.data.business_requests.length; i += chunkSize) {
        const chunk = snapshotData.data.business_requests.slice(i, i + chunkSize);
        await tx.insert(businessRequests).values(chunk as (typeof businessRequests.$inferInsert)[]);
      }
    }

    // If snapshot contains lead notes
    if (snapshotData.data.lead_notes && snapshotData.data.lead_notes.length > 0) {
      console.log(`[executeDatabaseRestore] Restoring ${snapshotData.data.lead_notes.length} lead notes...`);
      const chunkSize = 100;
      for (let i = 0; i < snapshotData.data.lead_notes.length; i += chunkSize) {
        const chunk = snapshotData.data.lead_notes.slice(i, i + chunkSize);
        await tx.insert(leadNotes).values(chunk as (typeof leadNotes.$inferInsert)[]);
      }
    }

    // If snapshot contains notifications
    if (snapshotData.data.notifications && snapshotData.data.notifications.length > 0) {
      console.log(`[executeDatabaseRestore] Restoring ${snapshotData.data.notifications.length} notifications...`);
      const chunkSize = 100;
      for (let i = 0; i < snapshotData.data.notifications.length; i += chunkSize) {
        const chunk = snapshotData.data.notifications.slice(i, i + chunkSize);
        await tx.insert(notifications).values(chunk as (typeof notifications.$inferInsert)[]);
      }
    }

    // If snapshot contains activity logs
    if (snapshotData.data.activity_logs && snapshotData.data.activity_logs.length > 0) {
      console.log(`[executeDatabaseRestore] Restoring ${snapshotData.data.activity_logs.length} activity logs...`);
      const chunkSize = 100;
      for (let i = 0; i < snapshotData.data.activity_logs.length; i += chunkSize) {
        const chunk = snapshotData.data.activity_logs.slice(i, i + chunkSize);
        await tx
          .insert(activityLogs)
          .values(chunk as (typeof activityLogs.$inferInsert)[])
          .onConflictDoNothing();
      }
    }

    for (const name of operationalTables) {
      const rows = snapshotData.data[name];
      const table = sql.identifier(name);
      for (let offset = 0; offset < rows.length; offset += 100) {
        await tx.execute(
          sql`INSERT INTO ${table} SELECT * FROM jsonb_populate_recordset(null::${table},${JSON.stringify(rows.slice(offset, offset + 100))}::jsonb)`,
        );
      }
      const count = await tx.execute(sql`SELECT count(*) AS n FROM ${table}`);
      if (Number(count.rows[0].n) !== rows.length) throw Error("Restore count mismatch: " + name);
    }
    for (const name of requiredTables) {
      const seq = await tx.execute(
        sql`SELECT pg_get_serial_sequence(${name},'id') AS name WHERE EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name=${name} AND column_name='id')`,
      );
      const sequence = seq.rows[0]?.name;
      if (typeof sequence === "string") {
        const table = sql.identifier(name);
        await tx.execute(
          sql`SELECT setval(${sequence}::regclass,greatest(coalesce(max(id),1),coalesce(pg_sequence_last_value(${sequence}::regclass),1)),true) FROM ${table}`,
        );
      }
    }
  });

  // 3. Update backup status in database_backups if backupId provided
  if (backupId) {
    await markBackupRestored(backupId, restoredByUserId);
  }

  // 4. Log critical audit record
  await logActivity({
    adminId: restoredByUserId,
    action: "database.restore_executed",
    metadata: {
      backupId: backupId || null,
      snapshotTimestamp: snapshotData.timestamp,
      recordCounts: snapshotData.recordCounts,
      safetyRollbackId: safetyBackup.backup.id,
    },
  });

  // 5. Dispatch emergency alert strictly to Dev Admin (hidden from Super Admins)
  await dispatchNotification({
    type: "STATUS_CHANGED",
    actorId: restoredByUserId,
    targetUserIds: [],
    titleEn: "CRITICAL: Database Restored from Snapshot",
    titleAr: "تنبيه هام: تم استعادة قاعدة البيانات من نقطة استعادة",
    messageEn: `Dev Admin ${adminName || "User"} restored the database to snapshot from ${new Date(snapshotData.timestamp).toLocaleString("en-US")}. A safety rollback snapshot was preserved (ID: #${safetyBackup.backup.id}).`,
    messageAr: `قام المطور ${adminName || "المستخدم"} باستعادة قاعدة البيانات إلى النسخة المحفوظة بتاريخ ${new Date(snapshotData.timestamp).toLocaleString("ar-EG")}. تم حفظ نسخة تراجع أمان بالمعرف (ID: #${safetyBackup.backup.id}).`,
    link: "/admin/settings?tab=backups",
    includeSuperAdmins: false,
    includeDevAdmin: true,
  });

  return {
    success: true,
    safetyRollbackId: safetyBackup.backup.id,
    restoredCounts: snapshotData.recordCounts,
  };
}

export async function readBackupFile(pathname: string) {
  if (!pathname.startsWith("private:")) return fs.readFile(pathname, "utf8");
  const { supabaseAdmin } = await import("@/lib/supabase");
  const { data, error } = await supabaseAdmin.storage.from("skylux-private-backups").download(pathname.slice(8));
  if (error || !data) throw new Error("Backup unavailable");
  return data.text();
}
