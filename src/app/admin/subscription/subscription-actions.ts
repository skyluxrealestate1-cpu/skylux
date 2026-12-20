"use server";

// ============================================================
// Server Actions — System Subscription & Lockout Management
// Exclusively restricted to DEV_ADMIN
// ============================================================
import { requireAuth } from "@/lib/auth/permissions";
import { updateSystemSubscription, getSystemSubscription, type ReasonPoint } from "@/db/queries/subscription";
import { revalidatePath } from "next/cache";

export interface ActionResult<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}

/**
 * Guard ensuring only DEV_ADMIN can perform subscription management
 */
async function requireDevAdmin() {
  const { user } = await requireAuth();
  if (user.role !== "DEV_ADMIN") {
    throw new Error("Access Denied: Only Dev Admin has access to subscription controls.");
  }
  return user;
}

/**
 * Save / Update Subscription Settings
 */
export async function saveSubscriptionSettingsAction(data: {
  amount: string;
  currency: string;
  billingPeriod: string;
  lockAt: string | null; // ISO string or null
  gracePeriodHours: number;
  reasonPoints: ReasonPoint[];
  titleEn: string;
  titleAr: string;
  messageEn: string;
  messageAr: string;
  paymentMethodEn: string;
  paymentMethodAr: string;
  paymentDetailsEn: string;
  paymentDetailsAr: string;
  contactWhatsapp: string;
}): Promise<ActionResult> {
  try {
    const user = await requireDevAdmin();

    const parsedLockAt = data.lockAt && data.lockAt.trim().length > 0 ? new Date(data.lockAt) : null;

    await updateSystemSubscription({
      amount: data.amount,
      currency: data.currency,
      billingPeriod: data.billingPeriod,
      lockAt: parsedLockAt,
      gracePeriodHours: data.gracePeriodHours,
      reasonPoints: data.reasonPoints,
      titleEn: data.titleEn,
      titleAr: data.titleAr,
      messageEn: data.messageEn,
      messageAr: data.messageAr,
      paymentMethodEn: data.paymentMethodEn,
      paymentMethodAr: data.paymentMethodAr,
      paymentDetailsEn: data.paymentDetailsEn,
      paymentDetailsAr: data.paymentDetailsAr,
      contactWhatsapp: data.contactWhatsapp,
      lastModifiedBy: user.email,
    });

    revalidatePath("/admin/subscription");
    revalidatePath("/admin/dashboard");
    return { success: true };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to save subscription settings";
    return { success: false, error: msg };
  }
}

/**
 * Trigger Immediate System Lockout (Emergency Instant Lock)
 */
export async function triggerImmediateLockAction(): Promise<ActionResult> {
  try {
    const user = await requireDevAdmin();

    await updateSystemSubscription({
      isLocked: true,
      lastModifiedBy: user.email,
    });

    revalidatePath("/admin/dashboard");
    revalidatePath("/admin/subscription");
    return { success: true };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to trigger system lockout";
    return { success: false, error: msg };
  }
}

/**
 * Unlock System (Remove Lock & restore normal operations)
 */
export async function unlockSystemAction(clearSchedule: boolean = false): Promise<ActionResult> {
  try {
    const user = await requireDevAdmin();

    await updateSystemSubscription({
      isLocked: false,
      ...(clearSchedule ? { lockAt: null } : {}),
      lastModifiedBy: user.email,
    });

    revalidatePath("/admin/dashboard");
    revalidatePath("/admin/subscription");
    return { success: true };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to unlock system";
    return { success: false, error: msg };
  }
}
