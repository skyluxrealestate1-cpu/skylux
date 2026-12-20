export interface OptionItem {
  id: string;
  labelEn: string;
  labelAr: string;
}

export const FORM_INDUSTRIES: OptionItem[] = [
  { id: "technology", labelEn: "Technology & Software", labelAr: "تكنولوجيا ومعلومات وبرمجيات" },
  { id: "ecommerce", labelEn: "E-Commerce & Online Stores", labelAr: "تجارة إلكترونية ومتاجر رقمية" },
  { id: "fashion", labelEn: "Fashion & Apparel", labelAr: "أزياء وموضة وملابس" },
  { id: "fnb", labelEn: "Food & Beverage / Restaurants", labelAr: "أغذية ومشروبات ومطاعم" },
  { id: "marketing", labelEn: "Marketing & Advertising", labelAr: "تسويق ودعاية وإعلان" },
  { id: "consulting", labelEn: "Management Consulting", labelAr: "استشارات إدارية ومهنية" },
  { id: "realestate", labelEn: "Real Estate & Brokerage", labelAr: "عقارات وتطوير عقاري ووساطة" },
  { id: "construction", labelEn: "Construction & Contracting", labelAr: "مقاولات وبناء وديكور" },
  { id: "manufacturing", labelEn: "Manufacturing & Import/Export", labelAr: "صناعة وإنتاج واستيراد وتصدير" },
  { id: "education", labelEn: "Education & Training Academies", labelAr: "تعليم وتدريب وأكاديميات" },
  { id: "healthcare", labelEn: "Healthcare & Pharmaceuticals", labelAr: "رعاية صحية وطبية وصيدليات" },
  { id: "freelancing", labelEn: "Freelancing & Remote Work", labelAr: "عمل حر وخدمات مستقلة" },
  { id: "content_creation", labelEn: "Media & Content Creation", labelAr: "صناعة محتوى وإعلام وإنتاج فني" },
  { id: "other", labelEn: "Other Industry", labelAr: "قطاع ونشاط تجاري آخر" }
];

export const FORM_BUSINESS_TYPES: OptionItem[] = [
  { id: "startup", labelEn: "Startup (Technology / Fast Growth)", labelAr: "شركة ناشئة (Startup)" },
  { id: "sme", labelEn: "Small or Medium Enterprise (SME)", labelAr: "شركة صغيرة أو متوسطة (SME)" },
  { id: "established", labelEn: "Established Large Corporation", labelAr: "شركة قائمة ومؤسسة كبرى" },
  { id: "individual", labelEn: "Individual / Sole Proprietorship", labelAr: "منشأة فردية / رائد أعمال" },
  { id: "llc", labelEn: "Limited Liability Company (LLC / ذ.م.م)", labelAr: "شركة ذات مسؤولية محدودة (ذ.م.م)" },
  { id: "one_person", labelEn: "One Person Company (شركة الشخص الواحد)", labelAr: "شركة الشخص الواحد" },
  { id: "other", labelEn: "Other Legal Structure", labelAr: "كيان قانوني آخر" }
];

export const FORM_SERVICES: OptionItem[] = [
  { id: "tax-registration", labelEn: "Tax Facilities (Law No. 6)", labelAr: "تيسيرات ضريبة قانون 6" },
  { id: "tax-card", labelEn: "Tax Card (البطاقة الضريبية)", labelAr: "استخراج البطاقة الضريبية" },
  { id: "tax-file", labelEn: "Tax File Opening", labelAr: "فتح الملف الضريبي" },
  { id: "commercial-registration", labelEn: "Commercial Registry (السجل التجاري)", labelAr: "استخراج السجل التجاري" },
  { id: "company-establishment", labelEn: "Company Establishment & GAFI Setup", labelAr: "تأسيس الشركات بهيئة الاستثمار" },
  { id: "vat-registration", labelEn: "VAT Registration (القيمة المضافة)", labelAr: "تسجيل ضريبة القيمة المضافة" },
  { id: "e-invoice-registration", labelEn: "E-Invoice & E-Receipt System", labelAr: "التسجيل في الفاتورة والإيصال الإلكتروني" },
  { id: "tax-consulting", labelEn: "Tax Advisory & Inspection Defense", labelAr: "استشارات ضريبية ومتابعة الفحص" },
  { id: "tax-filing", labelEn: "Annual & Monthly Tax Declarations", labelAr: "تقديم الإقرارات الضريبية الدورية" },
  { id: "accounting", labelEn: "Bookkeeping & Financial Accounting", labelAr: "إمساك الدفاتر والمحاسبة المالية" },
  { id: "business-address", labelEn: "Commercial Address & Headquarters", labelAr: "عنوان تجاري رسمي ومقر مرخص" },
  { id: "virtual-office", labelEn: "Virtual Office Package", labelAr: "باقة المكتب الافتراضي المتكاملة" },
  { id: "physical-workspace", labelEn: "Private Office / Team Desks", labelAr: "مكاتب خاصة ومساحات عمل مجهزة" },
  { id: "legal-contracts", labelEn: "Compliant Lease & Commercial Contracts", labelAr: "عقود إيجار وتأسيس موثقة قانونياً" },
  { id: "business-consultation", labelEn: "Strategic Business Consultation", labelAr: "دراسات واستشارات أعمال استراتيجية" },
  { id: "logo-design", labelEn: "Corporate Logo Design", labelAr: "تصميم الشعار الاحترافي (Logo)" },
  { id: "brand-identity", labelEn: "Full Visual Brand Identity", labelAr: "الهوية البصرية المتكاملة (Branding)" },
  { id: "digital-identity", labelEn: "Digital Identity & Social Profiles", labelAr: "الهوية الرقمية وشبكات التواصل" },
  { id: "website-creation", labelEn: "Corporate Website & Web Design", labelAr: "تصميم وتطوير الموقع الإلكتروني" },
  { id: "social-media", labelEn: "Social Media Management", labelAr: "إدارة وتنمية منصات التواصل" },
  { id: "marketing-advertising", labelEn: "Targeted Ads & Lead Campaigns", labelAr: "الحملات الإعلانية الممولة والتسويق" },
  { id: "content-creation", labelEn: "Copywriting & Content Creation", labelAr: "صناعة المحتوى وكتابة الإعلانات" },
  { id: "other", labelEn: "Other Custom Request", labelAr: "خدمات ومتطلبات إضافية" }
];

export const FORM_SPACE_OPTIONS: OptionItem[] = [
  { id: "virtual", labelEn: "Virtual Office (Official Address Only)", labelAr: "مكتب افتراضي (عنوان رسمي واستقبال بريد)" },
  { id: "1-2", labelEn: "1–2 People (Private Desk / Dedicated)", labelAr: "١-٢ أفراد (مكاتب فردية مخصصة)" },
  { id: "3-5", labelEn: "3–5 People (Team Suite)", labelAr: "٣-٥ أفراد (مكتب فريق عمل)" },
  { id: "6-10", labelEn: "6–10 People (Executive Office)", labelAr: "٦-١٠ أفراد (مكتب تنفيذي متكامل)" },
  { id: "10-20", labelEn: "10–20 People (Large Workspace)", labelAr: "١٠-٢٠ فرداً (مساحة مكتبية موسعة)" },
  { id: "20plus", labelEn: "20+ People (Custom Floor/Branch)", labelAr: "أكثر من ٢٠ فرداً (مقر أو طابق مخصص)" },
  { id: "unsure", labelEn: "I'm Not Sure / Need Space Advice", labelAr: "لست متأكداً / أحتاج استشارة وتحديد احتياج" }
];

export const FORM_BRAND_STYLES: OptionItem[] = [
  { id: "minimal", labelEn: "Minimal & Clean", labelAr: "بسيط وعصري (Minimal)" },
  { id: "luxury", labelEn: "Luxury & Exclusive", labelAr: "فاخر وراقي (Luxury)" },
  { id: "corporate", labelEn: "Corporate & Institutional", labelAr: "رسمي ومؤسسي (Corporate)" },
  { id: "modern", labelEn: "Modern & Dynamic", labelAr: "حديث وديناميكي (Modern)" },
  { id: "bold", labelEn: "Bold & High-Impact", labelAr: "جريء وقوي التأثير (Bold)" },
  { id: "tech", labelEn: "Tech & Futuristic", labelAr: "تقني ومستقبلي (Technology)" },
  { id: "creative", labelEn: "Creative & Artistic", labelAr: "إبداعي وفني (Creative)" },
  { id: "traditional", labelEn: "Traditional & Heritage", labelAr: "كلاسيكي ورصين (Traditional)" },
  { id: "industrial", labelEn: "Industrial & Structured", labelAr: "صناعي وهندسي (Industrial)" },
  { id: "premium", labelEn: "Premium & Elegant", labelAr: "أنيق ومتميز (Premium)" },
  { id: "friendly", labelEn: "Friendly & Approachable", labelAr: "ودي وجذاب (Friendly)" }
];

export const FORM_BRAND_ELEMENTS: OptionItem[] = [
  { id: "logo", labelEn: "Logo & Style Guide", labelAr: "الشعار ودليل الهوية" },
  { id: "brand_identity", labelEn: "Full Visual System", labelAr: "النظام البصري الكامل" },
  { id: "stationery", labelEn: "Business Cards & Stationery", labelAr: "الكروت والمطبوعات الرسمية" },
  { id: "social_media", labelEn: "Social Media Templates", labelAr: "قوالب السوشيال ميديا" },
  { id: "website", labelEn: "Company Website", labelAr: "الموقع الإلكتروني" },
  { id: "marketing", labelEn: "Marketing Collateral", labelAr: "المواد التسويقية والإعلانية" },
  { id: "copywriting", labelEn: "Company Profile & Copy", labelAr: "الملف التعريفي للشركة (Profile)" },
  { id: "content", labelEn: "Media & Video Production", labelAr: "الإنتاج المرئي والمحتوى" },
  { id: "unsure", labelEn: "I'm Not Sure / Recommend", labelAr: "لست متأكداً / اقترحوا لي الأنسب" }
];
