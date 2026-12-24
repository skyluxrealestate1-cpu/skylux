"use client";

import { useState } from "react";
import { FileDown, FileSpreadsheet } from "lucide-react";
import { useLanguage } from "@/components/LanguageContext";
import { logSkyLuxReportExportAction } from "@/app/admin/skylux-actions";

export default function ReportExport({
  title,
  headers,
  rows,
  period = "",
}: {
  title: string;
  headers: string[];
  rows: (string | number | null)[][];
  period?: string;
}) {
  const ar = useLanguage().language === "ar";
  const [error, setError] = useState("");

  async function save(format: "PDF" | "Excel") {
    setError("");
    const result = await logSkyLuxReportExportAction({
      title,
      format,
      period,
      rows: String(rows.length),
    });
    if (!result.success) {
      setError(result.error || (ar ? "غير مصرح بالتصدير" : "Export denied"));
      return;
    }

    const now = new Date();
    const issueDate = new Intl.DateTimeFormat(ar ? "ar-EG" : "en-GB", {
      timeZone: "Africa/Cairo",
      dateStyle: "medium",
      timeStyle: "short",
    }).format(now);
    const fileDate = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Africa/Cairo",
    }).format(now);
    const activePeriod = period || (ar ? "كل الفترات" : "All periods");
    const caption = [title, activePeriod, issueDate].join(" · ");

    if (format === "Excel") {
      const x = await import("xlsx");
      const wb = x.utils.book_new();
      x.utils.book_append_sheet(
        wb,
        x.utils.aoa_to_sheet([
          ["SkyLux Properties — " + title],
          [(ar ? "الفترة: " : "Period: ") + activePeriod, (ar ? "تاريخ الإصدار: " : "Issued: ") + issueDate],
          [],
          headers,
          ...rows,
        ]),
        "SkyLux"
      );
      x.writeFile(wb, `SkyLux-${fileDate}.xlsx`);
      return;
    }

    const frame = document.createElement("iframe");
    frame.style.cssText = "position:fixed;left:-10000px;width:1080px;height:820px";
    document.body.appendChild(frame);
    const doc = frame.contentDocument!;
    const win = frame.contentWindow!;
    doc.title = "SkyLux — " + title;
    doc.documentElement.lang = ar ? "ar" : "en";
    doc.documentElement.dir = ar ? "rtl" : "ltr";

    const style = doc.createElement("style");
    style.textContent = `
      @page { size: A4 landscape; margin: 12mm; }
      body { font-family: 'IBM Plex Sans Arabic', 'Noto Sans Arabic', Tahoma, Arial, sans-serif; font-size: 12px; color: #0B1428; margin: 0; }
      .hdr { display: flex; align-items: center; justify-content: space-between; gap: 16px; border-bottom: 3px solid #D4AF37; padding-bottom: 12px; margin-bottom: 14px; }
      .brand { display: flex; align-items: center; gap: 12px; }
      .crest { width: 42px; height: 42px; border-radius: 50%; background: #0B1428; border: 2px solid #D4AF37; color: #D4AF37; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 15px; letter-spacing: 1px; }
      .logo-img { height: 40px; width: auto; object-fit: contain; }
      .brand-title { font-size: 18px; font-weight: 800; color: #0B1428; margin: 0; }
      .brand-sub { font-size: 11px; color: #5C4810; margin: 2px 0 0; font-weight: 600; }
      .meta { text-align: end; font-size: 11px; color: #3E4557; line-height: 1.6; }
      .meta strong { color: #0B1428; }
      table { width: 100%; border-collapse: collapse; margin-top: 8px; }
      th { background: #0B1428; color: #FCFBF7; padding: 8px 10px; text-align: start; font-size: 11px; border-bottom: 2px solid #D4AF37; }
      td { padding: 7px 10px; text-align: start; border-bottom: 1px solid #E2DACA; font-size: 11.5px; }
      tr:nth-child(even) td { background: #FAF8F3; }
      tr { break-inside: avoid; }
    `;
    doc.head.append(style);

    const origin = window.location.origin;
    const escapeText=(value:string)=>{
      const span=doc.createElement("span");
      span.textContent=value;
      return span.innerHTML;
    };
    const headerDiv = doc.createElement("div");
    headerDiv.className = "hdr";
    headerDiv.innerHTML = `
      <div class="brand">
        <img class="logo-img" src="${origin}/logo.png" alt="SkyLux" onerror="this.style.display='none'" />
        <div class="crest">SL</div>
        <div>
          <p class="brand-title">SkyLux Properties — ${escapeText(title)}</p>
          <p class="brand-sub">${ar ? "تقرير رسمي مستخرج من نظام SkyLux CRM" : "Official SkyLux CRM Report"}</p>
        </div>
      </div>
      <div class="meta">
        <div><strong>${ar ? "الفترة / الفلتر:" : "Period / Filter:"}</strong> ${escapeText(activePeriod)}</div>
        <div><strong>${ar ? "تاريخ الإصدار (القاهرة):" : "Issued (Cairo):"}</strong> ${issueDate}</div>
        <div><strong>${ar ? "عدد السجلات:" : "Total Records:"}</strong> ${rows.length}</div>
      </div>
    `;
    doc.body.appendChild(headerDiv);

    const table = doc.body.appendChild(doc.createElement("table"));
    const head = table.createTHead().insertRow();
    for (const h of headers) {
      head.appendChild(doc.createElement("th")).textContent = h;
    }
    const body = table.createTBody();
    for (const row of rows) {
      const tr = body.insertRow();
      for (const v of row) {
        tr.insertCell().textContent = String(v ?? "—");
      }
    }

    const triggerPrint = () => {
      win.onafterprint = () => frame.remove();
      win.focus();
      win.print();
    };

    const img = doc.querySelector("img");
    if (img && !img.complete) {
      img.onload = triggerPrint;
      img.onerror = triggerPrint;
    } else {
      setTimeout(triggerPrint, 80);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2.5 print:hidden">
      <button
        type="button"
        className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B1428] hover:bg-[#16223D] text-[#FCFBF7] border border-[#D4AF37]/40 px-3.5 py-2 text-xs font-bold shadow-xs transition-colors cursor-pointer"
        onClick={() => save("PDF")}
      >
        <FileDown size={14} className="text-[#D4AF37]" />
        <span>{ar ? "حفظ بصيغة PDF" : "Save as PDF"}</span>
      </button>
      <button
        type="button"
        className="inline-flex items-center gap-1.5 rounded-xl bg-surface hover:bg-chip text-ink border border-line px-3.5 py-2 text-xs font-bold shadow-xs transition-colors cursor-pointer"
        onClick={() => save("Excel")}
      >
        <FileSpreadsheet size={14} className="text-emerald-600 dark:text-emerald-400" />
        <span>{ar ? "تصدير Excel" : "Excel"}</span>
      </button>
      {error && (
        <span role="alert" className="text-xs font-semibold text-rose-500">
          {error}
        </span>
      )}
    </div>
  );
}
