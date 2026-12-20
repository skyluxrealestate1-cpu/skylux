"use client";

// ============================================================
// LeadsSortBuilder — professional multi-level sort popover
// - Presets (one click)
// - Up to MAX_SORT_RULES stacked levels: field + direction
// - Reorder (move up/down), remove, reset
// - Draft state; changes are applied together with "Apply"
// ============================================================

import React, { useEffect, useRef, useState } from "react";
import {
  ArrowDownUp,
  ArrowUp,
  ArrowDown,
  ChevronUp,
  ChevronDown,
  Plus,
  Trash2,
  RotateCcw,
  Sparkles,
  Check,
} from "lucide-react";
import AdminSelect from "@/components/admin/AdminSelect";
import { useLanguage } from "@/components/LanguageContext";
import {
  LEAD_SORT_FIELDS,
  LEAD_SORT_FIELD_KEYS,
  LEAD_SORT_PRESETS,
  MAX_SORT_RULES,
  DEFAULT_LEAD_SORT,
  areSortRulesEqual,
  isDefaultLeadSort,
  getSortFieldLabel,
  getSortDirectionLabel,
  type LeadSortField,
  type LeadSortRule,
  type SortDirection,
} from "@/lib/lead-sort";

interface LeadsSortBuilderProps {
  rules: LeadSortRule[];
  onApply: (rules: LeadSortRule[]) => void;
}

export default function LeadsSortBuilder({ rules, onApply }: LeadsSortBuilderProps) {
  const { language } = useLanguage();
  const isArabic = language === "ar";
  const [isOpen, setIsOpen] = useState(false);
  const [draft, setDraft] = useState<LeadSortRule[]>(rules);
  const containerRef = useRef<HTMLDivElement>(null);

  // Re-sync draft only when the applied sort actually changes (compare by value —
  // the list auto-refreshes every 12s and passes a new array reference each time)
  const rulesKey = JSON.stringify(rules);
  useEffect(() => {
    setDraft(rules);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rulesKey]);

  // Close on outside click / Escape
  useEffect(() => {
    if (!isOpen) return;
    const onClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
        setDraft(rules);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsOpen(false);
        setDraft(rules);
      }
    };
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, rulesKey]);

  const isCustom = !isDefaultLeadSort(rules);
  const isDirty = !areSortRulesEqual(draft, rules);
  const usedFields = new Set(draft.map((r) => r.field));

  const fieldOptionsFor = (current: LeadSortField) =>
    LEAD_SORT_FIELD_KEYS.filter((f) => f === current || !usedFields.has(f)).map((f) => ({
      value: f,
      label: getSortFieldLabel(f, isArabic),
    }));

  const updateRule = (index: number, patch: Partial<LeadSortRule>) => {
    setDraft((prev) =>
      prev.map((r, i) => {
        if (i !== index) return r;
        // When changing field, reset to that field's natural direction
        if (patch.field && patch.field !== r.field) {
          return { field: patch.field, direction: LEAD_SORT_FIELDS[patch.field].defaultDirection };
        }
        return { ...r, ...patch };
      })
    );
  };

  const addRule = () => {
    const next = LEAD_SORT_FIELD_KEYS.find((f) => !usedFields.has(f));
    if (!next || draft.length >= MAX_SORT_RULES) return;
    setDraft((prev) => [...prev, { field: next, direction: LEAD_SORT_FIELDS[next].defaultDirection }]);
  };

  const removeRule = (index: number) => {
    setDraft((prev) => (prev.length <= 1 ? prev : prev.filter((_, i) => i !== index)));
  };

  const moveRule = (index: number, delta: -1 | 1) => {
    setDraft((prev) => {
      const target = index + delta;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      [copy[index], copy[target]] = [copy[target], copy[index]];
      return copy;
    });
  };

  const apply = (next: LeadSortRule[]) => {
    onApply(next);
    setIsOpen(false);
  };

  return (
    <div ref={containerRef} className="relative">
      {/* Trigger */}
      <button
        id="leads-sort-trigger"
        type="button"
        onClick={() => setIsOpen((o) => !o)}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-sans font-bold transition-all whitespace-nowrap ${
          isOpen || isCustom
            ? "border-[#D4AF37] text-[var(--crm-accent)] bg-[#D4AF37]/10 shadow-[0_0_15px_rgba(212,175,55,0.2)]"
            : "border-line text-ink bg-surface hover:border-muted/40"
        }`}
      >
        <ArrowDownUp size={13} />
        <span>{isArabic ? "ترتيب" : "Sort"}</span>
        {rules.length > 1 && (
          <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-[#D4AF37] text-[#0B1428] text-[10px]">
            {rules.length}
          </span>
        )}
      </button>

      {/* Popover */}
      {isOpen && (
        <div
          role="dialog"
          aria-label={isArabic ? "إعدادات الترتيب" : "Sort settings"}
          data-lenis-prevent="true"
          data-lenis-prevent-wheel="true"
          data-lenis-prevent-touch="true"
          onWheel={(e) => e.stopPropagation()}
          className="absolute end-0 top-full mt-2 z-50 w-[min(480px,calc(100vw-32px))] rounded-2xl border border-line-strong shadow-2xl p-4 flex flex-col gap-4 animate-in fade-in slide-in-from-top-1 duration-150"
          style={{ backgroundColor: "var(--bg-surface)", opacity: 1 }}
        >
          {/* Presets */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-1.5 text-[10px] font-sans font-bold uppercase tracking-wider text-muted">
              <Sparkles size={11} />
              <span>{isArabic ? "ترتيبات جاهزة" : "Quick presets"}</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {LEAD_SORT_PRESETS.map((preset) => {
                const active = areSortRulesEqual(preset.rules, draft);
                return (
                  <button
                    key={preset.id}
                    id={`leads-sort-preset-${preset.id}`}
                    type="button"
                    onClick={() => setDraft(preset.rules)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-sans font-semibold border transition-all ${
                      active
                        ? "bg-[#D4AF37] border-[#D4AF37] text-[#0B1428] shadow-[0_0_12px_rgba(212,175,55,0.35)]"
                        : "bg-chip border-line text-ink/80 hover:text-ink hover:border-muted/40"
                    }`}
                  >
                    {isArabic ? preset.label.ar : preset.label.en}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="h-px bg-line" />

          {/* Rules */}
          <div className="flex flex-col gap-2">
            <div className="text-[10px] font-sans font-bold uppercase tracking-wider text-muted">
              {isArabic ? "مستويات الترتيب" : "Sort levels"}
            </div>

            {draft.map((rule, index) => (
              <div
                key={rule.field}
                className="flex items-center gap-2 p-2 rounded-xl bg-chip/50 border border-line"
              >
                <span className="shrink-0 text-[10px] font-sans font-bold text-muted w-12">
                  {index === 0 ? (isArabic ? "حسب" : "Sort by") : isArabic ? "ثم" : "then"}
                </span>

                <AdminSelect
                  value={rule.field}
                  options={fieldOptionsFor(rule.field)}
                  onChange={(v) => updateRule(index, { field: v as LeadSortField })}
                  className="flex-1 min-w-0"
                />

                <DirectionToggle
                  field={rule.field}
                  direction={rule.direction}
                  isArabic={isArabic}
                  onChange={(d) => updateRule(index, { direction: d })}
                />

                <div className="flex flex-col shrink-0">
                  <button
                    type="button"
                    aria-label="Move up"
                    disabled={index === 0}
                    onClick={() => moveRule(index, -1)}
                    className="p-0.5 text-muted hover:text-ink disabled:opacity-25 disabled:cursor-not-allowed"
                  >
                    <ChevronUp size={12} />
                  </button>
                  <button
                    type="button"
                    aria-label="Move down"
                    disabled={index === draft.length - 1}
                    onClick={() => moveRule(index, 1)}
                    className="p-0.5 text-muted hover:text-ink disabled:opacity-25 disabled:cursor-not-allowed"
                  >
                    <ChevronDown size={12} />
                  </button>
                </div>

                <button
                  type="button"
                  aria-label="Remove sort level"
                  disabled={draft.length <= 1}
                  onClick={() => removeRule(index)}
                  className="shrink-0 p-1.5 rounded-lg text-muted hover:text-rose-400 hover:bg-rose-500/10 disabled:opacity-25 disabled:cursor-not-allowed transition-colors"
                >
                  <Trash2 size={12} />
                </button>
              </div>
            ))}

            {draft.length < MAX_SORT_RULES && (
              <button
                id="leads-sort-add-level"
                type="button"
                onClick={addRule}
                className="self-start inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-sans font-bold text-[var(--crm-accent)] hover:bg-[#D4AF37]/10 transition-colors"
              >
                <Plus size={12} />
                <span>{isArabic ? "إضافة مستوى ترتيب" : "Add sort level"}</span>
              </button>
            )}
          </div>

          <p className="text-[10px] font-sans text-muted leading-relaxed">
            {isArabic
              ? "تلميح: اضغط على عنوان العمود للترتيب، واضغط مع Shift لإضافة ترتيب ثانوي."
              : "Tip: click a column header to sort, Shift+click to add a secondary sort."}
          </p>

          {/* Footer */}
          <div className="flex items-center justify-between gap-2 pt-1">
            <button
              id="leads-sort-reset"
              type="button"
              onClick={() => apply(DEFAULT_LEAD_SORT)}
              disabled={!isCustom && !isDirty}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-sans font-bold text-rose-400 hover:bg-rose-500/10 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              <RotateCcw size={12} />
              <span>{isArabic ? "إعادة الضبط" : "Reset"}</span>
            </button>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setDraft(rules);
                  setIsOpen(false);
                }}
                className="px-3 py-1.5 rounded-lg text-[11px] font-sans font-bold text-muted hover:text-ink transition-colors"
              >
                {isArabic ? "إلغاء" : "Cancel"}
              </button>
              <button
                id="leads-sort-apply"
                type="button"
                onClick={() => apply(draft)}
                disabled={!isDirty}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#D4AF37] text-[#0B1428] text-[11px] font-sans font-bold shadow-[0_0_16px_rgba(212,175,55,0.3)] hover:bg-[#D4AF37]/90 disabled:opacity-40 disabled:shadow-none disabled:cursor-not-allowed transition-all"
              >
                <Check size={12} />
                <span>{isArabic ? "تطبيق" : "Apply"}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function DirectionToggle({
  field,
  direction,
  isArabic,
  onChange,
}: {
  field: LeadSortField;
  direction: SortDirection;
  isArabic: boolean;
  onChange: (d: SortDirection) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(direction === "asc" ? "desc" : "asc")}
      title={getSortDirectionLabel(field, direction, isArabic)}
      className="shrink-0 inline-flex items-center gap-1 px-2.5 py-2 rounded-xl border border-line bg-surface text-[11px] font-sans font-semibold text-ink hover:border-[#D4AF37]/60 transition-colors w-[124px] justify-center cursor-pointer"
      style={{ backgroundColor: "var(--bg-surface)" }}
    >
      {direction === "asc" ? <ArrowUp size={12} /> : <ArrowDown size={12} />}
      <span className="truncate">{getSortDirectionLabel(field, direction, isArabic)}</span>
    </button>
  );
}
