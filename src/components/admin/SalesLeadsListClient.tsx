"use client";

import { SKYLUX_STAGES } from "@/types";
import {bulkAssignSkyLuxLeadsAction,importSkyLuxLeadsAction} from "@/app/admin/skylux-actions";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import StatusBadge from "@/components/admin/StatusBadge";
import PriorityBadge from "@/components/admin/PriorityBadge";
import FollowUpBadge from "@/components/admin/FollowUpBadge";
import SourceBadge from "@/components/admin/SourceBadge";
import LeadsFilterBar from "@/components/admin/LeadsFilterBar";
import CreateLeadModal from "@/components/admin/skylux/NewLeadModal";
import LeadsSortBuilder from "@/components/admin/LeadsSortBuilder";
import type { LeadStatus, LeadPriority, LeadSource, PaginatedResult } from "@/types";
import type { BusinessRequest, DuplicateLeadInfo } from "@/db/queries/business-requests";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Inbox,
  User,
  UserPlus,
  Copy,
  ArrowUp,
  ArrowDown,
  ArrowUpDown,
  X,
} from "lucide-react";
import { useLanguage } from "@/components/LanguageContext";
import { translateCompanyName, translateLeadTerm, translateLeadStatus } from "@/lib/translate-lead";
import {
  DEFAULT_LEAD_SORT,
  applyMultiColumnSort,
  applySingleColumnSort,
  getSortDirectionLabel,
  getSortFieldLabel,
  isDefaultLeadSort,
  serializeLeadSort,
  type LeadSortField,
  type LeadSortRule,
} from "@/lib/lead-sort";

interface LeadsListClientProps {
  result: PaginatedResult<BusinessRequest>;
  duplicateMap?: Record<number, DuplicateLeadInfo[]>;
  admins: { id: string; name: string }[];
  isSuperAdmin: boolean;
  userName: string;
  search: string;
  source: LeadSource | "";
  status: LeadStatus | "";
  priority: LeadPriority | "";
  assignedTo: string;
  followUp?: string;
  page: number;
  sortRules?: LeadSortRule[];
}

export default function LeadsListClient({
  result,
  duplicateMap = {},
  admins,
  isSuperAdmin,
  userName,
  search,
  source,
  status,
  priority,
  assignedTo,
  followUp = "",
  page,
  sortRules = DEFAULT_LEAD_SORT,
}: LeadsListClientProps) {
  const { t, language } = useLanguage();
  const isArabic = language === "ar";
  const router = useRouter();
  const [selected,setSelected]=useState<number[]>([]);
  const [batchResult,setBatchResult]=useState("");
  const [processing,setProcessing]=useState(false);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [activeDropdownLeadId, setActiveDropdownLeadId] = useState<number | null>(null);

  // Auto-refresh lead table every 12 seconds in background if visible
  useEffect(() => {
    const interval = setInterval(() => {
      if (typeof document !== "undefined" && document.visibilityState === "visible") {
        router.refresh();
      }
    }, 12000);
    return () => clearInterval(interval);
  }, [router]);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside() {
      setActiveDropdownLeadId(null);
    }
    window.addEventListener("click", handleClickOutside);
    return () => window.removeEventListener("click", handleClickOutside);
  }, []);

  const statuses: (LeadStatus | "ALL")[] = ["ALL", ...SKYLUX_STAGES];

  const statusLabelMap: Record<string, string> = {
    ALL: isArabic ? "الكل" : "ALL",
  };

  const sortParam = serializeLeadSort(sortRules);

  const getPageUrl = (targetPage: number) => {
    const queryParams = new URLSearchParams();
    queryParams.set("page", targetPage.toString());
    if (search) queryParams.set("search", search);
    if (source) queryParams.set("source", source);
    if (status) queryParams.set("status", status);
    if (priority) queryParams.set("priority", priority);
    if (followUp) queryParams.set("followUp", followUp);
    if (isSuperAdmin && assignedTo) queryParams.set("assignedTo", assignedTo);
    if (sortParam) queryParams.set("sort", sortParam);
    return `/admin/leads?${queryParams.toString()}`;
  };

  /** Push new sort rules to the URL (resets to page 1, keeps all filters). */
  const applySort = (next: LeadSortRule[]) => {
    const params = new URLSearchParams(typeof window !== "undefined" ? window.location.search : "");
    const serialized = serializeLeadSort(next);
    if (serialized) params.set("sort", serialized);
    else params.delete("sort");
    params.set("page", "1");
    router.push(`/admin/leads?${params.toString()}`, { scroll: false });
  };

  const handleHeaderSort = (field: LeadSortField, e: React.MouseEvent) => {
    applySort(e.shiftKey ? applyMultiColumnSort(sortRules, field) : applySingleColumnSort(sortRules, field));
  };

  const removeSortRule = (field: LeadSortField) => {
    const next = sortRules.filter((r) => r.field !== field);
    applySort(next.length > 0 ? next : DEFAULT_LEAD_SORT);
  };

  /** Sortable column header with direction arrow + level badge for multi-sort. */
  const renderSortableTh = ({
    field,
    children,
    className = "",
  }: {
    field: LeadSortField;
    children: React.ReactNode;
    className?: string;
  }) => {
    const idx = sortRules.findIndex((r) => r.field === field);
    const rule = idx >= 0 ? sortRules[idx] : null;
    const ariaSort = rule ? (rule.direction === "asc" ? "ascending" : "descending") : "none";
    return (
      <th className={`py-3.5 px-4 text-start ${className}`} aria-sort={ariaSort}>
        <button
          type="button"
          id={`leads-sort-header-${field}`}
          onClick={(e) => handleHeaderSort(field, e)}
          title={
            isArabic
              ? "اضغط للترتيب • Shift+ضغط لإضافة ترتيب ثانوي"
              : "Click to sort • Shift+click to add as secondary sort"
          }
          className={`group inline-flex items-center gap-1 uppercase tracking-wider transition-colors select-none ${
            rule ? "text-[var(--crm-accent)]" : "hover:text-ink"
          }`}
        >
          <span>{children}</span>
          {rule ? (
            rule.direction === "asc" ? <ArrowUp size={11} /> : <ArrowDown size={11} />
          ) : (
            <ArrowUpDown size={11} className="opacity-0 group-hover:opacity-60 transition-opacity" />
          )}
          {rule && sortRules.length > 1 && (
            <span className="inline-flex items-center justify-center w-3.5 h-3.5 rounded-full bg-[#D4AF37] text-[#0B1428] text-[8px] font-bold">
              {idx + 1}
            </span>
          )}
        </button>
      </th>
    );
  };

  const formatDate = (d: Date | string) => {
    const date = typeof d === "string" ? new Date(d) : d;
    return {
      day: date.toLocaleDateString(isArabic ? "ar-EG" : "en-GB", {
        timeZone: "Africa/Cairo",
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
      time: date.toLocaleTimeString(isArabic ? "ar-EG" : "en-GB", {
        timeZone: "Africa/Cairo",
        hour: "2-digit",
        minute: "2-digit",
      }),
    };
  };

  return (
    <>
    <section className="flex items-center gap-3 flex-wrap my-3 text-xs">
    <label>{isArabic?"استيراد Excel":"Import Excel"} <input type="file" accept=".xlsx,.csv" disabled={processing} onChange={async e=>{
      const file=e.target.files?.[0];if(!file)return;e.target.value="";setProcessing(true);
      try{
        if(file.size>4000000)throw Error("Max 4 MB");
        const x=await import("xlsx");const wb=x.read(await file.arrayBuffer());
        const rows=x.utils.sheet_to_json<Record<string,string>>(wb.Sheets[wb.SheetNames[0]],{raw:false});
        const payload=rows.map(row=>{
          const fields=Object.fromEntries(Object.entries(row).map(([k,v])=>[k.trim().toLowerCase(),String(v).trim()]));
          return {name:fields.name||fields["الاسم"],phone:fields.phone||fields["الهاتف"],area:fields.area||fields["المنطقة"],unitType:fields["unit type"]||fields["نوع الوحدة"],budget:fields.budget||fields["الميزانية"]};
        });
        if(!payload[0]?.name||!payload[0]?.phone)throw Error("Required headers: Name, Phone / الاسم، الهاتف");
        const r=await importSkyLuxLeadsAction(payload);
        setBatchResult(r.success&&r.data?(isArabic?`جديد ${r.data.created}، مكرر ${r.data.matched}، مرفوض ${r.data.rejected}`:`Created ${r.data.created}, duplicate ${r.data.matched}, invalid ${r.data.rejected}`):r.error||"Import failed");
        router.refresh();
      }catch(err){setBatchResult(err instanceof Error?err.message:"Import failed")}finally{setProcessing(false)}
    }}/></label>
    {isSuperAdmin&&<select value="" className="bg-surface p-2" disabled={!selected.length||processing} onChange={async e=>{
      if(!e.target.value)return;setProcessing(true);
      try{const r=await bulkAssignSkyLuxLeadsAction(selected,e.target.value);
      setBatchResult(r.success?(isArabic?"تم النقل":"Assigned"):r.error||"Error");if(r.success){setSelected([]);router.refresh()}}finally{setProcessing(false)}
    }}><option value="">{isArabic?"نقل المحدد":"Assign selected"} ({selected.length})</option>{admins.map(a=><option key={a.id} value={a.id}>{a.name}</option>)}</select>}
    <span role="status">{processing?"…":batchResult}</span></section>
    <CreateLeadModal agents={admins} isManager={isSuperAdmin} open={isCreateOpen} onClose={() => setIsCreateOpen(false)} />
    <div className="flex flex-col gap-6">
      {/* Page Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-serif-lux font-bold tracking-tight text-ink">
              {t.admin.navLeads} ({result.total})
            </h1>
            {!isSuperAdmin && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#D4AF37]/10 border border-[#D4AF37]/20 text-xs font-sans font-bold text-[var(--crm-accent)]">
                <User size={12} />
                <span>{isArabic ? "طلباتي المُسندة" : "Assigned Queue"}</span>
              </span>
            )}
          </div>
          <p className="text-xs text-muted font-sans mt-1">
            {isSuperAdmin
              ? isArabic
                ? "تصفح، تصفية، إسناد ومتابعة استفسارات العملاء عن العقارات"
                : "Search, assign and follow up on property inquiries"
              : isArabic
              ? `عرض الطلبات المُسندة إليك فقط (${userName})`
              : `Viewing only leads assigned to you (${userName})`}
          </p>
        </div>

        {/* Add Lead Button — visible to SUPER_ADMIN and ADMIN */}
        <button
          onClick={() => setIsCreateOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#D4AF37] text-[#0B1428] text-xs font-sans font-bold hover:bg-[#D4AF37]/90 transition-all shadow-[0_0_20px_rgba(212,175,55,0.25)] hover:shadow-[0_0_28px_rgba(212,175,55,0.4)] shrink-0"
        >
          <UserPlus size={14} />
          <span>{isArabic ? "إضافة عميل محتمل" : "Add Lead"}</span>
        </button>
      </div>

      {/* Filter / Search Bar */}
      <LeadsFilterBar
        currentSearch={search}
        currentSource={source}
        currentStatus={status}
        currentPriority={priority}
        currentFollowUp={followUp}
        currentAssignedTo={isSuperAdmin ? assignedTo : ""}
        isSuperAdmin={isSuperAdmin}
        admins={admins}
      />

      {/* Sort Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5 min-w-0">
          <span className="text-[10px] font-sans font-bold uppercase tracking-wider text-muted me-1">
            {isArabic ? "مرتبة حسب:" : "Sorted by:"}
          </span>
          {sortRules.map((rule, idx) => (
            <span
              key={rule.field}
              className="inline-flex items-center gap-1.5 ps-2 pe-1 py-1 rounded-lg bg-chip border border-line text-[11px] font-sans text-ink"
            >
              {sortRules.length > 1 && (
                <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-[#D4AF37]/15 text-[var(--crm-accent)] text-[9px] font-bold">
                  {idx + 1}
                </span>
              )}
              <span className="font-bold">{getSortFieldLabel(rule.field, isArabic)}</span>
              <span className="text-muted">· {getSortDirectionLabel(rule.field, rule.direction, isArabic)}</span>
              {!isDefaultLeadSort(sortRules) && (
                <button
                  type="button"
                  aria-label={isArabic ? "إزالة" : "Remove"}
                  onClick={() => removeSortRule(rule.field)}
                  className="p-0.5 rounded text-muted hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                >
                  <X size={11} />
                </button>
              )}
            </span>
          ))}
        </div>
        <LeadsSortBuilder rules={sortRules} onApply={applySort} />
      </div>

      {/* Status Tabs */}
      <div className="flex flex-wrap items-center gap-2 pb-2 border-b border-line">
        {statuses.map((st) => {
          const isActive = (st === "ALL" && !status) || status === st;
          const queryParams = new URLSearchParams();
          if (search) queryParams.set("search", search);
          if (source) queryParams.set("source", source);
          if (priority) queryParams.set("priority", priority);
          if (followUp) queryParams.set("followUp", followUp);
          if (isSuperAdmin && assignedTo) queryParams.set("assignedTo", assignedTo);
          if (sortParam) queryParams.set("sort", sortParam);
          if (st !== "ALL") queryParams.set("status", st);

          return (
            <Link
              key={st}
              aria-current={isActive ? "page" : undefined}
              href={`/admin/leads?${queryParams.toString()}`}
              className={`px-4 py-2 rounded-xl text-xs font-sans font-bold uppercase tracking-wider transition-all whitespace-nowrap shadow-xs ${
                isActive
                  ? "bg-[#D4AF37] text-[#0B1428] shadow-[0_0_15px_rgba(212,175,55,0.4)]"
                  : "bg-chip text-muted hover:text-ink border border-line"
              }`}
            >
              {statusLabelMap[st] || translateLeadStatus(st, isArabic)}
            </Link>
          );
        })}
      </div>

      {/* Leads Table */}
      <div className="rounded-2xl border border-line bg-surface overflow-hidden shadow-sm max-w-full">
        {result.data.length === 0 ? (
          <div className="p-16 flex flex-col items-center justify-center gap-3 text-center">
            <div className="w-12 h-12 rounded-xl bg-chip flex items-center justify-center text-muted">
              <Inbox size={24} />
            </div>
            <span className="text-sm font-semibold text-ink">
              {isArabic ? "لا توجد طلبات مطابقة" : "No matching business leads found"}
            </span>
            <span className="text-xs text-muted max-w-sm">
              {isSuperAdmin
                ? isArabic
                  ? "جرّب تغيير مصطلحات البحث أو تصفيات المصدر والحالة."
                  : "Try adjusting your search terms, source filters, or status tabs."
                : isArabic
                ? "لا توجد طلبات مسندة إليك حالياً تطابق هذه المعايير."
                : "You currently have no leads assigned to your queue under these filters."}
            </span>
          </div>
        ) : (
          <div className="overflow-x-auto max-w-full">
            <table className="w-full text-start text-xs min-w-[820px]">
              <thead className="bg-chip/50 border-b border-line text-[10px] font-sans uppercase tracking-wider text-muted">
                <tr>
                  {isSuperAdmin&&<th><input aria-label="Select page" type="checkbox" checked={result.data.length>0&&result.data.every(l=>selected.includes(l.id))} onChange={e=>setSelected(e.target.checked?result.data.map(l=>l.id):[])}/></th>}{renderSortableTh({field:"requestId",children:t.admin.requestId})}
                  {renderSortableTh({field:"createdAt",children:isArabic ? "تاريخ الإنشاء" : "Created"})}
                  {renderSortableTh({field:"assignee",children:t.admin.colAssignedTo})}
                  {renderSortableTh({field:"companyName",children:isArabic?"المشروع":"Project"})}
                  {renderSortableTh({field:"name",children:t.admin.contact})}
                  {renderSortableTh({field:"status",children:t.admin.status})}
                  {renderSortableTh({field:"priority",children:t.admin.priority})}
                  <th className="py-3.5 px-4 text-end">{t.admin.action}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {result.data.map((lead) => {
                  const assignedAdmin = admins.find((a) => a.id === lead.assignedTo);

                  return (
                    <tr
                      key={lead.id}
                      className="hover:bg-chip/40 transition-colors"
                    >
                      {isSuperAdmin&&<td><input type="checkbox" aria-label={lead.requestId} checked={selected.includes(lead.id)} onChange={e=>setSelected(e.target.checked?[...selected,lead.id]:selected.filter(id=>id!==lead.id))}/></td>}<td className="py-3.5 px-4 font-sans font-bold text-ink">
                        <Link
                          href={`/admin/leads/${lead.id}`}
                          className="text-[var(--crm-accent)] hover:underline block"
                          dir="ltr"
                        >
                          {lead.requestId}
                        </Link>
                        <div className="flex flex-col gap-1 mt-1">
                          <SourceBadge source={lead.source} size="sm" />
                          {lead.followUpAt &&
                            lead.status !== "COMMISSION_COLLECTED" &&
                            lead.status !== "COMPLETED" &&
                            lead.status !== "LOST" &&
                            lead.status !== "CANCELLED" && (
                              <FollowUpBadge followUpAt={lead.followUpAt} size="sm" />
                            )}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        {(() => {
                          const { day, time } = formatDate(lead.createdAt);
                          return (
                            <>
                              <div className="font-sans font-semibold text-ink text-[11px]">{day}</div>
                              <div className="font-sans text-[10px] text-muted">{time}</div>
                            </>
                          );
                        })()}
                      </td>
                      <td className="py-3.5 px-4 text-muted">
                        {assignedAdmin ? (
                          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-chip border border-line text-[10px] font-sans font-bold text-ink">
                            <User size={10} />
                            {assignedAdmin.name}
                          </span>
                        ) : (
                          <span className="text-[10px] font-sans text-muted/50">
                            {isArabic ? "غير مُسند" : "Unassigned"}
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-ink font-medium">
                        <div className="font-semibold text-ink">
                          {lead.area || (isArabic ? "غير محدد" : "Not specified")}
                        </div>
                        <div className="text-[10px] text-muted font-sans">
                          {lead.unitType || (isArabic ? "غير محدد" : "Not specified")}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-ink">
                        <div className="font-medium">
                          {isArabic && lead.nameAr ? `${lead.nameAr} (${lead.name})` : lead.name}
                        </div>
                        <div className="text-[10px] text-muted font-sans flex items-center gap-1.5" dir="ltr">
                          <span>{lead.phone}</span>
                          {lead.secondaryPhone && (
                            <span className="text-muted/60">/ {lead.secondaryPhone}</span>
                          )}
                        </div>

                        {/* Duplicated Phone Warning / Indicator */}
                        {(() => {
                          const dups = duplicateMap[lead.id] || [];
                          if (dups.length === 1) {
                            const single = dups[0];
                            return (
                              <div className="mt-1">
                                <span
                                  className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-amber-500/10 border border-amber-500/30 text-amber-500 text-[10px] font-sans font-bold"
                                  title={isArabic ? "رقم هاتف مكرر لعميل مسجل مسبقاً" : "Duplicate phone number for an existing client"}
                                >
                                  <Copy size={10} className="shrink-0" />
                                  <span>{isArabic ? "رقم مكرر:" : "Duplicated:"}</span>
                                  <Link
                                    href={`/admin/leads/${single.id}`}
                                    className="underline hover:text-amber-400 font-bold"
                                    dir="ltr"
                                  >
                                    {single.requestId}
                                  </Link>
                                  <span className="text-amber-500/70 text-[9px] font-sans font-medium">
                                    ({single.assignedAdminName || (isArabic ? "غير مُسند" : "Unassigned")})
                                  </span>
                                </span>
                              </div>
                            );
                          }
                          if (dups.length > 1) {
                            const isOpen = activeDropdownLeadId === lead.id;
                            return (
                              <div className="mt-1 relative inline-block">
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setActiveDropdownLeadId(isOpen ? null : lead.id);
                                  }}
                                  className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-500 text-[10px] font-sans font-bold transition-colors cursor-pointer"
                                >
                                  <Copy size={10} className="shrink-0" />
                                  <span>{isArabic ? `رقم مكرر (${dups.length})` : `Duplicated (${dups.length})`}</span>
                                  <ChevronDown
                                    size={10}
                                    className={`transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
                                  />
                                </button>

                                {/* Dropdown Popover */}
                                {isOpen && (
                                  <div
                                    onClick={(e) => e.stopPropagation()}
                                    className="absolute z-30 start-0 mt-1.5 w-64 p-2 rounded-xl bg-surface border border-line shadow-2xl flex flex-col gap-1.5 text-xs text-start font-sans"
                                  >
                                    <div className="text-[10px] font-sans font-bold text-muted uppercase px-1 border-b border-line pb-1 flex items-center justify-between">
                                      <span>{isArabic ? `طلبات أخرى بنفس الرقم (${dups.length})` : `Matching Leads (${dups.length})`}</span>
                                    </div>
                                    <div className="max-h-48 overflow-y-auto flex flex-col gap-1 pr-1">
                                      {dups.map((d) => (
                                        <Link
                                          key={d.id}
                                          href={`/admin/leads/${d.id}`}
                                          className="p-1.5 rounded-lg hover:bg-chip transition-colors flex flex-col gap-0.5 border border-transparent hover:border-line text-ink"
                                        >
                                          <div className="flex items-center justify-between font-sans font-bold text-[11px]">
                                            <span className="text-[var(--crm-accent)] hover:underline" dir="ltr">{d.requestId}</span>
                                            <span className="text-[9px] px-1.5 py-0.5 rounded bg-chip border border-line text-muted font-sans font-medium">
                                              {translateLeadStatus(d.status, isArabic)}
                                            </span>
                                          </div>
                                          <div className="text-[10px] text-muted flex items-center justify-between">
                                            <span className="truncate max-w-[120px]">{d.name || d.companyName}</span>
                                            <span className="text-[9px] font-sans font-semibold text-ink">
                                              {d.assignedAdminName ? `👤 ${d.assignedAdminName}` : (isArabic ? "غير مُسند" : "Unassigned")}
                                            </span>
                                          </div>
                                        </Link>
                                      ))}
                                    </div>
                                  </div>
                                )}
                              </div>
                            );
                          }
                          return null;
                        })()}
                      </td>
                      <td className="py-3.5 px-4">
                        <StatusBadge status={lead.status} size="sm" />
                      </td>
                      <td className="py-3.5 px-4">
                        <PriorityBadge priority={lead.priority} size="sm" />
                      </td>
                      <td className="py-3.5 px-4 text-end">
                        <Link
                          href={`/admin/leads/${lead.id}`}
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-[var(--crm-accent)] hover:text-[var(--crm-accent)]/80 transition-colors font-sans"
                        >
                          <span>{t.admin.manage}</span>
                          <ArrowRight size={12} className="rtl:rotate-180" />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Footer */}
        {result.totalPages > 1 && (
          <div className="p-4 border-t border-line flex items-center justify-between text-xs font-sans">
            <span className="text-muted">
              {isArabic ? "صفحة" : "Page"} <strong className="text-ink">{result.page}</strong>{" "}
              {isArabic ? "من" : "of"} <strong className="text-ink">{result.totalPages}</strong>
            </span>

            <div className="flex items-center gap-2">
              {result.page > 1 ? (
                <Link
                  href={getPageUrl(result.page - 1)}
                  className="p-2 rounded-xl bg-chip hover:bg-chip-hover border border-line text-ink transition-colors flex items-center gap-1"
                >
                  <ChevronLeft size={14} className="rtl:rotate-180" />
                  <span>{isArabic ? "السابق" : "Previous"}</span>
                </Link>
              ) : (
                <span className="p-2 rounded-xl bg-chip/40 text-muted/40 border border-line/40 flex items-center gap-1 cursor-not-allowed">
                  <ChevronLeft size={14} className="rtl:rotate-180" />
                  <span>{isArabic ? "السابق" : "Previous"}</span>
                </span>
              )}

              {result.page < result.totalPages ? (
                <Link
                  href={getPageUrl(result.page + 1)}
                  className="p-2 rounded-xl bg-chip hover:bg-chip-hover border border-line text-ink transition-colors flex items-center gap-1"
                >
                  <span>{isArabic ? "التالي" : "Next"}</span>
                  <ChevronRight size={14} className="rtl:rotate-180" />
                </Link>
              ) : (
                <span className="p-2 rounded-xl bg-chip/40 text-muted/40 border border-line/40 flex items-center gap-1 cursor-not-allowed">
                  <span>{isArabic ? "التالي" : "Next"}</span>
                  <ChevronRight size={14} className="rtl:rotate-180" />
                </span>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
    </>
  );
}
