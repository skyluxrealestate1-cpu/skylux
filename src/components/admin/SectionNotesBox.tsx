"use client";

import React, { useState } from "react";
import { addNoteAction, deleteNoteAction } from "@/app/admin-actions";
import type { LeadNoteWithAuthor } from "@/db/queries/notes";
import { MessageSquare, Plus, Trash2, Send, Clock, User, ShieldAlert, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/components/LanguageContext";
import ConfirmModal from "@/components/admin/ConfirmModal";

interface SectionNotesBoxProps {
  leadId: number;
  section: string;
  notes: LeadNoteWithAuthor[];
  canAddNotes: boolean;
  isSuperAdmin?: boolean;
  allowPreviousProgress?: boolean;
  assignedAt?: Date | string | null;
  onSync?: () => void;
}

export default function SectionNotesBox({
  leadId,
  section,
  notes,
  canAddNotes,
  isSuperAdmin = false,
  allowPreviousProgress = true,
  assignedAt,
  onSync,
}: SectionNotesBoxProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [content, setContent] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [deleteNoteId, setDeleteNoteId] = useState<number | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const router = useRouter();
  const { t, language } = useLanguage();
  const isArabic = language === "ar";

  // Filter notes belonging to this specific section
  const sectionNotes = notes.filter((n) => n.section === section);

  // If user cannot add notes and there are no notes in this section, don't render anything
  if (!canAddNotes && sectionNotes.length === 0) {
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;

    setIsSubmitting(true);
    setError("");

    const res = await addNoteAction(leadId, content, section);
    setIsSubmitting(false);

    if (res.success) {
      setContent("");
      setIsOpen(false);
      onSync?.();
      router.refresh();
    } else {
      setError(res.error || (isArabic ? "فشل حفظ الملاحظة" : "Failed to save note"));
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteNoteId) return;
    setIsDeleting(true);
    const res = await deleteNoteAction(deleteNoteId, leadId);
    setIsDeleting(false);
    setDeleteNoteId(null);
    if (res.success) {
      onSync?.();
      router.refresh();
    } else {
      setError(res.error || (isArabic ? "فشل حذف الملاحظة" : "Failed to delete note"));
    }
  };

  return (
    <div className="mt-3 pt-3 border-t border-line/60 flex flex-col gap-2.5">
      {/* Existing Section Notes List */}
      {sectionNotes.length > 0 && (
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-1.5 text-[11px] font-sans font-bold text-amber-500">
            <MessageSquare size={12} />
            <span>
              {t.admin.sectionNotesCount} ({sectionNotes.length})
            </span>
          </div>

          <div className="flex flex-col gap-2">
            {sectionNotes.map((note) => {
              const isPriorToAssignment =
                isSuperAdmin &&
                allowPreviousProgress === false &&
                assignedAt &&
                new Date(note.createdAt).getTime() < new Date(assignedAt).getTime();

              return (
                <div
                  key={note.id}
                  className="p-3 rounded-xl border border-amber-500/25 bg-amber-500/[0.04] text-xs flex flex-col gap-1.5 group transition-all"
                >
                  <div className="flex items-center justify-between text-[10px] text-muted">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 font-semibold text-ink">
                        <User size={11} className="text-[var(--crm-accent)]" />
                        {note.authorName || (isArabic ? "موظف مسؤول" : "Staff")}
                      </span>
                      <span className="text-muted/40">•</span>
                      <span className="font-sans flex items-center gap-1" dir="ltr">
                        <Clock size={10} />
                        {new Date(note.createdAt).toLocaleString(isArabic ? "ar-EG" : "en-US", {
                          timeZone: "Africa/Cairo",
                          dateStyle: "short",
                          timeStyle: "short",
                        })}
                      </span>
                      {isPriorToAssignment && (
                        <span className="px-1.5 py-0.5 rounded text-[8px] font-sans font-bold bg-amber-500/15 text-amber-400 border border-amber-500/30">
                          {isArabic ? "إسناد سابق" : "Prior"}
                        </span>
                      )}
                    </div>

                    {/* Only Super Admin can delete */}
                    {isSuperAdmin && (
                      <button
                        type="button"
                        onClick={() => setDeleteNoteId(note.id)}
                        className="text-muted hover:text-rose-400 transition-colors p-1 opacity-60 hover:opacity-100"
                        title={isArabic ? "حذف الملاحظة (مشرف عام)" : "Delete note (Super Admin only)"}
                      >
                        <Trash2 size={11} />
                      </button>
                    )}
                  </div>

                  <p className="text-xs text-ink/90 leading-relaxed whitespace-pre-wrap font-sans">
                    {note.content}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Add Section Note Form / Trigger */}
      {canAddNotes && (
        <div>
          {!isOpen ? (
            <button
              type="button"
              onClick={() => setIsOpen(true)}
              className="inline-flex items-center gap-1.5 text-[11px] font-sans font-semibold text-[var(--crm-accent)] hover:text-[var(--crm-accent)]/80 py-1 px-2.5 rounded-lg hover:bg-[#D4AF37]/5 transition-colors border border-transparent hover:border-[#D4AF37]/20"
            >
              <Plus size={13} />
              <span>{t.admin.addSectionNote}</span>
            </button>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="p-3 rounded-xl border border-line bg-chip/40 flex flex-col gap-2.5 animate-fadeIn"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-sans uppercase tracking-wider text-muted font-bold flex items-center gap-1.5">
                  <MessageSquare size={11} className="text-[var(--crm-accent)]" />
                  {t.admin.addSectionNote}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setIsOpen(false);
                    setError("");
                  }}
                  className="text-muted hover:text-ink p-1 rounded-md hover:bg-chip transition-colors"
                >
                  <X size={12} />
                </button>
              </div>

              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder={t.admin.sectionNotePlaceholder}
                rows={2}
                className="w-full bg-surface border border-line rounded-lg p-2 text-xs text-ink placeholder:text-muted/60 focus:outline-hidden focus:border-[#D4AF37] transition-colors resize-none font-sans"
                autoFocus
              />

              {error && (
                <div className="text-[11px] text-rose-500 font-sans font-medium">
                  {error}
                </div>
              )}

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1">
                <span className="text-[9px] text-muted font-sans leading-tight">
                  {t.admin.sectionNoteNotice}
                </span>

                <div className="flex items-center gap-2 self-end">
                  <button
                    type="button"
                    onClick={() => {
                      setIsOpen(false);
                      setError("");
                    }}
                    className="px-2.5 py-1 text-[11px] font-sans text-muted hover:text-ink transition-colors"
                  >
                    {t.admin.cancelSectionNote}
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting || !content.trim()}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#D4AF37] hover:bg-[#D4AF37]/90 text-[#0B1428] text-[11px] font-sans font-bold shadow-xs disabled:opacity-40 transition-all"
                  >
                    <Send size={10} className="rtl:rotate-180" />
                    <span>
                      {isSubmitting
                        ? (isArabic ? "جارٍ الحفظ..." : "Saving...")
                        : t.admin.saveSectionNote}
                    </span>
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>
      )}

      {/* Super Admin Confirmation Modal for Note Deletion */}
      <ConfirmModal
        isOpen={deleteNoteId !== null}
        variant="danger"
        title={isArabic ? "حذف ملاحظة داخلية" : "Delete Internal Note"}
        description={
          isArabic
            ? "هل أنت متأكد من حذف هذه الملاحظة بشكل نهائي؟ سيتم توثيق عملية الحذف في سجل الرقابة والتدقيق الخاص بالمشرف العام."
            : "Are you sure you want to delete this internal note? This action will be permanently recorded in the Super Admin audit logs."
        }
        confirmText={isArabic ? "نعم، احذف الملاحظة" : "Yes, Delete Note"}
        cancelText={isArabic ? "إلغاء" : "Cancel"}
        loading={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteNoteId(null)}
      />
    </div>
  );
}
