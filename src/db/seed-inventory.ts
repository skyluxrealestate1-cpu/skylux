import { eq, sql } from "drizzle-orm";
import { db, pool } from "./index";
import { reDevelopers, reSectors, reUnits } from "./schema";

// Keep the original order for the full demo seeder's developer references.
export const demoLocations = [
      {
        slug: "tmg-madinaty",
        nameEn: "Madinaty",
        nameAr: "مدينتي",
        logoInitials: "TMG",
        locationEn: "Madinaty, East Cairo",
        locationAr: "مدينتي، شرق القاهرة",
        coverImage: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1200&q=80",
        commissionRate: "2.50",
      },
      {
        slug: "future-city-developments",
        nameEn: "Future City",
        nameAr: "مدينة المستقبل",
        logoInitials: "FC",
        locationEn: "Future City (Mostakbal City)",
        locationAr: "مدينة المستقبل",
        coverImage: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80",
        commissionRate: "3.00",
      },
      {
        slug: "wesal-east-cairo",
        nameEn: "Wesal",
        nameAr: "وصال",
        logoInitials: "WSL",
        locationEn: "Wesal, Suez Road",
        locationAr: "وصال، طريق السويس",
        coverImage: "https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&w=1200&q=80",
        commissionRate: "2.50",
      },
    ];

const sectors = [
  { area: "Future City", prefix: "U", rate: 42000, year: "2028" },
  { area: "Future City", prefix: "T", rate: 45500, year: "2029" },
  { area: "Madinaty", prefix: "B12", rate: 51000, year: "2027" },
  { area: "Wesal", prefix: "W", rate: 36500, year: "2027" },
];

export async function addDemoInventory() {
  await db.transaction(async tx => {
    await tx.execute(sql`select pg_advisory_xact_lock(318205)`);
    const existingCodes = new Set((await tx.select({ code: reUnits.unitCode }).from(reUnits)).map(u => u.code));
    for (const { area, prefix, rate, year } of sectors) {
      const location = demoLocations.find(d => d.nameEn === area)!;
      await tx.insert(reDevelopers).values(location).onConflictDoNothing();
      const [dev] = await tx.select().from(reDevelopers).where(eq(reDevelopers.slug, location.slug));
      const current = await tx.select().from(reSectors).where(eq(reSectors.developerId, dev.id));
      if (current.some(s => s.unitPrefix === prefix || s.nameEn.toLowerCase() === "sector " + prefix.toLowerCase())) continue;
      const sizes = [105, 125, 140, 155, 165, 180, 195, 215];
      const [sector] = await tx.insert(reSectors).values({
        developerId: dev.id, unitPrefix: prefix,
        nameEn: "Sector " + prefix, nameAr: "قطاع " + prefix,
        totalUnits: sizes.length, avgAreaSqm: 160, avgPrice: String(rate * 160),
        paymentPlans: [
          { id: prefix + "-8y", labelEn: "10% down, 8 years", labelAr: "مقدم 10% وتقسيط 8 سنوات", downPaymentPercent: 10, years: 8, frequency: "QUARTERLY" },
          { id: prefix + "-5y", labelEn: "20% down, 5 years", labelAr: "مقدم 20% وتقسيط 5 سنوات", downPaymentPercent: 20, years: 5, frequency: "MONTHLY" },
        ],
      }).returning();
      await tx.insert(reUnits).values(sizes.map((areaSqm, index) => {
        const floor = Math.floor(index / 2) + 1;
        const unitNumber = floor * 100 + index % 2 + 1;
        const unitCode = prefix + "-" + unitNumber;
        if (existingCodes.has(unitCode)) throw new Error("Duplicate unit " + unitCode);
        const sold = index === 2 || (prefix === "T" && index === 5);
        return {
          developerId: dev.id, sectorId: sector.id, areaName: area, unitCode, unitNumber,
          unitTitle: "Apartment " + unitCode, unitType: "Apartment", floor, areaSqm,
          bedrooms: areaSqm < 140 ? 2 : areaSqm < 190 ? 3 : 4,
          price: String(rate * areaSqm), deliveryYear: year, photos: [dev.coverImage],
          paymentPlanSummary: sector.paymentPlans[0].labelEn,
          status: sold ? "SOLD" : "AVAILABLE",
          soldByName: sold ? "SkyLux Demo" : null, soldAt: sold ? new Date() : null,
        };
      }));
    }
  });
}

if (require.main === module) {
  addDemoInventory().catch(error => {
    console.error(error.message);
    process.exitCode = 1;
  }).finally(() => pool.end());
}
