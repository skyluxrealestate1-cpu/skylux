// ============================================================
// DB Queries — Contact Messages
// ============================================================
import { db } from "@/db";
import { contactMessages } from "@/db/schema";
import { desc, count } from "drizzle-orm";
import type { PaginatedResult } from "@/types";

export type ContactMessage = typeof contactMessages.$inferSelect;
export type NewContactMessage = typeof contactMessages.$inferInsert;

export async function createContactMessage(data: NewContactMessage) {
  const [created] = await db
    .insert(contactMessages)
    .values(data)
    .returning();
  return created;
}

export async function listContactMessages(
  page: number = 1,
  pageSize: number = 10
): Promise<PaginatedResult<ContactMessage>> {
  const safePage = Math.max(1, page);
  const safePageSize = Math.min(100, Math.max(1, pageSize));
  const offset = (safePage - 1) * safePageSize;

  const [countResult] = await db.select({ total: count() }).from(contactMessages);
  const total = countResult?.total || 0;
  const totalPages = Math.ceil(total / safePageSize);

  const data = await db
    .select()
    .from(contactMessages)
    .orderBy(desc(contactMessages.createdAt))
    .limit(safePageSize)
    .offset(offset);

  return {
    data,
    total,
    page: safePage,
    pageSize: safePageSize,
    totalPages,
  };
}
