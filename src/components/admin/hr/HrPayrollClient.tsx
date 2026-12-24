"use client";

import ReportExport from "@/components/admin/ReportExport";
import SkySelect from "@/components/admin/SkySelect";
import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

import {
  Users,
  UserPlus,
  Clock,
  CalendarOff,
  Wallet,
  CheckCircle2,
  XCircle,
  MapPin,
  FileText,
  Sparkles,
  Search,
  BadgeCheck,
  Briefcase,
  TrendingUp,
  Radio,
  FileSpreadsheet,
  UserX,
} from "lucide-react";
import { useLanguage } from "@/components/LanguageContext";
import type { HrDashboardData, HrPayslipRecord } from "@/db/queries/hr";
import {
  createEmployeeAction,
  updateEmployeeStatusAction,
  logAttendanceAction,
  markEmployeeAbsentAction,
  createLeaveRequestAction,
  reviewLeaveRequestAction,
  generatePayrollRunAction,
  updateStaffPolicy,approvePayrollAction, markPayrollRunPaidAction,
} from "@/app/admin/hr-payroll/hr-actions";
import PayslipModal from "@/components/admin/hr/PayslipModal";

const fmtEgp = (val: string | number) =>
  `${Number(val || 0).toLocaleString("en-US", { maximumFractionDigits: 0 })} EGP`;

const DEPT_LABELS: Record<string, { en: string; ar: string }> = {
  SALES_BROKERAGE: { en: "Sales & Brokerage", ar: "المبيعات والوساطة" },
  PROPERTY_MANAGEMENT: { en: "Property Management", ar: "إدارة الأملاك" },
  MARKETING: { en: "Real Estate Marketing", ar: "التسويق العقاري" },
  FINANCE: { en: "Finance & Accounts", ar: "المالية والحسابات" },
  OPERATIONS: { en: "Operations & CRM", ar: "العمليات" },
  HR_ADMIN: { en: "HR & Administration", ar: "الموارد البشرية" },
};

export default function HrPayrollClient({
  role,data: source,from,to,employee,usedDays,
  isManager = true,
}: {
  role:string;data: HrDashboardData;from:string;to:string;employee:string;usedDays:Record<string,number>;
  isManager?: boolean;
}) {
  const { language } = useLanguage();
  const isArabic = language === "ar";
  const router = useRouter();
  function filterDates(start:string,end:string,id=employee){
    const query=new URLSearchParams();
    if(start)query.set("from",start);
    if(end)query.set("to",end);
    if(id)query.set("employee",id);

    router.replace("/admin/hr-payroll?"+query.toString(),{scroll:false});
  }
  const matches=(id:number)=>!employee||String(id)===employee;
  const period=[from||to?(from||"…")+" — "+(to||"…"):(isArabic?"كل الفترات":"All dates"),source.employees.find(e=>String(e.id)===employee)?.fullName].filter(Boolean).join(" · ");
  const data={...source,
    attendance:source.attendance.filter(a=>matches(a.employeeId)&&(!from||a.date>=from)&&(!to||a.date<=to)),
    leaves:source.leaves.filter(l=>matches(l.employeeId)&&(!from||l.endDate>=from)&&(!to||l.startDate<=to)),
    payrollRuns:source.payrollRuns.filter(r=>(!from||r.periodMonth>=from.slice(0,7))&&(!to||r.periodMonth<=to.slice(0,7))),
    payslips:source.payslips.filter(r=>matches(r.employeeId)&&(!from||r.periodMonth>=from.slice(0,7))&&(!to||r.periodMonth<=to.slice(0,7)))
  };
  const summaries=source.employees.filter(e=>matches(e.id)).map(e=>{
    const logs=data.attendance.filter(a=>a.employeeId===e.id);
    return [e.fullName,new Set(logs.filter(a=>a.checkIn).map(a=>a.date)).size,logs.filter(a=>a.status==="LATE").length,logs.filter(a=>a.status==="ABSENT").length,data.leaves.filter(l=>l.employeeId===e.id&&l.status==="APPROVED").length,logs.reduce((n,a)=>n+Number(a.hoursWorked),0).toFixed(2)];
  });

  const headingFont = isArabic ? "font-arabic" : "font-sans";

  const [activeTab, setActiveTab] = useState<"directory" | "attendance" | "leaves" | "payroll">(role==="FINANCE"?"payroll":"attendance");
  const [searchQuery, setSearchQuery] = useState("");
  const [attSearch, setAttSearch] = useState("");
  const attDateFilter=from===source.todayDate&&to===from?"TODAY":"ALL";
  const [attStatusFilter, setAttStatusFilter] = useState<string>("ALL");
  const [selectedPayslip, setSelectedPayslip] = useState<HrPayslipRecord | null>(null);
  const [selectedRunId, setSelectedRunId] = useState<number | null>(data.payrollRuns[0]?.id ?? null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // Live refresh every 10s when Manager is viewing Attendance board
  useEffect(() => {
    if (activeTab !== "attendance") return;
    const timer = setInterval(() => {
      if (typeof document !== "undefined" && document.visibilityState === "visible") {
        router.refresh();
      }
    }, 10000);
    return () => clearInterval(timer);
  }, [activeTab, router]);

  // Modals
  const [showAddEmp, setShowAddEmp] = useState(false);
  const [showLogAtt, setShowLogAtt] = useState(false);
  const [showAddLeave, setShowAddLeave] = useState(false);
  const [showGenPayroll, setShowGenPayroll] = useState(false);

  // Form states
  const [empForm, setEmpForm] = useState({
    fullName: "",
    email: "",
    phone: "+2010",
    department: "SALES_BROKERAGE",
    jobTitle: "Senior Property Consultant",
    employmentType: "FULL_TIME",
    baseSalary: 14000,
    housingAllowance: 2000,
    transportAllowance: 1500,
    commissionRate: 1.75,
    brokerLicenseNo: "FRA-RE-2026-88",
    bankAccountIban: "EG380010000000000099123456",
    hireDate: source.todayDate,
  });

  const [attForm, setAttForm] = useState({
    employeeId: data.employees[0]?.id || 0,
    date: source.todayDate,
    checkIn: "",
    checkOut: "",
    workLocation: "PROJECT_SITE",
    siteName: "",
    status: "SITE_VISIT",
    hoursWorked: 0,
    notes: "",
  });

  const [leaveForm, setLeaveForm] = useState({
    employeeId: data.employees[0]?.id || 0,
    leaveType: "ANNUAL",
    startDate: source.todayDate,
    endDate: source.todayDate,
    daysCount: 1,
    reason: "",
  });

  const [payrollForm, setPayrollForm] = useState({
    periodMonth: source.todayDate.slice(0,7),
    periodLabel: source.todayDate.slice(0,7),
    includeApprovedCommissions: true,
  });

  const notify = (type: "ok" | "err", text: string) => {
    setFeedback({ type, text });
    setTimeout(() => setFeedback(null), 4000);
  };

  const filteredEmployees = data.employees.filter((e) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      e.fullName.toLowerCase().includes(q) ||
      e.employeeCode.toLowerCase().includes(q) ||
      e.jobTitle.toLowerCase().includes(q) ||
      e.department.toLowerCase().includes(q)
    );
  });

  const visiblePayslips = selectedRunId && data.payrollRuns.some(r=>r.id===selectedRunId)
    ? data.payslips.filter((p) => p.payrollRunId === selectedRunId)
    : data.payslips;

  const handleCreateEmployee = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusyId("add-emp");
    const res = await createEmployeeAction(empForm);
    setBusyId(null);
    if (res.success) {
      setShowAddEmp(false);
      notify("ok", isArabic ? "تم إضافة الموظف بنجاح" : "Employee added to directory");
      router.refresh();
    } else {
      notify("err", res.error || "Error");
    }
  };

  const handleLogAttendance = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusyId("log-att");
    const res = await logAttendanceAction(attForm);
    setBusyId(null);
    if (res.success) {
      setShowLogAtt(false);
      notify("ok", isArabic ? "تم تسجيل الحضور / المعاينة بنجاح" : "Attendance / Site visit logged");
      router.refresh();
    } else {
      notify("err", res.error || "Error");
    }
  };

  const handleCreateLeave = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusyId("add-leave");
    const res = await createLeaveRequestAction(leaveForm);
    setBusyId(null);
    if (res.success) {
      setShowAddLeave(false);
      notify("ok", isArabic ? "تم إرسال طلب الإجازة" : "Leave request submitted");
      router.refresh();
    } else {
      notify("err", res.error || "Error");
    }
  };

  const handleReviewLeave = async (id: number, status: "APPROVED" | "REJECTED") => {
    setBusyId(`leave-${id}`);
    const res = await reviewLeaveRequestAction(id, status);
    setBusyId(null);
    if (res.success) {
      notify("ok", status === "APPROVED" ? (isArabic ? "تمت الموافقة على الإجازة" : "Leave approved") : (isArabic ? "تم رفض الإجازة" : "Leave rejected"));
      router.refresh();
    } else {
      notify("err", res.error || "Error");
    }
  };

  const handleGeneratePayroll = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusyId("gen-payroll");
    const res = await generatePayrollRunAction(payrollForm);
    setBusyId(null);
    if (res.success && res.data) {
      setShowGenPayroll(false);
      setSelectedRunId(res.data.id);
      setActiveTab("payroll");
      notify(
        "ok",
        isArabic
          ? "تم إنشاء مسير الرواتب والعمولات بنجاح"
          : "Monthly payroll & broker commissions generated!"
      );
      router.refresh();
    } else {
      notify("err", res.error || "Error");
    }
  };

  const handleMarkRunPaid = async (runId: number) => {
    setBusyId(`pay-${runId}`);
    const draft=data.payrollRuns.find(r=>r.id===runId)?.status==="DRAFT";
    const res = draft?await approvePayrollAction(runId):await markPayrollRunPaidAction(runId);
    setBusyId(null);
    if (res.success) {
      notify(
        "ok",
        isArabic
          ? "تم صرف الرواتب وترحيل القيد تلقائياً للنظام المالي!"
          : "Payroll disbursed & automatically posted to Finance General Ledger!"
      );
      router.refresh();
    } else {
      notify("err", res.error || "Error");
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {activeTab!=="directory"&&<>
        <div className="flex flex-wrap items-center gap-3">
          <label>{isArabic?"من":"From"} <input type="date" max={to} value={from} onChange={e=>filterDates(e.target.value,to)}/></label>
          <label>{isArabic?"إلى":"To"} <input type="date" min={from} value={to} onChange={e=>filterDates(from,e.target.value)}/></label>
          <select className="bg-surface" value={employee} onChange={e=>filterDates(from,to,e.target.value)}><option value="">{isArabic?"كل الموظفين":"All staff"}</option>{source.employees.map(e=><option key={e.id} value={e.id}>{e.fullName}</option>)}</select>
          {[1,7,30,0].map(n=><button className="border rounded p-2" key={n} onClick={()=>{filterDates(n?new Date(Date.parse(source.todayDate)-(n-1)*86400000).toISOString().slice(0,10):"",n?source.todayDate:"")}}>{n?(n+(isArabic?" يوم":"d")):(isArabic?"الكل":"All")}</button>)}
        </div>
        {from&&to&&from>to&&<p role="alert">Invalid dates / فترة غير صالحة</p>}
        <details><summary>{isArabic?"ملخص الموظفين":"Employee summary"}</summary>
        <table className="w-full"><thead><tr>{["Staff / الموظف","Present / حضور","Late / تأخير","Absent / غياب","Leaves / إجازات","Hours / ساعات"].map(h=><th key={h}>{h}</th>)}</tr></thead><tbody>{summaries.map((r,i)=><tr key={i}>{r.map((v,j)=><td className="text-center" key={j}>{v}</td>)}</tr>)}</tbody></table></details>
        {activeTab==="leaves"&&<ReportExport title="Leave / الإجازات" period={period} headers={["Employee / الموظف","From / من","To / إلى","Status / الحالة"]} rows={data.leaves.map(l=>[l.employeeName,l.startDate,l.endDate,l.status])}/>}
        {activeTab==="payroll"&&<ReportExport title="Payroll / المرتبات" period={period} headers={["Employee / الموظف","Month / الشهر","Net / الصافي","Status / الحالة"]} rows={visiblePayslips.map(r=>[r.employeeName,r.periodMonth,Number(r.netSalary),r.paymentStatus])}/>}
      </>}
      {activeTab==="directory"&&isManager&&<details><summary>{isArabic?"الأهداف ورصيد الإجازات وخصومات التأخير":"Targets, annual leave and late deductions"}</summary>
        {source.employees.map(e=>{
          const used=usedDays[e.id]||0;
          return <form key={e.id} className="flex flex-wrap gap-3 items-end border-b py-3 text-xs" onSubmit={async ev=>{
            ev.preventDefault();const form=new FormData(ev.currentTarget);
            const val=(k:string)=>form.get(k)?Number(form.get(k)):null;
            try{await updateStaffPolicy(e.id,val("target"),val("leave"),val("fee"));router.refresh();notify("ok",isArabic?"تم الحفظ":"Saved")}catch{notify("err",isArabic?"تعذر الحفظ":"Save failed")}
          }}>
            <strong>{e.fullName}</strong>
            <label>{isArabic?"الهدف الشهري":"Monthly target EGP"}<input className="block w-32" type="number" min="0" step=".01" name="target" defaultValue={e.monthlyTarget||""}/></label>
            <label>{isArabic?"إجازات سنوية":"Annual days"}<input className="block w-20" type="number" min="0" max="366" name="leave" defaultValue={e.annualLeaveDays??""}/></label>
            <span>{isArabic?"المتبقي":"Remaining"} {e.annualLeaveDays==null?"—":e.annualLeaveDays-used}</span>
            <label>{isArabic?"خصم اليوم المتأخر":"EGP per late day"}<input className="block w-24" type="number" min="0" step=".01" name="fee" defaultValue={e.lateFee||""}/></label>
            <button className="border rounded p-2">{isArabic?"حفظ":"Save"}</button>
          </form>})}</details>}
      <PayslipModal
        payslip={selectedPayslip}
        onClose={() => setSelectedPayslip(null)}
        isArabic={isArabic}
      />

      {/* Page Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-700 dark:text-emerald-400 text-[10px] font-sans font-bold uppercase tracking-wider mb-1.5">
            <Briefcase size={11} />
            <span>{isArabic ? "نظام الموارد البشرية والرواتب العقاري" : "REAL ESTATE HR & PAYROLL ENGINE"}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif-lux font-bold tracking-tight text-ink">
            {isArabic ? "الموارد البشرية، الحضور ومسير الرواتب" : "HR, Site Attendance & Payroll"}
          </h1>
          <p className="text-xs text-muted font-sans mt-1">
            {isArabic
              ? "إدارة مستشاري العقارات، تتبع المعاينات الميدانية، الإجازات، وحساب الرواتب والعمولات التلقائي"
              : "Manage property consultants, field site-visit attendance, leave requests, and commission-linked payroll runs"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {isManager && (<button
            type="button"
            onClick={() => setShowAddEmp(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-chip hover:bg-chip-hover text-ink border border-line text-xs font-sans font-bold transition-all cursor-pointer"
          >
            <UserPlus size={14} className="text-emerald-600 dark:text-emerald-400" />
            <span>{isArabic ? "إضافة موظف / وسيط" : "Add Staff / Broker"}</span>
          </button>)}
          {isManager && (<button
            type="button"
            onClick={() => setShowGenPayroll(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#D4AF37] hover:bg-[#DEC164] text-[#0B1428] text-xs font-sans font-bold transition-all shadow-lg shadow-[#D4AF37]/20 cursor-pointer"
          >
            <Wallet size={14} />
            <span>{isArabic ? "إصدار مسير رواتب شهري" : "Run Monthly Payroll"}</span>
          </button>)}
        </div>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          className={`px-4 py-3 rounded-xl border text-xs font-sans font-bold flex items-center gap-2 ${
            feedback.type === "ok"
              ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-400"
              : "bg-rose-500/10 border-rose-500/30 text-rose-700 dark:text-rose-400"
          }`}
        >
          {feedback.type === "ok" ? <CheckCircle2 size={15} /> : <XCircle size={15} />}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* 6 KPI Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
        <div className="p-4 rounded-2xl bg-surface border border-line shadow-sm">
          <div className="flex items-center justify-between text-muted">
            <span className="text-[10px] font-sans font-bold uppercase">{isArabic ? "إجمالي الفريق" : "Active Staff"}</span>
            <Users size={15} className="text-blue-600 dark:text-blue-400" />
          </div>
          <div className="text-2xl font-sans font-extrabold text-ink mt-2 tabular-nums">
            {data.summary.totalEmployees}
          </div>
          <div className="text-[10px] text-muted mt-0.5">
            {data.summary.activeBrokers} {isArabic ? "مستشار مبيعات" : "Sales Brokers"}
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-surface border border-line shadow-sm">
          <div className="flex items-center justify-between text-muted">
            <span className="text-[10px] font-sans font-bold uppercase">{isArabic ? "التزام الرواتب" : "Monthly Base"}</span>
            <Wallet size={15} className="text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="text-xl font-sans font-extrabold text-ink mt-2 tabular-nums">
            {fmtEgp(data.summary.monthlyBaseCommitment)}
          </div>
          <div className="text-[10px] text-muted mt-0.5">{isArabic ? "أساسي + بدلات" : "Base + Allowances"}</div>
        </div>

        <div className="p-4 rounded-2xl bg-surface border border-amber-500/25 shadow-sm">
          <div className="flex items-center justify-between text-muted">
            <span className="text-[10px] font-sans font-bold uppercase">{isArabic ? "عمولات معتمدة" : "Ready Commissions"}</span>
            <TrendingUp size={15} className="text-amber-600 dark:text-amber-400" />
          </div>
          <div className="text-xl font-sans font-extrabold text-amber-700 dark:text-amber-400 mt-2 tabular-nums">
            {fmtEgp(data.summary.approvedPendingCommissions)}
          </div>
          <div className="text-[10px] text-muted mt-0.5">{isArabic ? "جاهزة للإدراج بالراتب" : "Synced from Finance"}</div>
        </div>

        <div className="p-4 rounded-2xl bg-surface border border-emerald-500/25 shadow-sm">
          <div className="flex items-center justify-between text-muted">
            <span className={`text-[10px] font-bold uppercase ${headingFont}`}>
              {isArabic ? "موجودون الآن" : "Live On Duty Now"}
            </span>
            <Radio size={15} className="text-emerald-600 dark:text-emerald-400 animate-pulse" />
          </div>
          <div className="text-2xl font-sans font-extrabold text-emerald-700 dark:text-emerald-400 mt-2 tabular-nums">
            {data.summary.currentlyClockedInCount}
          </div>
          <div className={`text-[10px] text-muted mt-0.5 ${isArabic ? "font-arabic" : ""}`}>
            {data.summary.onSiteOrPresentToday} {isArabic ? "إجمالي حضور اليوم" : "logged today"}
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-surface border border-line shadow-sm">
          <div className="flex items-center justify-between text-muted">
            <span className="text-[10px] font-sans font-bold uppercase">{isArabic ? "طلبات إجازة" : "Pending Leaves"}</span>
            <CalendarOff size={15} className="text-purple-600 dark:text-purple-400" />
          </div>
          <div className="text-2xl font-sans font-extrabold text-ink mt-2 tabular-nums">
            {data.summary.pendingLeaves}
          </div>
          <div className="text-[10px] text-muted mt-0.5">{isArabic ? "بانتظار الاعتماد" : "Needs HR review"}</div>
        </div>

        <div className="p-4 rounded-2xl bg-surface border border-emerald-500/25 shadow-sm">
          <div className="flex items-center justify-between text-muted">
            <span className="text-[10px] font-sans font-bold uppercase">{isArabic ? "آخر مسير مصروف" : "Last Paid Run"}</span>
            <BadgeCheck size={15} className="text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="text-xl font-sans font-extrabold text-emerald-700 dark:text-emerald-400 mt-2 tabular-nums">
            {fmtEgp(data.summary.lastPaidPayrollTotal)}
          </div>
          <div className="text-[10px] text-muted mt-0.5">{isArabic ? "شامل العمولات" : "Net Disbursed"}</div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2 p-1.5 rounded-2xl bg-surface border border-line shadow-sm w-fit">
        {[
          { id: "directory", icon: Users, en: "Staff & Brokers", ar: "دليل الفريق والوسطاء" },
          { id: "attendance", icon: Clock, en: "Attendance & Site Visits", ar: "الحضور والمعاينات" },
          { id: "leaves", icon: CalendarOff, en: "Leave Requests", ar: "الإجازات" },
          { id: "payroll", icon: Wallet, en: "Payroll Runs & Payslips", ar: "مسير الرواتب والقسائم" },
        ].filter(tab=>role==="FINANCE"?tab.id==="payroll":role==="MANAGER"?tab.id!=="payroll":true).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-sans font-bold transition-all cursor-pointer ${
                active
                  ? "bg-[#D4AF37] hover:bg-[#DEC164] text-[#0B1428] shadow-md shadow-[#D4AF37]/20"
                  : "text-muted hover:text-ink hover:bg-chip"
              }`}
            >
              <Icon size={14} />
              <span>{isArabic ? tab.ar : tab.en}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: EMPLOYEE & BROKER DIRECTORY */}
      {activeTab === "directory" && (
        <div className="rounded-2xl border border-line bg-surface shadow-sm overflow-hidden">
          <div className="p-4 border-b border-line flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search size={14} className="absolute start-3 top-1/2 -translate-y-1/2 text-muted" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={isArabic ? "بحث بالاسم، الكود، أو القسم..." : "Search by name, code, title..."}
                className="w-full ps-9 pe-3 py-2 rounded-xl bg-input border border-line text-xs text-ink focus:outline-none focus:border-emerald-500"
              />
            </div>
            <span className="text-xs font-sans text-muted">
              {filteredEmployees.length} {isArabic ? "موظف" : "records"}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-start text-xs">
              <thead className="bg-chip/50 border-b border-line text-[10px] font-sans uppercase tracking-wider text-muted">
                <tr>
                  <th className="py-3 px-4 text-start">{isArabic ? "الموظف" : "Employee"}</th>
                  <th className="py-3 px-4 text-start">{isArabic ? "القسم والوظيفة" : "Department & Role"}</th>
                  <th className="py-3 px-4 text-start">{isArabic ? "الراتب والبدلات" : "Base & Allowances"}</th>
                  <th className="py-3 px-4 text-start">{isArabic ? "نسبة العمولة" : "Commission %"}</th>
                  <th className="py-3 px-4 text-start">{isArabic ? "رخصة الوسيط" : "License / Hire"}</th>
                  <th className="py-3 px-4 text-end">{isArabic ? "الحالة" : "Status"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filteredEmployees.map((emp) => {
                  const dept = DEPT_LABELS[emp.department] || { en: emp.department, ar: emp.department };
                  const totalAllow =
                    parseFloat(emp.housingAllowance || "0") + parseFloat(emp.transportAllowance || "0");
                  return (
                    <tr key={emp.id} className="hover:bg-chip/40 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-ink">{emp.fullName}</div>
                        <div className="text-[10px] font-sans text-muted" dir="ltr">
                          {emp.employeeCode} • {emp.phone}
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-ink">{emp.jobTitle}</div>
                        <div className="text-[10px] font-sans text-emerald-700 dark:text-emerald-400">
                          {isArabic ? dept.ar : dept.en}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-sans tabular-nums">
                        <div className="font-bold text-ink">{fmtEgp(emp.baseSalary)}</div>
                        <div className="text-[10px] text-muted">+{fmtEgp(totalAllow)} {isArabic ? "بدلات" : "allow."}</div>
                      </td>
                      <td className="py-3.5 px-4 font-sans">
                        <span className="px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/25 font-bold">
                          {emp.commissionRate}%
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-sans text-[11px] text-muted">
                        <div>{emp.brokerLicenseNo || "—"}</div>
                        <div className="text-[10px]">{emp.hireDate}</div>
                      </td>
                      <td className="py-3.5 px-4 text-end">
                        <button
                          type="button"
                          onClick={async () => {
                            const next = emp.status === "ACTIVE" ? "ON_LEAVE" : "ACTIVE";
                            await updateEmployeeStatusAction(emp.id, next);
                            router.refresh();
                          }}
                          className={`px-2.5 py-1 rounded-lg text-[10px] font-sans font-bold border cursor-pointer transition-colors ${
                            emp.status === "ACTIVE"
                              ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/30"
                              : "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/30"
                          }`}
                        >
                          {emp.status}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: MANAGER LIVE ATTENDANCE & PROJECT SITE VISITS */}
      {activeTab === "attendance" && (() => {
        const roster = data.liveTodayRoster || [];
        const clockedInCount = roster.filter((r) => r.clockStatus === "CLOCKED_IN").length;
        const checkedOutCount = roster.filter((r) => r.clockStatus === "CHECKED_OUT").length;
        const notInOrAbsentCount = roster.filter(
          (r) => r.clockStatus === "NOT_IN" || r.clockStatus === "ABSENT"
        ).length;

        const filteredLogs = data.attendance.filter((a) => {
          if (attSearch.trim()) {
            const q = attSearch.toLowerCase();
            if (
              !a.employeeName.toLowerCase().includes(q) &&
              !a.employeeCode.toLowerCase().includes(q) &&
              !(a.siteName || "").toLowerCase().includes(q)
            ) {
              return false;
            }
          }
          if (attDateFilter === "TODAY" && a.date !== data.todayDate) return false;
          if (attDateFilter !== "ALL" && attDateFilter !== "TODAY" && a.date !== attDateFilter) {
            return false;
          }
          if (attStatusFilter === "CLOCKED_IN") {
            return !a.checkOut && a.status !== "ABSENT";
          }
          if (attStatusFilter !== "ALL" && a.status !== attStatusFilter) return false;
          return true;
        });



        const handleMarkAbsent = async (empId: number, empName: string) => {
          setBusyId(`absent-${empId}`);
          const res = await markEmployeeAbsentAction({ employeeId: empId, date: data.todayDate });
          setBusyId(null);
          if (res.success) {
            notify("ok", isArabic ? `تم تسجيل غياب ${empName}` : `Marked ${empName} as absent today`);
            router.refresh();
          } else {
            notify("err", res.error || "Failed to mark absent");
          }
        };

        return (
          <div className="space-y-6">
            {/* LIVE MANAGER ROSTER BOARD FOR TODAY */}
            <div className="rounded-2xl border border-line bg-surface shadow-sm p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2.5">
                    <h2 className={`text-sm font-extrabold uppercase text-ink ${headingFont}`}>
                      {isArabic
                        ? `مراقبة الحضور الحية اليوم (${data.todayDate})`
                        : `Today's Live Worker Status (${data.todayDate})`}
                    </h2>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-700 dark:text-emerald-400 text-[10px] font-sans font-bold">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                      <span>Live Sync</span>
                    </span>
                  </div>
                  <p className={`text-[11px] text-muted mt-0.5 ${isArabic ? "font-arabic" : ""}`}>
                    {isArabic
                      ? "رؤية مباشرة للموظفين المتواجدين الآن، مواقع معايناتهم، ومن لم يسجل الحضور بعد"
                      : "Real-time manager board showing who is clocked in right now, project site locations, and pending check-ins"}
                  </p>
                </div>

                <div className={`flex flex-wrap items-center gap-2 text-[11px] font-bold ${headingFont}`}>
                  <span className="px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-400">
                    {clockedInCount} {isArabic ? "حاضر الآن" : "On Duty"}
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-blue-500/10 border border-blue-500/30 text-blue-700 dark:text-blue-400">
                    {checkedOutCount} {isArabic ? "انصرف" : "Checked Out"}
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-400">
                    {notInOrAbsentCount} {isArabic ? "لم يسجل / غائب" : "Not In / Absent"}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {roster.map((item) => {
                  const isOn = item.clockStatus === "CLOCKED_IN";
                  const isOut = item.clockStatus === "CHECKED_OUT";
                  const isAbsent = item.clockStatus === "ABSENT";
                  return (
                    <div
                      key={item.employeeId}
                      className={`p-3.5 rounded-xl border transition-all flex flex-col justify-between gap-2.5 ${
                        isOn
                          ? "bg-emerald-500/[0.06] border-emerald-500/40 shadow-xs"
                          : isOut
                          ? "bg-blue-500/[0.04] border-blue-500/25"
                          : isAbsent
                          ? "bg-rose-500/[0.06] border-rose-500/35"
                          : "bg-chip/40 border-line"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-ink truncate">{item.fullName}</div>
                          <div className="text-[10px] font-sans text-muted truncate">
                            {item.employeeCode} • {item.jobTitle}
                          </div>
                        </div>

                        {isOn ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#D4AF37] hover:bg-[#DEC164] text-[#0B1428] text-[9px] font-sans font-bold shrink-0">
                            <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                            {isArabic ? "حاضر" : "ON DUTY"}
                          </span>
                        ) : isOut ? (
                          <span className="px-2 py-0.5 rounded-md bg-blue-500/15 text-blue-700 dark:text-blue-400 border border-blue-500/30 text-[9px] font-sans font-bold shrink-0">
                            {isArabic ? "انصرف" : "DONE"}
                          </span>
                        ) : isAbsent ? (
                          <span className="px-2 py-0.5 rounded-md bg-rose-600 text-white text-[9px] font-sans font-bold shrink-0">
                            {isArabic ? "غائب" : "ABSENT"}
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-500/30 text-[9px] font-sans font-bold shrink-0">
                            {isArabic ? "لم يسجل" : "NOT IN"}
                          </span>
                        )}
                      </div>

                      {item.todayRecord ? (
                        <div className="text-[11px] font-sans text-muted space-y-1 pt-1.5 border-t border-line/60">
                          <div className="flex items-center justify-between" dir="ltr">
                            <span>
                              In: <strong className="text-ink">{item.todayRecord.checkIn || "—"}</strong>
                            </span>
                            <span>
                              {item.todayRecord.checkOut ? (
                                <>
                                  Out: <strong className="text-ink">{item.todayRecord.checkOut}</strong> ({item.todayRecord.hoursWorked}h)
                                </>
                              ) : item.todayRecord.status !== "ABSENT" ? (
                                <strong className="text-emerald-600 dark:text-emerald-400">Active Shift</strong>
                              ) : null}
                            </span>
                          </div>
                          <div className="flex items-center gap-1 text-[10px] truncate">
                            <MapPin size={10} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
                            <span className="truncate">
                              {item.todayRecord.siteName || item.todayRecord.workLocation.replace(/_/g, " ")}
                            </span>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between pt-1.5 border-t border-line/60 gap-2">
                          <span className={`text-[10px] text-muted ${isArabic ? "font-arabic" : ""}`}>
                            {isArabic ? "بانتظار تسجيل الحضور" : "Awaiting check-in"}
                          </span>
                          {isManager && (
                            <button
                              type="button"
                              disabled={busyId === `absent-${item.employeeId}`}
                              onClick={() => handleMarkAbsent(item.employeeId, item.fullName)}
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 border border-rose-500/30 text-[10px] font-bold cursor-pointer ${headingFont}`}
                            >
                              <UserX size={10} />
                              <span>{isArabic ? "تسجيل غياب" : "Mark Absent"}</span>
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* FULL ATTENDANCE HISTORY & FILTERS TABLE */}
            <div className="rounded-2xl border border-line bg-surface shadow-sm overflow-hidden">
              <div className="p-4 border-b border-line flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div>
                  <h2 className={`text-sm font-bold uppercase text-ink ${headingFont}`}>
                    {isArabic ? "سجل الحضور الميداني وزيارات المشاريع" : "Field Attendance & Project Site Check-Ins"}
                  </h2>
                  <p className={`text-[11px] text-muted ${isArabic ? "font-arabic" : ""}`}>
                    {isArabic
                      ? "توثيق حضور الوسطاء بالمقر الرئيسي أو في مواقع المعاينة والكمبوندات"
                      : "Complete attendance audit across HQ check-ins, site visits, late arrivals & total shift hours"}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <ReportExport title="Attendance / الحضور" period={period} headers={["Employee / الموظف","Date / التاريخ","In / حضور","Out / انصراف","Hours / ساعات","Status / الحالة"]} rows={filteredLogs.map(a=>[a.employeeName,a.date,a.checkIn,a.checkOut,Number(a.hoursWorked),a.status])}/>
                  {isManager && (<button
                    type="button"
                    onClick={() => setShowLogAtt(true)}
                    className={`px-3.5 py-2 rounded-xl bg-[#D4AF37] hover:bg-[#DEC164] text-[#0B1428] text-xs font-bold cursor-pointer ${headingFont}`}
                  >
                    + {isArabic ? "تسجيل يدوي" : "Log Manual Entry"}
                  </button>)}
                </div>
              </div>

              {/* Filter Toolbar */}
              <div className="px-4 py-3 bg-chip/30 border-b border-line flex flex-wrap items-center gap-2.5 text-xs">
                <div className="relative flex-1 min-w-[200px] max-w-xs">
                  <Search size={13} className="absolute start-3 top-1/2 -translate-y-1/2 text-muted" />
                  <input
                    type="text"
                    value={attSearch}
                    onChange={(e) => setAttSearch(e.target.value)}
                    placeholder={isArabic ? "بحث باسم الموظف أو الموقع..." : "Filter by worker or site..."}
                    className="w-full ps-8 pe-3 py-1.5 rounded-lg bg-input border border-line text-xs text-ink"
                  />
                </div>

                <div className="flex items-center gap-1 p-1 rounded-lg bg-surface border border-line">
                  <button
                    type="button"
                    onClick={() => filterDates(source.todayDate,source.todayDate)}
                    className={`px-2.5 py-1 rounded text-[11px] font-bold cursor-pointer ${headingFont} ${
                      attDateFilter === "TODAY" ? "bg-[#D4AF37] hover:bg-[#DEC164] text-[#0B1428]" : "text-muted hover:text-ink"
                    }`}
                  >
                    {isArabic ? "اليوم" : "Today"}
                  </button>
                  <button
                    type="button"
                    onClick={() => filterDates("","")}
                    className={`px-2.5 py-1 rounded text-[11px] font-bold cursor-pointer ${headingFont} ${
                      attDateFilter === "ALL" ? "bg-[#D4AF37] hover:bg-[#DEC164] text-[#0B1428]" : "text-muted hover:text-ink"
                    }`}
                  >
                    {isArabic ? "كل التواريخ" : "All Dates"}
                  </button>
                </div>

                <SkySelect
                  value={attStatusFilter}
                  onChange={(e) => setAttStatusFilter(e.target.value)}
                  className="px-2.5 py-1.5 rounded-lg bg-input border border-line text-xs font-sans text-ink"
                >
                  <option value="ALL">Status: ALL</option>
                  <option value="CLOCKED_IN">CLOCKED IN NOW</option>
                  <option value="PRESENT">PRESENT</option>
                  <option value="SITE_VISIT">SITE VISIT</option>
                  <option value="LATE">LATE</option>
                  <option value="ABSENT">ABSENT</option>
                </SkySelect>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-start text-xs">
                  <thead className="bg-chip/50 border-b border-line text-[10px] font-sans uppercase tracking-wider text-muted">
                    <tr>
                      <th className="py-3 px-4 text-start">{isArabic ? "التاريخ" : "Date"}</th>
                      <th className="py-3 px-4 text-start">{isArabic ? "الموظف" : "Employee"}</th>
                      <th className="py-3 px-4 text-start">{isArabic ? "الدخول / الخروج" : "Check-In / Out"}</th>
                      <th className="py-3 px-4 text-start">{isArabic ? "الموقع / المشروع" : "Location / Project Site"}</th>
                      <th className="py-3 px-4 text-start">{isArabic ? "الساعات" : "Hours"}</th>
                      <th className="py-3 px-4 text-end">{isArabic ? "الحالة" : "Status"}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {filteredLogs.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-10 text-center text-xs text-muted">
                          {isArabic ? "لا توجد سجلات حضور مطابقة." : "No matching attendance records."}
                        </td>
                      </tr>
                    ) : (
                      filteredLogs.map((a) => {
                        const isActiveShift = a.date===data.todayDate && !!a.checkIn && !a.checkOut && a.status !== "ABSENT";
                        return (
                          <tr key={a.id} className="hover:bg-chip/40 transition-colors">
                            <td className="py-3 px-4 font-sans text-ink" dir="ltr">{a.date}</td>
                            <td className="py-3 px-4">
                              <div className="font-bold text-ink">{a.employeeName}</div>
                              <div className="text-[10px] font-sans text-muted">{a.employeeCode}</div>
                            </td>
                            <td className="py-3 px-4 font-sans text-ink" dir="ltr">
                              <span>{a.checkIn || "—"}</span>
                              <span className="mx-1.5 text-muted">→</span>
                              {isActiveShift ? (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 text-[10px] font-bold">
                                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                  Active Now
                                </span>
                              ) : (
                                <span>{a.status==="INCOMPLETE_CHECKOUT"?(isArabic?"انصراف ناقص":"Missing checkout"):a.checkOut||"—"}</span>
                              )}
                            </td>
                            <td className="py-3 px-4">
                              <div className="font-semibold text-ink flex items-center gap-1.5">
                                <MapPin size={12} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
                                <span>{a.siteName || a.workLocation.replace(/_/g, " ")}</span>
                              </div>
                              {a.notes && <div className="text-[10px] text-muted mt-0.5">{a.notes}</div>}
                            </td>
                            <td className="py-3 px-4 font-sans tabular-nums text-ink">
                              {isActiveShift ? "—" : `${a.hoursWorked}h`}{a.latitude!=null&&a.longitude!=null&&<span className="block text-xs" dir="ltr">GPS {a.latitude.toFixed(5)}, {a.longitude.toFixed(5)}</span>}
                            </td>
                            <td className="py-3 px-4 text-end">
                              <span
                                className={`px-2 py-0.5 rounded-md text-[10px] font-sans font-bold border ${
                                  a.status === "SITE_VISIT"
                                    ? "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/30"
                                    : a.status === "PRESENT"
                                    ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/30"
                                    : a.status === "LATE"
                                    ? "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/30"
                                    : "bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-500/30"
                                }`}
                              >
                                {a.status.replace("_", " ")}
                              </span>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        );
      })()}

      {/* TAB 3: LEAVE REQUESTS */}
      {activeTab === "leaves" && (
        <div className="rounded-2xl border border-line bg-surface shadow-sm overflow-hidden">
          <div className="p-4 border-b border-line flex items-center justify-between gap-3">
            <h2 className="text-sm font-sans font-bold uppercase text-ink">
              {isArabic ? "طلبات الإجازات والموافقات" : "Staff Leave Requests & Approvals"}
            </h2>
            <button
              type="button"
              onClick={() => setShowAddLeave(true)}
              className="px-3.5 py-2 rounded-xl bg-[#D4AF37] hover:bg-[#DEC164] text-[#0B1428] text-xs font-sans font-bold cursor-pointer"
            >
              + {isArabic ? "طلب إجازة جديد" : "New Leave Request"}
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-start text-xs">
              <thead className="bg-chip/50 border-b border-line text-[10px] font-sans uppercase tracking-wider text-muted">
                <tr>
                  <th className="py-3 px-4 text-start">{isArabic ? "الموظف" : "Employee"}</th>
                  <th className="py-3 px-4 text-start">{isArabic ? "النوع" : "Type"}</th>
                  <th className="py-3 px-4 text-start">{isArabic ? "الفترة" : "Dates"}</th>
                  <th className="py-3 px-4 text-start">{isArabic ? "السبب" : "Reason"}</th>
                  <th className="py-3 px-4 text-start">{isArabic ? "الحالة" : "Status"}</th>
                  <th className="py-3 px-4 text-end">{isArabic ? "الإجراء" : "Actions"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {data.leaves.map((lv) => (
                  <tr key={lv.id} className="hover:bg-chip/40 transition-colors">
                    <td className="py-3 px-4">
                      <div className="font-bold text-ink">{lv.employeeName}</div>
                      <div className="text-[10px] font-sans text-muted">{lv.employeeCode}</div>
                    </td>
                    <td className="py-3 px-4 font-sans font-bold text-ink">{lv.leaveType}</td>
                    <td className="py-3 px-4 font-sans text-muted" dir="ltr">
                      {lv.startDate} → {lv.endDate} ({lv.daysCount}d)
                    </td>
                    <td className="py-3 px-4 text-ink max-w-xs">{lv.reason}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10px] font-sans font-bold border ${
                          lv.status === "APPROVED"
                            ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/30"
                            : lv.status === "REJECTED"
                            ? "bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-500/30"
                            : "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/30"
                        }`}
                      >
                        {lv.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-end">
                      {lv.status === "PENDING" && (isManager||role==="MANAGER") ? (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={busyId === `leave-${lv.id}`}
                            onClick={() => handleReviewLeave(lv.id, "APPROVED")}
                            className="px-2.5 py-1 rounded-lg bg-[#D4AF37] hover:bg-[#DEC164] text-[#0B1428] text-[10px] font-sans font-bold cursor-pointer"
                          >
                            {isArabic ? "موافقة" : "Approve"}
                          </button>
                          <button
                            type="button"
                            disabled={busyId === `leave-${lv.id}`}
                            onClick={() => handleReviewLeave(lv.id, "REJECTED")}
                            className="px-2.5 py-1 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 border border-rose-500/30 text-[10px] font-sans font-bold cursor-pointer"
                          >
                            {isArabic ? "رفض" : "Reject"}
                          </button>
                        </div>
                      ) : (
                        <span className="text-[10px] font-sans text-muted">{lv.reviewedBy || "HR"}</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: PAYROLL RUNS & DIGITAL PAYSLIPS */}
      {activeTab === "payroll" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Payroll Runs List */}
          <div className="lg:col-span-5 rounded-2xl border border-line bg-surface shadow-sm overflow-hidden">
            <div className="p-4 border-b border-line flex items-center justify-between">
              <h2 className="text-xs font-sans font-bold uppercase tracking-wider text-ink">
                {isArabic ? "مسيرات الرواتب الشهرية" : "Monthly Payroll Runs"}
              </h2>
              {isManager && (<button
                type="button"
                onClick={() => setShowGenPayroll(true)}
                className="text-xs font-sans font-bold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
              >
                + {isArabic ? "مسير جديد" : "New Run"}
              </button>)}
            </div>
            <div className="divide-y divide-line">
              {data.payrollRuns.map((run) => {
                const isSelected = selectedRunId === run.id;
                return (
                  <div
                    key={run.id}
                    onClick={() => setSelectedRunId(run.id)}
                    className={`p-4 cursor-pointer transition-colors space-y-2.5 ${
                      isSelected ? "bg-emerald-500/[0.06]" : "hover:bg-chip/40"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-bold text-sm text-ink">{run.periodLabel}</div>
                        <div className="text-[10px] font-sans text-muted">
                          {run.employeeCount} {isArabic ? "موظف" : "employees"} • {run.periodMonth}
                        </div>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10px] font-sans font-bold border ${
                          run.status === "PAID"
                            ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/30"
                            : "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/30"
                        }`}
                      >
                        {run.status}
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2 text-[11px] font-sans tabular-nums pt-1">
                      <div>
                        <div className="text-[9px] text-muted uppercase">{isArabic ? "العمولات" : "Commissions"}</div>
                        <div className="font-bold text-amber-700 dark:text-amber-400">{fmtEgp(run.totalCommissions)}</div>
                      </div>
                      <div>
                        <div className="text-[9px] text-muted uppercase">{isArabic ? "الخصومات" : "Deductions"}</div>
                        <div className="font-semibold text-rose-600 dark:text-rose-400">-{fmtEgp(run.totalDeductions)}</div>
                      </div>
                      <div>
                        <div className="text-[9px] text-muted uppercase">{isArabic ? "صافي الصرف" : "Net Payout"}</div>
                        <div className="font-extrabold text-ink">{fmtEgp(run.totalNetPayout)}</div>
                      </div>
                    </div>

                    {((run.status==="DRAFT"&&role==="ADMIN")||(run.status==="APPROVED"&&["FINANCE","ADMIN"].includes(role))) && (
                      <button
                        type="button"
                        disabled={busyId === `pay-${run.id}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleMarkRunPaid(run.id);
                        }}
                        className="w-full mt-2 py-2 rounded-xl bg-[#D4AF37] hover:bg-[#DEC164] text-[#0B1428] text-xs font-sans font-bold transition-colors cursor-pointer"
                      >
                        {busyId === `pay-${run.id}`
                          ? "..."
                          : isArabic
                          ? "اعتماد وصرف المسير (وترحيله للمالية)"
                          : "Approve & Disburse (Auto-Post to Finance)"}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: Itemized Payslips */}
          <div className="lg:col-span-7 rounded-2xl border border-line bg-surface shadow-sm overflow-hidden">
            <div className="p-4 border-b border-line flex items-center justify-between">
              <h2 className="text-xs font-sans font-bold uppercase tracking-wider text-ink">
                {isArabic ? "قسائم الرواتب التفصيلية" : "Itemized Employee Payslips"} ({visiblePayslips.length})
              </h2>
              <span className="text-[10px] font-sans text-muted">
                {isArabic ? "اضغط على أي قسيمة للطباعة" : "Click any payslip to view / print"}
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-start text-xs">
                <thead className="bg-chip/50 border-b border-line text-[10px] font-sans uppercase tracking-wider text-muted">
                  <tr>
                    <th className="py-3 px-4 text-start">{isArabic ? "الموظف" : "Employee"}</th>
                    <th className="py-3 px-4 text-start">{isArabic ? "أساسي + بدلات" : "Base + Allow."}</th>
                    <th className="py-3 px-4 text-start">{isArabic ? "عمولة العقارات" : "Sales Comm."}</th>
                    <th className="py-3 px-4 text-start">{isArabic ? "الصافي" : "Net Pay"}</th>
                    <th className="py-3 px-4 text-end">{isArabic ? "القسيمة" : "Payslip"}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {visiblePayslips.map((slip) => (
                    <tr key={slip.id} className="hover:bg-chip/40 transition-colors">
                      <td className="py-3 px-4">
                        <div className="font-bold text-ink">{slip.employeeName}</div>
                        <div className="text-[10px] font-sans text-muted">{slip.jobTitle}</div>
                      </td>
                      <td className="py-3 px-4 font-sans tabular-nums text-ink">
                        {fmtEgp(parseFloat(slip.baseSalary) + parseFloat(slip.allowances))}
                      </td>
                      <td className="py-3 px-4 font-sans tabular-nums font-bold text-amber-700 dark:text-amber-400">
                        {parseFloat(slip.salesCommission) > 0 ? `+${fmtEgp(slip.salesCommission)}` : "—"}
                      </td>
                      <td className="py-3 px-4 font-sans tabular-nums font-extrabold text-emerald-700 dark:text-emerald-400">
                        {fmtEgp(slip.netSalary)}
                      </td>
                      <td className="py-3 px-4 text-end">
                        <button
                          type="button"
                          onClick={() => setSelectedPayslip(slip)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-chip hover:bg-chip-hover text-ink border border-line text-[11px] font-sans font-bold cursor-pointer"
                        >
                          <FileText size={12} />
                          <span>{isArabic ? "عرض" : "View"}</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: ADD EMPLOYEE */}
      {showAddEmp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={() => setShowAddEmp(false)}>
          <form
            onSubmit={handleCreateEmployee}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl bg-surface border border-line p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto"
          >
            <h3 className="text-base font-sans font-extrabold text-ink uppercase">
              {isArabic ? "إضافة موظف / وسيط عقاري جديد" : "Add Real Estate Staff / Broker"}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <label className="space-y-1">
                <span className="text-muted font-sans">{isArabic ? "الاسم الكامل *" : "Full Name *"}</span>
                <input required value={empForm.fullName} onChange={(e) => setEmpForm({ ...empForm, fullName: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-input border border-line text-ink" />
              </label>
              <label className="space-y-1">
                <span className="text-muted font-sans">{isArabic ? "البريد الإلكتروني *" : "Email *"}</span>
                <input required type="email" value={empForm.email} onChange={(e) => setEmpForm({ ...empForm, email: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-input border border-line text-ink" />
              </label>
              <label className="space-y-1">
                <span className="text-muted font-sans">{isArabic ? "الهاتف *" : "Phone *"}</span>
                <input required value={empForm.phone} onChange={(e) => setEmpForm({ ...empForm, phone: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-input border border-line text-ink" />
              </label>
              <label className="space-y-1">
                <span className="text-muted font-sans">{isArabic ? "القسم" : "Department"}</span>
                <SkySelect value={empForm.department} onChange={(e) => setEmpForm({ ...empForm, department: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-input border border-line text-ink">
                  {Object.entries(DEPT_LABELS).map(([k, v]) => (
                    <option key={k} value={k}>{isArabic ? v.ar : v.en}</option>
                  ))}
                </SkySelect>
              </label>
              <label className="space-y-1">
                <span className="text-muted font-sans">{isArabic ? "المسمى الوظيفي" : "Job Title"}</span>
                <input required value={empForm.jobTitle} onChange={(e) => setEmpForm({ ...empForm, jobTitle: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-input border border-line text-ink" />
              </label>
              <label className="space-y-1">
                <span className="text-muted font-sans">{isArabic ? "الراتب الأساسي (ج.م)" : "Base Salary (EGP)"}</span>
                <input type="number" required value={empForm.baseSalary} onChange={(e) => setEmpForm({ ...empForm, baseSalary: Number(e.target.value) })} className="w-full px-3 py-2 rounded-xl bg-input border border-line text-ink" />
              </label>
              <label className="space-y-1">
                <span className="text-muted font-sans">{isArabic ? "بدل سكن + انتقالات" : "Allowances (EGP)"}</span>
                <input type="number" value={empForm.housingAllowance} onChange={(e) => setEmpForm({ ...empForm, housingAllowance: Number(e.target.value) })} className="w-full px-3 py-2 rounded-xl bg-input border border-line text-ink" />
              </label>
              <label className="space-y-1">
                <span className="text-muted font-sans">{isArabic ? "نسبة العمولة (%)" : "Commission Rate (%)"}</span>
                <input type="number" step="0.25" value={empForm.commissionRate} onChange={(e) => setEmpForm({ ...empForm, commissionRate: Number(e.target.value) })} className="w-full px-3 py-2 rounded-xl bg-input border border-line text-ink" />
              </label>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowAddEmp(false)} className="px-4 py-2 rounded-xl bg-chip text-ink text-xs font-sans cursor-pointer">
                {isArabic ? "إلغاء" : "Cancel"}
              </button>
              <button type="submit" disabled={busyId === "add-emp"} className="px-5 py-2 rounded-xl bg-[#D4AF37] hover:bg-[#DEC164] text-[#0B1428] text-xs font-sans font-bold cursor-pointer">
                {busyId === "add-emp" ? "..." : isArabic ? "حفظ الموظف" : "Save Employee"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: LOG ATTENDANCE / SITE VISIT */}
      {showLogAtt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={() => setShowLogAtt(false)}>
          <form
            onSubmit={handleLogAttendance}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-surface border border-line p-6 space-y-4 shadow-2xl"
          >
            <h3 className="text-base font-sans font-extrabold text-ink uppercase">
              {isArabic ? "تسجيل حضور أو معاينة مشروع" : "Log Attendance / Project Site Visit"}
            </h3>
            <div className="space-y-3 text-xs">
              <label className="block space-y-1">
                <span className="text-muted font-sans">{isArabic ? "الموظف" : "Employee"}</span>
                <SkySelect value={attForm.employeeId} onChange={(e) => setAttForm({ ...attForm, employeeId: Number(e.target.value) })} className="w-full px-3 py-2 rounded-xl bg-input border border-line text-ink">
                  {data.employees.map((emp) => (
                    <option key={emp.id} value={emp.id}>{emp.fullName} ({emp.employeeCode})</option>
                  ))}
                </SkySelect>
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="space-y-1">
                  <span className="text-muted font-sans">{isArabic ? "التاريخ" : "Date"}</span>
                  <input type="date" value={attForm.date} onChange={(e) => setAttForm({ ...attForm, date: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-input border border-line text-ink" />
                </label>
                <label className="space-y-1">
                  <span className="text-muted font-sans">{isArabic ? "الحالة" : "Status"}</span>
                  <SkySelect value={attForm.status} onChange={(e) => setAttForm({ ...attForm, status: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-input border border-line text-ink">
                    <option value="SITE_VISIT">SITE VISIT</option>
                    <option value="PRESENT">PRESENT (HQ)</option>
                    <option value="LATE">LATE</option>
                    <option value="ABSENT">ABSENT</option>
                  </SkySelect>
                </label>
              </div>
              <label className="block space-y-1">
                <span className="text-muted font-sans">{isArabic ? "اسم الموقع / الكمبوند" : "Project Site / Location"}</span>
                <input value={attForm.siteName} onChange={(e) => setAttForm({ ...attForm, siteName: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-input border border-line text-ink" />
              </label>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowLogAtt(false)} className="px-4 py-2 rounded-xl bg-chip text-ink text-xs font-sans cursor-pointer">{isArabic ? "إلغاء" : "Cancel"}</button>
              <button type="submit" disabled={busyId === "log-att"} className="px-5 py-2 rounded-xl bg-[#D4AF37] hover:bg-[#DEC164] text-[#0B1428] text-xs font-sans font-bold cursor-pointer">
                {busyId === "log-att" ? "..." : isArabic ? "تسجيل" : "Log Entry"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: NEW LEAVE REQUEST */}
      {showAddLeave && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={() => setShowAddLeave(false)}>
          <form
            onSubmit={handleCreateLeave}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-surface border border-line p-6 space-y-4 shadow-2xl"
          >
            <h3 className="text-base font-sans font-extrabold text-ink uppercase">
              {isArabic ? "تقديم طلب إجازة" : "Submit Leave Request"}
            </h3>
            <div className="space-y-3 text-xs">
              <label className="block space-y-1">
                <span className="text-muted font-sans">{isArabic ? "الموظف" : "Employee"}</span>
                <SkySelect value={leaveForm.employeeId} onChange={(e) => setLeaveForm({ ...leaveForm, employeeId: Number(e.target.value) })} className="w-full px-3 py-2 rounded-xl bg-input border border-line text-ink">
                  {data.employees.map((emp) => (
                    <option key={emp.id} value={emp.id}>{emp.fullName}</option>
                  ))}
                </SkySelect>
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="space-y-1">
                  <span className="text-muted font-sans">{isArabic ? "من" : "Start"}</span>
                  <input type="date" value={leaveForm.startDate} onChange={(e) => setLeaveForm({ ...leaveForm, startDate: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-input border border-line text-ink" />
                </label>
                <label className="space-y-1">
                  <span className="text-muted font-sans">{isArabic ? "إلى" : "End"}</span>
                  <input type="date" value={leaveForm.endDate} onChange={(e) => setLeaveForm({ ...leaveForm, endDate: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-input border border-line text-ink" />
                </label>
              </div>
              <label className="block space-y-1">
                <span className="text-muted font-sans">{isArabic ? "السبب *" : "Reason *"}</span>
                <input required value={leaveForm.reason} onChange={(e) => setLeaveForm({ ...leaveForm, reason: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-input border border-line text-ink" />
              </label>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowAddLeave(false)} className="px-4 py-2 rounded-xl bg-chip text-ink text-xs font-sans cursor-pointer">{isArabic ? "إلغاء" : "Cancel"}</button>
              <button type="submit" disabled={busyId === "add-leave"} className="px-5 py-2 rounded-xl bg-[#D4AF37] hover:bg-[#DEC164] text-[#0B1428] text-xs font-sans font-bold cursor-pointer">
                {busyId === "add-leave" ? "..." : isArabic ? "إرسال" : "Submit"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: GENERATE MONTHLY PAYROLL */}
      {showGenPayroll && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={() => setShowGenPayroll(false)}>
          <form
            onSubmit={handleGeneratePayroll}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-surface border border-line p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
              <Sparkles size={18} />
              <h3 className="text-base font-sans font-extrabold text-ink uppercase">
                {isArabic ? "توليد مسير الرواتب الشهري" : "Generate Monthly Payroll Run"}
              </h3>
            </div>
            <div className="space-y-3 text-xs">
              <label className="block space-y-1">
                <span className="text-muted font-sans">{isArabic ? "الشهر (YYYY-MM)" : "Period Month (YYYY-MM)"}</span>
                <input required value={payrollForm.periodMonth} onChange={(e) => setPayrollForm({ ...payrollForm, periodMonth: e.target.value, periodLabel:e.target.value })} className="w-full px-3 py-2 rounded-xl bg-input border border-line text-ink" />
              </label>
              <label className="block space-y-1">
                <span className="text-muted font-sans">{isArabic ? "اسم الفترة" : "Period Label"}</span>
                <input required value={payrollForm.periodLabel} onChange={(e) => setPayrollForm({ ...payrollForm, periodLabel: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-input border border-line text-ink" />
              </label>
              <label className="flex items-center gap-2.5 p-3 rounded-xl bg-amber-500/10 border border-amber-500/25 cursor-pointer">
                <input
                  type="checkbox"
                  checked={payrollForm.includeApprovedCommissions}
                  onChange={(e) => setPayrollForm({ ...payrollForm, includeApprovedCommissions: e.target.checked })}
                />
                <span className="text-xs font-semibold text-ink">
                  {isArabic
                    ? `دمج عمولات المبيعات المعتمدة تلقائياً (${fmtEgp(data.summary.approvedPendingCommissions)})`
                    : `Auto-include approved broker commissions (${fmtEgp(data.summary.approvedPendingCommissions)})`}
                </span>
              </label>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowGenPayroll(false)} className="px-4 py-2 rounded-xl bg-chip text-ink text-xs font-sans cursor-pointer">{isArabic ? "إلغاء" : "Cancel"}</button>
              <button type="submit" disabled={busyId === "gen-payroll"} className="px-5 py-2 rounded-xl bg-[#D4AF37] hover:bg-[#DEC164] text-[#0B1428] text-xs font-sans font-bold cursor-pointer">
                {busyId === "gen-payroll" ? "..." : isArabic ? "توليد القسائم" : "Generate Payslips"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
