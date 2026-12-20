// ============================================================
// Bidirectional Translation Dictionary & Helpers for CRM Leads
// Handles dynamic language switching in Leads Table & Details
// ============================================================

interface TranslationPair {
  en: string;
  ar: string;
}

const DICTIONARY: TranslationPair[] = [
  // --- Service Pillars & Inquiries ---
  { en: "Virtual Office Contracts", ar: "عقود افتراضية" },
  { en: "Physical Office Rent", ar: "إيجار فعلي" },
  { en: "Company Setup & Taxes", ar: "تأسيس الشركات والضرائب" },
  { en: "Company Setup & Tax", ar: "تأسيس الشركات والضرائب" },
  { en: "Direct Inquiry", ar: "استفسار مباشر" },
  { en: "GAFI Legal Setup", ar: "التأسيس القانوني وهيئة الاستثمار" },
  { en: "Tax Registry & Bookkeeping", ar: "البطاقة الضريبية والدفاتر" },
  { en: "Virtual & Commercial Address", ar: "المقرات والعناوين التجارية" },
  { en: "Executive Workspaces", ar: "مساحات العمل التنفيذية" },
  { en: "Corporate Branding & Web", ar: "الهوية البصرية وبرمجة المواقع" },

  // --- Entity & Business Types ---
  { en: "Direct Service Card Inquiry", ar: "استفسار مباشر من بطاقة الخدمة" },
  { en: "Contact Message", ar: "رسالة تواصل" },
  { en: "LLC", ar: "شركة ذات مسؤولية محدودة (ذ.م.م)" },
  { en: "Limited Liability Company", ar: "شركة ذات مسؤولية محدودة (ذ.م.م)" },
  { en: "Sole Proprietorship", ar: "شركة الشخص الواحد" },
  { en: "Joint Stock", ar: "شركة مساهمة" },
  { en: "General Partnership", ar: "شركة تضامن" },
  { en: "Branch of Foreign Company", ar: "فرع شركة أجنبية" },

  // --- Preferred Contact ---
  { en: "WhatsApp", ar: "واتساب" },
  { en: "Phone", ar: "اتصال هاتفي" },
  { en: "Email", ar: "البريد الإلكتروني" },

  // --- Space Requirements ---
  { en: "Physical Office / Workspace", ar: "مكتب فعلي / مساحة عمل" },
  { en: "Virtual Office / Address", ar: "مقر وعنوان تجاري مرخص" },
  { en: "Coworking Space", ar: "مساحة عمل مشتركة" },
  { en: "Private Suite", ar: "مكتب خاص مغلق" },
];

import {
  FORM_INDUSTRIES,
  FORM_BUSINESS_TYPES,
  FORM_SERVICES,
  FORM_SPACE_OPTIONS,
  FORM_BRAND_STYLES,
  FORM_BRAND_ELEMENTS,
} from "@/data/form-options";

/**
 * Translates any recognized service, industry, or term to the target language
 */
export function translateLeadTerm(term: string | null | undefined, isArabic: boolean): string {
  if (!term || !term.trim()) return isArabic ? "غير محدد" : "Not Specified";

  const trimmed = term.trim();

  // Check form-options arrays
  const allFormOptions = [
    ...FORM_INDUSTRIES,
    ...FORM_BUSINESS_TYPES,
    ...FORM_SERVICES,
    ...FORM_SPACE_OPTIONS,
    ...FORM_BRAND_STYLES,
    ...FORM_BRAND_ELEMENTS,
  ];

  for (const opt of allFormOptions) {
    if (
      opt.labelEn.toLowerCase() === trimmed.toLowerCase() ||
      opt.id.toLowerCase() === trimmed.toLowerCase()
    ) {
      return isArabic ? opt.labelAr : opt.labelEn;
    }
    if (opt.labelAr === trimmed) {
      return isArabic ? opt.labelAr : opt.labelEn;
    }
  }

  // Find direct match in dictionary
  for (const pair of DICTIONARY) {
    if (pair.en.toLowerCase() === trimmed.toLowerCase()) {
      return isArabic ? pair.ar : pair.en;
    }
    if (pair.ar === trimmed) {
      return isArabic ? pair.ar : pair.en;
    }
  }

  return trimmed;
}

/**
 * Translates submission source code to readable bilingual label
 */
export function translateLeadSource(source: string | null | undefined, isArabic: boolean): string {
  switch ((source || "").toUpperCase()) {
    case "META_AD":
    case "FACEBOOK":
    case "INSTAGRAM":
      return isArabic ? "إعلان ميتا (Meta Ad)" : "Meta ad";
    case "WEBSITE":
    case "6_STEP_FORM":
    case "CONTACT_FORM":
    case "SERVICE_CARD":
      return isArabic ? "الموقع الإلكتروني" : "Website";
    case "WHATSAPP":
      return isArabic ? "واتساب" : "WhatsApp";
    case "PHONE_CALL":
      return isArabic ? "مكالمة هاتفية" : "Phone call";
    case "WALK_IN":
    case "ADMIN_CREATED":
      return isArabic ? "زيارة مباشرة / يدوي" : "Walk-in";
    case "EXCEL_IMPORT":
      return isArabic ? "استيراد إكسل" : "Excel import";
    default:
      return isArabic ? "الموقع الإلكتروني" : "Website";
  }
}

/**
 * Translates legal establishment status
 */
export function translateEstablishedStatus(status: string | null | undefined, isArabic: boolean): string {
  if (!status) return isArabic ? "غير محدد" : "Not Specified";
  const upper = status.toUpperCase();
  if (upper === "YES") return isArabic ? "شركة قائمة بالفعل" : "Established Business";
  if (upper === "NO") return isArabic ? "تحت التأسيس" : "Startup / Forming";
  if (upper === "NOT_SURE") return isArabic ? "غير محدد" : "Not Sure";
  return status;
}

/**
 * Handles compound company names like "John Doe (Virtual Office Contracts)"
 * and translates the parenthetical service title to match the active language.
 */
export function translateCompanyName(companyName: string | null | undefined, isArabic: boolean): string {
  if (!companyName || !companyName.trim()) return isArabic ? "غير محدد" : "Not Specified";

  const match = companyName.match(/^(.*?)\s*\((.*?)\)$/);
  if (match) {
    const mainName = match[1].trim();
    const serviceTag = match[2].trim();
    const translatedService = translateLeadTerm(serviceTag, isArabic);
    return `${mainName} (${translatedService})`;
  }

  return companyName;
}

/**
 * Translates Lead Pipeline Status to readable bilingual label
 */
export function translateLeadStatus(status: string | null | undefined, isArabic: boolean): string {
  if (!status) return isArabic ? "عميل جديد" : "New lead";
  const s = status.toUpperCase();
  switch (s) {
    case "NEW":
      return isArabic ? "عميل جديد" : "New lead";
    case "CONTACTED":
      return isArabic ? "تم التواصل" : "Contacted";
    case "QUALIFIED":
    case "IN_PROGRESS":
      return isArabic ? "عميل مؤهل" : "Qualified";
    case "SITE_VISIT_BOOKED":
      return isArabic ? "تم حجز معاينة" : "Site visit booked";
    case "OFFER_EOI":
    case "ON_HOLD":
      return isArabic ? "عرض / إبداء رغبة" : "Offer / EOI";
    case "RESERVED":
      return isArabic ? "وحدة محجوزة" : "Reserved";
    case "CONTRACT_SIGNED":
      return isArabic ? "تم توقيع العقد" : "Contract signed";
    case "COMMISSION_COLLECTED":
    case "COMPLETED":
      return isArabic ? "تم تحصيل العمولة" : "Commission collected";
    case "LOST":
    case "CANCELLED":
      return isArabic ? "مفقود / مغلق" : "Lost";
    default:
      return status;
  }
}

/**
 * Translates Lead Priority to readable bilingual label
 */
export function translateLeadPriority(priority: string | null | undefined, isArabic: boolean): string {
  if (!priority) return isArabic ? "عادية" : "Normal";
  const p = priority.toUpperCase();
  switch (p) {
    case "LOW":
      return isArabic ? "منخفضة" : "Low";
    case "NORMAL":
      return isArabic ? "عادية" : "Normal";
    case "HIGH":
      return isArabic ? "عالية" : "High";
    case "URGENT":
      return isArabic ? "عاجلة وطارئة" : "Urgent";
    default:
      return priority;
  }
}

/**
 * Translates Notification Type code to clean readable label
 */
export function translateNotificationType(type: string | null | undefined, isArabic: boolean): string {
  if (!type) return isArabic ? "إشعار" : "Notification";
  switch (type.toUpperCase()) {
    case "LEAD_CREATED":
      return isArabic ? "طلب عميل جديد" : "Lead Created";
    case "LEAD_ASSIGNED":
      return isArabic ? "إسناد عميل" : "Lead Assigned";
    case "STATUS_CHANGED":
      return isArabic ? "تحديث المرحلة" : "Status Change";
    case "PRIORITY_CHANGED":
      return isArabic ? "تحديث الأولوية" : "Priority Change";
    case "NOTE_ADDED":
      return isArabic ? "إضافة ملاحظة" : "Note Added";
    case "FOLLOW_UP":
      return isArabic ? "متابعة مجدولة" : "Follow-up Scheduled";
    default:
      return type.replace(/_/g, " ");
  }
}

/**
 * Translates embedded status / priority / role tokens in notification messages
 * e.g., "من COMPLETED إلى IN_PROGRESS" -> "من مكتمل وناجح إلى قيد المتابعة والعمل"
 */
export function translateNotificationMessage(message: string | null | undefined, isArabic: boolean): string {
  if (!message) return "";
  if (!isArabic) return message;

  const replacements: [RegExp, string][] = [
    [/\bIN_PROGRESS\b/g, "قيد المتابعة والعمل"],
    [/\bCOMPLETED\b/g, "مكتمل وناجح"],
    [/\bCONTACTED\b/g, "تم التواصل"],
    [/\bON_HOLD\b/g, "معلق مؤقتاً"],
    [/\bCANCELLED\b/g, "ملغي"],
    [/\bNEW\b/g, "جديد"],
    [/\bURGENT\b/g, "عاجلة وطارئة"],
    [/\bHIGH\b/g, "عالية"],
    [/\bNORMAL\b/g, "عادية"],
    [/\bLOW\b/g, "منخفضة"],
    [/\bSuper Admin\b/gi, "المشرف العام"],
    [/\bSUPER_ADMIN\b/g, "مشرف عام"],
    [/\bADMIN\b/g, "مسؤول"],
  ];

  let result = message;
  for (const [regex, replacement] of replacements) {
    result = result.replace(regex, replacement);
  }
  return result;
}

/**
 * Translates Activity Audit Action code to readable bilingual label
 */
export function translateActivityAction(action: string | null | undefined, isArabic: boolean): string {
  if (!action) return isArabic ? "إجراء غير محدد" : "Unknown Action";
  if (!isArabic) return action.replace(".", " ").toUpperCase();

  const map: Record<string, string> = {
    "lead.created": "إنشاء طلب جديد",
    "lead.created_manually": "إضافة عميل يدوياً",
    "lead.created_from_whatsapp": "عميل جديد من واتساب",
    "lead.created_from_facebook": "عميل جديد من فيسبوك ماسنجر",
    "lead.created_from_instagram": "عميل جديد من إنستغرام",
    "lead.updated": "تحديث بيانات الطلب",
    "lead.deleted": "حذف الطلب",
    "lead.assigned": "إسناد العميل لموظف",
    "lead.status_changed": "تحديث مرحلة الطلب",
    "lead.priority_changed": "تحديث أولوية الطلب",
    "lead.follow_up_updated": "تحديث موعد المتابعة",
    "note.added": "إضافة ملاحظة داخلية",
    "note.updated": "تعديل ملاحظة",
    "note.deleted": "حذف ملاحظة",
    "admin.created": "إنشاء حساب مسؤول",
    "admin.updated": "تحديث بيانات مسؤول",
    "admin.disabled": "تعطيل حساب مسؤول",
    "admin.reactivated": "إعادة تفعيل مسؤول",
    "admin.permissions_changed": "تعديل الصلاحيات",
    "contact.created": "رسالة تواصل جديدة",
    "settings.updated": "تحديث إعدادات النظام",
    "notifications.clear_read": "حذف الإشعارات المقروءة",
    "note.section_added": "إضافة ملاحظة على قسم",
    "database.backup_created": "إنشاء نقطة استعادة احتياطية",
    "database.restore_executed": "استعادة قاعدة البيانات",
  };

  return map[action] || action.replace(".", " ").toUpperCase();
}

