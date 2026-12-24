// ============================================================
// WhatsApp & Meta Lead Intake Bot Engine — ENTERPRISE CRM
// Multi-step state machine with ZERO lead drop-off / instant capture
// ============================================================

import { db } from "@/db";
import { metaChatSessions, businessRequests } from "@/db/schema";
import { eq, and, or, sql, desc } from "drizzle-orm";
import { sendWhatsAppText, sendWhatsAppList } from "./whatsapp-client";
import {
  sendMessengerText,
  sendMessengerQuickReplies,
  fetchMessengerUserProfile,
} from "./messenger-client";
import { generateRequestId } from "@/lib/request-id";
import {
  createBusinessRequest,
  updateBusinessRequest,
  getBusinessRequestById,
} from "@/db/queries/business-requests";
import { dispatchNotification } from "@/db/queries/notifications";
import { logActivity } from "@/db/queries/activity";
import { consultAiEngine } from "./ai-consultant";

export interface ChatSessionData {
  whatsapp?:string;
  name?: string;
  companyName?: string;
  service?: string;
  notes?: string;
  language?: string;
  phone?: string;
  preferredContact?: "WhatsApp" | "Phone";
  messages?: Array<{ role: "user" | "model"; content: string }>;
  aiDisabled?: boolean;
}

// 4 Distinct Services as requested
export const SERVICE_OPTIONS = [
  {
    id: "srv_setup",
    number: "1",
    title: "تأسيس الشركات",
    label: "تأسيس الشركات والتراخيص (GAFI)",
    desc: "تأسيس وتراخيص الهيئة العامة للاستثمار",
  },
  {
    id: "srv_office",
    number: "2",
    title: "مكاتب افتراضية",
    label: "المكاتب الافتراضية ومساحات العمل",
    desc: "مقر قانوني مسجل ومساحات عمل تنفيذية",
  },
  {
    id: "srv_taxes",
    number: "3",
    title: "الضرائب والمحاسبة",
    label: "الضرائب والمحاسبة القانونية",
    desc: "ملف ضريبي، فاتورة إلكترونية، وإقرارات",
  },
  {
    id: "srv_branding",
    number: "4",
    title: "الهوية الرقمية والبصرية",
    label: "تصميم الهوية الرقمية والبصرية",
    desc: "لوجو، هوية بصرية كاملة، ومواقع ويب",
  },
];

/**
 * Creates or updates a verified Lead in CRM only when real name & phone are confirmed.
 * Prevents junk/empty leads with placeholder names and fake phones.
 */
async function finalizeLeadInCrm({
  channel,
  phone,
  name,
  companyName,
  service,
  preferredContact,
  notes,
  existingLeadId,
}: {
  channel: "WHATSAPP" | "FACEBOOK" | "INSTAGRAM";
  phone: string;
  name: string;
  companyName?: string;
  service?: string;
  preferredContact?: "WhatsApp" | "Phone";
  notes?: string;
  existingLeadId?: number | null;
}): Promise<{ id: number; requestId: string }> {
  const cleanDigits = (phone || "").replace(/[^0-9]/g, "");
  const cleanName = (name || "").trim();

  // Guard: strictly require a valid phone number (>= 8 digits) and a real name
  if (
    cleanDigits.length < 8 ||
    !cleanName ||
    cleanName === "عميل فيسبوك" ||
    cleanName === "عميل إنستغرام" ||
    cleanName === "عميل واتساب"
  ) {
    console.warn(`⚠️ [finalizeLeadInCrm] Blocked lead creation: Name "${cleanName}" or Phone "${phone}" is missing or invalid.`);
    return { id: existingLeadId || 0, requestId: "" };
  }

  let formattedPhone = phone.trim();
  if (!formattedPhone.startsWith("+")) {
    if (formattedPhone.startsWith("01")) {
      formattedPhone = `+2${formattedPhone}`;
    } else {
      formattedPhone = `+${cleanDigits}`;
    }
  }

  // If existing lead exists, update it
  if (existingLeadId) {
    const found = await getBusinessRequestById(existingLeadId);
    if (found) {
      await updateBusinessRequest(found.id, {
        name: cleanName,
        phone: formattedPhone,
        whatsapp: formattedPhone,
        companyName: companyName || found.companyName || "تحت التأسيس",
        services: [service || found.services?.[0] || "تأسيس الشركات والتراخيص (GAFI)"],
        preferredContact: preferredContact || found.preferredContact,
        additionalNotes: notes || found.additionalNotes,
        priority: "HIGH",
      });
      return { id: found.id, requestId: found.requestId };
    }
  }

  // Search across all historical requests, including local Egyptian formats.
  const digits = formattedPhone.replace(/[^0-9]/g, "");
  const variants = digits.startsWith("20") ? [digits, "00"+digits, "0" + digits.slice(2), digits.slice(2)] : [digits,"00"+digits];
  const [recentLead] = await db
    .select({ id: businessRequests.id, requestId: businessRequests.requestId })
    .from(businessRequests)
    .where(or(...[businessRequests.phone, businessRequests.secondaryPhone, businessRequests.whatsapp]
      .map(column => sql`regexp_replace(${column}, '[^0-9]', '', 'g') in (${sql.join(variants.map(v => sql`${v}`), sql`, `)})`)))
    .orderBy(desc(businessRequests.createdAt))
    .limit(1);

  if (recentLead) {
    console.log(`♻️ [Bot Engine] Reusing existing recent Lead ${recentLead.requestId} for ${formattedPhone}`);
    await updateBusinessRequest(recentLead.id, {
      name,
      companyName: companyName || "تحت التأسيس",
      services: [service || "تأسيس الشركات والتراخيص (GAFI)"],
      preferredContact,
      additionalNotes: notes,
      priority: "HIGH",
    });
    return { id: recentLead.id, requestId: recentLead.requestId };
  }

  // Create new verified lead in CRM
  const prefix = channel === "WHATSAPP" ? "WA" : channel === "FACEBOOK" ? "FB" : "IG";
  const requestId = generateRequestId(prefix);

  const createdLead = await createBusinessRequest({
    requestId,
    name,
    phone: formattedPhone,
    whatsapp: formattedPhone,
    companyName: companyName || "تحت التأسيس",
    industry: "تأسيس أعمال واستثمار",
    businessType: "شركة / مشروع ناشئ",
    services: [service || "تأسيس الشركات والتراخيص (GAFI)"],
    preferredContact: preferredContact || (channel === "WHATSAPP" ? "WhatsApp" : "Phone"),
    additionalNotes: notes || `طلب مكتمل عبر ${channel}`,
    source: channel,
    status: "NEW",
    priority: "HIGH",
    language: "ar",
  });

  await logActivity({
    adminId: null,
    leadId: createdLead.id,
    action: (channel === "WHATSAPP"
      ? "lead.created_from_whatsapp"
      : channel === "FACEBOOK"
      ? "lead.created_from_facebook"
      : "lead.created_from_instagram"),
    metadata: {
      phone: formattedPhone,
      requestId,
      name,
      channel,
      service,
      preferredContact,
    },
  });

  const channelTitle = channel === "WHATSAPP" ? "واتساب" : channel === "FACEBOOK" ? "فيسبوك" : "إنستغرام";
  await dispatchNotification({
    type: "LEAD_ASSIGNED",
    leadId: createdLead.id,
    titleEn: `🔥 New Verified ${channel} Lead: ${name}`,
    titleAr: `🔥 عميل جديد ومؤكد عبر ${channelTitle}: ${name}`,
    messageEn: `${name} (${formattedPhone}) requested "${service || "Business Services"}". Code: ${requestId}.`,
    messageAr: `العميل ${name} (${formattedPhone}) طلب "${service || "تأسيس شركات"}". كود: ${requestId}.`,
    link: `/admin/leads/${createdLead.id}`,
    includeSuperAdmins: true,
  });

  console.log(`📥 [Bot Engine] Verified Lead Created: ${requestId} for ${name} (${formattedPhone})`);
  return { id: createdLead.id, requestId };
}

/**
 * Main message handler triggered by incoming WhatsApp Webhooks
 */
export async function handleWhatsAppMessage(
  fromPhone: string,
  rawText: string,
  contactName?: string
) {
  const cleanPhone = fromPhone.replace(/[^0-9]/g, "");
  const trimmed = (rawText || "").trim();

  // 1. Fetch or initialize chat session
  let [session] = await db
    .select()
    .from(metaChatSessions)
    .where(
      and(
        eq(metaChatSessions.channel, "WHATSAPP"),
        eq(metaChatSessions.externalUserId, cleanPhone)
      )
    );

  // Allow resetting the flow at any time
  const isResetCommand = ["اعادة", "إعادة", "reset", "start", "ابدأ", "الغاء", "إلغاء"].includes(
    trimmed.toLowerCase()
  );

  if (isResetCommand) {
    if (session) {
      await db
        .update(metaChatSessions)
        .set({
          leadId: null,
          currentStep: "NAME",
          collectedData: {},
          lastInteraction: new Date(),
          updatedAt: new Date(),
        })
        .where(eq(metaChatSessions.id, session.id));
    } else {
      const [newSession] = await db
        .insert(metaChatSessions)
        .values({
          channel: "WHATSAPP",
          externalUserId: cleanPhone,
          leadId: null,
          currentStep: "NAME",
          collectedData: {},
        })
        .returning();
      session = newSession;
    }

    const greeting =
      `مرحباً بك في *ENTERPRISE CRM* لخدمات تأسيس وتطوير الأعمال في مصر 🇪🇬!\n\n` +
      `يسعدنا مساعدتك في بدء نشاطك التجاري وتقديم أفضل الحلول الاستشارية والمساحات المكتبية.\n\n` +
      `خدماتنا الرئيسية:\n` +
      `1️⃣ تأسيس الشركات والتراخيص (GAFI)\n` +
      `2️⃣ المكاتب والمقرات الإدارية (مقر قانوني مسجل)\n` +
      `3️⃣ الضرائب والمحاسبة القانونية\n` +
      `4️⃣ الهوية الرقمية والبصرية وتطوير الأنظمة\n\n` +
      `الاسم ورقم الموبايل إيه والخدمة اللي محتاجها عشان نتابع مع حضرتك؟`;

    await sendWhatsAppText(cleanPhone, greeting);
    return;
  }

  // If first time customer, initialize session without creating premature CRM lead
  if (!session) {
    const [newSession] = await db
      .insert(metaChatSessions)
      .values({
        channel: "WHATSAPP",
        externalUserId: cleanPhone,
        leadId: null,
        currentStep: "NAME",
        collectedData: {},
      })
      .returning();
    session = newSession;
  }

  const collected = (session.collectedData as ChatSessionData) || {};
  const history = collected.messages || [];

  // Fetch current lead record from CRM to provide rich context (e.g. requestId, company)
  const currentLead = session.leadId ? await getBusinessRequestById(session.leadId) : null;
  const currentRequestId = currentLead?.requestId;

  if (currentLead) {
    if (!collected.name && currentLead.name && currentLead.name !== "عميل واتساب") {
      collected.name = currentLead.name;
    }
    if (!collected.companyName && currentLead.companyName && currentLead.companyName !== "تحت التأسيس") {
      collected.companyName = currentLead.companyName;
    }
    if (!collected.service && currentLead.services?.[0] && !currentLead.services[0].includes("استفسار عام")) {
      collected.service = currentLead.services[0];
    }
    if (!collected.preferredContact && currentLead.preferredContact) {
      collected.preferredContact = currentLead.preferredContact==="Phone"?"Phone":currentLead.preferredContact==="WhatsApp"?"WhatsApp":undefined;
    }
  }

  // ============================================================
  // Post-Completion Gate: If client already completed intake & got Request ID
  // Deterministic response (old chatbot) reassuring them sales will call soon.
  // Never creates a new lead and never invokes AI consultant.
  // ============================================================
  if (session.currentStep === "COMPLETED") {
    const clientName = collected.name || currentLead?.name || contactName || "يا فندم";
    const code = currentRequestId || currentLead?.requestId || "مسجل بالسيستم";
    const preferredChannel = collected.preferredContact || currentLead?.preferredContact;
    const channelText = preferredChannel === "Phone" ? "مكالمة هاتفية" : "واتساب";

    // Append client's message to CRM lead notes
    if (session.leadId && currentLead) {
      const priorNotes = currentLead.additionalNotes || "";
      await updateBusinessRequest(session.leadId, {
        additionalNotes: `${priorNotes}\n[رسالة بعد اكتمال الطلب - واتساب]: "${trimmed}"`.trim(),
      });
    }

    const isAskingForOrderId =
      trimmed.includes("رقم") ||
      trimmed.includes("طلب") ||
      trimmed.includes("كود") ||
      trimmed.includes("order") ||
      trimmed.includes("id");

    let replyMessage = "";
    if (isAskingForOrderId) {
      replyMessage =
        `أهلاً بك يا أستاذ ${clientName}! 📋\n\n` +
        `كود طلبك المسجل في النظام هو: *${code}*.\n` +
        `فريق المبيعات والمستشار المتخصص هيتواصل مع حضرتك في أقرب وقت ${preferredChannel ? `عبر (${channelText}) ` : ""}لتأكيد كافة التفاصيل وعروض الأسعار المناسبة لمشروعك. 🤝`;
    } else {
      replyMessage =
        `تم استلام رسالتك يا أستاذ ${clientName}! 🌟\n\n` +
        `طلبك مسجل بالفعل لدينا بكود: *${code}*.\n` +
        `فريق المبيعات والمستشار المتخصص هيتواصل مع حضرتك في أقرب وقت ممكن لمناقشة كافة التفاصيل وتلبية طلبك.\n\n` +
        `_(إذا كنت ترغب في بدء استفسار جديد كلياً، يمكنك إرسال كلمة "ابدأ" أو "Reset")_`;
    }

    await sendWhatsAppText(cleanPhone, replyMessage);
    return;
  }

  // ============================================================
  // 1. SMART AI CONSULTANT (Gemini Flash Engine)
  // Tries AI first; automatically falls back if quota ends (HTTP 429)
  // ============================================================
  if (!collected.aiDisabled) {
    const aiRes = await consultAiEngine(
      history,
      trimmed,
      "WHATSAPP",
      {
        name: collected.name || contactName,
        phone: cleanPhone,
        companyName: collected.companyName,
        service: collected.service,
        requestId: currentRequestId,
      }
    );

    if (aiRes.success && aiRes.data) {
      const {
        reply,
        extractedName,
        extractedPhone,
        companyName,
        service,
        preferredContact,
        leadHandoverReady,
        urgency,
        summary,
      } = aiRes.data;

      if (extractedName) collected.name = extractedName;
      if (extractedPhone) collected.phone = extractedPhone;
      if (companyName) collected.companyName = companyName;
      if (service) collected.service = service;
      if (preferredContact) collected.preferredContact = preferredContact;

      history.push({ role: "user", content: trimmed });
      history.push({ role: "model", content: reply });
      collected.messages = history.slice(-8);

      const clientName = collected.name || extractedName;
      const isQualified =
        leadHandoverReady &&
        !!clientName &&
        clientName.trim().length > 1 &&
        !clientName.startsWith("عميل");

      if (isQualified) {
        const finalized = await finalizeLeadInCrm({
          channel: "WHATSAPP",
          phone: cleanPhone,
          name: clientName,
          companyName: collected.companyName || companyName,
          service: collected.service || service,
          preferredContact: collected.preferredContact || preferredContact,
          notes: summary,
          existingLeadId: session.leadId,
        });
        if (finalized.id) {
          session.leadId = finalized.id;
        }
      } else if (session.leadId) {
        const updatePayload: Partial<typeof businessRequests.$inferInsert> = {};
        if (extractedName) updatePayload.name = extractedName;
        if (companyName) updatePayload.companyName = companyName;
        if (service) updatePayload.services = [service];
        if (preferredContact) updatePayload.preferredContact = preferredContact;
        if (summary) {
          updatePayload.additionalNotes = `[مستشار AI واتساب]: ${summary} ${preferredContact ? `| يفضل التواصل: ${preferredContact}` : ""}`;
        }
        await updateBusinessRequest(session.leadId, updatePayload);
      }

      await db
        .update(metaChatSessions)
        .set({
          collectedData: collected,
          currentStep: (session.currentStep === "COMPLETED" || (isQualified && !!session.leadId)) ? "COMPLETED" : "AI_ENGAGED",
          lastInteraction: new Date(),
          updatedAt: new Date(),
        })
        .where(eq(metaChatSessions.id, session.id));

      await sendWhatsAppText(cleanPhone, reply);
      return;
    } else {
      console.warn(
        `⚠️ [WhatsApp Bot Engine] AI unavailable (${aiRes.errorReason || "unknown"}). Gracefully falling back to custom state machine.`
      );
    }
  }

  // ============================================================
  // 2. FALLBACK CUSTOM STATE MACHINE (Deterministic zero-downtime backup)
  // ============================================================
  switch (session.currentStep) {
    case "NAME": {
      // Check if user is asking an inquiry rather than giving their personal name
      const words = trimmed.split(/\s+/).filter(Boolean);
      const isQuestionOrInquiry =
        words.length > 3 ||
        trimmed.includes("?") ||
        trimmed.includes("؟") ||
        ["hello", "hi", "inquire", "services", "setup", "تأسيس", "استفسار", "شركة", "عايز", "عاوز", "مكتب", "بكام", "فين"].some((w) =>
          trimmed.toLowerCase().includes(w)
        );

      if (isQuestionOrInquiry && !collected.name) {
        const reply =
          `أهلاً بحضرتك في *ENTERPRISE CRM* لخدمات تأسيس الشركات والمقرات الإدارية 🇪🇬!\n\n` +
          `خدماتنا الرئيسية:\n` +
          `1️⃣ تأسيس الشركات والتراخيص (GAFI)\n` +
          `2️⃣ المكاتب والمقرات الإدارية (مقر قانوني مسجل)\n` +
          `3️⃣ الضرائب والمحاسبة القانونية\n` +
          `4️⃣ الهوية الرقمية والبصرية وتطوير الأنظمة\n\n` +
          `الاسم ورقم الموبايل إيه والخدمة اللي محتاجها عشان نتابع مع حضرتك؟`;
        await sendWhatsAppText(cleanPhone, reply);
        break;
      }

      const clientName = trimmed || contactName || "عميل كريم";
      collected.name = clientName;

      // Update lead immediately in CRM database
      if (session.leadId) {
        await updateBusinessRequest(session.leadId, {
          name: clientName,
          additionalNotes: `[واتساب - جاري الاستكمال]: الاسم: ${clientName} | في انتظار اسم الشركة واختيار الخدمة.`,
        });
      }

      await db
        .update(metaChatSessions)
        .set({
          currentStep: "COMPANY",
          collectedData: collected,
          lastInteraction: new Date(),
          updatedAt: new Date(),
        })
        .where(eq(metaChatSessions.id, session.id));

      const reply =
        `أهلاً بك يا *${clientName}*! 🤝\n\n` +
        `ما هو اسم شركتك أو مشروعك (أو فكرتك الحالية)؟`;

      await sendWhatsAppText(cleanPhone, reply);
      break;
    }

    case "COMPANY": {
      const company = trimmed || "تحت التأسيس";
      collected.companyName = company;

      // Update lead immediately in CRM database
      if (session.leadId) {
        await updateBusinessRequest(session.leadId, {
          companyName: company,
          additionalNotes: `[واتساب - جاري الاستكمال]: الاسم: ${collected.name} | الشركة: ${company} | في انتظار اختيار الخدمة.`,
        });
      }

      await db
        .update(metaChatSessions)
        .set({
          currentStep: "SERVICE",
          collectedData: collected,
          lastInteraction: new Date(),
          updatedAt: new Date(),
        })
        .where(eq(metaChatSessions.id, session.id));

      const messageBody =
        `ممتاز! ما هي الخدمة الرئيسية التي تحتاجها لشركة *${company}*؟\n\n` +
        `1️⃣ تأسيس الشركات والتراخيص (GAFI)\n` +
        `2️⃣ المكاتب الافتراضية ومساحات العمل\n` +
        `3️⃣ الضرائب والمحاسبة القانونية\n` +
        `4️⃣ تصميم الهوية الرقمية والبصرية\n\n` +
        `_(اضغط على "اختر الخدمة" أدناه، أو اكتب رقم الخدمة 1 أو 2 أو 3 أو 4)_`;

      const sections = [
        {
          title: "خدمات المنصة",
          rows: SERVICE_OPTIONS.map((s) => ({
            id: s.id,
            title: s.title,
            description: s.desc,
          })),
        },
      ];

      await sendWhatsAppList(cleanPhone, messageBody, "اختر الخدمة", sections);
      break;
    }

    case "SERVICE": {
      let matchedService = SERVICE_OPTIONS[0].label;

      const lower = trimmed.toLowerCase();
      if (lower.includes("1") || lower.includes("تأسيس") || lower.includes("setup") || trimmed === "srv_setup") {
        matchedService = SERVICE_OPTIONS[0].label;
      } else if (lower.includes("2") || lower.includes("مكتب") || lower.includes("افتراض") || lower.includes("office") || trimmed === "srv_office") {
        matchedService = SERVICE_OPTIONS[1].label;
      } else if (lower.includes("3") || lower.includes("ضرائب") || lower.includes("محاسب") || lower.includes("tax") || trimmed === "srv_taxes") {
        matchedService = SERVICE_OPTIONS[2].label;
      } else if (lower.includes("4") || lower.includes("هوية") || lower.includes("بصرية") || lower.includes("براند") || lower.includes("تصميم") || trimmed === "srv_branding") {
        matchedService = SERVICE_OPTIONS[3].label;
      } else {
        // Direct title match
        const found = SERVICE_OPTIONS.find((s) => s.id === trimmed || s.title === trimmed);
        if (found) matchedService = found.label;
        else matchedService = trimmed;
      }

      collected.service = matchedService;

      // Update lead immediately in CRM database
      if (session.leadId) {
        await updateBusinessRequest(session.leadId, {
          services: [matchedService],
          additionalNotes: `[واتساب - جاري الاستكمال]: الاسم: ${collected.name} | الشركة: ${collected.companyName} | الخدمة: ${matchedService} | في انتظار الملاحظات.`,
        });
      }

      await db
        .update(metaChatSessions)
        .set({
          currentStep: "NOTES",
          collectedData: collected,
          lastInteraction: new Date(),
          updatedAt: new Date(),
        })
        .where(eq(metaChatSessions.id, session.id));

      const reply =
        `رائع! تم اختيار: *${matchedService}* ✅\n\n` +
        `هل هناك أي تفاصيل إضافية أو متطلبات خاصة ترغب في إضافتها؟\n` +
        `_(يمكنك كتابة التفاصيل، أو إرسال كلمة "لا" للاستمرار مباشرة)_`;

      await sendWhatsAppText(cleanPhone, reply);
      break;
    }

    case "NOTES": {
      if (trimmed.includes("اسمي") || trimmed.includes("رقمي") || trimmed.includes("الاسم")) {
        const reply = `عفواً من حضرتك! الاسم ورقم الموبايل إيه عشان نتابع مع حضرتك فوراً؟`;
        await sendWhatsAppText(cleanPhone, reply);
        break;
      }

      const isNegative = ["لا", "no", "none", "لا يوجد", "ما في", "شكرا", "شكراً"].includes(trimmed.toLowerCase());
      const finalNotes = isNegative ? "طلب مكتمل عبر بوت الواتساب" : trimmed;
      collected.notes = finalNotes;

      // Mark session completed
      await db
        .update(metaChatSessions)
        .set({
          currentStep: "COMPLETED",
          collectedData: collected,
          lastInteraction: new Date(),
          updatedAt: new Date(),
        })
        .where(eq(metaChatSessions.id, session.id));

      // Finalize and upgrade lead in CRM database to HIGH priority
      // Finalize and create verified lead in CRM
      const finalized = await finalizeLeadInCrm({
        channel: "WHATSAPP",
        phone: cleanPhone,
        name: collected.name || contactName || "عميل كريم",
        companyName: collected.companyName || "تحت التأسيس",
        service: collected.service || "تأسيس الشركات والتراخيص (GAFI)",
        notes: finalNotes,
        existingLeadId: session.leadId,
      });
      session.leadId = finalized.id;
      const requestId = finalized.requestId;

      // Send final confirmation to customer on WhatsApp
      const confirmation =
        `تم استلام طلبك بنجاح! 🎉\n\n` +
        `📋 *كود الطلب:* ${requestId}\n` +
        `🏢 *الخدمة:* ${collected.service}\n\n` +
        `فريق مستشارينا في *ENTERPRISE CRM* سيتواصل معك مباشرة عبر هذا الرقم لمناقشة كافة التفاصيل وتقديم أفضل الحلول المناسبة لمشروعك.\n\n` +
        `شكراً لثقتك بنا، ونتمنى لمشروعك كل التوفيق والازدهار! 🚀`;

      await sendWhatsAppText(cleanPhone, confirmation);
      break;
    }

    case "COMPLETED": {
      const currentLead = session.leadId ? await getBusinessRequestById(session.leadId) : null;
      const code = currentLead?.requestId || "مسجل بالسيستم";
      if (
        trimmed.includes("رقم") ||
        trimmed.includes("طلب") ||
        trimmed.includes("كود") ||
        trimmed.includes("order") ||
        trimmed.includes("id")
      ) {
        const reply = `يا أهلاً بحضرتك يا فندم! 📋\nكود طلبك المسجل لدينا هو: *${code}*.\nمستشارنا المتخصص هيتواصل مع حضرتك في أقرب وقت لتأكيد كافة التفاصيل وعروض الأسعار.`;
        await sendWhatsAppText(cleanPhone, reply);
        break;
      }
      await sendWhatsAppText(
        cleanPhone,
        `أهلاً بك مجدداً في *ENTERPRISE CRM*! 🤝\nطلبك مسجل بالفعل لدينا (كود: *${code}*)، ومستشارنا هيتواصل معك قريباً.\nإذا كنت ترغب في بدء استفسار جديد، يمكنك إرسال كلمة "ابدأ".`
      );
      break;
    }

    default: {
      await sendWhatsAppText(
        cleanPhone,
        `أهلاً بك في ENTERPRISE CRM! يمكنك إرسال كلمة "ابدأ" لتسجيل استفسار جديد.`
      );
      break;
    }
  }
}

/**
 * Handles incoming messages from Facebook Messenger and Instagram Direct
 * Multi-step intake with separated Name and Phone Number steps
 */
export async function handleSocialMessage(
  channel: "FACEBOOK" | "INSTAGRAM",
  senderId: string,
  rawText: string,
  quickReplyPayload?: string
) {
  const sessionKey = `${channel.toLowerCase()}_${senderId}`;
  const trimmed = (rawText || "").trim();
  const payload = quickReplyPayload || "";

  // 1. Fetch or initialize chat session
  let [session] = await db
    .select()
    .from(metaChatSessions)
    .where(
      and(
        eq(metaChatSessions.channel, channel),
        eq(metaChatSessions.externalUserId, sessionKey)
      )
    );

  // Auto-fetch public profile name on first message
  let profileName: string | undefined;
  if (!session) {
    const profile = await fetchMessengerUserProfile(senderId, channel === "INSTAGRAM");
    if (profile?.name) {
      profileName = profile.name;
    }
  }

  // Initialize session without creating premature CRM lead
  if (!session) {
    const initialStep = "NAME";
    const [newSession] = await db
      .insert(metaChatSessions)
      .values({
        channel,
        externalUserId: sessionKey,
        leadId: null,
        currentStep: initialStep,
        collectedData: profileName ? { name: profileName } : {},
      })
      .returning();
    session = newSession;
  }

  const collected: ChatSessionData = { ...(session.collectedData as ChatSessionData || {}) };

  // Fetch current lead record from CRM to provide rich context (e.g. requestId, company)
  const currentLead = session.leadId ? await getBusinessRequestById(session.leadId) : null;
  const currentRequestId = currentLead?.requestId;

  if (currentLead) {
    if (!collected.name && currentLead.name && !currentLead.name.startsWith("عميل")) {
      collected.name = currentLead.name;
    }
    if (!collected.phone && currentLead.phone && !currentLead.phone.startsWith("[")) {
      collected.phone = currentLead.phone;
    }
    if (!collected.companyName && currentLead.companyName && currentLead.companyName !== "تحت التأسيس") {
      collected.companyName = currentLead.companyName;
    }
    if (!collected.service && currentLead.services?.[0] && !currentLead.services[0].includes("استفسار عام")) {
      collected.service = currentLead.services[0];
    }
    if (!collected.preferredContact && currentLead.preferredContact) {
      collected.preferredContact = currentLead.preferredContact==="Phone"?"Phone":currentLead.preferredContact==="WhatsApp"?"WhatsApp":undefined;
    }
  }

  // Allow restart
  if (["ابدأ", "start", "restart", "اعادة"].includes(trimmed.toLowerCase())) {
    await db
      .update(metaChatSessions)
      .set({
        currentStep: "NAME",
        collectedData: {},
        updatedAt: new Date(),
      })
      .where(eq(metaChatSessions.id, session.id));

    await sendMessengerText(
      senderId,
      `أهلاً بك مجدداً في ستارت أب! 🚀\nالاسم ورقم الموبايل إيه عشان نتابع مع حضرتك؟`
    );
    return;
  }

  // ============================================================
  // Post-Completion Gate: If client already completed intake & got Request ID
  // Deterministic response (old chatbot) reassuring them sales will call soon.
  // Never creates a new lead and never invokes AI consultant.
  // ============================================================
  if (session.currentStep === "COMPLETED") {
    const clientName = collected.name || currentLead?.name || profileName || "يا فندم";
    const code = currentRequestId || currentLead?.requestId || "مسجل بالسيستم";
    const preferredChannel = collected.preferredContact || currentLead?.preferredContact;
    const channelText = preferredChannel === "Phone" ? "مكالمة هاتفية" : "واتساب";

    // Append client's message to CRM lead notes
    if (session.leadId && currentLead) {
      const priorNotes = currentLead.additionalNotes || "";
      await updateBusinessRequest(session.leadId, {
        additionalNotes: `${priorNotes}\n[رسالة بعد اكتمال الطلب - ${channel}]: "${trimmed || payload}"`.trim(),
      });
    }

    const isAskingForOrderId =
      trimmed.includes("رقم") ||
      trimmed.includes("طلب") ||
      trimmed.includes("كود") ||
      trimmed.includes("order") ||
      trimmed.includes("id");

    let replyMessage = "";
    if (isAskingForOrderId) {
      replyMessage =
        `أهلاً بك يا أستاذ ${clientName}! 📋\n\n` +
        `كود طلبك المسجل في النظام هو: ${code}.\n` +
        `فريق المبيعات والمستشار المتخصص هيتواصل مع حضرتك في أقرب وقت ${preferredChannel ? `عبر (${channelText}) ` : ""}لتأكيد كافة التفاصيل وعروض الأسعار المناسبة لمشروعك. 🤝`;
    } else {
      replyMessage =
        `تم استلام رسالتك يا أستاذ ${clientName}! 🌟\n\n` +
        `طلبك مسجل بالفعل لدينا بكود: ${code}.\n` +
        `فريق المبيعات والمستشار المتخصص هيتواصل مع حضرتك في أقرب وقت ممكن لمناقشة كافة التفاصيل وتلبية طلبك.\n\n` +
        `_(إذا كنت ترغب في بدء استفسار جديد كلياً، يمكنك إرسال كلمة "ابدأ" أو "Reset")_`;
    }

    await sendMessengerText(senderId, replyMessage);
    return;
  }

  // ============================================================
  // 1. SMART AI CONSULTANT (Gemini Flash Engine)
  // Tries AI first; automatically falls back if quota ends (HTTP 429)
  // ============================================================
  if (!collected.aiDisabled) {
    const history = collected.messages || [];
    const aiRes = await consultAiEngine(
      history,
      trimmed || payload,
      channel,
      {
        name: collected.name || profileName,
        phone: collected.phone,
        companyName: collected.companyName,
        service: collected.service,
        requestId: currentRequestId,
      }
    );

    if (aiRes.success && aiRes.data) {
      const {
        reply,
        extractedName,
        extractedPhone,
        companyName,
        service,
        preferredContact,
        leadHandoverReady,
        urgency,
        summary,
      } = aiRes.data;

      if (extractedName) collected.name = extractedName;
      if (extractedPhone) {
        collected.phone = extractedPhone;
        collected.whatsapp = extractedPhone;
      }
      if (companyName) collected.companyName = companyName;
      if (service) collected.service = service;
      if (preferredContact) collected.preferredContact = preferredContact;

      history.push({ role: "user", content: trimmed || payload });
      history.push({ role: "model", content: reply });
      collected.messages = history.slice(-8);

      const phoneDigits = (collected.phone || extractedPhone || "").replace(/[^0-9]/g, "");
      const clientName = collected.name || extractedName || profileName;
      const isQualified =
        leadHandoverReady &&
        phoneDigits.length >= 8 &&
        !!clientName &&
        !clientName.startsWith("عميل");

      if (isQualified) {
        const finalized = await finalizeLeadInCrm({
          channel,
          phone: phoneDigits,
          name: clientName,
          companyName: collected.companyName || companyName,
          service: collected.service || service,
          preferredContact: collected.preferredContact || preferredContact,
          notes: summary,
          existingLeadId: session.leadId,
        });
        if (finalized.id) {
          session.leadId = finalized.id;
        }
      } else if (session.leadId) {
        const updatePayload: Partial<typeof businessRequests.$inferInsert> = {};
        if (extractedName) updatePayload.name = extractedName;
        if (extractedPhone) {
          updatePayload.phone = extractedPhone;
          updatePayload.whatsapp = extractedPhone;
        }
        if (companyName) updatePayload.companyName = companyName;
        if (service) updatePayload.services = [service];
        if (preferredContact) updatePayload.preferredContact = preferredContact;

        // If this is a follow-up after the lead was already completed, append note instead of overwriting
        if (session.currentStep === "COMPLETED") {
          const priorNotes = currentLead?.additionalNotes || "";
          updatePayload.additionalNotes = `${priorNotes}\n[متابعة بعد التسجيل - ${channel}]: "${trimmed || payload}"`.trim();
        } else if (summary) {
          updatePayload.additionalNotes = `[مستشار AI ${channel}]: ${summary} ${preferredContact ? `| يفضل التواصل: ${preferredContact}` : ""}`;
        }

        await updateBusinessRequest(session.leadId, updatePayload);
      }

      await db
        .update(metaChatSessions)
        .set({
          collectedData: collected,
          currentStep: (session.currentStep === "COMPLETED" || (isQualified && !!session.leadId)) ? "COMPLETED" : "AI_ENGAGED",
          lastInteraction: new Date(),
          updatedAt: new Date(),
        })
        .where(eq(metaChatSessions.id, session.id));

      await sendMessengerText(senderId, reply);
      return;
    } else {
      console.warn(
        `⚠️ [Meta Social Bot Engine] AI unavailable (${aiRes.errorReason || "unknown"}). Gracefully falling back to custom state machine.`
      );
    }
  }

  // ============================================================
  // 2. FALLBACK CUSTOM STATE MACHINE (Deterministic backup)
  // ============================================================
  switch (session.currentStep) {
    case "NAME": {
      const words = trimmed.split(/\s+/).filter(Boolean);
      const isQuestionOrInquiry =
        words.length > 3 ||
        trimmed.includes("?") ||
        trimmed.includes("؟") ||
        ["hello", "hi", "inquire", "services", "setup", "تأسيس", "استفسار", "شركة", "عايز", "عاوز", "مكتب", "بكام", "فين"].some((w) =>
          trimmed.toLowerCase().includes(w)
        );

      if (isQuestionOrInquiry && !collected.name) {
        const reply =
          `أهلاً بحضرتك في ستارت أب لخدمات وتأسيس الشركات في مصر 🇪🇬! 🚀\n\n` +
          `خدماتنا الرئيسية:\n` +
          `1️⃣ تأسيس الشركات والتراخيص (GAFI)\n` +
          `2️⃣ المكاتب الافتراضية ومساحات العمل (مقر قانوني مسجل)\n` +
          `3️⃣ الضرائب والمحاسبة القانونية\n` +
          `4️⃣ الهوية الرقمية والبصرية ومواقع الويب\n\n` +
          `الاسم ورقم الموبايل إيه والخدمة اللي محتاجها عشان نتابع مع حضرتك؟`;
        await sendMessengerText(senderId, reply);
        break;
      }

      const name = trimmed || profileName || "عميل كريم";
      collected.name = name;

      if (session.leadId) {
        await updateBusinessRequest(session.leadId, {
          name,
          additionalNotes: `[${channel} - جاري الاستكمال]: الاسم: ${name} | في انتظار رقم الهاتف.`,
        });
      }

      await db
        .update(metaChatSessions)
        .set({
          currentStep: "PHONE",
          collectedData: collected,
          lastInteraction: new Date(),
          updatedAt: new Date(),
        })
        .where(eq(metaChatSessions.id, session.id));

      const reply =
        `أهلاً بك يا أستاذ ${name}! تشرفنا بحضرتك. 🤝\n\n` +
        `من فضلك، ما هو رقم هاتفك أو رقم الواتساب الخاص بك للتواصل؟`;
      await sendMessengerText(senderId, reply);
      break;
    }

    case "PHONE": {
      const digits = trimmed.replace(/[^0-9+]/g, "");
      if (digits.length < 8) {
        await sendMessengerText(
          senderId,
          `من فضلك اكتب رقم هاتف أو واتساب صحيح (مثال: 01012345678) لنتمكن من التواصل معك ومساعدتك.`
        );
        return;
      }

      collected.phone = digits;

      if (session.leadId) {
        await updateBusinessRequest(session.leadId, {
          phone: digits,
          whatsapp: digits,
          additionalNotes: `[${channel} - جاري الاستكمال]: الاسم: ${collected.name} | الهاتف: ${digits} | في انتظار اسم الشركة.`,
        });
      }

      await db
        .update(metaChatSessions)
        .set({
          currentStep: "COMPANY",
          collectedData: collected,
          lastInteraction: new Date(),
          updatedAt: new Date(),
        })
        .where(eq(metaChatSessions.id, session.id));

      const reply =
        `ممتاز يا أستاذ ${collected.name || ""}! ✅\n\n` +
        `ما هو اسم شركتك أو مشروعك القائم أو المقترح؟\n` +
        `_(أو يمكنك كتابة "تحت التأسيس" إذا لم تستقر على الاسم بعد)_`;
      await sendMessengerText(senderId, reply);
      break;
    }

    case "COMPANY": {
      collected.companyName = trimmed;

      if (session.leadId) {
        await updateBusinessRequest(session.leadId, {
          companyName: trimmed,
          additionalNotes: `[${channel} - جاري الاستكمال]: الاسم: ${collected.name} | الهاتف: ${collected.phone} | الشركة: ${trimmed} | في انتظار اختيار الخدمة.`,
        });
      }

      await db
        .update(metaChatSessions)
        .set({
          currentStep: "SERVICE",
          collectedData: collected,
          lastInteraction: new Date(),
          updatedAt: new Date(),
        })
        .where(eq(metaChatSessions.id, session.id));

      const servicePrompt =
        `شكراً لك يا أستاذ ${collected.name || ""}! 🏢\n\n` +
        `ما هي الخدمة الرئيسية التي ترغب في الاستفسار عنها أو حجزها؟\n` +
        `1️⃣ تأسيس الشركات والتراخيص (GAFI)\n` +
        `2️⃣ المكاتب الافتراضية ومساحات العمل\n` +
        `3️⃣ الضرائب والمحاسبة القانونية\n` +
        `4️⃣ تصميم الهوية الرقمية والبصرية\n\n` +
        `_(اضغط على الزر أدناه أو اكتب رقم الخدمة)_`;

      const quickReplies = [
        { content_type: "text" as const, title: "1️⃣ تأسيس GAFI", payload: "srv_gafi" },
        { content_type: "text" as const, title: "2️⃣ مكاتب افتراضية", payload: "srv_office" },
        { content_type: "text" as const, title: "3️⃣ الضرائب والمحاسبة", payload: "srv_taxes" },
        { content_type: "text" as const, title: "4️⃣ الهوية البصرية", payload: "srv_branding" },
      ];

      await sendMessengerQuickReplies(senderId, servicePrompt, quickReplies);
      break;
    }

    case "SERVICE": {
      const lower = (payload || trimmed).toLowerCase();
      let matchedService = "";

      if (lower.includes("1") || lower.includes("تأسيس") || lower.includes("gafi") || lower === "srv_gafi") {
        matchedService = SERVICE_OPTIONS[0].label;
      } else if (lower.includes("2") || lower.includes("مكتب") || lower.includes("افتراض") || lower === "srv_office") {
        matchedService = SERVICE_OPTIONS[1].label;
      } else if (lower.includes("3") || lower.includes("ضرائب") || lower.includes("محاسب") || lower === "srv_taxes") {
        matchedService = SERVICE_OPTIONS[2].label;
      } else if (lower.includes("4") || lower.includes("هوية") || lower.includes("بصرية") || lower === "srv_branding") {
        matchedService = SERVICE_OPTIONS[3].label;
      } else {
        matchedService = trimmed;
      }

      collected.service = matchedService;

      const clientName = collected.name || profileName || "عميل كريم";
      if(!collected.phone){
        await db.update(metaChatSessions).set({currentStep:"PHONE"}).where(eq(metaChatSessions.id,session.id));
        await sendMessengerText(senderId,"من فضلك اكتب رقم الهاتف أو واتساب.");
        return;
      }
      const finalized = await finalizeLeadInCrm({
        channel,
        phone: collected.phone,
        name: clientName,
        companyName: collected.companyName || "تحت التأسيس",
        service: matchedService,
        preferredContact: channel === "FACEBOOK" ? "Phone" : "WhatsApp",
        notes: `طلب مكتمل عبر ${channel === "FACEBOOK" ? "فيسبوك ماسنجر" : "إنستغرام"}`,
        existingLeadId: session.leadId,
      });

      session.leadId = finalized.id;
      const requestId = finalized.requestId || `${channel === "FACEBOOK" ? "FB" : "IG"}-LEAD`;

      await db
        .update(metaChatSessions)
        .set({
          leadId: session.leadId,
          currentStep: "COMPLETED",
          collectedData: collected,
          lastInteraction: new Date(),
          updatedAt: new Date(),
        })
        .where(eq(metaChatSessions.id, session.id));

      const confirmation =
        `تم تسجيل طلبك بنجاح يا أستاذ ${collected.name || ""}! 🎉\n\n` +
        `📋 كود الطلب: ${requestId}\n` +
        `🏢 الخدمة: ${matchedService}\n` +
        `📞 الهاتف: ${collected.phone}\n\n` +
        `سيقوم أحد مستشارينا المتخصصين في ENTERPRISE CRM بالتواصل معك عبر الهاتف والواتساب لتزويدك بكافة التفاصيل وعروض الأسعار المناسبة لمشروعك.\n\n` +
        `شكراً لتواصلك معنا، ونتمنى لمشروعك كل التوفيق والازدهار! 🚀`;

      await sendMessengerText(senderId, confirmation);
      break;
    }

    case "COMPLETED": {
      const currentLead = session.leadId ? await getBusinessRequestById(session.leadId) : null;
      const code = currentLead?.requestId || "مسجل بالسيستم";
      if (
        trimmed.includes("رقم") ||
        trimmed.includes("طلب") ||
        trimmed.includes("كود") ||
        trimmed.includes("order") ||
        trimmed.includes("id")
      ) {
        await sendMessengerText(
          senderId,
          `يا أهلاً بك يا أستاذ ${collected.name || ""}! 📋\nكود طلبك المسجل في النظام هو: ${code}.\nمستشارنا المتخصص هيتواصل مع حضرتك قريباً لتأكيد كافة التفاصيل.`
        );
        break;
      }
      await sendMessengerText(
        senderId,
        `أهلاً بك مجدداً يا أستاذ ${collected.name || ""}! 🌟\nطلبك مسجل بالفعل لدينا (كود: ${code})، وتم استلام رسالتك الإضافية وسيقوم فريق المبيعات بالتواصل معك في أقرب وقت.`
      );
      break;
    }

    default: {
      await sendMessengerText(
        senderId,
        `أهلاً بك في ENTERPRISE CRM! أرسل كلمة "ابدأ" لتسجيل استفسار جديد.`
      );
      break;
    }
  }
}

