import { NextRequest, NextResponse } from "next/server";
import { executeDatabaseBackup } from "@/lib/backup/backup-engine";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const authHeader = req.headers.get("authorization");
    const isVercelCron = req.headers.get("x-vercel-cron");
    const cronSecret = process.env.CRON_SECRET;

    // Verify secret if configured, or allow Vercel internal cron header
    if (cronSecret && authHeader !== `Bearer ${cronSecret}` && !isVercelCron) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    console.log("[Cron Backup] Starting daily automated database backup...");
    const result = await executeDatabaseBackup({
      backupType: "AUTOMATED_DAILY",
      adminName: "Daily Automated Cron Service",
    });

    console.log("[Cron Backup] Completed successfully:", result.backup.filename);
    return NextResponse.json({
      success: true,
      filename: result.backup.filename,
      recordCounts: result.recordCounts,
      checksum: result.checksum,
    });
  } catch (err: unknown) {
    console.error("[Cron Backup] Error executing automated backup:", err);
    const msg = err instanceof Error ? err.message : "Backup execution failed";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  return GET(req);
}
