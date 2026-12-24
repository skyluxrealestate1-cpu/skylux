// ============================================================
// Database Schema — ENTERPRISE CRM
// Drizzle ORM + PostgreSQL
// ============================================================
import {
  pgTable,
  serial,
  text,
  timestamp, doublePrecision,
  boolean,
  integer,
  numeric,
  jsonb,
} from "drizzle-orm/pg-core";

// ---- Business Requests (Leads) ----
export const businessRequests = pgTable("business_requests", {
  id: serial("id").primaryKey(),
  requestId: text("request_id").notNull().unique(),

  // Customer info
  name: text("name").notNull(),
  nameAr: text("name_ar"),
  phone: text("phone").notNull(),
  secondaryPhone: text("secondary_phone"),
  email: text("email"),
  whatsapp: text("whatsapp"),

  // Business / Legacy compatibility info (optional defaults for Real Estate)
  companyName: text("company_name").default("").notNull(),
  industry: text("industry").default("").notNull(),
  businessType: text("business_type").default("").notNull(),
  isEstablished: text("is_established"), // YES | NO | NOT_SURE

  // Services
  services: jsonb("services").$type<string[]>(),

  // Space
  spaceRequirement: text("space_requirement"),
  workspaceDescription: text("workspace_description"),

  // Brand
  brandStyles: jsonb("brand_styles").$type<string[]>(),
  brandVision: text("brand_vision"),
  brandRequirements: jsonb("brand_requirements").$type<string[]>(),

  // Extra
  additionalNotes: text("additional_notes"),
  preferredContact: text("preferred_contact"), // Phone | WhatsApp | Email
  language: text("language").default("en"),
  quizRecommendations: jsonb("quiz_recommendations").$type<string[]>(),
  referrer: text("referrer"),

  // CRM fields
  source: text("source").default("META_AD").notNull(), // META_AD | WEBSITE | WHATSAPP | PHONE_CALL | WALK_IN | EXCEL_IMPORT
  status: text("status").default("NEW").notNull(), // SkyLux 9 Sales Stages: NEW | CONTACTED | QUALIFIED | SITE_VISIT_BOOKED | OFFER_EOI | RESERVED | CONTRACT_SIGNED | COMMISSION_COLLECTED | LOST
  priority: text("priority").default("NORMAL").notNull(), // LOW | NORMAL | HIGH | URGENT
  assignedTo: text("assigned_to"), // Admin user ID
  assignedAt: timestamp("assigned_at"), // Timestamp of latest assignment
  allowPreviousProgress: boolean("allow_previous_progress").default(true).notNull(), // Whether assigned staff can view prior progress/notes
  emailSent: boolean("email_sent").default(false).notNull(),
  followUpAt: timestamp("follow_up_at"), // Follow-up scheduled date/time

  // SkyLux Real Estate Buyer Qualification & Stage Fields
  area: text("area"), // Madinaty | Future City | Wesal | New Cairo
  unitType: text("unit_type"), // Apartment | Garden unit | Villa | Townhouse
  bedrooms: integer("bedrooms"),
  paymentMethod: text("payment_method"), // CASH | INSTALLMENTS | MORTGAGE
  budgetMin: numeric("budget_min", { precision: 14, scale: 2 }),
  budgetMax: numeric("budget_max", { precision: 14, scale: 2 }),
  budgetLabel: text("budget_label"), // e.g. "EGP 6–8M"
  campaign: text("campaign"), // e.g. "Madinaty apartments"
  nextStep: text("next_step"), // e.g. "Call today 11:00" | "Visit Saturday"
  lostReason: text("lost_reason"), // Required when status === "LOST"
  siteVisitAt: timestamp("site_visit_at"),
  siteVisitFeedback: text("site_visit_feedback"),
  replyMinutes: integer("reply_minutes"), // Minutes to first agent response
  eoiAmount: numeric("eoi_amount", { precision: 14, scale: 2 }),
  linkedUnitId: integer("linked_unit_id"),
  stageOverrideReason: text("stage_override_reason"),

  // Immutable Audit Soft-Archiving (Bug #12)
  isArchived: boolean("is_archived").default(false).notNull(),
  archivedAt: timestamp("archived_at"),
  archivedBy: text("archived_by"),

  // Timestamps
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// ---- Contact Messages ----
export const contactMessages = pgTable("contact_messages", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  secondaryPhone: text("secondary_phone"),
  email: text("email"),
  message: text("message").notNull(),
  language: text("language").default("en"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ---- Lead Notes (Internal Only) ----
export const leadNotes = pgTable("lead_notes", {
  id: serial("id").primaryKey(),
  leadId: integer("lead_id").notNull(),
  adminId: text("admin_id").notNull(),
  section: text("section"), // CUSTOMER_PROFILE | BUSINESS_ENTITY | SERVICES | WORKSPACE | BRAND | ADDITIONAL | null (General)
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// ---- Activity Logs ----
export const activityLogs = pgTable("activity_logs", {
  id: serial("id").primaryKey(),
  adminId: text("admin_id"),
  leadId: integer("lead_id"),
  action: text("action").notNull(),
  metadata: jsonb("metadata").$type<Record<string, unknown>>(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ============================================================
// Better Auth Tables
// Following Better Auth's recommended schema for PostgreSQL
// ============================================================
export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").default(false).notNull(),
  image: text("image"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),

  // Custom 6-role RBAC & hierarchy fields
  role: text("role").default("SALES").notNull(), // ADMIN | MANAGER | SALES | AGENT | HR | FINANCE (plus SUPER_ADMIN | DEV_ADMIN)
  managerId: text("manager_id"), // Direct reporting manager user.id
  permissions: jsonb("permissions").$type<string[]>().default([]),
  isActive: boolean("is_active").default(true).notNull(),
});

export const session = pgTable("session", {
  id: text("id").primaryKey(),
  expiresAt: timestamp("expires_at").notNull(),
  token: text("token").notNull().unique(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  userId: text("user_id")
    .notNull()
    .references(() => user.id),
});

export const account = pgTable("account", {
  id: text("id").primaryKey(),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: timestamp("access_token_expires_at"),
  refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
  scope: text("scope"),
  password: text("password"),
  issuer: text("issuer"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const verification = pgTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// ---- Site Settings (Dynamic Contact & Social Media Config) ----
export const siteSettings = pgTable("site_settings", {
  id: text("id").primaryKey().default("default"),
  phone1: text("phone1").default("+201000002026"),
  phone2: text("phone2").default("+201100002026"),
  whatsapp1: text("whatsapp1").default("+201000002026"),
  whatsapp2: text("whatsapp2").default("+201100002026"),
  floatingWhatsapp: text("floating_whatsapp").default("+201000002026"),
  email: text("email").default("contact@enterprise-crm.com"),
  addressEn: text("address_en").default("Financial & Business District, Cairo, Egypt"),
  addressAr: text("address_ar").default("حي المال والأعمال، القاهرة، مصر"),

  // Location Map URLs
  mapEmbedUrl: text("map_embed_url").default(""),
  mapDirectUrl: text("map_direct_url").default(""),

  // Social Links
  tiktokUrl: text("tiktok_url"),
  instagramUrl: text("instagram_url").default("https://www.instagram.com/startup.coworking.space?igsi=MXJ1YnljY3poOTQ0cw=="),
  facebookUrl: text("facebook_url"),
  twitterUrl: text("twitter_url"),
  linkedinUrl: text("linkedin_url"),
  youtubeUrl: text("youtube_url"),

  updatedAt: timestamp("updated_at").defaultNow().notNull(),
  updatedBy: text("updated_by"),
});

// ---- Office Spaces (Admin-managed, displayed on homepage) ----
export const offices = pgTable("offices", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),

  // Bilingual content
  titleEn: text("title_en").notNull(),
  titleAr: text("title_ar").notNull(),
  descriptionEn: text("description_en").notNull(),
  descriptionAr: text("description_ar").notNull(),
  taglineEn: text("tagline_en"),
  taglineAr: text("tagline_ar"),

  // Card display
  coverImage: text("cover_image").notNull(),
  icon: text("icon").default("Building"),

  // Gallery images (Supabase Storage URLs)
  galleryImages: jsonb("gallery_images").$type<string[]>().default([]),

  // Features / bullet points
  featuresEn: jsonb("features_en").$type<string[]>().default([]),
  featuresAr: jsonb("features_ar").$type<string[]>().default([]),

  // Ordering & visibility
  sortOrder: integer("sort_order").default(0).notNull(),
  isPublished: boolean("is_published").default(true).notNull(),

  // Timestamps
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// ---- Notifications (Enterprise CRM Alert Stream) ----
export const notifications = pgTable("notifications", {
  reminderKey:text("reminder_key"),
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(), // Recipient admin ID
  actorId: text("actor_id"), // Who initiated the action (admin ID or null if client/system)
  leadId: integer("lead_id"), // Associated lead ID (if any)
  type: text("type").notNull(), // LEAD_CREATED | LEAD_ASSIGNED | STATUS_CHANGED | PRIORITY_CHANGED | NOTE_ADDED | FOLLOW_UP
  titleEn: text("title_en").notNull(),
  titleAr: text("title_ar").notNull(),
  messageEn: text("message_en").notNull(),
  messageAr: text("message_ar").notNull(),
  link: text("link").notNull(), // e.g. "/admin/leads/42"
  isRead: boolean("is_read").default(false).notNull(),
  readAt: timestamp("read_at"),
  isDeleted: boolean("is_deleted").default(false).notNull(), // Soft delete for user, preserved for Super Admin audit
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ---- Database Backups & Disaster Recovery Snapshots ----
export const databaseBackups = pgTable("database_backups", {
  id: serial("id").primaryKey(),
  filename: text("filename").notNull(),
  storagePath: text("storage_path").notNull(),
  fileSizeBytes: integer("file_size_bytes").notNull(),
  backupType: text("backup_type").notNull(), // "AUTOMATED_DAILY" | "MANUAL_SUPERADMIN" | "PRE_RESTORE_SAFETY"
  status: text("status").default("COMPLETED").notNull(), // "COMPLETED" | "FAILED" | "RESTORED"
  tablesIncluded: jsonb("tables_included").$type<string[]>().notNull(),
  recordCounts: jsonb("record_counts").$type<Record<string, number>>().notNull(),
  checksum: text("checksum").notNull(),
  createdBy: text("created_by").references(() => user.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  restoredAt: timestamp("restored_at"),
  restoredBy: text("restored_by"),
});

// ---- Meta Chat Sessions (WhatsApp & Messenger Multi-Step Lead Intake) ----
export const metaChatSessions = pgTable("meta_chat_sessions", {
  id: serial("id").primaryKey(),
  channel: text("channel").default("WHATSAPP").notNull(), // WHATSAPP | FACEBOOK
  externalUserId: text("external_user_id").notNull().unique(), // Customer phone (e.g. 201042614404) or FB PSID
  leadId: integer("lead_id"), // Linked lead in business_requests table
  currentStep: text("current_step").default("NAME").notNull(), // NAME | COMPANY | SERVICE | NOTES | COMPLETED
  collectedData: jsonb("collected_data").$type<{
    name?: string;
    companyName?: string;
    service?: string;
    notes?: string;
    language?: string;
  }>().default({}).notNull(),
  lastInteraction: timestamp("last_interaction").defaultNow().notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// ---- System Subscription & Lockout Configuration (Dev Admin Managed) ----
export const systemSubscription = pgTable("system_subscription", {
  id: text("id").primaryKey().default("default"),
  isLocked: boolean("is_locked").default(false).notNull(),
  lockAt: timestamp("lock_at"),
  gracePeriodHours: integer("grace_period_hours").default(24).notNull(),
  amount: numeric("amount", { precision: 12, scale: 2 }).default("15000.00").notNull(),
  currency: text("currency").default("EGP").notNull(),
  billingPeriod: text("billing_period").default("Annual Renewal").notNull(),
  reasonPoints: jsonb("reason_points").$type<{
    id: string;
    labelEn: string;
    labelAr: string;
    category?: string;
    active: boolean;
  }[]>().default([]).notNull(),
  titleEn: text("title_en").default("Platform License Renewal Required").notNull(),
  titleAr: text("title_ar").default("تجديد ترخيص النظام مطلوب للاستمرار").notNull(),
  messageEn: text("message_en").default("Your enterprise platform maintenance and infrastructure subscription is due. Please settle the pending invoice to resume operations.").notNull(),
  messageAr: text("message_ar").default("انتهت فترة اشتراك البنية التحتية والصيانة للمنصة. يرجى سداد مستحقات التجديد لاستئناف العمل.").notNull(),
  paymentMethodEn: text("payment_method_en").default("Instapay / Bank Wire / Cashier").notNull(),
  paymentMethodAr: text("payment_method_ar").default("انستاباي / تحويل بنكي / استلام نقدي").notNull(),
  paymentDetailsEn: text("payment_details_en").default("Instapay: dev-team@instapay | IBAN: EG00000000000000000000").notNull(),
  paymentDetailsAr: text("payment_details_ar").default("انستاباي: dev-team@instapay | الآيبان: EG00000000000000000000").notNull(),
  contactWhatsapp: text("contact_whatsapp").default("+201000002026").notNull(),
  lastModifiedBy: text("last_modified_by"),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// ============================================================
// HR & PAYROLL MODULE (Real Estate Brokerage & Developer ERP)
// ============================================================

// ---- HR Employees & Real Estate Brokers ----
export const hrEmployees = pgTable("hr_employees", {
  id: serial("id").primaryKey(),
  monthlyTarget:numeric("monthly_target",{precision:14,scale:2}),
  annualLeaveDays:integer("annual_leave_days"),
  lateFee:numeric("late_fee",{precision:12,scale:2}),
  employeeCode: text("employee_code").notNull().unique(),
  userId: text("user_id"), // Optional link to CRM user.id
  fullName: text("full_name").notNull(),
  email: text("email").notNull().unique(),
  phone: text("phone").notNull(),
  department: text("department").default("SALES_BROKERAGE").notNull(), // SALES_BROKERAGE | PROPERTY_MANAGEMENT | MARKETING | FINANCE | OPERATIONS | HR_ADMIN
  jobTitle: text("job_title").notNull(),
  employmentType: text("employment_type").default("FULL_TIME").notNull(), // FULL_TIME | COMMISSION_ONLY | CONTRACT
  baseSalary: numeric("base_salary", { precision: 12, scale: 2 }).default("0.00").notNull(),
  housingAllowance: numeric("housing_allowance", { precision: 12, scale: 2 }).default("0.00").notNull(),
  transportAllowance: numeric("transport_allowance", { precision: 12, scale: 2 }).default("0.00").notNull(),
  commissionRate: numeric("commission_rate", { precision: 5, scale: 2 }).default("1.50").notNull(), // % of deal value
  brokerLicenseNo: text("broker_license_no"),
  bankAccountIban: text("bank_account_iban"),
  hireDate: text("hire_date").notNull(), // YYYY-MM-DD
  status: text("status").default("ACTIVE").notNull(), // ACTIVE | ON_LEAVE | TERMINATED
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// ---- HR Attendance & Field Site-Visit Check-Ins ----
export const hrAttendance = pgTable("hr_attendance", {
  id: serial("id").primaryKey(),
  employeeId: integer("employee_id").notNull(),
  date: text("date").notNull(), // YYYY-MM-DD
  latitude:doublePrecision("latitude"), longitude:doublePrecision("longitude"),
  checkIn: text("check_in"), // HH:mm
  checkOut: text("check_out"), // HH:mm
  workLocation: text("work_location").default("HQ_OFFICE").notNull(), // HQ_OFFICE | PROJECT_SITE | CLIENT_VIEWING | REMOTE
  siteName: text("site_name"), // e.g., "Mivida New Cairo Site Visit"
  status: text("status").default("PRESENT").notNull(), // PRESENT | LATE | ABSENT | SITE_VISIT | HALF_DAY | INCOMPLETE_CHECKOUT
  hoursWorked: numeric("hours_worked", { precision: 5, scale: 2 }).default("0.00").notNull(),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ---- HR Leave Requests ----
export const hrLeaveRequests = pgTable("hr_leave_requests", {
  id: serial("id").primaryKey(),
  employeeId: integer("employee_id").notNull(),
  leaveType: text("leave_type").default("ANNUAL").notNull(), // ANNUAL | SICK | EMERGENCY | UNPAID
  startDate: text("start_date").notNull(), // YYYY-MM-DD
  endDate: text("end_date").notNull(), // YYYY-MM-DD
  daysCount: integer("days_count").default(1).notNull(),
  reason: text("reason").notNull(),
  status: text("status").default("PENDING").notNull(), // PENDING | APPROVED | REJECTED
  reviewedBy: text("reviewed_by"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ---- HR Monthly Payroll Runs ----
export const hrPayrollRuns = pgTable("hr_payroll_runs", {
  id: serial("id").primaryKey(),
  periodMonth: text("period_month").notNull().unique(), // e.g. "2026-11"
  periodLabel: text("period_label").notNull(), // e.g. "November 2026"
  status: text("status").default("DRAFT").notNull(), // DRAFT | APPROVED | PAID
  totalBase: numeric("total_base", { precision: 14, scale: 2 }).default("0.00").notNull(),
  totalAllowances: numeric("total_allowances", { precision: 14, scale: 2 }).default("0.00").notNull(),
  totalCommissions: numeric("total_commissions", { precision: 14, scale: 2 }).default("0.00").notNull(),
  totalDeductions: numeric("total_deductions", { precision: 14, scale: 2 }).default("0.00").notNull(),
  totalNetPayout: numeric("total_net_payout", { precision: 14, scale: 2 }).default("0.00").notNull(),
  employeeCount: integer("employee_count").default(0).notNull(),
  processedBy: text("processed_by"),
  approvedBy: text("approved_by"),
  approvedAt: timestamp("approved_at"),
  paidBy: text("paid_by"),
  paidAt: timestamp("paid_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ---- HR Individual Payslips ----
export const hrPayslips = pgTable("hr_payslips", {
  id: serial("id").primaryKey(),
  payrollRunId: integer("payroll_run_id").notNull(),
  employeeId: integer("employee_id").notNull(),
  periodMonth: text("period_month").notNull(),
  baseSalary: numeric("base_salary", { precision: 12, scale: 2 }).default("0.00").notNull(),
  allowances: numeric("allowances", { precision: 12, scale: 2 }).default("0.00").notNull(),
  salesCommission: numeric("sales_commission", { precision: 12, scale: 2 }).default("0.00").notNull(),
  bonuses: numeric("bonuses", { precision: 12, scale: 2 }).default("0.00").notNull(),
  taxDeduction: numeric("tax_deduction", { precision: 12, scale: 2 }).default("0.00").notNull(),
  insuranceDeduction: numeric("insurance_deduction", { precision: 12, scale: 2 }).default("0.00").notNull(),
  advancesDeduction: numeric("advances_deduction", { precision: 12, scale: 2 }).default("0.00").notNull(),
  absenceDeduction: numeric("absence_deduction", { precision: 12, scale: 2 }).default("0.00").notNull(),
  netSalary: numeric("net_salary", { precision: 12, scale: 2 }).default("0.00").notNull(),
  paymentStatus: text("payment_status").default("PENDING").notNull(), // PENDING | PAID
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ============================================================
// FINANCE & ACCOUNTING MODULE (Real Estate Deals, PDCs & Ledger)
// ============================================================

// ---- Real Estate Deal Contracts ----
export const financeContracts = pgTable("finance_contracts", {
  id: serial("id").primaryKey(),
  contractNo: text("contract_no").notNull().unique(),
  leadId: integer("lead_id"), // Optional link to business_requests.id
  clientName: text("client_name").notNull(),
  clientPhone: text("client_phone").notNull(),
  projectName: text("project_name").notNull(), // e.g., "Mivida New Cairo"
  unitCode: text("unit_code").notNull(), // e.g., "MV-V14"
  propertyType: text("property_type").notNull(), // Standalone Villa | Twin House | Apartment | Penthouse | Commercial | Chalet
  unitPrice: numeric("unit_price", { precision: 14, scale: 2 }).notNull(),
  downPayment: numeric("down_payment", { precision: 14, scale: 2 }).notNull(),
  installmentYears: integer("installment_years").default(5).notNull(),
  paymentPlan: text("payment_plan").default("QUARTERLY").notNull(), // QUARTERLY | MONTHLY | SEMI_ANNUAL | CASH
  brokerId: integer("broker_id"), // Links to hr_employees.id
  commissionRate: numeric("commission_rate", { precision: 5, scale: 2 }).default("2.50").notNull(),
  commissionAmount: numeric("commission_amount", { precision: 14, scale: 2 }).default("0.00").notNull(),
  status: text("status").default("CONTRACTED").notNull(), // RESERVED | CONTRACTED | DELIVERED | CANCELLED
  signedAt: text("signed_at").notNull(), // YYYY-MM-DD

  // SkyLux Deals Screen 7 Extensions
  unitId: integer("unit_id"),
  developerId: integer("developer_id"),
  areaName: text("area_name"),
  agentUserId: text("agent_user_id"),
  agentName: text("agent_name"),
  dealStage: text("deal_stage").default("RESERVED").notNull(), // OFFER_EOI | RESERVED | CONTRACT_SIGNED | COMMISSION_COLLECTED | CANCELLED
  eoiAmount: numeric("eoi_amount", { precision: 14, scale: 2 }).default("0.00").notNull(),
  reservationAmount: numeric("reservation_amount", { precision: 14, scale: 2 }).default("0.00").notNull(),
  agentSharePercent: numeric("agent_share_percent", { precision: 5, scale: 2 }).default("40.00").notNull(),
  documents: jsonb("documents").$type<{
    id: string;
    name: string;
    docType: string;
    url: string;
    uploadedAt: string;
  }[]>().default([]).notNull(),
  cancelReason: text("cancel_reason"),

  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ---- Installment Schedules & Post-Dated Cheques (PDCs) ----
export const financeInstallments = pgTable("finance_installments", {
  id: serial("id").primaryKey(),
  contractId: integer("contract_id").notNull(),
  installmentNo: integer("installment_no").notNull(),
  title: text("title").notNull(), // e.g., "Down Payment (10%)", "Q1 Installment"
  dueDate: text("due_date").notNull(), // YYYY-MM-DD
  amount: numeric("amount", { precision: 14, scale: 2 }).notNull(),
  paidAmount: numeric("paid_amount", { precision: 14, scale: 2 }).default("0.00").notNull(),
  paymentMethod: text("payment_method").default("PDC_CHEQUE").notNull(), // BANK_TRANSFER | PDC_CHEQUE | INSTAPAY | CASH
  chequeNumber: text("cheque_number"),
  pdcStatus: text("pdc_status").default("IN_HAND").notNull(), // NA | IN_HAND | DEPOSITED | CLEARED | BOUNCED
  status: text("status").default("UPCOMING").notNull(), // UPCOMING | DUE | PAID | OVERDUE
  paidAt: timestamp("paid_at"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ---- Broker Commission Accruals & Payouts ----
export const financeCommissions = pgTable("finance_commissions", {
  id: serial("id").primaryKey(),
  contractId: integer("contract_id").notNull(),
  employeeId: integer("employee_id").notNull(),
  dealValue: numeric("deal_value", { precision: 14, scale: 2 }).notNull(),
  ratePercent: numeric("rate_percent", { precision: 5, scale: 2 }).notNull(),
  commissionAmount: numeric("commission_amount", { precision: 14, scale: 2 }).notNull(),
  milestoneStage: text("milestone_stage").default("ON_CONTRACT").notNull(), // ON_BOOKING | ON_CONTRACT | ON_FIRST_INSTALLMENT
  status: text("status").default("ACCRUED").notNull(), // ACCRUED | APPROVED | PAID_IN_PAYROLL | PAID | CLAWBACK
  payrollRunId: integer("payroll_run_id"),
  approvedBy: text("approved_by"),
  approvedAt: timestamp("approved_at"),
  paidBy: text("paid_by"),
  paidAt: timestamp("paid_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ---- Property-Centric General Ledger & Expenses ----
export const financeTransactions = pgTable("finance_transactions", {
  id: serial("id").primaryKey(),
  referenceNo: text("reference_no").notNull().unique(),
  type: text("type").notNull(), // INCOME | EXPENSE
  category: text("category").notNull(), // DOWN_PAYMENT | INSTALLMENT_COLLECTION | BROKERAGE_FEE | COMMISSION_PAYOUT | PAYROLL | MARKETING_ADS | PROPERTY_PORTALS | OFFICE_OPERATIONS | LEGAL_FEES
  projectTag: text("project_tag"),
  unitTag: text("unit_tag"),
  description: text("description").notNull(),
  amount: numeric("amount", { precision: 14, scale: 2 }).notNull(),
  paymentMethod: text("payment_method").default("BANK_TRANSFER").notNull(),
  status: text("status").default("CLEARED").notNull(), // CLEARED | PENDING | RECONCILED
  transactionDate: text("transaction_date").notNull(), // YYYY-MM-DD
  createdBy: text("created_by"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ============================================================
// BROKERAGE INVENTORY: DEVELOPERS -> SECTORS -> APARTMENTS/UNITS
// ============================================================

export const reDevelopers = pgTable("re_developers", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  nameEn: text("name_en").notNull(),
  nameAr: text("name_ar").notNull(),
  logoInitials: text("logo_initials").default("RE").notNull(),
  locationEn: text("location_en").default("Madinaty, Future City & Wesal").notNull(),
  locationAr: text("location_ar").default("مدينتي، مدينة المستقبل ووصال").notNull(),
  coverImage: text("cover_image").notNull(),
  commissionRate: numeric("commission_rate", { precision: 5, scale: 2 }).default("2.50").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export interface SectorPaymentPlan {
  id: string;
  labelEn: string;
  labelAr: string;
  downPaymentPercent: number;
  years: number;
  frequency: "QUARTERLY" | "MONTHLY" | "SEMI_ANNUAL" | "CASH";
  discountPercent?: number;
}

export const reSectors = pgTable("re_sectors", {
  id: serial("id").primaryKey(),
  developerId: integer("developer_id").notNull(),
  nameEn: text("name_en").notNull(),
  nameAr: text("name_ar").notNull(),
  coverImage: text("cover_image"),
  unitPrefix: text("unit_prefix").default("APT").notNull(),
  totalUnits: integer("total_units").default(12).notNull(),
  avgPrice: numeric("avg_price", { precision: 14, scale: 2 }).default("8500000.00").notNull(),
  avgAreaSqm: integer("avg_area_sqm").default(165).notNull(),
  paymentPlans: jsonb("payment_plans").$type<SectorPaymentPlan[]>().default([]).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const reUnits = pgTable("re_units", {
  id: serial("id").primaryKey(),
  developerId: integer("developer_id").notNull(),
  sectorId: integer("sector_id").notNull(),
  unitCode: text("unit_code").notNull(), // e.g., "B12-304"
  unitTitle: text("unit_title"), // e.g., "Apartment B12-304"
  areaName: text("area_name").default("Madinaty"), // Madinaty | Future City | Wesal
  unitType: text("unit_type").default("Apartment"), // Apartment | Garden unit | Villa | Townhouse
  bedrooms: integer("bedrooms").default(3),
  deliveryYear: text("delivery_year").default("2028"),
  paymentPlanSummary: text("payment_plan_summary").default("10% down, 8 years"),
  photos: jsonb("photos").$type<string[]>().default([]),
  holdUntil: timestamp("hold_until",{withTimezone:true}),
  holdBy:text("hold_by"),
  floorPlanUrl: text("floor_plan_url"),
  reservedForLeadId: integer("reserved_for_lead_id"),
  unitNumber: integer("unit_number").notNull(),
  floor: integer("floor").default(1).notNull(),
  areaSqm: integer("area_sqm").default(165).notNull(),
  price: numeric("price", { precision: 14, scale: 2 }).default("7200000.00").notNull(),
  status: text("status").default("AVAILABLE").notNull(), // AVAILABLE | RESERVED | SOLD
  buyerName: text("buyer_name"),
  selectedPaymentPlan: text("selected_payment_plan"),
  soldByUserId: text("sold_by_user_id"),
  soldByName: text("sold_by_name"),
  soldAt: timestamp("sold_at"),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// ============================================================
// SKYLUX CRM PROTOTYPE TABLES: TASKS, CAMPAIGNS & SETTINGS
// ============================================================

export const crmTasks = pgTable("crm_tasks", {
  id: serial("id").primaryKey(),
  leadId: integer("lead_id"),
  leadName: text("lead_name").notNull(),
  leadPhone: text("lead_phone"),
  area: text("area"),
  assignedTo: text("assigned_to"),
  assignedName: text("assigned_name"),
  taskType: text("task_type").default("CALL").notNull(), // CALL | SITE_VISIT | WHATSAPP | REMINDER
  title: text("title").notNull(), // e.g. "Call Ahmed Samir" | "Site visit"
  subtitle: text("subtitle"), // e.g. "Madinaty · send 2 more units"
  dueAt: timestamp("due_at").notNull(),
  status: text("status").default("OPEN").notNull(), // OPEN | DONE
  outcome: text("outcome"),
  nextStepNote: text("next_step_note"),
  rescheduleCount: integer("reschedule_count").default(0).notNull(),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const crmCampaigns = pgTable("crm_campaigns", {
  id: serial("id").primaryKey(),
  nameEn: text("name_en").notNull(),
  nameAr: text("name_ar").notNull(),
  source: text("source").default("META_AD").notNull(), // META_AD | WEBSITE | WHATSAPP | PHONE_CALL
  area: text("area").default("Madinaty").notNull(),
  leadsCount: integer("leads_count").default(0).notNull(),
  costPerLeadEgp: numeric("cost_per_lead_egp", { precision: 10, scale: 2 }).default("95.00").notNull(),
  dealsCount: integer("deals_count").default(0).notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export interface SkyLuxWhatsappTemplate {
  id: string;
  titleEn: string;
  titleAr: string;
  bodyEn: string;
  bodyAr: string;
}

export interface SkyLuxLostReason {
  id: string;
  labelEn: string;
  labelAr: string;
}

export const skyluxSettings = pgTable("skylux_settings", {
  id: text("id").primaryKey().default("default"),
  roundRobinEnabled: boolean("round_robin_enabled").default(true).notNull(),
  roundRobinOrder: jsonb("round_robin_order").$type<string[]>().default([]).notNull(),
  roundRobinIndex: integer("round_robin_index").default(0).notNull(),
  skipAgentsOnLeave: boolean("skip_agents_on_leave").default(true).notNull(),
  autoReassignEnabled: boolean("auto_reassign_enabled").default(true).notNull(),
  autoReassignMinutes: integer("auto_reassign_minutes").default(30).notNull(),
  defaultAgentSharePercent: numeric("default_agent_share_percent", { precision: 5, scale: 2 }).default("40.00").notNull(),
  lostReasons: jsonb("lost_reasons").$type<SkyLuxLostReason[]>().default([]).notNull(),
  whatsappTemplates: jsonb("whatsapp_templates").$type<SkyLuxWhatsappTemplate[]>().default([]).notNull(),
  stageLabels: jsonb("stage_labels").$type<Record<string, { en: string; ar: string }>>().default({}).notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});


export const dealReviews=pgTable("deal_reviews",{
  id:serial("id").primaryKey(),
  contractId:integer("contract_id").notNull().references(()=>financeContracts.id),
  requestedBy:text("requested_by").notNull(),
  assignedAgent:text("assigned_agent"),
  kind:text("kind").notNull(),
  reason:text("reason").notNull(),
  previousPrice:numeric("previous_price",{precision:16,scale:2}).notNull(),
  proposedPrice:numeric("proposed_price",{precision:16,scale:2}),
  previousStage:text("previous_stage").notNull(),
  status:text("status").notNull().default("PENDING"),
  reviewedBy:text("reviewed_by"),
  reviewedAt:timestamp("reviewed_at"),
  createdAt:timestamp("created_at").notNull().defaultNow()
});
