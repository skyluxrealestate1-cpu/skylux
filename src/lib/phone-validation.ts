// ============================================================
// SkyLux CRM — Egyptian & International Mobile/Phone Validator
// Enforced identically on Client Forms & Server Actions (Bug #6)
// ============================================================

export interface PhoneValidationResult {
  valid: boolean;
  normalized: string; // Clean format for DB & matching
  digitsKey: string;  // Canonical digit key for duplicate matching
  errorEn?: string;
  errorAr?: string;
}

/**
 * Validates Egyptian numbers (010/011/012/015 + 8 digits, or +20 / 0020)
 * and International E.164 numbers (+[country][number], 8–15 digits).
 * Rejects any alphabetic characters or malformed input (e.g. "abc").
 */
export function validateEgyptOrIntlPhone(raw: string | null | undefined): PhoneValidationResult {
  const input = (raw || "").trim().replace(/[٠-٩]/g,n=>String(n.charCodeAt(0)-1632));
  if (!input) {
    return {
      valid: false,
      normalized: "",
      digitsKey: "",
      errorEn: "Mobile number is required.",
      errorAr: "رقم الموبايل مطلوب.",
    };
  }

  // Reject any letters or invalid characters (allow only digits, +, spaces, hyphens, parentheses)
  if (!/^[+\d][\d\s\-()]+$/.test(input) || /[a-zA-Z\u0600-\u06FF]/.test(input)) {
    return {
      valid: false,
      normalized: "",
      digitsKey: "",
      errorEn: "Invalid phone number: enter a valid Egyptian (010/011/012/015) or international (+...) number.",
      errorAr: "رقم الهاتف غير صحيح: أدخل رقماً مصرياً صحيحاً (010/011/012/015) أو رقماً دولياً يبدأ بـ (+).",
    };
  }

  // Strip spaces, dashes, parentheses
  let compact = input.replace(/[\s\-()]/g, "");
  if (compact.startsWith("00")) {
    compact = "+" + compact.slice(2);
  }

  // Ensure '+' only appears at index 0
  if (compact.indexOf("+", 1) !== -1) {
    return {
      valid: false,
      normalized: "",
      digitsKey: "",
      errorEn: "Invalid phone format.",
      errorAr: "صيغة رقم الهاتف غير صحيحة.",
    };
  }

  // Case 1: Local Egyptian Mobile (010 / 011 / 012 / 015 + 8 digits = 11 digits)
  if (/^01[0125]\d{8}$/.test(compact)) {
    return {
      valid: true,
      normalized: compact,
      digitsKey: "20" + compact.slice(1),
    };
  }

  // Case 2: International Egyptian Mobile (+2010 / +2011 / +2012 / +2015 + 8 digits, or +2001...)
  if (/^\+?200?1[0125]\d{8}$/.test(compact)) {
    const last10 = compact.slice(-10); // 10xxxxxxxx
    return {
      valid: true,
      normalized: "+20" + last10,
      digitsKey: "20" + last10,
    };
  }

  // Case 3: Egyptian Landline (02 + 8 digits or 0[3-9] + 7-8 digits)
  if (/^0(2\d{8}|[3-9]\d{7,8})$/.test(compact)) {
    return {
      valid: true,
      normalized: compact,
      digitsKey: "20" + compact.slice(1),
    };
  }

  // Case 4: International Number (must start with '+' and non-zero country code, 8 to 15 digits total)
  // Note: If country code is +20, it must match valid Egyptian pattern above
  if (compact.startsWith("+")) {
    if (compact.startsWith("+20")) {
      return {
        valid: false,
        normalized: "",
        digitsKey: "",
        errorEn: "Invalid Egyptian number after +20 (expected 10, 11, 12, or 15 followed by 8 digits).",
        errorAr: "رقم مصري غير صحيح بعد +20 (يجب أن يبدأ بـ 10 أو 11 أو 12 أو 15 متبوعاً بـ 8 أرقام).",
      };
    }
    if (/^\+[1-9]\d{7,14}$/.test(compact)) {
      return {
        valid: true,
        normalized: compact,
        digitsKey: compact.slice(1),
      };
    }
  }

  return {
    valid: false,
    normalized: "",
    digitsKey: "",
    errorEn: "Enter a valid 11-digit Egyptian mobile (e.g. 01012345678) or international number with +country code.",
    errorAr: "يرجى إدخال رقم موبايل مصري مكون من 11 رقماً (مثال 01012345678) أو رقم دولي مسبوق بكود الدولة (+).",
  };
}

/**
 * Normalizes any stored phone string to a comparable digit key for duplicate detection
 */
export function canonicalPhoneKey(phone: string | null | undefined): string {
  const digits=(phone||"").replace(/[٠-٩]/g,n=>String(n.charCodeAt(0)-1632)).replace(/\D/g,"").replace(/^00/,"");
  if(/^0(?:1[0125]\d{8}|2\d{8}|[3-9]\d{7,8})$/.test(digits))return "20"+digits.slice(1);
  if(/^2001[0125]\d{8}$/.test(digits))return "20"+digits.slice(3);
  return digits;
}
