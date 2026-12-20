export interface SiteSettingsData {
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
}

export const DEFAULT_SITE_SETTINGS: SiteSettingsData = {
  phone1: "+201000002026",
  phone2: "+201100002026",
  whatsapp1: "+201000002026",
  whatsapp2: "+201100002026",
  floatingWhatsapp: "+201000002026",
  email: "contact@enterprise-crm.com",
  addressEn: "Financial & Business District, Cairo, Egypt",
  addressAr: "حي المال والأعمال، القاهرة، مصر",
  mapEmbedUrl: "",
  mapDirectUrl: "",
  tiktokUrl: "",
  instagramUrl: "",
  facebookUrl: "",
  twitterUrl: "",
  linkedinUrl: "",
  youtubeUrl: ""
};
