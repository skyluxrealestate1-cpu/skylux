"use client";

import React, { useState } from "react";
import Link from "next/link";
import ThemeToggle from "@/components/ThemeToggle";
import {
  ArrowLeft,
  Download,
  ExternalLink,
  Search,
  BookOpen,
  Shield,
  Zap,
  BarChart3,
  Layers,
  FileText,
  Lock,
  Copy,
  Check,
  ChevronRight,
  MessageSquare,
  Sparkles,
  PhoneCall,
  Activity,
  Bell,
  Sliders,
  CheckCircle2,
  Users,
  Briefcase,
  Building2,
  CalendarCheck
} from "lucide-react";

export default function ManualPage() {
  const [activeTab, setActiveTab] = useState<"all" | "en" | "ar">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [copiedAccount, setCopiedAccount] = useState<string | null>(null);

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedAccount(id);
    setTimeout(() => setCopiedAccount(null), 2000);
  };

  const isRtl = activeTab === "ar";

  const chapters = [
    {
      id: "ch-1",
      number: "01",
      titleEn: "Platform Vision & Business Value",
      titleAr: "نظرة عامة والقيمة التشغيلية للمنصة",
      categoryEn: "Overview",
      categoryAr: "نظرة عامة",
      icon: Briefcase,
      color: "from-blue-600 to-indigo-600",
      contentEn:
        "The ENTERPRISE CRM is an all-in-one customer relationship and sales automation platform engineered for modern organizations. It replaces scattered spreadsheets and manual follow-ups with a centralized pipeline where inbound inquiries from your website, WhatsApp, and social media are instantly organized, qualified, and routed to your sales team.",
      contentAr:
        "منصة متكاملة لإدارة علاقات العملاء وأتمتة المبيعات؛ صُممت لتنظيم وتطوير بيئة العمل واستبدال الجداول المبعثرة بنظام ذكي موحد يستقبل استفسارات العملاء من الموقع الإلكتروني وواتساب ومنصات التواصل، ويصنفها ويوزعها تلقائياً على فريق المبيعات.",
      bullets: [
        { en: "Centralized Customer Hub: All prospective clients, contact records, and service requests gathered in one unified dashboard.", ar: "قاعدة عملاء مركزية: تجميع كافة العملاء المحتملين وطلبات الخدمات وأرقام التواصل في شاشة واحدة منظمة." },
        { en: "Zero Lead Leakage: Real-time lead capture ensures no prospect inquiry is missed, forgotten, or delayed.", ar: "منع ضياع الفرص: تسجيل لحظي وفوري للطلبات لضمان عدم تأخر أو فقدان أي عميل محتمل." },
        { en: "High Speed & Modern UX: Built for effortless navigation on desktops, tablets, and mobile phones.", ar: "تجربة استخدام فائقة السلاسة: تصميم عصري وسريع يعمل بكفاءة تامة على الكمبيوتر والأجهزة اللوحية والموبايل." },
        { en: "100% Bilingual Interface: Seamless bidirectional support for Arabic (RTL) and English (LTR) across all screens.", ar: "واجهة ثنائية اللغة بالكامل: دعم طبيعي ومتكامل للعربية والإنجليزية لسهولة عمل كافة أفراد الفريق." }
      ]
    },
    {
      id: "ch-2",
      number: "02",
      titleEn: "Centralized Inquiries & Customer Vault",
      titleAr: "سجل العملاء والطلبات الموحد",
      categoryEn: "Customer Hub",
      categoryAr: "إدارة العملاء",
      icon: Users,
      color: "from-sky-600 to-blue-700",
      contentEn:
        "Every prospective client inquiry is stored in a clean, comprehensive record containing essential contact data, requested service packages, company background, priority tier, and the assigned sales specialist.",
      contentAr:
        "ملف شامل وتفصيلي لكل عميل يحتوي على بيانات الاتصال الأساسية، الخدمات والمواصفات المطلوبة، تفاصيل النشاط أو الشركة، درجة الأهمية، وهوية مسؤول المبيعات المكلف بالمتابعة.",
      bullets: [
        { en: "Unique Reference Code: Every inquiry receives an automated reference identifier (e.g. REQ-2026-XXXX) for rapid tracking.", ar: "كود مرجعي ذكي: توليد كود فريد لكل طلب (مثل REQ-2026-XXXX) لسهولة المتابعة والاستدلال السريع." },
        { en: "Comprehensive Profile: Stores founder name, primary phone, secondary phone, WhatsApp number, email, and company industry.", ar: "ملف تعريفي متكامل: حفظ اسم العميل، الهاتف الأساسي، هاتف بديل، رقم الواتساب، والبريد الإلكتروني." },
        { en: "Service & Requirement Matrix: Captures requested operational services, workspace needs, or technical specifications.", ar: "سجل متطلبات الخدمة: تسجيل الخدمات المطلوبة والمواصفات الفنية المحددة بدقة ووضوح." },
        { en: "Assigned Ownership: Every customer has a designated sales representative, preventing client neglect or confusion.", ar: "مسؤولية متابعة محددة: إسناد كل عميل لمسؤول مبيعات محدد لمنع تشتت الفريق أو إهمال أي طلب." }
      ]
    },
    {
      id: "ch-3",
      number: "03",
      titleEn: "Omnichannel Lead Ingestion Channels",
      titleAr: "استقبال العملاء من كافة القنوات الذكية",
      categoryEn: "Lead Ingestion",
      categoryAr: "قنوات الاستقبال",
      icon: Zap,
      color: "from-cyan-600 to-blue-600",
      contentEn:
        "The system captures inquiries from multiple customer-facing channels and funnels them directly into your pipeline with automated attribution tagging:",
      contentAr:
        "تستقبل المنصة طلبات العملاء من عدة قنوات تسويقية وتوجهها مباشرة إلى مسار المبيعات مع توضيح مصدر كل عميل تلقائياً:",
      bullets: [
        { en: "Channel 1 (Interactive Web Onboarding): A 6-step guided wizard allowing clients to submit their details and specific service requests.", ar: "القناة 1 (معالج التسجيل الذكي بالموقع): نموذج إلكتروني ميسر من 6 خطوات يتيح للعميل اختيار خدماته بسهولة." },
        { en: "Channel 2 (WhatsApp Business Assistant): Automated conversational workflow guiding WhatsApp prospects and logging inquiries.", ar: "القناة 2 (مساعد واتساب التفاعلي): استقبال فوري لرسائل الواتساب وطرح أسئلة توجيهية لتسجيل العميل تلقائياً." },
        { en: "Channel 3 (Meta Messenger Integration): Connected directly to your social pages to capture inquiries from Facebook and Instagram.", ar: "القناة 3 (رسائل منصات التواصل): ربط مباشر بصفحة فيسبوك لاستقبال الرسائل وتحويلها لفرص بيعية." },
        { en: "Channel 4 (Fast-Track Service Modals): One-click inquiry popups on key website service cards for rapid customer conversion.", ar: "القناة 4 (نماذج الاستفسار السريع): نوافذ منبثقة سريعة لطلب استشارة أو خدمة محددة دون خطوات مطولة." },
        { en: "Channel 5 (Direct Staff Entry): Internal rapid intake for walk-in visitors, direct phone inquiries, or executive referrals.", ar: "القناة 5 (التسجيل المباشر بالمقر): نموذج مبيعات سريع لتسجيل الزوار المباشرين للمقر أو الاتصالات الهاتفية." }
      ]
    },
    {
      id: "ch-4",
      number: "04",
      titleEn: "Sales Pipeline & Lifecycle Management",
      titleAr: "مسار المبيعات ومراحل تأهيل العملاء",
      categoryEn: "Pipeline",
      categoryAr: "مسار المبيعات",
      icon: Activity,
      color: "from-amber-600 to-orange-600",
      contentEn:
        "Move prospects through a clear, transparent sales funnel from initial contact to successful closure. Sales representatives can transition stages with a single click, triggering automated notifications to management.",
      contentAr:
        "مسار بيعي واضح المعالم ينقل العميل بسلاسة من مرحلة الاستقبال الأولى وحتى إتمام الصفقة، مع إمكانية تحديث الحالة بضغطة زر وإشعار الإدارة فورياً.",
      bullets: [
        { en: "Stage 1 (NEW // جديد): Inbound inquiry newly captured and pending sales team outreach.", ar: "مرحلة جديد: طلب حديث مسجل في انتظار بدء التواصل من مسؤول المبيعات." },
        { en: "Stage 2 (CONTACTED // تم التواصل): Outreach initiated via phone call, WhatsApp chat, or formal email.", ar: "مرحلة تم التواصل: تم بدء الاتصال بالعميل هاتفياً أو عبر واتساب لمناقشة التفاصيل." },
        { en: "Stage 3 (IN_PROGRESS // قيد التنفيذ): Proposal preparation, legal document review, or contract drafting in progress.", ar: "مرحلة قيد التنفيذ: المعاملة جارية؛ تجهيز عروض الأسعار أو مراجعة العقود والمستندات." },
        { en: "Stage 4 (COMPLETED // مكتمل): Deal closed successfully, contracts signed, and onboarding completed.", ar: "مرحلة مكتمل: إغلاق ناجح للصفقة، توقيع العقود، واستكمال تقديم الخدمة بنجاح." },
        { en: "Stage 5 (ON_HOLD // معلق مؤقتاً): Prospect postponed deal awaiting external approvals, permits, or budgets.", ar: "مرحلة معلق: تأجيل بطلب من العميل لحين توفير الميزانية أو الأوراق المطلوبة." },
        { en: "Stage 6 (CANCELLED // ملغي): Prospect unqualified, duplicate inquiry, or client opted not to proceed.", ar: "مرحلة ملغي: العميل غير مهتم، أو تم إغلاق الطلب رسمياً لعدم الجدية." }
      ]
    },
    {
      id: "ch-5",
      number: "05",
      titleEn: "Smart Phone Duplicate Prevention",
      titleAr: "المحرك الذكي لمنع تكرار الأرقام والاتصال المزدوج",
      categoryEn: "Quality Control",
      categoryAr: "ضبط الجودة",
      icon: PhoneCall,
      color: "from-orange-600 to-red-600",
      contentEn:
        "Protects your team from embarrassing double-calling when prospective clients register multiple times. The system cross-references all primary and secondary phone numbers, detects matches instantly, and displays warning badges.",
      contentAr:
        "يحمي فريق المبيعات من حرج الاتصال المزدوج بنفس العميل عند تكرار تسجيله؛ حيث يقوم النظام بفحص ومطابقة أرقام الهواتف الأساسية والثانوية وعرض شارة تنبيه برتقالية فورية.",
      bullets: [
        { en: "Automatic Number Normalization: Strips country codes (+20), dashes, spaces, and formatting to identify true duplicate numbers.", ar: "توحيد صيغ الأرقام: حذف أكواد الدول والمسافات والرموز الزائدة لمطابقة الرقم الفعلي بدقة تامة." },
        { en: "Dual-Field Scanning: Checks both primary contact number and secondary WhatsApp phone across the entire client directory.", ar: "فحص مزدوج: فحص رقم الهاتف الأساسي ورقم الواتساب الإضافي في آن واحد عبر كامل السجل." },
        { en: "Visual Amber Warning Badge: Highlights duplicate inquiries on the leads board, showing the exact repetition count.", ar: "شارة تنبيه برتقالية: ظهور علامة تحذيرية توضح عدد مرات تكرار تسجيل نفس الرقم." },
        { en: "Linked History Drawer: Clicking the duplicate badge displays previous inquiry dates, past notes, and prior assigned reps.", ar: "سجل التواصل السابق: النقر على علامة التكرار يعرض تواريخ التواصل السابقة وملاحظات الزملاء." }
      ]
    },
    {
      id: "ch-6",
      number: "06",
      titleEn: "Dynamic Priority & Follow-Up Scheduling",
      titleAr: "ترتيب الأولويات وجدولة مواعيد المتابعة",
      categoryEn: "Productivity",
      categoryAr: "الإنتاجية والمتابعة",
      icon: CalendarCheck,
      color: "from-blue-700 to-cyan-700",
      contentEn:
        "Ensures high-value and urgent opportunities never slip through the cracks. Sales specialists can assign urgency tiers and schedule exact calendar follow-up dates with automated reminder views.",
      contentAr:
        "يضمن عدم إهمال أي عميل مهم أو مستعجل؛ حيث يمكن لمسؤول المبيعات تصنيف درجة الأهمية وتحديد مواعيد الاتصال القادمة مع جدول تنبيهات يومي واضح.",
      bullets: [
        { en: "4 Urgency Tiers: URGENT (طارئ - Red), HIGH (مرتفع - Amber), NORMAL (عادي - Blue), and LOW (منخفض - Gray).", ar: "أربعة مستويات للأهمية: طارئ (أحمر)، مرتفع (برتقالي)، عادي (أزرق)، ومنخفض (رمادي)." },
        { en: "Follow-Up Queues: Quick filter tabs isolate leads that are Overdue, Due Today, Due This Week, or Unscheduled.", ar: "قوائم المتابعة الذكية: عزل سريع للعملاء المستحقين للاتصال اليوم أو المتأخرين أو خلال الأسبوع." },
        { en: "Fast Full-Text Omnisearch: Find any client immediately by typing founder name, phone, email, or company name.", ar: "بحث فوري شامل: الوصول لأي عميل في ثوانٍ بالبحث بالاسم، رقم الهاتف، أو اسم الشركة." },
        { en: "Custom Multi-Filter Views: Filter pipeline simultaneously by status, urgency tier, assigned representative, and source.", ar: "تصفية متعددة المستويات: دمج فلاتر الحالة والأهمية والمسؤول والقناة في وقت واحد." }
      ]
    },
    {
      id: "ch-7",
      number: "07",
      titleEn: "Section-Specific Notes & Deal Privacy",
      titleAr: "الملاحظات الداخلية وحماية سرية المفاوضات",
      categoryEn: "Collaboration",
      categoryAr: "التعاون الداخلي",
      icon: MessageSquare,
      color: "from-purple-600 to-pink-600",
      contentEn:
        "Eliminates messy unorganized comment threads by anchoring notes directly to specific business sections. When managers reassign deals, the privacy shield toggle protects sensitive previous negotiations.",
      contentAr:
        "ينظم التعليقات الداخلية بربط كل ملاحظة بالقسم المعني بها داخل ملف العميل، مع توفير ميزة درع الخصوصية لحجب المفاوضات السابقة عند نقل العميل لموظف آخر.",
      bullets: [
        { en: "6 Contextual Sections: Customer Profile, Legal Entity, Services, Headcount & Workspace, Brand Vision, and General Notes.", ar: "6 أقسام متخصصة: الملف التعريفي، الكيان التجاري، الخدمات، المتطلبات التشغيلية، الهوية، والملاحظات العامة." },
        { en: "Author & Timestamp Attribution: Every note records the author's name, creation time, and specific department section.", ar: "توثيق الكاتب والوقت: تسجيل اسم كاتب الملاحظة وتوقيتها وقسمها لحفظ حقوق ومسار المتابعة." },
        { en: "Manager-Only Deletion: Staff members cannot tamper with or delete notes once entered, ensuring operational truth.", ar: "حذف خاضع للإدارة: لا يمكن للموظف حذف الملاحظات بعد تسجيلها ضماناً لنزاهة البيانات." },
        { en: "Reassignment Privacy Shield: Managers can choose whether a newly assigned rep can inspect past negotiation history.", ar: "حماية الخصوصية عند إعادة التوزيع: تحكم كامل في إتاحة أو حجب المفاوضات السابقة عن الموظف الجديد." }
      ]
    },
    {
      id: "ch-8",
      number: "08",
      titleEn: "Executive Analytics & Business Intelligence",
      titleAr: "لوحات المؤشرات والتحليلات البيانية للإدارة",
      categoryEn: "Executive BI",
      categoryAr: "تحليلات الإدارة",
      icon: BarChart3,
      color: "from-emerald-600 to-cyan-600",
      contentEn:
        "Located at `/admin/analytics`, this executive suite translates customer interactions into actionable business intelligence with live charts, conversion ratios, and team performance metrics.",
      contentAr:
        "شاشة تحليلات تنفيذية في `/admin/analytics` تحول حركة المبيعات اليومية إلى مؤشرات ورسوم بيانية تفاعلية تساعد الإدارة في اتخاذ القرارات ومراقبة إنتاجية الفريق.",
      bullets: [
        { en: "9 Core KPI Tiles: Tracks Total Inbound, Conversion Win Rate, Active Deals, Urgent Inquiries, and Stale Leads (>48h).", ar: "9 مؤشرات أداء رئيسية: إجمالي العملاء، نسبة الإغلاق، الصفقات النشطة، والعملاء المعلقين لأكثر من 48 ساعة." },
        { en: "90-Day Volume Trends: Dynamic area charts showing inquiry peaks, marketing campaign impacts, and weekend cycles.", ar: "مخطط حجم الطلبات (90 يوماً): تتبع دقيق لمعدلات التسجيل وتأثير الحملات الإعلانية ومواسم النشاط." },
        { en: "Pipeline Conversion Funnel: Visualizes lead drop-off rates across stages to identify sales operational bottlenecks.", ar: "مسار التحويل البيعي: استعراض نسب انتقال العملاء بين المراحل لاكتشاف نقاط التباطؤ ومعالجتها." },
        { en: "7x24 Intake Heatmap: Highlights highest inquiry density hours to optimize staff coverage and customer response times.", ar: "خريطة ساعات الذروة: معرفة الأوقات الأكثر استقبالاً للطلبات لتنظيم مناوبات الفريق وسرعة الرد." }
      ]
    },
    {
      id: "ch-9",
      number: "09",
      titleEn: "Transparency Audit & Operational Activity",
      titleAr: "سجل الرقابة والشفافية لحركات الفريق",
      categoryEn: "Accountability",
      categoryAr: "الرقابة والشفافية",
      icon: CheckCircle2,
      color: "from-slate-600 to-zinc-700",
      contentEn:
        "Maintains complete operational transparency. The system automatically records every status change, priority upgrade, lead reassignment, and note entry with exact timestamps and staff identity.",
      contentAr:
        "يوفر أعلى درجات الشفافية والمساءلة؛ حيث يسجل النظام تلقائياً كل حركة يقوم بها أي موظف (تعديل حالة، تغيير أولوية، نقل عميل، أو إضافة ملاحظة) مع هويته وتوقيته الدقيق.",
      bullets: [
        { en: "Tracked Actions: Logs lead status updates, priority escalations, staff reassignments, and internal note entries.", ar: "الحركات الموثقة: توثيق تعديل الحالات، درجات الأهمية، إعادة توزيع العملاء، وإضافة التوجيهات والملاحظات." },
        { en: "Full Historical Diff: Preserves previous vs new values so managers can see exactly what changed and when.", ar: "تسجيل الفروق التفصيلية: حفظ القيمة السابقة والجديدة لأي تعديل لمعرفة تاريخ وسياق كل قرار بدقة." },
        { en: "Role-Based Visibility: Sales specialists inspect logs related to their clients, while executives monitor company-wide activity.", ar: "رؤية متدرجة: يتابع كل موظف سجلات عملائه بينما تطلع الإدارة على كامل السجل الرقابي للشركة." }
      ]
    },
    {
      id: "ch-10",
      number: "10",
      titleEn: "Instant Notifications & Broadcast Stream",
      titleAr: "نظام التنبيهات الفورية والتذكيرات",
      categoryEn: "Communications",
      categoryAr: "التنبيهات الفورية",
      icon: Bell,
      color: "from-blue-600 to-sky-600",
      contentEn:
        "Keeps your team aligned in real time. Instant bilingual notification cards appear in the top bar with unread counters, deep links directly to customer records, and managerial broadcast copies.",
      contentAr:
        "يبقي فريق العمل على اطلاع فوري؛ حيث تظهر إشعارات ثنائية اللغة في الشريط العلوي مع عداد للجديد وروابط مباشرة تفتح ملف العميل بضغطة زر مع إشعار الإدارة بالحالات الهامة.",
      bullets: [
        { en: "Action Triggers: Notifies specialists when assigned a new lead, when priority changes, or when notes are added.", ar: "أحداث التنبيه: إشعار فوري عند تكليف الموظف بعميل جديد، أو رفع أهمية الطلب، أو إضافة ملاحظة هامة." },
        { en: "Direct Navigation: Clicking any notification immediately opens the relevant client file without manual searching.", ar: "توجيه مباشر: الضغط على الإشعار ينقلك مباشرة لملف العميل المعني دون الحاجة للبحث عنه." },
        { en: "Super Admin Auto-Copy: Management can be automatically notified of mission-critical customer escalations.", ar: "نسخ تلقائية للإدارة: إشعار المدراء التنفيذيين تلقائياً في الحالات الطارئة لمتابعة سير الأعمال." },
        { en: "Soft Dismissal: Staff can dismiss alerts from their view while retaining permanent records in the audit system.", ar: "إخفاء مرن: يمكن للموظف إخفاء الإشعار المقروء مع بقاء السجل محفوظاً في النظام للرجوع إليه." }
      ]
    },
    {
      id: "ch-11",
      number: "11",
      titleEn: "Staff Directory & Team Access Control (RBAC)",
      titleAr: "إدارة فريق العمل وتوزيع الصلاحيات (RBAC)",
      categoryEn: "Team Access",
      categoryAr: "إدارة الفريق",
      icon: Lock,
      color: "from-indigo-700 to-purple-800",
      contentEn:
        "Enforces strict role hierarchies to protect business data. Sales specialists are restricted to viewing and managing only their assigned prospects, while executives hold company-wide managerial oversight.",
      contentAr:
        "نظام صلاحيات صارم يضمن أمان بيانات الشركة؛ حيث يقتصر عمل مسؤول المبيعات على عملائه المسندين إليه فقط، بينما يمتلك المدير التنفيذي رؤية وإدارة شاملة لكافة العملاء والموظفين.",
      bullets: [
        { en: "Super Admin (الإدارة العليا): Full platform visibility, lead distribution, staff invitations, and executive analytics.", ar: "المدير التنفيذي: رؤية كافة العملاء، إعادة التوزيع، دعوة وتعديل حسابات الموظفين، والتحليلات." },
        { en: "Sales Specialist (مسؤول المبيعات): Scoped exclusively to assigned leads, stage updates, notes, and personal follow-up dates.", ar: "مسؤول المبيعات: يقتصر على عملائه المخصصين له فقط لتعديل الحالات، كتابة الملاحظات، وجدولة المتابعات." },
        { en: "Operations Lead (مسؤول العمليات): Focuses on automation health, intake channels, customer pipelines, and service quality.", ar: "مسؤول العمليات: متابعة مسارات استقبال العملاء، كفاءة الأتمتة، والربط مع قنوات الاتصال." },
        { en: "Granular Controls: 17 fine-grained permission flags ensuring staff access only what their role strictly requires.", ar: "تحكم تفصيلي: 17 صلاحية دقيقة تتيح للإدارة تخصيص مهام كل فرد في الفريق بدقة متناهية." }
      ]
    },
    {
      id: "ch-12",
      number: "12",
      titleEn: "WhatsApp & Messenger Chatbot Automations",
      titleAr: "الأتمتة التفاعلية لواتساب ومسنجر",
      categoryEn: "Automations",
      categoryAr: "الأتمتة الذكية",
      icon: Zap,
      color: "from-sky-500 to-indigo-600",
      contentEn:
        "Transform conversational chat inquiries into qualified pipeline leads automatically. Prospects messaging your official WhatsApp or Facebook Page are greeted instantly, qualified, and routed to sales.",
      contentAr:
        "تحويل محادثات ورسائل العملاء إلى فرص بيعية مسجلة تلقائياً؛ حيث يستقبل المساعد الذكي رسائل العملاء على واتساب وفيسبوك ويرد فورياً ويصنف رغباتهم ويوجههم للمبيعات.",
      bullets: [
        { en: "Instant 24/7 Response: Welcomes prospects within 2 seconds, ensuring zero customer wait times even outside business hours.", ar: "استجابة فورية 24/7: الرد التلقائي على العميل في أقل من ثانيتين لضمان استمرار العمل خارج أوقات الدوام." },
        { en: "Automated Qualification: Asks structured questions to identify client name, company, required service, and urgency.", ar: "تأهيل العميل آلياً: طرح أسئلة ذكية لتحديد اسم العميل، والخدمة المطلوبة، وموعد التنفيذ المرغوب." },
        { en: "Automatic Rep Assignment: Newly captured conversational leads are assigned across available sales reps in rotation.", ar: "توزيع تلقائي على المبيعات: إسناد العملاء الجدد القادمين من الشات على مسؤولي المبيعات بالتناوب العادل." },
        { en: "Existing Client Linker: If an active client messages again, links the inquiry to their current file without clutter.", ar: "ربط العملاء السابقين: إذا تواصل عميل قائم يتم ربط رسالته بملفه الحالي دون تكرار أو فوضى." }
      ]
    },
    {
      id: "ch-13",
      number: "13",
      titleEn: "One-Click Excel & Management Reporting",
      titleAr: "تصدير التقارير الإدارية بضغطة زر (Excel / CSV)",
      categoryEn: "Reporting",
      categoryAr: "التقارير الإدارية",
      icon: FileText,
      color: "from-emerald-600 to-teal-700",
      contentEn:
        "Generate clean, structured spreadsheets for offline management review, board presentations, or sales accounting. Export currently filtered views with all customer phones, requirements, and statuses.",
      contentAr:
        "استخراج تقارير إدارية منسقة بصيغ Excel أو CSV بضغطة زر واحدة لمراجعة أداء المبيعات أو تقديمها للإدارة؛ مع الحفاظ على أرقام التواصل والمتطلبات ومواعيد المتابعة.",
      bullets: [
        { en: "Preserves Active Filters: Exports exactly what is displayed on screen, matching current statuses or date ranges.", ar: "تصدير بحسب الفلاتر: استخراج ما هو معروض على الشاشة تماماً بحسب الحالة أو الفترة الزمنية المختارة." },
        { en: "Full Customer Profiles: Columns include customer name, phones, company, status, priority, rep name, and timestamps.", ar: "بيانات متكاملة: تشتمل الملفات على الاسم، الهواتف، الشركة، الحالة، الأولوية، ومسؤول المبيعات." },
        { en: "Instant Generation: Client-side export downloads within milliseconds without overloading your system.", ar: "تنزيل فوري: تحميل الملف في أجزاء من الثانية للاستخدام في اجتماعات المبيعات الأسبوعية." }
      ]
    },
    {
      id: "ch-14",
      number: "14",
      titleEn: "Enterprise Security & Daily Cloud Backups",
      titleAr: "الحماية السحابية والنسخ الاحتياطي اليومي للبيانات",
      categoryEn: "Data Safety",
      categoryAr: "أمان البيانات",
      icon: Shield,
      color: "from-teal-700 to-emerald-800",
      contentEn:
        "Your business data is protected by enterprise-grade cryptographic cloud backups. Automated snapshots are compiled every night, encrypted, and cataloged with tamper-evident digital verification keys.",
      contentAr:
        "بيانات عملائك ومبيعاتك محمية بنظام نسخ احتياطي سحابي مشفر؛ حيث تُؤخذ نسخ دورية تلقائية كل ليلة وتُحفظ بأعلى معايير التشفير لضمان سلامة العمليات واستمراريتها في أي ظرف.",
      bullets: [
        { en: "Automated Daily Snapshots: Nightly cloud backups run automatically while your team sleeps, securing all client records.", ar: "نسخ احتياطي يومي تلقائي: حفظ نسخة كاملة من بيانات النظام كل ليلة لحماية العمليات دون تدخل بشري." },
        { en: "On-Demand Backup: Super Admins can generate a manual snapshot before making major team reassignments.", ar: "نسخ يدوي فوري للإدارة: إمكانية أخذ نسخة إضافية بضغطة زر عند الحاجة أو قبل أي تعديلات تنظيمية." },
        { en: "Tamper-Evident Integrity: Cryptographic digital checksums guarantee backup files are authentic and unmodified.", ar: "بصمة رقمية مشفرة: التحقق من نزاهة وسلامة ملف النسخة الاحتياطية لضمان عدم تعرضه لأي تعديل." },
        { en: "Multi-Step Recovery Protocol: Strict security safeguards prevent accidental restores and protect live operations.", ar: "بروتوكول استرجاع آمن: خطوات تأكيدية لحماية البيانات الحالية وضمان استرجاع آمن عند الطوارئ." }
      ]
    },
    {
      id: "ch-15",
      number: "15",
      titleEn: "Company Channels & Official Settings",
      titleAr: "إدارة قنوات التواصل وبيانات المقر الرسمي",
      categoryEn: "Company Setup",
      categoryAr: "بيانات الشركة",
      icon: Building2,
      color: "from-slate-600 to-zinc-700",
      contentEn:
        "Manage your company's official customer touchpoints from a single control panel. Updates to phone numbers, WhatsApp lines, email, or Google Maps locations propagate across all public pages instantly.",
      contentAr:
        "لوحة تحكم مركزية لإدارة بيانات التواصل الرسمية للشركة؛ حيث ينعكس أي تعديل على أرقام الهواتف أو واتساب أو البريد أو رابط خرائط جوجل فورياً على الموقع ورسائل البوت.",
      bullets: [
        { en: "Centralized Phone & WhatsApp: Update customer service lines and official contact channels from one screen.", ar: "تحديث أرقام التواصل: تعديل أرقام خدمة العملاء وخطوط واتساب من شاشة واحدة تنعكس على كامل المنصة." },
        { en: "Interactive Map Embed: Easily update your headquarters Google Maps location to guide prospective clients.", ar: "رابط الخريطة التفاعلية: تحديث موقع المقر على خرائط جوجل لتسهيل زيارة العملاء لمقر شركتك." },
        { en: "Inbound Website Messages: Review general inquiries submitted through website contact forms in a dedicated inbox.", ar: "صندوق استفسارات الموقع: استعراض رسائل الزوار وتحويل الاستفسارات الجادة إلى عملاء بضغطة زر." }
      ]
    },
    {
      id: "ch-16",
      number: "16",
      titleEn: "Live Client Demo Access & Quickstart",
      titleAr: "حسابات المعاينة الفورية ودليل البدء السريع",
      categoryEn: "Demo Accounts",
      categoryAr: "حسابات المعاينة",
      icon: Sparkles,
      color: "from-rose-600 to-indigo-600",
      contentEn:
        "Explore the CRM right now with three pre-configured role profiles. Each account is ready with realistic leads, active sales pipelines, and departmental metrics for executive client presentations.",
      contentAr:
        "استكشف إمكانيات المنصة فوراً من خلال 3 حسابات تجريبية معدة مسبقاً تضم عملاء حقيقيين وبيانات متكاملة لعرضها وتقديم العروض التوضيحية (Live Demos) لعملائك ومستثمريك.",
      bullets: [
        { en: "Super Admin (admin@enterprise-demo.com): Full managerial authority, team assignments, and executive BI reports.", ar: "حساب المدير التنفيذي: إدارة كاملة للنظام، توزيع العملاء، والاطلاع على مؤشرات الأداء الكلية." },
        { en: "Sales Specialist (sales@enterprise-demo.com): Focused pipeline view, lead updates, internal notes, and follow-up queues.", ar: "حساب مسؤول المبيعات: متابعة الصفقات الخاصة، تغيير الحالات، إضافة الملاحظات، والمتابعات." },
        { en: "Operations Lead (operations@enterprise-demo.com): Cross-departmental intake oversight, automations, and quality control.", ar: "حساب مسؤول العمليات: مراقبة قنوات الاستقبال والأتمتة وجودة خدمة العملاء." },
        { en: "1-Click Instant Login: Dedicated buttons on the login portal allow clients to jump straight in with zero friction.", ar: "دخول فوري بضغطة واحدة: أزرار دخول سريع في بوابة الدخول تتيح للعميل استعراض النظام دون تعقيد." }
      ]
    }
  ];

  const filteredChapters = chapters.filter(c => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      c.titleEn.toLowerCase().includes(q) ||
      c.titleAr.includes(q) ||
      c.contentEn.toLowerCase().includes(q) ||
      c.contentAr.includes(q) ||
      c.bullets.some(b => b.en.toLowerCase().includes(q) || b.ar.includes(q))
    );
  });

  return (
    <div
      dir={isRtl ? "rtl" : "ltr"}
      className={`min-h-screen bg-page text-ink selection:bg-blue-600/30 selection:text-blue-200 transition-colors duration-200 ${
        isRtl ? "font-arabic" : "font-sans"
      }`}
    >
      {/* Top Fixed Header with Back Button & Tools */}
      <header className="sticky top-0 z-50 bg-page/95 backdrop-blur-md border-b border-line px-4 py-3">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          {/* Back Button */}
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs md:text-sm font-bold bg-chip hover:bg-chip-hover text-ink border border-line transition-all shadow-sm"
          >
            <ArrowLeft size={16} className={isRtl ? "rotate-180" : ""} />
            <span>
              {activeTab === "ar"
                ? "الرجوع لمنصة الـ CRM الرئيسية"
                : activeTab === "en"
                ? "Back to CRM Launchpad"
                : "Back to CRM Home // الرجوع للرئيسية"}
            </span>
          </Link>

          {/* Title in center */}
          <div className="hidden md:flex items-center gap-2 text-xs font-mono text-muted">
            <BookOpen size={14} className="text-[#0021FF]" />
            <span className="font-bold text-ink">ENTERPRISE CRM</span>
            <span className="text-muted/40">•</span>
            <span>
              {activeTab === "ar"
                ? "الدليل التنفيذي ومزايا المنصة"
                : activeTab === "en"
                ? "Executive Client & Operations Guide"
                : "Executive Client Guide // دليل مزايا المنصة"}
            </span>
          </div>

          {/* Action Tools: Language filter, Theme Switch & Direct PDF Download */}
          <div className="flex items-center gap-2">
            {/* Theme Toggle */}
            <ThemeToggle />

            {/* Language Switcher */}
            <div className="bg-chip border border-line p-0.5 rounded-lg flex items-center text-xs">
              <button
                type="button"
                onClick={() => setActiveTab("all")}
                className={`px-3 py-1.5 rounded-md text-xs transition-all cursor-pointer ${
                  activeTab === "all"
                    ? "bg-[#0021FF] text-white font-bold shadow"
                    : "text-muted hover:text-ink"
                }`}
              >
                All (ثنائي)
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("en")}
                className={`px-3 py-1.5 rounded-md text-xs transition-all cursor-pointer ${
                  activeTab === "en"
                    ? "bg-[#0021FF] text-white font-bold shadow"
                    : "text-muted hover:text-ink"
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("ar")}
                className={`px-3 py-1.5 rounded-md text-xs font-arabic transition-all cursor-pointer ${
                  activeTab === "ar"
                    ? "bg-[#0021FF] text-white font-bold shadow"
                    : "text-muted hover:text-ink"
                }`}
              >
                عربي
              </button>
            </div>

            {/* Direct Official PDF Download Button (No browser print mess) */}
            <a
              href="/CRM_ENTERPRISE_MANUAL.pdf"
              download="ENTERPRISE_CRM_MANUAL.pdf"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold bg-[#0021FF] hover:bg-[#0021FF]/90 text-white shadow-md transition-all"
              title="Download High-Res Vector PDF with exact colors and styling"
            >
              <Download size={14} />
              <span>
                {activeTab === "ar"
                  ? "تحميل ملف الـ PDF الرسمي"
                  : activeTab === "en"
                  ? "Download Official PDF"
                  : "Download Official PDF"}
              </span>
            </a>

            {/* Open in new tab preview */}
            <a
              href="/CRM_ENTERPRISE_MANUAL.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-chip hover:bg-chip-hover text-muted hover:text-ink border border-line transition-colors"
              title="Open PDF in a new tab"
            >
              <ExternalLink size={13} />
              <span>PDF Tab</span>
            </a>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-5xl mx-auto px-4 py-8 md:py-12 space-y-10">
        {/* Cover Sheet Box */}
        <section className="relative overflow-hidden rounded-3xl border border-line bg-surface p-6 md:p-12 shadow-xl space-y-8">
          <div className="absolute top-0 right-0 w-80 h-80 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />

          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono font-medium bg-blue-500/10 text-blue-700 dark:text-blue-400 border border-blue-500/20">
            <Sparkles size={14} />
            <span>
              {activeTab === "ar"
                ? "الدليل التنفيذي المعتمد للعملاء والشركات"
                : activeTab === "en"
                ? "EXECUTIVE CAPABILITIES & CLIENT MANUAL"
                : "EXECUTIVE CAPABILITIES & CLIENT MANUAL // دليل مزايا وتشغيل المنصة للشركات"}
            </span>
          </div>

          <div className="space-y-4">
            <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight text-ink">
              {activeTab === "ar" ? (
                <>
                  منصة إدارة العملاء{" "}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400">
                    والأتمتة الذكية
                  </span>
                </>
              ) : activeTab === "en" ? (
                <>
                  ENTERPRISE CRM{" "}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400">
                    Leads & Automations
                  </span>
                </>
              ) : (
                <>
                  ENTERPRISE CRM{" "}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400">
                    Leads & Automations
                  </span>
                </>
              )}
            </h1>

            {activeTab === "all" && (
              <div className="text-xl md:text-2xl font-bold font-arabic text-blue-700 dark:text-blue-300">
                الدليل التنفيذي الشامل لمزايا إدارة العملاء ومسارات المبيعات والأتمتة
              </div>
            )}

            <p className="text-sm md:text-base text-muted max-w-3xl leading-relaxed">
              {activeTab === "ar"
                ? "دليل تنفيذي موجه للعملاء والشركاء والمستثمرين؛ يستعرض كيفية استقبال الطلبات من كافة القنوات الذكية، وأتمتة مسارات المبيعات، ومنع تكرار الاتصال، ومتابعة الأداء اللحظي لفرق العمل."
                : activeTab === "en"
                ? "A business-focused walkthrough designed for prospective clients, partners, and executive stakeholders. Discover how your team can capture leads across omnichannel funnels, automate outreach, prevent duplicate calls, and monitor live revenue telemetry."
                : "A business-focused walkthrough designed for prospective clients, partners, and executive stakeholders. Discover how your team can capture leads across omnichannel funnels, automate outreach, prevent duplicate calls, and monitor live revenue telemetry."}
            </p>
          </div>

          {/* Quick Pitch Credentials Card */}
          <div className="p-6 rounded-2xl bg-chip/40 border border-line space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                <CheckCircle2 size={15} />
                <span>
                  {activeTab === "ar"
                    ? "حسابات المعاينة المباشرة لعرض النظام على العملاء"
                    : activeTab === "en"
                    ? "Pre-Configured Demo Accounts for Client Exploration"
                    : "Pre-Configured Demo Accounts (حسابات المعاينة المباشرة)"}
                </span>
              </div>
              <div className="text-xs text-muted">
                {activeTab === "ar" ? "كلمة المرور الموحدة:" : "Demo Password:"}{" "}
                <span className="font-mono font-bold text-ink">Demo@2026!</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {[
                {
                  roleEn: "Super Admin",
                  roleAr: "المدير التنفيذي",
                  email: "admin@enterprise-demo.com",
                  descEn: "Full managerial oversight and reporting",
                  descAr: "رؤية كاملة وإدارة شاملة ومؤشرات أداء"
                },
                {
                  roleEn: "Sales Specialist",
                  roleAr: "مسؤول المبيعات",
                  email: "sales@enterprise-demo.com",
                  descEn: "Lead pipeline, notes & follow-up queues",
                  descAr: "إدارة الصفقات، كتابة الملاحظات، وجدولة المتابعات"
                },
                {
                  roleEn: "Operations Lead",
                  roleAr: "مسؤول العمليات",
                  email: "operations@enterprise-demo.com",
                  descEn: "Intake funnels, automations & quality",
                  descAr: "مراقبة قنوات الاستقبال والأتمتة وجودة الخدمة"
                }
              ].map((acc, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-xl bg-surface border border-line hover:border-blue-500/30 transition-all space-y-2 group shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-blue-700 dark:text-blue-400">
                      {activeTab === "ar" ? acc.roleAr : acc.roleEn}
                    </span>
                    <button
                      type="button"
                      onClick={() => copyToClipboard(acc.email, acc.email)}
                      className="text-muted hover:text-ink transition-colors cursor-pointer"
                      title="Copy email"
                    >
                      {copiedAccount === acc.email ? (
                        <Check size={13} className="text-emerald-500" />
                      ) : (
                        <Copy size={13} />
                      )}
                    </button>
                  </div>
                  <div className="text-[11px] font-mono text-ink font-semibold truncate">{acc.email}</div>
                  <div className="text-[10px] text-muted">
                    {activeTab === "ar" ? acc.descAr : acc.descEn}
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <Link
                href="/admin/login"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-[#0021FF] hover:bg-[#0021FF]/90 text-white shadow-md transition-all"
              >
                <span>
                  {activeTab === "ar"
                    ? "الدخول لبوابة المعاينة (تسجيل الدخول الفوري)"
                    : activeTab === "en"
                    ? "Launch Interactive Demo Login"
                    : "Launch Interactive Demo Login (الدخول للمنصة)"}
                </span>
                <ChevronRight size={14} className={isRtl ? "rotate-180" : ""} />
              </Link>

              <a
                href="/CRM_ENTERPRISE_MANUAL.pdf"
                download="ENTERPRISE_CRM_MANUAL.pdf"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-medium bg-chip hover:bg-chip-hover text-ink border border-line transition-all"
              >
                <Download size={14} />
                <span>
                  {activeTab === "ar"
                    ? "تنزيل الملف الرسمي للطباعة (PDF)"
                    : "Download Styled Executive PDF"}
                </span>
              </a>
            </div>
          </div>

          {/* Search within manual */}
          <div className="relative pt-2">
            <Search
              size={16}
              className={`absolute top-5 text-muted ${isRtl ? "right-3.5" : "left-3.5"}`}
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                activeTab === "ar"
                  ? "ابحث في المزايا (مثل واتساب، كشف التكرار، المتابعات، الصلاحيات، التقارير)..."
                  : activeTab === "en"
                  ? "Search features (e.g. WhatsApp, duplicate phone, follow-up, analytics, RBAC)..."
                  : "Search features (e.g. WhatsApp, duplicate phone, follow-up, analytics, واتساب, كشف التكرار)..."
              }
              className={`w-full py-3 rounded-xl bg-input border border-line text-sm text-ink placeholder:text-muted/50 focus:outline-none focus:border-blue-500 transition-colors ${
                isRtl ? "pr-10 pl-4" : "pl-10 pr-4"
              }`}
            />
          </div>
        </section>

        {/* Chapters Stack */}
        <div className="space-y-8">
          {filteredChapters.map((ch) => {
            const Icon = ch.icon;
            return (
              <article
                key={ch.id}
                id={ch.id}
                className="p-6 md:p-8 rounded-3xl bg-surface border border-line hover:border-blue-500/30 transition-all shadow-md space-y-6"
              >
                {/* Chapter Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-line pb-4">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-10 h-10 rounded-xl bg-gradient-to-br ${ch.color} flex items-center justify-center text-white shadow-md`}
                    >
                      <Icon size={20} />
                    </div>
                    <div>
                      <div className="text-[10px] font-mono uppercase tracking-wider text-blue-700 dark:text-blue-400 font-bold">
                        {activeTab === "ar"
                          ? `الفصل ${ch.number} • ${ch.categoryAr}`
                          : activeTab === "en"
                          ? `Chapter ${ch.number} • ${ch.categoryEn}`
                          : `Chapter ${ch.number} • ${ch.categoryEn} // ${ch.categoryAr}`}
                      </div>
                      <h2 className="text-lg md:text-xl font-bold text-ink">
                        {activeTab === "ar"
                          ? ch.titleAr
                          : activeTab === "en"
                          ? ch.titleEn
                          : ch.titleEn}
                      </h2>
                    </div>
                  </div>

                  {activeTab === "all" && (
                    <div className="text-base md:text-lg font-bold font-arabic text-blue-700 dark:text-blue-300 md:text-right font-semibold">
                      {ch.titleAr}
                    </div>
                  )}
                </div>

                {/* Narrative Paragraphs */}
                <div
                  className={`grid gap-6 text-xs md:text-sm leading-relaxed ${
                    activeTab === "all" ? "grid-cols-1 md:grid-cols-2" : "grid-cols-1"
                  }`}
                >
                  {(activeTab === "all" || activeTab === "en") && (
                    <div className="space-y-2 text-muted">
                      {activeTab === "all" && (
                        <div className="font-mono text-[10px] uppercase tracking-wider text-blue-700 dark:text-blue-400 font-bold">
                          Business Overview (English)
                        </div>
                      )}
                      <p>{ch.contentEn}</p>
                    </div>
                  )}

                  {(activeTab === "all" || activeTab === "ar") && (
                    <div className="space-y-2 text-muted font-arabic">
                      {activeTab === "all" && (
                        <div className="font-mono text-[10px] uppercase tracking-wider text-blue-700 dark:text-blue-400 font-bold text-right">
                          القيمة التشغيلية (بالعربية)
                        </div>
                      )}
                      <p className="leading-relaxed">{ch.contentAr}</p>
                    </div>
                  )}
                </div>

                {/* Bullets & Functional Points */}
                <div className="p-4 rounded-2xl bg-chip/40 border border-line space-y-3">
                  <div className="text-[11px] font-mono font-bold text-ink uppercase tracking-wider flex items-center gap-2">
                    <CheckCircle2 size={14} className="text-emerald-500 dark:text-emerald-400" />
                    <span>
                      {activeTab === "ar"
                        ? "أبرز المزايا والوظائف التشغيلية المعتمدة:"
                        : activeTab === "en"
                        ? "Operational Deliverables & Capabilities:"
                        : "Operational Deliverables & Capabilities // أبرز المزايا والوظائف:"}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-2.5">
                    {ch.bullets.map((b, idx) => (
                      <div
                        key={idx}
                        className={`p-3 rounded-xl bg-surface/90 border border-line flex gap-2 text-xs shadow-sm ${
                          activeTab === "all"
                            ? "flex-col md:flex-row md:items-center justify-between"
                            : "flex-row items-center"
                        }`}
                      >
                        {(activeTab === "all" || activeTab === "en") && (
                          <div className="text-ink flex-1">
                            <span className="text-blue-600 dark:text-blue-400 font-bold mr-1.5">•</span>
                            {b.en}
                          </div>
                        )}
                        {(activeTab === "all" || activeTab === "ar") && (
                          <div
                            className={`text-blue-800 dark:text-blue-300 font-arabic flex-1 ${
                              activeTab === "all" ? "text-right" : ""
                            }`}
                          >
                            <span className="text-blue-600 dark:text-blue-400 font-bold ml-1.5">•</span>
                            {b.ar}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Footer Document Sign-off */}
        <footer className="p-6 rounded-3xl bg-surface border border-line text-center space-y-3 shadow-sm">
          <div className="text-xs font-mono text-muted">
            ENTERPRISE CRM • CLIENT & OPERATIONS MANUAL • VERSION 2.0.0
          </div>
          <div className="text-xs font-arabic text-muted">
            دليل المزايا والتشغيل الرسمي المعتمد لتقديم العروض التوضيحية لشركاء الأعمال والعملاء.
          </div>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline transition-colors"
            >
              <ArrowLeft size={14} className={isRtl ? "rotate-180" : ""} />
              <span>
                {activeTab === "ar"
                  ? "العودة للرئيسية"
                  : activeTab === "en"
                  ? "Return to Main Launchpad"
                  : "Return to Main Launchpad (العودة للرئيسية)"}
              </span>
            </Link>

            <a
              href="/CRM_ENTERPRISE_MANUAL.pdf"
              download="ENTERPRISE_CRM_MANUAL.pdf"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline transition-colors"
            >
              <Download size={13} />
              <span>
                {activeTab === "ar"
                  ? "تحميل ملف الـ PDF الرسمي"
                  : "Download Official PDF"}
              </span>
            </a>
          </div>
        </footer>
      </main>
    </div>
  );
}
