"use client";

import React from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import type { MonthlyCashFlowPoint, ExpenseSlice } from "@/db/queries/finance";

interface FinanceChartsProps {
  monthlyCashFlow: MonthlyCashFlowPoint[];
  expenseBreakdown: ExpenseSlice[];
  isArabic: boolean;
}

const PIE_COLORS = ["#10b981", "#D4AF37", "#f59e0b", "#8b5cf6", "#f43f5e", "#06b6d4"];

const fmtShort = (n: number) => {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(0)}K`;
  return String(n);
};

export default function FinanceCharts({
  monthlyCashFlow,
  expenseBreakdown,
  isArabic,
}: FinanceChartsProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Cash Flow Bar Chart */}
      <div className="lg:col-span-8 p-5 rounded-2xl bg-surface border border-line shadow-sm flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xs font-sans font-bold uppercase tracking-wider text-ink">
              {isArabic ? "التدفقات النقدية الشهرية (الإيرادات مقابل المصروفات)" : "Monthly Cash Flow (Collections vs. Expenses)"}
            </h3>
            <p className="text-[11px] text-muted mt-0.5">
              {isArabic ? "مقارنة التحصيلات العقارية بالمصروفات التشغيلية والرواتب" : "Real estate collections compared against payroll, ads & operating outflows"}
            </p>
          </div>
          <span className="text-[10px] font-sans font-bold px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/25">
            EGP
          </span>
        </div>

        <div className="h-72 w-full" dir="ltr">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={monthlyCashFlow} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.18)" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} />
              <YAxis tickFormatter={fmtShort} tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} />
              <Tooltip
                formatter={(value: unknown) => `${Number(value || 0).toLocaleString()} EGP`}
                contentStyle={{
                  backgroundColor: "var(--bg-elevated)",
                  borderColor: "var(--line-strong)",
                  borderRadius: "12px",
                  fontSize: "12px",
                  color: "var(--ink)",
                }}
              />
              <Legend wrapperStyle={{ fontSize: "11px" }} />
              <Bar
                dataKey="income"
                name={isArabic ? "التحصيلات (إيرادات)" : "Collections (Income)"}
                fill="#10b981"
                radius={[6, 6, 0, 0]}
              />
              <Bar
                dataKey="expense"
                name={isArabic ? "المصروفات والرواتب" : "Operating & Payroll"}
                fill="#f43f5e"
                radius={[6, 6, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Expense Breakdown Donut */}
      <div className="lg:col-span-4 p-5 rounded-2xl bg-surface border border-line shadow-sm flex flex-col gap-4">
        <div>
          <h3 className="text-xs font-sans font-bold uppercase tracking-wider text-ink">
            {isArabic ? "توزيع المصروفات التشغيلية" : "Expense Allocation"}
          </h3>
          <p className="text-[11px] text-muted mt-0.5">
            {isArabic ? "الرواتب، التسويق، البوابات العقارية والتشغيل" : "Payroll, Ads, Property Portals & HQ"}
          </p>
        </div>

        <div className="h-72 w-full" dir="ltr">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={expenseBreakdown}
                dataKey="amount"
                nameKey="category"
                cx="50%"
                cy="45%"
                innerRadius={52}
                outerRadius={82}
                paddingAngle={3}
              >
                {expenseBreakdown.map((_, idx) => (
                  <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value: unknown) => `${Number(value || 0).toLocaleString()} EGP`}
                contentStyle={{
                  backgroundColor: "var(--bg-elevated)",
                  borderColor: "var(--line-strong)",
                  borderRadius: "12px",
                  fontSize: "12px",
                  color: "var(--ink)",
                }}
              />
              <Legend wrapperStyle={{ fontSize: "10px" }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
