"use client";

import React, { useState } from "react";
import { addNoteAction, deleteNoteAction } from "@/app/admin-actions";
import type { LeadNoteWithAuthor } from "@/db/queries/notes";
import { MessageSquare, Trash2, Send, Clock, User, Sparkles, ShieldCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/components/LanguageContext";
import ConfirmModal from "@/components/admin/ConfirmModal";

interface NotesTimelineProps {
  leadId: number;
  notes: LeadNoteWithAuthor[];
  canAddNotes: boolean;
  onSync?: () => void;
  isSuperAdmin?: boolean;
  allowPreviousProgress?: boolean;
  assignedAt?: Date | string | null;
}

export default function NotesTimeline({
  leadId,
  notes,
  canAddNotes,
  onSync,
  isSuperAdmin = false,
  allowPreviousProgress = true,
  assignedAt,
}: NotesTimelineProps) {
  const [content, setContent] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [deleteNoteId, setDeleteNoteId] = useState<number | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const router = useRouter();
  const { t, language } = useLanguage();
  const isArabic = language === "ar";

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;

    setIsSubmitting(true);
    setError("");

    const res = await addNoteAction(leadId, content);
    setIsSubmitting(false);

    if (res.success) {
      setContent("");
      onSync?.();
      router.refresh();
    } else {
      setError(res.error || "Failed to add note");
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
      setError(res.error || "Failed to delete note");
    }
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-line">
        <div className="flex items-center gap-2">
          <MessageSquare size={16} className="text-[var(--crm-accent)]" />
          <h3 className="text-sm font-sans font-bold uppercase tracking-wider text-ink">
            {t.admin.internalNotes} ({notes.length})
          </h3>
        </div>
        <span className="text-[10px] font-sans text-muted uppercase">
          {t.admin.confidentialStaff}
        </span>
      </div>

      {/* Add note form */}
      {canAddNotes && (
        <form onSubmit={handleAddNote} className="flex flex-col gap-3">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder={t.admin.addNotePlaceholder}
            rows={3}
            className="w-full bg-chip border border-line rounded-xl px-4 py-3 text-xs text-ink placeholder-muted focus:outline-none focus:border-[#D4AF37] transition-colors resize-none shadow-sm"
          />

          {error && <p className="text-xs text-rose-400">{error}</p>}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isSubmitting || !content.trim()}
              className="inline-flex items-center gap-2 bg-[#D4AF37] hover:bg-[#D4AF37]/85 text-[#0B1428] font-bold text-xs tracking-wider px-5 py-2.5 rounded-xl uppercase transition-all disabled:opacity-40 shadow-sm"
            >
              <Send size={12} className="rtl:rotate-180" />
              <span>{isSubmitting ? t.admin.addingNote : t.admin.addNoteBtn}</span>
            </button>
          </div>
        </form>
      )}

      {/* Notes list */}
      <div className="flex flex-col gap-3">
        {!isSuperAdmin && allowPreviousProgress === false && assignedAt && (
          <div className="p-3.5 rounded-xl bg-purple-500/10 border border-purple-500/25 flex items-center gap-2.5 text-xs text-purple-400 font-sans shadow-sm">
            <Sparkles size={14} className="shrink-0 text-purple-400" />
            <span>
              {isArabic
                ? "بداية جديدة: تم إخفاء سجل المتابعة والملاحظات السابقة عن هذا الحساب من قِبل الإدارة."
                : "Fresh start: Prior notes and progress from earlier assignments are private."}
            </span>
          </div>
        )}

        {notes.length === 0 ? (
          <div className="p-6 rounded-xl border border-line bg-chip/40 text-center text-xs text-muted">
            {t.admin.noInternalNotes}
          </div>
        ) : (
          notes.map((note) => {
            const isPriorToAssignment =
              isSuperAdmin &&
              allowPreviousProgress === false &&
              assignedAt &&
              new Date(note.createdAt).getTime() < new Date(assignedAt).getTime();

            return (
              <div
                key={note.id}
                className="p-4 rounded-xl border border-line bg-chip/40 flex flex-col gap-2 group hover:border-line transition-colors shadow-sm"
              >
                <div className="flex items-center justify-between text-[11px] text-muted">
                  <div className="flex flex-wrap items-center gap-2">
                    <User size={12} className="text-[var(--crm-accent)]" />
                    <span className="font-semibold text-ink">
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
                      <span className="px-1.5 py-0.5 rounded text-[9px] font-sans font-bold bg-amber-500/15 text-amber-400 border border-amber-500/30">
                        {isArabic ? "إسناد سابق (مخفي عن الموظف)" : "Prior (Hidden from staff)"}
                      </span>
                    )}
                    {note.section && (
                      <span className="px-1.5 py-0.5 rounded text-[9px] font-sans font-semibold bg-amber-500/10 text-amber-500 border border-amber-500/25">
                        {note.section === "CUSTOMER_PROFILE"
                          ? t.admin.sectionLabels.customerProfile
                          : note.section === "BUSINESS_ENTITY"
                          ? t.admin.sectionLabels.businessEntity
                          : note.section === "SERVICES"
                          ? t.admin.sectionLabels.services
                          : note.section === "WORKSPACE"
                          ? t.admin.sectionLabels.workspace
                          : note.section === "BRAND"
                          ? t.admin.sectionLabels.brand
                          : note.section === "ADDITIONAL"
                          ? t.admin.sectionLabels.additional
                          : note.section}
                      </span>
                    )}
                  </div>

                {/* Only Super Admin can delete internal notes */}
                {isSuperAdmin && (
                  <button
                    type="button"
                    onClick={() => setDeleteNoteId(note.id)}
                    className="text-muted hover:text-rose-400 transition-colors p-1 opacity-0 group-hover:opacity-100"
                    title={isArabic ? "حذف الملاحظة (مشرف عام)" : "Delete note (Super Admin only)"}
                  >
                    <Trash2 size={12} />
                  </button>
                )}
              </div>

              <p className="text-xs text-ink leading-relaxed whitespace-pre-wrap">
                {note.content}
              </p>
            </div>
          );
        })
      )}
    </div>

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
