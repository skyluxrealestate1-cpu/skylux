"use client";
import {useHydrated} from "@/lib/use-hydrated";

import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import {
  LogIn,
  LogOut,
  MapPin,
  Clock,
  CheckCircle2,
  Building2,
  Users,
  Laptop,
  X,
} from "lucide-react";
import { useLanguage } from "@/components/LanguageContext";
import type { MyTodayAttendanceStatus } from "@/db/queries/hr";
import { workerCheckInAction, workerCheckOutAction } from "@/app/admin/hr-payroll/hr-actions";

interface WorkerCheckInButtonProps {
  initialStatus?: MyTodayAttendanceStatus;
}

type WorkLocationType = "HQ_OFFICE" | "PROJECT_SITE" | "CLIENT_VIEWING" | "REMOTE";

function computeLiveDuration(checkIn: string | null): string {
  if (!checkIn) return "0m";
  const nowStr = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Cairo",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date());
  const [inH, inM] = checkIn.split(":").map((n) => parseInt(n, 10));
  const [curH, curM] = nowStr.split(":").map((n) => parseInt(n, 10));
  if ([inH, inM, curH, curM].some((v) => Number.isNaN(v))) return "0m";
  let mins = curH * 60 + curM - (inH * 60 + inM);
  if (mins < 0) mins = 0;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

export default function WorkerCheckInButton({ initialStatus }: WorkerCheckInButtonProps) {
  const { language } = useLanguage();
  const isArabic = language === "ar";
  const router = useRouter();

  const mounted=useHydrated();
  const [modalMode, setModalMode] = useState<"CHECK_IN" | "CHECK_OUT" | null>(null);
  const [workLocation, setWorkLocation] = useState<WorkLocationType>("HQ_OFFICE");
  const [gps,setGps]=useState(false);
  const [siteName, setSiteName] = useState("");
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [liveDuration, setLiveDuration] = useState("0m");

  const activeShift = initialStatus?.activeShift || null;
  const latestShift = initialStatus?.latestShiftToday || null;
  const isClockedIn = Boolean(activeShift);
  const hasCheckedOutToday = !isClockedIn && Boolean(latestShift?.checkOut);



  useEffect(() => {
    if (!activeShift?.checkIn) return;
    const first=requestAnimationFrame(()=>setLiveDuration(computeLiveDuration(activeShift.checkIn)));
    const timer = setInterval(() => {
      setLiveDuration(computeLiveDuration(activeShift.checkIn));
    }, 30000);
    return () => {cancelAnimationFrame(first);clearInterval(timer)};
  }, [activeShift?.checkIn]);

  const handleConfirmCheckIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErrorMsg(null);
    let position:GeolocationPosition|undefined;
    if(gps){
      try{position=await new Promise<GeolocationPosition>((resolve,reject)=>navigator.geolocation.getCurrentPosition(resolve,reject,{timeout:10000}));}
      catch{setErrorMsg(isArabic?"تعذر تحديد الموقع، ألغِ اختيار الموقع للمحاولة بدونه":"Location unavailable. Uncheck location to continue without GPS.");setBusy(false);return;}
    }
    const res = await workerCheckInAction({
      latitude:position?.coords.latitude,longitude:position?.coords.longitude,
      workLocation,
      siteName,
      notes,
    });
    setBusy(false);
    if (res.success) {
      setModalMode(null);
      setSiteName("");setGps(false);
      setNotes("");
      router.refresh();
    } else {
      setErrorMsg(res.error || "Check-in failed");
    }
  };

  const handleConfirmCheckOut = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeShift) return;
    setBusy(true);
    setErrorMsg(null);
    const res = await workerCheckOutAction({
      attendanceId: activeShift.id,
      notes,
    });
    setBusy(false);
    if (res.success) {
      setModalMode(null);
      setNotes("");
      router.refresh();
    } else {
      setErrorMsg(res.error || "Check-out failed");
    }
  };

  const fontLabel = isArabic ? "font-arabic" : "font-sans";

  const locations: {
    id: WorkLocationType;
    en: string;
    ar: string;
    icon: React.ElementType;
  }[] = [
    { id: "HQ_OFFICE", en: "HQ Office", ar: "المقر الرئيسي", icon: Building2 },
    { id: "PROJECT_SITE", en: "Project Site", ar: "موقع مشروع", icon: MapPin },
    { id: "CLIENT_VIEWING", en: "Client Viewing", ar: "معاينة عميل", icon: Users },
    { id: "REMOTE", en: "Field / Remote", ar: "عمل ميداني", icon: Laptop },
  ];

  return (
    <>
      {isClockedIn && activeShift ? (
        <div className="flex items-center gap-1.5">
          <div
            className="hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#16223D] border border-[#2F6B3A] text-[#A7F3D0] text-[11px] font-mono font-bold"
            title={`Checked in at ${activeShift.checkIn} (${activeShift.siteName || activeShift.workLocation})`}
          >
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span dir="ltr">
              {activeShift.checkIn} • {liveDuration}
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              setErrorMsg(null);
              setModalMode("CHECK_OUT");
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#9A2F2F] hover:bg-[#9A2F2F]/90 text-[#FCFBF7] border border-[#F0DCA0]/30 text-xs font-bold transition-all cursor-pointer shadow-xs ${fontLabel}`}
            title={isArabic ? "تسجيل الانصراف" : "Check Out"}
          >
            <LogOut size={13} />
            <span>{isArabic ? "انصراف" : "Check Out"}</span>
          </button>
        </div>
      ) : hasCheckedOutToday ? (
        <button
          type="button"
          onClick={() => {
            setErrorMsg(null);
            setModalMode("CHECK_IN");
          }}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#16223D] hover:bg-[#22304F] text-[#FCFBF7] border border-[#D4AF37]/35 text-xs font-bold transition-all cursor-pointer shadow-xs ${fontLabel}`}
          title={
            isArabic
              ? `تم تسجيل ${initialStatus?.totalHoursToday || 0} ساعة اليوم — اضغط لبدء معاينة جديدة`
              : `Logged ${initialStatus?.totalHoursToday || 0}h today — Click to start another check-in`
          }
        >
          <CheckCircle2 size={13} className="text-[#D4AF37]" />
          <span className="hidden sm:inline">
            {isArabic
              ? `مكتمل (${initialStatus?.totalHoursToday}س)`
              : `Done (${initialStatus?.totalHoursToday}h)`}
          </span>
          <span className="sm:hidden font-mono">{initialStatus?.totalHoursToday}h</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={() => {
            setErrorMsg(null);
            setModalMode("CHECK_IN");
          }}
          className={`inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-xl bg-[#D4AF37] hover:bg-[#DEC164] text-[#0B1428] text-xs font-bold transition-all shadow-sm cursor-pointer ${fontLabel}`}
        >
          <span className="w-2 h-2 rounded-full bg-[#0B1428] animate-pulse hidden sm:inline-block" />
          <LogIn size={13} />
          <span>{isArabic ? "تسجيل حضور" : "Check In"}</span>
        </button>
      )}

      {/* Modal Portal */}
      {mounted &&
        modalMode &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
            onClick={() => setModalMode(null)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-2xl bg-surface border border-line p-6 space-y-4 shadow-2xl"
              dir={isArabic ? "rtl" : "ltr"}
            >
              <div className="flex items-center justify-between border-b border-line pb-3">
                <div className="flex items-center gap-2.5">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                      modalMode === "CHECK_IN"
                        ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                        : "bg-rose-500/15 text-rose-600 dark:text-rose-400"
                    }`}
                  >
                    <Clock size={18} />
                  </div>
                  <div>
                    <h3 className={`text-sm font-extrabold text-ink uppercase ${fontLabel}`}>
                      {modalMode === "CHECK_IN"
                        ? isArabic
                          ? "تسجيل الحضور اليومي"
                          : "Worker Attendance Check-In"
                        : isArabic
                        ? "تسجيل الانصراف وإنهاء المناوبة"
                        : "End Shift & Check Out"}
                    </h3>
                    <p className="text-[11px] font-mono text-muted">
                      {initialStatus?.todayDate || ""} (Cairo Time)
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setModalMode(null)}
                  aria-label="Close modal"
                  className="p-1.5 rounded-lg bg-chip hover:bg-chip-hover text-muted hover:text-ink cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>

              {errorMsg && (
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-700 dark:text-rose-400 text-xs font-bold">
                  {errorMsg}
                </div>
              )}

              {modalMode === "CHECK_IN" ? (
                <form onSubmit={handleConfirmCheckIn} className="space-y-4 text-xs">
                  <div className="space-y-2">
                    <span className={`block text-muted font-bold ${fontLabel}`}>
                      {isArabic ? "موقع العمل الحالي:" : "Select Work Location:"}
                    </span>
                    <div className="grid grid-cols-2 gap-2">
                      {locations.map((loc) => {
                        const Icon = loc.icon;
                        const active = workLocation === loc.id;
                        return (
                          <button
                            key={loc.id}
                            type="button"
                            onClick={() => setWorkLocation(loc.id)}
                            className={`flex items-center gap-2 p-2.5 rounded-xl border text-start transition-all cursor-pointer ${fontLabel} ${
                              active
                                ? "bg-emerald-500/15 border-emerald-500 text-emerald-700 dark:text-emerald-300 font-bold"
                                : "bg-chip/40 border-line text-ink hover:border-emerald-500/40"
                            }`}
                          >
                            <Icon size={14} className="shrink-0" />
                            <span className="truncate">{isArabic ? loc.ar : loc.en}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <label className="block space-y-1">
                    <span className={`text-muted font-semibold ${fontLabel}`}>
                      {isArabic
                        ? "اسم المشروع / الموقع (اختياري)"
                        : "Project Site / Branch Name (Optional)"}
                    </span>
                    <input
                      value={siteName}
                      onChange={(e) => setSiteName(e.target.value)}
                      placeholder={
                        workLocation === "HQ_OFFICE"
                          ? isArabic
                            ? "مثال: المقر الرئيسي - التجمع الخامس"
                            : "e.g. 5th Settlement HQ"
                          : isArabic
                          ? "مثال: ميفيدا جاردنز — معاينة فيلا"
                          : "e.g. Mivida Gardens — Client Viewing"
                      }
                      className="w-full px-3 py-2.5 rounded-xl bg-input border border-line text-ink"
                    />
                  </label>

                  <label className="block space-y-1">
                    <span className={`text-muted font-semibold ${fontLabel}`}>
                      {isArabic ? "ملاحظات (اختياري)" : "Shift Notes (Optional)"}
                    </span>
                    <input
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder={isArabic ? "مثال: بدء جولة المعاينات الصباحية" : "e.g. Morning client tours & follow-ups"}
                      className="w-full px-3 py-2.5 rounded-xl bg-input border border-line text-ink"
                    />
                  </label>

                  <div className="flex justify-end gap-2 pt-2 border-t border-line">
                    <button
                      type="button"
                      onClick={() => setModalMode(null)}
                      className={`px-4 py-2 rounded-xl bg-chip text-ink text-xs font-bold cursor-pointer ${fontLabel}`}
                    >
                      {isArabic ? "إلغاء" : "Cancel"}
                    </button>
                    <label className="text-xs"><input type="checkbox" checked={gps} onChange={e=>setGps(e.target.checked)}/> {isArabic?"إرفاق موقع الحضور لمرة واحدة":"Attach GPS to this check-in only"}</label>
                    <button
                      type="submit"
                      disabled={busy}
                      className={`px-5 py-2 rounded-xl bg-[#D4AF37] hover:bg-[#DEC164] text-[#0B1428] text-xs font-bold shadow-md shadow-[#D4AF37]/20 cursor-pointer ${fontLabel}`}
                    >
                      {busy
                        ? "..."
                        : isArabic
                        ? "تأكيد الحضور الآن"
                        : "Confirm Check-In"}
                    </button>
                  </div>
                </form>
              ) : (
                <form onSubmit={handleConfirmCheckOut} className="space-y-4 text-xs">
                  {activeShift && (
                    <div className="p-4 rounded-xl bg-chip/50 border border-line space-y-2">
                      <div className="flex justify-between">
                        <span className={`text-muted ${fontLabel}`}>
                          {isArabic ? "وقت الحضور:" : "Checked In At:"}
                        </span>
                        <span className="font-mono font-bold text-ink" dir="ltr">
                          {activeShift.checkIn}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className={`text-muted ${fontLabel}`}>
                          {isArabic ? "مدة العمل الحالية:" : "Current Duration:"}
                        </span>
                        <span className="font-mono font-bold text-emerald-700 dark:text-emerald-400" dir="ltr">
                          {liveDuration}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className={`text-muted ${fontLabel}`}>
                          {isArabic ? "الموقع:" : "Location:"}
                        </span>
                        <span className="font-semibold text-ink">
                          {activeShift.siteName || activeShift.workLocation.replace(/_/g, " ")}
                        </span>
                      </div>
                    </div>
                  )}

                  <label className="block space-y-1">
                    <span className={`text-muted font-semibold ${fontLabel}`}>
                      {isArabic ? "ملخص نهاية اليوم (اختياري)" : "Checkout Summary Note (Optional)"}
                    </span>
                    <input
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder={
                        isArabic
                          ? "مثال: إتمام 3 مكالمات ومعاينة واحدة"
                          : "e.g. Completed 2 site tours & updated pipeline"
                      }
                      className="w-full px-3 py-2.5 rounded-xl bg-input border border-line text-ink"
                    />
                  </label>

                  <div className="flex justify-end gap-2 pt-2 border-t border-line">
                    <button
                      type="button"
                      onClick={() => setModalMode(null)}
                      className={`px-4 py-2 rounded-xl bg-chip text-ink text-xs font-bold cursor-pointer ${fontLabel}`}
                    >
                      {isArabic ? "إلغاء" : "Cancel"}
                    </button>
                    <button
                      type="submit"
                      disabled={busy}
                      className={`px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-md shadow-rose-600/25 cursor-pointer ${fontLabel}`}
                    >
                      {busy
                        ? "..."
                        : isArabic
                        ? "تأكيد الانصراف"
                        : "Confirm Check-Out"}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
