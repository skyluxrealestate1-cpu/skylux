// ============================================================
// SkyLux CRM — Strict Africa/Cairo Timezone Utilities
// Eliminates UTC -2h/-3h offset & SSR/CSR Hydration Error #418
// ============================================================

export const CAIRO_TZ = "Africa/Cairo";

export interface CairoParts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
  dateStr: string; // YYYY-MM-DD in Cairo
  dateTimeLocal: string; // YYYY-MM-DDTHH:mm in Cairo
}

export function getCairoParts(date: Date = new Date()): CairoParts {
  const dtf = new Intl.DateTimeFormat("en-CA", {
    timeZone: CAIRO_TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  });

  const map: Record<string, string> = {};
  for (const part of dtf.formatToParts(date)) {
    if (part.type !== "literal") {
      map[part.type] = part.value;
    }
  }

  const year = parseInt(map.year || "2026", 10);
  const month = parseInt(map.month || "01", 10);
  const day = parseInt(map.day || "01", 10);
  const hour = parseInt(map.hour || "00", 10);
  const minute = parseInt(map.minute || "00", 10);
  const second = parseInt(map.second || "00", 10);

  const mm = String(month).padStart(2, "0");
  const dd = String(day).padStart(2, "0");
  const hh = String(hour).padStart(2, "0");
  const mi = String(minute).padStart(2, "0");

  return {
    year,
    month,
    day,
    hour,
    minute,
    second,
    dateStr: `${year}-${mm}-${dd}`,
    dateTimeLocal: `${year}-${mm}-${dd}T${hh}:${mi}`,
  };
}

/**
 * Returns Cairo's current UTC offset in milliseconds (handles EET +02:00 and EEST +03:00 DST automatically)
 */
export function getCairoOffsetMs(refDate: Date = new Date()): number {
  const p = getCairoParts(refDate);
  const cairoAsUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  const actualUtc = Math.floor(refDate.getTime() / 1000) * 1000;
  return cairoAsUtc - actualUtc;
}

/**
 * Converts a Cairo wall-clock "YYYY-MM-DDTHH:mm" or "YYYY-MM-DD" string into an exact UTC Date
 */
export function parseCairoLocalToDate(localValue: string): Date {
  const trimmed = (localValue || "").trim();
  if (!trimmed) return new Date(NaN);

  // If already has explicit Z or +HH:MM offset, parse directly
  if (/[zZ]$|[+-]\d{2}:?\d{2}$/.test(trimmed)) {
    return new Date(trimmed);
  }

  const match = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})(?:[T\s](\d{2}):(\d{2})(?::(\d{2}))?)?$/);
  if (!match) {
    return new Date(trimmed);
  }

  const year = parseInt(match[1], 10);
  const month = parseInt(match[2], 10);
  const day = parseInt(match[3], 10);
  const hour = parseInt(match[4] || "0", 10);
  const minute = parseInt(match[5] || "0", 10);
  const second = parseInt(match[6] || "0", 10);

  const roughUtc = Date.UTC(year, month - 1, day, hour, minute, second);
  const offset1 = getCairoOffsetMs(new Date(roughUtc));
  const candidate = new Date(roughUtc - offset1);
  const offset2 = getCairoOffsetMs(candidate);
  return new Date(roughUtc - offset2);
}

/**
 * Start of today (00:00:00) in Africa/Cairo as a UTC Date
 */
export function getCairoStartOfToday(now: Date = new Date()): Date {
  const { dateStr } = getCairoParts(now);
  return parseCairoLocalToDate(`${dateStr}T00:00:00`);
}

/**
 * Default "YYYY-MM-DDTHH:mm" in Cairo time offset by `offsetMinutes`
 */
export function getDefaultCairoDateTimeInput(offsetMinutes = 120): string {
  const target = new Date(Date.now() + offsetMinutes * 60_000);
  return getCairoParts(target).dateTimeLocal;
}

/**
 * Checks whether a date/time is strictly in the past relative to Cairo's current clock
 */
export function isPastInCairo(localOrIso: string | Date, graceMinutes = 0): boolean {
  const dt = typeof localOrIso === "string" ? parseCairoLocalToDate(localOrIso) : localOrIso;
  if (isNaN(dt.getTime())) return true;
  return dt.getTime() < Date.now() - graceMinutes * 60_000;
}

export function formatCairoDate(
  input: Date | string | null | undefined,
  isArabic = false,
  includeWeekday = true
): string {
  if (!input) return "";
  const dt = typeof input === "string" ? new Date(input) : input;
  if (isNaN(dt.getTime())) return "";
  return new Intl.DateTimeFormat(isArabic ? "ar-EG" : "en-GB", {
    timeZone: CAIRO_TZ,
    ...(includeWeekday ? { weekday: "short" } : {}),
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(dt);
}

export function formatCairoShortDay(
  input: Date | string | null | undefined,
  isArabic = false
): string {
  if (!input) return "";
  const dt = typeof input === "string" ? new Date(input) : input;
  if (isNaN(dt.getTime())) return "";
  return new Intl.DateTimeFormat(isArabic ? "ar-EG" : "en-GB", {
    timeZone: CAIRO_TZ,
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(dt);
}

export function formatCairoTime(
  input: Date | string | null | undefined,
  isArabic = false
): string {
  if (!input) return "";
  const dt = typeof input === "string" ? new Date(input) : input;
  if (isNaN(dt.getTime())) return "";
  return new Intl.DateTimeFormat(isArabic ? "ar-EG" : "en-GB", {
    timeZone: CAIRO_TZ,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(dt);
}

export function formatCairoDateTime(
  input: Date | string | null | undefined,
  isArabic = false
): string {
  if (!input) return "";
  const dt = typeof input === "string" ? new Date(input) : input;
  if (isNaN(dt.getTime())) return "";
  return `${formatCairoShortDay(dt, isArabic)} ${formatCairoTime(dt, isArabic)}`;
}
