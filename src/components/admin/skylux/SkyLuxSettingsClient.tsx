"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Users,
  Share2,
  Megaphone,
  GitBranch,
  MessageCircle,
  Percent,
  DatabaseBackup,
  Save,
  Plus,
  Trash2,
  Loader2,
} from "lucide-react";
import type { SkyLuxLostReason, SkyLuxWhatsappTemplate } from "@/db/schema";
import type { DatabaseBackupWithCreator } from "@/db/queries/backups";
import { SKYLUX_STAGE_DEFINITIONS } from "@/lib/skylux-stages";
import { useLanguage } from "@/components/LanguageContext";
import { updateSkyLuxSettingsAction } from "@/app/admin/skylux-actions";
import BackupRestoreTab from "@/components/admin/settings/BackupRestoreTab";

interface SkyLuxSettingsClientProps {
  settings: {
    roundRobinEnabled: boolean;
    roundRobinOrder: string[];
    skipAgentsOnLeave: boolean;
    autoReassignEnabled: boolean;
    autoReassignMinutes: number;
    defaultAgentSharePercent: number;
    lostReasons: SkyLuxLostReason[];
    whatsappTemplates: SkyLuxWhatsappTemplate[];
  };
  users: Array<{
    id: string;
    name: string;
    email: string;
    role: string;
    isActive: boolean;
  }>;
  developers: Array<{
    id: number;
    nameEn: string;
    nameAr: string;
    commissionRate: number;
  }>;
  campaigns: Array<{
    id?: number;
    nameEn: string;
    nameAr: string;
    source: string;
    area: string;
    leadsCount: number;
    costPerLeadEgp: number;
    dealsCount: number;
  }>;
  backups: DatabaseBackupWithCreator[];
  restricted?:boolean;initialTab?: string;
}

type SettingsSection =
  | "lead_sharing"
  | "users"
  | "campaigns"
  | "stages"
  | "whatsapp"
  | "commissions"
  | "backups";

export default function SkyLuxSettingsClient({
  settings,
  users,
  developers: initialDevs,
  campaigns: initialCampaigns,
  backups,
  restricted=false,initialTab,
}: SkyLuxSettingsClientProps) {
  const { language } = useLanguage();
  const isAr = language === "ar";
  const router = useRouter();

  const [section, setSection] = useState<SettingsSection>(
    initialTab === "backups" ? "backups" : "lead_sharing"
  );

  const [roundRobinEnabled, setRoundRobinEnabled] = useState(settings.roundRobinEnabled);
  const [skipOnLeave, setSkipOnLeave] = useState(settings.skipAgentsOnLeave);
  const [autoReassignEnabled, setAutoReassignEnabled] = useState(settings.autoReassignEnabled);
  const [autoReassignMin, setAutoReassignMin] = useState(settings.autoReassignMinutes);
  const [agentSharePct, setAgentSharePct] = useState(settings.defaultAgentSharePercent);

  const [lostReasons, setLostReasons] = useState<SkyLuxLostReason[]>(settings.lostReasons);
  const [newReasonEn, setNewReasonEn] = useState("");

  const [templates, setTemplates] = useState<SkyLuxWhatsappTemplate[]>(
    settings.whatsappTemplates
  );
  const [devs, setDevs] = useState(initialDevs);
  const [campaigns, setCampaigns] = useState(initialCampaigns);

  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState("");

  const navItems: Array<{
    id: SettingsSection;
    num: string;
    labelEn: string;
    labelAr: string;
    icon: React.ElementType;
  }> = [
    { id: "users", num: "1", labelEn: "Users and roles", labelAr: "المستخدمون والأدوار", icon: Users },
    { id: "lead_sharing", num: "2", labelEn: "Lead sharing", labelAr: "توزيع العملاء بالدور", icon: Share2 },
    { id: "campaigns", num: "3", labelEn: "Sources and campaigns", labelAr: "المصادر والحملات", icon: Megaphone },
    { id: "stages", num: "4", labelEn: "Stages, lost reasons", labelAr: "المراحل وأسباب الإغلاق", icon: GitBranch },
    { id: "whatsapp", num: "5", labelEn: "WhatsApp templates", labelAr: "قوالب واتساب", icon: MessageCircle },
    { id: "commissions", num: "6", labelEn: "Commission rates", labelAr: "نسب العمولات", icon: Percent },
    { id: "backups", num: "+", labelEn: "Database backups", labelAr: "النسخ الاحتياطي", icon: DatabaseBackup },
  ];

  const handleSaveAll = async () => {
    setBusy(true);
    const res = await updateSkyLuxSettingsAction(restricted?{
      roundRobinEnabled,skipAgentsOnLeave:skipOnLeave,autoReassignEnabled,autoReassignMinutes:Number(autoReassignMin),whatsappTemplates:templates
    }:{
      roundRobinEnabled,
      skipAgentsOnLeave: skipOnLeave,
      autoReassignEnabled,
      autoReassignMinutes: Number(autoReassignMin || 30),
      defaultAgentSharePercent: Number(agentSharePct),
      lostReasons,
      whatsappTemplates: templates,
      developerCommissions: devs.map((d) => ({
        developerId: d.id,
        commissionRate: Number(d.commissionRate),
      })),
      campaigns,
    });
    setBusy(false);
    if (res.success) {
      setToast(isAr ? "تم حفظ إعدادات SkyLux بنجاح" : "SkyLux CRM settings saved to Supabase.");
      router.refresh();
    } else {
      setToast(res.error || "Save failed");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#A0801F] dark:text-[#D4AF37]">
            {isAr ? "الإعدادات" : "SETTINGS"}
          </div>
          <h1 className="font-serif-lux text-3xl sm:text-4xl font-bold text-ink mt-0.5">
            {isAr ? "كيف يعمل النظام، بإدارة المديرين" : "How the CRM runs, set by managers"}
          </h1>
        </div>

        {section !== "backups" && (
          <button
            type="button"
            disabled={busy}
            onClick={handleSaveAll}
            className="btn-lux-gold px-5 py-2.5 text-xs inline-flex items-center gap-2"
          >
            {busy ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
            <span>{isAr ? "حفظ الإعدادات" : "Save settings"}</span>
          </button>
        )}
      </div>

      {toast && (
        <div className="p-3 rounded-xl bg-surface border border-[#D4AF37]/40 text-xs font-semibold text-ink flex items-center justify-between">
          <span>{toast}</span>
          <button onClick={() => setToast("")}>✕</button>
        </div>
      )}

      {/* Two-Column Manager Settings Layout (PDF Page 18) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Navigation Column */}
        <div className="lg:col-span-4 p-3 rounded-2xl bg-surface border border-line shadow-sm space-y-1">
          {navItems.filter(item=>!restricted||["lead_sharing","whatsapp"].includes(item.id)).map((item) => {
            const active = section === item.id;
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSection(item.id)}
                className={`w-full text-start px-3.5 py-3 rounded-xl text-xs font-bold flex items-center gap-3 transition-all ${
                  active
                    ? "bg-[#D4AF37] text-[#0B1428] shadow-sm"
                    : "text-ink hover:bg-chip"
                }`}
              >
                <span
                  className={`w-5 h-5 rounded-full text-[10px] font-bold flex items-center justify-center shrink-0 ${
                    active ? "bg-[#0B1428] text-[#D4AF37]" : "bg-[#F0DCA0] text-[#0B1428]"
                  }`}
                >
                  {item.num}
                </span>
                <Icon size={14} className={active ? "text-[#0B1428]" : "text-muted"} />
                <span className={active ? "text-[#0B1428]" : "text-ink"}>
                  {isAr ? item.labelAr : item.labelEn}
                </span>
              </button>
            );
          })}
        </div>

        {/* Right Panel Content */}
        <div className="lg:col-span-8 p-6 rounded-2xl bg-surface border border-line shadow-sm space-y-5">
          {/* 2. LEAD SHARING (PDF Page 18 exact view!) */}
          {section === "lead_sharing" && (
            <div className="space-y-5">
              <div>
                <h2 className="font-serif-lux text-2xl font-bold text-ink">
                  {isAr ? "توزيع العملاء الجدد (Lead sharing)" : "Lead sharing"}
                </h2>
                <p className="text-xs text-muted mt-0.5">
                  {isAr
                    ? "من يستلم العملاء الجدد، وبأي ترتيب، ومتى يتم إعادة التوجيه."
                    : "Who gets new leads, in what order, and when they move on."}
                </p>
              </div>

              <div className="p-5 rounded-xl bg-page/70 border border-line divide-y divide-line">
                {/* Toggle 1: Share new leads in turn */}
                <div className="py-3.5 first:pt-0 flex items-center justify-between gap-4">
                  <div>
                    <div className="font-bold text-sm text-ink">
                      {isAr ? "توزيع العملاء الجدد بالدور" : "Share new leads in turn"}
                    </div>
                    <div className="text-xs text-muted">
                      Round-robin automatic assignment across active sales consultants
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setRoundRobinEnabled(!roundRobinEnabled)}
                    className={`w-12 h-6 rounded-full p-0.5 transition-colors border ${
                      roundRobinEnabled
                        ? "bg-[#D4AF37] border-[#C29C2B]"
                        : "bg-[#D2C7B2] dark:bg-[#22304F] border-line"
                    }`}
                  >
                    <div
                      className={`w-5 h-5 rounded-full transition-transform ${
                        roundRobinEnabled
                          ? "bg-[#0B1428] translate-x-6 rtl:-translate-x-6"
                          : "bg-[#FCFBF7]"
                      }`}
                    />
                  </button>
                </div>

                {/* Agents rotation row */}
                <div className="py-3.5 flex items-center justify-between gap-4">
                  <div className="text-sm font-medium text-ink">
                    {isAr ? "ترتيب المستشارين:" : "Agents:"}{" "}
                    <span className="font-bold">
                      {users.map((u) => u.name.split(" (")[0]).join(", ")}
                    </span>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-[#F0DCA0] text-[#0B1428] text-[11px] font-bold">
                    Active rotation
                  </span>
                </div>

                {/* Toggle 2: Skip agents on leave */}
                <div className="py-3.5 flex items-center justify-between gap-4">
                  <div>
                    <div className="font-bold text-sm text-ink">
                      {isAr ? "تخطي المستشارين في إجازة" : "Skip agents on leave"}
                    </div>
                    <div className="text-xs text-muted">
                      Checks approved HR leave requests before assigning new buyers
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSkipOnLeave(!skipOnLeave)}
                    className={`w-12 h-6 rounded-full p-0.5 transition-colors border ${
                      skipOnLeave
                        ? "bg-[#D4AF37] border-[#C29C2B]"
                        : "bg-[#D2C7B2] dark:bg-[#22304F] border-line"
                    }`}
                  >
                    <div
                      className={`w-5 h-5 rounded-full transition-transform ${
                        skipOnLeave
                          ? "bg-[#0B1428] translate-x-6 rtl:-translate-x-6"
                          : "bg-[#FCFBF7]"
                      }`}
                    />
                  </button>
                </div>

                {/* Toggle 3: Reassign if not called in 30 min */}
                <div className="py-3.5 last:pb-0 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-sm text-ink">
                      {isAr ? "إعادة التوجيه إذا لم يتم الاتصال خلال" : "Reassign if not called in"}
                    </span>
                    <input
                      type="number"
                      min={5}
                      max={240}
                      value={autoReassignMin}
                      onChange={(e) => setAutoReassignMin(Number(e.target.value))}
                      className="w-16 px-2 py-1 rounded-lg bg-surface border border-line text-xs font-bold text-center"
                    />
                    <span className="text-sm font-bold text-ink">{isAr ? "دقيقة" : "min"}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAutoReassignEnabled(!autoReassignEnabled)}
                    className={`w-12 h-6 rounded-full p-0.5 transition-colors border ${
                      autoReassignEnabled
                        ? "bg-[#D4AF37] border-[#C29C2B]"
                        : "bg-[#D2C7B2] dark:bg-[#22304F] border-line"
                    }`}
                  >
                    <div
                      className={`w-5 h-5 rounded-full transition-transform ${
                        autoReassignEnabled
                          ? "bg-[#0B1428] translate-x-6 rtl:-translate-x-6"
                          : "bg-[#FCFBF7]"
                      }`}
                    />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* 1. USERS AND ROLES */}
          {section === "users" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-serif-lux text-2xl font-bold text-ink">Users and roles</h2>
                  <p className="text-xs text-muted">
                    Owner, sales manager and agent — each seeing only what they need.
                  </p>
                </div>
                <Link href="/admin/staff-permissions" className="btn-lux-gold px-4 py-2 text-xs">
                  Manage staff & permissions →
                </Link>
              </div>
              <div className="divide-y divide-line">
                {users.map((u) => (
                  <div key={u.id} className="py-3 flex items-center justify-between">
                    <div>
                      <div className="font-bold text-sm text-ink">{u.name}</div>
                      <div className="text-xs text-muted">{u.email}</div>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-[#F0DCA0] text-[#0B1428] text-xs font-bold">
                      {u.role === "SUPER_ADMIN" ? "Owner / Sales manager" : "Sales Agent"}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 3. SOURCES AND CAMPAIGNS */}
          {section === "campaigns" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-serif-lux text-2xl font-bold text-ink">Sources and campaigns</h2>
                  <p className="text-xs text-muted">
                    Meta ad campaigns, website forms, WhatsApp webhook & cost per lead (EGP).
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setCampaigns([
                      ...campaigns,
                      {
                        nameEn: "New Cairo launch campaign",
                        nameAr: "حملة القاهرة الجديدة",
                        source: "META_AD",
                        area: "New Cairo",
                        leadsCount: 25,
                        costPerLeadEgp: 110,
                        dealsCount: 1,
                      },
                    ])
                  }
                  className="px-3 py-1.5 rounded-xl bg-chip text-xs font-bold inline-flex items-center gap-1"
                >
                  <Plus size={13} />
                  <span>Add campaign</span>
                </button>
              </div>

              <div className="space-y-3">
                {campaigns.map((c, idx) => (
                  <div key={idx} className="p-3.5 rounded-xl bg-page/60 border border-line grid grid-cols-1 sm:grid-cols-4 gap-2.5">
                    <input
                      type="text"
                      value={c.nameEn}
                      onChange={(e) => {
                        const copy = [...campaigns];
                        copy[idx] = { ...copy[idx], nameEn: e.target.value };
                        setCampaigns(copy);
                      }}
                      className="field-input !py-1.5 !text-xs sm:col-span-2"
                    />
                    <input
                      type="number"
                      value={c.costPerLeadEgp}
                      onChange={(e) => {
                        const copy = [...campaigns];
                        copy[idx] = { ...copy[idx], costPerLeadEgp: Number(e.target.value) };
                        setCampaigns(copy);
                      }}
                      placeholder="CPL (EGP)"
                      className="field-input !py-1.5 !text-xs"
                    />
                    <input
                      type="number"
                      value={c.leadsCount}
                      onChange={(e) => {
                        const copy = [...campaigns];
                        copy[idx] = { ...copy[idx], leadsCount: Number(e.target.value) };
                        setCampaigns(copy);
                      }}
                      placeholder="Leads"
                      className="field-input !py-1.5 !text-xs"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 4. STAGES & LOST REASONS */}
          {section === "stages" && (
            <div className="space-y-5">
              <div>
                <h2 className="font-serif-lux text-2xl font-bold text-ink">
                  Nine sales stages & required lost reasons
                </h2>
                <p className="text-xs text-muted">
                  Every open lead moves through stages 1–8 or closes as Lost with one of the required reasons below.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {SKYLUX_STAGE_DEFINITIONS.map((st) => (
                  <div key={st.code} className="p-2.5 rounded-xl bg-page/60 border border-line text-xs">
                    <span className="font-bold text-[#A0801F] dark:text-[#D4AF37]">
                      {st.numberLabel}.{" "}
                    </span>
                    <span className="font-bold text-ink">
                      {isAr ? st.labelAr : st.labelEn}
                    </span>
                  </div>
                ))}
              </div>

              <div className="space-y-2.5 pt-2 border-t border-line">
                <div className="font-bold text-xs uppercase tracking-wider text-muted">
                  Required Lost Reasons List
                </div>
                {lostReasons.map((r, idx) => (
                  <div key={r.id} className="flex items-center justify-between p-2.5 rounded-xl bg-page/60 border border-line text-xs">
                    <span className="font-semibold text-ink">
                      {r.labelEn} — <span className="text-muted">{r.labelAr}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setLostReasons(lostReasons.filter((_, i) => i !== idx))}
                      className="text-[#9A2F2F] hover:opacity-80"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))}
                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="text"
                    value={newReasonEn}
                    onChange={(e) => setNewReasonEn(e.target.value)}
                    placeholder="Add new lost reason..."
                    className="field-input !py-2 !text-xs flex-1"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newReasonEn.trim()) return;
                      setLostReasons([
                        ...lostReasons,
                        {
                          id: `lr-${Date.now()}`,
                          labelEn: newReasonEn.trim(),
                          labelAr: newReasonEn.trim(),
                        },
                      ]);
                      setNewReasonEn("");
                    }}
                    className="px-3.5 py-2 rounded-xl bg-chip text-xs font-bold"
                  >
                    + Add
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* 5. WHATSAPP TEMPLATES */}
          {section === "whatsapp" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-serif-lux text-2xl font-bold text-ink">WhatsApp templates</h2>
                  <p className="text-xs text-muted">
                    Approved Arabic & English messages agents send in one tap (supports {"{{name}}"}, {"{{area}}"}, {"{{agent}}"}).
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setTemplates([
                      ...templates,
                      {
                        id: `tpl-${Date.now()}`,
                        titleEn: "EOI Follow-up",
                        titleAr: "متابعة حجز EOI",
                        bodyEn: "Hello {{name}}, following up on your EOI selection in {{area}} with {{agent}}.",
                        bodyAr: "أهلاً أستاذ {{name}}، نتابع معك إجراءات حجز وحدتك في {{area}}.",
                      },
                    ])
                  }
                  className="px-3 py-1.5 rounded-xl bg-chip text-xs font-bold"
                >
                  + Template
                </button>
              </div>

              <div className="space-y-3">
                {templates.map((tpl, idx) => (
                  <div key={tpl.id} className="p-4 rounded-xl bg-page/60 border border-line space-y-2">
                    <input
                      type="text"
                      value={tpl.titleEn}
                      onChange={(e) => {
                        const copy = [...templates];
                        copy[idx] = { ...copy[idx], titleEn: e.target.value };
                        setTemplates(copy);
                      }}
                      className="field-input !py-1.5 !text-xs font-bold"
                    />
                    <textarea
                      rows={2}
                      value={tpl.bodyEn}
                      onChange={(e) => {
                        const copy = [...templates];
                        copy[idx] = { ...copy[idx], bodyEn: e.target.value };
                        setTemplates(copy);
                      }}
                      className="field-input !text-xs"
                    />
                    <textarea
                      rows={2}
                      dir="rtl"
                      value={tpl.bodyAr}
                      onChange={(e) => {
                        const copy = [...templates];
                        copy[idx] = { ...copy[idx], bodyAr: e.target.value };
                        setTemplates(copy);
                      }}
                      className="field-input !text-xs"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 6. COMMISSION RATES */}
          {section === "commissions" && (
            <div className="space-y-4">
              <div>
                <h2 className="font-serif-lux text-2xl font-bold text-ink">Commission rates</h2>
                <p className="text-xs text-muted">
                  Developer brokerage commission % and default agent share % applied on Deals.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-page/60 border border-line flex items-center justify-between">
                <span className="font-bold text-sm text-ink">Default Agent Share (%)</span>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={agentSharePct}
                  onChange={(e) => setAgentSharePct(Number(e.target.value))}
                  className="w-24 field-input !py-1.5 !text-xs text-center font-bold"
                />
              </div>

              <div className="divide-y divide-line">
                {devs.map((d, idx) => (
                  <div key={d.id} className="py-3 flex items-center justify-between gap-4">
                    <span className="font-semibold text-sm text-ink">
                      {isAr ? d.nameAr : d.nameEn}
                    </span>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        step="0.1"
                        value={d.commissionRate}
                        onChange={(e) => {
                          const copy = [...devs];
                          copy[idx] = { ...copy[idx], commissionRate: Number(e.target.value) };
                          setDevs(copy);
                        }}
                        className="w-24 field-input !py-1.5 !text-xs text-center font-bold"
                      />
                      <span className="text-xs font-bold text-muted">%</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* +. DATABASE BACKUPS */}
          {section === "backups" && (
            <BackupRestoreTab initialBackups={backups} isDevAdmin={true} />
          )}
        </div>
      </div>
    </div>
  );
}
