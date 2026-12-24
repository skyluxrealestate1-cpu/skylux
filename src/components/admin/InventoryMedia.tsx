"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { saveMedia } from "@/app/admin/media-actions";
import { useLanguage } from "@/components/LanguageContext";

export default function InventoryMedia({
  id,
  kind,
  initial = [],
  onChange,
  onGallery,
  onPending,
  editable = true,
}: {
  id: number;
  kind: "developer" | "sector" | "photos" | "plan";
  initial?: string[];
  onChange?: (v: string) => void;
  onGallery?: (urls: string[]) => void;
  onPending?: (pending: boolean) => void;
  editable?: boolean;
}) {
  const router = useRouter();
  const ar = useLanguage().language === "ar";
  const [urls, setUrls] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const labels = {
    developer: ["Developer cover", "غلاف المطور"],
    sector: ["Project cover", "غلاف المشروع"],
    photos: ["Unit photos", "صور الوحدة"],
    plan: ["Floor plan", "المخطط"],
  };
  async function upload(files: File[]) {
    if (!files.length) return;
    onPending?.(true);
    setBusy(true);
    setError("");
    try {
      const next = kind === "photos" ? [...urls] : [];
      if (next.length + files.length > 30)
        throw Error(ar ? "الحد الأقصى ٣٠ صورة" : "Maximum 30 images");
      for (const file of files) {
        if (
          file.size > 4 * 1024 * 1024 ||
          !["image/jpeg", "image/png", "image/webp"].includes(file.type)
        )
          throw Error("JPG, PNG, WebP • 4 MB");
        const form = new FormData();
        form.set("file", file);
        const response = await fetch("/api/offices/upload", {
          method: "POST",
          body: form,
        });
        const data = await response.json();
        if (!response.ok || !data.url)
          throw Error(data.error || "Upload failed");
        next.push(data.url);
      }
      setUrls(next);
      onGallery?.(next);
      onChange?.(next[0] || "");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      onPending?.(false);
      setBusy(false);
    }
  }
  return (
    <section className="my-2 space-y-2 text-xs">
      <strong>{labels[kind][ar ? 1 : 0]}</strong>
      <div className="flex gap-2 flex-wrap">
        {urls.filter(Boolean).map((url, i) => (
          <div key={url}>
            <a href={url} target="_blank" rel="noreferrer">
              <img
                src={url}
                alt={labels[kind][ar ? 1 : 0]}
                className="w-28 h-20 object-contain rounded"
              />
            </a>
            {editable && (
              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  const next = urls.filter((_, j) => j !== i);
                  setUrls(next);
                  onGallery?.(next);
                  onChange?.(next[0] || "");
                }}
              >
                {ar ? "إزالة" : "Remove"}
              </button>
            )}
          </div>
        ))}
      </div>
      {editable && (
        <>
          <label className="block cursor-pointer rounded-xl border border-dashed border-line p-3 text-center bg-chip">
            <span className="font-bold">
              {busy
                ? ar
                  ? "جارٍ الرفع…"
                  : "Uploading…"
                : ar
                  ? "اختر من الجهاز"
                  : "Choose from device"}
            </span>
            <span className="block text-muted" dir="ltr">
              JPG, PNG, WebP · 4 MB
            </span>
            <input
              className="sr-only"
              aria-label={labels[kind][ar ? 1 : 0]}
              type="file"
              multiple={kind === "photos"}
              accept="image/png,image/jpeg,image/webp"
              disabled={busy}
              onChange={(e) => {
                void upload(Array.from(e.target.files || []));
                e.target.value = "";
              }}
            />
          </label>
          {!onChange && !onGallery && (
            <button
              type="button"
              disabled={busy}
              className="px-3 py-2 rounded bg-[#d4af37] text-black"
              onClick={async () => {
                setBusy(true);
                try {
                  await saveMedia(id, kind, urls);
                  setError(ar ? "تم الحفظ" : "Saved");
                  router.refresh();
                } catch {
                  setError(ar ? "تعذر الحفظ" : "Save failed");
                } finally {
                  setBusy(false);
                }
              }}
            >
              {ar ? "حفظ" : "Save"}
            </button>
          )}
          <span role="status">{busy ? "…" : error}</span>
        </>
      )}
    </section>
  );
}
