"use client";

import ReportExport from "@/components/admin/ReportExport";
import SkySelect from "@/components/admin/SkySelect";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Landmark,
  TrendingUp,
  TrendingDown,
  FileSpreadsheet,
  Plus,
  CheckCircle2,
  XCircle,
  Receipt,
  Percent,
  Building2,
  Clock,
  AlertTriangle,
  Wallet,
  CreditCard,
} from "lucide-react";
import * as XLSX from "xlsx";
import { useLanguage } from "@/components/LanguageContext";
import type { FinanceDashboardData } from "@/db/queries/finance";
import FinanceCharts from "@/components/admin/finance/FinanceCharts";
import {
  createPropertyContractAction,
  recordInstallmentPaymentAction,
  updatePdcStatusAction,
  approveCommissionAction,
  createLedgerTransactionAction,
} from "@/app/admin/finance-installments/finance-actions";

const fmtEgp = (val: string | number) =>
  `${Number(val || 0).toLocaleString("en-US", { maximumFractionDigits: 0 })} EGP`;

export default function FinanceDashboardClient({ data }: { data: FinanceDashboardData }) {
  const { language } = useLanguage();
  const isArabic = language === "ar";
  const router = useRouter();

  const [lateOnly,setLateOnly]=useState(false);
  const [broker,setBroker]=useState("");
  const commissions=data.commissions.filter(c=>!broker||String(c.employeeId)===broker);
  const total=commissions.reduce((n,c)=>n+Number(c.commissionAmount),0);
  const paid=commissions.reduce((n,c)=>n+(c.status==="PAID_IN_PAYROLL"?Number(c.commissionAmount):0),0);
  const totals="Total / الإجمالي "+fmtEgp(total)+" · Paid / المدفوع "+fmtEgp(paid)+" · Unpaid / غير المدفوع "+fmtEgp(total-paid);
  const [activeTab, setActiveTab] = useState<"overview" | "contracts" | "commissions" | "ledger">("overview");
  const [ledgerFilter, setLedgerFilter] = useState<"ALL" | "INCOME" | "EXPENSE">("ALL");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const [showNewContract, setShowNewContract] = useState(false);
  const [showNewTxn, setShowNewTxn] = useState(false);

  const [contractForm, setContractForm] = useState({
    clientName: "",
    clientPhone: "",
    projectName: "",
    unitCode: "",
    propertyType: "",
    unitPrice: 0,
    downPayment: 0,
    installmentYears: 7,
    paymentPlan: "QUARTERLY",
    brokerId: 0,
    commissionRate: 0,
    signedAt: new Intl.DateTimeFormat("en-CA",{timeZone:"Africa/Cairo"}).format(new Date()),
  });

  const [txnForm, setTxnForm] = useState({
    type: "EXPENSE" as "INCOME" | "EXPENSE",
    category: "MARKETING_ADS",
    projectTag: "",
    unitTag: "",
    description: "",
    amount: 0,
    paymentMethod: "BANK_TRANSFER",
    transactionDate: new Intl.DateTimeFormat("en-CA",{timeZone:"Africa/Cairo"}).format(new Date()),
  });

  const notify = (type: "ok" | "err", text: string) => {
    setFeedback({ type, text });
    setTimeout(() => setFeedback(null), 4500);
  };

  const filteredTransactions = data.transactions.filter((t) =>
    ledgerFilter === "ALL" ? true : t.type === ledgerFilter
  );

  const handleExportExcel = () => {
    const rows = filteredTransactions.map((t) => ({
      Reference: t.referenceNo,
      Date: t.transactionDate,
      Type: t.type,
      Category: t.category,
      Project: t.projectTag || "",
      Unit: t.unitTag || "",
      Description: t.description,
      Amount_EGP: parseFloat(t.amount),
      Method: t.paymentMethod,
      Status: t.status,
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "RealEstate_Ledger");
    XLSX.writeFile(wb, `SkyLux_Finance_Ledger_${new Intl.DateTimeFormat("en-CA",{timeZone:"Africa/Cairo"}).format(new Date())}.xlsx`);
  };

  const handleCreateContract = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusyId("new-contract");
    const res = await createPropertyContractAction({
      ...contractForm,
      brokerId: contractForm.brokerId || null,
    });
    setBusyId(null);
    if (res.success) {
      setShowNewContract(false);
      notify(
        "ok",
        isArabic
          ? "تم إنشاء العقد وتوليد الأقساط وعمولة الوسيط تلقائياً!"
          : "Contract created — installments, down payment ledger & broker commission auto-generated!"
      );
      router.refresh();
    } else {
      notify("err", res.error || "Error");
    }
  };

  const handlePayInstallment = async (id: number) => {
    setBusyId(`inst-${id}`);
    const res = await recordInstallmentPaymentAction(id);
    setBusyId(null);
    if (res.success) {
      notify(
        "ok",
        isArabic
          ? "تم تحصيل القسط وترحيل الإيراد لدفتر الأستاذ العام!"
          : "Installment collected & income auto-posted to General Ledger!"
      );
      router.refresh();
    } else {
      notify("err", res.error || "Error");
    }
  };

  const handleApproveCommission = async (id: number) => {
    setBusyId(`com-${id}`);
    const res = await approveCommissionAction(id);
    setBusyId(null);
    if (res.success) {
      notify(
        "ok",
        isArabic
          ? "تم اعتماد العمولة — ستظهر تلقائياً في مسير الرواتب القادم!"
          : "Commission approved — synced automatically to next HR Payroll run!"
      );
      router.refresh();
    } else {
      notify("err", res.error || "Error");
    }
  };

  const handleCreateTxn = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusyId("new-txn");
    const res = await createLedgerTransactionAction(txnForm);
    setBusyId(null);
    if (res.success) {
      setShowNewTxn(false);
      setTxnForm({ ...txnForm, description: "" });
      notify("ok", isArabic ? "تم تسجيل الحركة المالية في الدفتر العام" : "Ledger transaction recorded");
      router.refresh();
    } else {
      notify("err", res.error || "Error");
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {activeTab==="ledger"&&<ReportExport title="Ledger / دفتر الأستاذ" headers={["Date / التاريخ","Reference / المرجع","Type / النوع","EGP","Status / الحالة"]} rows={filteredTransactions.map(t=>[t.transactionDate,t.referenceNo,t.type,Number(t.amount),t.status])}/>}
      {activeTab==="commissions"&&<><select aria-label="Employee / الموظف" value={broker} onChange={e=>setBroker(e.target.value)} className="bg-input text-ink rounded-xl p-2">
      <option value="">All employees / جميع الموظفين</option>
      {Array.from(new Map(data.commissions.map(c=>[c.employeeId,c])).values()).map(c=><option key={c.employeeId} value={c.employeeId}>{c.employeeName} · {c.employeeCode}</option>)}
      </select><p>{totals}</p><ReportExport period={totals} title="Commissions / العمولات" headers={["Employee / الموظف","Contract / العقد","Unit / الوحدة","EGP","Status / الحالة"]} rows={commissions.map(t=>[t.employeeName,t.contractNo,t.unitCode,Number(t.commissionAmount),t.status])}/></>}
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/25 text-amber-700 dark:text-amber-400 text-[10px] font-sans font-bold uppercase tracking-wider mb-1.5">
            <Landmark size={11} />
            <span>{isArabic ? "النظام المالي والمحاسبي العقاري" : "REAL ESTATE FINANCE & ACCOUNTING ERP"}</span>
          </div>
          <h1 className="font-serif-lux text-3xl sm:text-4xl font-bold text-ink">
            {isArabic ? "المالية، الأقساط، الشيكات والعمولات" : "Finance, Installments, PDCs & Ledger"}
          </h1>
          <p className="text-xs text-muted font-sans mt-1">
            {isArabic
              ? "متابعة عقود البيع، جداول الأقساط والشيكات الآجلة، عمولات الوسطاء، ودفتر الأستاذ العام والتدفقات النقدية"
              : "Track property contracts, installment & PDC schedules, broker commissions, P&L cash flow, and unit-tagged ledger"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleExportExcel}
            className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-chip hover:bg-chip-hover text-ink border border-line text-xs font-sans font-bold transition-all cursor-pointer"
          >
            <FileSpreadsheet size={14} className="text-emerald-600 dark:text-emerald-400" />
            <span>{isArabic ? "تصدير Excel" : "Export Ledger"}</span>
          </button>
          <button
            type="button"
            onClick={() => setShowNewTxn(true)}
            className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-chip hover:bg-chip-hover text-ink border border-line text-xs font-sans font-bold transition-all cursor-pointer"
          >
            <Receipt size={14} className="text-rose-500" />
            <span>{isArabic ? "تسجيل مصروف / قيد" : "Log Expense / Entry"}</span>
          </button>
          <button
            type="button"
            onClick={() => setShowNewContract(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#D4AF37] hover:bg-[#DEC164] text-[#0B1428] text-xs font-sans font-bold transition-all shadow-lg shadow-[#D4AF37]/20 cursor-pointer"
          >
            <Plus size={14} />
            <span>{isArabic ? "عقد بيع جديد" : "New Property Contract"}</span>
          </button>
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

      {/* 6 Financial KPI Tiles */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
        <div className="p-4 rounded-2xl bg-surface border border-line shadow-sm">
          <div className="flex items-center justify-between text-muted">
            <span className="text-[10px] font-sans font-bold uppercase">{isArabic ? "حجم المبيعات" : "Gross Sales"}</span>
            <Building2 size={15} className="text-blue-600 dark:text-blue-400" />
          </div>
          <div className="text-lg sm:text-xl font-sans font-extrabold text-ink mt-2 tabular-nums">
            {fmtEgp(data.summary.grossSalesVolume)}
          </div>
          <div className="text-[10px] text-muted mt-0.5">
            {data.contracts.length} {isArabic ? "عقود نشطة" : "active contracts"}
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-surface border border-emerald-500/25 shadow-sm">
          <div className="flex items-center justify-between text-muted">
            <span className="text-[10px] font-sans font-bold uppercase">{isArabic ? "إيرادات الشركة" : "Company revenue"}</span>
            <TrendingUp size={15} className="text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="text-lg sm:text-xl font-sans font-extrabold text-emerald-700 dark:text-emerald-400 mt-2 tabular-nums">
            {fmtEgp(data.summary.totalCollectedRevenue)}
          </div>
          <div className="text-[10px] text-muted mt-0.5">{isArabic ? "محصلات المطور" : "Developer payments" } · {fmtEgp(data.installments.reduce((sum,row)=>sum+Number(row.paidAmount),0))}</div>
        </div>

        <div className="p-4 rounded-2xl bg-surface border border-line shadow-sm">
          <div className="flex items-center justify-between text-muted">
            <span className="text-[10px] font-sans font-bold uppercase">{isArabic ? "شيكات تحت التحصيل" : "PDCs In Hand"}</span>
            <CreditCard size={15} className="text-cyan-600 dark:text-cyan-400" />
          </div>
          <div className="text-lg sm:text-xl font-sans font-extrabold text-ink mt-2 tabular-nums">
            {fmtEgp(data.summary.pdcInHandTotal)}
          </div>
          <div className="text-[10px] text-muted mt-0.5">{isArabic ? "شيكات آجلة" : "Post-dated cheques"}</div>
        </div>

        <div className="p-4 rounded-2xl bg-surface border border-rose-500/25 shadow-sm">
          <div className="flex items-center justify-between text-muted">
            <span className="text-[10px] font-sans font-bold uppercase">{isArabic ? "المصروفات" : "Total Expenses"}</span>
            <TrendingDown size={15} className="text-rose-600 dark:text-rose-400" />
          </div>
          <div className="text-lg sm:text-xl font-sans font-extrabold text-rose-700 dark:text-rose-400 mt-2 tabular-nums">
            {fmtEgp(data.summary.totalExpenses)}
          </div>
          <div className="text-[10px] text-muted mt-0.5">{isArabic ? "رواتب، تسويق وتشغيل" : "Payroll & OpEx"}</div>
        </div>

        <div className="p-4 rounded-2xl bg-surface border border-amber-500/25 shadow-sm">
          <div className="flex items-center justify-between text-muted">
            <span className="text-[10px] font-sans font-bold uppercase">{isArabic ? "عمولات الوسطاء" : "Accrued Comm."}</span>
            <Percent size={15} className="text-amber-600 dark:text-amber-400" />
          </div>
          <div className="text-lg sm:text-xl font-sans font-extrabold text-amber-700 dark:text-amber-400 mt-2 tabular-nums">
            {fmtEgp(data.summary.accruedCommissions)}
          </div>
          <div className="text-[10px] text-muted mt-0.5">{isArabic ? "مستحقة للصرف" : "Payable to agents"}</div>
        </div>

        <div className="p-4 rounded-2xl bg-surface border border-emerald-500/25 shadow-sm">
          <div className="flex items-center justify-between text-muted">
            <span className="text-[10px] font-sans font-bold uppercase">{isArabic ? "صافي التدفق" : "Net Cash Flow"}</span>
            <Wallet size={15} className="text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="text-lg sm:text-xl font-sans font-extrabold text-ink mt-2 tabular-nums">
            {fmtEgp(data.summary.netCashFlow)}
          </div>
          <div className="text-[10px] text-muted mt-0.5">
            {data.summary.overdueReceivables > 0 ? (
              <span className="text-rose-600 dark:text-rose-400 font-bold">
                {fmtEgp(data.summary.overdueReceivables)} {isArabic ? "متأخرات" : "overdue"}
              </span>
            ) : (
              isArabic ? "وضع مالي مستقر" : "Healthy liquidity"
            )}
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2 p-1.5 rounded-2xl bg-surface border border-line shadow-sm w-fit">
        {[
          { id: "overview", icon: Landmark, en: "P&L & Cash Flow", ar: "التدفقات والأرباح" },
          { id: "contracts", icon: CreditCard, en: "Installments & PDCs", ar: "الأقساط والشيكات" },
          { id: "commissions", icon: Percent, en: "Broker Commissions", ar: "عمولات الوسطاء" },
          { id: "ledger", icon: Receipt, en: "General Ledger", ar: "دفتر الأستاذ العام" },
        ].map((tab) => {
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

      {/* TAB 1: OVERVIEW CHARTS + RECENT CONTRACTS */}
      {activeTab === "overview" && (
        <div className="space-y-6">
          <FinanceCharts
            monthlyCashFlow={data.monthlyCashFlow}
            expenseBreakdown={data.expenseBreakdown}
            isArabic={isArabic}
          />

          <div className="rounded-2xl border border-line bg-surface shadow-sm overflow-hidden">
            <div className="p-4 border-b border-line flex items-center justify-between">
              <h3 className="text-xs font-sans font-bold uppercase tracking-wider text-ink">
                {isArabic ? "أحدث عقود بيع الوحدات العقارية" : "Active Property Sales Contracts"}
              </h3>
              <button
                type="button"
                onClick={() => setActiveTab("contracts")}
                className="text-xs font-sans font-bold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
              >
                {isArabic ? "عرض جدول الأقساط ←" : "Manage Installments →"}
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-start text-xs">
                <thead className="bg-chip/50 border-b border-line text-[10px] font-sans uppercase tracking-wider text-muted">
                  <tr>
                    <th className="py-3 px-4 text-start">{isArabic ? "رقم العقد" : "Contract"}</th>
                    <th className="py-3 px-4 text-start">{isArabic ? "العميل" : "Buyer"}</th>
                    <th className="py-3 px-4 text-start">{isArabic ? "المشروع والوحدة" : "Project & Unit"}</th>
                    <th className="py-3 px-4 text-start">{isArabic ? "سعر الوحدة" : "Unit Price"}</th>
                    <th className="py-3 px-4 text-start">{isArabic ? "المقدم / الخطة" : "Down Payment / Plan"}</th>
                    <th className="py-3 px-4 text-end">{isArabic ? "الوسيط" : "Broker"}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {data.contracts.map((c) => (
                    <tr key={c.id} className="hover:bg-chip/40 transition-colors">
                      <td className="py-3.5 px-4 font-sans font-bold text-emerald-700 dark:text-emerald-400" dir="ltr">
                        {c.contractNo}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-ink">{c.clientName}</div>
                        <div className="text-[10px] font-sans text-muted" dir="ltr">{c.clientPhone}</div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-ink">{c.projectName}</div>
                        <div className="text-[10px] font-sans text-muted">
                          {c.unitCode} • {c.propertyType}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-sans font-extrabold text-ink tabular-nums">
                        {fmtEgp(c.unitPrice)}
                      </td>
                      <td className="py-3.5 px-4 font-sans tabular-nums">
                        <div className="text-emerald-700 dark:text-emerald-400 font-bold">{fmtEgp(c.downPayment)}</div>
                        <div className="text-[10px] text-muted">{c.installmentYears}y • {c.paymentPlan}</div>
                      </td>
                      <td className="py-3.5 px-4 text-end">
                        <div className="font-semibold text-ink">{c.brokerName}</div>
                        <div className="text-[10px] font-sans text-amber-700 dark:text-amber-400">
                          {c.commissionRate}% ({fmtEgp(c.commissionAmount)})
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: INSTALLMENTS & PDC CHEQUE TRACKER */}
      {activeTab === "contracts" && (
        <div className="rounded-2xl border border-line bg-surface shadow-sm overflow-hidden">
          <div className="p-4 border-b border-line flex items-center justify-between">
            <div>
              <h2 className="text-sm font-sans font-bold uppercase text-ink">
                {isArabic ? "جدول الأقساط ومتابعة الشيكات الآجلة (PDC)" : "Installment Schedule & Post-Dated Cheque (PDC) Tracker"}
              </h2>
              <p className="text-[11px] text-muted">
                {isArabic
                  ? "تحصيل أي قسط يرحل المبلغ تلقائياً كإيراد في دفتر الأستاذ العام"
                  : "Recording any payment automatically clears the PDC and posts an INCOME transaction to the General Ledger"}
              </p>
            </div>
          </div>

          <label className="flex gap-2 text-sm"><input type="checkbox" checked={lateOnly} onChange={e=>setLateOnly(e.target.checked)}/>{isArabic?"المتأخرات والشيكات المرتجعة فقط":"Only overdue installments and bounced cheques"}</label>
          <div className="overflow-x-auto">
            <table className="w-full text-start text-xs">
              <thead className="bg-chip/50 border-b border-line text-[10px] font-sans uppercase tracking-wider text-muted">
                <tr>
                  <th className="py-3 px-4 text-start">{isArabic ? "الاستحقاق" : "Due Date"}</th>
                  <th className="py-3 px-4 text-start">{isArabic ? "العميل والوحدة" : "Buyer & Unit"}</th>
                  <th className="py-3 px-4 text-start">{isArabic ? "القسط" : "Installment"}</th>
                  <th className="py-3 px-4 text-start">{isArabic ? "المبلغ" : "Amount"}</th>
                  <th className="py-3 px-4 text-start">{isArabic ? "الشيك (PDC)" : "PDC Cheque Status"}</th>
                  <th className="py-3 px-4 text-end">{isArabic ? "التحصيل" : "Action"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {data.installments.filter(i=>!lateOnly||i.status==="OVERDUE"||(i.status!=="PAID"&&i.pdcStatus==="BOUNCED")).map((inst) => (
                  <tr key={inst.id} className="hover:bg-chip/40 transition-colors">
                    <td className="py-3 px-4 font-sans text-ink" dir="ltr">{inst.dueDate}</td>
                    <td className="py-3 px-4">
                      <div className="font-bold text-ink">{inst.clientName}</div>
                      <div className="text-[10px] font-sans text-muted">
                        {inst.projectName} • {inst.unitCode}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-ink">{inst.title}</div>
                      <div className="text-[10px] font-sans text-muted">{inst.chequeNumber || inst.paymentMethod}</div>
                    </td>
                    <td className="py-3 px-4 font-sans font-extrabold text-ink tabular-nums">
                      {fmtEgp(inst.amount)}
                    </td>
                    <td className="py-3 px-4">
                      {inst.paymentMethod === "PDC_CHEQUE" ? (
                        <SkySelect
                          value={inst.pdcStatus}
                          onChange={async (e) => {
                            await updatePdcStatusAction(
                              inst.id,
                              e.target.value as "IN_HAND" | "DEPOSITED" | "CLEARED" | "BOUNCED"
                            );
                            router.refresh();
                          }}
                          className={`px-2 py-1 rounded-lg text-[10px] font-sans font-bold border bg-input ${
                            inst.pdcStatus === "CLEARED"
                              ? "text-emerald-700 dark:text-emerald-400 border-emerald-500/30"
                              : inst.pdcStatus === "BOUNCED"
                              ? "text-rose-700 dark:text-rose-400 border-rose-500/30"
                              : "text-amber-700 dark:text-amber-400 border-amber-500/30"
                          }`}
                        >
                          <option value="IN_HAND">IN HAND</option>
                          <option value="DEPOSITED">DEPOSITED</option>
                          <option value="CLEARED">CLEARED</option>
                          <option value="BOUNCED">BOUNCED</option>
                        </SkySelect>
                      ) : (
                        <span className="text-[10px] font-sans text-muted">{inst.paymentMethod}</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-end">
                      {inst.status === "PAID" ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30 text-[10px] font-sans font-bold">
                          <CheckCircle2 size={11} />
                          {isArabic ? "مدفوع" : "PAID"}
                        </span>
                      ) : (
                        <button
                          type="button"
                          disabled={busyId === `inst-${inst.id}`}
                          onClick={() => handlePayInstallment(inst.id)}
                          className="px-3 py-1.5 rounded-lg bg-[#D4AF37] hover:bg-[#DEC164] text-[#0B1428] text-[11px] font-sans font-bold cursor-pointer transition-colors"
                        >
                          {busyId === `inst-${inst.id}`
                            ? "..."
                            : isArabic
                            ? "تحصيل القسط"
                            : "Record Payment"}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: BROKER COMMISSIONS */}
      {activeTab === "commissions" && (
        <div className="rounded-2xl border border-line bg-surface shadow-sm overflow-hidden">
          <div className="p-4 border-b border-line">
            <h2 className="text-sm font-sans font-bold uppercase text-ink">
              {isArabic ? "عمولات الوسطاء والربط المباشر بمسير الرواتب" : "Broker Commission Accruals & Payroll Sync"}
            </h2>
            <p className="text-[11px] text-muted mt-0.5">
              {isArabic
                ? "اضغط (اعتماد للصرف) لتندرج العمولة تلقائياً في مسير الرواتب القادم بقسم الموارد البشرية"
                : "Click 'Approve for Payroll' so the commission automatically flows into the next HR & Payroll run"}
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-start text-xs">
              <thead className="bg-chip/50 border-b border-line text-[10px] font-sans uppercase tracking-wider text-muted">
                <tr>
                  <th className="py-3 px-4 text-start">{isArabic ? "الوسيط" : "Broker"}</th>
                  <th className="py-3 px-4 text-start">{isArabic ? "العقد والمشروع" : "Contract & Project"}</th>
                  <th className="py-3 px-4 text-start">{isArabic ? "قيمة الصفقة" : "Deal Value"}</th>
                  <th className="py-3 px-4 text-start">{isArabic ? "النسبة والعمولة" : "Rate & Commission"}</th>
                  <th className="py-3 px-4 text-start">{isArabic ? "الحالة" : "Status"}</th>
                  <th className="py-3 px-4 text-end">{isArabic ? "الإجراء" : "Action"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {commissions.map((com) => (
                  <tr key={com.id} className="hover:bg-chip/40 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-ink">{com.employeeName}</div>
                      <div className="text-[10px] font-sans text-muted">{com.employeeCode}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-ink">{com.projectName} ({com.unitCode})</div>
                      <div className="text-[10px] font-sans text-muted">{com.contractNo}</div>
                    </td>
                    <td className="py-3.5 px-4 font-sans tabular-nums text-ink">{fmtEgp(com.dealValue)}</td>
                    <td className="py-3.5 px-4 font-sans tabular-nums">
                      <div className="font-extrabold text-amber-700 dark:text-amber-400">
                        {fmtEgp(com.commissionAmount)}
                      </div>
                      <div className="text-[10px] text-muted">{com.ratePercent}% • {com.milestoneStage}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10px] font-sans font-bold border ${
                          com.status === "PAID_IN_PAYROLL"
                            ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/30"
                            : com.status === "APPROVED"
                            ? "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/30"
                            : "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/30"
                        }`}
                      >
                        {com.status.replace(/_/g, " ")}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-end">
                      {com.status === "ACCRUED" ? (
                        <button
                          type="button"
                          disabled={busyId === `com-${com.id}`}
                          onClick={() => handleApproveCommission(com.id)}
                          className="px-3 py-1.5 rounded-lg bg-[#D4AF37] hover:bg-[#DEC164] text-[#0B1428] text-[11px] font-sans font-bold cursor-pointer"
                        >
                          {busyId === `com-${com.id}`
                            ? "..."
                            : isArabic
                            ? "اعتماد للصرف بالراتب"
                            : "Approve for Payroll"}
                        </button>
                      ) : (
                        <span className="text-[10px] font-sans text-muted">
                          {com.status === "APPROVED"
                            ? isArabic
                              ? "جاهز بمسير الرواتب"
                              : "Queued in Payroll"
                            : isArabic
                            ? "تم الصرف"
                            : "Disbursed"}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: GENERAL LEDGER */}
      {activeTab === "ledger" && (
        <div className="rounded-2xl border border-line bg-surface shadow-sm overflow-hidden">
          <div className="p-4 border-b border-line flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              {(["ALL", "INCOME", "EXPENSE"] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setLedgerFilter(f)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-sans font-bold cursor-pointer transition-colors ${
                    ledgerFilter === f
                      ? "bg-[#D4AF37] hover:bg-[#DEC164] text-[#0B1428]"
                      : "bg-chip text-muted hover:text-ink"
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
            <span className="text-xs font-sans text-muted">
              {filteredTransactions.length} {isArabic ? "حركة مالية" : "entries"}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-start text-xs">
              <thead className="bg-chip/50 border-b border-line text-[10px] font-sans uppercase tracking-wider text-muted">
                <tr>
                  <th className="py-3 px-4 text-start">{isArabic ? "التاريخ والمرجع" : "Date & Ref"}</th>
                  <th className="py-3 px-4 text-start">{isArabic ? "البند" : "Category"}</th>
                  <th className="py-3 px-4 text-start">{isArabic ? "المشروع / البيان" : "Project & Description"}</th>
                  <th className="py-3 px-4 text-end">{isArabic ? "المبلغ" : "Amount"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filteredTransactions.map((t) => (
                  <tr key={t.id} className="hover:bg-chip/40 transition-colors">
                    <td className="py-3 px-4 font-sans" dir="ltr">
                      <div className="text-ink font-semibold">{t.transactionDate}</div>
                      <div className="text-[10px] text-muted">{t.referenceNo}</div>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10px] font-sans font-bold border ${
                          t.type === "INCOME"
                            ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/30"
                            : "bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-500/30"
                        }`}
                      >
                        {t.category.replace(/_/g, " ")}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-ink">{t.description}</div>
                      <div className="text-[10px] font-sans text-muted">
                        {t.projectTag || "HQ"} {t.unitTag ? `• ${t.unitTag}` : ""} • {t.paymentMethod}
                      </div>
                    </td>
                    <td
                      className={`py-3 px-4 text-end font-sans font-extrabold tabular-nums ${
                        t.type === "INCOME"
                          ? "text-emerald-700 dark:text-emerald-400"
                          : "text-rose-700 dark:text-rose-400"
                      }`}
                      dir="ltr"
                    >
                      {t.type === "INCOME" ? "+" : "-"}
                      {fmtEgp(t.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODAL: NEW PROPERTY CONTRACT */}
      {showNewContract && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={() => setShowNewContract(false)}>
          <form
            onSubmit={handleCreateContract}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl bg-surface border border-line p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto"
          >
            <h3 className="text-base font-sans font-extrabold text-ink uppercase">
              {isArabic ? "إنشاء عقد بيع وحدة وتوليد الأقساط" : "New Property Contract & Auto-Schedule"}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <label className="space-y-1">
                <span className="text-muted font-sans">{isArabic ? "اسم المشتري *" : "Buyer Name *"}</span>
                <input required value={contractForm.clientName} onChange={(e) => setContractForm({ ...contractForm, clientName: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-input border border-line text-ink" />
              </label>
              <label className="space-y-1">
                <span className="text-muted font-sans">{isArabic ? "الهاتف *" : "Buyer Phone *"}</span>
                <input required value={contractForm.clientPhone} onChange={(e) => setContractForm({ ...contractForm, clientPhone: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-input border border-line text-ink" />
              </label>
              <label className="space-y-1">
                <span className="text-muted font-sans">{isArabic ? "المشروع / الكمبوند *" : "Project / Compound *"}</span>
                <input required value={contractForm.projectName} onChange={(e) => setContractForm({ ...contractForm, projectName: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-input border border-line text-ink" />
              </label>
              <label className="space-y-1">
                <span className="text-muted font-sans">{isArabic ? "كود الوحدة *" : "Unit Code *"}</span>
                <select className="field-input" required value={contractForm.unitCode} onChange={e=>{
                  const unit=data.availableUnits.find(u=>u.code===e.target.value);
                  setContractForm(prev=>({...prev,unitCode:unit?.code||"",unitPrice:Number(unit?.price||0),projectName:unit?.project||"",propertyType:unit?.type||"",commissionRate:Number(unit?.rate||0),downPayment:0}));
                }}><option value="">—</option>{data.availableUnits.map(u=><option key={u.code} value={u.code}>{u.code} · {u.project}</option>)}</select>
              </label>
              <label className="space-y-1">
                <span className="text-muted font-sans">{isArabic ? "سعر الوحدة (ج.م)" : "Unit Price (EGP)"}</span>
                <input type="number" required readOnly value={contractForm.unitPrice||""} onChange={(e) => setContractForm({ ...contractForm, unitPrice: Number(e.target.value) })} className="w-full px-3 py-2 rounded-xl bg-input border border-line text-ink" />
              </label>
              <label className="space-y-1">
                <span className="text-muted font-sans">{isArabic ? "المقدم (ج.م)" : "Down Payment (EGP)"}</span>
                <input type="number" required value={contractForm.downPayment} onChange={(e) => setContractForm({ ...contractForm, downPayment: Number(e.target.value) })} className="w-full px-3 py-2 rounded-xl bg-input border border-line text-ink" />
              </label>
              <label className="space-y-1">
                <span className="text-muted font-sans">{isArabic ? "الوسيط المسؤول" : "Sales Broker"}</span>
                <SkySelect value={contractForm.brokerId} onChange={(e) => setContractForm({ ...contractForm, brokerId: Number(e.target.value) })} className="w-full px-3 py-2 rounded-xl bg-input border border-line text-ink">
                  <option value={0}>Direct Sales</option>
                  {data.brokers.map((b) => (
                    <option key={b.id} value={b.id}>{b.fullName} ({b.commissionRate}%)</option>
                  ))}
                </SkySelect>
              </label>
              <label className="space-y-1">
                <span className="text-muted font-sans">{isArabic ? "خطة الأقساط" : "Payment Plan"}</span>
                <SkySelect value={contractForm.paymentPlan} onChange={(e) => setContractForm({ ...contractForm, paymentPlan: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-input border border-line text-ink">
                  <option value="QUARTERLY">QUARTERLY</option>
                  <option value="MONTHLY">MONTHLY</option>
                  <option value="SEMI_ANNUAL">SEMI ANNUAL</option>
                  <option value="CASH">CASH</option>
                </SkySelect>
              </label>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowNewContract(false)} className="px-4 py-2 rounded-xl bg-chip text-ink text-xs font-sans cursor-pointer">{isArabic ? "إلغاء" : "Cancel"}</button>
              <button type="submit" disabled={busyId === "new-contract"} className="px-5 py-2 rounded-xl bg-[#D4AF37] hover:bg-[#DEC164] text-[#0B1428] text-xs font-sans font-bold cursor-pointer">
                {busyId === "new-contract" ? "..." : isArabic ? "إنشاء العقد والأقساط" : "Create Contract"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: NEW EXPENSE / LEDGER ENTRY */}
      {showNewTxn && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={() => setShowNewTxn(false)}>
          <form
            onSubmit={handleCreateTxn}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-surface border border-line p-6 space-y-4 shadow-2xl"
          >
            <h3 className="text-base font-sans font-extrabold text-ink uppercase">
              {isArabic ? "تسجيل حركة مالية (مصروف / إيراد)" : "Record Ledger Transaction"}
            </h3>
            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <label className="space-y-1">
                  <span className="text-muted font-sans">{isArabic ? "النوع" : "Type"}</span>
                  <SkySelect value={txnForm.type} onChange={(e) => setTxnForm({ ...txnForm, type: e.target.value as "INCOME" | "EXPENSE" })} className="w-full px-3 py-2 rounded-xl bg-input border border-line text-ink">
                    <option value="EXPENSE">EXPENSE</option>
                    <option value="INCOME">INCOME</option>
                  </SkySelect>
                </label>
                <label className="space-y-1">
                  <span className="text-muted font-sans">{isArabic ? "البند" : "Category"}</span>
                  <SkySelect value={txnForm.category} onChange={(e) => setTxnForm({ ...txnForm, category: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-input border border-line text-ink">
                    <option value="MARKETING_ADS">MARKETING ADS</option>
                    <option value="PROPERTY_PORTALS">PROPERTY PORTALS</option>
                    <option value="OFFICE_OPERATIONS">OFFICE OPERATIONS</option>
                    <option value="LEGAL_FEES">LEGAL FEES</option>
                    <option value="BROKERAGE_FEE">BROKERAGE FEE</option>
                    <option value="COMMISSION_PAYOUT">COMMISSION PAYOUT</option>
                  </SkySelect>
                </label>
              </div>
              <label className="block space-y-1">
                <span className="text-muted font-sans">{isArabic ? "المبلغ (ج.م) *" : "Amount (EGP) *"}</span>
                <input type="number" required min="0.01" step="0.01" value={txnForm.amount||""} onChange={(e) => setTxnForm({ ...txnForm, amount: Number(e.target.value) })} className="w-full px-3 py-2 rounded-xl bg-input border border-line text-ink" />
              </label>
              <label className="block space-y-1">
                <span className="text-muted font-sans">{isArabic ? "المشروع المرتبط" : "Project Tag"}</span>
                <input value={txnForm.projectTag} onChange={(e) => setTxnForm({ ...txnForm, projectTag: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-input border border-line text-ink" />
              </label>
              <label className="block space-y-1">
                <span className="text-muted font-sans">{isArabic ? "البيان / الوصف *" : "Description *"}</span>
                <input required value={txnForm.description} onChange={(e) => setTxnForm({ ...txnForm, description: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-input border border-line text-ink" />
              </label>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowNewTxn(false)} className="px-4 py-2 rounded-xl bg-chip text-ink text-xs font-sans cursor-pointer">{isArabic ? "إلغاء" : "Cancel"}</button>
              <button type="submit" disabled={busyId === "new-txn"} className="px-5 py-2 rounded-xl bg-[#D4AF37] hover:bg-[#DEC164] text-[#0B1428] text-xs font-sans font-bold cursor-pointer">
                {busyId === "new-txn" ? "..." : isArabic ? "حفظ القيد" : "Save Entry"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
