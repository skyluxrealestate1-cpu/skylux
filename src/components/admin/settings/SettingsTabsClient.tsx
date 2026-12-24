"use client";

import React, { useState } from "react";
import { Sliders, Server, Database, Lock, ShieldCheck, Mail, CheckCircle2, AlertTriangle } from "lucide-react";
import { useLanguage } from "@/components/LanguageContext";
import SiteSettingsForm from "@/components/admin/SiteSettingsForm";
import BackupRestoreTab from "@/components/admin/settings/BackupRestoreTab";
import type { DatabaseBackupWithCreator } from "@/db/queries/backups";

interface SettingsTabsClientProps {
  isSuperAdmin: boolean;
  isDevAdmin: boolean;
  siteSettingsData: React.ComponentProps<typeof SiteSettingsForm>["initialSettings"];
  dbOk: boolean;
  dbError: string;
  resendConfigured: boolean;
  emailRecipient: string;
  authSecretConfigured: boolean;
  initialBackups: DatabaseBackupWithCreator[];
  initialTab?: string;
}

export default function SettingsTabsClient({
  isSuperAdmin,
  isDevAdmin,
  siteSettingsData,
  dbOk,
  dbError,
  resendConfigured,
  emailRecipient,
  authSecretConfigured,
  initialBackups,
  initialTab = "website",
}: SettingsTabsClientProps) {
  const [activeTab, setActiveTab] = useState<"website" | "diagnostics" | "backups">(
    initialTab === "backups" && isDevAdmin ? "backups" : "website"
  );
  const { language } = useLanguage();
  const isArabic = language === "ar";

  return (
    <div className="flex flex-col gap-8 max-w-5xl">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-mono font-extrabold tracking-tight text-ink uppercase">
          {isArabic ? "إعدادات النظام والبنية التحتية" : "Settings & Infrastructure"}
        </h1>
        <p className="text-xs text-muted font-mono mt-1">
          {isDevAdmin
            ? isArabic
              ? "تخصيص قنوات الاتصال، مراقبة صحة الخوادم، وإدارة النسخ الاحتياطية واستعادة البيانات"
              : "Manage public contact channels, monitor infrastructure health, and control disaster recovery backups"
            : isArabic
            ? "تخصيص قنوات الاتصال ومراقبة صحة الخوادم والاتصال"
            : "Manage public contact channels and monitor infrastructure health"}
        </p>
      </div>

      {/* Tabs Navigation */}
      <div className="flex items-center gap-2 p-1.5 rounded-2xl bg-surface border border-line shadow-xs w-fit overflow-x-auto">
        {/* Tab 1: Website & Socials */}
        <button
          type="button"
          onClick={() => setActiveTab("website")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-mono font-bold transition-all ${
            activeTab === "website"
              ? "bg-[#0021FF] text-white shadow-[0_0_15px_rgba(0,33,255,0.4)]"
              : "text-muted hover:text-ink hover:bg-chip"
          }`}
        >
          <Sliders size={14} />
          <span>{isArabic ? "الموقع والشبكات" : "Public Website & Contacts"}</span>
        </button>

        {/* Tab 2: System Diagnostics */}
        <button
          type="button"
          onClick={() => setActiveTab("diagnostics")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-mono font-bold transition-all ${
            activeTab === "diagnostics"
              ? "bg-[#0021FF] text-white shadow-[0_0_15px_rgba(0,33,255,0.4)]"
              : "text-muted hover:text-ink hover:bg-chip"
          }`}
        >
          <Server size={14} />
          <span>{isArabic ? "فحص وتشخيص النظام" : "System Diagnostics"}</span>
        </button>

        {/* Tab 3: Database Backups & Restore (STRICTLY DEV_ADMIN ONLY — NEVER rendered for Super Admin or any other role) */}
        {isDevAdmin && (
          <button
            type="button"
            onClick={() => setActiveTab("backups")}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-mono font-bold transition-all ${
              activeTab === "backups"
                ? "bg-[#0021FF] text-white shadow-[0_0_15px_rgba(0,33,255,0.4)]"
                : "text-muted hover:text-ink hover:bg-chip"
            }`}
          >
            <Database size={14} />
            <span>{isArabic ? "النسخ الاحتياطي والاستعادة" : "Database Backups & Restore"}</span>
            <span className="px-1.5 py-0.5 rounded text-[9px] bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
              Dev Admin
            </span>
          </button>
        )}
      </div>

      {/* Tab Content */}
      {activeTab === "website" && (
        <div className="flex flex-col gap-4 animate-fadeIn">
          <div className="flex items-center gap-2">
            <Sliders size={18} className="text-[#0021FF]" />
            <h2 className="text-base font-mono font-extrabold uppercase text-ink tracking-wide">
              {isArabic ? "بيانات التواصل وقنوات التواصل العامة" : "Public Website Contacts & Social Profiles"}
            </h2>
          </div>
          <SiteSettingsForm initialSettings={siteSettingsData} isSuperAdmin={isSuperAdmin} />
        </div>
      )}

      {activeTab === "diagnostics" && (
        <div className="flex flex-col gap-6 animate-fadeIn">
          <div className="flex items-center gap-2">
            <Server size={18} className="text-[#0021FF]" />
            <h2 className="text-base font-mono font-extrabold uppercase text-ink tracking-wide">
              {isArabic ? "نظرة عامة على سلامة الخوادم والاتصال" : "System Overview & Diagnostics"}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Database Health Card */}
            <div className="p-6 rounded-2xl bg-surface border border-line flex flex-col gap-4 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5 text-xs font-mono font-bold uppercase tracking-wider text-ink">
                  <Database size={16} className="text-[#0021FF]" />
                  <span>PostgreSQL / Drizzle</span>
                </div>
                {dbOk ? (
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 text-[10px] font-mono font-bold flex items-center gap-1">
                    <CheckCircle2 size={10} /> CONNECTED
                  </span>
                ) : (
                  <span className="px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-500 border border-rose-500/20 text-[10px] font-mono font-bold flex items-center gap-1">
                    <AlertTriangle size={10} /> OFFLINE
                  </span>
                )}
              </div>

              <p className="text-xs text-muted leading-relaxed">
                {dbOk
                  ? (isArabic ? "خادم PostgreSQL متصل ويعمل بصورة طبيعية مع كافة العلاقات والاستعلامات." : "PostgreSQL database pool is active. Queries and schema relations are executing normally.")
                  : `Connection error: ${dbError}. Check your DATABASE_URL environment variable.`}
              </p>

              <div className="pt-3 border-t border-line text-[11px] font-mono text-muted">
                Dialect: PostgreSQL • Pool: Node-PG
              </div>
            </div>

            {/* Resend Email Card */}
            <div className="p-6 rounded-2xl bg-surface border border-line flex flex-col gap-4 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5 text-xs font-mono font-bold uppercase tracking-wider text-ink">
                  <Mail size={16} className="text-[#0021FF]" />
                  <span>Resend Email Dispatcher</span>
                </div>
                {resendConfigured ? (
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 text-[10px] font-mono font-bold flex items-center gap-1">
                    <CheckCircle2 size={10} /> CONFIGURED
                  </span>
                ) : (
                  <span className="px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-500 border border-amber-500/20 text-[10px] font-mono font-bold flex items-center gap-1">
                    <AlertTriangle size={10} /> SIMULATION MODE
                  </span>
                )}
              </div>

              <p className="text-xs text-muted leading-relaxed">
                {resendConfigured
                  ? (isArabic ? `يتم إرسال إشعارات العملاء تلقائياً إلى ${emailRecipient}.` : `Leads and contact alerts are automatically routed to ${emailRecipient}.`)
                  : (isArabic ? "مفتاح RESEND_API_KEY غير معين. تعمل الإشعارات البريدية في وضع المحاكاة." : "RESEND_API_KEY is not set. Outgoing notifications are logged to the console in simulation mode.")}
              </p>

              <div className="pt-3 border-t border-line text-[11px] font-mono text-muted">
                Recipient: {emailRecipient}
              </div>
            </div>

            {/* Better Auth Card */}
            <div className="p-6 rounded-2xl bg-surface border border-line flex flex-col gap-4 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5 text-xs font-mono font-bold uppercase tracking-wider text-ink">
                  <Lock size={16} className="text-[#0021FF]" />
                  <span>Better Auth & RBAC</span>
                </div>
                {authSecretConfigured ? (
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 text-[10px] font-mono font-bold flex items-center gap-1">
                    <CheckCircle2 size={10} /> SECURED
                  </span>
                ) : (
                  <span className="px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-500 border border-amber-500/20 text-[10px] font-mono font-bold flex items-center gap-1">
                    <AlertTriangle size={10} /> DEFAULT SECRET
                  </span>
                )}
              </div>

              <p className="text-xs text-muted leading-relaxed">
                {isArabic
                  ? "تخزين الجلسات مشفر في قاعدة البيانات مع دعم صلاحيات المشرف العام وحسابات الموظفين."
                  : "Session storage in PostgreSQL with encrypted session cookies and server-side RBAC authorization verification."}
              </p>

              <div className="pt-3 border-t border-line text-[11px] font-mono text-muted">
                Session Duration: 7 Days
              </div>
            </div>

            {/* Security & Spam Mitigation Card */}
            <div className="p-6 rounded-2xl bg-surface border border-line flex flex-col gap-4 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5 text-xs font-mono font-bold uppercase tracking-wider text-ink">
                  <ShieldCheck size={16} className="text-[#0021FF]" />
                  <span>Security & Anti-Spam</span>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 text-[10px] font-mono font-bold flex items-center gap-1">
                  <CheckCircle2 size={10} /> ACTIVE
                </span>
              </div>

              <p className="text-xs text-muted leading-relaxed">
                {isArabic
                  ? "النماذج العامة محمية بمصائد الروبوتات Honeypots وتحديد معدل الطلبات ومنع التكرار."
                  : "Public forms are hardened with invisible honeypots, rate limiting (5 req/15min), duplicate detection, and Zod input bounds."}
              </p>

              <div className="pt-3 border-t border-line text-[11px] font-mono text-muted">
                Rate Limiter: Sliding Window
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === "backups" && isDevAdmin && (
        <div className="animate-fadeIn">
          <BackupRestoreTab
            initialBackups={initialBackups}
            isDevAdmin={isDevAdmin}
          />
        </div>
      )}
    </div>
  );
}
