// ============================================================
// Shared Types & Enums — ENTERPRISE CRM Backend
// ============================================================

// --- Lead Status (SkyLux 9 Sales Stages + Legacy Compatibility) ---
export const SKYLUX_STAGES = [
  "NEW",
  "CONTACTED",
  "QUALIFIED",
  "SITE_VISIT_BOOKED",
  "OFFER_EOI",
  "RESERVED",
  "CONTRACT_SIGNED",
  "COMMISSION_COLLECTED",
  "LOST",
] as const;
export type SkyLuxStage = (typeof SKYLUX_STAGES)[number];

export const LEAD_STATUSES = [
  ...SKYLUX_STAGES,
  "IN_PROGRESS",
  "COMPLETED",
  "CANCELLED",
  "ON_HOLD",
] as const;
export type LeadStatus = (typeof LEAD_STATUSES)[number];

// --- Lead Source ---
export const LEAD_SOURCES = [
  "META_AD",
  "WEBSITE",
  "WHATSAPP",
  "PHONE_CALL",
  "WALK_IN",
  "EXCEL_IMPORT",
  "6_STEP_FORM",
  "CONTACT_FORM",
  "FACEBOOK",
  "INSTAGRAM",
  "SERVICE_CARD",
  "ADMIN_CREATED",
] as const;
export type LeadSource = (typeof LEAD_SOURCES)[number];

// --- Lead Priority ---
export const LEAD_PRIORITIES = ["LOW", "NORMAL", "HIGH", "URGENT"] as const;
export type LeadPriority = (typeof LEAD_PRIORITIES)[number];

// --- Admin & Staff Roles (SkyLux 6-Role RBAC + Legacy Compatibility) ---
export const SKYLUX_ROLES = [
  "ADMIN",
  "MANAGER",
  "SALES",
  "AGENT",
  "HR",
  "FINANCE",
] as const;
export type SkyLuxRole = (typeof SKYLUX_ROLES)[number];

export const ADMIN_ROLES = [
  ...SKYLUX_ROLES,
  "SUPER_ADMIN",
  "DEV_ADMIN",
] as const;
export type AdminRole = (typeof ADMIN_ROLES)[number];

// --- Permissions ---
export const ALL_PERMISSIONS = [
  "leads.view",
  "leads.create",
  "leads.update",
  "leads.delete",
  "leads.assign",
  "leads.change_status",
  "leads.change_priority",
  "leads.add_notes",
  "analytics.view",
  "units.view",
  "units.manage",
  "units.edit_price",
  "deals.view",
  "deals.manage",
  "deals.approve",
  "deals.payments",
  "commissions.view",
  "commissions.approve",
  "commissions.disburse",
  "contacts.view",
  "admins.view",
  "admins.create",
  "admins.update",
  "admins.disable",
  "admins.delete",
  "admins.manage_permissions",
  "activity_logs.view",
  "backups.manage",
  "settings.view",
  "settings.update",
  "hr.view",
  "hr.manage",
  "payroll.prepare",
  "payroll.process",
  "payroll.approve",
  "payroll.disburse",
  "finance.view",
  "finance.manage",
  "export.execute",
] as const;

export type Permission = (typeof ALL_PERMISSIONS)[number];

// --- Activity Log Actions ---
export const ACTIVITY_ACTIONS = [
  "lead.created",
  "lead.created_from_whatsapp",
  "lead.created_from_facebook",
  "lead.created_from_instagram",
  "lead.updated",
  "lead.deleted",
  "lead.assigned",
  "lead.status_changed",
  "lead.priority_changed",
  "lead.follow_up_updated",
  "note.added",
  "note.updated",
  "note.deleted",
  "note.section_added",
  "admin.created",
  "admin.updated",
  "admin.disabled",
  "admin.reactivated",
  "admin.permissions_changed",
  "contact.created",
  "notifications.clear_read",
  "database.backup_created",
  "database.restore_executed",
  "hr.employee_created",
  "hr.payroll_generated",
  "hr.payroll_paid",
  "finance.contract_created",
  "finance.installment_paid",
  "finance.commission_approved",
  "finance.transaction_created",
] as const;

export type ActivityAction = (typeof ACTIVITY_ACTIONS)[number];

// --- Preferred Contact Methods ---
export const CONTACT_METHODS = ["Phone", "WhatsApp", "Email"] as const;
export type ContactMethod = (typeof CONTACT_METHODS)[number];

// --- Established Status ---
export const ESTABLISHED_OPTIONS = ["YES", "NO", "NOT_SURE"] as const;
export type EstablishedStatus = (typeof ESTABLISHED_OPTIONS)[number];

// --- API Response Types ---
export interface ActionResult<T = undefined> {
  success: boolean;
  error?: string;
  data?: T;
}

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// --- Lead Filters ---
export interface LeadFilters {
  search?: string;
  source?: LeadSource | string;
  area?: string;
  status?: LeadStatus | string;
  priority?: LeadPriority;
  assignedTo?: string;
  assignedToIds?: string[];
  includeArchived?: boolean;
  followUp?: "TODAY" | "OVERDUE" | "UPCOMING" | "UNSCHEDULED" | string;
  dateFrom?: string;
  dateTo?: string;
  page?: number;
  pageSize?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
  /** Multi-level sort rules (applied in order). Takes precedence over sortBy/sortOrder. */
  sort?: import("@/lib/lead-sort").LeadSortRule[];
}

// ============================================================
// Analytics & Reporting Types
// ============================================================
export type AnalyticsTimeRange = "7d" | "30d" | "90d" | "custom";
export type AnalyticsMode = "command" | "report";

export interface LeadVolumePoint {
  date: string;
  count: number;
  completed: number;
}

export interface CompletionTrendPoint {
  date: string;
  completed: number;
  cancelled: number;
}

export interface CategoryMetric {
  name: string;
  key: string;
  count: number;
  percent: number;
}

export interface PriorityMatrixPoint {
  status: string;
  statusKey: string;
  LOW: number;
  NORMAL: number;
  HIGH: number;
  URGENT: number;
  total: number;
}

export interface AdminPerformanceStat {
  adminId: string;
  adminName: string;
  adminEmail: string;
  totalAssigned: number;
  completed: number;
  inProgress: number;
  avgDays: number;
  completionRate: number;
}

export interface HeatmapCell {
  dayOfWeek: number; // 0 (Sun) to 6 (Sat)
  hour: number;      // 0 to 23
  count: number;
}

export interface StaleLeadItem {
  id: number;
  requestId: string;
  companyName: string;
  name: string;
  status: LeadStatus;
  priority: LeadPriority;
  assignedAdminName: string | null;
  daysStuck: number;
  createdAt: string;
  updatedAt: string;
}

export interface RecentWinItem {
  id: number;
  requestId: string;
  companyName: string;
  name: string;
  industry: string;
  assignedAdminName: string | null;
  updatedAt: string;
}

export interface KPIData {
  totalLeads: number;
  totalLeadsDelta: number;
  completedLeads: number;
  completionRate: number;
  completionRateDelta: number;
  pipelineLeads: number;
  avgDaysToComplete: number;
  avgDaysDelta: number;
  newThisWeek: number;
  newThisWeekDelta: number;
  highUrgentPercent: number;
  highUrgentDelta: number;
  unassignedLeads: number;
}

export interface ExportLeadItem {
  id: number;
  requestId: string;
  name: string;
  phone: string;
  secondaryPhone?: string | null;
  whatsapp: string | null;
  email: string | null;
  companyName: string;
  industry: string;
  businessType: string;
  status: string;
  priority: string;
  assignedAdminName: string | null;
  createdAt: string;
  source: string;
}

export interface FullAnalyticsPayload {
  kpi: KPIData;
  volume: LeadVolumePoint[];
  statusDistribution: CategoryMetric[];
  priorityMatrix: PriorityMatrixPoint[];
  sources: CategoryMetric[];
  topIndustries: CategoryMetric[];
  adminPerformance: AdminPerformanceStat[];
  staleLeads: StaleLeadItem[];
  recentWins: RecentWinItem[];
  completionTrend: CompletionTrendPoint[];
  heatmap: HeatmapCell[];
  leads: ExportLeadItem[];
}

