// ============================================================
// SkyLux Properties × B-Blox — 9 Sales Stages Engine (PDF Page 3)
// ============================================================
import type { SkyLuxStage } from "@/types";

export interface SkyLuxStageDefinition {
  code: SkyLuxStage;
  order: number;
  numberLabel: string;
  labelEn: string;
  labelAr: string;
  movesHereWhenEn: string;
  movesHereWhenAr: string;
  neededToMoveOnEn: string;
  neededToMoveOnAr: string;
  pillStyle: "neutral" | "gold" | "won" | "lost" | "navy";
}

export const SKYLUX_STAGE_DEFINITIONS: SkyLuxStageDefinition[] = [
  {
    code: "NEW",
    order: 1,
    numberLabel: "1",
    labelEn: "New lead",
    labelAr: "عميل جديد",
    movesHereWhenEn: "It arrives from any source",
    movesHereWhenAr: "يصل العميل من أي مصدر إعلاني أو مباشر",
    neededToMoveOnEn: "An agent, assigned automatically",
    neededToMoveOnAr: "تعيين مستشار عقاري تلقائياً",
    pillStyle: "gold",
  },
  {
    code: "CONTACTED",
    order: 2,
    numberLabel: "2",
    labelEn: "Contacted",
    labelAr: "تم التواصل",
    movesHereWhenEn: "The first call or WhatsApp is logged",
    movesHereWhenAr: "تسجيل أول مكالمة أو رسالة واتساب",
    neededToMoveOnEn: "Budget, area and unit type",
    neededToMoveOnAr: "تحديد الميزانية والمنطقة ونوع الوحدة",
    pillStyle: "neutral",
  },
  {
    code: "QUALIFIED",
    order: 3,
    numberLabel: "3",
    labelEn: "Qualified",
    labelAr: "عميل مؤهل",
    movesHereWhenEn: "Budget, area and timing are confirmed",
    movesHereWhenAr: "تأكيد الميزانية والمنطقة وتوقيت الشراء",
    neededToMoveOnEn: "A site visit date",
    neededToMoveOnAr: "تحديد موعد معاينة الموقع",
    pillStyle: "gold",
  },
  {
    code: "SITE_VISIT_BOOKED",
    order: 4,
    numberLabel: "4",
    labelEn: "Site visit booked",
    labelAr: "تم حجز معاينة",
    movesHereWhenEn: "The visit is on the calendar",
    movesHereWhenAr: "إدراج موعد المعاينة في جدول المستشار",
    neededToMoveOnEn: "Visit marked done, with feedback",
    neededToMoveOnAr: "إتمام المعاينة وتسجيل انطباع المشتري",
    pillStyle: "neutral",
  },
  {
    code: "OFFER_EOI",
    order: 5,
    numberLabel: "5",
    labelEn: "Offer / EOI",
    labelAr: "عرض / إبداء رغبة",
    movesHereWhenEn: "The buyer picks a unit and pays an EOI",
    movesHereWhenAr: "اختيار الوحدة وسداد مبلغ إبداء الرغبة",
    neededToMoveOnEn: "The unit and the EOI amount",
    neededToMoveOnAr: "تحديد الوحدة وقيمة إبداء الرغبة (EOI)",
    pillStyle: "gold",
  },
  {
    code: "RESERVED",
    order: 6,
    numberLabel: "6",
    labelEn: "Reserved",
    labelAr: "وحدة محجوزة",
    movesHereWhenEn: "The reservation is paid to the developer",
    movesHereWhenAr: "سداد دفعة الحجز للمطور العقاري",
    neededToMoveOnEn: "The reservation receipt",
    neededToMoveOnAr: "إرفاق إيصال الحجز",
    pillStyle: "navy",
  },
  {
    code: "CONTRACT_SIGNED",
    order: 7,
    numberLabel: "7",
    labelEn: "Contract signed",
    labelAr: "تم توقيع العقد",
    movesHereWhenEn: "The buyer signs with the developer",
    movesHereWhenAr: "توقيع العقد الرسمي مع المطور",
    neededToMoveOnEn: "Contract date and final price",
    neededToMoveOnAr: "تاريخ التعاقد والسعر النهائي",
    pillStyle: "won",
  },
  {
    code: "COMMISSION_COLLECTED",
    order: 8,
    numberLabel: "8",
    labelEn: "Commission collected",
    labelAr: "تم تحصيل العمولة",
    movesHereWhenEn: "The developer pays SkyLux (won)",
    movesHereWhenAr: "تحصيل عمولة SkyLux من المطور (صفقة رابحة)",
    neededToMoveOnEn: "Commission amount and agent share",
    neededToMoveOnAr: "قيمة العمولة ونسبة المستشار",
    pillStyle: "won",
  },
  {
    code: "LOST",
    order: 9,
    numberLabel: "×",
    labelEn: "Lost",
    labelAr: "مفقود / مغلق",
    movesHereWhenEn: "The buyer stops, at any stage",
    movesHereWhenAr: "توقف المشتري في أي مرحلة",
    neededToMoveOnEn: "A lost reason, required",
    neededToMoveOnAr: "سبب الإغلاق (إلزامي)",
    pillStyle: "lost",
  },
];

export function normalizeToSkyLuxStage(rawStatus: string | null | undefined): SkyLuxStage {
  const s = (rawStatus || "NEW").toUpperCase();
  switch (s) {
    case "NEW":
      return "NEW";
    case "CONTACTED":
      return "CONTACTED";
    case "QUALIFIED":
    case "IN_PROGRESS":
      return "QUALIFIED";
    case "SITE_VISIT_BOOKED":
      return "SITE_VISIT_BOOKED";
    case "OFFER_EOI":
    case "ON_HOLD":
      return "OFFER_EOI";
    case "RESERVED":
      return "RESERVED";
    case "CONTRACT_SIGNED":
      return "CONTRACT_SIGNED";
    case "COMMISSION_COLLECTED":
    case "COMPLETED":
      return "COMMISSION_COLLECTED";
    case "LOST":
    case "CANCELLED":
      return "LOST";
    default:
      return "NEW";
  }
}

export function getSkyLuxStageDef(rawStatus: string | null | undefined): SkyLuxStageDefinition {
  const code = normalizeToSkyLuxStage(rawStatus);
  return (
    SKYLUX_STAGE_DEFINITIONS.find((d) => d.code === code) ||
    SKYLUX_STAGE_DEFINITIONS[0]
  );
}

export function getNextSkyLuxStage(rawStatus: string | null | undefined): SkyLuxStageDefinition | null {
  const current = getSkyLuxStageDef(rawStatus);
  if (current.code === "COMMISSION_COLLECTED" || current.code === "LOST") return null;
  return SKYLUX_STAGE_DEFINITIONS.find((d) => d.order === current.order + 1) || null;
}

export function formatEgpShort(amount: number | string | null | undefined, isArabic = false): string {
  const num = typeof amount === "string" ? parseFloat(amount) : Number(amount || 0);
  if (!num || isNaN(num)) return isArabic ? "0 ج.م" : "EGP 0";
  if (num >= 1_000_000) {
    const m = +(num / 1_000_000).toFixed(2);
    return isArabic ? `${m} مليون ج.م` : `EGP ${m}M`;
  }
  if (num >= 1_000) {
    const k = +(num / 1_000).toFixed(0);
    return isArabic ? `${k} ألف ج.م` : `EGP ${k}K`;
  }
  return isArabic ? `${num.toLocaleString()} ج.م` : `EGP ${num.toLocaleString()}`;
}
