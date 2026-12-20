import { jsPDF } from "jspdf";
import fs from "fs";
import path from "path";

function createManualPDF() {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  // Load Arial and Arial Bold from Windows Fonts
  const arialRegularPath = "C:/Windows/Fonts/arial.ttf";
  const arialBoldPath = "C:/Windows/Fonts/arialbd.ttf";

  let hasCustomFonts = false;
  if (fs.existsSync(arialRegularPath)) {
    const regularBase64 = fs.readFileSync(arialRegularPath).toString("base64");
    doc.addFileToVFS("Arial-Regular.ttf", regularBase64);
    doc.addFont("Arial-Regular.ttf", "Arial", "normal");
    hasCustomFonts = true;
  }
  if (fs.existsSync(arialBoldPath)) {
    const boldBase64 = fs.readFileSync(arialBoldPath).toString("base64");
    doc.addFileToVFS("Arial-Bold.ttf", boldBase64);
    doc.addFont("Arial-Bold.ttf", "Arial", "bold");
  }

  const defaultFont = hasCustomFonts ? "Arial" : "helvetica";

  const pageWidth = 210;
  const pageHeight = 297;
  const marginX = 14;
  const contentWidth = pageWidth - marginX * 2; // 182 mm

  // Safe Arabic processor
  const ar = (text: string): string => {
    try {
      if (typeof doc.processArabic === "function") {
        return doc.processArabic(text);
      }
    } catch {
      // fallback
    }
    return text;
  };

  // Color Palette Tokens
  const primaryDark = [10, 15, 30];       // #0a0f1e
  const primaryBlue = [37, 99, 235];      // #2563eb
  const accentIndigo = [79, 70, 229];     // #4f46e5
  const emeraldGreen = [16, 185, 129];    // #10b981
  const amberOrange = [245, 158, 11];     // #f59e0b
  const borderLine = [226, 232, 240];     // #e2e8f0
  const textDark = [15, 23, 42];          // #0f172a
  const textMuted = [100, 116, 139];      // #64748b
  const textWhite = [255, 255, 255];      // #ffffff

  // Card Box Component
  const drawCard = (x: number, y: number, w: number, h: number, fillRgb = [247, 249, 252], borderRgb = borderLine) => {
    doc.setFillColor(fillRgb[0], fillRgb[1], fillRgb[2]);
    doc.setDrawColor(borderRgb[0], borderRgb[1], borderRgb[2]);
    doc.setLineWidth(0.25);
    doc.roundedRect(x, y, w, h, 2, 2, "FD");
  };

  // Badge Component
  const drawBadge = (text: string, x: number, y: number, bgCol = primaryBlue, textCol = textWhite) => {
    doc.setFont(defaultFont, "bold");
    doc.setFontSize(6.5);
    const txtW = doc.getTextWidth(text);
    const padX = 2.5;
    const badgeW = txtW + padX * 2;
    const badgeH = 4;
    doc.setFillColor(bgCol[0], bgCol[1], bgCol[2]);
    doc.roundedRect(x, y - 2.8, badgeW, badgeH, 1, 1, "F");
    doc.setTextColor(textCol[0], textCol[1], textCol[2]);
    doc.text(text, x + padX, y);
    return badgeW;
  };

  // =========================================================================
  // PAGE 1: COVER PAGE
  // =========================================================================
  {
    doc.setFillColor(primaryDark[0], primaryDark[1], primaryDark[2]);
    doc.rect(0, 0, pageWidth, pageHeight, "F");

    doc.setFillColor(primaryBlue[0], primaryBlue[1], primaryBlue[2]);
    doc.rect(0, 0, 7, pageHeight, "F");

    doc.setFillColor(accentIndigo[0], accentIndigo[1], accentIndigo[2]);
    doc.rect(7, 0, 2.5, pageHeight, "F");

    // Glow card on cover
    doc.setFillColor(18, 25, 48);
    doc.setDrawColor(40, 55, 95);
    doc.setLineWidth(0.5);
    doc.roundedRect(22, 28, pageWidth - 38, pageHeight - 56, 4, 4, "FD");

    drawBadge("EXECUTIVE PLATFORM SPECIFICATION // دليل مزايا وتشغيل المنصة", 30, 44, primaryBlue, textWhite);

    doc.setFont(defaultFont, "bold");
    doc.setFontSize(24);
    doc.setTextColor(textWhite[0], textWhite[1], textWhite[2]);
    doc.text("ENTERPRISE CRM", 30, 60);

    doc.setFontSize(18);
    doc.setTextColor(140, 180, 255);
    doc.text("Leads & Sales Automations", 30, 70);

    // Arabic main title
    doc.setFont(defaultFont, "bold");
    doc.setFontSize(16);
    doc.setTextColor(190, 220, 255);
    doc.text(ar("الدليل التنفيذي لإدارة العملاء ومسارات المبيعات"), 30, 80);

    doc.setFontSize(9.5);
    doc.setFont(defaultFont, "normal");
    doc.setTextColor(200, 215, 245);
    doc.text("Complete walkthrough of business capabilities, sales automations, and operational controls.", 30, 90);
    doc.text(ar("استعراض متكامل للمزايا التشغيلية، ومسارات المبيعات، ومحركات الأتمتة الذكية، وصلاحيات الإدارة."), 30, 97);

    // Accent line
    doc.setFillColor(primaryBlue[0], primaryBlue[1], primaryBlue[2]);
    doc.rect(30, 103, 40, 1.5, "F");

    // Highlights Box
    drawCard(30, 112, pageWidth - 54, 76, [24, 34, 64], [50, 70, 115]);

    doc.setFont(defaultFont, "bold");
    doc.setFontSize(9);
    doc.setTextColor(textWhite[0], textWhite[1], textWhite[2]);
    doc.text("CORE BUSINESS CAPABILITIES // أبرز المزايا التشغيلية للمنصة:", 36, 120);

    const highlights = [
      ["• Centralized Customer & Inquiries Vault", "سجل موحد لحفظ كافة العملاء والطلبات بملفات شاملة"],
      ["• Omnichannel Intake (WhatsApp, Messenger, Web)", "استقبال فوري للعملاء من واتساب ومسنجر ونماذج الموقع"],
      ["• Smart Phone Duplicate Prevention Engine", "محرك ذكي لكشف ومنع تكرار الأرقام والاتصال المزدوج"],
      ["• Section-Attached Private Negotiation Notes", "ملاحظات سرية مقسمة ومربوطة بأقسام الملف مع حماية الخصوصية"],
      ["• Real-time Telemetry & Business Intelligence", "لوحات مؤشرات أداء تفاعلية ومخططات بيانية فورية للتحويلات"],
      ["• Granular Role-Based Access Control (RBAC)", "نظام صلاحيات صارم ومحدد لفرق المبيعات والإدارة العليا"],
      ["• Cryptographic Daily Cloud Backups", "نسخ احتياطي يومي مشفر بنظام استرجاع آمن لحماية البيانات"],
    ];

    let hy = 127;
    for (const [en, arText] of highlights) {
      doc.setFont(defaultFont, "normal");
      doc.setFontSize(7.5);
      doc.setTextColor(220, 235, 255);
      doc.text(en, 36, hy);

      doc.setTextColor(170, 205, 245);
      doc.text(ar(arText), pageWidth - 32, hy, { align: "right" });
      hy += 6.5;
    }

    // Demo Accounts credentials card
    drawCard(30, 194, pageWidth - 54, 38, [15, 22, 42], [40, 60, 100]);
    doc.setFont(defaultFont, "bold");
    doc.setFontSize(8.5);
    doc.setTextColor(emeraldGreen[0], emeraldGreen[1], emeraldGreen[2]);
    doc.text("OFFICIAL CLIENT DEMO ACCOUNTS // حسابات المعاينة المباشرة:", 36, 201);

    const demoAccounts = [
      ["Super Admin (Executive)", "admin@enterprise-demo.com", "Password: Demo@2026!"],
      ["Sales Specialist (Pipeline)", "sales@enterprise-demo.com", "Password: Demo@2026!"],
      ["Operations Lead (Automations)", "operations@enterprise-demo.com", "Password: Demo@2026!"]
    ];

    let day = 208;
    for (const [role, email, pwd] of demoAccounts) {
      doc.setFont(defaultFont, "bold");
      doc.setFontSize(7.5);
      doc.setTextColor(primaryBlue[0], primaryBlue[1], primaryBlue[2]);
      doc.text(role, 36, day);

      doc.setFont(defaultFont, "normal");
      doc.setTextColor(textWhite[0], textWhite[1], textWhite[2]);
      doc.text(email, 85, day);

      doc.setTextColor(emeraldGreen[0], emeraldGreen[1], emeraldGreen[2]);
      doc.text(pwd, 142, day);
      day += 6;
    }

    // Cover Footer Info
    doc.setFont(defaultFont, "normal");
    doc.setFontSize(7.5);
    doc.setTextColor(140, 160, 200);
    doc.text("DOCUMENT VERSION: 2.0.0-ENTERPRISE", 30, 242);
    doc.text("FORMAT: 100% Bilingual (Arabic & English)", 30, 248);
    doc.text(`PUBLISHED: ${new Date().toISOString().split("T")[0]}`, 30, 254);

    doc.setFont(defaultFont, "bold");
    doc.setTextColor(emeraldGreen[0], emeraldGreen[1], emeraldGreen[2]);
    doc.text("STATUS: CLIENT READY // جاهز للاستعراض وتقديم العروض التوضيحية", 30, 262);
  }

  // =========================================================================
  // CHAPTERS 1 to 16 (EXECUTIVE CLIENT SPECIFICATIONS)
  // =========================================================================
  const chapters = [
    {
      number: "01",
      category: "Platform Overview",
      titleEn: "Platform Vision & Business Value",
      titleAr: "نظرة عامة والقيمة التشغيلية للمنصة",
      contentEn:
        "The ENTERPRISE CRM is an all-in-one customer relationship and sales automation platform engineered for modern organizations. It replaces scattered spreadsheets and manual follow-ups with a centralized pipeline where inbound inquiries from your website, WhatsApp, and social media are instantly organized, qualified, and routed to your sales team.",
      contentAr:
        "منصة متكاملة لإدارة علاقات العملاء وأتمتة المبيعات؛ صُممت لتنظيم وتطوير بيئة العمل واستبدال الجداول المبعثرة بنظام ذكي موحد يستقبل استفسارات العملاء من الموقع الإلكتروني وواتساب ومنصات التواصل، ويصنفها ويوزعها تلقائياً على فريق المبيعات.",
      bullets: [
        ["Centralized Customer Hub", "All prospective clients and service requests gathered in one unified dashboard.", "قاعدة عملاء مركزية: تجميع كافة العملاء وطلبات الخدمات وأرقام التواصل في شاشة واحدة."],
        ["Zero Lead Leakage", "Real-time capture ensures no prospect inquiry is missed, ignored, or delayed.", "منع ضياع الفرص: تسجيل لحظي وفوري للطلبات لضمان عدم تأخر أو فقدان أي عميل محتمل."],
        ["High-Speed Modern UX", "Built for effortless navigation on desktops, laptops, tablets, and smartphones.", "تجربة استخدام فائقة السلاسة: تصميم عصري وسريع يعمل بكفاءة تامة على كافة الأجهزة."],
        ["100% Bilingual Interface", "Native support for Arabic (RTL) and English (LTR) across all screens and reports.", "واجهة ثنائية اللغة: دعم كامل للعربية والإنجليزية لسهولة عمل كافة أفراد الفريق."]
      ]
    },
    {
      number: "02",
      category: "Customer Hub",
      titleEn: "Centralized Inquiries & Customer Vault",
      titleAr: "سجل العملاء والطلبات الموحد",
      contentEn:
        "Every prospective client inquiry is stored in a clean, comprehensive record containing essential contact data, requested service packages, company background, priority tier, and the assigned sales specialist.",
      contentAr:
        "ملف شامل وتفصيلي لكل عميل يحتوي على بيانات الاتصال الأساسية، الخدمات والمواصفات المطلوبة، تفاصيل النشاط أو الشركة، درجة الأهمية، وهوية مسؤول المبيعات المكلف بالمتابعة.",
      bullets: [
        ["Unique Reference Code", "Every inquiry receives an automated reference identifier (e.g. REQ-2026-XXXX) for rapid tracking.", "كود مرجعي ذكي: توليد كود فريد لكل طلب لسهولة المتابعة والاستدلال السريع."],
        ["Comprehensive Profile", "Stores founder name, primary phone, secondary phone, WhatsApp number, email, and company industry.", "ملف تعريفي متكامل: حفظ اسم العميل، الهاتف الأساسي، هاتف بديل، رقم الواتساب، والبريد."],
        ["Service Matrix", "Captures requested operational services, workspace needs, or technical specifications.", "سجل متطلبات الخدمة: تسجيل الخدمات المطلوبة والمواصفات المحددة بدقة ووضوح."],
        ["Assigned Ownership", "Every customer has a designated sales representative, preventing client neglect or confusion.", "مسؤولية متابعة محددة: إسناد كل عميل لمسؤول مبيعات محدد لمنع إهمال أي طلب."]
      ]
    },
    {
      number: "03",
      category: "Lead Ingestion",
      titleEn: "Omnichannel Lead Ingestion Channels",
      titleAr: "استقبال العملاء من كافة القنوات الذكية",
      contentEn:
        "The system captures inquiries from multiple customer-facing channels and funnels them directly into your pipeline with automated attribution tagging:",
      contentAr:
        "تستقبل المنصة طلبات العملاء من عدة قنوات تسويقية وتوجهها مباشرة إلى مسار المبيعات مع توضيح مصدر كل عميل تلقائياً:",
      bullets: [
        ["6-Step Web Onboarding", "A guided interactive wizard allowing clients to submit their requirements and service needs.", "معالج التسجيل الذكي بالموقع: نموذج إلكتروني ميسر من 6 خطوات لاختيار الخدمات بسهولة."],
        ["WhatsApp Business Assistant", "Automated conversational workflow guiding WhatsApp prospects and logging inquiries.", "مساعد واتساب التفاعلي: استقبال فوري لرسائل الواتساب وطرح أسئلة توجيهية لتسجيل العميل."],
        ["Meta Messenger Integration", "Connected directly to your social pages to capture inquiries from Facebook and Instagram.", "رسائل منصات التواصل: ربط مباشر بصفحة فيسبوك لاستقبال الرسائل وتحويلها لفرص بيعية."],
        ["Direct Staff Intake", "Internal rapid intake for walk-in visitors, direct phone inquiries, or executive referrals.", "التسجيل المباشر بالمقر: نموذج مبيعات سريع لتسجيل الزوار المباشرين للمقر أو الاتصالات."]
      ]
    },
    {
      number: "04",
      category: "Sales Pipeline",
      titleEn: "Sales Pipeline & Lifecycle Management",
      titleAr: "مسار المبيعات ومراحل تأهيل العملاء",
      contentEn:
        "Move prospects through a clear, transparent sales funnel from initial contact to successful closure. Sales representatives can transition stages with a single click, triggering automated notifications to management.",
      contentAr:
        "مسار بيعي واضح المعالم ينقل العميل بسلاسة من مرحلة الاستقبال الأولى وحتى إتمام الصفقة، مع إمكانية تحديث الحالة بضغطة زر وإشعار الإدارة فورياً.",
      bullets: [
        ["NEW (جديد)", "Inbound inquiry newly captured and pending sales team outreach.", "مرحلة جديد: طلب حديث مسجل في انتظار بدء التواصل من مسؤول المبيعات."],
        ["CONTACTED (تم التواصل)", "Outreach initiated via phone call, WhatsApp chat, or formal email.", "مرحلة تم التواصل: تم بدء الاتصال بالعميل هاتفياً أو عبر واتساب لمناقشة التفاصيل."],
        ["IN_PROGRESS (قيد التنفيذ)", "Proposal preparation, legal document review, or contract drafting in progress.", "مرحلة قيد التنفيذ: المعاملة جارية؛ تجهيز عروض الأسعار أو مراجعة العقود والمستندات."],
        ["COMPLETED (مكتمل)", "Deal closed successfully, contracts signed, and onboarding completed.", "مرحلة مكتمل: إغلاق ناجح للصفقة، توقيع العقود، واستكمال تقديم الخدمة بنجاح."]
      ]
    },
    {
      number: "05",
      category: "Quality Control",
      titleEn: "Smart Phone Duplicate Prevention",
      titleAr: "المحرك الذكي لمنع تكرار الأرقام والاتصال المزدوج",
      contentEn:
        "Protects your team from embarrassing double-calling when prospective clients register multiple times. The system cross-references all primary and secondary phone numbers, detects matches instantly, and displays warning badges.",
      contentAr:
        "يحمي فريق المبيعات من حرج الاتصال المزدوج بنفس العميل عند تكرار تسجيله؛ حيث يقوم النظام بفحص ومطابقة أرقام الهواتف الأساسية والثانوية وعرض شارة تنبيه برتقالية فورية.",
      bullets: [
        ["Automatic Normalization", "Strips country codes (+20), dashes, spaces, and formatting to identify true duplicate numbers.", "توحيد صيغ الأرقام: حذف أكواد الدول والمسافات والرموز الزائدة لمطابقة الرقم الفعلي بدقة."],
        ["Dual-Field Scanning", "Checks both primary contact number and secondary WhatsApp phone across the entire client directory.", "فحص مزدوج: فحص رقم الهاتف الأساسي ورقم الواتساب الإضافي في آن واحد عبر كامل السجل."],
        ["Visual Amber Badge", "Highlights duplicate inquiries on the leads board, showing the exact repetition count.", "شارة تنبيه برتقالية: ظهور علامة تحذيرية توضح عدد مرات تكرار تسجيل نفس الرقم."],
        ["Linked History Drawer", "Clicking the duplicate badge displays previous inquiry dates, past notes, and prior assigned reps.", "سجل التواصل السابق: النقر على علامة التكرار يعرض تواريخ التواصل السابقة وملاحظات الزملاء."]
      ]
    },
    {
      number: "06",
      category: "Productivity",
      titleEn: "Dynamic Priority & Follow-Up Scheduling",
      titleAr: "ترتيب الأولويات وجدولة مواعيد المتابعة",
      contentEn:
        "Ensures high-value and urgent opportunities never slip through the cracks. Sales specialists can assign urgency tiers and schedule exact calendar follow-up dates with automated reminder views.",
      contentAr:
        "يضمن عدم إهمال أي عميل مهم أو مستعجل؛ حيث يمكن لمسؤول المبيعات تصنيف درجة الأهمية وتحديد مواعيد الاتصال القادمة مع جدول تنبيهات يومي واضح.",
      bullets: [
        ["4 Urgency Tiers", "URGENT (طارئ - Red), HIGH (مرتفع - Amber), NORMAL (عادي - Blue), and LOW (منخفض - Gray).", "أربعة مستويات للأهمية: طارئ (أحمر)، مرتفع (برتقالي)، عادي (أزرق)، ومنخفض (رمادي)."],
        ["Follow-Up Queues", "Quick filter tabs isolate leads that are Overdue, Due Today, Due This Week, or Unscheduled.", "قوائم المتابعة الذكية: عزل سريع للعملاء المستحقين للاتصال اليوم أو المتأخرين."],
        ["Fast Omnisearch", "Find any client immediately by typing founder name, phone, email, or company name.", "بحث فوري شامل: الوصول لأي عميل في ثوانٍ بالبحث بالاسم، رقم الهاتف، أو اسم الشركة."],
        ["Compound Filters", "Filter pipeline simultaneously by status, urgency tier, assigned representative, and source.", "تصفية متعددة المستويات: دمج فلاتر الحالة والأهمية والمسؤول والقناة في وقت واحد."]
      ]
    },
    {
      number: "07",
      category: "Collaboration",
      titleEn: "Section-Specific Notes & Deal Privacy",
      titleAr: "الملاحظات الداخلية وحماية سرية المفاوضات",
      contentEn:
        "Eliminates messy unorganized comment threads by anchoring notes directly to specific business sections. When managers reassign deals, the privacy shield toggle protects sensitive previous negotiations.",
      contentAr:
        "ينظم التعليقات الداخلية بربط كل ملاحظة بالقسم المعني بها داخل ملف العميل، مع توفير ميزة درع الخصوصية لحجب المفاوضات السابقة عند نقل العميل لموظف آخر.",
      bullets: [
        ["6 Functional Sections", "Customer Profile, Legal Entity, Services, Headcount & Workspace, Brand Vision, and General Notes.", "6 أقسام متخصصة: الملف التعريفي، الكيان التجاري، الخدمات، المتطلبات، والملاحظات العامة."],
        ["Author Attribution", "Every note records the author's name, creation time, and specific department section.", "توثيق الكاتب والوقت: تسجيل اسم كاتب الملاحظة وتوقيتها وقسمها لحفظ مسار المتابعة."],
        ["Manager Deletion Only", "Staff members cannot tamper with or delete notes once entered, ensuring operational truth.", "حذف خاضع للإدارة: لا يمكن للموظف حذف الملاحظات بعد تسجيلها ضماناً لنزاهة البيانات."],
        ["Privacy Shield", "Managers can choose whether a newly assigned rep can inspect past negotiation history.", "حماية الخصوصية: تحكم كامل في إتاحة أو حجب المفاوضات السابقة عن الموظف الجديد."]
      ]
    },
    {
      number: "08",
      category: "Executive BI",
      titleEn: "Executive Analytics & Business Intelligence",
      titleAr: "لوحات المؤشرات والتحليلات البيانية للإدارة",
      contentEn:
        "Located at `/admin/analytics`, this executive suite translates customer interactions into actionable business intelligence with live charts, conversion ratios, and team performance metrics.",
      contentAr:
        "شاشة تحليلات تنفيذية في `/admin/analytics` تحول حركة المبيعات اليومية إلى مؤشرات ورسوم بيانية تفاعلية تساعد الإدارة في اتخاذ القرارات ومراقبة إنتاجية الفريق.",
      bullets: [
        ["9 Core KPI Tiles", "Tracks Total Inbound, Conversion Win Rate, Active Deals, Urgent Inquiries, and Stale Leads (>48h).", "9 مؤشرات أداء رئيسية: إجمالي العملاء، نسبة الإغلاق، الصفقات النشطة، والعملاء المعلقين."],
        ["90-Day Volume Trends", "Dynamic area charts showing inquiry peaks, marketing campaign impacts, and weekend cycles.", "مخطط حجم الطلبات: تتبع دقيق لمعدلات التسجيل وتأثير الحملات الإعلانية ومواسم النشاط."],
        ["Conversion Funnel", "Visualizes lead drop-off rates across stages to identify sales operational bottlenecks.", "مسار التحويل البيعي: استعراض نسب انتقال العملاء بين المراحل لاكتشاف نقاط التباطؤ."],
        ["7x24 Intake Heatmap", "Highlights highest inquiry density hours to optimize staff coverage and customer response times.", "خريطة ساعات الذروة: معرفة الأوقات الأكثر استقبالاً للطلبات لتنظيم مناوبات الفريق."]
      ]
    },
    {
      number: "09",
      category: "Accountability",
      titleEn: "Transparency Audit & Operational Activity",
      titleAr: "سجل الرقابة والشفافية لحركات الفريق",
      contentEn:
        "Maintains complete operational transparency. The system automatically records every status change, priority upgrade, lead reassignment, and note entry with exact timestamps and staff identity.",
      contentAr:
        "يوفر أعلى درجات الشفافية والمساءلة؛ حيث يسجل النظام تلقائياً كل حركة يقوم بها أي موظف (تعديل حالة، تغيير أولوية، نقل عميل، أو إضافة ملاحظة) مع هويته وتوقيته الدقيق.",
      bullets: [
        ["Tracked Actions", "Logs lead status updates, priority escalations, staff reassignments, and internal note entries.", "الحركات الموثقة: توثيق تعديل الحالات، درجات الأهمية، إعادة توزيع العملاء، والملاحظات."],
        ["Full Value Diff", "Preserves previous vs new values so managers can see exactly what changed and when.", "تسجيل الفروق التفصيلية: حفظ القيمة السابقة والجديدة لأي تعديل لمعرفة تاريخ كل قرار."],
        ["Scoped Visibility", "Sales specialists inspect logs related to their clients, while executives monitor company-wide activity.", "رؤية متدرجة: يتابع كل موظف سجلات عملائه بينما تطلع الإدارة على كامل السجل الرقابي."]
      ]
    },
    {
      number: "10",
      category: "Communications",
      titleEn: "Instant Notifications & Broadcast Stream",
      titleAr: "نظام التنبيهات الفورية والتذكيرات",
      contentEn:
        "Keeps your team aligned in real time. Instant bilingual notification cards appear in the top bar with unread counters, deep links directly to customer records, and managerial broadcast copies.",
      contentAr:
        "يبقي فريق العمل على اطلاع فوري؛ حيث تظهر إشعارات ثنائية اللغة في الشريط العلوي مع عداد للجديد وروابط مباشرة تفتح ملف العميل بضغطة زر مع إشعار الإدارة بالحالات الهامة.",
      bullets: [
        ["Action Triggers", "Notifies specialists when assigned a new lead, when priority changes, or when notes are added.", "أحداث التنبيه: إشعار فوري عند تكليف الموظف بعميل جديد، أو رفع أهمية الطلب."],
        ["Direct Navigation", "Clicking any notification immediately opens the relevant client file without manual searching.", "توجيه مباشر: الضغط على الإشعار ينقلك مباشرة لملف العميل المعني دون الحاجة للبحث."],
        ["Super Admin Auto-Copy", "Management can be automatically notified of mission-critical customer escalations.", "نسخ تلقائية للإدارة: إشعار المدراء التنفيذيين تلقائياً في الحالات الطارئة لمتابعة العمل."],
        ["Permanent Retention", "Staff can dismiss alerts from their view while retaining permanent records in the audit system.", "إخفاء مرن: يمكن للموظف إخفاء الإشعار المقروء مع بقاء السجل محفوظاً في النظام للرجوع إليه."]
      ]
    },
    {
      number: "11",
      category: "Team Management",
      titleEn: "Staff Directory & Access Control (RBAC)",
      titleAr: "إدارة فريق العمل وتوزيع الصلاحيات (RBAC)",
      contentEn:
        "Enforces strict role hierarchies to protect business data. Sales specialists are restricted to viewing and managing only their assigned prospects, while executives hold company-wide managerial oversight.",
      contentAr:
        "نظام صلاحيات صارم يضمن أمان بيانات الشركة؛ حيث يقتصر عمل مسؤول المبيعات على عملائه المسندين إليه فقط، بينما يمتلك المدير التنفيذي رؤية وإدارة شاملة لكافة العملاء والموظفين.",
      bullets: [
        ["Super Admin", "Full platform visibility, lead distribution, staff invitations, and executive analytics.", "المدير التنفيذي: رؤية كافة العملاء، إعادة التوزيع، دعوة وتعديل حسابات الموظفين، والتحليلات."],
        ["Sales Specialist", "Scoped exclusively to assigned leads, stage updates, notes, and personal follow-up dates.", "مسؤول المبيعات: يقتصر على عملائه المخصصين له فقط لتعديل الحالات، وكتابة الملاحظات."],
        ["Operations Lead", "Focuses on automation health, intake channels, customer pipelines, and service quality.", "مسؤول العمليات: متابعة مسارات استقبال العملاء، كفاءة الأتمتة، والربط مع قنوات الاتصال."],
        ["17 Granular Flags", "Fine-grained permission flags ensuring staff access only what their role strictly requires.", "تحكم تفصيلي: 17 صلاحية دقيقة تتيح للإدارة تخصيص مهام كل فرد في الفريق بدقة متناهية."]
      ]
    },
    {
      number: "12",
      category: "Automations",
      titleEn: "WhatsApp & Messenger Chatbot Automations",
      titleAr: "الأتمتة التفاعلية لواتساب ومسنجر",
      contentEn:
        "Transform conversational chat inquiries into qualified pipeline leads automatically. Prospects messaging your official WhatsApp or Facebook Page are greeted instantly, qualified, and routed to sales.",
      contentAr:
        "تحويل محادثات ورسائل العملاء إلى فرص بيعية مسجلة تلقائياً؛ حيث يستقبل المساعد الذكي رسائل العملاء على واتساب وفيسبوك ويرد فورياً ويصنف رغباتهم ويوجههم للمبيعات.",
      bullets: [
        ["Instant 24/7 Response", "Welcomes prospects within 2 seconds, ensuring zero customer wait times even outside business hours.", "استجابة فورية 24/7: الرد التلقائي على العميل في أقل من ثانيتين لضمان استمرار العمل."],
        ["Automated Qualification", "Asks structured questions to identify client name, company, required service, and urgency.", "تأهيل العميل آلياً: طرح أسئلة ذكية لتحديد اسم العميل، والخدمة المطلوبة، وموعد التنفيذ."],
        ["Automatic Rep Routing", "Newly captured conversational leads are assigned across available sales reps in rotation.", "توزيع تلقائي على المبيعات: إسناد العملاء الجدد القادمين من الشات على المبيعات بالتناوب العادل."],
        ["Existing Client Linker", "If an active client messages again, links the inquiry to their current file without clutter.", "ربط العملاء السابقين: إذا تواصل عميل قائم يتم ربط رسالته بملفه الحالي دون تكرار."]
      ]
    },
    {
      number: "13",
      category: "Reporting",
      titleEn: "One-Click Excel & Management Reporting",
      titleAr: "تصدير التقارير الإدارية بضغطة زر (Excel / CSV)",
      contentEn:
        "Generate clean, structured spreadsheets for offline management review, board presentations, or sales accounting. Export currently filtered views with all customer phones, requirements, and statuses.",
      contentAr:
        "استخراج تقارير إدارية منسقة بصيغ Excel أو CSV بضغطة زر واحدة لمراجعة أداء المبيعات أو تقديمها للإدارة؛ مع الحفاظ على أرقام التواصل والمتطلبات ومواعيد المتابعة.",
      bullets: [
        ["Preserves Active Filters", "Exports exactly what is displayed on screen, matching current statuses or date ranges.", "تصدير بحسب الفلاتر: استخراج ما هو معروض على الشاشة تماماً بحسب الحالة أو الفترة الزمنية."],
        ["Full Customer Data", "Columns include customer name, phones, company, status, priority, rep name, and timestamps.", "بيانات متكاملة: تشتمل الملفات على الاسم، الهواتف، الشركة، الحالة، الأولوية، ومسؤول المبيعات."],
        ["Instant Client Generation", "Client-side export downloads within milliseconds without overloading your system.", "تنزيل فوري: تحميل الملف في أجزاء من الثانية للاستخدام في اجتماعات المبيعات الأسبوعية."]
      ]
    },
    {
      number: "14",
      category: "Data Protection",
      titleEn: "Enterprise Security & Daily Cloud Backups",
      titleAr: "الحماية السحابية والنسخ الاحتياطي اليومي للبيانات",
      contentEn:
        "Your business data is protected by enterprise-grade cryptographic cloud backups. Automated snapshots are compiled every night, encrypted, and cataloged with tamper-evident digital verification keys.",
      contentAr:
        "بيانات عملائك ومبيعاتك محمية بنظام نسخ احتياطي سحابي مشفر؛ حيث تُؤخذ نسخ دورية تلقائية كل ليلة وتُحفظ بأعلى معايير التشفير لضمان سلامة العمليات واستمراريتها في أي ظرف.",
      bullets: [
        ["Automated Daily Snapshots", "Nightly cloud backups run automatically while your team sleeps, securing all client records.", "نسخ احتياطي يومي تلقائي: حفظ نسخة كاملة من بيانات النظام كل ليلة لحماية العمليات دون تدخل بشري."],
        ["On-Demand Backup", "Super Admins can generate a manual snapshot before making major team reassignments.", "نسخ يدوي فوري للإدارة: إمكانية أخذ نسخة إضافية بضغطة زر عند الحاجة أو قبل أي تعديلات."],
        ["Digital Verification", "Cryptographic digital checksums guarantee backup files are authentic and unmodified.", "بصمة رقمية مشفرة: التحقق من نزاهة وسلامة ملف النسخة الاحتياطية لضمان عدم تعرضه لأي تعديل."],
        ["Secure Recovery Protocol", "Strict security safeguards prevent accidental restores and protect live operations.", "بروتوكول استرجاع آمن: خطوات تأكيدية لحماية البيانات الحالية وضمان استرجاع آمن عند الطوارئ."]
      ]
    },
    {
      number: "15",
      category: "Configuration",
      titleEn: "Company Channels & Official Settings",
      titleAr: "إدارة قنوات التواصل وبيانات المقر الرسمي",
      contentEn:
        "Manage your company's official customer touchpoints from a single control panel. Updates to phone numbers, WhatsApp lines, email, or Google Maps locations propagate across all public pages instantly.",
      contentAr:
        "لوحة تحكم مركزية لإدارة بيانات التواصل الرسمية للشركة؛ حيث ينعكس أي تعديل على أرقام الهواتف أو واتساب أو البريد أو رابط خرائط جوجل فورياً على الموقع ورسائل البوت.",
      bullets: [
        ["Centralized Touchpoints", "Update customer service lines and official contact channels from one screen.", "تحديث أرقام التواصل: تعديل أرقام خدمة العملاء وخطوط واتساب من شاشة واحدة تنعكس على كامل المنصة."],
        ["Interactive Map Embed", "Easily update your headquarters Google Maps location to guide prospective clients.", "رابط الخريطة التفاعلية: تحديث موقع المقر على خرائط جوجل لتسهيل زيارة العملاء لمقر شركتك."],
        ["Inbound Messages Inbox", "Review general inquiries submitted through website contact forms in a dedicated inbox.", "صندوق استفسارات الموقع: استعراض رسائل الزوار وتحويل الاستفسارات الجادة إلى عملاء بضغطة زر."]
      ]
    },
    {
      number: "16",
      category: "Getting Started",
      titleEn: "Live Client Demo Access & Quickstart",
      titleAr: "حسابات المعاينة الفورية ودليل البدء السريع",
      contentEn:
        "Explore the CRM right now with three pre-configured role profiles. Each account is ready with realistic leads, active sales pipelines, and departmental metrics for executive client presentations.",
      contentAr:
        "استكشف إمكانيات المنصة فوراً من خلال 3 حسابات تجريبية معدة مسبقاً تضم عملاء حقيقيين وبيانات متكاملة لعرضها وتقديم العروض التوضيحية (Live Demos) لعملائك ومستثمريك.",
      bullets: [
        ["Super Admin", "admin@enterprise-demo.com (Full managerial authority, lead distribution, and BI reports).", "المدير التنفيذي: إدارة كاملة للنظام، توزيع العملاء، والاطلاع على مؤشرات الأداء الكلية."],
        ["Sales Specialist", "sales@enterprise-demo.com (Focused pipeline view, lead updates, internal notes, follow-ups).", "مسؤول المبيعات: متابعة الصفقات الخاصة، تغيير الحالات، إضافة الملاحظات، والمتابعات."],
        ["Operations Lead", "operations@enterprise-demo.com (Cross-departmental intake oversight, automations, and quality).", "مسؤول العمليات: مراقبة قنوات الاستقبال والأتمتة وجودة خدمة العملاء."],
        ["1-Click Instant Login", "Dedicated buttons on the login portal allow clients to jump straight in with zero friction.", "دخول فوري بضغطة واحدة: أزرار دخول سريع في بوابة الدخول تتيح للعميل استعراض النظام دون تعقيد."]
      ]
    }
  ];

  let pageNum = 2;
  for (const ch of chapters) {
    doc.addPage();

    // Top Header Banner
    doc.setFillColor(primaryDark[0], primaryDark[1], primaryDark[2]);
    doc.rect(0, 0, pageWidth, 15, "F");

    doc.setFillColor(primaryBlue[0], primaryBlue[1], primaryBlue[2]);
    doc.rect(0, 15, pageWidth, 1, "F");

    doc.setFont(defaultFont, "bold");
    doc.setFontSize(8);
    doc.setTextColor(textWhite[0], textWhite[1], textWhite[2]);
    doc.text("ENTERPRISE CRM", marginX, 9.5);

    doc.setFont(defaultFont, "normal");
    doc.setFontSize(7.5);
    doc.setTextColor(180, 200, 240);
    doc.text(`// CHAPTER ${ch.number} — ${ch.category.toUpperCase()}`, marginX + 35, 9.5);

    doc.setFont(defaultFont, "bold");
    doc.setFontSize(7.5);
    doc.setTextColor(190, 220, 255);
    doc.text(ar(ch.titleAr), pageWidth - marginX, 9.5, { align: "right" });

    // Section Titles
    let y = 24;
    doc.setFont(defaultFont, "bold");
    doc.setFontSize(13);
    doc.setTextColor(primaryDark[0], primaryDark[1], primaryDark[2]);
    doc.text(`${ch.number}. ${ch.titleEn}`, marginX, y);

    doc.setFontSize(11);
    doc.setTextColor(primaryBlue[0], primaryBlue[1], primaryBlue[2]);
    doc.text(ar(ch.titleAr), pageWidth - marginX, y, { align: "right" });

    y += 5;
    doc.setFillColor(primaryBlue[0], primaryBlue[1], primaryBlue[2]);
    doc.rect(marginX, y, 26, 1, "F");
    y += 5;

    // Overview Card (Bilingual)
    drawCard(marginX, y, contentWidth, 34, [248, 250, 252]);
    doc.setFont(defaultFont, "bold");
    doc.setFontSize(7.5);
    doc.setTextColor(primaryDark[0], primaryDark[1], primaryDark[2]);
    doc.text("Executive Feature Overview", marginX + 4, y + 5.5);
    doc.text(ar("القيمة والمزايا التشغيلية للشركات"), pageWidth - marginX - 4, y + 5.5, { align: "right" });

    doc.setFont(defaultFont, "normal");
    doc.setFontSize(7);
    doc.setTextColor(textDark[0], textDark[1], textDark[2]);
    const enLines = doc.splitTextToSize(ch.contentEn, contentWidth - 8);
    doc.text(enLines, marginX + 4, y + 10.5);

    const arLines = doc.splitTextToSize(ar(ch.contentAr), contentWidth - 8);
    doc.setTextColor(textMuted[0], textMuted[1], textMuted[2]);
    doc.text(arLines, pageWidth - marginX - 4, y + 21, { align: "right" });

    y += 40;

    // Key Capabilities Deliverables
    doc.setFont(defaultFont, "bold");
    doc.setFontSize(9);
    doc.setTextColor(primaryDark[0], primaryDark[1], primaryDark[2]);
    doc.text("Operational Capabilities & Feature Specifications", marginX, y);
    doc.text(ar("المزايا التشغيلية والوظيفية المعتمدة"), pageWidth - marginX, y, { align: "right" });
    y += 4.5;

    drawCard(marginX, y, contentWidth, 185, [255, 255, 255]);
    let by = y + 7;

    for (const [bTitle, bEn, bAr] of ch.bullets) {
      doc.setFont(defaultFont, "bold");
      doc.setFontSize(8);
      doc.setTextColor(primaryBlue[0], primaryBlue[1], primaryBlue[2]);
      doc.text(`• ${bTitle}`, marginX + 4, by);

      doc.setTextColor(accentIndigo[0], accentIndigo[1], accentIndigo[2]);
      doc.text(ar(bTitle), pageWidth - marginX - 4, by, { align: "right" });

      doc.setFont(defaultFont, "normal");
      doc.setFontSize(7.2);
      doc.setTextColor(textDark[0], textDark[1], textDark[2]);
      const enBLines = doc.splitTextToSize(bEn, contentWidth - 8);
      doc.text(enBLines, marginX + 4, by + 5);

      const nextBy = by + 5 + enBLines.length * 3.4;
      doc.setTextColor(textMuted[0], textMuted[1], textMuted[2]);
      const arBLines = doc.splitTextToSize(ar(bAr), contentWidth - 8);
      doc.text(arBLines, pageWidth - marginX - 4, nextBy, { align: "right" });

      by = nextBy + arBLines.length * 3.4 + 9;
      if (by < y + 175) {
        doc.setDrawColor(borderLine[0], borderLine[1], borderLine[2]);
        doc.line(marginX + 4, by - 4, marginX + contentWidth - 4, by - 4);
      }
    }

    // Page Footer
    const footerY = pageHeight - 10;
    doc.setDrawColor(borderLine[0], borderLine[1], borderLine[2]);
    doc.setLineWidth(0.3);
    doc.line(marginX, footerY - 2.5, pageWidth - marginX, footerY - 2.5);

    doc.setFont(defaultFont, "normal");
    doc.setFontSize(7);
    doc.setTextColor(textMuted[0], textMuted[1], textMuted[2]);
    doc.text("ENTERPRISE CRM • Executive Client & Operations Manual", marginX, footerY + 2);
    doc.text(ar("دليل المزايا والتشغيل الرسمي المعتمد"), marginX + 85, footerY + 2);

    const pageStr = `Page ${pageNum} of 17`;
    doc.text(pageStr, pageWidth - marginX, footerY + 2, { align: "right" });
    pageNum++;
  }

  // Save PDF directly to project root and public folder
  const pdfBytes = doc.output("arraybuffer");
  const destPath1 = path.join(process.cwd(), "CRM_ENTERPRISE_MANUAL.pdf");
  const destPath2 = path.join(process.cwd(), "public", "CRM_ENTERPRISE_MANUAL.pdf");

  fs.writeFileSync(destPath1, Buffer.from(pdfBytes));
  console.log(`✅ Saved Executive CRM Manual PDF to root: ${destPath1}`);

  fs.writeFileSync(destPath2, Buffer.from(pdfBytes));
  console.log(`✅ Saved Executive CRM Manual PDF to public/: ${destPath2}`);

  console.log(`🎉 Successfully generated 17-page Executive Client Specification Manual!`);
}

createManualPDF();
