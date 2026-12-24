"use server";
import { db } from "@/db";
import { reDevelopers, reUnits, reSectors, activityLogs } from "@/db/schema";
import { eq } from "drizzle-orm";
import { getAdminSession } from "@/lib/auth/permissions";
import { normalizeSkyLuxRole } from "@/lib/rbac-shared";
import {validateMedia} from "@/lib/inventory-media";
import { revalidatePath } from "next/cache";
export async function saveMedia(id: number, kind: "developer" | "sector" | "photos" | "plan", urls: string[]) {
  const session = await getAdminSession();
  if (!session || session.isDeactivated || !["ADMIN", "MANAGER"].includes(normalizeSkyLuxRole(session.user.role))) throw Error("Forbidden");
  validateMedia(kind,urls);
  await db.transaction(async (tx) => {
    if (kind === "sector")
      await tx
        .update(reSectors)
        .set({ coverImage: urls[0] || null })
        .where(eq(reSectors.id, id));
    else if (kind === "developer")
      await tx
        .update(reDevelopers)
        .set({ coverImage: urls[0] || "" })
        .where(eq(reDevelopers.id, id));
    else
      await tx
        .update(reUnits)
        .set(kind === "photos" ? { photos: urls } : { floorPlanUrl: urls[0] || null })
        .where(eq(reUnits.id, id));
    await tx
      .insert(activityLogs)
      .values({
        adminId: session.user.id,
        action: "inventory.media_updated",
        metadata: { kind, id, count: urls.length },
      });
  });
  revalidatePath("/admin/units");
  revalidatePath("/admin/inventory");
}
export async function holdUnit(id: number, minutes: number) {
  const session = await getAdminSession();
  if (!session || session.isDeactivated || !["ADMIN", "SALES", "MANAGER"].includes(normalizeSkyLuxRole(session.user.role)))
    throw Error("Forbidden");
  if (!Number.isInteger(minutes) || minutes < 1 || minutes > 1440) throw Error("Invalid duration");
  const { and } = await import("drizzle-orm");
  await db.transaction(async (tx) => {
    const [unit] = await tx
      .update(reUnits)
      .set({ status: "HELD", holdUntil: new Date(Date.now() + minutes * 60000), holdBy: session.user.id })
      .where(and(eq(reUnits.id, id), eq(reUnits.status, "AVAILABLE")))
      .returning();
    if (!unit) throw Error("Unit unavailable");
    await tx
      .insert(activityLogs)
      .values({ adminId: session.user.id, action: "inventory.held", metadata: { id, minutes } });
  });
  revalidatePath("/admin/inventory");
}
