import { db } from "../index";
import { siteSettings } from "../schema";
import { eq } from "drizzle-orm";
import { SiteSettingsData, DEFAULT_SITE_SETTINGS } from "@/types/settings";

export { DEFAULT_SITE_SETTINGS };
export type { SiteSettingsData };

export async function getSiteSettings(): Promise<SiteSettingsData> {
  try {
    const records = await db
      .select()
      .from(siteSettings)
      .where(eq(siteSettings.id, "default"))
      .limit(1);

    if (records.length > 0) {
      const r = records[0];
      return {
        phone1: r.phone1 || DEFAULT_SITE_SETTINGS.phone1,
        phone2: r.phone2 || DEFAULT_SITE_SETTINGS.phone2,
        whatsapp1: r.whatsapp1 || DEFAULT_SITE_SETTINGS.whatsapp1,
        whatsapp2: r.whatsapp2 || DEFAULT_SITE_SETTINGS.whatsapp2,
        floatingWhatsapp: r.floatingWhatsapp || DEFAULT_SITE_SETTINGS.floatingWhatsapp || r.whatsapp1 || DEFAULT_SITE_SETTINGS.whatsapp1,
        email: r.email || DEFAULT_SITE_SETTINGS.email,
        addressEn: r.addressEn || DEFAULT_SITE_SETTINGS.addressEn,
        addressAr: r.addressAr || DEFAULT_SITE_SETTINGS.addressAr,
        mapEmbedUrl: r.mapEmbedUrl || DEFAULT_SITE_SETTINGS.mapEmbedUrl,
        mapDirectUrl: r.mapDirectUrl || DEFAULT_SITE_SETTINGS.mapDirectUrl,
        tiktokUrl: r.tiktokUrl || "",
        instagramUrl: r.instagramUrl || "",
        facebookUrl: r.facebookUrl || "",
        twitterUrl: r.twitterUrl || "",
        linkedinUrl: r.linkedinUrl || "",
        youtubeUrl: r.youtubeUrl || ""
      };
    }
  } catch (err) {
    console.error("[SiteSettings] Query error:", err);
  }

  return DEFAULT_SITE_SETTINGS;
}

export async function updateSiteSettings(
  data: Partial<SiteSettingsData>,
  adminId: string
) {
  const existing = await db
    .select()
    .from(siteSettings)
    .where(eq(siteSettings.id, "default"))
    .limit(1);

  if (existing.length === 0) {
    await db.insert(siteSettings).values({
      id: "default",
      phone1: data.phone1 || DEFAULT_SITE_SETTINGS.phone1,
      phone2: data.phone2 || DEFAULT_SITE_SETTINGS.phone2,
      whatsapp1: data.whatsapp1 || DEFAULT_SITE_SETTINGS.whatsapp1,
      whatsapp2: data.whatsapp2 || DEFAULT_SITE_SETTINGS.whatsapp2,
      floatingWhatsapp: data.floatingWhatsapp || DEFAULT_SITE_SETTINGS.floatingWhatsapp || data.whatsapp1 || DEFAULT_SITE_SETTINGS.whatsapp1,
      email: data.email || DEFAULT_SITE_SETTINGS.email,
      addressEn: data.addressEn || DEFAULT_SITE_SETTINGS.addressEn,
      addressAr: data.addressAr || DEFAULT_SITE_SETTINGS.addressAr,
      mapEmbedUrl: data.mapEmbedUrl?.trim() || DEFAULT_SITE_SETTINGS.mapEmbedUrl,
      mapDirectUrl: data.mapDirectUrl?.trim() || DEFAULT_SITE_SETTINGS.mapDirectUrl,
      tiktokUrl: data.tiktokUrl?.trim() || null,
      instagramUrl: data.instagramUrl?.trim() || null,
      facebookUrl: data.facebookUrl?.trim() || null,
      twitterUrl: data.twitterUrl?.trim() || null,
      linkedinUrl: data.linkedinUrl?.trim() || null,
      youtubeUrl: data.youtubeUrl?.trim() || null,
      updatedAt: new Date(),
      updatedBy: adminId
    });
  } else {
    await db
      .update(siteSettings)
      .set({
        phone1: data.phone1 !== undefined ? data.phone1 : existing[0].phone1,
        phone2: data.phone2 !== undefined ? data.phone2 : existing[0].phone2,
        whatsapp1: data.whatsapp1 !== undefined ? data.whatsapp1 : existing[0].whatsapp1,
        whatsapp2: data.whatsapp2 !== undefined ? data.whatsapp2 : existing[0].whatsapp2,
        floatingWhatsapp: data.floatingWhatsapp !== undefined ? data.floatingWhatsapp : existing[0].floatingWhatsapp,
        email: data.email !== undefined ? data.email : existing[0].email,
        addressEn: data.addressEn !== undefined ? data.addressEn : existing[0].addressEn,
        addressAr: data.addressAr !== undefined ? data.addressAr : existing[0].addressAr,
        mapEmbedUrl: data.mapEmbedUrl !== undefined ? data.mapEmbedUrl?.trim() || null : existing[0].mapEmbedUrl,
        mapDirectUrl: data.mapDirectUrl !== undefined ? data.mapDirectUrl?.trim() || null : existing[0].mapDirectUrl,
        tiktokUrl: data.tiktokUrl !== undefined ? data.tiktokUrl?.trim() || null : existing[0].tiktokUrl,
        instagramUrl: data.instagramUrl !== undefined ? data.instagramUrl?.trim() || null : existing[0].instagramUrl,
        facebookUrl: data.facebookUrl !== undefined ? data.facebookUrl?.trim() || null : existing[0].facebookUrl,
        twitterUrl: data.twitterUrl !== undefined ? data.twitterUrl?.trim() || null : existing[0].twitterUrl,
        linkedinUrl: data.linkedinUrl !== undefined ? data.linkedinUrl?.trim() || null : existing[0].linkedinUrl,
        youtubeUrl: data.youtubeUrl !== undefined ? data.youtubeUrl?.trim() || null : existing[0].youtubeUrl,
        updatedAt: new Date(),
        updatedBy: adminId
      })
      .where(eq(siteSettings.id, "default"));
  }

  return getSiteSettings();
}
