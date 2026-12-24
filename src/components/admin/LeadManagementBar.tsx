"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  updateLeadStatusAction,
  updateLeadPriorityAction,
  assignLeadAction,
  updateLeadFollowUpAction,
  deleteLeadAction,
} from "@/app/admin-actions";
import { translateLeadStatus } from "@/lib/translate-lead";
import { getSkyLuxStageDef, normalizeToSkyLuxStage } from "@/lib/skylux-stages";
import { isTerminalStage } from "@/lib/stage-gates";
import type { LeadStatus, LeadPriority } from "@/types";
import { SKYLUX_STAGES, LEAD_PRIORITIES } from "@/types";
import { useRouter } from "next/navigation";
import { Trash2, AlertCircle, Check, Calendar, ChevronDown, Clock, X } from "lucide-react";
import { useLanguage } from "@/components/LanguageContext";
import { getFollowUpStatus } from "@/components/admin/FollowUpBadge";

import ConfirmModal from "@/components/admin/ConfirmModal";
import AdminSelect from "@/components/admin/AdminSelect";
import ReassignProgressModal from "@/components/admin/ReassignProgressModal";

interface LeadManagementBarProps {
  leadId: number;
  leadRequestId?: string;
  companyName?: string;
  notesCount?: number;
  currentStatus: LeadStatus | string;
  currentPriority: LeadPriority | string;
  currentAssignedTo: string | null;
  currentFollowUpAt?: Date | string | null;
  admins: { id: string; name: string }[];
  canChangeStatus: boolean;
  canChangePriority: boolean;
  canAssign: boolean;
  canDelete: boolean;
  onAssignSuccess?: (newAssignedTo: string | null) => void;
}

export default function LeadManagementBar({
  leadId,
  leadRequestId,
  companyName,
  notesCount = 0,
  currentStatus,
  currentPriority,
  currentAssignedTo,
  currentFollowUpAt,
  admins,
  canChangeStatus,
  canChangePriority,
  canAssign,
  canDelete,
  onAssignSuccess,
}: LeadManagementBarProps) {
  const router = useRouter();
  const { t, language } = useLanguage();
  const isArabic = language === "ar";
  const [loading, setLoading] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [reassignModalOpen, setReassignModalOpen] = useState(false);
  const [pendingAssignee, setPendingAssignee] = useState<{ id: string; name: string } | null>(null);
  const [msg, setMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const [followUpOpen, setFollowUpOpen] = useState(false);
  const [customDate, setCustomDate] = useState(() => {
    if (currentFollowUpAt) {
      const d = new Date(currentFollowUpAt);
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, "0");
      const day = String(d.getDate()).padStart(2, "0");
      return `${y}-${m}-${day}`;
    }
    return "";
  });
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (currentFollowUpAt) {
      const d = new Date(currentFollowUpAt);
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, "0");
      const day = String(d.getDate()).padStart(2, "0");
      setCustomDate(`${y}-${m}-${day}`);
    } else {
      setCustomDate("");
    }
  }, [currentFollowUpAt]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (popoverRef.current && !popoverRef.current.contains(event.target as Node)) {
        setFollowUpOpen(false);
      }
    }
    if (followUpOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [followUpOpen]);

  const handleFollowUpChange = async (dateStr: string | null) => {
    setLoading(true);
    setMsg(null);
    const res = await updateLeadFollowUpAction(leadId, dateStr);
    setLoading(false);
    if (res.success) {
      setMsg({ type: "success", text: t.admin.save });
      setFollowUpOpen(false);
      router.refresh();
    } else {
      setMsg({ type: "error", text: res.error || "Failed" });
    }
  };

  const getPresetDate = (days: number) => {
    const d = new Date();
    d.setDate(d.getDate() + days);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  };

  const handleStatusChange = async (status: LeadStatus) => {
    setLoading(true);
    setMsg(null);
    const res = await updateLeadStatusAction(leadId, status);
    setLoading(false);
    if (res.success) {
      setMsg({ type: "success", text: t.admin.save });
      router.refresh();
    } else {
      setMsg({ type: "error", text: res.error || "Failed" });
    }
  };

  const handlePriorityChange = async (priority: LeadPriority) => {
    setLoading(true);
    setMsg(null);
    const res = await updateLeadPriorityAction(leadId, priority);
    setLoading(false);
    if (res.success) {
      setMsg({ type: "success", text: t.admin.save });
      router.refresh();
    } else {
      setMsg({ type: "error", text: res.error || "Failed" });
    }
  };

  const handleAssignChange = async (assignedTo: string) => {
    if (assignedTo === (currentAssignedTo || "")) return;
    setMsg(null);

    // If unassigning, no pop-up needed, execute immediately
    if (!assignedTo) {
      await executeAssignment(null, null, true);
      return;
    }

    const targetAdmin = admins.find((a) => a.id === assignedTo);
    const targetName = targetAdmin?.name || "Staff";

    // Check if the lead has any changes / prior progress
    const hasChanges =
      (notesCount && notesCount > 0) ||
      (currentStatus !== "NEW") ||
      (currentPriority !== "NORMAL") ||
      (currentFollowUpAt !== null && currentFollowUpAt !== undefined) ||
      (currentAssignedTo !== null && currentAssignedTo !== "");

    if (!hasChanges) {
      // Directly reassign without any pop-up box
      await executeAssignment(assignedTo, targetName, true);
    } else {
      // Prompt Super Admin with progress access choices
      setPendingAssignee({ id: assignedTo, name: targetName });
      setReassignModalOpen(true);
    }
  };

  const executeAssignment = async (
    targetId: string | null,
    targetName?: string | null,
    allowPreviousProgress: boolean = true
  ) => {
    setLoading(true);
    setMsg(null);
    const res = await assignLeadAction(leadId, targetId, targetName, allowPreviousProgress);
    setLoading(false);
    setReassignModalOpen(false);
    setPendingAssignee(null);

    if (res.success) {
      setMsg({
        type: "success",
        text: targetId
          ? allowPreviousProgress
            ? (isArabic ? "تم إسناد الطلب بنجاح (مع السجل السابق)" : "Assigned with full history")
            : (isArabic ? "تم إسناد الطلب (بداية جديدة)" : "Assigned as fresh slate")
          : (isArabic ? "تم إلغاء الإسناد" : "Unassigned successfully"),
      });
      onAssignSuccess?.(targetId);
      router.refresh();
    } else {
      setMsg({ type: "error", text: res.error || "Failed" });
    }
  };

  const executeDelete = async () => {
    setLoading(true);
    const res = await deleteLeadAction(leadId);
    if (res.success) {
      window.location.replace("/admin/leads");
    } else {
      setLoading(false);
      setConfirmDeleteOpen(false);
      setMsg({ type: "error", text: res.error || "Failed to delete" });
    }
  };

  const normalizedCurrentStage = normalizeToSkyLuxStage(currentStatus);

  const priorityLabelMap: Record<string, string> = {
    LOW: t.admin.priorityLow,
    NORMAL: t.admin.priorityNormal,
    HIGH: t.admin.priorityHigh,
    URGENT: t.admin.priorityUrgent,
  };

  const statusOptions = SKYLUX_STAGES.map((s) => {
    const def = getSkyLuxStageDef(s);
    return {
      value: s,
      label: `${def.numberLabel}. ${isArabic ? def.labelAr : def.labelEn}`,
    };
  });

  const priorityOptions = LEAD_PRIORITIES.map((p) => ({
    value: p,
    label: priorityLabelMap[p] || p,
  }));

  const staffOptions = [
    { value: "", label: t.admin.unassigned },
    ...admins.map((a) => ({ value: a.id, label: a.name })),
  ];

  const terminal = isTerminalStage(currentStatus);
  const followUpInfo = !terminal && currentFollowUpAt ? getFollowUpStatus(currentFollowUpAt) : null;
  const followUpDateObj = !terminal && currentFollowUpAt ? new Date(currentFollowUpAt) : null;
  const followUpDateFormatted = followUpDateObj
    ? followUpDateObj.toLocaleDateString(isArabic ? "ar-EG" : "en-US", {
        month: "short",
        day: "numeric",
      })
    : "";

  let buttonLabel = t.admin.scheduleFollowUp;
  if (followUpInfo) {
    if (followUpInfo.status === "overdue") {
      buttonLabel = isArabic ? `متأخرة (${followUpDateFormatted})` : `Overdue (${followUpDateFormatted})`;
    } else if (followUpInfo.status === "today") {
      buttonLabel = isArabic ? "مستحقة اليوم" : "Due Today";
    } else {
      buttonLabel = isArabic ? `متابعة: ${followUpDateFormatted}` : `Follow-up: ${followUpDateFormatted}`;
    }
  }

  return (
    <div className="p-5 rounded-2xl bg-surface border border-line flex flex-wrap items-center justify-between gap-4 shadow-sm">
      <div className="flex flex-wrap items-center gap-4">
        {/* Status selector */}
        <AdminSelect
          label={t.admin.pipelineStatus}
          value={normalizedCurrentStage}
          disabled={!canChangeStatus || loading}
          options={statusOptions}
          onChange={(val) => handleStatusChange(val as LeadStatus)}
        />

        {/* Priority selector */}
        <AdminSelect
          label={t.admin.priorityTier}
          value={currentPriority}
          disabled={!canChangePriority || loading}
          options={priorityOptions}
          onChange={(val) => handlePriorityChange(val as LeadPriority)}
        />

        {/* Assigned Staff selector */}
        <AdminSelect
          label={t.admin.assignedSpecialist}
          value={currentAssignedTo || ""}
          disabled={!canAssign || loading}
          options={staffOptions}
          onChange={(val) => handleAssignChange(val)}
        />

        {/* Follow-up Schedule selector */}
        <div className="flex flex-col gap-1.5 relative" ref={popoverRef}>
          <label className="text-[10px] font-sans uppercase tracking-wider text-muted font-bold block">
            {t.admin.followUpSchedule}
          </label>
          <button
            type="button"
            disabled={!canChangeStatus || loading}
            onClick={() => setFollowUpOpen((prev) => !prev)}
            className="h-[38px] px-3 py-2 rounded-xl bg-chip hover:bg-chip-hover border border-line text-xs font-sans font-bold flex items-center justify-between gap-2.5 transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer text-start min-w-[170px]"
          >
            <div className="flex items-center gap-2 truncate">
              <Calendar
                size={13}
                className={
                  followUpInfo?.status === "overdue"
                    ? "text-rose-400"
                    : followUpInfo?.status === "today"
                    ? "text-amber-400"
                    : currentFollowUpAt
                    ? "text-blue-400"
                    : "text-muted"
                }
              />
              <span
                className={`truncate ${
                  followUpInfo?.status === "overdue"
                    ? "text-rose-400"
                    : followUpInfo?.status === "today"
                    ? "text-amber-400 font-extrabold"
                    : currentFollowUpAt
                    ? "text-blue-400"
                    : "text-muted font-normal"
                }`}
              >
                {buttonLabel}
              </span>
            </div>
            <ChevronDown size={13} className="text-muted shrink-0" />
          </button>

          {/* Follow-up Popover */}
          {followUpOpen && (
            <div className="absolute top-full mt-2 start-0 z-50 p-3.5 rounded-2xl bg-surface border border-line shadow-2xl min-w-[280px] max-w-[320px] flex flex-col gap-3">
              <div className="flex items-center justify-between pb-2 border-b border-line text-xs font-sans">
                <span className="font-bold text-ink flex items-center gap-1.5">
                  <Clock size={12} className="text-[var(--crm-accent)]" />
                  {t.admin.followUpSchedule}
                </span>
                {currentFollowUpAt && (
                  <button
                    type="button"
                    onClick={() => handleFollowUpChange(null)}
                    className="text-[10px] text-rose-400 hover:text-rose-300 hover:underline flex items-center gap-0.5 cursor-pointer"
                  >
                    <X size={10} />
                    <span>{t.admin.clearFollowUp}</span>
                  </button>
                )}
              </div>

              {/* Quick Presets */}
              <div className="flex flex-col gap-1.5">
                <span className="text-[10px] font-sans text-muted uppercase tracking-wider">
                  {isArabic ? "اختيارات سريعة" : "Quick Presets"}
                </span>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleFollowUpChange(getPresetDate(0))}
                    className="px-2.5 py-1.5 rounded-lg bg-chip hover:bg-chip-hover border border-line text-[11px] font-sans font-medium text-ink hover:text-[var(--crm-accent)] hover:border-[#D4AF37]/40 transition-colors text-center cursor-pointer"
                  >
                    {t.admin.quickToday}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleFollowUpChange(getPresetDate(1))}
                    className="px-2.5 py-1.5 rounded-lg bg-chip hover:bg-chip-hover border border-line text-[11px] font-sans font-medium text-ink hover:text-[var(--crm-accent)] hover:border-[#D4AF37]/40 transition-colors text-center cursor-pointer"
                  >
                    {t.admin.quickTomorrow}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleFollowUpChange(getPresetDate(3))}
                    className="px-2.5 py-1.5 rounded-lg bg-chip hover:bg-chip-hover border border-line text-[11px] font-sans font-medium text-ink hover:text-[var(--crm-accent)] hover:border-[#D4AF37]/40 transition-colors text-center cursor-pointer"
                  >
                    {t.admin.quickIn3Days}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleFollowUpChange(getPresetDate(7))}
                    className="px-2.5 py-1.5 rounded-lg bg-chip hover:bg-chip-hover border border-line text-[11px] font-sans font-medium text-ink hover:text-[var(--crm-accent)] hover:border-[#D4AF37]/40 transition-colors text-center cursor-pointer"
                  >
                    {t.admin.quickIn1Week}
                  </button>
                </div>
              </div>

              {/* Custom Date Input */}
              <div className="flex flex-col gap-1.5 pt-1 border-t border-line">
                <span className="text-[10px] font-sans text-muted uppercase tracking-wider">
                  {isArabic ? "أو حدد تاريخاً مخصصاً" : "Or Pick Specific Date"}
                </span>
                <div className="flex items-center gap-2">
                  <input
                    type="date"
                    value={customDate}
                    onChange={(e) => setCustomDate(e.target.value)}
                    className="w-full bg-chip border border-line rounded-xl px-2.5 py-1.5 text-xs text-ink font-sans focus:outline-none focus:border-[#D4AF37]"
                  />
                  <button
                    type="button"
                    onClick={() => customDate && handleFollowUpChange(customDate)}
                    disabled={!customDate}
                    className="px-3 py-1.5 rounded-xl bg-[#D4AF37] text-[#0B1428] text-xs font-sans font-bold hover:bg-[#D4AF37]/90 transition-colors disabled:opacity-40 shrink-0 cursor-pointer"
                  >
                    {t.admin.save}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-3">
        {msg && (
          <span
            className={`text-xs font-sans flex items-center gap-1 ${
              msg.type === "success" ? "text-emerald-400" : "text-rose-400"
            }`}
          >
            {msg.type === "success" ? <Check size={12} /> : <AlertCircle size={12} />}
            {msg.text}
          </span>
        )}

        {canDelete && (
          <button
            type="button"
            onClick={() => setConfirmDeleteOpen(true)}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-rose-400 hover:text-white hover:bg-rose-500/20 border border-rose-500/30 transition-colors font-sans disabled:opacity-40"
          >
            <Trash2 size={12} />
            <span>{t.admin.deleteLead}</span>
          </button>
        )}
      </div>

      {/* Delete Lead Confirmation Modal */}
      <ConfirmModal
        isOpen={confirmDeleteOpen}
        title={t.admin.deleteLeadConfirmTitle}
        description={t.admin.deleteLeadConfirmDesc}
        confirmText={t.admin.deleteLead}
        variant="danger"
        loading={loading}
        onConfirm={executeDelete}
        onCancel={() => setConfirmDeleteOpen(false)}
      />

      {/* Reassign Progress Access Modal */}
      {pendingAssignee && (
        <ReassignProgressModal
          isOpen={reassignModalOpen}
          targetAdminName={pendingAssignee.name}
          leadRequestId={leadRequestId}
          companyName={companyName}
          notesCount={notesCount}
          currentStatus={String(currentStatus)}
          loading={loading}
          onSelectChoice={(allowPreviousProgress) =>
            executeAssignment(pendingAssignee.id, pendingAssignee.name, allowPreviousProgress)
          }
          onCancel={() => {
            setReassignModalOpen(false);
            setPendingAssignee(null);
          }}
        />
      )}
    </div>
  );
}
