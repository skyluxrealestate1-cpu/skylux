"use client";

import React from "react";
import { X, Printer, Building2, CheckCircle2, Clock, CreditCard } from "lucide-react";
import type { HrPayslipRecord } from "@/db/queries/hr";

interface PayslipModalProps {
  payslip: HrPayslipRecord | null;
  onClose: () => void;
  isArabic: boolean;
}

const fmtEgp = (val: string | number) =>
  `${Number(val || 0).toLocaleString("en-US", { maximumFractionDigits: 0 })} EGP`;

export default function PayslipModal({ payslip, onClose, isArabic }: PayslipModalProps) {
  if (!payslip) return null;

  const gross =
    parseFloat(payslip.baseSalary || "0") +
    parseFloat(payslip.allowances || "0") +
    parseFloat(payslip.salesCommission || "0") +
    parseFloat(payslip.bonuses || "0");

  const totalDeductions =
    parseFloat(payslip.taxDeduction || "0") +
    parseFloat(payslip.insuranceDeduction || "0") +
    parseFloat(payslip.advancesDeduction || "0") +
    parseFloat(payslip.absenceDeduction || "0");

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-2xl bg-surface border border-line shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-line flex items-center justify-between bg-chip/40">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-600/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center border border-emerald-500/25">
              <Building2 size={18} />
            </div>
            <div>
              <h3 className="text-sm font-sans font-extrabold text-ink uppercase tracking-wider">
                {isArabic ? "قسيمة راتب رقمية — SkyLux CRM" : "DIGITAL PAYSLIP — SkyLux CRM"}
              </h3>
              <p className="text-[11px] font-sans text-muted">
                {isArabic ? "فترة الراتب:" : "Pay Period:"} {payslip.periodMonth} • {payslip.employeeCode}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#D4AF37] hover:bg-[#DEC164] text-[#0B1428] text-xs font-sans font-bold transition-colors cursor-pointer"
            >
              <Printer size={13} />
              <span>{isArabic ? "طباعة" : "Print"}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close payslip"
              className="p-1.5 rounded-lg bg-chip hover:bg-chip-hover text-muted hover:text-ink transition-colors cursor-pointer"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
          {/* Employee Info Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 rounded-xl bg-chip/40 border border-line text-xs">
            <div>
              <div className="text-[10px] font-sans uppercase text-muted">
                {isArabic ? "الموظف" : "Employee"}
              </div>
              <div className="font-bold text-ink mt-0.5">{payslip.employeeName}</div>
            </div>
            <div>
              <div className="text-[10px] font-sans uppercase text-muted">
                {isArabic ? "المسمى الوظيفي" : "Job Title"}
              </div>
              <div className="font-semibold text-ink mt-0.5">{payslip.jobTitle}</div>
            </div>
            <div>
              <div className="text-[10px] font-sans uppercase text-muted">
                {isArabic ? "رقم رخصة الوسيط" : "Broker License"}
              </div>
              <div className="font-sans text-ink mt-0.5">{payslip.brokerLicenseNo || "N/A"}</div>
            </div>
            <div>
              <div className="text-[10px] font-sans uppercase text-muted">
                {isArabic ? "حالة الصرف" : "Payout Status"}
              </div>
              <div className="mt-0.5">
                {payslip.paymentStatus === "PAID" ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30 font-sans font-bold text-[10px]">
                    <CheckCircle2 size={11} />
                    {isArabic ? "تم الصرف" : "PAID"}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/30 font-sans font-bold text-[10px]">
                    <Clock size={11} />
                    {isArabic ? "قيد المراجعة" : "PENDING"}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Earnings vs Deductions */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Earnings */}
            <div className="p-4 rounded-xl border border-emerald-500/20 bg-emerald-500/[0.03] space-y-2.5">
              <div className="text-xs font-sans font-bold uppercase text-emerald-700 dark:text-emerald-400 border-b border-line pb-2">
                {isArabic ? "الاستحقاقات والعمولات" : "Earnings & Commissions"}
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-muted">{isArabic ? "الراتب الأساسي" : "Base Salary"}</span>
                <span className="font-sans font-semibold text-ink tabular-nums">{fmtEgp(payslip.baseSalary)}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-muted">{isArabic ? "بدلات (سكن / انتقالات)" : "Housing & Transport Allowances"}</span>
                <span className="font-sans font-semibold text-ink tabular-nums">{fmtEgp(payslip.allowances)}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-muted">{isArabic ? "عمولات مبيعات العقارات" : "Real Estate Sales Commissions"}</span>
                <span className="font-sans font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                  +{fmtEgp(payslip.salesCommission)}
                </span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-muted">{isArabic ? "مكافآت الأداء" : "Performance Bonuses"}</span>
                <span className="font-sans font-semibold text-ink tabular-nums">{fmtEgp(payslip.bonuses)}</span>
              </div>
              <div className="flex justify-between text-xs pt-2 border-t border-line font-bold">
                <span className="text-ink">{isArabic ? "إجمالي الاستحقاقات" : "Total Gross Earnings"}</span>
                <span className="font-sans text-emerald-700 dark:text-emerald-400 tabular-nums">{fmtEgp(gross)}</span>
              </div>
            </div>

            {/* Deductions */}
            <div className="p-4 rounded-xl border border-rose-500/20 bg-rose-500/[0.03] space-y-2.5">
              <div className="text-xs font-sans font-bold uppercase text-rose-700 dark:text-rose-400 border-b border-line pb-2">
                {isArabic ? "الاستقطاعات والضرائب" : "Deductions & Statutory"}
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-muted">{isArabic ? "ضريبة الدخل" : "Income Tax"}</span>
                <span className="font-sans font-semibold text-ink tabular-nums">-{fmtEgp(payslip.taxDeduction)}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-muted">{isArabic ? "التأمينات الاجتماعية" : "Social Insurance"}</span>
                <span className="font-sans font-semibold text-ink tabular-nums">-{fmtEgp(payslip.insuranceDeduction)}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-muted">{isArabic ? "سُلف الموظف" : "Salary Advances"}</span>
                <span className="font-sans font-semibold text-ink tabular-nums">-{fmtEgp(payslip.advancesDeduction)}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-muted">{isArabic ? "خصم غياب / تأخير" : "Absence / Late Penalties"}</span>
                <span className="font-sans font-semibold text-ink tabular-nums">-{fmtEgp(payslip.absenceDeduction)}</span>
              </div>
              <div className="flex justify-between text-xs pt-2 border-t border-line font-bold">
                <span className="text-ink">{isArabic ? "إجمالي الاستقطاعات" : "Total Deductions"}</span>
                <span className="font-sans text-rose-700 dark:text-rose-400 tabular-nums">-{fmtEgp(totalDeductions)}</span>
              </div>
            </div>
          </div>

          {/* Net Pay Banner */}
          <div className="p-5 rounded-xl bg-emerald-600/10 border border-emerald-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <CreditCard size={20} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
              <div>
                <div className="text-[11px] font-sans uppercase font-bold text-emerald-700 dark:text-emerald-400">
                  {isArabic ? "صافي الراتب المستحق للتحويل" : "NET PAYOUT AMOUNT"}
                </div>
                <div className="text-[11px] font-sans text-muted" dir="ltr">
                  IBAN: {payslip.bankAccountIban || "CIB Egypt — Direct Transfer"}
                </div>
              </div>
            </div>
            <div className="text-2xl font-sans font-extrabold text-ink tabular-nums">
              {fmtEgp(payslip.netSalary)}
            </div>
          </div>

          {payslip.notes && (
            <div className="text-[11px] font-sans text-muted px-3 py-2 rounded-lg bg-chip/40 border border-line">
              {payslip.notes}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
