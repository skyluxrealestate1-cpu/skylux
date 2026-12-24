import { db } from "@/db";
import { reDevelopers, reSectors, reUnits } from "@/db/schema";
import { asc, desc } from "drizzle-orm";

export type ReUnit = typeof reUnits.$inferSelect;

export type ReSectorWithUnits = typeof reSectors.$inferSelect & {
  units: ReUnit[];
  soldCount: number;
  availableCount: number;
};

export type ReDeveloperWithInventory = typeof reDevelopers.$inferSelect & {
  sectors: ReSectorWithUnits[];
  totalUnits: number;
  soldCount: number;
  availableCount: number;
};

export async function listDevelopersWithInventory(): Promise<ReDeveloperWithInventory[]> {
  const [developers, sectors, units] = await Promise.all([
    db.select().from(reDevelopers).orderBy(asc(reDevelopers.id)),
    db.select().from(reSectors).orderBy(asc(reSectors.id)),
    db.select().from(reUnits).orderBy(asc(reUnits.unitNumber), asc(reUnits.id)),
  ]);

  const unitsBySector = new Map<number, ReUnit[]>();
  for (const u of units) {
    const arr = unitsBySector.get(u.sectorId) || [];
    arr.push(u);
    unitsBySector.set(u.sectorId, arr);
  }

  const sectorsByDev = new Map<number, ReSectorWithUnits[]>();
  for (const s of sectors) {
    const sectorUnits = unitsBySector.get(s.id) || [];
    const soldCount = sectorUnits.filter((u) => u.status === "SOLD").length;
    const availableCount = sectorUnits.filter(u=>u.status==="AVAILABLE").length;
    const enriched: ReSectorWithUnits = {
      ...s,
      units: sectorUnits,
      soldCount,
      availableCount,
    };
    const arr = sectorsByDev.get(s.developerId) || [];
    arr.push(enriched);
    sectorsByDev.set(s.developerId, arr);
  }

  return developers.map((dev) => {
    const devSectors = sectorsByDev.get(dev.id) || [];
    const totalUnits = devSectors.reduce((sum, s) => sum + s.units.length, 0);
    const soldCount = devSectors.reduce((sum, s) => sum + s.soldCount, 0);
    const availableCount = devSectors.reduce((n,sector)=>n+sector.availableCount,0);
    return {
      ...dev,
      sectors: devSectors,
      totalUnits,
      soldCount,
      availableCount,
    };
  });
}

// Keep unused desc import clean if needed later
void desc;
