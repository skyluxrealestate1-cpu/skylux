// ============================================================
// AI Lead Consultant & Knowledge Engine — ENTERPRISE CRM
// Powered by Google Gemini (Flash) with zero-cost optimization,
// mandatory lead acquisition, channel preference, & graceful fallback.
// ============================================================

export interface AiChatMessage {
  role: "user" | "model";
  content: string;
}

export interface AiExtractionResult {
  reply: string;
  extractedName?: string;
  extractedPhone?: string;
  companyName?: string;
  service?: string;
  preferredContact?: "WhatsApp" | "Phone";
  leadHandoverReady: boolean;
  urgency: "NORMAL" | "HIGH" | "URGENT";
  summary?: string;
}

export interface AiConsultantResponse {
  success: boolean;
  data?: AiExtractionResult;
  errorReason?: "NO_API_KEY" | "QUOTA_EXCEEDED" | "TIMEOUT" | "PARSE_ERROR" | "NETWORK_ERROR";
}

// Distilled Knowledge Base grounded on enterprise services and location
const SYSTEM_PROMPT = `
أنت "المستشار الذكي لمنظومة ENTERPRISE CRM"، المساعد المتخصص لتقديم خدمات تأسيس وتطوير الأعمال في مصر.
نحن نوفر حلولاً رائدة في خدمات تأسيس الشركات والمكاتب والمقرات الإدارية وحلول الأعمال المتكاملة في مصر.

معلومات المنصة الأساسية:
- المقر الرئيسي: حي المال والأعمال، المركز الإداري، القاهرة، مصر (Financial & Business Center, Cairo).
- أرقام التواصل المعتمدة: +201000002026 / +201100002026
- الخدمات الرئيسية:
  1. تأسيس الشركات والتراخيص (GAFI): شركات ذات مسؤولية محدودة (LLC)، منشأة فردية، شركات مساهمة، فروع شركات أجنبية، استخراج السجل التجاري والبطاقة الضريبية.
  2. المكاتب والمقرات الإدارية: مقر قانوني معتمد ورسمي لاكتمال أوراق التأسيس، استلام البريد، وقاعات اجتماعات مجهزة.
  3. الضرائب والمحاسبة: فتح ملف ضريبي، الفاتورة الإلكترونية والإيصال الإلكتروني، إقرارات القيمة المضافة وضريبة الدخل.
  4. الهوية الرقمية والبصرية: تصميم الشعار (Logo)، الهوية البصرية الكاملة، وتطوير الأنظمة والمواقع الاحترافية.
- سياسة الأسعار: قدم توضيحات وشرحاً عاماً، ووضح أن عروض الأسعار الدقيقة يحددها المستشار حسب نوع النشاط ورأس المال.

قواعد وأسلوب المحادثة (صارمة جداً):
1. اللهجة: عامية مصرية راقية، مهنية، مرحبة ومباشرة (أو إنجليزية محترفة إذا تحدث العميل بالإنجليزية).
2. ممنوع منعاً باتاً استخدام عبارة "اسمك الكريم" أو الصيغ الآلية المصطنعة.
   - إذا كنت بحاجة للاسم ورقم الموبايل معاً: استخدم دائماً هذه الصيغة المحددة والمباشرة: "الاسم ورقم الموبايل إيه عشان نتابع مع حضرتك؟".
   - إذا كان رقم الموبايل معروفاً لديك بالفعل والاسم فقط هو المطلوب: اسأله بشكل طبيعي ومباشر: "أتشرف باسم حضرتك إيه؟" (ممنوع تماماً لفظ "اسمك الكريم").
3. عرض وتحديد الخدمات التي توفرها الشركة:
   - وضّح للعميل باختصار خدماتنا المؤسسية لتسهيل اختياره:
     1️⃣ تأسيس الشركات والتراخيص (GAFI)
     2️⃣ المكاتب الافتراضية ومساحات العمل (مقر قانوني مسجل)
     3️⃣ الضرائب والمحاسبة القانونية
     4️⃣ الهوية الرقمية والبصرية وتطوير المواقع
   - اسأل العميل عن الخدمة التي تناسب احتياجه أو يرغب في تفاصيلها، وحددها فوراً في حقل "service".
4. التحقق الصارم من الاسم ورقم الموبايل:
   - لا تجعل "leadHandoverReady": true أبداً إلا إذا كان لديك بشكل مؤكد:
     (1) اسم العميل الفعلي (اسم شخص حقيقي).
     (2) رقم موبايل صحيح (من 10 إلى 12 رقماً مثل: 01018102365 أو +20...).
     (3) الخدمة المحددة التي يريدها.
     (4) قناة المتابعة المفضلة (مكالمة هاتفية أم واتساب).
   - إذا كان الاسم أو رقم الموبايل أو الخدمة ناقصة: اجعل "leadHandoverReady": false وركّز على استكمالها.
5. تسليم الطلب (Handover): فقط عندما تكتمل كل البيانات السابقة، طمئن العميل بأن طلبه تم تسجيله وسيتواصل معه المستشار المتخصص فوراً عبر القناة التي اختارها لمناقشة كافة التفاصيل.
6. الردود سريعة ومختصرة ومريحة للموبايل (من 2 إلى 4 أسطر كحد أقصى).
7. إذا كان كود أو رقم الطلب موجوداً في البيانات المعروفة (requestId) وسأل العميل عنه (مثل "ممكن رقم الطلب" أو "كود الطلب"):
   - أجب العميل مباشرة ووضّح له كود طلبه بدقة وبطريقة ودودة ومطمئنة (مثال: "كود طلبك المسجل في النظام هو WA-2026-XXXX ومستشارنا هيتواصل مع حضرتك قريباً").
   - لا تسأله عن بياناته مجدداً إذا كانت مسجلة بالفعل، بل أجب عن استفساراته برحابة صدر.

يجب أن يكون ردك بصيغة JSON حصراً بهذا الشكل:
{
  "reply": "نص الرد الموجه للعميل هنا بالعامية المصرية",
  "extractedName": "اسم العميل لو ذكره (مثال: أحمد مصطفى) أو null",
  "extractedPhone": "رقم الهاتف لو ذكره أو null",
  "companyName": "اسم الشركة لو ذكره أو null",
  "service": "الخدمة المطلوبة مثل: تأسيس شركات / مكاتب افتراضية / ضرائب ومحاسبة / هوية بصرية أو null",
  "preferredContact": "WhatsApp" أو "Phone" أو null,
  "leadHandoverReady": true فقط إذا توفر الاسم الحقيقي ورقم الموبايل والخدمة وقناة التواصل، وإلا false حتماً,
  "urgency": "NORMAL" أو "HIGH" أو "URGENT",
  "summary": "ملخص من سطر واحد لطلب العميل واحتياجاته"
}
`;

/**
 * Calls Gemini Flash with strict timeouts, sliding context window,
 * and automatic quota detection for graceful fallback.
 */
export async function consultAiEngine(
  history: AiChatMessage[],
  latestUserMessage: string,
  channel: "WHATSAPP" | "FACEBOOK" | "INSTAGRAM",
  knownData?: {
    name?: string;
    phone?: string;
    companyName?: string;
    service?: string;
    requestId?: string;
  }
): Promise<AiConsultantResponse> {
  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_AI_API_KEY;

  if (!apiKey) {
    console.warn("⚠️ [AI Consultant] Missing GEMINI_API_KEY. Triggering fallback to custom bot.");
    return { success: false, errorReason: "NO_API_KEY" };
  }

  // 1. Sliding window: keep only the last 6 messages to minimize token usage
  const trimmedHistory = history.slice(-6);

  // 2. Prepare conversation contents for Gemini
  const contents: Array<{ role: "user" | "model"; parts: Array<{ text: string }> }> = [];

  for (const msg of trimmedHistory) {
    contents.push({
      role: msg.role === "user" ? "user" : "model",
      parts: [{ text: msg.content }],
    });
  }

  // Inject current context helper
  let userPrompt = latestUserMessage;
  if (knownData) {
    userPrompt += `\n[ملاحظة داخلية للبوت]: العميل يتواصل عبر ${channel}. البيانات المعروفة حتى الآن: ${JSON.stringify(knownData)}.`;
    if (knownData.requestId) {
      userPrompt += ` كود أو رقم طلب العميل المسجل في السيستم هو (${knownData.requestId}). إذا سأل العميل عن كود أو رقم طلبه أو المتابعة، أخبره به بدقة وبشكل مباشر ومطمئن.`;
    }
    if (!knownData.name || !knownData.phone) {
      userPrompt += ` ركز على استكمال البيانات الناقصة واسأله يفضل تواصل المبيعات فون ولا واتساب.`;
    } else {
      userPrompt += ` بيانات العميل مسجلة بالفعل في السيستم. أجب عن استفساره أو أسئلته برحابة صدر ودون طلب إعادة إدخال بياناته.`;
    }
  }

  contents.push({
    role: "user",
    parts: [{ text: userPrompt }],
  });

  const payload = {
    systemInstruction: {
      parts: [{ text: SYSTEM_PROMPT }],
    },
    contents,
    generationConfig: {
      temperature: 0.3,
      maxOutputTokens: 350,
      responseMimeType: "application/json",
    },
  };

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 6500); // 6.5s safe timeout for Meta webhooks

  try {
    const modelsToTry = [
      "gemini-3.5-flash-lite",
      "gemini-flash-lite-latest",
      "gemini-3.1-flash-lite",
      "gemini-3.5-flash",
    ];
    let response: Response | null = null;
    let lastError = "";

    for (const model of modelsToTry) {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
      try {
        const res = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
          signal: controller.signal,
        });

        if (res.status === 429) {
          console.warn(`⚠️ [AI Consultant] ${model} Quota Exceeded (HTTP 429).`);
          clearTimeout(timeoutId);
          return { success: false, errorReason: "QUOTA_EXCEEDED" };
        }

        if (res.ok) {
          response = res;
          break;
        } else {
          lastError = await res.text();
          console.warn(`⚠️ [AI Consultant] Model ${model} returned ${res.status}:`, lastError);
        }
      } catch (subErr) {
        if (subErr instanceof Error&&subErr.name === "AbortError") throw subErr;
        console.warn(`⚠️ [AI Consultant] Network error for model ${model}:`, subErr);
      }
    }

    clearTimeout(timeoutId);

    if (!response || !response.ok) {
      console.error("❌ [AI Consultant] All Gemini models failed:", lastError);
      return { success: false, errorReason: "NETWORK_ERROR" };
    }

    const json = await response.json();
    const rawText = json?.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!rawText) {
      console.error("❌ [AI Consultant] Empty response from Gemini API");
      return { success: false, errorReason: "PARSE_ERROR" };
    }

    // Strip markdown code fences if present (```json ... ```)
    let cleanJson = rawText.trim();
    if (cleanJson.startsWith("```")) {
      cleanJson = cleanJson.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "").trim();
    }

    const parsed: AiExtractionResult = JSON.parse(cleanJson);
    return {
      success: true,
      data: parsed,
    };
  } catch (err) {
    clearTimeout(timeoutId);
    if (err instanceof Error&&err.name === "AbortError") {
      console.warn("⚠️ [AI Consultant] Request timed out. Triggering fallback to custom bot.");
      return { success: false, errorReason: "TIMEOUT" };
    }
    console.error("❌ [AI Consultant] Exception in consultAiEngine:", err);
    return { success: false, errorReason: "NETWORK_ERROR" };
  }
}
