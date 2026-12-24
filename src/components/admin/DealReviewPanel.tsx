"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/components/LanguageContext";
import { submitReview } from "@/app/admin/reviews";
import type { dealReviews } from "@/db/schema";
export default function DealReviewPanel({
  viewer,
  manager,
  rows,
  deals,
}: {
  viewer: string;
  manager: boolean;
  rows: (typeof dealReviews.$inferSelect)[];
  deals: { id: number; code: string; owner: string | null; price: number; discount: boolean }[];
}) {
  const ar = useLanguage().language === "ar";
  const router = useRouter();
  const [id, select] = useState("");
  const [kind, choose] = useState<"DISCOUNT" | "CANCEL">("CANCEL");
  const [message, show] = useState("");
  const [busy, setBusy] = useState(false);
  const current = deals.find((d) => String(d.id) === id);
  async function act(input: Parameters<typeof submitReview>[0]) {
    setBusy(true);
    try {
      const result = await submitReview(input);
      show(result.success ? (ar ? "تم الحفظ" : "Saved") : result.error || "Error");
      if (result.success) {
        select("");
        choose("CANCEL");
        router.refresh();
      }
    } catch {
      show(ar ? "تعذر الحفظ" : "Unable to save");
    } finally {
      setBusy(false);
    }
  }
  return (
    <details className="my-3 bg-surface border border-line p-4 rounded-xl text-sm text-ink">
      <summary className="cursor-pointer font-bold">
        {ar ? "طلبات الخصم والإلغاء" : "Discount and cancellation requests"} ({rows.length})
      </summary>
      {rows.map((r) => (
        <div key={r.id} className="flex flex-wrap items-center gap-3 py-3 border-b border-line">
          <b>{deals.find((d) => d.id === r.contractId)?.code}</b>
          <span>
            {r.kind === "CANCEL" ? (ar ? "إلغاء" : "Cancel") : "EGP " + r.previousPrice + " → " + r.proposedPrice}
          </span>
          <span>{r.reason}</span>
          {manager && viewer !== r.requestedBy && viewer !== r.assignedAgent ? (
            <>
              <button
                className="btn-lux-gold p-2"
                disabled={busy}
                onClick={() => {
                  if (confirm(ar ? "تأكيد تنفيذ الطلب؟" : "Approve and apply this request?"))
                    void act({ id: r.contractId, reviewId: r.id, decision: "APPROVED" });
                }}
              >
                {ar ? "موافقة" : "Approve"}
              </button>
              <button
                disabled={busy}
                onClick={() => act({ id: r.contractId, reviewId: r.id, decision: "REJECTED" })}
              >
                {ar ? "رفض" : "Reject"}
              </button>
            </>
          ) : (
            <span>{ar ? "بانتظار مدير آخر" : "Pending independent review"}</span>
          )}
        </div>
      ))}
      <form
        key={id}
        className="flex items-center flex-wrap gap-3 mt-4"
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          void act({
            id: Number(id),
            kind,
            reason: String(f.get("reason")),
            price: kind === "DISCOUNT" ? Number(f.get("price")) : undefined,
          });
        }}
      >
        <select
          className="field-input !w-auto"
          required
          value={id}
          onChange={(e) => {
            select(e.target.value);
            choose("CANCEL");
          }}
        >
          <option value="">{ar ? "اختر الصفقة" : "Choose deal"}</option>
          {deals
            .filter((d) => !rows.some((r) => r.contractId === d.id))
            .map((d) => (
              <option key={d.id} value={d.id}>
                {d.code} · EGP {d.price.toLocaleString()}
              </option>
            ))}
        </select>
        <select
          className="field-input !w-auto"
          value={kind}
          onChange={(e) => choose(e.target.value === "DISCOUNT" ? "DISCOUNT" : "CANCEL")}
        >
          <option value="CANCEL">{ar ? "إلغاء" : "Cancel deal"}</option>
          {current?.discount && <option value="DISCOUNT">{ar ? "خصم" : "Discount"}</option>}
        </select>
        {kind === "DISCOUNT" && (
          <input
            className="field-input !w-auto"
            name="price"
            required
            type="number"
            min=".01"
            max={(current?.price || 0) - 0.01}
            step=".01"
            placeholder={ar ? "السعر بعد الخصم" : "Final price (EGP)"}
          />
        )}
        <input
          className="field-input !w-auto"
          required
          maxLength={500}
          name="reason"
          placeholder={ar ? "السبب" : "Reason"}
        />
        <button className="btn-lux-gold p-2" disabled={!id || busy}>
          {ar ? "طلب موافقة" : "Request approval"}
        </button>
      </form>
      <p role="status">{message}</p>
    </details>
  );
}
