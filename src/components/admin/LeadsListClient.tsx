"use client";

import SkySelect from "@/components/admin/SkySelect";
import React, { useState, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import * as XLSX from "xlsx";
import {
  Plus,
  Upload,
  SlidersHorizontal,
  UserCheck,
  Phone,
  MessageCircle,
  Search,
  AlertTriangle,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  Loader2,
} from "lucide-react";
import type { BusinessRequest } from "@/db/queries/business-requests";
import type { PaginatedResult } from "@/types";
import type { LeadSortRule } from "@/lib/lead-sort";
import { useLanguage } from "@/components/LanguageContext";
import { translateLeadSource } from "@/lib/translate-lead";
import { getSkyLuxStageDef, SKYLUX_STAGE_DEFINITIONS } from "@/lib/skylux-stages";
import NewLeadModal from "@/components/admin/skylux/NewLeadModal";
import {
  importSkyLuxLeadsAction,
  bulkAssignSkyLuxLeadsAction,
  logLeadInteractionAction,
} from "@/app/admin/skylux-actions";

interface LeadsListClientProps {
  result: PaginatedResult<BusinessRequest>;
  duplicateMap: Record<number, Array<{ id: number; requestId: string; companyName: string; status: string }>>;
  admins: Array<{ id: string; name: string; email: string; role: string }>;
  isSuperAdmin: boolean;
  userName: string;
  search: string;
  source: string;
  area?: string;
  status: string;
  priority: string;
  assignedTo: string;
  followUp: string;
  page: number;
  sortRules?: LeadSortRule[];
}

export default function LeadsListClient({
  result,
  duplicateMap,
  admins,
  isSuperAdmin,
  search: initialSearch,
  source: initialSource,
  area: initialArea = "",
  status: initialStatus,
  assignedTo: initialAssignedTo,
  followUp: initialFollowUp,
  page,
}: LeadsListClientProps) {
  const { language } = useLanguage();
  const isAr = language === "ar";
  const router = useRouter();
  const [now]=useState(()=>Date.now());
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [newLeadOpen, setNewLeadOpen] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(
    Boolean(initialSearch || initialSource || initialArea || initialStatus || initialFollowUp)
  );
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [targetAgentId, setTargetAgentId] = useState("");

  const [searchText, setSearchText] = useState(initialSearch);
  const [selectedLeadId, setSelectedLeadId] = useState<number | null>(
    result.data[0]?.id ?? null
  );
  const [checkedIds, setCheckedIds] = useState<number[]>([]);
  const [busyMessage, setBusyMessage] = useState("");
  const [toast, setToast] = useState("");

  const visibleAgents = admins
    .filter((a) => a.role !== "DEV_ADMIN")
    .map((a) => ({ id: a.id, name: a.name.split(" (")[0] }));

  const agentMap = new Map(visibleAgents.map((a) => [a.id, a.name]));

  const selectedLead =
    result.data.find((l) => l.id === selectedLeadId) || result.data[0] || null;

  const applyFilterParams = (overrides: Record<string, string>) => {
    const params = new URLSearchParams();
    const merged: Record<string, string> = {
      search: searchText,
      source: initialSource,
      area: initialArea,
      status: initialStatus,
      assignedTo: isSuperAdmin ? initialAssignedTo : "",
      followUp: initialFollowUp,
      ...overrides,
    };
    Object.entries(merged).forEach(([k, v]) => {
      if (v) params.set(k, v);
    });
    router.push(`/admin/buyer-workspace?${params.toString()}`);
  };

  // 2 Import Excel sheet matched by mobile number (PDF Page 10)
  const handleExcelFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusyMessage(isAr ? "جاري استيراد ملف الإكسل ومطابقة الأرقام..." : "Importing Excel & matching mobile numbers...");
    try {
      const buf = await file.arrayBuffer();
      const wb = XLSX.read(buf, { type: "array" });
      const ws = wb.Sheets[wb.SheetNames[0]];
      const json = XLSX.utils.sheet_to_json<Record<string, unknown>>(ws);

      const rows = json.map((r) => ({
        name: String(r.Name || r.name || r["Buyer Name"] || r["الاسم"] || "").trim(),
        phone: String(r.Phone || r.phone || r.Mobile || r["الموبايل"] || "").trim(),
        area: String(r.Area || r.area || r["المنطقة"] || "Madinaty").trim(),
        source: String(r.Source || r.source || "EXCEL_IMPORT").trim(),
        unitType: String(r.UnitType || r["Unit Type"] || "Apartment").trim(),
        budget: String(r.Budget || r.budget || "EGP 6–8M").trim(),
      }));

      const res = await importSkyLuxLeadsAction(rows);
      if (res.success && res.data) {
        setToast(
          isAr
            ? `تم استيراد ${res.data.created} عميل جديد ومطابقة ${res.data.matched} رقم موجود مسبقاً.`
            : `Imported ${res.data.created} new leads · ${res.data.matched} existing mobile numbers matched.`
        );
        router.refresh();
      } else {
        setToast(res.error || "Import failed");
      }
    } catch {
      setToast("Could not parse Excel sheet. Use columns: Name, Phone, Area, Budget.");
    } finally {
      setBusyMessage("");
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleBulkAssign = async () => {
    const ids = checkedIds.length > 0 ? checkedIds : selectedLead ? [selectedLead.id] : [];
    if (!ids.length || !targetAgentId) return;
    setBusyMessage(isAr ? "جاري تحويل العملاء..." : "Reassigning leads...");
    const res = await bulkAssignSkyLuxLeadsAction(ids, targetAgentId);
    setBusyMessage("");
    if (res.success) {
      setAssignModalOpen(false);
      setCheckedIds([]);
      setToast(isAr ? "تم نقل العملاء للمستشار بنجاح" : "Leads assigned successfully.");
      router.refresh();
    } else {
      setToast(res.error || "Assign failed");
    }
  };

  const computeNextStepBadge = (lead: BusinessRequest) => {
    const stageDef = getSkyLuxStageDef(lead.status);
    if (stageDef.code === "LOST") {
      return {
        text: lead.lostReason ? `Lost · ${lead.lostReason}` : isAr ? "مغلق" : "Lost",
        cls: "bg-[#9A2F2F]/15 text-[#9A2F2F] dark:text-[#F0DCA0]",
      };
    }
    if (stageDef.code === "COMMISSION_COLLECTED") {
      return {
        text: isAr ? "تم تحصيل العمولة" : "Won · Commission collected",
        cls: "bg-[#2F6B3A]/15 text-[#2F6B3A] dark:text-[#A7F3D0]",
      };
    }


    if (lead.followUpAt) {
      const due = new Date(lead.followUpAt);
      const diffDays = Math.floor((now - due.getTime()) / 86400000);
      if (due.getTime() < now && diffDays >= 1) {
        return {
          text: isAr ? `متأخر ${diffDays} يوم` : `Late by ${diffDays} ${diffDays === 1 ? "day" : "days"}`,
          cls: "bg-[#9A2F2F]/15 text-[#9A2F2F] dark:text-[#F0DCA0]",
        };
      }
    }

    const label = lead.nextStep || (stageDef.code === "NEW" ? "New, not called" : stageDef.neededToMoveOnEn);
    const isTodayOrCall =
      label.toLowerCase().includes("today") ||
      label.includes("اليوم") ||
      label.toLowerCase().includes("new");

    return {
      text: label,
      cls: isTodayOrCall
        ? "bg-[#F0DCA0] text-[#0B1428]"
        : "bg-chip text-ink border border-line",
    };
  };

  const handleSelectedCall = async () => {
    if (!selectedLead) return;
    await logLeadInteractionAction({
      leadId: selectedLead.id,
      channel: "CALL",
      summary: `Outbound call placed to ${selectedLead.name} (${selectedLead.phone})`,
      durationMinutes: 4,
    });
    setToast(isAr ? `تم تسجيل المكالمة في سجل ${selectedLead.name}` : `Call logged on ${selectedLead.name}'s record.`);
    window.open(`tel:${selectedLead.phone}`, "_self");
    router.refresh();
  };

  const handleSelectedWhatsApp = async () => {
    if (!selectedLead) return;
    const msg = isAr
      ? `أهلاً أستاذ ${selectedLead.name}، معك SkyLux Properties بخصوص استفسارك في ${selectedLead.area || "مدينتي"}.`
      : `Hello ${selectedLead.name}, this is SkyLux Properties regarding your property inquiry in ${selectedLead.area || "Madinaty"}.`;
    await logLeadInteractionAction({
      leadId: selectedLead.id,
      channel: "WHATSAPP",
      summary: `Opened WhatsApp chat with ${selectedLead.name}`,
    });
    const digits = selectedLead.phone.replace(/\D/g, "").replace(/^0/, "20");
    window.open(`https://wa.me/${digits}?text=${encodeURIComponent(msg)}`, "_blank");
    router.refresh();
  };

  return (
    <div className="space-y-5 pb-16">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#A0801F] dark:text-[#D4AF37]">
            {isAr ? "الشاشة 2 · العملاء" : "SCREEN 2 · LEADS"}
          </div>
          <h1 className="font-serif-lux text-3xl sm:text-4xl font-bold text-ink mt-0.5">
            {isAr ? "كل عميل، المستشار المسؤول والخطوة التالية" : "Every lead, its owner and next step"}
          </h1>
        </div>
        <div className="text-xs font-semibold text-muted">
          {result.total} {isAr ? "عميل مسجل" : "buyer records"}
        </div>
      </div>

      {/* Action Toolbar: 1 + New lead | 2 Import | 3 Filters | 4 Assign (PDF Page 10) */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          {/* 1 + New lead */}
          <button
            type="button"
            onClick={() => setNewLeadOpen(true)}
            className="btn-lux-gold px-4 py-2.5 text-xs inline-flex items-center gap-1.5"
          >
            <Plus size={14} />
            <span>{isAr ? "+ عميل جديد" : "+ New lead"}</span>
          </button>

          {/* 2 Import Excel */}
          <input
            ref={fileInputRef}
            type="file"
            accept=".xlsx,.xls,.csv"
            onChange={handleExcelFile}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="px-4 py-2.5 rounded-xl bg-surface hover:bg-chip border border-line text-xs font-bold text-ink inline-flex items-center gap-1.5 shadow-sm transition-colors"
          >
            <Upload size={14} className="text-[#A0801F] dark:text-[#D4AF37]" />
            <span>{isAr ? "استيراد إكسل" : "Import"}</span>
          </button>

          {/* 3 Filters */}
          <button
            type="button"
            onClick={() => setFiltersOpen(!filtersOpen)}
            className={`px-4 py-2.5 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 transition-colors ${
              filtersOpen
                ? "bg-[#D4AF37] text-[#0B1428] border-[#D4AF37] shadow-sm"
                : "bg-surface hover:bg-chip text-ink border-line shadow-sm"
            }`}
          >
            <SlidersHorizontal size={14} />
            <span>{isAr ? "تصفية" : "Filters"}</span>
          </button>

          {/* 4 Assign (Managers only) */}
          {isSuperAdmin && (
            <button
              type="button"
              onClick={() => setAssignModalOpen(true)}
              className="px-4 py-2.5 rounded-xl bg-surface hover:bg-chip border border-line text-xs font-bold text-ink inline-flex items-center gap-1.5 shadow-sm transition-colors"
            >
              <UserCheck size={14} className="text-[#A0801F] dark:text-[#D4AF37]" />
              <span>
                {isAr ? "تعيين لمستشار" : "Assign"}
                {checkedIds.length > 0 ? ` (${checkedIds.length})` : ""}
              </span>
            </button>
          )}
        </div>

        {/* Quick Search */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            applyFilterParams({ search: searchText, page: "1" });
          }}
          className="relative w-full sm:w-64"
        >
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-soft" />
          <input
            type="text"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder={isAr ? "بحث بالاسم أو الموبايل..." : "Search buyer or mobile..."}
            className="field-input !py-2 !pl-9 !text-xs"
          />
        </form>
      </div>

      {/* Status Toast / Busy Notice */}
      {(busyMessage || toast) && (
        <div className="p-3 rounded-xl bg-surface border border-[#D4AF37]/40 text-xs font-semibold text-ink flex items-center justify-between">
          <span className="flex items-center gap-2">
            {busyMessage && <Loader2 size={14} className="animate-spin text-[#D4AF37]" />}
            <span>{busyMessage || toast}</span>
          </span>
          {toast && (
            <button onClick={() => setToast("")} className="text-soft hover:text-ink">
              ✕
            </button>
          )}
        </div>
      )}

      {/* Collapsible Filter Drawer */}
      {filtersOpen && (
        <div className="p-4 rounded-2xl bg-surface border border-line shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <SkySelect
            value={initialSource}
            onChange={(e) => applyFilterParams({ source: e.target.value, page: "1" })}
            className="field-input !py-2 !text-xs"
          >
            <option value="">{isAr ? "كل المصادر" : "All sources"}</option>
            <option value="META_AD">Meta ad</option>
            <option value="WEBSITE">Website</option>
            <option value="WHATSAPP">WhatsApp</option>
            <option value="PHONE_CALL">Phone call</option>
            <option value="WALK_IN">Walk-in</option>
          </SkySelect>

          <SkySelect
            value={initialArea}
            onChange={(e) => applyFilterParams({ area: e.target.value, page: "1" })}
            className="field-input !py-2 !text-xs"
          >
            <option value="">{isAr ? "كل المناطق" : "All areas"}</option>
            <option value="Madinaty">Madinaty</option>
            <option value="Future City">Future City</option>
            <option value="Wesal">Wesal</option>
            <option value="New Cairo">New Cairo</option>
          </SkySelect>

          <SkySelect
            value={initialStatus}
            onChange={(e) => applyFilterParams({ status: e.target.value, page: "1" })}
            className="field-input !py-2 !text-xs"
          >
            <option value="">{isAr ? "كل المراحل (9)" : "All 9 sales stages"}</option>
            {SKYLUX_STAGE_DEFINITIONS.map((st) => (
              <option key={st.code} value={st.code}>
                {st.numberLabel}. {isAr ? st.labelAr : st.labelEn}
              </option>
            ))}
          </SkySelect>

          {isSuperAdmin && (
            <SkySelect
              value={initialAssignedTo}
              onChange={(e) => applyFilterParams({ assignedTo: e.target.value, page: "1" })}
              className="field-input !py-2 !text-xs"
            >
              <option value="">{isAr ? "كل المستشارين" : "All agents"}</option>
              {visibleAgents.map((ag) => (
                <option key={ag.id} value={ag.id}>
                  {ag.name}
                </option>
              ))}
            </SkySelect>
          )}

          <div className="flex items-center gap-2">
            <SkySelect
              value={initialFollowUp}
              onChange={(e) => applyFilterParams({ followUp: e.target.value, page: "1" })}
              className="field-input !py-2 !text-xs flex-1"
            >
              <option value="">{isAr ? "كل المتابعات" : "All follow-ups"}</option>
              <option value="OVERDUE">{isAr ? "متأخرة (Late)" : "Late follow-ups"}</option>
              <option value="TODAY">{isAr ? "مستحقة اليوم" : "Due today"}</option>
            </SkySelect>
            <button
              type="button"
              onClick={() => router.push("/admin/buyer-workspace")}
              className="px-3 py-2 rounded-xl bg-chip hover:bg-chip-hover text-xs font-semibold text-ink"
            >
              {isAr ? "مسح" : "Reset"}
            </button>
          </div>
        </div>
      )}

      {/* Leads Table (PDF Page 10) */}
      <div className="rounded-2xl bg-surface border border-line shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-start border-collapse">
            <thead>
              <tr className="border-b border-line text-[11px] font-bold uppercase tracking-wider text-muted bg-page/40">
                <th className="py-3.5 px-4 w-10 text-start">
                  <input
                    type="checkbox"
                    checked={
                      result.data.length > 0 &&
                      checkedIds.length === result.data.length
                    }
                    onChange={(e) =>
                      setCheckedIds(
                        e.target.checked ? result.data.map((l) => l.id) : []
                      )
                    }
                    className="rounded accent-[#D4AF37]"
                  />
                </th>
                <th className="py-3.5 px-4 text-start">{isAr ? "العميل" : "Name"}</th>
                <th className="py-3.5 px-4 text-start">{isAr ? "المصدر" : "Source"}</th>
                <th className="py-3.5 px-4 text-start">{isAr ? "المنطقة" : "Area"}</th>
                <th className="py-3.5 px-4 text-start">{isAr ? "المرحلة" : "Stage"}</th>
                <th className="py-3.5 px-4 text-start">{isAr ? "المستشار" : "Owner"}</th>
                <th className="py-3.5 px-4 text-start">{isAr ? "الخطوة التالية" : "Next step"}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line text-sm">
              {result.data.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-xs text-muted">
                    {isAr ? "لا يوجد عملاء مطابقون للبحث." : "No buyer records match your current filters."}
                  </td>
                </tr>
              ) : (
                result.data.map((lead) => {
                  const isSelected = selectedLead?.id === lead.id;
                  const stageDef = getSkyLuxStageDef(lead.status);
                  const nextBadge = computeNextStepBadge(lead);
                  const dupes = duplicateMap[lead.id] || [];
                  const ownerName =
                    (lead.assignedTo && agentMap.get(lead.assignedTo)) ||
                    (isAr ? "غير معين" : "Unassigned");

                  return (
                    <tr
                      key={lead.id}
                      onClick={() => setSelectedLeadId(lead.id)}
                      className={`cursor-pointer transition-colors ${
                        isSelected
                          ? "bg-[#F0DCA0]/25 dark:bg-[#22304F]/60"
                          : "hover:bg-page/50"
                      }`}
                    >
                      <td className="py-3.5 px-4" onClick={(e) => e.stopPropagation()}>
                        <input
                          type="checkbox"
                          checked={checkedIds.includes(lead.id)}
                          onChange={(e) =>
                            setCheckedIds((prev) =>
                              e.target.checked
                                ? [...prev, lead.id]
                                : prev.filter((id) => id !== lead.id)
                            )
                          }
                          className="rounded accent-[#D4AF37]"
                        />
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2 flex-wrap">
                          <Link
                            href={`/admin/leads/${lead.id}`}
                            onClick={(e) => e.stopPropagation()}
                            className="font-bold text-ink hover:text-[#A0801F] dark:hover:text-[#D4AF37] hover:underline"
                          >
                            {lead.name}
                          </Link>
                          {dupes.length > 0 && (
                            <span
                              title="Repeated mobile number"
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#F0DCA0] text-[#0B1428] text-[10px] font-bold"
                            >
                              <AlertTriangle size={10} />
                              <span>{isAr ? "رقم مكرر" : "Repeated phone"}</span>
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-muted mt-0.5">
                          <span dir="ltr">{lead.phone}</span>
                          {lead.budgetLabel ? ` · ${lead.budgetLabel}` : ""}
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-xs font-medium text-muted">
                        {translateLeadSource(lead.source, isAr)}
                      </td>

                      <td className="py-3.5 px-4 text-xs font-semibold text-ink">
                        {lead.area || lead.industry || "Madinaty"}
                      </td>

                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                            stageDef.code === "COMMISSION_COLLECTED" || stageDef.code === "CONTRACT_SIGNED"
                              ? "bg-[#2F6B3A]/15 text-[#2F6B3A] dark:text-[#A7F3D0]"
                              : stageDef.code === "LOST"
                              ? "bg-[#9A2F2F]/15 text-[#9A2F2F] dark:text-[#F0DCA0]"
                              : "bg-chip text-ink"
                          }`}
                        >
                          <span>{stageDef.numberLabel}.</span>
                          <span>{isAr ? stageDef.labelAr : stageDef.labelEn}</span>
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-xs font-semibold text-ink">
                        {ownerName}
                      </td>

                      <td className="py-3.5 px-4">
                        <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${nextBadge.cls}`}>
                          {nextBadge.text}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        {result.totalPages > 1 && (
          <div className="px-4 py-3 border-t border-line flex items-center justify-between text-xs text-muted">
            <span>
              {isAr
                ? `صفحة ${page} من ${result.totalPages}`
                : `Page ${page} of ${result.totalPages}`}
            </span>
            <div className="flex items-center gap-2">
              <button
                disabled={page <= 1}
                onClick={() => applyFilterParams({ page: String(page - 1) })}
                className="p-1.5 rounded-lg bg-chip disabled:opacity-40"
              >
                <ChevronLeft size={14} />
              </button>
              <button
                disabled={page >= result.totalPages}
                onClick={() => applyFilterParams({ page: String(page + 1) })}
                className="p-1.5 rounded-lg bg-chip disabled:opacity-40"
              >
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Selected Lead Action Bar: Selected: Ahmed Samir | 5 Call | 6 WhatsApp (PDF Page 10) */}
      {selectedLead && (
        <div className="sticky bottom-16 md:bottom-4 z-20 p-4 rounded-2xl bg-surface border-2 border-[#D4AF37]/60 shadow-xl flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="text-xs sm:text-sm font-bold text-ink">
              {isAr ? "المحدد:" : "Selected:"}{" "}
              <span className="text-[#A0801F] dark:text-[#D4AF37]">{selectedLead.name}</span>
            </span>
            <Link
              href={`/admin/leads/${selectedLead.id}`}
              className="inline-flex items-center gap-1 text-xs font-bold text-muted hover:text-ink underline"
            >
              <span>{isAr ? "فتح الملف الكامل" : "Open buyer profile"}</span>
              <ExternalLink size={12} />
            </Link>
          </div>

          <div className="flex items-center gap-2.5">
            {/* 5 Call */}
            <button
              type="button"
              onClick={handleSelectedCall}
              className="btn-sky-navy px-4 py-2 text-xs inline-flex items-center gap-2"
            >
              <Phone size={13} className="text-[#D4AF37]" />
              <span>{isAr ? "اتصال وتسجيل" : "Call"}</span>
            </button>

            {/* 6 WhatsApp */}
            <button
              type="button"
              onClick={handleSelectedWhatsApp}
              className="btn-sky-navy px-4 py-2 text-xs inline-flex items-center gap-2"
            >
              <MessageCircle size={13} className="text-[#D4AF37]" />
              <span>{isAr ? "واتساب" : "WhatsApp"}</span>
            </button>
          </div>
        </div>
      )}

      {/* Bulk Assign Modal (Managers only) */}
      {assignModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1428]/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl bg-surface border border-line p-6 space-y-4 shadow-2xl">
            <h3 className="font-serif-lux text-2xl font-bold text-ink">
              {isAr ? "تحويل العملاء لمستشار آخر" : "Assign leads to agent"}
            </h3>
            <p className="text-xs text-muted">
              {checkedIds.length > 0
                ? `${checkedIds.length} leads selected`
                : selectedLead
                ? `Assigning ${selectedLead.name}`
                : "Select a lead first"}
            </p>
            <SkySelect
              value={targetAgentId}
              onChange={(e) => setTargetAgentId(e.target.value)}
              className="field-input !py-2.5"
            >
              <option value="">{isAr ? "اختر المستشار..." : "Choose sales agent..."}</option>
              {visibleAgents.map((ag) => (
                <option key={ag.id} value={ag.id}>
                  {ag.name}
                </option>
              ))}
            </SkySelect>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setAssignModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-chip text-xs font-semibold text-ink"
              >
                {isAr ? "إلغاء" : "Cancel"}
              </button>
              <button
                type="button"
                onClick={handleBulkAssign}
                className="btn-lux-gold px-5 py-2 text-xs"
              >
                {isAr ? "تأكيد التحويل" : "Assign agent"}
              </button>
            </div>
          </div>
        </div>
      )}

      <NewLeadModal
        open={newLeadOpen}
        onClose={() => setNewLeadOpen(false)}
        agents={visibleAgents}
        isManager={isSuperAdmin}
      />
    </div>
  );
}
