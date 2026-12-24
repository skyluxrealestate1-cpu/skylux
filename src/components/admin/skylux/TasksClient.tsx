"use client";

import {getCairoParts,getDefaultCairoDateTimeInput} from "@/lib/cairo-time";
import SkySelect from "@/components/admin/SkySelect";
import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Calendar as CalendarIcon,
  Plus,
  CheckCircle2,
  Clock,
  RotateCcw,
  List,
  Loader2,
} from "lucide-react";
import { useLanguage } from "@/components/LanguageContext";
import {
  createSkyLuxTaskAction,
  completeSkyLuxTaskAction,
  rescheduleSkyLuxTaskAction,
} from "@/app/admin/skylux-actions";

interface TaskItem {
  id: number;
  leadId: number | null;
  leadName: string;
  leadPhone: string | null;
  area: string | null;
  assignedTo: string | null;
  assignedName: string | null;
  taskType: string;
  title: string;
  subtitle: string | null;
  dueAtIso: string;
  dateKey: string;
  timeStr: string;
  status: string;
  rescheduleCount: number;
  isLate: boolean;
  isDueToday: boolean;
  isThisWeek: boolean;
  daysLate: number;
}

interface TasksClientProps {
  data: {
    tasks: TaskItem[];
    counts: {
      late: number;
      today: number;
      thisWeek: number;
      done: number;
    };
    leads: Array<{ id: number; name: string; phone: string; area: string }>;
    agents: Array<{ id: string; name: string }>;
  };
  isManager: boolean;
}

export default function TasksClient({ data, isManager }: TasksClientProps) {
  const { language } = useLanguage();
  const isAr = language === "ar";
  const router = useRouter();

  const [bucket, setBucket] = useState<"TODAY_AND_LATE" | "LATE" | "WEEK">("TODAY_AND_LATE");
  const [calendarView, setCalendarView] = useState(false);

  const [anchor,setAnchor]=useState(()=>getCairoParts().dateStr);
  const [span,setSpan]=useState("week");
  const [staff,setStaff]=useState("");
  const openTasks = data.tasks.filter((t) => t.status === "OPEN");
  const visibleTasks = openTasks
    .filter((t) => {
      if(calendarView){
        if(staff&&t.assignedTo!==staff)return false;
        if(span==="month")return t.dateKey.slice(0,7)===anchor.slice(0,7);
        if(span==="day")return t.dateKey===anchor;
        return t.dateKey>=anchor&&Date.parse(t.dateKey)<Date.parse(anchor)+604800000;
      }
      if (bucket === "LATE") return t.isLate;
      if (bucket === "TODAY_AND_LATE") return t.isLate || t.isDueToday;
      if(bucket==="WEEK")return t.isThisWeek;
      return true;
    })
    .sort((a, b) => {
      // Late ones ALWAYS first! (PDF Page 16)
      if (a.isLate && !b.isLate) return -1;
      if (!a.isLate && b.isLate) return 1;
      return new Date(a.dueAtIso).getTime() - new Date(b.dueAtIso).getTime();
    });

  const [selectedTaskId, setSelectedTaskId] = useState<number | null>(
    visibleTasks[0]?.id ?? null
  );
  const selectedTask =
    visibleTasks.find((t) => t.id === selectedTaskId) || visibleTasks[0] || null;

  // Modals: ADD | DONE | RESCHEDULE
  const [modal, setModal] = useState<null | "ADD" | "DONE" | "RESCHEDULE">(null);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState("");

  // Add Task form
  const [newLeadId, setNewLeadId] = useState<number>(data.leads[0]?.id || 0);
  const [newType, setNewType] = useState<"CALL" | "SITE_VISIT" | "WHATSAPP">("CALL");
  const [newTitle, setNewTitle] = useState("");
  const [newSubtitle, setNewSubtitle] = useState("");
  const [newDueIso, setNewDueIso] = useState(() =>
    getDefaultCairoDateTimeInput(120)
  );

  // Done form (asks for result AND next step!)
  const [outcome, setOutcome] = useState("");
  const [nextStepTitle, setNextStepTitle] = useState("Follow-up call");
  const [nextStepDueIso, setNextStepDueIso] = useState(() =>
    getDefaultCairoDateTimeInput(2880)
  );

  // Reschedule form
  const [reschedIso, setReschedIso] = useState(() =>
    getDefaultCairoDateTimeInput(1440)
  );

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const pickedLead = data.leads.find((l) => l.id === newLeadId);
    const res = await createSkyLuxTaskAction({
      leadId: newLeadId || undefined,
      leadName: pickedLead?.name,
      area: pickedLead?.area,
      taskType: newType,
      title:
        newTitle.trim() ||
        (newType === "SITE_VISIT"
          ? "Site visit"
          : newType === "WHATSAPP"
          ? "WhatsApp follow-up"
          : `Call ${pickedLead?.name || "buyer"}`),
      subtitle: newSubtitle,
      dueAtIso: newDueIso,
    });
    setBusy(false);
    if (res.success) {
      setModal(null);
      setNewTitle("");
      setNewSubtitle("");
      setToast("Task scheduled on calendar.");
      router.refresh();
    }
  };

  const handleDoneTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTask) return;
    setBusy(true);
    const res = await completeSkyLuxTaskAction({
      taskId: selectedTask.id,
      outcome,
      nextStepTitle,
      nextStepDueIso,
    });
    setBusy(false);
    if (res.success) {
      setModal(null);
      setOutcome("");
      setToast("Task marked done and next follow-up scheduled.");
      router.refresh();
    } else {
      setToast(res.error || "Please provide result and next step.");
    }
  };

  const handleReschedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTask) return;
    setBusy(true);
    const res = await rescheduleSkyLuxTaskAction({
      taskId: selectedTask.id,
      newDueIso: reschedIso,
    });
    setBusy(false);
    if (res.success) {
      setModal(null);
      setToast("Task rescheduled (move logged for manager).");
      router.refresh();
    }
  };

  // Group by dateKey for Calendar view
  const groupedByDate = visibleTasks.reduce<Record<string, TaskItem[]>>((acc, t) => {
    acc[t.dateKey] = acc[t.dateKey] || [];
    acc[t.dateKey].push(t);
    return acc;
  }, {});

  return (
    <div className="space-y-5 pb-16">
      {/* Header */}
      <div>
        <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#A0801F] dark:text-[#D4AF37]">
          {isAr ? "الشاشة 8 · المهام والمكالمات" : "SCREEN 8 · TASKS"}
        </div>
        <h1 className="font-serif-lux text-3xl sm:text-4xl font-bold text-ink mt-0.5">
          {isAr ? "مكالمات ومعاينات اليوم، المتأخرة أولاً" : "Today’s calls and visits, late ones first"}
        </h1>
      </div>

      {/* Toolbar: 1 Late · Today · This week | 2 Calendar | 3 + Task (PDF Page 16) */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setBucket("LATE")}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
              bucket === "LATE"
                ? "bg-[#9A2F2F] text-white"
                : "bg-surface border border-line text-[#9A2F2F] dark:text-[#F0DCA0]"
            }`}
          >
            {isAr ? `متأخرة · ${data.counts.late}` : `Late · ${data.counts.late}`}
          </button>

          <button
            type="button"
            onClick={() => setBucket("TODAY_AND_LATE")}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
              bucket === "TODAY_AND_LATE"
                ? "bg-[#D4AF37] text-[#0B1428] shadow-xs"
                : "bg-surface border border-line text-ink hover:bg-chip"
            }`}
          >
            {isAr ? `اليوم · ${data.counts.today + data.counts.late}` : `Today · ${data.counts.today + data.counts.late}`}
          </button>

          <button
            type="button"
            onClick={() => setBucket("WEEK")}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
              bucket === "WEEK"
                ? "bg-[#D4AF37] text-[#0B1428] shadow-xs"
                : "bg-surface border border-line text-muted hover:text-ink hover:bg-chip"
            }`}
          >
            {isAr ? "هذا الأسبوع" : "This week"} ({data.counts.thisWeek})
          </button>
        </div>

        <div className="flex items-center gap-2.5">
          {/* 2 Calendar */}
          <button
            type="button"
            onClick={() => setCalendarView(!calendarView)}
            className="px-4 py-2 rounded-xl bg-surface hover:bg-chip border border-line text-xs font-bold text-ink inline-flex items-center gap-1.5 shadow-sm"
          >
            {calendarView ? <List size={14} /> : <CalendarIcon size={14} className="text-[#D4AF37]" />}
            <span>{calendarView ? (isAr ? "عرض القائمة" : "List view") : isAr ? "التقويم" : "Calendar"}</span>
          </button>

          {/* 3 + Task */}
          <button
            type="button"
            onClick={() => setModal("ADD")}
            className="btn-lux-gold px-4 py-2 text-xs inline-flex items-center gap-1.5"
          >
            <Plus size={14} />
            <span>{isAr ? "+ مهمة جديدة" : "+ Task"}</span>
          </button>
        </div>
      </div>

      {toast && (
        <div className="p-3 rounded-xl bg-surface border border-[#D4AF37]/40 text-xs font-semibold text-ink flex items-center justify-between">
          <span>{toast}</span>
          <button onClick={() => setToast("")}>✕</button>
        </div>
      )}

      {/* Tasks List or Calendar View */}
      {calendarView&&<div className="flex flex-wrap gap-3">
        <input type="date" value={anchor} onChange={e=>setAnchor(e.target.value)}/>
        <select className="bg-surface" value={span} onChange={e=>setSpan(e.target.value)}><option value="day">Day / يوم</option><option value="week">7 days / أسبوع</option><option value="month">Month / شهر</option></select>
        <select className="bg-surface" value={staff} onChange={e=>setStaff(e.target.value)}><option value="">Team / الفريق</option>{data.agents.map(a=><option key={a.id} value={a.id}>{a.name}</option>)}</select>
      </div>}
      {!calendarView ? (
        <div className="rounded-2xl bg-surface border border-line shadow-sm overflow-hidden divide-y divide-line">
          {visibleTasks.length === 0 ? (
            <div className="py-14 text-center text-xs text-muted">
              {isAr ? "لا توجد مهام مفتوحة في هذا النطاق." : "No open tasks in this view."}
            </div>
          ) : (
            visibleTasks.map((t) => {
              const isSelected = selectedTask?.id === t.id;
              return (
                <div
                  key={t.id}
                  onClick={() => setSelectedTaskId(t.id)}
                  className={`px-5 py-4 flex flex-wrap items-center justify-between gap-3 cursor-pointer transition-colors ${
                    t.isLate
                      ? "bg-[#9A2F2F]/10 hover:bg-[#9A2F2F]/15"
                      : isSelected
                      ? "bg-[#F0DCA0]/25 dark:bg-[#22304F]/60"
                      : "hover:bg-page/50"
                  }`}
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <span
                      className={`w-16 text-xs font-bold shrink-0 ${
                        t.isLate ? "text-[#9A2F2F] dark:text-[#F0DCA0]" : "text-ink"
                      }`}
                    >
                      {t.isLate ? (isAr ? "متأخر" : "Late") : t.timeStr}
                    </span>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-sm text-ink">{t.title}</span>
                        {t.leadId && (
                          <Link
                            href={`/admin/leads/${t.leadId}`}
                            onClick={(e) => e.stopPropagation()}
                            className="text-xs font-semibold text-[#A0801F] dark:text-[#D4AF37] hover:underline"
                          >
                            ({t.leadName})
                          </Link>
                        )}
                        {isManager && t.rescheduleCount > 0 && (
                          <span className="px-2 py-0.5 rounded-full bg-[#9A2F2F]/15 text-[#9A2F2F] dark:text-[#F0DCA0] text-[10px] font-bold">
                            Moved {t.rescheduleCount}×
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="text-xs text-muted flex items-center gap-3">
                    <span>
                      {t.isLate
                        ? `${t.area || "Wesal"} · ${t.daysLate} ${t.daysLate === 1 ? "day" : "days"} late`
                        : t.subtitle || `${t.leadName} · ${t.area || "Madinaty"}`}
                    </span>
                    {isManager && t.assignedName && (
                      <span className="px-2.5 py-0.5 rounded-full bg-chip text-[11px] font-bold text-ink">
                        {t.assignedName}
                      </span>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {Object.entries(groupedByDate).map(([dateKey, dayTasks]) => (
            <div key={dateKey} className="p-4 rounded-2xl bg-surface border border-line shadow-sm space-y-3">
              <div className="font-serif-lux text-lg font-bold text-ink border-b border-line pb-2">
                {new Date(dateKey).toLocaleDateString("en-GB", {
                  weekday: "long",
                  day: "numeric",
                  month: "short",
                })}
              </div>
              <div className="space-y-2">
                {dayTasks.map((t) => (
                  <div
                    key={t.id}
                    onClick={() => setSelectedTaskId(t.id)}
                    className={`p-3 rounded-xl border cursor-pointer text-xs ${
                      t.isLate
                        ? "border-[#9A2F2F]/40 bg-[#9A2F2F]/10"
                        : "border-line bg-page/50"
                    }`}
                  >
                    <div className="font-bold text-ink">
                      {t.timeStr} · {t.title}
                    </div>
                    <div className="text-muted mt-0.5">
                      {t.leadName} · {t.area}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Bottom Selected Task Bar: Selected: Call Ahmed Samir | 4 Done | 5 Reschedule (PDF Page 16) */}
      {selectedTask && (
        <div className="sticky bottom-16 md:bottom-4 z-20 p-4 rounded-2xl bg-surface border-2 border-[#D4AF37]/60 shadow-xl flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs sm:text-sm font-bold text-ink">
            {isAr ? "المهمة المحددة:" : "Selected:"}{" "}
            <span className="text-[#A0801F] dark:text-[#D4AF37]">
              {selectedTask.title}
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            {/* 4 Done */}
            <button
              type="button"
              onClick={() => setModal("DONE")}
              className="btn-sky-navy px-4 py-2 text-xs inline-flex items-center gap-2"
            >
              <CheckCircle2 size={13} className="text-[#D4AF37]" />
              <span>{isAr ? "تم التنفيذ" : "Done"}</span>
            </button>

            {/* 5 Reschedule */}
            <button
              type="button"
              onClick={() => setModal("RESCHEDULE")}
              className="px-4 py-2 rounded-xl bg-chip hover:bg-chip-hover text-xs font-bold text-ink inline-flex items-center gap-2"
            >
              <RotateCcw size={13} className="text-[#A0801F] dark:text-[#D4AF37]" />
              <span>{isAr ? "تأجيل لموعد جديد" : "Reschedule"}</span>
            </button>
          </div>
        </div>
      )}

      {/* MODALS */}
      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1428]/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl bg-surface border border-line p-6 space-y-4 shadow-2xl">
            {modal === "ADD" && (
              <form onSubmit={handleCreateTask} className="space-y-4">
                <h3 className="font-serif-lux text-2xl font-bold text-ink">+ Add task linked to lead</h3>
                <SkySelect
                  value={newLeadId}
                  onChange={(e) => setNewLeadId(Number(e.target.value))}
                  className="field-input !py-2"
                >
                  {data.leads.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.name} ({l.area})
                    </option>
                  ))}
                </SkySelect>
                <SkySelect
                  value={newType}
                  onChange={(e) => setNewType(e.target.value as "CALL" | "SITE_VISIT" | "WHATSAPP")}
                  className="field-input !py-2"
                >
                  <option value="CALL">Phone Call</option>
                  <option value="SITE_VISIT">Site Visit</option>
                  <option value="WHATSAPP">WhatsApp Follow-up</option>
                </SkySelect>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Task title (optional)"
                  className="field-input !py-2"
                />
                <input
                  type="text"
                  value={newSubtitle}
                  onChange={(e) => setNewSubtitle(e.target.value)}
                  placeholder="Notes (e.g. send 2 more units)"
                  className="field-input !py-2"
                />
                <input
                  type="datetime-local"
                  value={newDueIso}
                  onChange={(e) => setNewDueIso(e.target.value)}
                  className="field-input !py-2"
                />
                <div className="flex justify-end gap-2">
                  <button type="button" onClick={() => setModal(null)} className="px-4 py-2 rounded-xl bg-chip text-xs font-semibold">
                    Cancel
                  </button>
                  <button type="submit" disabled={busy} className="btn-lux-gold px-5 py-2 text-xs">
                    Save task
                  </button>
                </div>
              </form>
            )}

            {modal === "DONE" && selectedTask && (
              <form onSubmit={handleDoneTask} className="space-y-4">
                <h3 className="font-serif-lux text-2xl font-bold text-ink">
                  Complete: {selectedTask.title}
                </h3>
                <p className="text-xs text-muted">
                  SkyLux rule: Done asks for the result AND the next step so nothing is left open.
                </p>
                <div>
                  <label className="block text-xs font-semibold text-muted mb-1">
                    What happened? *
                  </label>
                  <textarea
                    required
                    rows={2}
                    value={outcome}
                    onChange={(e) => setOutcome(e.target.value)}
                    placeholder="e.g. Client liked B12-304, wants Saturday site visit"
                    className="field-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-muted mb-1">
                    Next step *
                  </label>
                  <input
                    type="text"
                    required
                    value={nextStepTitle}
                    onChange={(e) => setNextStepTitle(e.target.value)}
                    className="field-input !py-2"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-muted mb-1">
                    Next step date & time *
                  </label>
                  <input
                    type="datetime-local"
                    required
                    value={nextStepDueIso}
                    onChange={(e) => setNextStepDueIso(e.target.value)}
                    className="field-input !py-2"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <button type="button" onClick={() => setModal(null)} className="px-4 py-2 rounded-xl bg-chip text-xs font-semibold">
                    Cancel
                  </button>
                  <button type="submit" disabled={busy} className="btn-lux-gold px-5 py-2 text-xs inline-flex items-center gap-1.5">
                    {busy && <Loader2 size={13} className="animate-spin" />}
                    <span>Mark done & set next step</span>
                  </button>
                </div>
              </form>
            )}

            {modal === "RESCHEDULE" && selectedTask && (
              <form onSubmit={handleReschedule} className="space-y-4">
                <h3 className="font-serif-lux text-2xl font-bold text-ink">
                  Reschedule: {selectedTask.title}
                </h3>
                <p className="text-xs text-muted">
                  Moves the task to a new time. Repeated moves ({selectedTask.rescheduleCount} so far) are visible to the Sales Manager.
                </p>
                <div className="flex items-center gap-2">
                  <Clock size={15} className="text-[#D4AF37]" />
                  <input
                    type="datetime-local"
                    required
                    value={reschedIso}
                    onChange={(e) => setReschedIso(e.target.value)}
                    className="field-input !py-2"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <button type="button" onClick={() => setModal(null)} className="px-4 py-2 rounded-xl bg-chip text-xs font-semibold">
                    Cancel
                  </button>
                  <button type="submit" disabled={busy} className="btn-lux-gold px-5 py-2 text-xs">
                    Move task
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
