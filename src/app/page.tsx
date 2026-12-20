import React from "react";
import Link from "next/link";
import {
  LayoutDashboard,
  Users,
  Kanban,
  Building2,
  Handshake,
  CheckSquare,
  BarChart3,
  Settings,
  ArrowRight,
  Briefcase,
  History,
  DatabaseBackup,
} from "lucide-react";

const PROCESS_STEPS = [
  { num: "1", title: "Capture", desc: "A lead arrives from a Meta ad, the website, WhatsApp or a call.", actor: "Automatic" },
  { num: "2", title: "Match", desc: "The mobile number is checked, so one buyer is one record.", actor: "Automatic" },
  { num: "3", title: "Assign", desc: "It goes to the next agent in turn, with an alert on their phone.", actor: "Automatic" },
  { num: "4", title: "Contact", desc: "The agent calls or sends WhatsApp and logs what happened.", actor: "Agent" },
  { num: "5", title: "Follow up", desc: "A next call date is set. Late ones show to the manager.", actor: "Agent" },
  { num: "6", title: "Site visit", desc: "The visit is booked and matching units are sent.", actor: "Agent" },
  { num: "7", title: "Close", desc: "Reservation, contract and commission are tracked to the end.", actor: "Agent & manager" },
];

const SCREENS = [
  { num: "1", title: "Dashboard", desc: "Today at a glance: new leads, calls due, visits booked, sources & agent board.", href: "/admin/dashboard", icon: LayoutDashboard },
  { num: "2", title: "Leads & Buyer Profile", desc: "Every lead with owner & next step, Excel import, duplicate phone check & 8 buyer actions.", href: "/admin/leads", icon: Users },
  { num: "3", title: "Pipeline (9 Stages)", desc: "Drag-and-drop board from New lead to Commission collected, with red overdue alerts.", href: "/admin/pipeline", icon: Kanban },
  { num: "4", title: "Inventory & Unit Card", desc: "Developers › Projects › Units, Excel price lists, branded PDF sheet & plan calculator.", href: "/admin/inventory", icon: Building2 },
  { num: "5", title: "Deals & Commissions", desc: "Offer/EOI → Reserved → Contract → Commission, document uploads & auto unit release.", href: "/admin/deals", icon: Handshake },
  { num: "6", title: "Tasks & Visits Calendar", desc: "Today's calls and visits with late ones first, mandatory next-step completion & reschedule log.", href: "/admin/tasks", icon: CheckSquare },
  { num: "7", title: "Reports & Campaign ROI", desc: "Leads and cost per lead (EGP) by campaign, conversion funnel & logged Excel export.", href: "/admin/reports", icon: BarChart3 },
  { num: "8", title: "Manager Settings", desc: "Users & roles, round-robin lead sharing, stages & lost reasons, WhatsApp templates & rates.", href: "/admin/settings", icon: Settings },
  { num: "+", title: "HR, Audit Trail & Backups", desc: "Broker payroll & attendance, immutable activity audit trail, and disaster recovery snapshots.", href: "/admin/hr-payroll", icon: Briefcase },
];

export default function SkyLuxLaunchpad() {
  return (
    <main className="min-h-screen bg-page text-ink">
      {/* Sky Navy Hero Banner (PDF Page 1) */}
      <section
        data-theme-isolated="dark"
        className="bg-[#0B1428] text-[#FCFBF7] border-b border-[#D4AF37]/30 px-6 py-16 md:py-24"
      >
        <div className="max-w-6xl mx-auto space-y-8">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-full border-2 border-[#D4AF37] bg-[#16223D] flex items-center justify-center shadow-[0_0_24px_rgba(212,175,55,0.25)]">
                <span className="font-serif-lux font-bold text-lg text-[#D4AF37]">SL</span>
              </div>
              <span className="text-xs font-bold tracking-[0.22em] uppercase text-[#D4AF37]">
                SKYLUX PROPERTIES × B-BLOX
              </span>
            </div>

            <Link
              href="/admin/login"
              className="btn-lux-gold px-6 py-3 text-xs uppercase tracking-wider inline-flex items-center gap-2"
            >
              <span>Launch Live CRM</span>
              <ArrowRight size={15} />
            </Link>
          </div>

          <div className="max-w-3xl space-y-4 pt-4">
            <div className="text-xs font-bold uppercase tracking-[0.22em] text-[#D4AF37]">
              LIVE SUPABASE PROTOTYPE
            </div>
            <h1 className="font-serif-lux text-5xl sm:text-6xl font-bold leading-[1.08] text-white">
              Every lead, unit and deal,{" "}
              <span className="text-[#D4AF37]">in one place</span>
            </h1>
            <p className="text-base sm:text-lg text-[#C3CBDB] leading-relaxed">
              Full interactive SkyLux CRM connected to PostgreSQL: how a lead moves across all nine sales stages, unit matching, deals & commissions, tasks, campaign ROI, HR payroll, and audit governance.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/admin/dashboard"
                className="btn-lux-gold px-7 py-3.5 text-sm inline-flex items-center gap-2"
              >
                <span>Open SkyLux Dashboard</span>
                <ArrowRight size={16} />
              </Link>
              <Link
                href="/admin/login"
                className="px-6 py-3.5 rounded-xl bg-[#16223D] hover:bg-[#22304F] border border-white/15 text-sm font-semibold text-white transition-colors"
              >
                Switch Demo Persona (Manager / Omar / Sara)
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 7-Step SkyLux Lead Process (PDF Page 2) */}
      <section className="max-w-6xl mx-auto px-6 py-14 space-y-8">
        <div>
          <div className="text-xs font-bold uppercase tracking-[0.2em] text-[#A0801F] dark:text-[#D4AF37]">
            THE PROCESS
          </div>
          <h2 className="font-serif-lux text-3xl sm:text-4xl font-bold text-ink mt-1">
            How a lead moves through SkyLux
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3.5">
          {PROCESS_STEPS.map((step) => (
            <div
              key={step.num}
              className="rounded-2xl bg-surface border border-line border-t-4 border-t-[#D4AF37] p-4 flex flex-col justify-between gap-4 shadow-sm"
            >
              <div className="space-y-2">
                <div className="font-serif-lux text-2xl font-bold text-[#A0801F] dark:text-[#D4AF37]">
                  {step.num}
                </div>
                <div className="font-bold text-sm text-ink">{step.title}</div>
                <p className="text-xs text-muted leading-relaxed">{step.desc}</p>
              </div>
              <div className="text-[11px] font-bold text-ink pt-2 border-t border-line">
                {step.actor}
              </div>
            </div>
          ))}
        </div>

        <div
          data-theme-isolated="dark"
          className="rounded-2xl bg-[#0B1428] text-white px-6 py-4 text-xs sm:text-sm font-medium border border-[#D4AF37]/30"
        >
          <span className="font-bold text-[#D4AF37]">The rule: </span>
          <span>
            every open lead always has an owner and a next step. A lead can only be closed as lost with a reason.
          </span>
        </div>
      </section>

      {/* Interactive Screens Directory */}
      <section className="max-w-6xl mx-auto px-6 pb-20 space-y-6">
        <div>
          <div className="text-xs font-bold uppercase tracking-[0.2em] text-[#A0801F] dark:text-[#D4AF37]">
            SCREENS & MODULES
          </div>
          <h2 className="font-serif-lux text-3xl sm:text-4xl font-bold text-ink mt-1">
            Explore every live screen
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {SCREENS.map((s) => {
            const Icon = s.icon;
            return (
              <Link
                key={s.title}
                href={s.href}
                className="group p-5 rounded-2xl bg-surface border border-line hover:border-[#D4AF37] shadow-sm hover:shadow-md transition-all flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div className="w-9 h-9 rounded-xl bg-[#0B1428] text-[#D4AF37] flex items-center justify-center">
                      <Icon size={17} />
                    </div>
                    <span className="w-6 h-6 rounded-full bg-[#F0DCA0] text-[#0B1428] text-xs font-bold flex items-center justify-center">
                      {s.num}
                    </span>
                  </div>
                  <h3 className="font-bold text-base text-ink group-hover:text-[#A0801F] dark:group-hover:text-[#D4AF37] transition-colors">
                    {s.title}
                  </h3>
                  <p className="text-xs text-muted leading-relaxed">{s.desc}</p>
                </div>
                <div className="text-xs font-bold text-ink flex items-center gap-1.5">
                  <span>Open screen</span>
                  <ArrowRight size={13} className="group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-4 pt-4 text-xs text-muted">
          <Link href="/admin/audit-trail" className="inline-flex items-center gap-1.5 hover:text-ink">
            <History size={13} />
            <span>Audit Trail</span>
          </Link>
          <span>·</span>
          <Link href="/admin/backups" className="inline-flex items-center gap-1.5 hover:text-ink">
            <DatabaseBackup size={13} />
            <span>Disaster Recovery Backups</span>
          </Link>
        </div>
      </section>
    </main>
  );
}
