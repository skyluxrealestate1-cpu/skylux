"use client";
import { useState } from "react";
import { useLanguage } from "@/components/LanguageContext";
import { getRoleLabel } from "@/lib/rbac-shared";
import { transferPortfolio } from "@/app/admin/skylux-actions";
export function StaffLabel({ en, ar, role }: { en?: string; ar?: string; role?: string }) {
  const arabic = useLanguage().language === "ar";
  return <>{role ? getRoleLabel(role, arabic) : arabic ? ar : en}</>;
}
export function TransferPortfolio({ id, targets }: { id: string; targets: { id: string; name: string }[] }) {
  const ar = useLanguage().language === "ar";
  const [message, setMessage] = useState("");
  return (
    <div>
      <select
        className="bg-surface"
        value=""
        onChange={async (e) => {
          const to = e.target.value;
          if (
            !to ||
            !confirm(
              ar
                ? "نقل جميع العملاء والمهام المفتوحة إلى الموظف المحدد؟"
                : "Transfer all unarchived leads and open tasks to this employee?",
            )
          )
            return;
          const r = await transferPortfolio(id, to);
          setMessage(r.success ? (ar ? "تم النقل" : "Transferred") : r.error || "Error");
        }}
      >
        <option value="">{ar ? "نقل العملاء إلى" : "Transfer leads to"}</option>
        {targets
          .filter((t) => t.id !== id)
          .map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
      </select>
      {message}
    </div>
  );
}
