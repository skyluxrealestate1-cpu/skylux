"use client";

import React, { useState } from "react";
import {
  Database,
  ShieldCheck,
  Download,
  RotateCcw,
  Plus,
  Clock,
  HardDrive,
  FileCheck,
  AlertTriangle,
  RefreshCw,
  CheckCircle2,
  Lock,
  Layers,
  FileText,
  Calendar,
} from "lucide-react";
import { useLanguage } from "@/components/LanguageContext";
import type { DatabaseBackupWithCreator } from "@/db/queries/backups";
import PasswordVerifyModal from "@/components/admin/settings/PasswordVerifyModal";
import RestoreConfirmModal from "@/components/admin/settings/RestoreConfirmModal";
import {
  createManualBackupAction,
  downloadBackupAction,
  restoreBackupAction,
} from "@/app/admin/settings/backup-actions";
import { useRouter } from "next/navigation";

interface BackupRestoreTabProps {
  initialBackups: DatabaseBackupWithCreator[];
  isDevAdmin?: boolean;
}

export default function BackupRestoreTab({
  initialBackups,
  isDevAdmin = true,
}: BackupRestoreTabProps) {
  const [backups, setBackups] = useState<DatabaseBackupWithCreator[]>(initialBackups);
  const [isCreatingBackup, setIsCreatingBackup] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);

  // Restore state
  const [selectedRestoreBackup, setSelectedRestoreBackup] = useState<DatabaseBackupWithCreator | null>(null);
  const [isRestoring, setIsRestoring] = useState(false);

  // Download state
  const [selectedDownloadBackupId, setSelectedDownloadBackupId] = useState<number | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);

  // Messages
  const [toastMessage, setToastMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const router = useRouter();
  const { language } = useLanguage();
  const isArabic = language === "ar";

  const showToast = (type: "success" | "error", text: string) => {
    setToastMessage({ type, text });
    setTimeout(() => setToastMessage(null), 6000);
  };

  // Format bytes to human readable
  const formatBytes = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  // 1. Create Manual Backup handler
  const handleConfirmCreateBackup = async (password: string) => {
    setIsCreatingBackup(true);
    const res = await createManualBackupAction(password);
    setIsCreatingBackup(false);
    setShowCreateModal(false);

    if (res.success && res.data) {
      showToast(
        "success",
        isArabic
          ? "تم إنشاء نقطة الاسترجاع الاحتياطية بنجاح وتوثيقها في سجل الأمان."
          : "Backup snapshot created and verified successfully."
      );
      router.refresh();
    } else {
      showToast("error", res.error || (isArabic ? "فشل إنشاء النسخة الاحتياطية" : "Failed to create backup"));
    }
  };

  // 2. Download Backup handler
  const handleConfirmDownload = async (password: string) => {
    if (!selectedDownloadBackupId) return;
    setIsDownloading(true);
    const res = await downloadBackupAction(selectedDownloadBackupId, password);
    setIsDownloading(false);
    setSelectedDownloadBackupId(null);

    if (res.success && res.data) {
      // Trigger client file download
      const blob = new Blob([res.data.jsonContent], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = res.data.filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      showToast(
        "success",
        isArabic
          ? "تم تحميل ملف النسخة الاحتياطية بأمان إلى جهازك."
          : "Backup snapshot file downloaded securely to your computer."
      );
    } else {
      showToast("error", res.error || (isArabic ? "فشل تحميل الملف" : "Failed to download backup file"));
    }
  };

  // 3. Restore Backup handler
  const handleConfirmRestore = async (password: string, confirmationPhrase: string) => {
    if (!selectedRestoreBackup) return;
    setIsRestoring(true);
    const res = await restoreBackupAction({
      backupId: selectedRestoreBackup.id,
      password,
      confirmationPhrase,
    });
    setIsRestoring(false);
    setSelectedRestoreBackup(null);

    if (res.success) {
      showToast(
        "success",
        isArabic
          ? "تمت استعادة قاعدة البيانات بنجاح إلى النقطة المختارة مع الحفاظ على نسخة أمان تراجع فورية."
          : "Database successfully restored to the chosen snapshot with a pre-restore safety rollback saved."
      );
      router.refresh();
    } else {
      showToast("error", res.error || (isArabic ? "فشلت استعادة قاعدة البيانات" : "Failed to restore database"));
    }
  };

  const latestBackup = backups[0];

  return (
    <div className="flex flex-col gap-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div
          className={`p-4 rounded-xl border text-xs font-sans font-medium flex items-center justify-between gap-3 animate-fadeIn ${
            toastMessage.type === "success"
              ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30 shadow-lg shadow-emerald-500/10"
              : "bg-rose-500/10 text-rose-400 border-rose-500/30 shadow-lg shadow-rose-500/10"
          }`}
        >
          <div className="flex items-center gap-2">
            {toastMessage.type === "success" ? <CheckCircle2 size={16} /> : <AlertTriangle size={16} />}
            <span>{toastMessage.text}</span>
          </div>
          <button
            onClick={() => setToastMessage(null)}
            className="text-muted hover:text-ink transition-colors"
          >
            ✕
          </button>
        </div>
      )}

      {/* Header Banner */}
      <div className="p-6 rounded-2xl bg-surface border border-line flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden shadow-sm">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-[#D4AF37]/10 border border-[#D4AF37]/30 text-[var(--crm-accent)] flex items-center justify-center shrink-0 shadow-sm">
            <Database size={24} />
          </div>
          <div className="flex flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-sans font-extrabold uppercase tracking-wide text-ink">
                {isArabic ? "النسخ الاحتياطي واستعادة قاعدة البيانات" : "Database Backups & Disaster Recovery"}
              </h2>
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 text-[10px] font-sans font-bold flex items-center gap-1">
                <CheckCircle2 size={10} /> {isArabic ? "النسخ اليومي نشط" : "DAILY AUTO-BACKUP ACTIVE"}
              </span>
            </div>
            <p className="text-xs text-muted leading-relaxed font-sans max-w-2xl">
              {isArabic
                ? "نظام الحماية المزدوجة لقاعدة البيانات. يتم أخذ نسخ يومية تلقائية الساعة 3:00 فجراً بتوقيت القاهرة، مع إمكانية إنشاء نقاط استرجاع فورية واستعادة النظام بالكامل في حال حدوث أي خطأ تشغيلي."
                : "Two-tiered disaster recovery system. Automated daily backups trigger at 03:00 AM Cairo Time. Create on-demand snapshots, download encrypted archives, and restore full operational state at any time."}
            </p>
          </div>
        </div>

        {/* Action button */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setShowCreateModal(true)}
            className="btn-lux-gold inline-flex items-center gap-2 px-5 py-2.5 font-sans text-xs"
          >
            <Plus size={14} />
            <span>{isArabic ? "إنشاء نقطة استعادة الآن" : "Create Snapshot Now"}</span>
          </button>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-surface border border-line flex flex-col gap-2 shadow-sm">
          <div className="flex items-center justify-between text-muted text-xs font-sans">
            <span>{isArabic ? "إجمالي نقاط الاسترجاع" : "Total Snapshots"}</span>
            <HardDrive size={14} className="text-[var(--crm-accent)]" />
          </div>
          <div className="text-2xl font-sans font-extrabold text-ink">
            {backups.length}
          </div>
          <span className="text-[10px] font-sans text-muted">
            {isArabic ? "محفوظة وموثقة بتشفير SHA-256" : "SHA-256 Checksum Verified"}
          </span>
        </div>

        <div className="p-5 rounded-2xl bg-surface border border-line flex flex-col gap-2 shadow-sm">
          <div className="flex items-center justify-between text-muted text-xs font-sans">
            <span>{isArabic ? "أحدث نقطة استعادة" : "Latest Restore Point"}</span>
            <Clock size={14} className="text-emerald-500" />
          </div>
          <div className="text-xs font-sans font-bold text-ink truncate">
            {latestBackup
              ? new Date(latestBackup.createdAt).toLocaleString(isArabic ? "ar-EG" : "en-US", {
                  timeZone: "Africa/Cairo",
                  dateStyle: "medium",
                  timeStyle: "short",
                })
              : isArabic
              ? "لا توجد نسخ بعد"
              : "No snapshots yet"}
          </div>
          <span className="text-[10px] font-sans text-emerald-500 font-semibold">
            {latestBackup ? formatBytes(latestBackup.fileSizeBytes) : "0 KB"}
          </span>
        </div>

        <div className="p-5 rounded-2xl bg-surface border border-line flex flex-col gap-2 shadow-sm">
          <div className="flex items-center justify-between text-muted text-xs font-sans">
            <span>{isArabic ? "جدول النسخ الآلي" : "Auto-Backup Schedule"}</span>
            <Calendar size={14} className="text-amber-500" />
          </div>
          <div className="text-xs font-sans font-bold text-ink">
            {isArabic ? "يومياً • 03:00 ص بتوقيت القاهرة" : "Daily @ 03:00 AM Cairo Time"}
          </div>
          <span className="text-[10px] font-sans text-muted">
            Cron: 0 0 * * * (UTC)
          </span>
        </div>
      </div>

      {/* Snapshots Table */}
      <div className="p-6 rounded-2xl bg-surface border border-line flex flex-col gap-4 shadow-sm">
        <div className="flex items-center justify-between pb-3 border-b border-line">
          <div className="flex items-center gap-2">
            <FileCheck size={16} className="text-[var(--crm-accent)]" />
            <h3 className="text-sm font-sans font-bold uppercase tracking-wider text-ink">
              {isArabic ? "سجل نقاط الاسترجاع والنسخ الاحتياطية" : "Snapshot History & Restore Points"}
            </h3>
          </div>
          <span className="text-[10px] font-sans text-muted uppercase">
            {backups.length} {isArabic ? "نسخة مسجلة" : "Archived Points"}
          </span>
        </div>

        {backups.length === 0 ? (
          <div className="p-12 text-center flex flex-col items-center justify-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-chip border border-line flex items-center justify-center text-muted">
              <Database size={24} />
            </div>
            <p className="text-xs text-muted font-sans">
              {isArabic
                ? "لا توجد نسخ احتياطية مسجلة بعد. انقر على 'إنشاء نقطة استعادة الآن' لإنشاء أول نسخة."
                : "No backup points recorded yet. Click 'Create Snapshot Now' to capture your first restore point."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left rtl:text-right border-collapse text-xs">
              <thead>
                <tr className="border-b border-line text-[10px] font-sans text-muted uppercase">
                  <th className="py-3 px-3">{isArabic ? "التاريخ والتوقيت" : "Timestamp"}</th>
                  <th className="py-3 px-3">{isArabic ? "نوع النسخة" : "Type"}</th>
                  <th className="py-3 px-3">{isArabic ? "السجلات المشمولة" : "Records Count"}</th>
                  <th className="py-3 px-3">{isArabic ? "الحجم" : "Size"}</th>
                  <th className="py-3 px-3">{isArabic ? "بواسطة" : "Created By"}</th>
                  <th className="py-3 px-3">{isArabic ? "الحالة" : "Status"}</th>
                  <th className="py-3 px-3 text-right rtl:text-left">{isArabic ? "الإجراءات" : "Actions"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line font-sans">
                {backups.map((bk) => {
                  const counts = bk.recordCounts || {};
                  const isRestored = bk.status === "RESTORED";
                  const isSafety = bk.backupType === "PRE_RESTORE_SAFETY";
                  const isAuto = bk.backupType === "AUTOMATED_DAILY";

                  return (
                    <tr key={bk.id} className="hover:bg-chip/40 transition-colors group">
                      <td className="py-3 px-3">
                        <div className="flex flex-col">
                          <span className="text-ink font-semibold">
                            {new Date(bk.createdAt).toLocaleString(isArabic ? "ar-EG" : "en-US", {
                              timeZone: "Africa/Cairo",
                              dateStyle: "short",
                              timeStyle: "short",
                            })}
                          </span>
                          <span className="text-[10px] text-muted truncate max-w-[140px]" title={bk.filename}>
                            {bk.filename}
                          </span>
                        </div>
                      </td>

                      <td className="py-3 px-3">
                        {isAuto ? (
                          <span className="px-2 py-0.5 rounded text-[9px] font-bold bg-[#F0DCA0] text-[#0B1428] border border-[#D4AF37]/50">
                            {isArabic ? "يومي تلقائي" : "Auto Daily"}
                          </span>
                        ) : isSafety ? (
                          <span className="px-2 py-0.5 rounded text-[9px] font-bold bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30">
                            {isArabic ? "تراجع أمان" : "Safety Pre-Rollback"}
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded text-[9px] font-bold bg-[#2F6B3A]/15 text-[#2F6B3A] dark:text-[#A7F3D0] border border-[#2F6B3A]/30">
                            {isArabic ? "يدوي (مشرف)" : "Super Admin"}
                          </span>
                        )}
                      </td>

                      <td className="py-3 px-3">
                        <div className="flex items-center gap-2 text-[11px] text-ink font-sans">
                          <span title="Business Requests / Leads" className="font-semibold text-ink">
                            {counts.business_requests ?? 0} {isArabic ? "عميل" : "leads"}
                          </span>
                          <span className="text-muted/40">•</span>
                          <span title="Lead Notes" className="text-muted">
                            {counts.lead_notes ?? 0} {isArabic ? "ملاحظة" : "notes"}
                          </span>
                        </div>
                      </td>

                      <td className="py-3 px-3 text-muted">
                        {formatBytes(bk.fileSizeBytes)}
                      </td>

                      <td className="py-3 px-3 text-ink">
                        {bk.creatorName || (isAuto ? (isArabic ? "النظام الآلي" : "System Cron") : "Admin")}
                      </td>

                      <td className="py-3 px-3">
                        {isRestored ? (
                          <span className="inline-flex items-center gap-1 text-rose-500 text-[10px] font-bold">
                            <RotateCcw size={10} />
                            <span>{isArabic ? "مسترجعة" : "RESTORED"}</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-emerald-500 text-[10px] font-bold">
                            <CheckCircle2 size={10} />
                            <span>{isArabic ? "جاهزة" : "ACTIVE"}</span>
                          </span>
                        )}
                      </td>

                      <td className="py-3 px-3 text-right rtl:text-left">
                        <div className="flex items-center justify-end rtl:justify-start gap-2">
                          {/* Download Button */}
                          <button
                            type="button"
                            onClick={() => setSelectedDownloadBackupId(bk.id)}
                            className="p-1.5 rounded-lg text-muted hover:text-ink hover:bg-chip transition-colors"
                            title={isArabic ? "تحميل نسخة احتياطية مشفرة" : "Download snapshot archive"}
                          >
                            <Download size={13} />
                          </button>

                          {/* Restore Button */}
                          <button
                            type="button"
                            onClick={() => setSelectedRestoreBackup(bk)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 border border-rose-500/25 text-[10px] font-bold transition-all shadow-xs"
                            title={isArabic ? "استعادة قاعدة البيانات إلى هذه النقطة" : "Restore database to this point"}
                          >
                            <RotateCcw size={10} />
                            <span>{isArabic ? "استعادة" : "Restore"}</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Disaster Recovery Playbook / Guide */}
      <div className="p-6 rounded-2xl bg-surface border border-line flex flex-col gap-4 text-xs font-sans leading-relaxed shadow-sm">
        <div className="flex items-center gap-2 text-sm font-sans font-bold text-ink uppercase">
          <ShieldCheck size={16} className="text-[var(--crm-accent)]" />
          <span>{isArabic ? "دليل الاستجابة للطوارئ واسترجاع البيانات" : "Disaster Recovery Playbook"}</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
          <div className="p-4 rounded-xl bg-chip/30 border border-line flex flex-col gap-2">
            <h4 className="font-sans font-bold text-ink text-xs flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              {isArabic ? "السيناريو الأول: مسح أو تعديل بيانات بالخطأ" : "Scenario 1: Accidental Data Deletion"}
            </h4>
            <p className="text-muted text-[11px]">
              {isArabic
                ? "إذا قام أي موظف بحذف بيانات عملاء أو تعديلها عن طريق الخطأ، حدد النقطة الزمنية المرغوبة من الجدول أعلاه واضغط 'استعادة'. سيقوم النظام بحفظ نسخة أمان فورية ثم استرجاع كافة الجداول ذرّياً داخل Transaction آمنة دون توقف النظام."
                : "If staff mistakenly deletes or corrupts CRM leads, select the desired snapshot timestamp from the table above and click 'Restore'. An automated safety rollback is saved first, and data is atomically restored in a PostgreSQL transaction."}
            </p>
          </div>

          <div className="p-4 rounded-xl bg-chip/30 border border-line flex flex-col gap-2">
            <h4 className="font-sans font-bold text-ink text-xs flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#D4AF37]" />
              {isArabic ? "السيناريو الثاني: فقدان السيرفر بالكامل" : "Scenario 2: Total Cloud Server Outage"}
            </h4>
            <p className="text-muted text-[11px]">
              {isArabic
                ? "إذا تعرض خادم قاعدة البيانات الرئيسي Supabase لخلل أو تم مسحه بالكامل، توفر منصة Supabase خاصية Point-in-Time Recovery (PITR) للاسترجاع الفوري، أو يمكنك تنزيل ملف الـ JSON/SQL المحفوظ محلياً ورفعه بضغطة زر."
                : "In the unlikely event that the cloud PostgreSQL cluster is wiped, Supabase provides Point-in-Time Recovery (PITR) to restore up to any given second, or you can download the JSON archive locally to seed a fresh database instance."}
            </p>
          </div>
        </div>
      </div>

      {/* Password Verification Modal for Create Manual Backup */}
      <PasswordVerifyModal
        isOpen={showCreateModal}
        title={isArabic ? "تأكيد إنشاء نقطة استعادة جديدة" : "Authorize Database Snapshot"}
        description={
          isArabic
            ? "سيتم استخراج كافة جداول قاعدة البيانات وحفظها في نقطة استرجاع مشفرة. يرجى إدخال كلمة مرور المشرف العام لتأكيد العملية."
            : "A complete snapshot of all CRM tables will be exported and registered as a restore point. Please confirm with your Super Admin password."
        }
        loading={isCreatingBackup}
        onConfirm={handleConfirmCreateBackup}
        onCancel={() => setShowCreateModal(false)}
      />

      {/* Password Verification Modal for Download Backup */}
      <PasswordVerifyModal
        isOpen={selectedDownloadBackupId !== null}
        title={isArabic ? "تأكيد تحميل النسخة الاحتياطية" : "Authorize Backup Archive Download"}
        description={
          isArabic
            ? "تحتوي النسخة الاحتياطية على بيانات العملاء والملاحظات وسجلات النظام. يرجى إدخال كلمة مرور المشرف العام لبدء التحميل إلى جهازك."
            : "This archive contains customer data, internal notes, and audit logs. Verify your Super Admin password to initiate the download."
        }
        loading={isDownloading}
        onConfirm={handleConfirmDownload}
        onCancel={() => setSelectedDownloadBackupId(null)}
      />

      {/* Danger Zone Restore Modal */}
      <RestoreConfirmModal
        isOpen={selectedRestoreBackup !== null}
        backup={selectedRestoreBackup}
        loading={isRestoring}
        onConfirm={handleConfirmRestore}
        onCancel={() => setSelectedRestoreBackup(null)}
      />
    </div>
  );
}
