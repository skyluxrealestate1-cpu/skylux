"use client";

import SkySelect from "@/components/admin/SkySelect";
import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, Phone, MessageCircle, Calendar, ArrowUpRight, Users } from "lucide-react";
import { useLanguage } from "@/components/LanguageContext";
import NewLeadModal from "@/components/admin/skylux/NewLeadModal";
import { logLeadInteractionAction } from "@/app/admin/skylux-actions";

interface DashboardClientProps {
  data: {
    numbers: {
      newLeads: number;
      callsDue: number;
      visitsBooked: number;
      dealsCount: number;
    };
    callsDueNow: Array<{
      id: number;
      leadId: number | null;
      leadName: string;
      leadPhone: string;
      area: string;
      taskType: string;
      title: string;
      subtitle: string;
      timeStr: string;
      dueAtIso: string;
      isLate: boolean;
      daysLate: number;
    }>;
    sources: {
      total: number;
      metaPct: number;
      webPct: number;
      waCallPct: number;
      metaCount: number;
      webCount: number;
      waCallCount: number;
    };
    agentBoard: Array<{
      id: string;
      name: string;
      fullName: string;
      leadsCount: number;
      avgReplyMin: number;
      visitsCount: number;
      dealsCount: number;
    }>;
    agents: Array<{ id: string; name: string; fullName: string; role: string }>;
  };
  period: "today" | "week" | "month" | "all";
  isManager: boolean;
  userName: string;
}

export default function AdminDashboardClient({
  data,
  period,
  isManager,
}: DashboardClientProps) {
  const { language } = useLanguage();
  const isAr = language === "ar";
  const router = useRouter();
  const [newLeadOpen, setNewLeadOpen] = useState(false);

  const periodOptions = [
    { value: "today", labelEn: "Today", labelAr: "اليوم" },
    { value: "week", labelEn: "This week", labelAr: "هذا الأسبوع" },
    { value: "month", labelEn: "This month", labelAr: "هذا الشهر" },
    { value: "all", labelEn: "All dates", labelAr: "كل التواريخ" },
  ] as const;

  const handleQuickCall = async (leadId: number | null, phone: string, leadName: string) => {
    if (leadId) {
      await logLeadInteractionAction({
        leadId,
        channel: "CALL",
        summary: `Quick dashboard follow-up call initiated with ${leadName}`,
        durationMinutes: 3,
      });
    }
    if (phone) {
      window.open(`tel:${phone}`, "_self");
    } else if (leadId) {
      router.push(`/admin/leads/${leadId}`);
    }
  };

  const numberCards = [
    {
      value: data.numbers.newLeads,
      labelEn: "New leads",
      labelAr: "عملاء جدد",
      href: "/admin/leads",
    },
    {
      value: data.numbers.callsDue,
      labelEn: "Calls due",
      labelAr: "مكالمات مستحقة",
      href: "/admin/tasks",
    },
    {
      value: data.numbers.visitsBooked,
      labelEn: "Visits booked",
      labelAr: "معاينات محجوزة",
      href: "/admin/pipeline?stage=SITE_VISIT_BOOKED",
    },
    {
      value: data.numbers.dealsCount,
      labelEn: "Deals this month",
      labelAr: "صفقات هذا الشهر",
      href: "/admin/deals",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header Row: 1 Today ▾  &  2 + New lead (PDF Page 9) */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#A0801F] dark:text-[#D4AF37]">
            {isAr ? "الشاشة 1 · لوحة التحكم" : "SCREEN 1 · DASHBOARD"}
          </div>
          <h1 className="font-serif-lux text-3xl sm:text-4xl font-bold text-ink mt-0.5">
            {isAr ? "اليوم في لمحة واحدة" : "The day at a glance"}
          </h1>
        </div>

        <div className="flex items-center gap-3">
          {/* 1 Today ▾ */}
          <SkySelect
            value={period}
            onChange={(e) => router.push(`/admin/team-overview?period=${e.target.value}`)}
            className="px-4 py-2.5 rounded-xl bg-surface border border-line text-xs font-bold text-ink cursor-pointer shadow-sm focus:outline-none focus:border-[#D4AF37]"
          >
            {periodOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {isAr ? opt.labelAr : opt.labelEn}
              </option>
            ))}
          </SkySelect>

          {/* 2 + New lead */}
          <button
            type="button"
            onClick={() => setNewLeadOpen(true)}
            className="btn-lux-gold px-5 py-2.5 text-xs inline-flex items-center gap-2"
          >
            <Plus size={15} />
            <span>{isAr ? "+ عميل جديد" : "+ New lead"}</span>
          </button>
        </div>
      </div>

      {/* 3 Today's numbers (Tap any number to open the list behind it) */}
      <div className="space-y-2.5">
        <h2 className="text-xs font-bold uppercase tracking-wider text-muted">
          {isAr ? "أرقام اليوم" : "Today’s numbers"}
        </h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {numberCards.map((card) => (
            <Link
              key={card.labelEn}
              href={card.href}
              className="group p-5 rounded-2xl bg-surface border border-line hover:border-[#D4AF37] shadow-sm hover:shadow-md transition-all flex flex-col justify-between gap-2"
            >
              <div className="flex items-center justify-between">
                <span className="font-serif-lux text-4xl sm:text-5xl font-bold text-ink leading-none">
                  {card.value}
                </span>
                <ArrowUpRight
                  size={16}
                  className="text-soft group-hover:text-[#D4AF37] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all"
                />
              </div>
              <span className="text-xs sm:text-sm font-semibold text-muted group-hover:text-ink transition-colors">
                {isAr ? card.labelAr : card.labelEn}
              </span>
            </Link>
          ))}
        </div>
      </div>

      {/* Middle Grid: 4 Calls due now  &  5 Lead sources this week */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* 4 Calls due now */}
        <div className="lg:col-span-7 p-6 rounded-2xl bg-surface border border-line shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-sm text-ink">
                {isAr ? "مكالمات ومواعيد مستحقة الآن" : "Calls due now"}
              </h3>
              <p className="text-xs text-muted">
                {isAr
                  ? "المتابعات القادمة، الأقدم أولاً — اضغط للاتصال"
                  : "The next follow-ups, oldest first. Tap to call or open record."}
              </p>
            </div>
            <Link
              href="/admin/tasks"
              className="text-xs font-bold text-[#A0801F] dark:text-[#D4AF37] hover:underline"
            >
              {isAr ? "كل المهام ←" : "All tasks →"}
            </Link>
          </div>

          <div className="divide-y divide-line">
            {data.callsDueNow.length === 0 ? (
              <div className="py-8 text-center text-xs text-muted">
                {isAr ? "لا توجد مكالمات متأخرة حالياً." : "All scheduled calls are caught up."}
              </div>
            ) : (
              data.callsDueNow.map((item) => (
                <div
                  key={item.id}
                  className="py-3 flex items-center justify-between gap-3 flex-wrap"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold shrink-0 ${
                        item.daysLate > 0
                          ? "bg-[#9A2F2F]/15 text-[#9A2F2F] dark:text-[#F0DCA0]"
                          : "bg-[#F0DCA0] text-[#0B1428]"
                      }`}
                    >
                      {item.daysLate > 0
                        ? isAr
                          ? `متأخر ${item.daysLate} يوم`
                          : `Late ${item.daysLate}d`
                        : item.timeStr}
                    </span>

                    <Link
                      href={item.leadId ? `/admin/leads/${item.leadId}` : "/admin/tasks"}
                      className="min-w-0 hover:underline"
                    >
                      <span className="font-bold text-sm text-ink">{item.leadName}</span>
                      <span className="text-xs text-muted"> · {item.area}</span>
                      {item.subtitle && (
                        <span className="hidden sm:inline text-xs text-soft"> · {item.subtitle}</span>
                      )}
                    </Link>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleQuickCall(item.leadId, item.leadPhone, item.leadName)}
                      className="btn-sky-navy px-3 py-1.5 text-xs inline-flex items-center gap-1.5"
                    >
                      <Phone size={12} className="text-[#D4AF37]" />
                      <span>{isAr ? "اتصال" : "Call"}</span>
                    </button>
                    {item.leadPhone && (
                      <a
                        href={`https://wa.me/${item.leadPhone.replace(/\D/g, "").replace(/^0/, "20")}`}
                        target="_blank"
                        rel="noreferrer"
                        className="px-2.5 py-1.5 rounded-lg bg-chip hover:bg-chip-hover text-xs font-semibold text-ink inline-flex items-center gap-1 transition-colors"
                      >
                        <MessageCircle size={12} className="text-[#2F6B3A]" />
                      </a>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* 5 Lead sources this week */}
        <div className="lg:col-span-5 p-6 rounded-2xl bg-surface border border-line shadow-sm flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-sm text-ink">
                  {isAr ? "مصادر العملاء هذا الأسبوع" : "Lead sources this week"}
                </h3>
                <p className="text-xs text-muted">
                  {isAr ? "توزيع القنوات الإعلانية والمباشرة" : "Where incoming buyer inquiries came from"}
                </p>
              </div>
              {isManager && <Link
                href="/admin/analytics"
                className="text-xs font-bold text-[#A0801F] dark:text-[#D4AF37] hover:underline"
              >
                {isAr ? "التحليلات ←" : "Analytics →"}
              </Link>}
            </div>

            <div className="space-y-3.5 pt-1">
              {[
                {
                  labelEn: "Meta ads",
                  labelAr: "إعلانات ميتا (Meta ads)",
                  pct: data.sources.metaPct,
                  count: data.sources.metaCount,
                  barColor: "bg-[#D4AF37]",
                },
                {
                  labelEn: "Website",
                  labelAr: "الموقع الإلكتروني",
                  pct: data.sources.webPct,
                  count: data.sources.webCount,
                  barColor: "bg-[#0B1428] dark:bg-[#9AA6C0]",
                },
                {
                  labelEn: "WhatsApp and calls",
                  labelAr: "واتساب والمكالمات",
                  pct: data.sources.waCallPct,
                  count: data.sources.waCallCount,
                  barColor: "bg-[#2F6B3A]",
                },
              ].map((src) => (
                <div key={src.labelEn} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-ink">
                      {isAr ? src.labelAr : src.labelEn}
                    </span>
                    <span className="font-bold text-ink">
                      {src.pct}%{" "}
                      <span className="text-soft font-normal">({src.count})</span>
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-chip overflow-hidden">
                    <div
                      className={`h-full rounded-full ${src.barColor} transition-all duration-500`}
                      style={{ width: `${Math.max(src.pct, 4)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-line flex items-center justify-between text-xs text-muted">
            <span className="flex items-center gap-1.5">
              <Calendar size={13} className="text-[#D4AF37]" />
              <span>{isAr ? "تحديث لحظي من Supabase" : "Live from Supabase PostgreSQL"}</span>
            </span>
            <Link href="/admin/pipeline" className="font-bold text-ink hover:underline">
              {isAr ? "فتح المسار ←" : "Open pipeline →"}
            </Link>
          </div>
        </div>
      </div>

      {/* 6 Agent board (Agents see only their own) */}
      <div className="p-6 rounded-2xl bg-surface border border-line shadow-sm space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <Users size={16} className="text-[#D4AF37]" />
            <h3 className="font-bold text-sm text-ink">
              {isAr ? "لوحة أداء المستشارين" : "Agent board"}
            </h3>
          </div>
          <span className="text-xs text-muted">
            {isManager
              ? isAr
                ? "العملاء وسرعة الرد والمعاينات لكل مستشار"
                : "Leads, reply time and visits per agent"
              : isAr
              ? "إحصائياتك الشخصية فقط"
              : "Your personal performance summary"}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {data.agentBoard.map((ag) => (
            <Link
              key={ag.id}
              href={`/admin/leads?assignedTo=${ag.id}`}
              className="p-4 rounded-xl bg-page/70 border border-line hover:border-[#D4AF37] transition-all flex items-center justify-between gap-3"
            >
              <div>
                <div className="font-bold text-sm text-ink">{ag.name}</div>
                <div className="text-xs text-muted mt-1">
                  {isAr
                    ? `${ag.leadsCount} عميل · رد خلال ${ag.avgReplyMin} د · ${ag.visitsCount} معاينات`
                    : `${ag.leadsCount} leads · replies in ${ag.avgReplyMin} min · ${ag.visitsCount} visits`}
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-[#F0DCA0] text-[#0B1428] text-[11px] font-bold shrink-0">
                {ag.dealsCount} {isAr ? "صفقة" : ag.dealsCount === 1 ? "deal" : "deals"}
              </span>
            </Link>
          ))}
        </div>
      </div>

      <NewLeadModal
        open={newLeadOpen}
        onClose={() => setNewLeadOpen(false)}
        agents={data.agents}
        isManager={isManager}
      />
    </div>
  );
}
