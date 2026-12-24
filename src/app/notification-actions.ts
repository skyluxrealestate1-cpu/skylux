"use server";

import { getAdminSession, requireAuth } from "@/lib/auth/permissions";
import {
  listUserNotifications,
  getUnreadNotificationCount,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotificationForUser,
  deleteReadNotificationsForUser,
  listNotificationAudit,
  NotificationRecord,
} from "@/db/queries/notifications";
import { getBusinessRequestById } from "@/db/queries/business-requests";
import { getNotesByLeadId, LeadNoteWithAuthor } from "@/db/queries/notes";
import { logActivity } from "@/db/queries/activity";

export interface NotificationsResult {
  success: boolean;
  notifications?: NotificationRecord[];
  unreadCount?: number;
  error?: string;
}

/**
 * Fetch current user's notifications and unread counter (polled in topbar)
 */
export async function getNotificationsAction(): Promise<NotificationsResult> {
  try {
    const admin = await getAdminSession();
    if (!admin || !admin.user?.id) {
      return { success: false, error: "Unauthorized" };
    }

    const [items, unread] = await Promise.all([
      listUserNotifications(admin.user.id, 40),
      getUnreadNotificationCount(admin.user.id),
    ]);

    return {
      success: true,
      notifications: items,
      unreadCount: unread,
    };
  } catch (err: unknown) {
    console.error("[getNotificationsAction] Error:", err);
    return { success: false, error: "Failed to load notifications" };
  }
}

/**
 * Mark a specific notification as read
 */
export async function markNotificationAsReadAction(id: number) {
  try {
    const admin = await getAdminSession();
    if (!admin || !admin.user?.id) {
      return { success: false, error: "Unauthorized" };
    }

    await markNotificationAsRead(id, admin.user.id);
    return { success: true };
  } catch (err: unknown) {
    console.error("[markNotificationAsReadAction] Error:", err);
    return { success: false, error: "Failed to mark as read" };
  }
}

/**
 * Mark all notifications as read for current user
 */
export async function markAllNotificationsAsReadAction() {
  try {
    const admin = await getAdminSession();
    if (!admin || !admin.user?.id) {
      return { success: false, error: "Unauthorized" };
    }

    await markAllNotificationsAsRead(admin.user.id);
    return { success: true };
  } catch (err: unknown) {
    console.error("[markAllNotificationsAsReadAction] Error:", err);
    return { success: false, error: "Failed to mark all as read" };
  }
}

/**
 * Soft delete a notification (removes from user dropdown, keeps in Super Admin audit)
 */
export async function deleteNotificationAction(id: number) {
  try {
    const admin = await getAdminSession();
    if (!admin || !admin.user?.id) {
      return { success: false, error: "Unauthorized" };
    }

    await deleteNotificationForUser(id, admin.user.id);
    return { success: true };
  } catch (err: unknown) {
    console.error("[deleteNotificationAction] Error:", err);
    return { success: false, error: "Failed to delete notification" };
  }
}

/**
 * Delete all read notifications for current user, and log audit event for Super Admin visibility
 */
export async function deleteAllReadNotificationsAction(): Promise<{
  success: boolean;
  count?: number;
  error?: string;
}> {
  try {
    const admin = await getAdminSession();
    if (!admin || !admin.user?.id) {
      return { success: false, error: "Unauthorized" };
    }

    const deleted = await deleteReadNotificationsForUser(admin.user.id);
    const count = deleted.length;

    if (count > 0) {
      await logActivity({
        adminId: admin.user.id,
        action: "notifications.clear_read",
        metadata: {
          deletedCount: count,
          actorName: admin.user.name || admin.user.email,
          actorRole: admin.user.role,
        },
      });
    }

    return { success: true, count };
  } catch (err: unknown) {
    console.error("[deleteAllReadNotificationsAction] Error:", err);
    return { success: false, error: "Failed to clear read notifications" };
  }
}

/**
 * Real-time live synchronization for open lead screen:
 * Pulls latest status, priority, assignedTo, followUpAt, and notes without full page reload.
 */
export async function getLeadLiveUpdatesAction(leadId: number): Promise<{
  success: boolean;
  lead?: {
    id: number;
    status: string;
    priority: string;
    assignedTo: string | null;
    followUpAt: string | null;
  };
  notes?: LeadNoteWithAuthor[];
  error?: string;
}> {
  try {
    const admin = await getAdminSession();
    if (!admin || !admin.user?.id) {
      return { success: false, error: "Unauthorized" };
    }

    const lead = await getBusinessRequestById(leadId);
    if (!lead) {
      return { success: false, error: "Lead not found" };
    }

    // Role check: Regular admins can only access their assigned leads if view_all is not held
    const {getScopedTeamUserIds,normalizeSkyLuxRole}=await import("@/lib/rbac");
    const scope=await getScopedTeamUserIds(admin.user);
    const role=normalizeSkyLuxRole(admin.user.role);
    const isSuper=role==="ADMIN"||role==="MANAGER";
    if(admin.isDeactivated||lead.isArchived||role==="HR"||role==="FINANCE"||(scope&&!scope.includes(lead.assignedTo||""))) return {success:false,error:"Access denied"};
    let notes = await getNotesByLeadId(leadId);
    if (!isSuper && lead.allowPreviousProgress === false && lead.assignedAt) {
      const assignedTime = new Date(lead.assignedAt).getTime();
      notes = notes.filter(
        (n) =>
          new Date(n.createdAt).getTime() >= assignedTime ||
          n.adminId === admin.user.id
      );
    }

    return {
      success: true,
      lead: {
        id: lead.id,
        status: lead.status,
        priority: lead.priority,
        assignedTo: lead.assignedTo,
        followUpAt: lead.followUpAt ? new Date(lead.followUpAt).toISOString() : null,
      },
      notes,
    };
  } catch (err: unknown) {
    console.error("[getLeadLiveUpdatesAction] Error:", err);
    return { success: false, error: "Failed to fetch live updates" };
  }
}

/**
 * Super Admin only: Fetch complete system notification audit trail
 */
export async function getNotificationAuditAction(options?: {
  type?: string;
  leadId?: number;
  limit?: number;
}) {
  try {
    const { user } = await requireAuth();
    if (user.role !== "SUPER_ADMIN" && user.role !== "DEV_ADMIN") {
      return { success: false, error: "Super Admin privileges required" };
    }

    const logs = await listNotificationAudit(options);
    return { success: true, logs };
  } catch (err: unknown) {
    console.error("[getNotificationAuditAction] Error:", err);
    return { success: false, error: "Failed to retrieve audit trail" };
  }
}
