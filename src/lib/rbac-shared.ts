// ============================================================
// Client- & Server-Safe SkyLux 6-Role RBAC Definitions
// Roles: ADMIN | MANAGER | SALES | AGENT | HR | FINANCE
// ============================================================
import type { AdminRole, Permission, SkyLuxRole } from "@/types";
import { ALL_PERMISSIONS } from "@/types";

export const DEMO_ALLOWED_EMAILS = [
  "admin@enterprise-demo.com",
  "manager@enterprise-demo.com",
  "sales@enterprise-demo.com",
  "operations@enterprise-demo.com",
  "agent@enterprise-demo.com",
  "hr@enterprise-demo.com",
  "finance@enterprise-demo.com",
] as const;

export function normalizeSkyLuxRole(role: string | undefined | null): SkyLuxRole {
  const upper = (role || "SALES").toUpperCase().trim();
  if (upper === "SUPER_ADMIN" || upper === "DEV_ADMIN" || upper === "ADMIN") {
    return "ADMIN";
  }
  if (upper === "MANAGER") return "MANAGER";
  if (upper === "SALES") return "SALES";
  if (upper === "AGENT") return "AGENT";
  if (upper === "HR") return "HR";
  if (upper === "FINANCE") return "FINANCE";
  return "SALES";
}

export function getRoleLabel(role: string | undefined | null, isAr: boolean): string {
  if (role === "DEV_ADMIN") return isAr ? "المالك / المطور" : "Owner / Dev";
  const norm = normalizeSkyLuxRole(role);
  switch (norm) {
    case "ADMIN":
      return isAr ? "المدير العام" : "General Admin";
    case "MANAGER":
      return isAr ? "مدير المبيعات" : "Sales Manager";
    case "SALES":
      return isAr ? "مبيعات داخلي" : "In-House Sales";
    case "AGENT":
      return isAr ? "وسيط خارجي" : "External Broker";
    case "HR":
      return isAr ? "الموارد البشرية" : "HR";
    case "FINANCE":
      return isAr ? "المالية" : "Finance";
  }
}

export function getRoleDefaultPermissions(role: AdminRole | string): Permission[] {
  const norm = normalizeSkyLuxRole(role);
  switch (norm) {
    case "ADMIN":
      return [...ALL_PERMISSIONS];
    case "MANAGER":
      return [
        "leads.view",
        "leads.create",
        "leads.update",
        "leads.assign",
        "leads.change_status",
        "leads.change_priority",
        "leads.add_notes",
        "analytics.view",
        "units.view",
        "units.manage",
        "deals.view",
        "deals.manage",
        "deals.approve",
        "commissions.view",
        "hr.view",
        "export.execute",
      ];
    case "SALES":
      return [
        "leads.view",
        "leads.create",
        "leads.update",
        "leads.change_status",
        "leads.change_priority",
        "leads.add_notes",
        "analytics.view",
        "units.view",
        "deals.view",
        "deals.manage",
        "commissions.view",
        "hr.view",
      ];
    case "AGENT":
      return [
        "leads.view",
        "leads.create",
        "leads.add_notes",
        "units.view",
        "deals.view",
        "commissions.view",
      ];
    case "HR":
      return [
        "hr.view",
        "hr.manage",
        "payroll.prepare",
        "payroll.process",
        "commissions.view",
        "admins.view",
        "admins.create",
        "admins.update",
        "export.execute",
      ];
    case "FINANCE":
      return [
        "analytics.view",
        "units.view",
        "deals.view",
        "deals.payments",
        "finance.view",
        "finance.manage",
        "commissions.view",
        "commissions.disburse",
        "payroll.disburse",
        "export.execute",
      ];
  }
}

export function canAccessModule(
  role: string | undefined | null,
  moduleKey:
    | "dashboard"
    | "leads"
    | "analytics"
    | "units"
    | "deals"
    | "hr"
    | "finance"
    | "commissions"
    | "staff"
    | "audit"
    | "backups"
    | "settings"
): boolean {
  const norm = normalizeSkyLuxRole(role);
  switch (moduleKey) {
    case "dashboard":
      return true;
    case "leads":
      return ["ADMIN", "MANAGER", "SALES", "AGENT"].includes(norm);
    case "analytics":
      return ["ADMIN", "MANAGER", "SALES", "FINANCE"].includes(norm);
    case "units":
      return ["ADMIN", "MANAGER", "SALES", "AGENT", "FINANCE"].includes(norm);
    case "deals":
      return ["ADMIN", "MANAGER", "SALES", "AGENT", "FINANCE"].includes(norm);
    case "hr":
      return ["ADMIN", "MANAGER", "SALES", "HR", "FINANCE"].includes(norm);
    case "finance":
      return ["ADMIN","FINANCE"].includes(norm);
    case "commissions":
      return ["ADMIN", "MANAGER", "SALES", "AGENT", "HR", "FINANCE"].includes(norm);
    case "staff":
      return ["ADMIN", "MANAGER", "HR"].includes(norm);
    case "audit":
      return norm==="ADMIN";
    case "backups": return norm==="ADMIN";
    case "settings": return norm==="ADMIN" || norm==="MANAGER";
  }
}

export function assertSeparationOfDuties(params: {
  actorId: string;
  actorEmail?: string;
  beneficiaryUserId?: string | null;
  beneficiaryEmail?: string | null;
  operationLabel: string;
}) {
  const sameId =
    params.beneficiaryUserId &&
    params.actorId &&
    params.beneficiaryUserId === params.actorId;
  const sameEmail =
    params.beneficiaryEmail &&
    params.actorEmail &&
    params.beneficiaryEmail.toLowerCase().trim() ===
      params.actorEmail.toLowerCase().trim();

  if (sameId || sameEmail) {
    throw new Error(
      `Separation of Duties Violation: You cannot approve or disburse your own ${params.operationLabel}. Another authorized officer must approve it.`
    );
  }
}
