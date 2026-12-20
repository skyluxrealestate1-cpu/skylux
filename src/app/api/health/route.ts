import { db } from "@/db";
import { sql } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET() {
  const timestamp = new Date().toISOString();
  try {
    await db.execute(sql`select 1`);
    return Response.json({
      status: "healthy",
      database: "connected",
      timestamp,
    });
  } catch {
    return Response.json(
      {
        status: "degraded",
        database: "disconnected",
        timestamp,
      },
      { status: 503 }
    );
  }
}
