import { createHmac, timingSafeEqual } from "node:crypto";
import { db } from "@/db";
import { businessRequests, crmTasks, activityLogs, notifications } from "@/db/schema";
import { pickNextRoundRobinAgent } from "@/db/queries/skylux";
import { validateEgyptOrIntlPhone, canonicalPhoneKey } from "@/lib/phone-validation";
import { sql } from "drizzle-orm";

export function validSignature(raw: string, signature: string | null) {
  const secret = process.env.META_APP_SECRET;
  if (!secret || !signature || !/^sha256=[0-9a-f]{64}$/.test(signature)) return false;
  return timingSafeEqual(
    createHmac("sha256", secret).update(raw).digest(),
    Buffer.from(signature.slice(7), "hex"),
  );
}
type Field = { name: string; values: string[] };
export async function intakeAd(id: string) {
  if (!/^\d+$/.test(id)) throw Error("Invalid lead ID");
  const token = process.env.META_PAGE_ACCESS_TOKEN || process.env.FACEBOOK_PAGE_ACCESS_TOKEN;
  if (!token) throw Error("Missing page token");
  const version = process.env.META_GRAPH_VERSION || "v22.0";
  if (!/^v[0-9]+\.[0-9]+$/.test(version)) throw Error("Invalid Meta Graph version");
  const res = await fetch(
    "https://graph.facebook.com/" + version + "/" + id + "?fields=field_data,campaign_id,ad_id,form_id",
    { headers: { Authorization: "Bearer " + token }, signal: AbortSignal.timeout(6500), cache: "no-store" },
  );
  if (!res.ok) throw Error("Lead retrieval failed");
  const data = await res.json();
  const fields = Object.fromEntries((data.field_data as Field[]).map((f) => [f.name, f.values[0]?.trim()]));
  const name = fields.full_name || [fields.first_name, fields.last_name].filter(Boolean).join(" ");
  const phone = validateEgyptOrIntlPhone(fields.phone_number || fields.phone);
  if (!name || !phone.valid) {
    await db
      .insert(activityLogs)
      .values({
        action: "lead.meta_invalid",
        metadata: { requestId: "META-" + id, reason: !name ? "missing_name" : "invalid_phone" },
      });
    return "invalid";
  }
  const requestId = "META-" + id;

  return db.transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${phone.digitsKey}))`);
    const leads = await tx
      .select({
        id: businessRequests.id,
        requestId: businessRequests.requestId,
        phone: businessRequests.phone,
        alt: businessRequests.secondaryPhone,
        whatsapp: businessRequests.whatsapp,
      })
      .from(businessRequests);
    if (
      leads.some(
        (l) =>
          l.requestId === requestId ||
          [l.phone, l.alt, l.whatsapp].some((n) => canonicalPhoneKey(n) === phone.digitsKey),
      )
    )
      return "duplicate";
    await tx.execute(sql`select pg_advisory_xact_lock(hashtext('skylux:meta:assignment'))`);
    const owner = await pickNextRoundRobinAgent(tx);
    const followUpAt = new Date(Date.now() + 1800000);
    const [lead] = await tx
      .insert(businessRequests)
      .values({
        name,
        requestId,
        phone: phone.normalized,
        email: fields.email,
        companyName: "",
        industry: "",
        businessType: "",
        source: "META_AD",
        campaign: data.campaign_id || data.form_id,
        assignedTo: owner?.id,
        assignedAt: owner ? new Date() : null,
        status: "NEW",
        followUpAt,
      })
      .returning();
    await tx.insert(activityLogs).values({
      leadId: lead.id,
      action: "lead.created_from_meta_ad",
      metadata: { requestId, ad: data.ad_id, campaign: data.campaign_id },
    });
    if (owner) {
      await tx
        .insert(crmTasks)
        .values({
          leadId: lead.id,
          leadName: name,
          leadPhone: phone.normalized,
          assignedTo: owner.id,
          assignedName: owner.name,
          taskType: "CALL",
          title: "Meta · " + name,
          dueAt: followUpAt,
          status: "OPEN",
        });
      await tx.insert(notifications).values({
        userId: owner.id,
        leadId: lead.id,
        type: "LEAD_ASSIGNED",
        titleEn: "New Meta lead",
        titleAr: "عميل جديد من ميتا",
        messageEn: name,
        messageAr: name,
        link: "/admin/leads/" + lead.id,
      });
    }
    return "created";
  });
}
