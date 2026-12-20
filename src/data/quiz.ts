export interface QuizQuestion {
  id: string;
  textEn: string;
  textAr: string;
  options: {
    value: string;
    labelEn: string;
    labelAr: string;
  }[];
}

export interface QuizRecommendation {
  serviceId: string;
  titleEn: string;
  titleAr: string;
  categoryEn: string;
  categoryAr: string;
}

export const quizQuestions: QuizQuestion[] = [
  {
    id: "new_business",
    textEn: "Are you starting a brand new business in Egypt?",
    textAr: "هل تبدأ عملاً تجارياً جديداً بالكامل في مصر؟",
    options: [
      { value: "yes", labelEn: "Yes, this is a new venture", labelAr: "نعم، هذا مشروع جديد بالكامل" },
      { value: "no", labelEn: "No, I have an existing operational company", labelAr: "لا، لدي شركة قائمة بالفعل وتعمل" }
    ]
  },
  {
    id: "has_tax",
    textEn: "Do you already have an active Tax Registration & Card?",
    textAr: "هل لديك بالفعل سجل ضريبي وبطاقة ضريبية مفعلة لشركتك؟",
    options: [
      { value: "yes", labelEn: "Yes, fully registered", labelAr: "نعم، مسجلة ومفعلة بالكامل" },
      { value: "no", labelEn: "No, I need registration", labelAr: "لا، أحتاج إلى استخراج الأوراق" },
      { value: "unsure", labelEn: "I'm not sure / Need advice", labelAr: "لست متأكداً / أحتاج إلى استشارة" }
    ]
  },
  {
    id: "needs_address",
    textEn: "Do you need a premium commercial address for company registration?",
    textAr: "هل تحتاج إلى عنوان تجاري وإداري معتمد لتسجيل وترخيص شركتك؟",
    options: [
      { value: "yes", labelEn: "Yes, I need a corporate address", labelAr: "نعم، أحتاج إلى عنوان رسمي للشركة" },
      { value: "no", labelEn: "No, I already have a commercial lease", labelAr: "لا، لدي عقد إيجار تجاري خاص بي" }
    ]
  },
  {
    id: "needs_workspace",
    textEn: "Do you or your team need physical workspace or meeting room access in Cairo?",
    textAr: "هل تحتاج أنت أو فريقك إلى مساحة عمل مادية أو استخدام غرف اجتماعات في القاهرة؟",
    options: [
      { value: "yes", labelEn: "Yes, I need desks/offices/meeting spaces", labelAr: "نعم، أحتاج مكاتب أو مكاتب عمل أو اجتماعات" },
      { value: "no", labelEn: "No, we work completely remotely", labelAr: "لا، نعمل عن بعد بالكامل" }
    ]
  },
  {
    id: "needs_identity",
    textEn: "Do you need brand design, logo creation, or a professional company website?",
    textAr: "هل تحتاج إلى تصميم شعار، هوية تجارية متكاملة، أو موقع إلكتروني احترافي؟",
    options: [
      { value: "yes", labelEn: "Yes, build our brand footprint", labelAr: "نعم، أحتاج لبناء الهوية والحضور الرقمي" },
      { value: "no", labelEn: "No, we have our visual assets ready", labelAr: "لا، أصولنا البصرية ومواقعنا جاهزة" }
    ]
  }
];

export function getRecommendations(answers: Record<string, string>): QuizRecommendation[] {
  const list: QuizRecommendation[] = [];

  // Rules
  if (answers["new_business"] === "yes") {
    list.push({
      serviceId: "company-establishment",
      titleEn: "Company Establishment & Incorporation",
      titleAr: "تأسيس الشركات وتحديد الكيان",
      categoryEn: "Business Setup",
      categoryAr: "تأسيس الشركات"
    });
  }

  if (answers["has_tax"] === "no" || answers["has_tax"] === "unsure" || answers["new_business"] === "yes") {
    list.push({
      serviceId: "tax-registration",
      titleEn: "Tax Facilities (Law No. 6 of 2025)",
      titleAr: "تيسيرات ضريبة قانون 6",
      categoryEn: "Tax & Compliance",
      categoryAr: "الضرائب والامتثال"
    });
    list.push({
      serviceId: "tax-card",
      titleEn: "Official Tax Card (البطاقة الضريبية)",
      titleAr: "استخراج البطاقة الضريبية",
      categoryEn: "Tax & Compliance",
      categoryAr: "الضرائب والامتثال"
    });
  }

  if (answers["needs_address"] === "yes") {
    list.push({
      serviceId: "business-address",
      titleEn: "Premium Commercial Business Address",
      titleAr: "العنوان التجاري المعتمد",
      categoryEn: "Workspace & Address",
      categoryAr: "مساحات العمل والعنوان"
    });
    list.push({
      serviceId: "virtual-office",
      titleEn: "Virtual Office Package",
      titleAr: "خدمات المكتب الافتراضي",
      categoryEn: "Workspace & Address",
      categoryAr: "مساحات العمل والعنوان"
    });
  }

  if (answers["needs_workspace"] === "yes") {
    list.push({
      serviceId: "physical-workspace",
      titleEn: "Physical Office / Fully Furnished Space",
      titleAr: "مكاتب عمل ومساحات مجهزة",
      categoryEn: "Workspace & Address",
      categoryAr: "مساحات العمل والعنوان"
    });
  }

  if (answers["needs_identity"] === "yes") {
    list.push({
      serviceId: "logo-design",
      titleEn: "Iconic Logo Design",
      titleAr: "تصميم شعار مبتكر",
      categoryEn: "Identity & Marketing",
      categoryAr: "الهوية والتسويق"
    });
    list.push({
      serviceId: "brand-identity",
      titleEn: "Complete Brand Identity Guide & Stationery",
      titleAr: "تصميم الهوية البصرية والمطبوعات",
      categoryEn: "Identity & Marketing",
      categoryAr: "الهوية والتسويق"
    });
    list.push({
      serviceId: "website-creation",
      titleEn: "Bilingual Responsive Website Creation",
      titleAr: "تصميم وتطوير موقع إلكتروني احترافي",
      categoryEn: "Identity & Marketing",
      categoryAr: "الهوية والتسويق"
    });
  }

  // Fallback default
  if (list.length === 0) {
    list.push({
      serviceId: "business-consultation",
      titleEn: "Executive Business Consultation",
      titleAr: "جلسة استشارات تأسيسية مخصصة",
      categoryEn: "Business Setup",
      categoryAr: "تأسيس الشركات"
    });
  }

  return list;
}
