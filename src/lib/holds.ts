import { db } from "@/db";
import { reUnits } from "@/db/schema";
import { and, eq, lte } from "drizzle-orm";
export async function expireHolds(conn:Pick<typeof db,"update">=db) {
  await conn
    .update(reUnits)
    .set({ status: "AVAILABLE", holdUntil: null, holdBy: null })
    .where(and(eq(reUnits.status, "HELD"), lte(reUnits.holdUntil, new Date())));
}
