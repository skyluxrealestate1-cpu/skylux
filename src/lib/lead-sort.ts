// ============================================================
// Lead Sorting — shared (client + server safe, no DB imports)
// ------------------------------------------------------------
// Multi-level sort is serialized in the URL as:
//   ?sort=priority:desc,createdAt:desc,companyName:asc
// Rules are applied in order (first = primary sort).
// ============================================================

export type SortDirection = "asc" | "desc";

export type LeadSortField =
  | "createdAt"
  | "updatedAt"
  | "followUpAt"
  | "assignedAt"
  | "priority"
  | "status"
  | "companyName"
  | "name"
  | "requestId"
  | "source"
  | "assignee";

export interface LeadSortRule {
  field: LeadSortField;
  direction: SortDirection;
}

export type LeadSortKind = "date" | "rank" | "text";

interface LeadSortFieldMeta {
  kind: LeadSortKind;
  defaultDirection: SortDirection;
  label: { en: string; ar: string };
  group: "dates" | "workflow" | "details";
}

export const LEAD_SORT_FIELDS: Record<LeadSortField, LeadSortFieldMeta> = {
  createdAt: {
    kind: "date",
    defaultDirection: "desc",
    label: { en: "Date Created", ar: "تاريخ الإنشاء" },
    group: "dates",
  },
  updatedAt: {
    kind: "date",
    defaultDirection: "desc",
    label: { en: "Last Updated", ar: "آخر تحديث" },
    group: "dates",
  },
  followUpAt: {
    kind: "date",
    defaultDirection: "asc",
    label: { en: "Follow-up Date", ar: "موعد المتابعة" },
    group: "dates",
  },
  assignedAt: {
    kind: "date",
    defaultDirection: "desc",
    label: { en: "Assignment Date", ar: "تاريخ الإسناد" },
    group: "dates",
  },
  priority: {
    kind: "rank",
    defaultDirection: "desc",
    label: { en: "Priority", ar: "الأولوية" },
    group: "workflow",
  },
  status: {
    kind: "rank",
    defaultDirection: "asc",
    label: { en: "Status", ar: "الحالة" },
    group: "workflow",
  },
  assignee: {
    kind: "text",
    defaultDirection: "asc",
    label: { en: "Assigned Staff", ar: "المسؤول" },
    group: "workflow",
  },
  companyName: {
    kind: "text",
    defaultDirection: "asc",
    label: { en: "Company", ar: "الشركة" },
    group: "details",
  },
  name: {
    kind: "text",
    defaultDirection: "asc",
    label: { en: "Contact Name", ar: "اسم العميل" },
    group: "details",
  },
  requestId: {
    kind: "text",
    defaultDirection: "desc",
    label: { en: "Request ID", ar: "رقم الطلب" },
    group: "details",
  },
  source: {
    kind: "text",
    defaultDirection: "asc",
    label: { en: "Source", ar: "المصدر" },
    group: "details",
  },
};

export const LEAD_SORT_FIELD_KEYS = Object.keys(LEAD_SORT_FIELDS) as LeadSortField[];

/** Maximum number of stacked sort levels */
export const MAX_SORT_RULES = 4;

export const DEFAULT_LEAD_SORT: LeadSortRule[] = [{ field: "createdAt", direction: "desc" }];

/** Semantic rank: higher = more important. "desc" => Urgent first. */
export const PRIORITY_RANK: Record<string, number> = {
  URGENT: 4,
  HIGH: 3,
  NORMAL: 2,
  LOW: 1,
};

/** Pipeline order: "asc" => New → Contacted → … → Cancelled */
export const STATUS_RANK: Record<string, number> = {
  NEW: 1,
  CONTACTED: 2,
  IN_PROGRESS: 3,
  ON_HOLD: 4,
  COMPLETED: 5,
  CANCELLED: 6,
};

export function isLeadSortField(value: string): value is LeadSortField {
  return Object.prototype.hasOwnProperty.call(LEAD_SORT_FIELDS, value);
}

/**
 * Parse a `sort` URL param into validated rules.
 * Unknown fields are dropped, duplicates removed, capped at MAX_SORT_RULES.
 * Never trusts user input — only whitelisted fields reach the SQL builder.
 */
export function parseLeadSort(raw?: string | null): LeadSortRule[] {
  if (!raw || typeof raw !== "string") return [...DEFAULT_LEAD_SORT];

  const seen = new Set<LeadSortField>();
  const rules: LeadSortRule[] = [];

  for (const part of raw.split(",")) {
    const [rawField, rawDir] = part.trim().split(":");
    if (!rawField || !isLeadSortField(rawField) || seen.has(rawField)) continue;

    const direction: SortDirection =
      rawDir === "asc" || rawDir === "desc" ? rawDir : LEAD_SORT_FIELDS[rawField].defaultDirection;

    seen.add(rawField);
    rules.push({ field: rawField, direction });
    if (rules.length >= MAX_SORT_RULES) break;
  }

  return rules.length > 0 ? rules : [...DEFAULT_LEAD_SORT];
}

/** Serialize rules for the URL. Returns "" for the default sort (keeps URLs clean). */
export function serializeLeadSort(rules: LeadSortRule[]): string {
  if (isDefaultLeadSort(rules)) return "";
  return rules.map((r) => `${r.field}:${r.direction}`).join(",");
}

export function isDefaultLeadSort(rules: LeadSortRule[]): boolean {
  return areSortRulesEqual(rules, DEFAULT_LEAD_SORT);
}

export function areSortRulesEqual(a: LeadSortRule[], b: LeadSortRule[]): boolean {
  if (a.length !== b.length) return false;
  return a.every((r, i) => r.field === b[i].field && r.direction === b[i].direction);
}

export function getSortFieldLabel(field: LeadSortField, isArabic: boolean): string {
  const meta = LEAD_SORT_FIELDS[field];
  return isArabic ? meta.label.ar : meta.label.en;
}

/** Human-friendly, context-aware direction label (e.g. "Newest first", "Urgent first"). */
export function getSortDirectionLabel(
  field: LeadSortField,
  direction: SortDirection,
  isArabic: boolean
): string {
  const asc = direction === "asc";

  if (field === "followUpAt") {
    return asc
      ? isArabic ? "الأقرب أولاً" : "Soonest first"
      : isArabic ? "الأبعد أولاً" : "Latest first";
  }
  if (field === "priority") {
    return asc
      ? isArabic ? "المنخفضة أولاً" : "Lowest first"
      : isArabic ? "العاجلة أولاً" : "Urgent first";
  }
  if (field === "status") {
    return asc
      ? isArabic ? "حسب مراحل العمل" : "Pipeline order"
      : isArabic ? "عكس المراحل" : "Reverse pipeline";
  }

  const kind = LEAD_SORT_FIELDS[field].kind;
  if (kind === "date") {
    return asc
      ? isArabic ? "الأقدم أولاً" : "Oldest first"
      : isArabic ? "الأحدث أولاً" : "Newest first";
  }
  return asc ? (isArabic ? "أ ← ي" : "A → Z") : isArabic ? "ي ← أ" : "Z → A";
}

// ---------------- Rule manipulation helpers ----------------

/** Plain click on a column: make it the only sort, or flip it if it's already the only sort. */
export function applySingleColumnSort(rules: LeadSortRule[], field: LeadSortField): LeadSortRule[] {
  if (rules.length === 1 && rules[0].field === field) {
    return [{ field, direction: rules[0].direction === "asc" ? "desc" : "asc" }];
  }
  const existing = rules.find((r) => r.field === field);
  return [{ field, direction: existing?.direction ?? LEAD_SORT_FIELDS[field].defaultDirection }];
}

/** Shift+click on a column: add as the next level, or flip it in place if already present. */
export function applyMultiColumnSort(rules: LeadSortRule[], field: LeadSortField): LeadSortRule[] {
  const idx = rules.findIndex((r) => r.field === field);
  if (idx >= 0) {
    return rules.map((r, i) =>
      i === idx ? { ...r, direction: r.direction === "asc" ? "desc" : "asc" } : r
    );
  }
  if (rules.length >= MAX_SORT_RULES) return rules;
  return [...rules, { field, direction: LEAD_SORT_FIELDS[field].defaultDirection }];
}

// ---------------- Presets ----------------

export interface LeadSortPreset {
  id: string;
  label: { en: string; ar: string };
  rules: LeadSortRule[];
}

export const LEAD_SORT_PRESETS: LeadSortPreset[] = [
  {
    id: "newest",
    label: { en: "Newest first", ar: "الأحدث أولاً" },
    rules: [{ field: "createdAt", direction: "desc" }],
  },
  {
    id: "oldest",
    label: { en: "Oldest first", ar: "الأقدم أولاً" },
    rules: [{ field: "createdAt", direction: "asc" }],
  },
  {
    id: "hot",
    label: { en: "Hot leads", ar: "العملاء العاجلون" },
    rules: [
      { field: "priority", direction: "desc" },
      { field: "createdAt", direction: "desc" },
    ],
  },
  {
    id: "followup",
    label: { en: "Follow-up queue", ar: "قائمة المتابعة" },
    rules: [
      { field: "followUpAt", direction: "asc" },
      { field: "priority", direction: "desc" },
    ],
  },
  {
    id: "pipeline",
    label: { en: "Pipeline view", ar: "حسب المراحل" },
    rules: [
      { field: "status", direction: "asc" },
      { field: "priority", direction: "desc" },
      { field: "updatedAt", direction: "desc" },
    ],
  },
  {
    id: "stale",
    label: { en: "Needs attention", ar: "تحتاج اهتمام" },
    rules: [
      { field: "updatedAt", direction: "asc" },
      { field: "priority", direction: "desc" },
    ],
  },
];
