import { db } from "@/db";
import { offices } from "@/db/schema";
import { eq, asc, desc, and } from "drizzle-orm";
import type { InferSelectModel, InferInsertModel } from "drizzle-orm";

export type Office = InferSelectModel<typeof offices>;
export type NewOffice = InferInsertModel<typeof offices>;

// Fetch only published offices for the public homepage
export async function getPublishedOffices(): Promise<Office[]> {
  try {
    return await db
      .select()
      .from(offices)
      .where(eq(offices.isPublished, true))
      .orderBy(asc(offices.sortOrder), asc(offices.id));
  } catch (error) {
    console.error("Error fetching published offices:", error);
    return [];
  }
}

// Fetch all offices for the admin CRM panel
export async function getAllOffices(): Promise<Office[]> {
  try {
    return await db
      .select()
      .from(offices)
      .orderBy(asc(offices.sortOrder), asc(offices.id));
  } catch (error) {
    console.error("Error fetching all offices:", error);
    return [];
  }
}

// Fetch single office by slug (for public slug page)
export async function getOfficeBySlug(slug: string): Promise<Office | null> {
  try {
    const results = await db
      .select()
      .from(offices)
      .where(eq(offices.slug, slug))
      .limit(1);

    return results[0] ?? null;
  } catch (error) {
    console.error(`Error fetching office by slug "${slug}":`, error);
    return null;
  }
}

// Fetch single office by ID (for admin editing)
export async function getOfficeById(id: number): Promise<Office | null> {
  try {
    const results = await db
      .select()
      .from(offices)
      .where(eq(offices.id, id))
      .limit(1);

    return results[0] ?? null;
  } catch (error) {
    console.error(`Error fetching office by id "${id}":`, error);
    return null;
  }
}

// Create new office
export async function createOffice(data: Omit<NewOffice, "id" | "createdAt" | "updatedAt">): Promise<Office> {
  const [created] = await db
    .insert(offices)
    .values({
      ...data,
      updatedAt: new Date(),
    })
    .returning();

  return created;
}

// Update existing office
export async function updateOffice(
  id: number,
  data: Partial<Omit<NewOffice, "id" | "createdAt">>
): Promise<Office | null> {
  const [updated] = await db
    .update(offices)
    .set({
      ...data,
      updatedAt: new Date(),
    })
    .where(eq(offices.id, id))
    .returning();

  return updated ?? null;
}

// Delete office
export async function deleteOffice(id: number): Promise<boolean> {
  const result = await db
    .delete(offices)
    .where(eq(offices.id, id))
    .returning();

  return result.length > 0;
}
