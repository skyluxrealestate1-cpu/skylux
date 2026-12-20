// ============================================================
// DB Queries — Lead Notes (Internal Only)
// ============================================================
import { db } from "@/db";
import { leadNotes, user } from "@/db/schema";
import { eq, desc } from "drizzle-orm";

export type LeadNote = typeof leadNotes.$inferSelect;
export type NewLeadNote = typeof leadNotes.$inferInsert;

export interface LeadNoteWithAuthor extends LeadNote {
  authorName: string | null;
  authorEmail: string | null;
}

/**
 * Add internal note to a lead
 */
export async function addLeadNote(data: NewLeadNote) {
  const [created] = await db
    .insert(leadNotes)
    .values(data)
    .returning();
  return created;
}

/**
 * Get all notes for a lead with author details
 */
export async function getNotesByLeadId(leadId: number): Promise<LeadNoteWithAuthor[]> {
  const rows = await db
    .select({
      id: leadNotes.id,
      leadId: leadNotes.leadId,
      adminId: leadNotes.adminId,
      section: leadNotes.section,
      content: leadNotes.content,
      createdAt: leadNotes.createdAt,
      updatedAt: leadNotes.updatedAt,
      authorName: user.name,
      authorEmail: user.email,
    })
    .from(leadNotes)
    .leftJoin(user, eq(leadNotes.adminId, user.id))
    .where(eq(leadNotes.leadId, leadId))
    .orderBy(desc(leadNotes.createdAt));

  return rows;
}

/**
 * Delete a note
 */
export async function deleteLeadNote(noteId: number) {
  const [deleted] = await db
    .delete(leadNotes)
    .where(eq(leadNotes.id, noteId))
    .returning();
  return deleted || null;
}
