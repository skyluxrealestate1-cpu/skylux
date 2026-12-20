"use client";

import React, { useState, useRef, useEffect } from "react";
import type { Office } from "@/db/queries/offices";
import { getLenisInstance } from "@/lib/animations/smooth-scroll";
import {
  X,
  Upload,
  Plus,
  Trash2,
  Image as ImageIcon,
  Building,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  Sparkles,
  Link as LinkIcon,
  Layers,
  Check,
} from "lucide-react";

interface OfficeModalFormProps {
  isOpen: boolean;
  onClose: () => void;
  officeToEdit: Office | null;
  onSaved: (office: Office) => void;
}

export default function OfficeModalForm({
  isOpen,
  onClose,
  officeToEdit,
  onSaved,
}: OfficeModalFormProps) {
  const isEditing = Boolean(officeToEdit);

  const [slug, setSlug] = useState("");
  const [titleEn, setTitleEn] = useState("");
  const [titleAr, setTitleAr] = useState("");
  const [taglineEn, setTaglineEn] = useState("");
  const [taglineAr, setTaglineAr] = useState("");
  const [descriptionEn, setDescriptionEn] = useState("");
  const [descriptionAr, setDescriptionAr] = useState("");
  const [coverImage, setCoverImage] = useState("");
  const [icon, setIcon] = useState("Building");
  const [sortOrder, setSortOrder] = useState(0);
  const [isPublished, setIsPublished] = useState(true);

  // Features list
  const [featuresEn, setFeaturesEn] = useState<string[]>([""]);
  const [featuresAr, setFeaturesAr] = useState<string[]>([""]);

  // Gallery
  const [galleryImages, setGalleryImages] = useState<string[]>([]);

  // State management
  const [isUploadingCover, setIsUploadingCover] = useState(false);
  const [isUploadingGallery, setIsUploadingGallery] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const coverInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  // Stop Lenis while modal is open so mousewheel scrolls the modal smoothly
  useEffect(() => {
    if (isOpen) {
      getLenisInstance()?.stop();
    } else {
      getLenisInstance()?.start();
    }
    return () => {
      getLenisInstance()?.start();
    };
  }, [isOpen]);

  // Sync state when officeToEdit changes or modal opens
  useEffect(() => {
    if (officeToEdit) {
      setSlug(officeToEdit.slug);
      setTitleEn(officeToEdit.titleEn);
      setTitleAr(officeToEdit.titleAr);
      setTaglineEn(officeToEdit.taglineEn || "");
      setTaglineAr(officeToEdit.taglineAr || "");
      setDescriptionEn(officeToEdit.descriptionEn);
      setDescriptionAr(officeToEdit.descriptionAr);
      setCoverImage(officeToEdit.coverImage);
      setIcon(officeToEdit.icon || "Building");
      setSortOrder(officeToEdit.sortOrder);
      setIsPublished(officeToEdit.isPublished);
      setFeaturesEn(
        officeToEdit.featuresEn && officeToEdit.featuresEn.length > 0
          ? officeToEdit.featuresEn
          : [""]
      );
      setFeaturesAr(
        officeToEdit.featuresAr && officeToEdit.featuresAr.length > 0
          ? officeToEdit.featuresAr
          : [""]
      );
      setGalleryImages(officeToEdit.galleryImages || []);
    } else {
      setSlug("");
      setTitleEn("");
      setTitleAr("");
      setTaglineEn("");
      setTaglineAr("");
      setDescriptionEn("");
      setDescriptionAr("");
      setCoverImage("");
      setIcon("Building");
      setSortOrder(0);
      setIsPublished(true);
      setFeaturesEn([""]);
      setFeaturesAr([""]);
      setGalleryImages([]);
    }
    setErrorMsg("");
  }, [officeToEdit, isOpen]);

  // Close modal on Escape key press (declared unconditionally before any return)
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  // Auto generate slug from English title if not edited manually
  const handleTitleEnChange = (val: string) => {
    setTitleEn(val);
    if (!isEditing && !slug) {
      const generated = val
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9\s-]/g, "")
        .replace(/\s+/g, "-");
      setSlug(generated);
    }
  };

  // Upload single file helper
  const uploadImageFile = async (file: File): Promise<string> => {
    const formData = new FormData();
    formData.append("file", file);

    const res = await fetch("/api/offices/upload", {
      method: "POST",
      body: formData,
    });

    const data = await res.json();
    if (!data.success) {
      throw new Error(data.error || "Failed to upload image");
    }
    return data.url;
  };

  // Handle Cover Image Upload
  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingCover(true);
    setErrorMsg("");
    try {
      const url = await uploadImageFile(file);
      setCoverImage(url);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Cover upload failed";
      setErrorMsg(msg);
    } finally {
      setIsUploadingCover(false);
      if (coverInputRef.current) coverInputRef.current.value = "";
    }
  };

  // Handle Multiple Gallery Images Upload
  const handleGalleryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploadingGallery(true);
    setErrorMsg("");
    try {
      const uploadPromises = Array.from(files).map((f) => uploadImageFile(f));
      const uploadedUrls = await Promise.all(uploadPromises);
      setGalleryImages((prev) => [...prev, ...uploadedUrls]);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Gallery upload failed";
      setErrorMsg(msg);
    } finally {
      setIsUploadingGallery(false);
      if (galleryInputRef.current) galleryInputRef.current.value = "";
    }
  };

  // Feature item handlers
  const handleAddFeatureEn = () => setFeaturesEn((prev) => [...prev, ""]);
  const handleRemoveFeatureEn = (idx: number) =>
    setFeaturesEn((prev) => prev.filter((_, i) => i !== idx));
  const handleUpdateFeatureEn = (idx: number, val: string) =>
    setFeaturesEn((prev) => prev.map((item, i) => (i === idx ? val : item)));

  const handleAddFeatureAr = () => setFeaturesAr((prev) => [...prev, ""]);
  const handleRemoveFeatureAr = (idx: number) =>
    setFeaturesAr((prev) => prev.filter((_, i) => i !== idx));
  const handleUpdateFeatureAr = (idx: number, val: string) =>
    setFeaturesAr((prev) => prev.map((item, i) => (i === idx ? val : item)));

  const handleRemoveGalleryImage = (indexToRemove: number) => {
    setGalleryImages((prev) => prev.filter((_, i) => i !== indexToRemove));
  };

  // Save / Submit Form
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (!slug.trim()) {
      setErrorMsg("Slug is required for URL navigation.");
      return;
    }
    if (!titleEn.trim() || !titleAr.trim()) {
      setErrorMsg("English and Arabic titles are required.");
      return;
    }
    if (!descriptionEn.trim() || !descriptionAr.trim()) {
      setErrorMsg("English and Arabic descriptions are required.");
      return;
    }
    if (!coverImage.trim()) {
      setErrorMsg("Please upload a cover image for this office.");
      return;
    }

    setIsSaving(true);

    const payload = {
      slug: slug.trim().toLowerCase(),
      titleEn: titleEn.trim(),
      titleAr: titleAr.trim(),
      taglineEn: taglineEn.trim(),
      taglineAr: taglineAr.trim(),
      descriptionEn: descriptionEn.trim(),
      descriptionAr: descriptionAr.trim(),
      coverImage: coverImage.trim(),
      icon: icon || "Building",
      galleryImages: galleryImages.filter((img) => img.trim().length > 0),
      featuresEn: featuresEn.map((f) => f.trim()).filter((f) => f.length > 0),
      featuresAr: featuresAr.map((f) => f.trim()).filter((f) => f.length > 0),
      sortOrder: Number(sortOrder) || 0,
      isPublished: Boolean(isPublished),
    };

    try {
      const url =
        isEditing && officeToEdit ? `/api/offices/${officeToEdit.id}` : "/api/offices";
      const method = isEditing ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const resData = await res.json();
      if (!resData.success) {
        throw new Error(resData.error || "Failed to save office");
      }

      onSaved(resData.data);
      onClose();
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "An error occurred while saving";
      setErrorMsg(msg);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      data-lenis-prevent
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md overflow-y-auto overscroll-contain cursor-pointer"
    >
      <div
        data-lenis-prevent
        onClick={(e) => e.stopPropagation()}
        onWheel={(e) => e.stopPropagation()}
        className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto overscroll-contain bg-page border border-line rounded-2xl shadow-2xl p-6 sm:p-8 flex flex-col gap-6 text-ink my-8 transition-colors cursor-default"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-line pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-brand-soft border border-brand-soft flex items-center justify-center text-[#0021FF]">
              <Building size={20} />
            </div>
            <div>
              <h2 className="text-xl font-mono font-bold uppercase tracking-tight text-ink">
                {isEditing ? "Edit Office Space" : "Add New Office Space"}
              </h2>
              <p className="text-xs text-muted font-mono">
                Configure card details, slug page content, cover & unlimited gallery images
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg bg-chip hover:bg-chip-hover text-soft hover:text-ink border border-line transition-colors"
            title="Close"
          >
            <X size={18} />
          </button>
        </div>

        {/* Error Alert */}
        {errorMsg && (
          <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-500 text-xs font-mono flex items-center gap-2">
            <AlertTriangle size={16} className="shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
          {/* SECTION 1: URL SLUG & VISIBILITY */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-xl bg-card border border-line shadow-sm">
            <div className="sm:col-span-2 flex flex-col gap-1.5">
              <label className="text-xs font-mono font-bold uppercase text-ink flex items-center gap-1.5">
                <LinkIcon size={12} className="text-[#0021FF]" />
                <span>URL Slug (Unique identifier) *</span>
              </label>
              <div className="flex items-center bg-input border border-line rounded-xl px-3 py-2 text-xs font-mono">
                <span className="text-muted select-none">/offices/</span>
                <input
                  type="text"
                  value={slug}
                  onChange={(e) =>
                    setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-_]/g, "-"))
                  }
                  placeholder="nasr-city-main"
                  className="bg-transparent text-ink font-bold outline-none flex-1 ml-1"
                  required
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-mono font-bold uppercase text-ink">
                Sort Order & Status
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="number"
                  value={sortOrder}
                  onChange={(e) => setSortOrder(parseInt(e.target.value, 10) || 0)}
                  className="w-20 bg-input border border-line rounded-xl px-3 py-2 text-xs font-mono text-ink text-center outline-none focus:border-[#0021FF]"
                  title="Display order (0 = first)"
                />
                <button
                  type="button"
                  onClick={() => setIsPublished((p) => !p)}
                  className={`flex-1 py-2 px-3 rounded-xl border text-xs font-mono font-bold uppercase flex items-center justify-center gap-1.5 transition-colors ${
                    isPublished
                      ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-600"
                      : "bg-chip border-line text-muted"
                  }`}
                >
                  <Check size={12} className={isPublished ? "opacity-100" : "opacity-0"} />
                  <span>{isPublished ? "Published" : "Draft"}</span>
                </button>
              </div>
            </div>
          </div>

          {/* SECTION 2: BILINGUAL TITLES & TAGLINES */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* English Column */}
            <div className="flex flex-col gap-4 p-4 rounded-xl bg-card border border-line shadow-sm">
              <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#0021FF] uppercase border-b border-line pb-2">
                <span>🇬🇧 English Information</span>
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-mono font-bold text-ink">
                  Office Title (EN) *
                </label>
                <input
                  type="text"
                  value={titleEn}
                  onChange={(e) => handleTitleEnChange(e.target.value)}
                  placeholder="e.g. 01 | OFFICE ROOMS"
                  className="w-full bg-input border border-line rounded-xl px-3.5 py-2.5 text-xs text-ink placeholder:text-soft outline-none focus:border-[#0021FF] transition-colors"
                  required
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-mono font-bold text-ink">
                  Tagline (EN)
                </label>
                <input
                  type="text"
                  value={taglineEn}
                  onChange={(e) => setTaglineEn(e.target.value)}
                  placeholder="e.g. FOCUS. WORK. ACHIEVE."
                  className="w-full bg-input border border-line rounded-xl px-3.5 py-2.5 text-xs text-ink placeholder:text-soft outline-none focus:border-[#0021FF] transition-colors"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-mono font-bold text-ink">
                  Full Description (EN) *
                </label>
                <textarea
                  rows={4}
                  value={descriptionEn}
                  onChange={(e) => setDescriptionEn(e.target.value)}
                  placeholder="Detailed multi-paragraph description for the dedicated slug page..."
                  className="w-full bg-input border border-line rounded-xl p-3 text-xs text-ink placeholder:text-soft outline-none focus:border-[#0021FF] resize-none transition-colors"
                  required
                />
              </div>
            </div>

            {/* Arabic Column */}
            <div
              className="flex flex-col gap-4 p-4 rounded-xl bg-card border border-line shadow-sm text-right"
              dir="rtl"
            >
              <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#0021FF] uppercase border-b border-line pb-2">
                <span>🇪🇬 البيانات باللغة العربية</span>
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-mono font-bold text-ink">
                  عنوان المكتب (عربي) *
                </label>
                <input
                  type="text"
                  value={titleAr}
                  onChange={(e) => setTitleAr(e.target.value)}
                  placeholder="مثال: ٠١ | غرف مكتبية مخصصة"
                  className="w-full bg-input border border-line rounded-xl px-3.5 py-2.5 text-xs text-ink placeholder:text-soft outline-none focus:border-[#0021FF] transition-colors"
                  required
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-mono font-bold text-ink">
                  الشعار الفرعي (عربي)
                </label>
                <input
                  type="text"
                  value={taglineAr}
                  onChange={(e) => setTaglineAr(e.target.value)}
                  placeholder="مثال: تركيز. عمل. إنجاز."
                  className="w-full bg-input border border-line rounded-xl px-3.5 py-2.5 text-xs text-ink placeholder:text-soft outline-none focus:border-[#0021FF] transition-colors"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-mono font-bold text-ink">
                  الوصف التفصيلي (عربي) *
                </label>
                <textarea
                  rows={4}
                  value={descriptionAr}
                  onChange={(e) => setDescriptionAr(e.target.value)}
                  placeholder="وصف متكامل وشامل للمساحة يظهر في صفحة التفاصيل..."
                  className="w-full bg-input border border-line rounded-xl p-3 text-xs text-ink placeholder:text-soft outline-none focus:border-[#0021FF] resize-none transition-colors font-sans"
                  required
                />
              </div>
            </div>
          </div>

          {/* SECTION 3: COVER IMAGE UPLOAD */}
          <div className="flex flex-col gap-3 p-4 rounded-xl bg-card border border-line shadow-sm">
            <div className="flex items-center justify-between">
              <label className="text-xs font-mono font-bold uppercase text-ink flex items-center gap-2">
                <ImageIcon size={14} className="text-[#0021FF]" />
                <span>Card Cover Image (Supabase Storage) *</span>
              </label>
              {coverImage && (
                <span className="text-[10px] font-mono text-emerald-600 flex items-center gap-1">
                  <CheckCircle2 size={12} /> Image Ready
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
              {coverImage ? (
                <div className="relative aspect-video rounded-xl overflow-hidden border border-line group">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={coverImage}
                    alt="Cover Preview"
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => setCoverImage("")}
                    className="absolute top-2 right-2 p-1.5 rounded-lg bg-black/70 text-rose-400 hover:bg-rose-500 hover:text-white transition-colors"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ) : (
                <div className="aspect-video rounded-xl border border-dashed border-line flex flex-col items-center justify-center text-soft text-xs font-mono gap-1 bg-page">
                  <ImageIcon size={24} />
                  <span>No cover image</span>
                </div>
              )}

              <div className="sm:col-span-2 flex flex-col gap-2">
                <input
                  type="file"
                  ref={coverInputRef}
                  onChange={handleCoverUpload}
                  accept="image/*"
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={isUploadingCover}
                  onClick={() => coverInputRef.current?.click()}
                  className="inline-flex items-center justify-center gap-2 bg-brand-soft hover:bg-brand-soft/80 text-[#0021FF] border border-brand-soft font-mono font-bold text-xs px-4 py-3 rounded-xl transition-colors disabled:opacity-50"
                >
                  {isUploadingCover ? (
                    <>
                      <Loader2 size={14} className="animate-spin" />
                      <span>Uploading to Supabase...</span>
                    </>
                  ) : (
                    <>
                      <Upload size={14} />
                      <span>{coverImage ? "Change Cover Image" : "Upload Cover Image"}</span>
                    </>
                  )}
                </button>
                <p className="text-[10px] font-mono text-muted">
                  Recommended ratio 16:10 or 16:9 (e.g. 1200×750px). Saved directly to your Supabase `office-images` bucket.
                </p>
              </div>
            </div>
          </div>

          {/* SECTION 4: UNLIMITED GALLERY IMAGES */}
          <div className="flex flex-col gap-3 p-4 rounded-xl bg-card border border-line shadow-sm">
            <div className="flex items-center justify-between">
              <label className="text-xs font-mono font-bold uppercase text-ink flex items-center gap-2">
                <Layers size={14} className="text-[#0021FF]" />
                <span>Gallery Images for Slug Page ({galleryImages.length} uploaded)</span>
              </label>
              <input
                type="file"
                ref={galleryInputRef}
                onChange={handleGalleryUpload}
                accept="image/*"
                multiple
                className="hidden"
              />
              <button
                type="button"
                disabled={isUploadingGallery}
                onClick={() => galleryInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 bg-chip hover:bg-chip-hover text-ink font-mono text-xs px-3 py-1.5 rounded-lg border border-line transition-colors disabled:opacity-50"
              >
                {isUploadingGallery ? (
                  <>
                    <Loader2 size={12} className="animate-spin" />
                    <span>Uploading...</span>
                  </>
                ) : (
                  <>
                    <Plus size={12} />
                    <span>Add Gallery Images</span>
                  </>
                )}
              </button>
            </div>

            {galleryImages.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
                {galleryImages.map((imgUrl, idx) => (
                  <div
                    key={idx}
                    className="relative aspect-square rounded-xl overflow-hidden border border-line group"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={imgUrl}
                      alt={`Gallery ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveGalleryImage(idx)}
                      className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center text-rose-400 transition-opacity"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs font-mono text-muted italic py-2">
                No gallery images added yet. Click &quot;Add Gallery Images&quot; to select multiple photos for the slug page.
              </p>
            )}
          </div>

          {/* SECTION 5: CARD BULLET FEATURES (EN & AR) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* English Features */}
            <div className="flex flex-col gap-3 p-4 rounded-xl bg-card border border-line shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold uppercase text-ink">
                  Card Bullets (EN)
                </span>
                <button
                  type="button"
                  onClick={handleAddFeatureEn}
                  className="text-xs font-mono text-[#0021FF] hover:underline flex items-center gap-1"
                >
                  <Plus size={12} /> Add bullet
                </button>
              </div>
              <div className="flex flex-col gap-2">
                {featuresEn.map((feat, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={feat}
                      onChange={(e) => handleUpdateFeatureEn(idx, e.target.value)}
                      placeholder="e.g. Dedicated workspaces"
                      className="flex-1 bg-input border border-line rounded-lg px-3 py-2 text-xs text-ink placeholder:text-soft outline-none focus:border-[#0021FF] transition-colors"
                    />
                    {featuresEn.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveFeatureEn(idx)}
                        className="p-2 text-soft hover:text-rose-500 transition-colors"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Arabic Features */}
            <div
              className="flex flex-col gap-3 p-4 rounded-xl bg-card border border-line shadow-sm text-right"
              dir="rtl"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold uppercase text-ink">
                  نقاط المميزات بالكارت (عربي)
                </span>
                <button
                  type="button"
                  onClick={handleAddFeatureAr}
                  className="text-xs font-mono text-[#0021FF] hover:underline flex items-center gap-1"
                >
                  <Plus size={12} /> إضافة ميزة
                </button>
              </div>
              <div className="flex flex-col gap-2">
                {featuresAr.map((feat, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={feat}
                      onChange={(e) => handleUpdateFeatureAr(idx, e.target.value)}
                      placeholder="مثال: مساحات عمل مخصصة"
                      className="flex-1 bg-input border border-line rounded-lg px-3 py-2 text-xs text-ink placeholder:text-soft outline-none focus:border-[#0021FF] transition-colors font-sans"
                    />
                    {featuresAr.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveFeatureAr(idx)}
                        className="p-2 text-soft hover:text-rose-500 transition-colors"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Modal Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-line">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl bg-chip hover:bg-chip-hover text-muted hover:text-ink font-mono text-xs font-bold uppercase transition-colors border border-line"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving || isUploadingCover || isUploadingGallery}
              className="inline-flex items-center gap-2 bg-[#0021FF] hover:bg-[#0021FF]/90 text-white font-mono font-bold text-xs uppercase px-6 py-2.5 rounded-xl shadow-[0_0_20px_rgba(0,33,255,0.4)] transition-all disabled:opacity-50"
            >
              {isSaving ? (
                <>
                  <Loader2 size={14} className="animate-spin" />
                  <span>Saving Office...</span>
                </>
              ) : (
                <>
                  <Sparkles size={14} />
                  <span>{isEditing ? "Update Office" : "Create Office"}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
