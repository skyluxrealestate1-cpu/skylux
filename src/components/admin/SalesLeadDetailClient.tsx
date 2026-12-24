"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Building,
  User,
  Phone,
  Layers,
  MapPin,
  Sparkles,
  FileText,
  ExternalLink,
  MessageSquare,
  Copy,
  Radio,
} from "lucide-react";
import { useLanguage } from "@/components/LanguageContext";
import LeadManagementBar from "@/components/admin/LeadManagementBar";
import NotesTimeline from "@/components/admin/NotesTimeline";
import ActivityTimeline from "@/components/admin/ActivityTimeline";
import StatusBadge from "@/components/admin/StatusBadge";
import PriorityBadge from "@/components/admin/PriorityBadge";
import SourceBadge from "@/components/admin/SourceBadge";
import FollowUpBadge from "@/components/admin/FollowUpBadge";
import SectionNotesBox from "@/components/admin/SectionNotesBox";
import { getLeadLiveUpdatesAction } from "@/app/notification-actions";
import type { BusinessRequest, DuplicateLeadInfo } from "@/db/queries/business-requests";
import type { LeadNoteWithAuthor } from "@/db/queries/notes";
import type { ActivityLogWithAdmin } from "@/db/queries/activity";
import {
  translateLeadTerm,
  translateLeadSource,
  translateCompanyName,
} from "@/lib/translate-lead";

interface LeadDetailClientProps {
  lead: BusinessRequest;
  duplicates?: DuplicateLeadInfo[];
  notes: LeadNoteWithAuthor[];
  logs: ActivityLogWithAdmin[];
  admins: { id: string; name: string }[];
  isSuperAdmin?: boolean;
  canChangeStatus: boolean;
  canChangePriority: boolean;
  canAssign: boolean;
  canAddNotes: boolean;
  canDelete: boolean;
}

export default function LeadDetailClient({
  lead,
  duplicates = [],
  notes,
  logs,
  admins,
  isSuperAdmin = false,
  canChangeStatus,
  canChangePriority,
  canAssign,
  canAddNotes,
  canDelete,
}: LeadDetailClientProps) {
  const { t, language } = useLanguage();
  const isArabic = language === "ar";
  const isContactForm = lead.source === "CONTACT_FORM";

  // Real-time live synchronization state
  const [currentStatus, setCurrentStatus] = useState(lead.status);
  const [currentPriority, setCurrentPriority] = useState(lead.priority);
  const [currentAssignedTo, setCurrentAssignedTo] = useState(lead.assignedTo);
  const [currentFollowUpAt, setCurrentFollowUpAt] = useState<Date | string | null>(lead.followUpAt);
  const [currentNotes, setCurrentNotes] = useState<LeadNoteWithAuthor[]>(notes);
  const [isLiveSyncing, setIsLiveSyncing] = useState(false);

  const refreshLiveUpdates = useCallback(async () => {
    try {
      const res = await getLeadLiveUpdatesAction(lead.id);
      if (res.success && res.lead) {
        setCurrentStatus(res.lead.status as typeof currentStatus);
        setCurrentPriority(res.lead.priority as typeof currentPriority);
        setCurrentAssignedTo(res.lead.assignedTo);
        setCurrentFollowUpAt(res.lead.followUpAt ? new Date(res.lead.followUpAt) : null);
        if (res.notes) {
          setCurrentNotes(res.notes);
        }
        setIsLiveSyncing(true);
        setTimeout(() => setIsLiveSyncing(false), 800);
      }
    } catch (err) {
      console.error("[LeadDetailClient] Live update error:", err);
    }
  }, [lead.id]);

  useEffect(() => {
    const interval = setInterval(() => {
      if (typeof document !== "undefined" && document.visibilityState === "visible") {
        refreshLiveUpdates();
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [refreshLiveUpdates]);

  let submittedDateStr = "";
  try {
    submittedDateStr = new Date(lead.createdAt).toLocaleString(
      isArabic ? "ar-EG" : "en-US",
      {
        timeZone: "Africa/Cairo",
        dateStyle: "medium",
        timeStyle: "short",
      }
    );
  } catch {
    submittedDateStr = String(lead.createdAt);
  }

  return (
    <div className="flex flex-col gap-8 pb-16 [overflow-wrap:anywhere]">
      {/* Header Banner */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/leads"
            className="p-2.5 rounded-xl bg-chip hover:bg-chip-hover border border-line text-ink transition-colors"
            title={t.admin.backToLeads}
          >
            <ArrowLeft size={16} className="rtl:rotate-180" />
          </Link>
          <div>
            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              <h1 className="text-2xl sm:text-3xl font-serif-lux font-bold text-ink" dir="ltr">
                {lead.requestId}
              </h1>
              <SourceBadge source={lead.source} />
              <StatusBadge status={currentStatus} />
              <PriorityBadge priority={currentPriority} />
              {currentStatus !== "COMMISSION_COLLECTED" &&
                currentStatus !== "COMPLETED" &&
                currentStatus !== "LOST" &&
                currentStatus !== "CANCELLED" && (
                  <FollowUpBadge followUpAt={currentFollowUpAt} />
                )}

              {/* Real-Time Live Sync Indicator */}
              <div
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-sans font-bold bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 shadow-sm"
                title={t.admin.liveSyncActive}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full bg-emerald-500 ${
                    isLiveSyncing ? "animate-ping" : "animate-pulse"
                  }`}
                />
                <span>{t.admin.liveSync}</span>
              </div>
            </div>
            <p className="text-xs text-muted font-sans mt-1">
              {t.admin.submittedOn} {submittedDateStr} • {t.admin.langPrefix}:{" "}
              <span className="font-bold text-ink uppercase">
                {lead.language || "AR"}
              </span>
            </p>
          </div>
        </div>

        {/* Quick Contact buttons */}
        <div className="flex flex-wrap items-center gap-2 xl:shrink-0">
          <Link href={`/admin/leads/${lead.id}?view=actions`} className="btn-lux-gold px-4 py-2.5 text-xs">
            {isArabic ? "إجراءات المبيعات" : "Sales actions"}
          </Link>
          {lead.phone && (
            <>
              <a
                href={`https://wa.me/${(lead.whatsapp || lead.phone).replace(/[^0-9]/g, "").replace(/^0/, "20")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30 text-xs font-bold px-4 py-2.5 rounded-xl font-sans transition-colors shadow-sm"
              >
                <span>{t.admin.whatsappLead}</span>
                <ExternalLink size={12} className="rtl:rotate-180" />
              </a>
              <a
                href={`tel:${lead.phone}`}
                className="inline-flex items-center gap-1.5 bg-chip hover:bg-chip-hover text-ink border border-line text-xs font-bold px-4 py-2.5 rounded-xl font-sans transition-colors shadow-sm"
              >
                <Phone size={12} className="text-[var(--crm-accent)]" />
                <span>{t.admin.callLead}</span>
              </a>
            </>
          )}
        </div>
      </div>

      {/* Interactive Management Bar */}
      <LeadManagementBar
        leadId={lead.id}
        leadRequestId={lead.requestId}
        companyName={lead.companyName}
        notesCount={currentNotes.length}
        currentStatus={currentStatus}
        currentPriority={currentPriority}
        currentAssignedTo={currentAssignedTo}
        currentFollowUpAt={currentFollowUpAt}
        admins={admins}
        canChangeStatus={canChangeStatus}
        canChangePriority={canChangePriority}
        canAssign={canAssign}
        canDelete={canDelete}
        onAssignSuccess={(newId) => setCurrentAssignedTo(newId)}
      />

      {/* Main Grid: Details Left, Notes/Activity Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Client Data */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          {/* Duplicate Phone Number Warning Banner */}
          {duplicates.length > 0 && (
            <div className="p-5 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex flex-col gap-3.5 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-amber-500 font-sans font-bold text-xs uppercase tracking-wider">
                  <Copy size={15} className="shrink-0" />
                  <span>{t.admin.duplicateAlertTitle}</span>
                  <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-500 text-[10px] font-bold">
                    {duplicates.length}
                  </span>
                </div>
              </div>

              <p className="text-xs text-ink/80 leading-relaxed font-sans">
                {t.admin.duplicateAlertDesc.replace("{count}", duplicates.length.toString())}
              </p>

              {/* Duplicate Leads Cards/List */}
              <div className="flex flex-col gap-2 pt-1">
                {duplicates.map((dup) => (
                  <div
                    key={dup.id}
                    className="p-3 rounded-xl bg-surface border border-line flex flex-col xl:flex-row xl:items-center justify-between gap-3 text-xs"
                  >
                    <div className="flex flex-col gap-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap font-sans">
                        <span className="font-bold text-ink" dir="ltr">
                          {dup.requestId}
                        </span>
                        <StatusBadge status={dup.status} size="sm" />
                        <span className="text-[10px] text-muted">
                          {new Date(dup.createdAt).toLocaleString(isArabic ? "ar-EG" : "en-US", {
                            timeZone: "Africa/Cairo",
                            dateStyle: "medium",
                          })}
                        </span>
                      </div>
                      <div className="text-muted flex items-center gap-2 text-[11px] font-sans">
                        <span className="text-ink font-medium">{dup.name || dup.companyName}</span>
                        <span>•</span>
                        <span className="font-sans text-ink font-semibold">
                          {dup.assignedAdminName ? (
                            <span className="inline-flex items-center gap-1 text-[var(--crm-accent)]">
                              <User size={11} />
                              <span>{dup.assignedAdminName}</span>
                            </span>
                          ) : (
                            <span className="text-muted/60">{isArabic ? "غير مُسند" : "Unassigned"}</span>
                          )}
                        </span>
                      </div>
                    </div>

                    <Link
                      href={`/admin/leads/${dup.id}`}
                      className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#D4AF37] hover:bg-[#D4AF37]/90 text-[#0B1428] font-sans font-bold text-xs transition-colors shrink-0"
                    >
                      <span>{t.admin.viewLead}</span>
                      <ExternalLink size={12} />
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Customer Profile Card */}
          <div className="p-6 rounded-2xl bg-surface border border-line flex flex-col gap-4 shadow-sm">
            <div className="flex items-center gap-2 text-xs font-sans font-bold uppercase tracking-wider text-[var(--crm-accent)]">
              <User size={14} />
              <span>{t.admin.customerProfile}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <span className="text-muted font-sans text-[10px] uppercase block mb-1">
                  {t.admin.fullName}
                </span>
                <div className="text-ink font-semibold text-sm">{lead.name}</div>
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-muted font-sans text-[10px] uppercase">
                    {t.admin.primaryPhone}
                  </span>
                  {duplicates.length > 0 && (
                    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-amber-500/10 border border-amber-500/30 text-amber-500 text-[9px] font-sans font-bold">
                      <Copy size={9} />
                      <span>{t.admin.duplicateNumber} ({duplicates.length})</span>
                    </span>
                  )}
                </div>
                <div className="text-ink font-sans font-semibold" dir="ltr">
                  <a href={`tel:${lead.phone}`} className="hover:text-[var(--crm-accent)] hover:underline">
                    {lead.phone}
                  </a>
                </div>
              </div>
              {lead.secondaryPhone && (
                <div>
                  <span className="text-muted font-sans text-[10px] uppercase block mb-1">
                    {t.admin.secondaryPhone}
                  </span>
                  <div className="text-ink font-sans font-semibold" dir="ltr">
                    <a href={`tel:${lead.secondaryPhone}`} className="hover:text-[var(--crm-accent)] hover:underline flex items-center gap-1.5">
                      <Phone size={11} className="text-[var(--crm-accent)]" />
                      <span>{lead.secondaryPhone}</span>
                    </a>
                  </div>
                </div>
              )}
              {lead.whatsapp && (
                <div>
                  <span className="text-muted font-sans text-[10px] uppercase block mb-1">
                    {t.admin.whatsapp}
                  </span>
                  <div className="text-ink font-sans" dir="ltr">
                    {lead.whatsapp}
                  </div>
                </div>
              )}
              {lead.email && (
                <div>
                  <span className="text-muted font-sans text-[10px] uppercase block mb-1">
                    {t.admin.email}
                  </span>
                  <div className="text-ink break-all font-sans" dir="ltr">
                    {lead.email}
                  </div>
                </div>
              )}
              <div>
                <span className="text-muted font-sans text-[10px] uppercase block mb-1">
                  {t.admin.submissionOrigin}
                </span>
                <div className="text-ink font-medium">
                  {translateLeadSource(lead.source, isArabic)}
                </div>
              </div>
              <div>
                <span className="text-muted font-sans text-[10px] uppercase block mb-1">
                  {t.admin.preferredChannel}
                </span>
                <div className="text-ink font-medium">
                  {translateLeadTerm(lead.preferredContact, isArabic)}
                </div>
              </div>
            </div>

            <SectionNotesBox
              leadId={lead.id}
              section="CUSTOMER_PROFILE"
              notes={currentNotes}
              canAddNotes={canAddNotes}
              isSuperAdmin={isSuperAdmin}
              allowPreviousProgress={lead.allowPreviousProgress}
              assignedAt={lead.assignedAt}
              onSync={refreshLiveUpdates}
            />
          </div>

          {/* If Contact Form: Show Message Inquiry Card */}
          {isContactForm ? (
            <div className="p-6 rounded-2xl bg-surface border border-emerald-500/20 bg-emerald-500/[0.02] flex flex-col gap-3 shadow-sm">
              <div className="flex items-center gap-2 text-xs font-sans font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                <MessageSquare size={14} />
                <span>{t.admin.contactFormMessage}</span>
              </div>
              <div className="p-4 rounded-xl bg-chip border border-line text-xs text-ink leading-relaxed whitespace-pre-wrap font-sans">
                {lead.additionalNotes || t.admin.noNotesProvided}
              </div>

              <SectionNotesBox
                leadId={lead.id}
                section="ADDITIONAL"
                notes={currentNotes}
                canAddNotes={canAddNotes}
                isSuperAdmin={isSuperAdmin}
                allowPreviousProgress={lead.allowPreviousProgress}
                assignedAt={lead.assignedAt}
                onSync={refreshLiveUpdates}
              />
            </div>
          ) : (
            <>
              {/* Business Entity Card */}
              <div className="p-6 rounded-2xl bg-surface border border-line flex flex-col gap-4 shadow-sm">
                <div className="flex items-center gap-2 text-xs font-sans font-bold uppercase tracking-wider text-[var(--crm-accent)]">
                  <Building size={14} />
                  <span>{t.admin.businessEntity}</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <span className="text-muted font-sans text-[10px] uppercase block mb-1">
                      {t.admin.companyName}
                    </span>
                    <div className="text-ink font-semibold text-sm">
                      {lead.area
                        ? translateCompanyName(lead.area, isArabic)
                        : isArabic
                        ? "غير محدد"
                        : "Not specified"}
                    </div>
                  </div>
                  <div>
                    <span className="text-muted font-sans text-[10px] uppercase block mb-1">
                      {t.admin.industry}
                    </span>
                    <div className="text-ink font-medium">
                      {lead.unitType
                        ? translateLeadTerm(lead.unitType, isArabic)
                        : isArabic
                        ? "غير محدد"
                        : "Not specified"}
                    </div>
                  </div>
                  <div>
                    <span className="text-muted font-sans text-[10px] uppercase block mb-1">
                      {isArabic ? "الميزانية" : "Budget"}
                    </span>
                    <div className="text-ink font-medium">
                      {lead.budgetLabel || (isArabic ? "غير محدد" : "Not specified")}
                    </div>
                  </div>
                  <div>
                    <span className="text-muted font-sans text-[10px] uppercase block mb-1">
                      {isArabic ? "عدد الغرف / السداد" : "Bedrooms / Payment"}
                    </span>
                    <div className="text-ink font-medium">
                      {[
                        lead.bedrooms ? `${lead.bedrooms} ${isArabic ? "غرف" : "BR"}` : null,
                        lead.paymentMethod || null,
                      ]
                        .filter(Boolean)
                        .join(" · ") || (isArabic ? "غير محدد" : "Not specified")}
                    </div>
                  </div>
                  <div>
                    <span className="text-muted font-sans text-[10px] uppercase block mb-1">
                      {isArabic ? "الخطوة التالية" : "Next step"}
                    </span>
                    <div className="text-ink font-medium">
                      {lead.nextStep || (isArabic ? "غير محدد" : "Not specified")}
                    </div>
                  </div>
                </div>

                <SectionNotesBox
                  leadId={lead.id}
                  section="BUSINESS_ENTITY"
                  notes={currentNotes}
                  canAddNotes={canAddNotes}
                  isSuperAdmin={isSuperAdmin}
                  allowPreviousProgress={lead.allowPreviousProgress}
                  assignedAt={lead.assignedAt}
                  onSync={refreshLiveUpdates}
                />
              </div>

              {/* Requested Services */}
              <div className="p-6 rounded-2xl bg-surface border border-line flex flex-col gap-4 shadow-sm">
                <div className="flex items-center gap-2 text-xs font-sans font-bold uppercase tracking-wider text-[var(--crm-accent)]">
                  <Layers size={14} />
                  <span>
                    {t.admin.requestedServices} ({lead.services?.length || 0})
                  </span>
                </div>

                <div className="flex flex-wrap gap-2">
                  {lead.services && lead.services.length > 0 ? (
                    lead.services.map((srv) => (
                      <span
                        key={srv}
                        className="px-3 py-1.5 rounded-lg bg-[#D4AF37]/10 text-ink border border-[#D4AF37]/30 text-xs font-semibold shadow-xs"
                      >
                        {translateLeadTerm(srv, isArabic)}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-muted">
                      {t.admin.noServicesSelected}
                    </span>
                  )}
                </div>

                <SectionNotesBox
                  leadId={lead.id}
                  section="SERVICES"
                  notes={currentNotes}
                  canAddNotes={canAddNotes}
                  isSuperAdmin={isSuperAdmin}
                  allowPreviousProgress={lead.allowPreviousProgress}
                  assignedAt={lead.assignedAt}
                  onSync={refreshLiveUpdates}
                />
              </div>

              {/* Workspace & Location Requirements */}
              <div className="p-6 rounded-2xl bg-surface border border-line flex flex-col gap-4 shadow-sm">
                <div className="flex items-center gap-2 text-xs font-sans font-bold uppercase tracking-wider text-[var(--crm-accent)]">
                  <MapPin size={14} />
                  <span>{t.admin.workspaceNeeds}</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <span className="text-muted font-sans text-[10px] uppercase block mb-1">
                      {t.admin.spaceScale}
                    </span>
                    <div className="text-ink font-semibold">
                      {translateLeadTerm(lead.spaceRequirement, isArabic)}
                    </div>
                  </div>
                  <div className="sm:col-span-2">
                    <span className="text-muted font-sans text-[10px] uppercase block mb-1">
                      {t.admin.workspaceNotes}
                    </span>
                    <div className="text-ink/90 leading-relaxed mt-1 whitespace-pre-wrap font-sans">
                      {lead.workspaceDescription || t.admin.noNotesProvided}
                    </div>
                  </div>
                </div>

                <SectionNotesBox
                  leadId={lead.id}
                  section="WORKSPACE"
                  notes={currentNotes}
                  canAddNotes={canAddNotes}
                  isSuperAdmin={isSuperAdmin}
                  allowPreviousProgress={lead.allowPreviousProgress}
                  assignedAt={lead.assignedAt}
                  onSync={refreshLiveUpdates}
                />
              </div>

              {/* Brand & Digital Identity */}
              <div className="p-6 rounded-2xl bg-surface border border-line flex flex-col gap-4 shadow-sm">
                <div className="flex items-center gap-2 text-xs font-sans font-bold uppercase tracking-wider text-[var(--crm-accent)]">
                  <Sparkles size={14} />
                  <span>{t.admin.brandRequirements}</span>
                </div>

                <div className="flex flex-col gap-3 text-xs">
                  <div>
                    <span className="text-muted font-sans text-[10px] uppercase block mb-1.5">
                      {t.admin.visualStyles}
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {lead.brandStyles && lead.brandStyles.length > 0 ? (
                        lead.brandStyles.map((st) => (
                          <span
                            key={st}
                            className="px-2.5 py-1 rounded-md bg-chip text-ink border border-line text-[11px] font-sans"
                          >
                            {translateLeadTerm(st, isArabic)}
                          </span>
                        ))
                      ) : (
                        <span className="text-muted">{t.admin.noneSelected}</span>
                      )}
                    </div>
                  </div>

                  <div>
                    <span className="text-muted font-sans text-[10px] uppercase block mb-1.5">
                      {t.admin.deliverablesNeeded}
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {lead.brandRequirements && lead.brandRequirements.length > 0 ? (
                        lead.brandRequirements.map((req) => (
                          <span
                            key={req}
                            className="px-2.5 py-1 rounded-md bg-chip text-ink border border-line text-[11px] font-sans"
                          >
                            {translateLeadTerm(req, isArabic)}
                          </span>
                        ))
                      ) : (
                        <span className="text-muted">{t.admin.noneSelected}</span>
                      )}
                    </div>
                  </div>

                  {lead.brandVision && (
                    <div>
                      <span className="text-muted font-sans text-[10px] uppercase block mb-1">
                        {t.admin.brandVision}
                      </span>
                      <div className="text-ink/90 leading-relaxed mt-1 whitespace-pre-wrap font-sans">
                        {lead.brandVision}
                      </div>
                    </div>
                  )}
                </div>

                <SectionNotesBox
                  leadId={lead.id}
                  section="BRAND"
                  notes={currentNotes}
                  canAddNotes={canAddNotes}
                  isSuperAdmin={isSuperAdmin}
                  allowPreviousProgress={lead.allowPreviousProgress}
                  assignedAt={lead.assignedAt}
                  onSync={refreshLiveUpdates}
                />
              </div>

              {/* Additional Notes */}
              {(lead.additionalNotes || canAddNotes || currentNotes.some((n) => n.section === "ADDITIONAL")) && (
                <div className="p-6 rounded-2xl bg-surface border border-line flex flex-col gap-2 shadow-sm">
                  <div className="flex items-center gap-2 text-xs font-sans font-bold uppercase tracking-wider text-[var(--crm-accent)]">
                    <FileText size={14} />
                    <span>{t.admin.additionalConsiderations}</span>
                  </div>
                  {lead.additionalNotes ? (
                    <p className="text-xs text-ink/90 leading-relaxed whitespace-pre-wrap font-sans">
                      {lead.additionalNotes}
                    </p>
                  ) : (
                    <p className="text-xs text-muted font-sans italic">
                      {t.admin.noNotesProvided}
                    </p>
                  )}
                  <SectionNotesBox
                    leadId={lead.id}
                    section="ADDITIONAL"
                    notes={currentNotes}
                    canAddNotes={canAddNotes}
                    isSuperAdmin={isSuperAdmin}
                    allowPreviousProgress={lead.allowPreviousProgress}
                    assignedAt={lead.assignedAt}
                    onSync={refreshLiveUpdates}
                  />
                </div>
              )}
            </>
          )}
        </div>

        {/* Right Column: Internal Notes & Activity Stream */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          <div className="p-6 rounded-2xl bg-surface border border-line shadow-sm">
            <NotesTimeline
              leadId={lead.id}
              notes={currentNotes}
              canAddNotes={canAddNotes}
              onSync={refreshLiveUpdates}
              isSuperAdmin={isSuperAdmin}
              allowPreviousProgress={lead.allowPreviousProgress}
              assignedAt={lead.assignedAt}
            />
          </div>

          {isSuperAdmin && (
            <div className="p-6 rounded-2xl bg-surface border border-line shadow-sm">
              <ActivityTimeline logs={logs} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

