"use client";

import React, { useState } from "react";
import type { Office } from "@/db/queries/offices";
import OfficeModalForm from "@/components/admin/OfficeModalForm";
import Link from "next/link";
import {
  Plus,
  Edit2,
  Trash2,
  ExternalLink,
  Building,
  CheckCircle2,
  XCircle,
  Layers,
  Search,
} from "lucide-react";

interface OfficesTableProps {
  initialOffices: Office[];
}

export default function OfficesTable({ initialOffices }: OfficesTableProps) {
  const [officesList, setOfficesList] = useState<Office[]>(initialOffices);
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingOffice, setEditingOffice] = useState<Office | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const filteredOffices = officesList.filter((office) => {
    const q = searchQuery.toLowerCase();
    return (
      office.titleEn.toLowerCase().includes(q) ||
      office.titleAr.includes(q) ||
      office.slug.toLowerCase().includes(q) ||
      (office.taglineEn && office.taglineEn.toLowerCase().includes(q))
    );
  });

  const handleOpenAdd = () => {
    setEditingOffice(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (office: Office) => {
    setEditingOffice(office);
    setIsModalOpen(true);
  };

  const handleSaved = (savedOffice: Office) => {
    setOfficesList((prev) => {
      const exists = prev.some((o) => o.id === savedOffice.id);
      if (exists) {
        return prev.map((o) => (o.id === savedOffice.id ? savedOffice : o));
      }
      return [...prev, savedOffice];
    });
  };

  const handleDelete = async (id: number) => {
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/offices/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        setOfficesList((prev) => prev.filter((o) => o.id !== id));
        setDeleteConfirmId(null);
      } else {
        alert(data.error || "Failed to delete office");
      }
    } catch (err) {
      console.error(err);
      alert("Error deleting office");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleTogglePublished = async (office: Office) => {
    try {
      const updatedStatus = !office.isPublished;
      const res = await fetch(`/api/offices/${office.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPublished: updatedStatus }),
      });
      const data = await res.json();
      if (data.success) {
        setOfficesList((prev) =>
          prev.map((o) => (o.id === office.id ? { ...o, isPublished: updatedStatus } : o))
        );
      }
    } catch (err) {
      console.error(err);
    }
  };

  const publishedCount = officesList.filter((o) => o.isPublished).length;
  const draftCount = officesList.length - publishedCount;

  return (
    <div className="flex flex-col gap-6">
      {/* Top Banner Stats & Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl glass-panel border border-line flex items-center justify-between shadow-sm">
          <div>
            <span className="text-[10px] font-mono uppercase text-muted block">Total Offices</span>
            <span className="text-2xl font-mono font-bold text-ink">{officesList.length}</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-chip flex items-center justify-center text-soft">
            <Building size={18} />
          </div>
        </div>

        <div className="p-4 rounded-xl glass-panel border border-line flex items-center justify-between shadow-sm">
          <div>
            <span className="text-[10px] font-mono uppercase text-emerald-600 block">
              Active on Homepage
            </span>
            <span className="text-2xl font-mono font-bold text-emerald-600">
              {publishedCount}
            </span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-600">
            <CheckCircle2 size={18} />
          </div>
        </div>

        <div className="p-4 rounded-xl glass-panel border border-line flex items-center justify-between shadow-sm">
          <div>
            <span className="text-[10px] font-mono uppercase text-amber-600 block">
              Draft / Hidden
            </span>
            <span className="text-2xl font-mono font-bold text-amber-600">
              {draftCount}
            </span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-600">
            <XCircle size={18} />
          </div>
        </div>
      </div>

      {/* Control Bar: Search & Add Button */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-soft" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search offices by title or slug..."
            className="w-full bg-input border border-line rounded-xl pl-9 pr-4 py-2.5 text-xs text-ink placeholder:text-soft font-mono outline-none focus:border-[#0021FF] transition-colors"
          />
        </div>

        <button
          onClick={handleOpenAdd}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#0021FF] hover:bg-[#0021FF]/90 text-white font-mono font-bold text-xs uppercase px-5 py-2.5 rounded-xl shadow-[0_0_20px_rgba(0,33,255,0.4)] transition-all"
        >
          <Plus size={14} />
          <span>Add New Office</span>
        </button>
      </div>

      {/* Offices Grid / Cards */}
      {filteredOffices.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredOffices.map((office) => (
            <div
              key={office.id}
              className="rounded-2xl glass-panel border border-line overflow-hidden flex flex-col justify-between group hover:border-[#0021FF]/50 transition-all duration-300 shadow-md"
            >
              {/* Card Image Header */}
              <div className="relative aspect-[16/10] bg-page overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={office.coverImage}
                  alt={office.titleEn}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

                {/* Top Badge: Published status */}
                <div className="absolute top-3 left-3 flex items-center gap-2">
                  <button
                    onClick={() => handleTogglePublished(office)}
                    className={`px-2.5 py-1 rounded-full text-[10px] font-mono font-bold uppercase backdrop-blur-md border flex items-center gap-1 transition-colors ${
                      office.isPublished
                        ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/30"
                        : "bg-black/60 text-white/60 border-white/10"
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        office.isPublished ? "bg-emerald-400" : "bg-white/40"
                      }`}
                    />
                    <span>{office.isPublished ? "Live" : "Draft"}</span>
                  </button>

                  <span className="px-2 py-1 rounded-full bg-black/60 text-white/80 border border-white/10 text-[10px] font-mono">
                    Order: {office.sortOrder}
                  </span>
                </div>

                {/* Gallery count badge */}
                {office.galleryImages && office.galleryImages.length > 0 && (
                  <div className="absolute bottom-3 right-3 px-2.5 py-1 rounded-full bg-black/70 backdrop-blur-md text-white/90 border border-white/10 text-[10px] font-mono flex items-center gap-1.5">
                    <Layers size={11} className="text-[#0021FF]" />
                    <span>{office.galleryImages.length} photos</span>
                  </div>
                )}
              </div>

              {/* Card Body */}
              <div className="p-5 flex flex-col gap-3 flex-1 justify-between">
                <div className="flex flex-col gap-1.5">
                  <span className="text-[10px] font-mono uppercase text-[#0021FF] font-bold">
                    /offices/{office.slug}
                  </span>
                  <h3 className="text-base font-mono font-bold text-ink uppercase tracking-tight">
                    {office.titleEn}
                  </h3>
                  <h4 className="text-xs font-sans text-muted text-right" dir="rtl">
                    {office.titleAr}
                  </h4>
                  {office.taglineEn && (
                    <p className="text-xs font-mono text-[#0021FF] font-bold uppercase mt-0.5">
                      {office.taglineEn}
                    </p>
                  )}
                </div>

                {/* Features Pill list */}
                {office.featuresEn && office.featuresEn.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-2 border-t border-line">
                    {office.featuresEn.slice(0, 3).map((feat, idx) => (
                      <span
                        key={idx}
                        className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-chip text-muted border border-line truncate max-w-[140px]"
                      >
                        • {feat}
                      </span>
                    ))}
                    {office.featuresEn.length > 3 && (
                      <span className="text-[10px] font-mono text-soft self-center">
                        +{office.featuresEn.length - 3} more
                      </span>
                    )}
                  </div>
                )}

                {/* Card Actions Footer */}
                <div className="flex items-center justify-between pt-3 border-t border-line mt-2">
                  <Link
                    href={`/offices/${office.slug}`}
                    target="_blank"
                    className="inline-flex items-center gap-1 text-[11px] font-mono text-muted hover:text-[#0021FF] transition-colors"
                  >
                    <ExternalLink size={12} />
                    <span>View Public Page</span>
                  </Link>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleOpenEdit(office)}
                      className="p-2 rounded-lg bg-chip hover:bg-chip-hover text-soft hover:text-[#0021FF] border border-line transition-colors"
                      title="Edit Office"
                    >
                      <Edit2 size={13} />
                    </button>

                    {deleteConfirmId === office.id ? (
                      <div className="flex items-center gap-1">
                        <button
                          disabled={isDeleting}
                          onClick={() => handleDelete(office.id)}
                          className="px-2 py-1 rounded-lg bg-rose-500 text-white font-mono text-[10px] font-bold"
                        >
                          Confirm
                        </button>
                        <button
                          onClick={() => setDeleteConfirmId(null)}
                          className="px-2 py-1 rounded-lg bg-chip text-muted text-[10px] border border-line"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setDeleteConfirmId(office.id)}
                        className="p-2 rounded-lg bg-chip hover:bg-rose-500/10 text-soft hover:text-rose-500 border border-line transition-colors"
                        title="Delete Office"
                      >
                        <Trash2 size={13} />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* Empty State */
        <div className="py-16 px-4 rounded-2xl glass-panel border border-dashed border-line flex flex-col items-center justify-center text-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-brand-soft border border-brand-soft flex items-center justify-center text-[#0021FF]">
            <Building size={28} />
          </div>
          <div className="max-w-md">
            <h3 className="text-base font-mono font-bold text-ink uppercase">No Office Spaces Found</h3>
            <p className="text-xs text-muted font-mono mt-1">
              {searchQuery
                ? "No offices match your search query."
                : "Create your first office space card. When offices are published, they automatically appear on the homepage with dynamic cards & slug pages."}
            </p>
          </div>
          <button
            onClick={handleOpenAdd}
            className="inline-flex items-center gap-2 bg-[#0021FF] hover:bg-[#0021FF]/90 text-white font-mono font-bold text-xs uppercase px-5 py-2.5 rounded-xl shadow-[0_0_20px_rgba(0,33,255,0.4)] transition-all"
          >
            <Plus size={14} />
            <span>Create First Office</span>
          </button>
        </div>
      )}

      {/* Office Add/Edit Modal */}
      <OfficeModalForm
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        officeToEdit={editingOffice}
        onSaved={handleSaved}
      />
    </div>
  );
}
