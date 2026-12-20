"use server";

import { requirePermission, requireAuth } from "@/lib/auth/permissions";
import {
  changeBusinessRequestStatus,
  changeBusinessRequestPriority,
  assignBusinessRequest,
  updateBusinessRequestFollowUp,
  deleteBusinessRequest,
  updateBusinessRequest,
  getBusinessRequestById,
} from "@/db/queries/business-requests";
import { addLeadNote, deleteLeadNote } from "@/db/queries/notes";
import { logActivity } from "@/db/queries/activity";
import { updateAdmin, deleteAdmin, getAdminById } from "@/db/queries/admins";
import { dispatchNotification } from "@/db/queries/notifications";
import { translateLeadStatus, translateLeadPriority } from "@/lib/translate-lead";
import type { LeadStatus, LeadPriority, AdminRole, Permission, ActionResult } from "@/types";
import { revalidatePath } from "next/cache";

/**
 * Update lead status
 */
export async function updateLeadStatusAction(
  leadId: number,
  status: LeadStatus
): Promise<ActionResult> {
  try {
    const { user } = await requirePermission("leads.change_status");
    const lead = await getBusinessRequestById(leadId);
    if (!lead) return { success: false, error: "Lead not found" };

    // Role-based check: regular admin can only modify assigned leads
    if (user.role !== "SUPER_ADMIN" && user.role !== "DEV_ADMIN" && lead.assignedTo !== user.id) {
      return { success: false, error: "Unauthorized: You can only modify leads assigned to you." };
    }

    const oldStatus = lead.status;
    await changeBusinessRequestStatus(leadId, status);

    await logActivity({
      adminId: user.id,
      leadId,
      action: "lead.status_changed",
      metadata: { from: oldStatus, to: status, requestId: lead.requestId },
    });

    const oldStatusAr = translateLeadStatus(oldStatus, true);
    const newStatusAr = translateLeadStatus(status, true);

    await dispatchNotification({
      type: "STATUS_CHANGED",
      leadId,
      actorId: user.id,
      targetUserIds: lead.assignedTo ? [lead.assignedTo] : [],
      titleEn: "Status Updated",
      titleAr: "تم تحديث مرحلة العميل",
      messageEn: `${user.name || "Admin"} changed status of ${lead.companyName} (${lead.requestId}) from ${oldStatus} to ${status}`,
      messageAr: `قام ${user.name || "المسؤول"} بتحديث مرحلة ${lead.companyName} (${lead.requestId}) من [${oldStatusAr}] إلى [${newStatusAr}]`,
      link: `/admin/leads/${leadId}`,
      includeSuperAdmins: true,
      leadDetails: {
        requestId: lead.requestId,
        companyName: lead.companyName,
        industry: lead.industry,
        phone: lead.phone,
        status,
        priority: lead.priority,
      },
    });

    revalidatePath(`/admin/leads/${leadId}`);
    revalidatePath("/admin/leads");
    revalidatePath("/admin/dashboard");
    return { success: true };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to update status";
    return { success: false, error: msg };
  }
}

/**
 * Update lead priority
 */
export async function updateLeadPriorityAction(
  leadId: number,
  priority: LeadPriority
): Promise<ActionResult> {
  try {
    const { user } = await requirePermission("leads.change_priority");
    const lead = await getBusinessRequestById(leadId);
    if (!lead) return { success: false, error: "Lead not found" };

    // Role-based check: regular admin can only modify assigned leads
    if (user.role !== "SUPER_ADMIN" && user.role !== "DEV_ADMIN" && lead.assignedTo !== user.id) {
      return { success: false, error: "Unauthorized: You can only modify leads assigned to you." };
    }

    const oldPriority = lead.priority;
    await changeBusinessRequestPriority(leadId, priority);

    await logActivity({
      adminId: user.id,
      leadId,
      action: "lead.priority_changed",
      metadata: { from: oldPriority, to: priority, requestId: lead.requestId },
    });

    const newPriorityAr = translateLeadPriority(priority, true);

    await dispatchNotification({
      type: "PRIORITY_CHANGED",
      leadId,
      actorId: user.id,
      targetUserIds: lead.assignedTo ? [lead.assignedTo] : [],
      titleEn: "Priority Updated",
      titleAr: "تم تحديث أولوية العميل",
      messageEn: `${user.name || "Admin"} updated priority of ${lead.companyName} (${lead.requestId}) to ${priority}`,
      messageAr: `قام ${user.name || "المسؤول"} بتحديث أولوية ${lead.companyName} (${lead.requestId}) إلى [${newPriorityAr}]`,
      link: `/admin/leads/${leadId}`,
      includeSuperAdmins: true,
      leadDetails: {
        requestId: lead.requestId,
        companyName: lead.companyName,
        industry: lead.industry,
        phone: lead.phone,
        status: lead.status,
        priority,
      },
    });

    revalidatePath(`/admin/leads/${leadId}`);
    revalidatePath("/admin/leads");
    return { success: true };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to update priority";
    return { success: false, error: msg };
  }
}

/**
 * Update follow-up date for a lead
 */
export async function updateLeadFollowUpAction(
  leadId: number,
  followUpDateStr: string | null
): Promise<ActionResult> {
  try {
    const { user } = await requirePermission("leads.update");
    const lead = await getBusinessRequestById(leadId);
    if (!lead) return { success: false, error: "Lead not found" };

    // Role-based check: regular admin can only modify assigned leads
    if (user.role !== "SUPER_ADMIN" && user.role !== "DEV_ADMIN" && lead.assignedTo !== user.id) {
      return { success: false, error: "Unauthorized: You can only modify leads assigned to you." };
    }

    const followUpDate = followUpDateStr ? new Date(followUpDateStr) : null;
    await updateBusinessRequestFollowUp(leadId, followUpDate);

    await logActivity({
      adminId: user.id,
      leadId,
      action: "lead.follow_up_updated",
      metadata: {
        followUpAt: followUpDate ? followUpDate.toISOString() : null,
        followUpDateStr: followUpDateStr || null,
        requestId: lead.requestId,
      },
    });

    await dispatchNotification({
      type: "FOLLOW_UP",
      leadId,
      actorId: user.id,
      targetUserIds: lead.assignedTo ? [lead.assignedTo] : [],
      titleEn: "Follow-up Scheduled",
      titleAr: "تحديث موعد المتابعة",
      messageEn: followUpDateStr
        ? `${user.name || "Admin"} scheduled follow-up for ${lead.companyName} on ${followUpDateStr}`
        : `${user.name || "Admin"} cleared follow-up date for ${lead.companyName}`,
      messageAr: followUpDateStr
        ? `قام ${user.name || "المسؤول"} بجدولة متابعة لـ ${lead.companyName} في ${followUpDateStr}`
        : `قام ${user.name || "المسؤول"} بإلغاء موعد المتابعة لـ ${lead.companyName}`,
      link: `/admin/leads/${leadId}`,
      includeSuperAdmins: true,
    });

    revalidatePath(`/admin/leads/${leadId}`);
    revalidatePath("/admin/leads");
    return { success: true };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to update follow-up date";
    return { success: false, error: msg };
  }
}

/**
 * Assign lead to an admin (Super Admin only)
 */
export async function assignLeadAction(
  leadId: number,
  assignedTo: string | null,
  assignedName?: string | null,
  allowPreviousProgress: boolean = true
): Promise<ActionResult> {
  try {
    const { user } = await requirePermission("leads.assign");
    const lead = await getBusinessRequestById(leadId);
    if (!lead) return { success: false, error: "Lead not found" };

    if (user.role !== "SUPER_ADMIN" && user.role !== "DEV_ADMIN") {
      return { success: false, error: "Unauthorized: Only Super Admins can assign leads." };
    }

    if (assignedTo) {
      const targetAdmin = await getAdminById(assignedTo);
      if (targetAdmin?.role === "DEV_ADMIN") {
        return { success: false, error: "Dev Admin accounts cannot be assigned to leads." };
      }
    }

    const assignedAt = assignedTo ? new Date() : null;
    await assignBusinessRequest(leadId, assignedTo, {
      allowPreviousProgress,
      assignedAt,
    });

    await logActivity({
      adminId: user.id,
      leadId,
      action: "lead.assigned",
      metadata: {
        assignedTo,
        assignedName: assignedName || "Unassigned",
        requestId: lead.requestId,
        allowPreviousProgress,
      },
    });

    await dispatchNotification({
      type: "LEAD_ASSIGNED",
      leadId,
      actorId: user.id,
      targetUserIds: assignedTo ? [assignedTo] : [],
      titleEn: "Lead Assigned",
      titleAr: "تم إسناد العميل",
      messageEn: assignedTo
        ? `${lead.companyName} (${lead.requestId}) assigned to ${assignedName || "staff"}${!allowPreviousProgress ? " (Starting fresh — prior progress hidden)" : ""}`
        : `${lead.companyName} (${lead.requestId}) unassigned`,
      messageAr: assignedTo
        ? `تم إسناد طلب ${lead.companyName} (${lead.requestId}) إلى ${assignedName || "الموظف"}${!allowPreviousProgress ? " (بداية جديدة — تم إخفاء التقدم السابق)" : ""}`
        : `تم إلغاء إسناد طلب ${lead.companyName} (${lead.requestId})`,
      link: `/admin/leads/${leadId}`,
      includeSuperAdmins: true,
      leadDetails: {
        requestId: lead.requestId,
        companyName: lead.companyName,
        industry: lead.industry,
        phone: lead.phone,
        status: lead.status,
        priority: lead.priority,
      },
    });

    revalidatePath(`/admin/leads/${leadId}`);
    revalidatePath("/admin/leads");
    return { success: true };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to assign lead";
    return { success: false, error: msg };
  }
}

/**
 * Add internal note to lead
 */
/**
 * Section name translations for audit logs and notifications
 */
const SECTION_LABELS: Record<string, { en: string; ar: string }> = {
  CUSTOMER_PROFILE: { en: "Customer Contact Profile", ar: "الملف التعريفي للعميل" },
  BUSINESS_ENTITY: { en: "Business Entity", ar: "الكيان التجاري" },
  SERVICES: { en: "Requested Services", ar: "الخدمات المطلوبة" },
  WORKSPACE: { en: "Workspace & Office Needs", ar: "مساحات العمل والمقر" },
  BRAND: { en: "Brand & Digital Identity", ar: "الهوية البصرية والرقمية" },
  ADDITIONAL: { en: "Additional Considerations / Inquiry", ar: "ملاحظات واستفسارات إضافية" },
};

/**
 * Add internal note to a lead (general or attached to a specific section/box)
 */
export async function addNoteAction(
  leadId: number,
  content: string,
  section?: string
): Promise<ActionResult> {
  try {
    const { user } = await requirePermission("leads.add_notes");
    if (!content.trim()) {
      return { success: false, error: "Note content cannot be empty" };
    }

    const lead = await getBusinessRequestById(leadId);
    if (!lead) return { success: false, error: "Lead not found" };

    // Role-based check: regular admin can only modify assigned leads
    if (user.role !== "SUPER_ADMIN" && user.role !== "DEV_ADMIN" && lead.assignedTo !== user.id) {
      return { success: false, error: "Unauthorized: You can only add notes to leads assigned to you." };
    }

    const secLabel = section ? SECTION_LABELS[section] : null;

    await addLeadNote({
      leadId,
      adminId: user.id,
      section: section || null,
      content: content.trim(),
    });

    await logActivity({
      adminId: user.id,
      leadId,
      action: section ? "note.section_added" : "note.added",
      metadata: {
        section: section || null,
        sectionEn: secLabel?.en || null,
        sectionAr: secLabel?.ar || null,
        preview: content.slice(0, 60),
      },
    });

    const titleEn = secLabel ? `Section Note: ${secLabel.en}` : "New Note Added";
    const titleAr = secLabel ? `ملاحظة قسم: ${secLabel.ar}` : "ملاحظة جديدة";
    const secTagEn = secLabel ? ` [${secLabel.en}]` : "";
    const secTagAr = secLabel ? ` [${secLabel.ar}]` : "";

    await dispatchNotification({
      type: "NOTE_ADDED",
      leadId,
      actorId: user.id,
      targetUserIds: lead.assignedTo ? [lead.assignedTo] : [],
      titleEn,
      titleAr,
      messageEn: `${user.name || "Admin"} added a note on ${lead.companyName}${secTagEn}: "${content.slice(0, 50)}${content.length > 50 ? "..." : ""}"`,
      messageAr: `أضاف ${user.name || "المسؤول"} ملاحظة على ${lead.companyName}${secTagAr}: "${content.slice(0, 50)}${content.length > 50 ? "..." : ""}"`,
      link: `/admin/leads/${leadId}`,
      includeSuperAdmins: true,
      leadDetails: {
        requestId: lead.requestId,
        companyName: lead.companyName,
        industry: lead.industry,
        phone: lead.phone,
        status: lead.status,
        priority: lead.priority,
        noteText: content,
      },
    });

    revalidatePath(`/admin/leads/${leadId}`);
    return { success: true };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to add note";
    return { success: false, error: msg };
  }
}

/**
 * Delete a note
 */
export async function deleteNoteAction(
  noteId: number,
  leadId: number
): Promise<ActionResult> {
  try {
    const { user } = await requirePermission("leads.add_notes");
    const lead = await getBusinessRequestById(leadId);
    if (!lead) return { success: false, error: "Lead not found" };

    // Strictly restrict note deletion to Super Admin only (staff cannot delete notes once submitted)
    if (user.role !== "SUPER_ADMIN" && user.role !== "DEV_ADMIN") {
      return {
        success: false,
        error: "Unauthorized: Only Super Administrators have permission to delete internal notes.",
      };
    }

    await deleteLeadNote(noteId);

    await logActivity({
      adminId: user.id,
      leadId,
      action: "note.deleted",
      metadata: { noteId },
    });

    revalidatePath(`/admin/leads/${leadId}`);
    return { success: true };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to delete note";
    return { success: false, error: msg };
  }
}

/**
 * Delete lead (Super Admin only)
 */
export async function deleteLeadAction(leadId: number): Promise<ActionResult> {
  try {
    const { user } = await requirePermission("leads.delete");
    const lead = await getBusinessRequestById(leadId);
    if (!lead) return { success: false, error: "Lead not found" };

    if (user.role !== "SUPER_ADMIN" && user.role !== "DEV_ADMIN") {
      return { success: false, error: "Unauthorized: Only Super Admins can delete leads." };
    }

    await deleteBusinessRequest(leadId);

    await logActivity({
      adminId: user.id,
      action: "lead.deleted",
      metadata: { requestId: lead.requestId, companyName: lead.companyName },
    });

    revalidatePath("/admin/leads");
    revalidatePath("/admin/dashboard");
    return { success: true };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to delete lead";
    return { success: false, error: msg };
  }
}

/**
 * Update Admin user details / role / permissions / active state
 */
export async function updateAdminUserAction(
  targetAdminId: string,
  data: {
    role?: AdminRole;
    permissions?: Permission[];
    isActive?: boolean;
    name?: string;
  }
): Promise<ActionResult> {
  try {
    const { user } = await requireAuth();

    if (data.role && user.role !== "SUPER_ADMIN" && user.role !== "DEV_ADMIN") {
      return { success: false, error: "Only SUPER_ADMIN can change roles" };
    }
    if (data.permissions && user.role !== "SUPER_ADMIN" && user.role !== "DEV_ADMIN") {
      await requirePermission("admins.manage_permissions");
    }
    if (data.isActive !== undefined) {
      await requirePermission("admins.disable");
    }

    const targetAdmin = await getAdminById(targetAdminId);
    if (!targetAdmin) return { success: false, error: "Admin not found" };

    if (targetAdmin.role === "DEV_ADMIN" && user.role !== "DEV_ADMIN") {
      return { success: false, error: "Unauthorized: Protected account" };
    }

    // Prevent disabling self
    if (targetAdminId === user.id && data.isActive === false) {
      return { success: false, error: "You cannot deactivate your own account" };
    }

    await updateAdmin(targetAdminId, {
      ...data,
      permissions: data.permissions as string[] | undefined,
    });

    if (data.isActive === false) {
      const { session } = await import("@/db/schema");
      const { eq } = await import("drizzle-orm");
      const { db } = await import("@/db");
      await db.delete(session).where(eq(session.userId, targetAdminId));
    }

    await logActivity({
      adminId: user.id,
      action: data.isActive === false ? "admin.disabled" : data.isActive === true ? "admin.reactivated" : "admin.updated",
      metadata: { targetAdminEmail: targetAdmin.email, changes: data },
    });

    revalidatePath("/admin/staff-permissions");
    return { success: true };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to update admin";
    return { success: false, error: msg };
  }
}

/**
 * Delete Admin user (unassigns leads, notifies super admin, purges auth & cascade deletes)
 */
export async function deleteAdminUserAction(targetAdminId: string): Promise<ActionResult> {
  try {
    const { user: currentUser } = await requireAuth();
    if (currentUser.role !== "SUPER_ADMIN" && currentUser.role !== "DEV_ADMIN") {
      await requirePermission("admins.delete");
    }

    if (targetAdminId === currentUser.id) {
      return { success: false, error: "You cannot delete your own account" };
    }

    const targetAdmin = await getAdminById(targetAdminId);
    if (!targetAdmin) return { success: false, error: "Admin account not found" };

    if (targetAdmin.role === "DEV_ADMIN" && currentUser.role !== "DEV_ADMIN") {
      return { success: false, error: "Unauthorized: Protected account" };
    }

    const { db } = await import("@/db");
    const { businessRequests } = await import("@/db/schema");
    const { eq } = await import("drizzle-orm");

    // 1. Check for leads assigned to this staff member
    const assignedLeads = await db
      .select({
        id: businessRequests.id,
        requestId: businessRequests.requestId,
        companyName: businessRequests.companyName,
      })
      .from(businessRequests)
      .where(eq(businessRequests.assignedTo, targetAdminId));

    // 2. Perform cascade delete (unassigns leads, removes sessions, accounts, notifications, and user record)
    await deleteAdmin(targetAdminId);

    // 3. Purge user from Supabase Auth
    try {
      const { supabaseAdmin } = await import("@/lib/supabase");
      const { error: delErr } = await supabaseAdmin.auth.admin.deleteUser(targetAdminId);

      // If ID did not match Supabase UUID directly, find by email and delete
      if (delErr && targetAdmin.email) {
        const { data: usersList } = await supabaseAdmin.auth.admin.listUsers();
        const sbMatch = usersList?.users?.find(
          (u) => u.email?.toLowerCase() === targetAdmin.email.toLowerCase()
        );
        if (sbMatch) {
          await supabaseAdmin.auth.admin.deleteUser(sbMatch.id);
        }
      }
    } catch (sbErr) {
      console.warn("[deleteAdminUserAction] Supabase auth user delete notice:", sbErr);
    }

    // 4. If leads were unassigned, notify Super Admins
    if (assignedLeads.length > 0) {
      const leadsPreview = assignedLeads
        .slice(0, 3)
        .map((l) => `${l.companyName} (${l.requestId})`)
        .join(", ");
      const extraCount = assignedLeads.length > 3 ? ` and ${assignedLeads.length - 3} more` : "";
      const extraCountAr = assignedLeads.length > 3 ? ` و ${assignedLeads.length - 3} طلبات أخرى` : "";

      await dispatchNotification({
        type: "LEAD_ASSIGNED",
        actorId: currentUser.id,
        targetUserIds: [currentUser.id],
        titleEn: `Staff Deleted — ${assignedLeads.length} Lead(s) Unassigned`,
        titleAr: `حذف موظف — ${assignedLeads.length} طلبات أصبحت غير مسندة`,
        messageEn: `Staff member "${targetAdmin.name}" (${targetAdmin.email}) was deleted. ${assignedLeads.length} lead(s) were set to Unassigned [${leadsPreview}${extraCount}] and need reassignment.`,
        messageAr: `تم حذف الموظف "${targetAdmin.name}" (${targetAdmin.email}). تم تحويل عدد (${assignedLeads.length}) طلبات إلى غير مسندة [${leadsPreview}${extraCountAr}] وبحاجة لإعادة التعيين.`,
        link: "/admin/leads",
        includeSuperAdmins: true,
      });
    }

    // 5. Audit Log
    await logActivity({
      adminId: currentUser.id,
      action: "admin.deleted",
      metadata: {
        targetAdminId,
        targetAdminEmail: targetAdmin.email,
        targetAdminName: targetAdmin.name,
        unassignedLeadsCount: assignedLeads.length,
      },
    });

    revalidatePath("/admin/staff-permissions");
    revalidatePath("/admin/leads");
    revalidatePath("/admin/dashboard");
    return { success: true };
  } catch (err: unknown) {
    console.error("[deleteAdminUserAction] Error:", err);
    const msg = err instanceof Error ? err.message : "Failed to delete admin account";
    return { success: false, error: msg };
  }
}

/**
 * Create a new admin account with Supabase Auth & Email Invitation
 */
export async function createAdminUserAction(data: {
  name: string;
  email: string;
  password?: string;
  role?: AdminRole;
  sendInvitation?: boolean;
  appUrl?: string;
}): Promise<ActionResult> {
  try {
    const { user: currentUser } = await requireAuth();
    if (currentUser.role !== "SUPER_ADMIN" && currentUser.role !== "DEV_ADMIN") {
      await requirePermission("admins.create");
    }

    const cleanEmail = data.email.trim().toLowerCase();
    const cleanName = data.name.trim();
    const assignedRole = data.role || "ADMIN";
    if (assignedRole === "DEV_ADMIN" && currentUser.role !== "DEV_ADMIN") {
      return { success: false, error: "Unauthorized: Cannot create DEV_ADMIN account." };
    }

    if (!cleanName || !cleanEmail) {
      return { success: false, error: "Staff name and valid Gmail address are required." };
    }

    if (data.password && data.password.trim().length > 0 && data.password.trim().length < 8) {
      return { success: false, error: "Password must be at least 8 characters long." };
    }

    const { getAppBaseUrl } = await import("@/lib/url");
    const appUrl = await getAppBaseUrl(data.appUrl);
    const { supabaseAdmin } = await import("@/lib/supabase");
    const { db } = await import("@/db");
    const { user: dbUserTable } = await import("@/db/schema");
    const { getDefaultPermissions } = await import("@/lib/auth/permissions");
    const { sendStaffInvitationEmail } = await import("@/lib/email/resend");
    const crypto = await import("crypto");

    let authUserId: string = crypto.randomUUID();

    // 1. Determine effective password (use provided password or generate a clean secure temporary one)
    const effectivePassword =
      data.password && data.password.trim().length >= 8
        ? data.password.trim()
        : "Startup@" + crypto.randomBytes(3).toString("hex") + "!";

    // 2. Direct, fully confirmed creation in Supabase Auth (bypasses brittle single-use Supabase OTP emails)
    const { data: existingUsers } = await supabaseAdmin.auth.admin.listUsers();
    const match = existingUsers?.users?.find(
      (u) => u.email?.toLowerCase() === cleanEmail
    );

    if (match) {
      authUserId = match.id;
      const { error: updateErr } = await supabaseAdmin.auth.admin.updateUserById(match.id, {
        password: effectivePassword,
        user_metadata: { name: cleanName, role: assignedRole },
        email_confirm: true,
      });
      if (updateErr) {
        console.warn("[createAdminUserAction] Update existing user warning:", updateErr);
      }
    } else {
      const { data: createdAuth, error: createError } =
        await supabaseAdmin.auth.admin.createUser({
          email: cleanEmail,
          password: effectivePassword,
          email_confirm: true,
          user_metadata: { name: cleanName, role: assignedRole },
        });

      if (createError) {
        return { success: false, error: `Supabase Auth error: ${createError.message}` };
      }
      if (createdAuth?.user) {
        authUserId = createdAuth.user.id;
      }
    }

    // 2. Upsert staff user record into database
    await db
      .insert(dbUserTable)
      .values({
        id: authUserId,
        name: cleanName,
        email: cleanEmail,
        emailVerified: true,
        role: assignedRole,
        permissions: getDefaultPermissions(assignedRole),
        isActive: true,
      })
      .onConflictDoUpdate({
        target: dbUserTable.email,
        set: {
          id: authUserId,
          name: cleanName,
          role: assignedRole,
          permissions: getDefaultPermissions(assignedRole),
          emailVerified: true,
          isActive: true,
          updatedAt: new Date(),
        },
      });

    // 3. Upsert linked credential/google row into 'account' table
    try {
      const { account: dbAccountTable } = await import("@/db/schema");
      const { hashPassword } = await import("better-auth/crypto");
      const { and, eq } = await import("drizzle-orm");

      const hashedPassword = await hashPassword(effectivePassword);
      const providerId = "credential";

      const existingAccs = await db
        .select({ id: dbAccountTable.id })
        .from(dbAccountTable)
        .where(
          and(
            eq(dbAccountTable.userId, authUserId),
            eq(dbAccountTable.providerId, providerId)
          )
        )
        .limit(1);

      if (existingAccs.length > 0) {
        await db
          .update(dbAccountTable)
          .set({
            password: hashedPassword,
            updatedAt: new Date(),
          })
          .where(eq(dbAccountTable.id, existingAccs[0].id));
      } else {
        await db.insert(dbAccountTable).values({
          id: crypto.randomUUID(),
          accountId: authUserId,
          providerId,
          userId: authUserId,
          password: hashedPassword,
          createdAt: new Date(),
          updatedAt: new Date(),
        });
      }
    } catch (accErr) {
      console.warn("[createAdminUserAction] Account table link note:", accErr);
    }

    // 4. Send official branded invitation email via Resend if configured
    if (data.sendInvitation !== false) {
      try {
        await sendStaffInvitationEmail({
          email: cleanEmail,
          name: cleanName,
          role: assignedRole,
          password: effectivePassword,
          appUrl,
        });
      } catch (resendErr) {
        console.warn("[createAdminUserAction] Resend direct email note:", resendErr);
      }
    }

    // 5. Log activity
    await logActivity({
      adminId: currentUser.id,
      action: "admin.created",
      metadata: {
        newAdminEmail: cleanEmail,
        role: assignedRole,
        hasAssignedPassword: true,
        invitationSent: data.sendInvitation !== false,
      },
    });

    revalidatePath("/admin/staff-permissions");
    return { success: true };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to create admin";
    return { success: false, error: msg };
  }
}

/**
 * Update/Reset Staff Password (Super Admin Only)
 */
export async function updateStaffPasswordAction(data: {
  userId: string;
  newPassword: string;
}): Promise<ActionResult> {
  try {
    const { user: currentUser } = await requireAuth();
    if (currentUser.role !== "SUPER_ADMIN" && currentUser.role !== "DEV_ADMIN") {
      return {
        success: false,
        error: "Unauthorized: Only Super Administrators can update staff passwords.",
      };
    }

    if (!data.userId || !data.newPassword) {
      return { success: false, error: "Staff user ID and new password are required." };
    }

    if (data.newPassword.length < 8) {
      return { success: false, error: "Password must be at least 8 characters long." };
    }

    const { db } = await import("@/db");
    const { user, account, session } = await import("@/db/schema");
    const { eq, and } = await import("drizzle-orm");
    const { supabaseAdmin } = await import("@/lib/supabase");

    // Verify target user exists
    const [targetUser] = await db
      .select({ id: user.id, email: user.email, name: user.name })
      .from(user)
      .where(eq(user.id, data.userId))
      .limit(1);

    if (!targetUser) {
      return { success: false, error: "Staff member account not found." };
    }

    // 1. Update password in Supabase Auth
    try {
      await supabaseAdmin.auth.admin.updateUserById(targetUser.id, {
        password: data.newPassword,
      });
    } catch (sbErr) {
      console.warn("[updateStaffPasswordAction] Supabase password update notice:", sbErr);
    }

    // 2. Also update in legacy account table if present
    try {
      const { hashPassword } = await import("better-auth/crypto");
      const hashedPassword = await hashPassword(data.newPassword);

      const existingAccounts = await db
        .select({ id: account.id })
        .from(account)
        .where(
          and(
            eq(account.userId, data.userId),
            eq(account.providerId, "credential")
          )
        )
        .limit(1);

      if (existingAccounts.length > 0) {
        await db
          .update(account)
          .set({
            password: hashedPassword,
            updatedAt: new Date(),
          })
          .where(eq(account.id, existingAccounts[0].id));
      }
    } catch {
      // Optional fallback
    }

    // Invalidate stale sessions
    await db.delete(session).where(eq(session.userId, data.userId));

    // Audit log
    await logActivity({
      adminId: currentUser.id,
      action: "admin.password_reset_by_superadmin",
      metadata: {
        targetAdminId: targetUser.id,
        targetAdminEmail: targetUser.email,
        updatedBy: currentUser.email || currentUser.name,
      },
    });

    revalidatePath("/admin/staff-permissions");
    return { success: true };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to update staff password";
    return { success: false, error: msg };
  }
}

/**
 * Update Site Settings (Super Admin Only)
 */
export async function updateSiteSettingsAction(data: {
  phone1: string;
  phone2: string;
  whatsapp1: string;
  whatsapp2: string;
  floatingWhatsapp?: string | null;
  email: string;
  addressEn: string;
  addressAr: string;
  mapEmbedUrl?: string | null;
  mapDirectUrl?: string | null;
  tiktokUrl?: string | null;
  instagramUrl?: string | null;
  facebookUrl?: string | null;
  twitterUrl?: string | null;
  linkedinUrl?: string | null;
  youtubeUrl?: string | null;
}): Promise<ActionResult> {
  try {
    const { user: currentUser } = await requireAuth();
    if (currentUser.role !== "SUPER_ADMIN" && currentUser.role !== "DEV_ADMIN") {
      return { success: false, error: "Only Super Admins can modify public site contact and social settings." };
    }

    const { updateSiteSettings } = await import("@/db/queries/settings");
    await updateSiteSettings(data, currentUser.id);

    await logActivity({
      adminId: currentUser.id,
      action: "settings.updated",
      metadata: {
        phone1: data.phone1,
        email: data.email,
        socialsConfigured: {
          tiktok: Boolean(data.tiktokUrl?.trim()),
          instagram: Boolean(data.instagramUrl?.trim()),
          facebook: Boolean(data.facebookUrl?.trim()),
          twitter: Boolean(data.twitterUrl?.trim()),
          linkedin: Boolean(data.linkedinUrl?.trim()),
          youtube: Boolean(data.youtubeUrl?.trim()),
        }
      },
    });

    revalidatePath("/");
    revalidatePath("/contact");
    revalidatePath("/about");
    revalidatePath("/locations");
    revalidatePath("/admin/settings");

    return { success: true };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to update site settings";
    return { success: false, error: msg };
  }
}

/**
 * Create a new lead manually (Super Admin + Admin)
 */
export async function createLeadAction(data: {
  name: string;
  phone: string;
  secondaryPhone?: string;
  email?: string;
  whatsapp?: string;
  companyName: string;
  industry: string;
  businessType: string;
  preferredContact?: string;
  additionalNotes?: string;
  priority?: string;
  status?: string;
  services?: string[];
  spaceRequirement?: string;
  workspaceDescription?: string;
  brandStyles?: string[];
  brandRequirements?: string[];
  brandVision?: string;
}): Promise<ActionResult & { leadId?: number; requestId?: string }> {
  try {
    const { user } = await requireAuth();

    // Both ADMIN and SUPER_ADMIN can create leads
    if (!["SUPER_ADMIN", "ADMIN", "DEV_ADMIN"].includes(user.role)) {
      return { success: false, error: "Unauthorized: Insufficient permissions to create leads." };
    }

    if (!data.name?.trim()) return { success: false, error: "Contact name is required." };
    if (!data.phone?.trim()) return { success: false, error: "Phone number is required." };
    if (!data.companyName?.trim()) return { success: false, error: "Company name is required." };
    if (!data.industry?.trim()) return { success: false, error: "Industry is required." };
    if (!data.businessType?.trim()) return { success: false, error: "Business type is required." };

    const { generateRequestId } = await import("@/lib/request-id");
    const { createBusinessRequest } = await import("@/db/queries/business-requests");

    const requestId = generateRequestId();

    const created = await createBusinessRequest({
      requestId,
      name: data.name.trim(),
      phone: data.phone.trim(),
      secondaryPhone: data.secondaryPhone?.trim() || null,
      email: data.email?.trim() || null,
      whatsapp: data.whatsapp?.trim() || null,
      companyName: data.companyName.trim(),
      industry: data.industry.trim(),
      businessType: data.businessType.trim(),
      preferredContact: data.preferredContact || "Phone",
      additionalNotes: data.additionalNotes?.trim() || null,
      priority: (data.priority as "LOW" | "NORMAL" | "HIGH" | "URGENT") || "NORMAL",
      status: (data.status as "NEW" | "CONTACTED" | "IN_PROGRESS") || "NEW",
      source: "ADMIN_CREATED" as never,
      assignedTo: user.id,
      emailSent: false,
      services: data.services && data.services.length > 0 ? data.services : null,
      spaceRequirement: data.spaceRequirement?.trim() || null,
      workspaceDescription: data.workspaceDescription?.trim() || null,
      brandStyles: data.brandStyles && data.brandStyles.length > 0 ? data.brandStyles : null,
      brandRequirements: data.brandRequirements && data.brandRequirements.length > 0 ? data.brandRequirements : null,
      brandVision: data.brandVision?.trim() || null,
    });

    await logActivity({
      adminId: user.id,
      leadId: created.id,
      action: "lead.created_manually",
      metadata: {
        requestId,
        companyName: data.companyName,
        createdBy: user.name || user.email,
      },
    });

    await dispatchNotification({
      type: "LEAD_CREATED",
      leadId: created.id,
      actorId: user.id,
      targetUserIds: [],
      titleEn: "Manual Lead Created",
      titleAr: "إضافة عميل يدوياً",
      messageEn: `${user.name || "Admin"} created lead: ${data.companyName} (${requestId})`,
      messageAr: `قام ${user.name || "المسؤول"} بإنشاء طلب جديد: ${data.companyName} (${requestId})`,
      link: `/admin/leads/${created.id}`,
      includeSuperAdmins: true,
    });

    revalidatePath("/admin/leads");
    revalidatePath("/admin/dashboard");

    return { success: true, leadId: created.id, requestId };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to create lead";
    return { success: false, error: msg };
  }
}

/**
 * Auto-confirm an authorized staff user in Supabase Auth and database
 * Called if a staff member attempts login and Supabase reports unconfirmed status.
 */
export async function autoConfirmStaffUserAction(email: string): Promise<ActionResult> {
  try {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail) return { success: false, error: "Email is required." };

    const { db } = await import("@/db");
    const { user: dbUserTable } = await import("@/db/schema");
    const { sql } = await import("drizzle-orm");
    const { supabaseAdmin } = await import("@/lib/supabase");

    // 1. Verify this email corresponds to an active authorized admin in DB
    const [existing] = await db
      .select({ id: dbUserTable.id, isActive: dbUserTable.isActive })
      .from(dbUserTable)
      .where(sql`lower(${dbUserTable.email}) = ${cleanEmail}`)
      .limit(1);

    if (!existing || !existing.isActive) {
      return { success: false, error: "User is not an authorized active administrator." };
    }

    // 2. Find in Supabase Auth and confirm
    const { data: userList } = await supabaseAdmin.auth.admin.listUsers();
    const sbUser = userList?.users?.find(
      (u) => u.email?.toLowerCase() === cleanEmail
    );

    if (sbUser) {
      await supabaseAdmin.auth.admin.updateUserById(sbUser.id, {
        email_confirm: true,
      });
    }

    // 3. Update database verified flag
    await db
      .update(dbUserTable)
      .set({ emailVerified: true, updatedAt: new Date() })
      .where(sql`lower(${dbUserTable.email}) = ${cleanEmail}`);

    return { success: true };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to auto-confirm user";
    return { success: false, error: msg };
  }
}

/**
 * 1-Click Demo Login Action for Client Showcases
 */
export async function demoQuickLoginAction(email: string): Promise<ActionResult> {
  try {
    const cleanEmail = email.trim().toLowerCase();
    const allowed = [
      "admin@enterprise-demo.com",
      "sales@enterprise-demo.com",
      "operations@enterprise-demo.com",
    ];

    if (!allowed.includes(cleanEmail)) {
      return { success: false, error: "Unauthorized demo account." };
    }

    const { cookies } = await import("next/headers");
    const cookieStore = await cookies();
    cookieStore.set("crm_demo_user_email", cleanEmail, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7, // 7 days
    });

    return { success: true };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Quick login failed.";
    return { success: false, error: msg };
  }
}

/**
 * Log out admin and clear demo session cookie
 */
export async function logoutAdminAction(): Promise<ActionResult> {
  try {
    const { cookies } = await import("next/headers");
    const cookieStore = await cookies();
    cookieStore.delete("crm_demo_user_email");
    return { success: true };
  } catch {
    return { success: true };
  }
}


