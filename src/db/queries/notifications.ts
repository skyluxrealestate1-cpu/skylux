// ============================================================
// DB Queries — Notifications & Enterprise CRM Alert Stream
// ============================================================
import { db } from "@/db";
import { notifications, user, businessRequests } from "@/db/schema";
import { eq, and, desc, sql, inArray } from "drizzle-orm";
import { sendCrmAlertEmail, CrmAlertPayload } from "@/lib/email/crm-alerts";

export type NotificationRecord = typeof notifications.$inferSelect;

export interface CreateNotificationInput {
  userId: string;
  actorId?: string | null;
  leadId?: number | null;
  type: string;
  titleEn: string;
  titleAr: string;
  messageEn: string;
  messageAr: string;
  link: string;
}

export interface DispatchNotificationInput {
  type: string;
  leadId?: number | null;
  actorId?: string | null;
  targetUserIds?: string[]; // specific recipients (e.g. assigned admin)
  titleEn: string;
  titleAr: string;
  messageEn: string;
  messageAr: string;
  link: string;
  includeSuperAdmins?: boolean; // defaults to true
  includeDevAdmin?: boolean; // if true, include active DEV_ADMIN accounts
  leadDetails?: CrmAlertPayload["leadDetails"];
}

/**
 * Dispatch notifications to recipients (target users + super admins)
 * Deduplicates recipient IDs and excludes the actor so they don't notify themselves.
 * Triggers in-app DB notification + real-time email alerts via Gmail SMTP / Resend Relay.
 */
export async function dispatchNotification(input: DispatchNotificationInput) {
  try {
    const recipientIds = new Set<string>(input.targetUserIds || []);

    if (input.includeSuperAdmins !== false) {
      // Fetch all active super admins
      const superAdmins = await db
        .select({ id: user.id })
        .from(user)
        .where(and(eq(user.role, "SUPER_ADMIN"), eq(user.isActive, true)));

      for (const sa of superAdmins) {
        recipientIds.add(sa.id);
      }
    }

    if (input.includeDevAdmin) {
      // Fetch all active dev admins
      const devAdmins = await db
        .select({ id: user.id })
        .from(user)
        .where(and(eq(user.role, "DEV_ADMIN"), eq(user.isActive, true)));

      for (const da of devAdmins) {
        recipientIds.add(da.id);
      }
    }

    // Don't send notification to the actor who performed the action
    if (input.actorId) {
      recipientIds.delete(input.actorId);
    }

    if (recipientIds.size === 0) {
      return [];
    }

    const rowsToInsert = Array.from(recipientIds).map((uid) => ({
      userId: uid,
      actorId: input.actorId || null,
      leadId: input.leadId || null,
      type: input.type,
      titleEn: input.titleEn,
      titleAr: input.titleAr,
      messageEn: input.messageEn,
      messageAr: input.messageAr,
      link: input.link,
      isRead: false,
      isDeleted: false,
      createdAt: new Date(),
    }));

    const inserted = await db.insert(notifications).values(rowsToInsert).returning();

    // Fire automated email alerts to recipient Gmail/staff accounts
    try {
      const recipientUsers = await db
        .select({
          id: user.id,
          name: user.name,
          email: user.email,
        })
        .from(user)
        .where(and(inArray(user.id, Array.from(recipientIds)), eq(user.isActive, true)));

      // Fetch lead details if leadId is provided and details were not passed
      let leadDetails = input.leadDetails || null;
      if (!leadDetails && input.leadId) {
        const [foundLead] = await db
          .select({
            requestId: businessRequests.requestId,
            companyName: businessRequests.companyName,
            industry: businessRequests.industry,
            phone: businessRequests.phone,
            status: businessRequests.status,
            priority: businessRequests.priority,
          })
          .from(businessRequests)
          .where(eq(businessRequests.id, input.leadId))
          .limit(1);

        if (foundLead) {
          leadDetails = {
            ...foundLead,
            noteText: input.type === "NOTE_ADDED" ? input.messageEn : undefined,
          };
        }
      }

      // Fetch actor name if actorId is provided
      let actorName: string | undefined;
      if (input.actorId) {
        const [actor] = await db
          .select({ name: user.name, email: user.email })
          .from(user)
          .where(eq(user.id, input.actorId))
          .limit(1);
        if (actor) {
          actorName = actor.name || actor.email;
        }
      }

      await Promise.allSettled(
        recipientUsers.map(async (rec) => {
          if (!rec.email) return;
          try {
            await sendCrmAlertEmail(
              { email: rec.email, name: rec.name || "Team Member" },
              {
                type: input.type,
                titleEn: input.titleEn,
                titleAr: input.titleAr,
                messageEn: input.messageEn,
                messageAr: input.messageAr,
                link: input.link,
                leadDetails,
                actorName,
              }
            );
          } catch (e) {
            console.error(`[dispatchNotification] Failed email to ${rec.email}:`, e);
          }
        })
      );
    } catch (emailErr) {
      console.error("[dispatchNotification] Failed to send email alerts:", emailErr);
    }

    return inserted;
  } catch (err) {
    console.error("[dispatchNotification] Failed to dispatch notifications:", err);
    return [];
  }
}

/**
 * List active notifications for a specific user
 */
export async function listUserNotifications(userId: string, limit = 40) {
  return db
    .select()
    .from(notifications)
    .where(and(eq(notifications.userId, userId), eq(notifications.isDeleted, false)))
    .orderBy(desc(notifications.createdAt))
    .limit(limit);
}

/**
 * Count unread notifications for a specific user
 */
export async function getUnreadNotificationCount(userId: string): Promise<number> {
  const [result] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(notifications)
    .where(
      and(
        eq(notifications.userId, userId),
        eq(notifications.isDeleted, false),
        eq(notifications.isRead, false)
      )
    );
  return result?.count || 0;
}

/**
 * Mark a single notification as read
 */
export async function markNotificationAsRead(id: number, userId: string) {
  const [updated] = await db
    .update(notifications)
    .set({
      isRead: true,
      readAt: new Date(),
    })
    .where(and(eq(notifications.id, id), eq(notifications.userId, userId)))
    .returning();
  return updated || null;
}

/**
 * Mark all notifications as read for a user
 */
export async function markAllNotificationsAsRead(userId: string) {
  return db
    .update(notifications)
    .set({
      isRead: true,
      readAt: new Date(),
    })
    .where(
      and(
        eq(notifications.userId, userId),
        eq(notifications.isDeleted, false),
        eq(notifications.isRead, false)
      )
    );
}

/**
 * Soft-delete a notification for a user (removes from bell, preserves for audit)
 */
export async function deleteNotificationForUser(id: number, userId: string) {
  const [deleted] = await db
    .update(notifications)
    .set({
      isDeleted: true,
    })
    .where(and(eq(notifications.id, id), eq(notifications.userId, userId)))
    .returning();
  return deleted || null;
}

/**
 * Soft-delete all read notifications for a user (removes from bell, preserves for audit)
 */
export async function deleteReadNotificationsForUser(userId: string) {
  return db
    .update(notifications)
    .set({
      isDeleted: true,
    })
    .where(
      and(
        eq(notifications.userId, userId),
        eq(notifications.isDeleted, false),
        eq(notifications.isRead, true)
      )
    )
    .returning();
}

/**
 * Super Admin Full Notification Audit Log (all notifications, including soft-deleted)
 */
export async function listNotificationAudit(options?: {
  type?: string;
  leadId?: number;
  limit?: number;
}) {
  const limit = options?.limit || 100;

  let query = db
    .select({
      id: notifications.id,
      userId: notifications.userId,
      recipientName: user.name,
      recipientEmail: user.email,
      actorId: notifications.actorId,
      leadId: notifications.leadId,
      type: notifications.type,
      titleEn: notifications.titleEn,
      titleAr: notifications.titleAr,
      messageEn: notifications.messageEn,
      messageAr: notifications.messageAr,
      link: notifications.link,
      isRead: notifications.isRead,
      readAt: notifications.readAt,
      isDeleted: notifications.isDeleted,
      createdAt: notifications.createdAt,
    })
    .from(notifications)
    .leftJoin(user, eq(notifications.userId, user.id))
    .orderBy(desc(notifications.createdAt))
    .limit(limit);

  if (options?.type) {
    // @ts-ignore
    query = query.where(eq(notifications.type, options.type));
  }

  return query;
}
