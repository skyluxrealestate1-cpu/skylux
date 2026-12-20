# START UP — Enterprise Bilingual CRM Platform
> **Standalone Extraction Version (crm-demo)**  
> High-Availability Bilingual (Arabic / English) Customer Relationship Management, Omnichannel Intake, Business Intelligence, and Disaster Recovery Platform.

---

## 📋 Table of Contents
1. [Executive Summary & Platform Scope](#1-executive-summary--platform-scope)
2. [Architectural Overview & Tech Stack](#2-architectural-overview--tech-stack)
3. [Complete Directory & Component Manifest](#3-complete-directory--component-manifest)
4. [Database Architecture & Schema Reference](#4-database-architecture--schema-reference)
5. [Database Queries Engine (11 Query Modules)](#5-database-queries-engine-11-query-modules)
6. [Server Actions & Business Logic Layer](#6-server-actions--business-logic-layer)
7. [Omnichannel Lead Intake Pipeline](#7-omnichannel-lead-intake-pipeline)
8. [Lead Lifecycle, Multi-Sort & Duplicate Detection](#8-lead-lifecycle-multi-sort--duplicate-detection)
9. [Section-Attached Internal Notes Engine](#9-section-attached-internal-notes-engine)
10. [Enterprise Business Intelligence & Analytics](#10-enterprise-business-intelligence--analytics)
11. [Audit Trail & Compliance Engine](#11-audit-trail--compliance-engine)
12. [Real-time Notification Alert Stream](#12-real-time-notification-alert-stream)
13. [Staff Directory & RBAC Security Matrix](#13-staff-directory--rbac-security-matrix)
14. [Office Spaces & Real Estate CMS](#14-office-spaces--real-estate-cms)
15. [Dynamic Site Settings & Communications](#15-dynamic-site-settings--communications)
16. [Cryptographic Disaster Recovery & Automated Backups](#16-cryptographic-disaster-recovery--automated-backups)
17. [Platform Licensing & Graceful Lockout System](#17-platform-licensing--graceful-lockout-system)
18. [Quickstart, Seeding & Deployment Guide](#18-quickstart-seeding--deployment-guide)

---

## 1. Executive Summary & Platform Scope

The **START UP Enterprise CRM** is a dedicated, production-grade enterprise platform engineered to power the entire operational lifecycle of business setup services, GAFI company registration, tax advisory, virtual office leasing, and corporate branding in Cairo, Egypt.

### Core Value Propositions:
- **100% Bilingual Native Experience**: Bidirectional (RTL / LTR) design dynamically switching between Arabic (`Dialogue ME`, `Noto Sans Arabic`, `IBM Plex Sans Arabic`) and English (`Inter`).
- **Omnichannel Lead Intake**: Automated ingestion across public 6-step business onboarding wizards, contact forms, interactive service modals, WhatsApp Cloud API chatbots, and Meta Facebook Messenger.
- **Granular Role-Based Access Control (RBAC)**: Multi-tiered access (`DEV_ADMIN`, `SUPER_ADMIN`, `ADMIN`) with 17+ granular permission flags, ensuring sales reps only see their assigned leads while administrators maintain holistic oversight.
- **Data Integrity & Auditability**: Every status change, assignment, note addition, and configuration tweak is immutably logged with timestamp, user ID, and diff metadata.
- **Disaster Recovery**: Automated daily Gzip snapshots, manual pre-release snapshots, and SHA-256 verified rollback mechanisms.

---

## 2. Architectural Overview & Tech Stack

```
 ┌────────────────────────────────────────────────────────────────────────┐
 │                      PRESENTATION LAYER (Next.js 16)                   │
 │   App Router • Tailwind CSS 4 • Bilingual Contexts • Recharts Telemetry │
 └───────────────────────────────────┬────────────────────────────────────┘
                                     │
 ┌───────────────────────────────────▼────────────────────────────────────┐
 │                     SERVER ACTIONS & SECURITY GATES                    │
 │   RBAC Verification • Audit Logging • Real-Time Notification Dispatch  │
 └───────────────────────────────────┬────────────────────────────────────┘
                                     │
 ┌───────────────────────────────────▼────────────────────────────────────┐
 │                     DATA ACCESS LAYER (Drizzle ORM)                    │
 │   11 Schema Modules • Strict PostgreSQL Types • Connection Pooling     │
 └───────────────────────────────────┬────────────────────────────────────┘
                                     │
 ┌───────────────────────────────────▼────────────────────────────────────┐
 │                  PERSISTENCE & EXTERNAL INTEGRATIONS                   │
 │   PostgreSQL • Supabase Auth • Resend Email API • Meta Webhook APIs    │
 └────────────────────────────────────────────────────────────────────────┘
```

### Technology Highlights:
- **Framework**: Next.js 16 (App Router, Server Components & Server Actions)
- **Language**: TypeScript 5.9 (Strict Type Safety)
- **Database ORM**: Drizzle ORM 0.45 over PostgreSQL (`node-postgres` with pooled SSL handling)
- **Authentication**: Dual-layer architecture combining Supabase Auth (OAuth Google & Session Cookies) and Better-Auth credential management
- **Visuals & Charts**: Recharts 3.10 with custom dark/light theme palettes
- **Exports**: jsPDF for dynamic executive PDF generation, XLSX for structured spreadsheet extraction

---

## 3. Complete Directory & Component Manifest

```
crm-demo/
├── .env.example                       # Reference environment variables
├── package.json                       # Standalone dependencies & scripts
├── tsconfig.json                      # Strict TypeScript compiler options
├── next.config.ts                     # Next.js runtime configuration
├── postcss.config.mjs                 # PostCSS Tailwind 4 configuration
├── CRM_ENTERPRISE_MANUAL.pdf          # Full Generated 15+ Page Executive PDF Manual
├── public/                            # Logos, favicons, branding assets
├── scripts/
│   └── generate-crm-manual-pdf.ts     # Automated PDF compiler script
└── src/
    ├── app/
    │   ├── layout.tsx                 # Root HTML shell with Theme & Language providers
    │   ├── page.tsx                   # Interactive CRM Launchpad Home
    │   ├── globals.css                # CSS variables, dark/light themes, custom typography
    │   ├── admin-actions.ts           # Central server actions (status, assignment, notes, admins)
    │   ├── notification-actions.ts    # Polling & notification state management actions
    │   ├── api/
    │   │   ├── auth/                  # Better-auth and authentication handlers
    │   │   ├── cron/backup/           # Daily automated database backup cron endpoint
    │   │   ├── webhooks/              # Inbound WhatsApp & Meta Messenger chatbot intake
    │   │   ├── offices/               # Public office spaces REST endpoint
    │   │   └── settings/              # Public contact configuration REST endpoint
    │   └── admin/
    │       ├── layout.tsx             # Admin shell (Sidebar, Topbar, Mobile Nav, Lockout)
    │       ├── page.tsx               # Executive Dashboard (KPIs & Recent Activities)
    │       ├── leads/
    │       │   ├── page.tsx           # Lead List (Filters, Multi-sort, Pagination, Duplicates)
    │       │   └── [id]/page.tsx      # Deep Lead Profile (Section notes, timeline, workflow)
    │       ├── analytics/
    │       │   └── page.tsx           # BI Command Center & Executive Presentation mode
    │       ├── audits/
    │       │   └── page.tsx           # Audit Trail Log Explorer with JSON inspector
    │       ├── notifications/
    │       │   └── page.tsx           # Alert Stream, unread management & audit log
    │       ├── admins/
    │       │   └── page.tsx           # Staff directory, role manager, user deactivator
    │       ├── offices/
    │       │   └── page.tsx           # Office space catalog CMS & image galleries
    │       ├── contacts/
    │       │   └── page.tsx           # Inbound contact form inquiry inbox
    │       ├── settings/
    │       │   ├── page.tsx           # Site settings & Disaster recovery dashboard
    │       │   └── backup-actions.ts  # Cryptographic backup creation & restore actions
    │       ├── subscription/
    │       │   └── page.tsx           # Dev Admin licensing & lockout countdown controls
    │       └── login/
    │           └── page.tsx           # Bilingual admin sign-in & lockout screen
    ├── components/
    │   ├── LanguageContext.tsx        # Arabic / English state, dir="rtl"/"ltr", persistence
    │   ├── ThemeContext.tsx           # Dark / Light theme tokens, data-theme switcher
    │   └── admin/
    │       ├── AdminSidebar.tsx       # Desktop navigation with role-aware items
    │       ├── AdminTopbar.tsx        # Top status bar, language toggle, notification bell
    │       ├── AdminMobileBottomNav.tsx # Mobile navigation bar with quick shortcuts
    │       ├── LeadsListClient.tsx    # Interactive lead grid with multi-selection & sorting
    │       ├── LeadsFilterBar.tsx     # Filter dropdowns (status, priority, source, follow-up)
    │       ├── LeadsSortBuilder.tsx   # Multi-level priority sort engine
    │       ├── LeadDetailClient.tsx   # Complete lead profile viewer and editor
    │       ├── SectionNotesBox.tsx    # Dedicated internal notes box attached to form sections
    │       ├── NotesTimeline.tsx      # Chronological internal notes feed
    │       ├── ActivityTimeline.tsx   # Chronological immutable audit event feed
    │       ├── AuditsTable.tsx        # Enterprise audit trail table
    │       ├── AuditDetailModal.tsx   # JSON metadata inspection modal
    │       ├── NotificationBell.tsx   # Topbar bell with live badge and popover dropdown
    │       ├── CreateLeadModal.tsx    # Comprehensive modal for manual lead entry
    │       ├── CreateAdminModal.tsx   # Admin user invitation & Supabase account provisioner
    │       ├── UpdateAdminPasswordModal.tsx # Super admin password override modal
    │       ├── OfficesTable.tsx       # Office catalog table with drag/sort order
    │       ├── OfficeModalForm.tsx    # Bilingual office creator/editor with image uploads
    │       ├── LockoutScreen.tsx      # Emergency system subscription lockout screen
    │       ├── LockoutWarningBanner.tsx # Grace period warning countdown banner
    │       ├── DeactivatedScreen.tsx  # Suspended staff account notice
    │       ├── analytics/             # 15 Advanced Telemetry & Charting Components
    │       └── settings/              # Backup & Restore UI, Snapshot verification modals
    ├── db/
    │   ├── schema.ts                  # All 11 Drizzle PostgreSQL tables
    │   ├── index.ts                   # Pooled node-postgres connection provider
    │   ├── seed-demo-data.ts          # Realistic demo dataset generator (leads, staff, notes)
    │   └── queries/                   # 11 Dedicated Database Access Modules
    ├── lib/
    │   ├── auth/                      # Permissions RBAC, Supabase server/browser clients
    │   ├── backup/                    # Gzip compression, SHA-256 hashing, JSON dump engine
    │   ├── email/                     # Resend API email templates for leads & staff invites
    │   ├── security/                  # In-memory IP rate limiter for login protection
    │   ├── exportPdf.ts               # Lead profile & catalog client-side PDF renderer
    │   ├── exportExcel.ts             # Raw spreadsheet data exporter
    │   ├── lead-sort.ts               # Multi-column sort rule parser and SQL builder
    │   ├── translate-lead.ts          # Bilingual status, priority, and source label dictionaries
    │   └── request-id.ts              # Human-readable request ID generator (e.g. REQ-2026-XXXX)
    └── types/
        └── index.ts                   # Universal TypeScript interfaces, enums, and unions
```

---

## 4. Database Architecture & Schema Reference

The platform utilizes 11 relational tables defined in `src/db/schema.ts`:

### 1. `business_requests` (Leads Master Table)
Stores incoming requests from all channels with deep operational fields:
- `id` (serial primary key), `requestId` (text unique, e.g. `REQ-2026-9041`)
- **Customer Identity**: `name`, `phone`, `secondaryPhone`, `email`, `whatsapp`
- **Business Details**: `companyName`, `industry`, `businessType`, `isEstablished` (`YES` | `NO` | `NOT_SURE`)
- **Service Specs**: `services` (jsonb array of selected service IDs)
- **Workspace Specs**: `spaceRequirement`, `workspaceDescription`
- **Brand Specs**: `brandStyles` (jsonb array), `brandVision`, `brandRequirements` (jsonb array)
- **Operational CRM**: `source` (`6_STEP_FORM`, `CONTACT_FORM`, `WHATSAPP`, `FACEBOOK`, `INSTAGRAM`, `ADMIN_CREATED`), `status` (`NEW`, `CONTACTED`, `IN_PROGRESS`, `COMPLETED`, `CANCELLED`, `ON_HOLD`), `priority` (`LOW`, `NORMAL`, `HIGH`, `URGENT`), `assignedTo` (references `user.id`), `assignedAt` (timestamp), `allowPreviousProgress` (boolean, controls privacy upon reassignment), `followUpAt` (timestamp for reminder scheduling), `emailSent` (boolean).

### 2. `lead_notes` (Internal Contextual Notes)
Internal team comments attached to leads:
- `id`, `leadId`, `adminId`
- `section`: Nullable string tagging the note to a specific form block (`CUSTOMER_PROFILE`, `BUSINESS_ENTITY`, `SERVICES`, `WORKSPACE`, `BRAND`, `ADDITIONAL`, or `null` for General).
- `content` (text), `createdAt`, `updatedAt`

### 3. `activity_logs` (Immutable Audit Trail)
Chronological record of every mutation on the platform:
- `id`, `adminId`, `leadId`, `action` (e.g. `lead.status_changed`, `lead.assigned`), `metadata` (jsonb details of before/after state), `createdAt`

### 4. `user`, `session`, `account`, `verification` (RBAC & Auth)
User identity and credentials:
- `user.id`, `user.email`, `user.name`, `user.role` (`DEV_ADMIN` | `SUPER_ADMIN` | `ADMIN`), `user.permissions` (jsonb array of permission strings), `user.isActive` (boolean account enablement flag)

### 5. `notifications` (CRM Alert Stream)
Targeted notifications for team members:
- `id`, `userId` (recipient), `actorId` (initiator), `leadId`, `type` (`LEAD_CREATED`, `LEAD_ASSIGNED`, `STATUS_CHANGED`, `PRIORITY_CHANGED`, `NOTE_ADDED`, `FOLLOW_UP`), bilingual titles and messages (`titleEn`, `titleAr`, `messageEn`, `messageAr`), `link`, `isRead`, `readAt`, `isDeleted`.

### 6. `offices` (Physical Catalog CMS)
Managed physical workspace inventory:
- `id`, `slug`, bilingual titles (`titleEn`, `titleAr`), bilingual descriptions, `coverImage`, `galleryImages` (jsonb array of Supabase storage URLs), bilingual feature bullet lists (`featuresEn`, `featuresAr`), `sortOrder`, `isPublished`.

### 7. `site_settings` (Dynamic Communications)
Company-wide public contact endpoints:
- `phone1`, `phone2`, `whatsapp1`, `whatsapp2`, `floatingWhatsapp`, `email`, bilingual physical addresses, Google Maps embed & direct URLs, social media links (TikTok, Instagram, Facebook, LinkedIn, YouTube).

### 8. `database_backups` (Disaster Recovery Ledger)
Snapshot registry:
- `filename`, `storagePath`, `fileSizeBytes`, `backupType` (`AUTOMATED_DAILY` | `MANUAL_SUPERADMIN` | `PRE_RESTORE_SAFETY`), `status`, `tablesIncluded`, `recordCounts` (jsonb), `checksum` (SHA-256), `createdBy`, `restoredAt`, `restoredBy`.

### 9. `meta_chat_sessions` (Conversational Lead Intake)
Multi-step conversational state machine for WhatsApp and Messenger bots:
- `channel` (`WHATSAPP` | `FACEBOOK`), `externalUserId` (phone or PSID), `currentStep` (`NAME`, `COMPANY`, `SERVICE`, `NOTES`, `COMPLETED`), `collectedData` (jsonb), `lastInteraction`.

### 10. `system_subscription` (Platform Licensing & Lockout)
Platform infrastructure and renewal management:
- `isLocked`, `lockAt`, `gracePeriodHours`, `amount`, `currency`, bilingual payment instructions and warning banners, Instapay / IBAN details.

### 11. `contact_messages` (Inbound Contact Form Messages)
Inbound contact inquiries from the public website contact form.

---

## 5. Database Queries Engine (11 Query Modules)

Located in `src/db/queries/`:
1. **`business-requests.ts`**: Complete CRUD, advanced pagination, multi-sort SQL generation, duplicate phone number detection maps (`getDuplicateLeadsMapForLeads`), and lead count metrics.
2. **`notes.ts`**: Insertion, section filtering, retrieval with author joins, and deletion.
3. **`activity.ts`**: Activity logger, recent activity feed retrieval scoped by user role or lead ID.
4. **`admins.ts`**: Admin listing, user detail retrieval, updating roles/permissions, cascade account deletion.
5. **`analytics.ts`**: Deep SQL aggregation for KPIs, completion rates, 90-day volume trends, intake heatmaps by hour/day, staff performance leaderboards, and stale lead identification.
6. **`backups.ts`**: Backup catalog listing, backup insertion, and restore logging.
7. **`notifications.ts`**: Dispatcher with Super Admin broadcast routing, unread counts, soft deletion, and audit logging.
8. **`offices.ts`**: Office CRUD, reordering, and publishing toggles.
9. **`settings.ts`**: Site settings singleton fetch and update.
10. **`subscription.ts`**: System lock status verification and license updates.
11. **`contacts.ts`**: Contact message ingestion and listing.

---

## 6. Server Actions & Business Logic Layer

Next.js Server Actions enforce authentication, verify permissions, execute mutations, log activity, and dispatch notifications in a single transaction:

```typescript
// Typical Server Action Pattern in src/app/admin-actions.ts:
export async function updateLeadStatusAction(leadId: number, status: LeadStatus) {
  // 1. Permission & Auth Verification
  const { user } = await requirePermission("leads.change_status");
  
  // 2. Ownership Scope Check (Regular admins only touch assigned leads)
  if (user.role !== "SUPER_ADMIN" && user.role !== "DEV_ADMIN" && lead.assignedTo !== user.id) {
    return { success: false, error: "Unauthorized: You can only modify assigned leads." };
  }

  // 3. Database Mutation
  await changeBusinessRequestStatus(leadId, status);

  // 4. Immutable Audit Logging
  await logActivity({ adminId: user.id, leadId, action: "lead.status_changed", metadata: { from: oldStatus, to: status } });

  // 5. Bilingual Real-time Notification Broadcast
  await dispatchNotification({
    type: "STATUS_CHANGED",
    leadId,
    actorId: user.id,
    targetUserIds: lead.assignedTo ? [lead.assignedTo] : [],
    titleEn: "Status Updated",
    titleAr: "تم تحديث مرحلة العميل",
    messageEn: `${user.name} changed status to ${status}`,
    messageAr: `قام ${user.name} بتحديث مرحلة العميل إلى ${translateLeadStatus(status, true)}`,
    link: `/admin/leads/${leadId}`,
    includeSuperAdmins: true
  });

  // 6. Next.js Cache Invalidation
  revalidatePath(`/admin/leads/${leadId}`);
  return { success: true };
}
```

---

## 7. Omnichannel Lead Intake Pipeline

Leads are captured from five distinct touchpoints into a unified schema:
1. **6-Step Public Onboarding Wizard**: Collects comprehensive business profile, GAFI setup desires, tax incentives, office preferences, and brand vision.
2. **Contact Form**: Direct inquiries mapped into `contact_messages` and actionable CRM leads.
3. **Interactive Service Modals**: Quick inquiries generated directly from service showcase cards.
4. **WhatsApp Cloud API Chatbot**: Automated conversational state machine (`meta_chat_sessions`) collecting name, company, and service requirement via WhatsApp.
5. **Admin Manual Intake**: Internal modal (`CreateLeadModal.tsx`) allowing staff to log walk-in or phone inquiries.

---

## 8. Lead Lifecycle, Multi-Sort & Duplicate Detection

### Status Pipeline:
- `NEW`: Ingested, uncontacted lead.
- `CONTACTED`: Sales rep has initiated communication via Phone or WhatsApp.
- `IN_PROGRESS`: Legal consultation, GAFI document collection, or office viewing in progress.
- `COMPLETED`: Client signed, company formed, or office leased.
- `ON_HOLD`: Client awaiting funding or external permits.
- `CANCELLED`: Unresponsive or cancelled inquiry.

### Multi-Column Sort Builder (`src/lib/lead-sort.ts`):
Admins can build chained sorting criteria (e.g., *Sort by Priority DESC, then by Created Date ASC, then by Status*). Rules are serialized to URL query strings for instant sharing and bookmarking.

### Phone Duplicate Detection:
The CRM cross-references incoming primary and secondary phone numbers against existing leads. A prominent amber warning badge appears on duplicate records, allowing sales reps to see past interactions and prevent double-calling.

---

## 9. Section-Attached Internal Notes Engine

Unlike standard flat CRM comment fields, the START UP CRM allows internal notes to be anchored to specific domain sections of the lead record:
- **Customer Contact Profile**: Private notes on client responsiveness or preferred meeting hours.
- **Business Entity**: Legal feedback on proposed company structures (e.g. LLC vs OPC).
- **Requested Services**: Specific customization requests for tax exemptions or permits.
- **Workspace & Office Needs**: Headcount changes or custom furniture requests.
- **Brand & Digital Identity**: Notes on logo preferences and color palettes.
- **General Notes**: General comments visible in the unified timeline.

*Privacy on Reassignment*: When a Super Admin reassigns a lead to a new representative, they can toggle `allowPreviousProgress: false` to start the new specialist fresh, hiding historical internal staff notes while keeping client details intact.

---

## 10. Enterprise Business Intelligence & Analytics

Located at `/admin/analytics`, featuring two distinct viewing modes:
1. **Command Center Mode**: Operational view for daily pipeline management, urgent bottlenecks, and unassigned leads.
2. **Executive Report Mode**: Clean, presentation-ready layout optimized for board meetings and stakeholder reviews.

### 9 Core KPI Tiles:
- Total Leads Volume & Week-over-Week Delta
- Conversion & Completion Rate (%)
- Active Pipeline Count
- Average Days to Close a Deal
- New Leads Arriving This Week
- High & Urgent Priority Ratio
- Unassigned Leads Backlog Count
- Weekly Performance Trends

### Telemetry Visualizations:
- **Lead Volume Trend**: Area chart showing daily intake versus closed deals over 7, 30, or 90 days.
- **Status Funnel**: Conversion drop-off from `NEW` to `COMPLETED`.
- **Priority Distribution Matrix**: Stacked bar chart showing urgency breakdown across stages.
- **Omnichannel Source Donut**: Traffic breakdown (6-Step Form, WhatsApp, Facebook, Contact Form).
- **Intake Heatmap Grid**: Day-of-Week (Sun-Sat) by Hour-of-Day (0-23) matrix revealing peak customer inquiry windows.
- **Stale Leads Stuck Tracker**: Identifies leads in progress with no update for over 14 days.
- **Staff Performance Leaderboard**: Conversion rates, total closed deals, and average days-to-close per sales specialist.

---

## 11. Audit Trail & Compliance Engine

Located at `/admin/audits`:
- Every administrative action is recorded in `activity_logs`.
- Filterable by date range, action type, admin actor, and specific lead ID.
- **Deep JSON Inspector**: `AuditDetailModal.tsx` allows Super Admins to inspect the exact payload, including previous values and updated values, providing undeniable accountability.

---

## 12. Real-time Notification Alert Stream

Located at `/admin/notifications` and via the Topbar Bell:
- **Live Polling**: Client polls unread count every 30 seconds.
- **Targeted Delivery**: Direct alerts to assigned specialists when leads are assigned or updated.
- **Super Admin Broadcast**: Critical events (lead creation, staff deletion, system warnings) automatically copy Super Admins.
- **Soft Deletion & Audit**: Team members can dismiss notifications from their personal inbox while Super Admins retain an un-deletable audit stream.

---

## 13. Staff Directory & RBAC Security Matrix

Located at `/admin/admins`:
- **Role Hierarchy**:
  - `DEV_ADMIN`: Full system control, disaster recovery backups, platform licensing, code-level access. Immune to deactivation by Super Admins.
  - `SUPER_ADMIN`: Team management, lead assignment, staff deletion, site settings, global analytics.
  - `ADMIN`: Operational sales/legal specialist. Bound to assigned leads, status updates, and note additions.
- **17+ Granular Permissions**: Including `leads.view`, `leads.update`, `leads.delete`, `leads.assign`, `leads.change_status`, `leads.change_priority`, `leads.add_notes`, `admins.manage_permissions`, and `settings.update`.
- **Instant Deactivation**: Super Admins can deactivate compromised or departed staff accounts instantly, immediately revoking active sessions.

---

## 14. Office Spaces & Real Estate CMS

Located at `/admin/offices`:
- Digital inventory manager for physical coworking desks, executive suites, and boardrooms on El Tayaran Street, Nasr City.
- Bilingual titles, descriptions, and feature checklists.
- High-resolution gallery management linked with Supabase Storage.
- Live drag/sort order index and one-click publishing toggles.

---

## 15. Dynamic Site Settings & Communications

Located at `/admin/settings`:
- Live configuration of primary and secondary phone numbers, WhatsApp click-to-chat numbers, and emergency contacts.
- Google Maps embed URLs and direct navigation links.
- Social media profiles (TikTok, Instagram, Facebook, LinkedIn, YouTube).
- Infrastructure connectivity health diagnostics (PostgreSQL latency, Resend email status, Auth secret validation).

---

## 16. Cryptographic Disaster Recovery & Automated Backups

Located at `/admin/settings?tab=backups` (Restricted to `DEV_ADMIN`):
- **Automated Daily Snapshots**: Triggered via Vercel Cron at `/api/cron/backup` with bearer token authentication.
- **Cryptographic Checksums**: Every backup file generates a SHA-256 hash verifying data integrity before any restore attempt.
- **Pre-Restore Safety Snapshot**: Before applying any historical restore, the engine automatically creates a temporary recovery checkpoint of current live data.
- **Gzip Compressed JSON**: Complete portable dump of all 11 tables with record count audits.

---

## 17. Platform Licensing & Graceful Lockout System

Located at `/admin/subscription` (Dev Admin Managed):
- Enables developer administrators to schedule infrastructure renewal dates.
- **Grace Period Banners**: Displays a subtle countdown warning banner (`LockoutWarningBanner.tsx`) to staff when renewal is within 48 hours.
- **Emergency Lockout Screen**: When locked, non-dev admins are blocked by `LockoutScreen.tsx`, displaying renewal details, Instapay coordinates, and bank IBAN transfer info.
- **Dev Stealth Mode**: Dev Admins bypass the lockout screen to maintain platform availability and resolve issues.

---

## 18. Quickstart, Seeding & Deployment Guide

### Prerequisites:
- Node.js 18+ or 20+
- PostgreSQL database (Local, Supabase, Neon, or Railway)

### 1. Installation:
```bash
# Navigate to crm-demo folder
cd crm-demo

# Install dependencies
npm install
```

### 2. Configure Environment:
```bash
# Copy example environment configuration
cp .env.example .env.local

# Edit .env.local with your PostgreSQL and Supabase credentials
```

### 3. Seed Realistic Demo Data:
```bash
# Populate all 11 tables with 25+ leads, admins, notes, offices, and settings
npm run db:seed
```

### 4. Run Development Server:
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) to view the interactive CRM Launchpad, or visit [http://localhost:3000/admin](http://localhost:3000/admin) to explore the CRM directly!

### 5. Generate / Refresh PDF Manual:
```bash
npm run generate-pdf
```
Compiles the comprehensive `CRM_ENTERPRISE_MANUAL.pdf` documentation document into `crm-demo/` and `public/`.

---

© 2026 START UP Business Infrastructure • Enterprise Bilingual CRM Engine.
