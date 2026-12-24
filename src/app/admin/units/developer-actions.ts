"use server";

import { revalidatePath } from "next/cache";
import { validateMedia } from "@/lib/inventory-media";
import { db } from "@/db";
import {
  reDevelopers,
  financeContracts,
  reSectors,
  reUnits,
  activityLogs,
  type SectorPaymentPlan,
} from "@/db/schema";
import { and, eq, ne } from "drizzle-orm";
import { getAdminSession } from "@/lib/auth/permissions";

async function requireAnyStaff() {
  const session = await getAdminSession();
  if (!session || session.isDeactivated) throw new Error("Unauthorized");
  return session;
}

async function requireSuperAdmin() {
  const session = await requireAnyStaff();
  const isSuper = ["ADMIN", "MANAGER", "SUPER_ADMIN", "DEV_ADMIN"].includes(session.user.role);
  if (!isSuper) throw new Error("Only Super Admin can manage developers and sectors.");
  return session;
}

export async function createDeveloperAction(input: {
  nameEn: string;
  nameAr: string;
  locationEn: string;
  locationAr: string;
  commissionRate: string;
  coverImage?: string;
}) {
  try {
    const session = await requireSuperAdmin();
    const rate = Number(input.commissionRate);
    if (!input.commissionRate?.trim() || !Number.isFinite(rate) || rate < 0 || rate > 100)
      throw Error("Enter a commission percentage between 0 and 100");
    const baseSlug = input.nameEn
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    const slug = `${baseSlug || "dev"}-${Date.now().toString().slice(-4)}`;
    const initials = input.nameEn
      .trim()
      .split(/\s+/)
      .map((w) => w[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();

    const [created] = await db
      .insert(reDevelopers)
      .values({
        slug,
        commissionRate: rate.toFixed(2),
        nameEn: input.nameEn.trim(),
        nameAr: (input.nameAr || input.nameEn).trim(),
        logoInitials: initials || "RE",
        locationEn: (input.locationEn || "New Cairo & North Coast").trim(),
        locationAr: (input.locationAr || "القاهرة الجديدة والساحل الشمالي").trim(),
        coverImage:
          input.coverImage?.trim() ||
          "https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&w=1200&q=80",
      })
      .returning();

    await db.insert(activityLogs).values({
      adminId: session.user.id,
      action: "developer.created",
      metadata: { developerId: created.id, nameEn: created.nameEn },
    });

    revalidatePath("/admin/units");
    return { success: true, data: created };
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : "Failed to add developer" };
  }
}

const DEFAULT_PAYMENT_PLANS: SectorPaymentPlan[] = [
  {
    id: "plan-1",
    labelEn: "10% Down Payment • 7 Years Quarterly",
    labelAr: "مقدم 10% • تقسيط 7 سنوات ربع سنوي",
    downPaymentPercent: 10,
    years: 7,
    frequency: "QUARTERLY",
    discountPercent: 0,
  },
];

function sanitizePaymentPlans(plans?: SectorPaymentPlan[]): SectorPaymentPlan[] {
  if (!plans || plans.length === 0) return DEFAULT_PAYMENT_PLANS;
  const cleaned = plans
    .filter((p) => p && (p.labelEn?.trim() || p.labelAr?.trim()))
    .map((p, idx) => {
      const freq = p.frequency || "QUARTERLY";
      const dp = Math.min(100, Math.max(0, Number(p.downPaymentPercent ?? 10)));
      const years = freq === "CASH" ? 0 : Math.min(15, Math.max(1, Number(p.years ?? 7)));
      const disc = Math.min(50, Math.max(0, Number(p.discountPercent ?? 0)));
      const fallbackEn =
        freq === "CASH"
          ? `Full Cash${disc > 0 ? ` (${disc}% Off)` : ""}`
          : `${dp}% Down • ${years}Y ${freq.replace("_", " ")}`;
      const fallbackAr =
        freq === "CASH" ? `كاش كامل${disc > 0 ? ` (خصم ${disc}%)` : ""}` : `مقدم ${dp}% • ${years} سنوات`;
      return {
        id: p.id || `plan-${idx + 1}`,
        labelEn: p.labelEn?.trim() || fallbackEn,
        labelAr: p.labelAr?.trim() || p.labelEn?.trim() || fallbackAr,
        downPaymentPercent: dp,
        years,
        frequency: freq,
        discountPercent: disc,
      };
    });
  return cleaned.length > 0 ? cleaned : DEFAULT_PAYMENT_PLANS;
}

export async function createSectorWithUnitsAction(input: {
  developerId: number;
  nameEn: string;
  nameAr: string;
  unitPrefix: string;
  numberOfApartments: number;
  avgPrice: number;
  avgAreaSqm: number;
  paymentPlans?: SectorPaymentPlan[];
}) {
  try {
    const session = await requireSuperAdmin();
    const count = Math.min(120, Math.max(1, Math.floor(Number(input.numberOfApartments || 12))));
    const prefix = (input.unitPrefix || "APT").trim().toUpperCase().slice(0, 6);
    const avgPrice = Number(input.avgPrice);
    if (!Number.isFinite(avgPrice) || avgPrice <= 0) throw Error("Enter a positive price");
    const avgArea = Math.max(40, Number(input.avgAreaSqm || 160));
    const paymentPlans = sanitizePaymentPlans(input.paymentPlans);

    const [sector] = await db
      .insert(reSectors)
      .values({
        developerId: input.developerId,
        nameEn: input.nameEn.trim(),
        nameAr: (input.nameAr || input.nameEn).trim(),
        unitPrefix: prefix,
        totalUnits: count,
        avgPrice: avgPrice.toFixed(2),
        avgAreaSqm: avgArea,
        paymentPlans,
      })
      .returning();

    // Auto-generate apartment units (4 units per floor)
    const unitRows = Array.from({ length: count }, (_, idx) => {
      const floor = Math.floor(idx / 4) + 1;
      const unitOnFloor = (idx % 4) + 1;
      const num = floor * 100 + unitOnFloor;
      const areaVariant = avgArea + (unitOnFloor - 2) * 10;
      const priceVariant = Math.round(avgPrice * (areaVariant / avgArea));
      return {
        developerId: input.developerId,
        sectorId: sector.id,
        unitCode: `${prefix}-${num}`,
        unitNumber: idx + 1,
        floor,
        areaSqm: Math.max(45, areaVariant),
        price: priceVariant.toFixed(2),
        status: "AVAILABLE",
      };
    });

    await db.insert(reUnits).values(unitRows);

    await db.insert(activityLogs).values({
      adminId: session.user.id,
      action: "sector.created",
      metadata: {
        developerId: input.developerId,
        sectorName: sector.nameEn,
        apartmentsGenerated: count,
        paymentPlansCount: paymentPlans.length,
      },
    });

    revalidatePath("/admin/units");
    return { success: true, data: sector };
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : "Failed to add sector" };
  }
}

export async function updateSectorPaymentPlansAction(input: {
  sectorId: number;
  paymentPlans: SectorPaymentPlan[];
}) {
  try {
    await requireSuperAdmin();
    const cleaned = sanitizePaymentPlans(input.paymentPlans);
    await db.update(reSectors).set({ paymentPlans: cleaned }).where(eq(reSectors.id, input.sectorId));

    revalidatePath("/admin/units");
    return { success: true, data: cleaned };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to update payment plans",
    };
  }
}

export async function addUnitsToSectorAction(input: {
  photos?: string[];
  floorPlanUrl?: string;
  sectorId: number;
  mode: "BULK" | "SINGLE";
  count?: number;
  avgPrice?: number;
  avgAreaSqm?: number;
  unitCode?: string;
  floor?: number;
  areaSqm?: number;
  price?: number;
}) {
  try {
    const session = await requireSuperAdmin();
    const media = { photos: input.photos ?? [], floorPlanUrl: input.floorPlanUrl || null };
    validateMedia("photos", media.photos);
    validateMedia("plan", media.floorPlanUrl ? [media.floorPlanUrl] : []);
    const [sector] = await db.select().from(reSectors).where(eq(reSectors.id, input.sectorId)).limit(1);

    if (!sector) {
      return { success: false, error: "Sector not found." };
    }

    const existing = await db.select().from(reUnits).where(eq(reUnits.sectorId, input.sectorId));

    const existingCodes = new Set(existing.map((u) => u.unitCode.toUpperCase()));
    const maxUnitNumber = existing.reduce((max, u) => Math.max(max, u.unitNumber), 0);

    let addedCount = 0;

    if (input.mode === "SINGLE") {
      const desiredCode = (input.unitCode || `${sector.unitPrefix}-${maxUnitNumber + 1}`).trim().toUpperCase();
      if (existingCodes.has(desiredCode)) {
        return {
          success: false,
          error: `Unit code "${desiredCode}" already exists in this sector.`,
        };
      }
      const areaSqm = Math.max(30, Number(input.areaSqm || sector.avgAreaSqm));
      const price = Number(input.price || sector.avgPrice);
      const floor = Math.max(0, Math.floor(Number(input.floor ?? 1)));

      await db.insert(reUnits).values({
        ...media,
        developerId: sector.developerId,
        sectorId: sector.id,
        unitCode: desiredCode,
        unitNumber: maxUnitNumber + 1,
        floor,
        areaSqm,
        price: price.toFixed(2),
        status: "AVAILABLE",
      });
      addedCount = 1;
    } else {
      const count = Math.min(100, Math.max(1, Math.floor(Number(input.count || 4))));
      const avgPrice = Number(input.avgPrice || sector.avgPrice);
      if (!Number.isFinite(avgPrice) || avgPrice <= 0) throw Error("Enter a positive price");
      const avgArea = Math.max(40, Number(input.avgAreaSqm || sector.avgAreaSqm || 160));

      const unitRows = Array.from({ length: count }, (_, offset) => {
        const idx = maxUnitNumber + offset;
        const floor = Math.floor(idx / 4) + 1;
        const unitOnFloor = (idx % 4) + 1;
        const num = floor * 100 + unitOnFloor;
        let candidateCode = `${sector.unitPrefix}-${num}`;
        let suffix = 1;
        while (existingCodes.has(candidateCode.toUpperCase())) {
          candidateCode = `${sector.unitPrefix}-${num}-${suffix}`;
          suffix += 1;
        }
        existingCodes.add(candidateCode.toUpperCase());

        const areaVariant = Math.max(45, avgArea + (unitOnFloor - 2) * 10);
        const priceVariant = Math.round(avgPrice * (areaVariant / avgArea));
        return {
          ...media,
          developerId: sector.developerId,
          sectorId: sector.id,
          unitCode: candidateCode,
          unitNumber: idx + 1,
          floor,
          areaSqm: areaVariant,
          price: priceVariant.toFixed(2),
          status: "AVAILABLE",
        };
      });

      await db.insert(reUnits).values(unitRows);
      addedCount = unitRows.length;
    }

    await db
      .update(reSectors)
      .set({ totalUnits: existing.length + addedCount })
      .where(eq(reSectors.id, sector.id));

    await db.insert(activityLogs).values({
      adminId: session.user.id,
      action: "sector.units_added",
      metadata: {
        sectorId: sector.id,
        sectorName: sector.nameEn,
        mode: input.mode,
        addedCount,
      },
    });

    revalidatePath("/admin/units");
    return { success: true, addedCount };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to add apartments to sector",
    };
  }
}

export async function deleteSectorAction(sectorId: number) {
  try {
    const { user } = await requireSuperAdmin();
    if (user.role === "MANAGER") throw new Error("Admin required");
    await db.transaction(async (tx) => {
      const units = await tx.select().from(reUnits).where(eq(reUnits.sectorId, sectorId)).for("update");
      if (units.some((u) => u.status !== "AVAILABLE")) throw Error("Cannot delete unavailable units");
      const [linked] = await tx
        .select({ id: financeContracts.id })
        .from(financeContracts)
        .innerJoin(reUnits, eq(financeContracts.unitId, reUnits.id))
        .where(eq(reUnits.sectorId, sectorId))
        .limit(1);
      if (linked) throw Error("Inventory is linked to a contract");
      await tx.delete(reUnits).where(eq(reUnits.sectorId, sectorId));
      await tx.delete(reSectors).where(eq(reSectors.id, sectorId));
      await tx
        .insert(activityLogs)
        .values({ adminId: user.id, action: "inventory.deleted", metadata: { sectorId, units: units.length } });
    });
    revalidatePath("/admin/units");
    return { success: true };
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : "Failed to delete sector" };
  }
}

export async function deleteDeveloperAction(developerId: number) {
  try {
    const { user } = await requireSuperAdmin();
    if (user.role === "MANAGER") throw new Error("Admin required");
    await db.transaction(async (tx) => {
      const units = await tx.select().from(reUnits).where(eq(reUnits.developerId, developerId)).for("update");
      if (units.some((u) => u.status !== "AVAILABLE")) throw Error("Cannot delete unavailable units");
      const [linked] = await tx
        .select({ id: financeContracts.id })
        .from(financeContracts)
        .innerJoin(reUnits, eq(financeContracts.unitId, reUnits.id))
        .where(eq(reUnits.developerId, developerId))
        .limit(1);
      if (linked) throw Error("Inventory is linked to a contract");
      await tx.delete(reUnits).where(eq(reUnits.developerId, developerId));
      await tx.delete(reSectors).where(eq(reSectors.developerId, developerId));
      await tx.delete(reDevelopers).where(eq(reDevelopers.id, developerId));
      await tx
        .insert(activityLogs)
        .values({ adminId: user.id, action: "inventory.deleted", metadata: { developerId, units: units.length } });
    });
    revalidatePath("/admin/units");
    return { success: true };
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : "Failed to delete developer" };
  }
}

/**
 * Available to BOTH Sales Agents & Super Admins!
 * Marks an apartment unit as SOLD (turns RED globally for every user).
 */
export async function markUnitSoldAction(input: {
  unitId: number;
  buyerName?: string;
  selectedPaymentPlan?: string;
}) {
  try {
    const session = await requireSuperAdmin();
    const [unit] = await db.select().from(reUnits).where(eq(reUnits.id, input.unitId)).limit(1);

    if (!unit) return { success: false, error: "Apartment unit not found." };
    if (unit.status !== "AVAILABLE") {
      return {
        success: false,
        error: `Unit ${unit.unitCode} is unavailable: ${unit.soldByName || "another broker"}.`,
      };
    }

    const [sold] = await db
      .update(reUnits)
      .set({
        status: "SOLD",
        buyerName: input.buyerName?.trim() || "Direct Client",
        selectedPaymentPlan: input.selectedPaymentPlan?.trim() || null,
        soldByUserId: session.user.id,
        soldByName: session.user.name,
        soldAt: new Date(),
        updatedAt: new Date(),
      })
      .where(and(eq(reUnits.id, input.unitId), eq(reUnits.status, "AVAILABLE")))
      .returning({ id: reUnits.id });
    if (!sold) throw Error("Unit unavailable. Refresh and retry.");

    await db.insert(activityLogs).values({
      adminId: session.user.id,
      action: "unit.marked_sold",
      metadata: {
        unitId: unit.id,
        unitCode: unit.unitCode,
        buyerName: input.buyerName?.trim() || "Direct Client",
        selectedPaymentPlan: input.selectedPaymentPlan?.trim() || null,
        soldBy: session.user.name,
      },
    });

    revalidatePath("/admin/units");
    return { success: true };
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : "Failed to mark unit as sold" };
  }
}

/**
 * Super Admin only: Re-open a SOLD unit back to AVAILABLE if a deal is cancelled.
 */
export async function reopenUnitAvailableAction(unitId: number) {
  try {
    const session = await requireSuperAdmin();
    const [active] = await db
      .select()
      .from(financeContracts)
      .where(and(eq(financeContracts.unitId, unitId), ne(financeContracts.status, "CANCELLED")));
    if (active) throw Error("Cancel the active deal first");
    const [opened] = await db
      .update(reUnits)
      .set({
        status: "AVAILABLE",
        buyerName: null,
        selectedPaymentPlan: null,
        soldByUserId: null,
        soldByName: null,
        soldAt: null,
        updatedAt: new Date(),
      })
      .where(and(eq(reUnits.id, unitId), eq(reUnits.status, "SOLD")))
      .returning({ id: reUnits.id });
    if (!opened) throw Error("Only sold units can be reopened");

    await db.insert(activityLogs).values({
      adminId: session.user.id,
      action: "unit.reopened_available",
      metadata: { unitId },
    });

    revalidatePath("/admin/units");
    return { success: true };
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : "Failed to reopen unit" };
  }
}
