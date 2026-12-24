import { db } from "@/db";
import { sql } from "drizzle-orm";
// Manual invocation only. Supabase schedules the same function directly.
export const dynamic = "force-dynamic";
export async function GET(req: Request) {
  if (!process.env.CRON_SECRET || req.headers.get("authorization") !== "Bearer " + process.env.CRON_SECRET)
    return new Response(null, { status: 401 });
  const result = await db.execute(sql`select skylux_internal.run_operations() as counts`);
  return Response.json({ ok: true, counts: result.rows[0].counts });
}
