// ============================================================
// DB Queries — System Subscription & Lockout Engine
// ============================================================
import { db } from "@/db";
import { systemSubscription } from "@/db/schema";
import { eq } from "drizzle-orm";

export interface ReasonPoint {
  id: string;
  labelEn: string;
  labelAr: string;
  category?: string;
  active: boolean;
}

export type SubscriptionRecord = typeof systemSubscription.$inferSelect;

/**
 * Get current system subscription configuration
 */
export async function getSystemSubscription(): Promise<SubscriptionRecord> {
  const [record] = await db
    .select()
    .from(systemSubscription)
    .where(eq(systemSubscription.id, "default"))
    .limit(1);

  if (record) return record;

  // Fallback defaults if table was empty
  const defaultReasons: ReasonPoint[] = [
    {
      id: "1",
      labelEn: "High-Availability Cloud Servers & Edge Compute",
      labelAr: "بنية تحتية سحابية عالية الاستقرار وخوادم إيدج السريعة",
      category: "HOSTING",
      active: true,
    },
    {
      id: "2",
      labelEn: "Automated Real-Time Database Redundancy & Cold Storage",
      labelAr: "نسخ احتياطي فوري متكرر وتخزين سحابي لقواعد البيانات",
      category: "DATABASE",
      active: true,
    },
    {
      id: "3",
      labelEn: "24/7 AI Lead Bot & WhatsApp Token Infrastructure Quotas",
      labelAr: "حصص واجهة برمجة بوت الذكاء الاصطناعي وبوابة واتساب للأعمال",
      category: "AI_QUOTAS",
      active: true,
    },
    {
      id: "4",
      labelEn: "Enterprise RBAC Security, SSL & Data Encryption Audits",
      labelAr: "نظام حماية وتشفير متقدم وسجلات التدقيق ومطابقة الأمان",
      category: "SECURITY",
      active: true,
    },
    {
      id: "5",
      labelEn: "Dedicated Developer SLA & Incident Response",
      labelAr: "اتفاقية صيانة برمجية ودعم فني مخصص على مدار الساعة",
      category: "SUPPORT",
      active: true,
    },
  ];

  const [inserted] = await db
    .insert(systemSubscription)
    .values({
      id: "default",
      isLocked: false,
      amount: "15000.00",
      currency: "EGP",
      reasonPoints: defaultReasons,
    })
    .returning();

  return inserted;
}

/**
 * Update system subscription settings
 */
export async function updateSystemSubscription(data: Partial<Omit<SubscriptionRecord, "id">>) {
  const [updated] = await db
    .update(systemSubscription)
    .set({
      ...data,
      updatedAt: new Date(),
    })
    .where(eq(systemSubscription.id, "default"))
    .returning();

  return updated;
}

/**
 * Check if the site is currently locked by subscription enforcement
 */
export async function checkIsSystemLocked(): Promise<{
  isLocked: boolean;
  isScheduled: boolean;
  hoursRemaining: number | null;
  config: SubscriptionRecord;
}> {
  try {
    const config = await getSystemSubscription();
    const now = new Date();

    // 1. Check manual immediate lock
    if (config.isLocked) {
      return {
        isLocked: true,
        isScheduled: false,
        hoursRemaining: 0,
        config,
      };
    }

    // 2. Check scheduled lock date
    if (config.lockAt) {
      const lockDate = new Date(config.lockAt);
      const diffMs = lockDate.getTime() - now.getTime();
      const hoursRemaining = Math.max(0, Math.round(diffMs / (1000 * 60 * 60)));

      if (now >= lockDate) {
        return {
          isLocked: true,
          isScheduled: true,
          hoursRemaining: 0,
          config,
        };
      }

      return {
        isLocked: false,
        isScheduled: true,
        hoursRemaining,
        config,
      };
    }

    return {
      isLocked: false,
      isScheduled: false,
      hoursRemaining: null,
      config,
    };
  } catch (err) {
    console.error("[checkIsSystemLocked] DB query error:", err);
    // In case of error, fail open to avoid accidental lockouts
    return {
      isLocked: false,
      isScheduled: false,
      hoursRemaining: null,
      config: {
        id: "default",
        isLocked: false,
        lockAt: null,
        gracePeriodHours: 24,
        amount: "15000.00",
        currency: "EGP",
        billingPeriod: "Annual Renewal",
        reasonPoints: [],
        titleEn: "Platform License Renewal Required",
        titleAr: "تجديد ترخيص النظام مطلوب للاستمرار",
        messageEn: "Your enterprise platform maintenance and infrastructure subscription is due.",
        messageAr: "انتهت فترة اشتراك البنية التحتية والصيانة للمنصة.",
        paymentMethodEn: "Instapay / Bank Wire",
        paymentMethodAr: "انستاباي / تحويل بنكي",
        paymentDetailsEn: "Instapay: dev-team@instapay",
        paymentDetailsAr: "انستاباي: dev-team@instapay",
        contactWhatsapp: "+201000002026",
        lastModifiedBy: null,
        updatedAt: new Date(),
      },
    };
  }
}
