export interface ServiceDetail {
  id: string;
  category: string;
  titleEn: string;
  titleAr: string;
  taglineEn: string;
  taglineAr: string;
  descriptionEn: string;
  descriptionAr: string;
  whoItsForEn: string;
  whoItsForAr: string;
  whatWeHandleEn: string[];
  whatWeHandleAr: string[];
  requiredInfoEn: string[];
  requiredInfoAr: string[];
  processEn: string[];
  processAr: string[];
  faqEn: { q: string; a: string }[];
  faqAr: { q: string; a: string }[];
}

export interface ServiceCategory {
  id: string;
  titleEn: string;
  titleAr: string;
  descriptionEn: string;
  descriptionAr: string;
  services: string[]; // List of service IDs
}

export const serviceCategories: ServiceCategory[] = [
  {
    id: "business-setup",
    titleEn: "Business Setup & Advisory",
    titleAr: "تأسيس الشركات والاستشارات",
    descriptionEn: "Incorporate your company, obtain a commercial registry, and gain strategic business counsel.",
    descriptionAr: "تأسيس الشركات بجميع أنواعها القانونية، استخراج السجل التجاري، والاستشارات الاستراتيجية.",
    services: [
      "company-establishment",
      "commercial-registration",
      "business-consultation"
    ]
  },
  {
    id: "tax-compliance",
    titleEn: "Tax & Compliance",
    titleAr: "الضرائب والامتثال",
    descriptionEn: "Establish a solid, legally compliant tax foundation under current Egyptian tax authority codes.",
    descriptionAr: "تأسيس قاعدة ضريبية متينة ومتوافقة مع أحدث قوانين مصلحة الضرائب المصرية.",
    services: [
      "tax-registration",
      "tax-card",
      "tax-file",
      "vat-registration",
      "e-invoice-registration",
      "tax-consulting",
      "tax-filing"
    ]
  },
  {
    id: "accounting",
    titleEn: "Accounting & Finance",
    titleAr: "المحاسبة والمالية",
    descriptionEn: "Keep your books in order, manage payroll, and maintain flawless financial records.",
    descriptionAr: "إمساك الدفاتر المحاسبية، إدارة الرواتب، وإعداد القوائم المالية المعتمدة للشركات.",
    services: [
      "accounting-services"
    ]
  },
  {
    id: "address-space",
    titleEn: "Business Address & Workspace",
    titleAr: "العنوان التجاري ومساحات العمل",
    descriptionEn: "Acquire a compliant corporate address, virtual offices, or ready physical workspaces.",
    descriptionAr: "الحصول على عنوان تجاري معتمد قانونياً وتراخيص المقر، مكاتب افتراضية ومساحات عمل مجهزة.",
    services: [
      "business-address",
      "virtual-office",
      "physical-workspace",
      "legal-contracts"
    ]
  },
  {
    id: "identity-marketing",
    titleEn: "Business Identity & Marketing",
    titleAr: "الهوية التجارية والتسويق",
    descriptionEn: "Launch with a premium visual style. Logos, websites, social media, and client acquisition channels.",
    descriptionAr: "انطلق بهوية بصرية استثنائية تشمل الشعارات، المواقع الإلكترونية، التسويق وإدارة قنوات التواصل.",
    services: [
      "logo-design",
      "brand-identity",
      "digital-identity",
      "website-creation",
      "social-media",
      "marketing-advertising",
      "content-creation"
    ]
  }
];

export const servicesData: Record<string, ServiceDetail> = {
  "tax-registration": {
    id: "tax-registration",
    category: "tax-compliance",
    titleEn: "Tax Facilities (Law No. 6 of 2025)",
    titleAr: "تيسيرات ضريبة قانون 6",
    taglineEn: "Simplified flat-rate tax scheme (0.4%–1.5%) & 5-year audit immunity for businesses under 20M EGP.",
    taglineAr: "حزمة تيسيرات ضريبية شاملة، نظام ضريبي مبسط قطعي (٠.٤٪ - ١.٥٪)، وعدم خضوع للفحص لمدة ٥ سنوات.",
    descriptionEn: "Law No. 6 of 2025 constitutes Egypt's flagship tax relief package designed to foster startups and SMEs with annual revenues up to 20 million EGP. Under this scheme, businesses benefit from a simplified flat tax rate (0.4% to 1.5% of turnover), complete exemptions from capital gains tax, dividend tax, stamp duty, and state development fees, accompanied by a 5-year guarantee against field tax audits.",
    descriptionAr: "يمثل القانون رقم 6 لسنة 2025 النقلة الأكبر في حزمة التيسيرات الضريبية في مصر؛ حيث يتيح للمشروعات والشركات الناشئة (بحجم أعمال سنوي حتى 20 مليون جنيه) نظاماً ضريبياً مبسطاً بحساب ضريبة قطعية تتراوح بين 0.4% و1.5% فقط من إجمالي الإيرادات دون حسابات معقدة للأرباح والمصروفات، مع إعفاءات كاملة من ضرائب توزيعات الأرباح، والأرباح الرأسمالية، ورسم التنمية، وضريبة الدمغة، بالإضافة إلى عدم الخضوع للفحص الميداني لمدة 5 سنوات كاملة.",
    whoItsForEn: "Startups, small and medium enterprises (SMEs), sole proprietorships, freelancers, and newly formed companies with an annual turnover up to 20 million EGP.",
    whoItsForAr: "الشركات الناشئة، أصحاب المشروعات الصغيرة والمتوسطة، رواد الأعمال، والشركات الجديدة والقائمة التي لا يتجاوز حجم أعمالها السنوي 20 مليون جنيه مصري.",
    whatWeHandleEn: [
      "Eligibility evaluation and business assessment under Law No. 6 / 2025 criteria.",
      "Preparation and submission of the official relief enrollment file with the Egyptian Tax Authority (ETA).",
      "Issuance and annual renewal of the statutory Law 6 compliance certificate.",
      "Integration with the E-Invoicing and E-Receipt systems required to qualify for incentives.",
      "Calculating and applying the flat tax rate (0.4% - 1.5%) with simplified accounting.",
      "Securing full statutory exemptions (dividend tax, capital gains, stamp duties, and notary fees).",
      "Guaranteeing and defending the 5-year immunity from on-site field tax audits."
    ],
    whatWeHandleAr: [
      "تقييم ودراسة المركز المالي للشركة للتأكد من استيفاء شروط الاستفادة من القانون 6 لسنة 2025.",
      "إعداد وتقديم ملف التقديم لمصلحة الضرائب المصرية واستخراج شهادة الخضوع للقانون وتجديدها سنوياً.",
      "الربط بمنظومة الفاتورة الإلكترونية والإيصال الإلكتروني كمتطلب أساسي للاستفادة.",
      "تطبيق نظام الضريبة القطعية المبسطة بنسبة تتراوح بين 0.4% و1.5% دون الحاجة لدفاتر حسابية معقدة.",
      "تأكيد وتفعيل الإعفاءات المقررة من ضريبة توزيعات الأرباح، الأرباح الرأسمالية، الدمغة، ورسوم التوثيق والشهر.",
      "متابعة وضمان تفعيل عدم الخضوع لأي فحص ميداني من مصلحة الضرائب لمدة 5 سنوات."
    ],
    requiredInfoEn: [
      "Valid Tax Card and Commercial Registry (or company formation deed for new businesses).",
      "Estimated or audited annual turnover documentation verifying revenue < 20M EGP.",
      "National ID cards or Passports of company partners and legal representative.",
      "Power of Attorney (POA) for representation before the Egyptian Tax Authority."
    ],
    requiredInfoAr: [
      "صورة البطاقة الضريبية والسجل التجاري (أو عقد تأسيس الشركة للكيانات الحديثة).",
      "بيان بحجم الأعمال السنوي أو الإيرادات المتوقعة يثبت عدم تجاوز حد الـ 20 مليون جنيه.",
      "صورة بطاقة الرقم القومي أو جواز السفر للممثل القانوني والشركاء.",
      "توكيل رسمي لمكتبنا لمباشرة الإجراءات والتمثيل أمام مأمورية الضرائب."
    ],
    processEn: [
      "Financial Assessment: We review your turnover and qualify your business for Law 6 benefits.",
      "File Compilation: We compile your application and ensure digital tax registry compliance.",
      "ETA Submission: We file with the competent tax office and secure your official certificate.",
      "Periodic Compliance: We handle simplified quarterly VAT & annual declarations with continuous support."
    ],
    processAr: [
      "التقييم والأهلية: مراجعة حجم أعمال شركتك والتأكد من مطابقة شروط القانون رقم 6.",
      "تجهيز المستندات: إعداد النماذج الرسمية واستيفاء الربط بالفاتورة والإيصال الإلكتروني.",
      "التقديم والاعتماد: تقديم الملف لمصلحة الضرائب ومتابعته حتى استلام شهادة التيسيرات الضريبية الرسمية.",
      "إدارة الامتثال المستمر: مسك السجلات المبسطة وتقديم الإقرارات الدورية بانتظام لضمان استمرار الحوافز."
    ],
    faqEn: [
      { q: "What is the maximum turnover limit under Law No. 6 of 2025?", a: "The law covers enterprises with an annual revenue of up to 20 million EGP across commercial, industrial, service, and professional sectors." },
      { q: "Are companies subject to field tax audits under Law 6?", a: "No. Qualified taxpayers enjoy a 5-year statutory immunity from field inspections, provided they file regular declarations and remain on electronic invoicing." },
      { q: "What are the flat tax brackets applied under this law?", a: "Taxes are assessed strictly as a flat percentage of annual turnover (0.4% to 1.5%), eliminating complex expense disputes and arbitrary estimates." }
    ],
    faqAr: [
      { q: "ما هو الحد الأقصى لحجم المبيعات للاستفادة من قانون 6 لسنة 2025؟", a: "يشمل القانون كافة المشروعات والشركات التي لا يتجاوز حجم أعمالها أو إيراداتها السنوية 20 مليون جنيه مصري في كافة الأنشطة." },
      { q: "هل تخضع الشركات المستفيدة من قانون 6 للفحص الضريبي الميداني؟", a: "لا، يمنح القانون الشركات الملتزمة ميزة استثنائية بعدم الخضوع للفحص الميداني لمدة 5 سنوات، اعتماداً على مبدأ الثقة المتبادلة." },
      { q: "كيف يتم حساب الضريبة بموجب قانون 6؟", a: "تُحسب الضريبة كنسبة قطعية مبسطة تتراوح بين 0.4% و1.5% من إجمالي الإيرادات السنوية، دون الحاجة لحسابات معقدة للمصروفات أو الخلافات التقديرية." }
    ]
  },
  "tax-card": {
    id: "tax-card",
    category: "tax-compliance",
    titleEn: "Tax Card",
    titleAr: "البطاقة الضريبية",
    taglineEn: "The essential identity card of your Egyptian business.",
    taglineAr: "الهوية الرسمية والبطاقة التعريفية لشركتك في مصر.",
    descriptionEn: "The Tax Card (البطاقة الضريبية) is the ultimate document demonstrating that your company is registered with the tax authority. It contains your unique tax registration number, legal form, activity code, and address. It is required for all banking, contracts, and invoicing.",
    descriptionAr: "البطاقة الضريبية هي الوثيقة الرسمية الأهم التي تثبت هوية شركتك القانونية ونشاطها أمام كافة الجهات. تحتوي على الرقم الضريبي الموحد، الكيان القانوني، والنشاط والعنوان المعتمد. وهي متطلب إلزامي لفتح حسابات بنكية وإبرام العقود.",
    whoItsForEn: "Any registered company or legal partnership operating in Egypt.",
    whoItsForAr: "كل شركة، منشأة فردية، أو شركة أموال تعمل في مصر.",
    whatWeHandleEn: [
      "Submitting requests for tax card issuance.",
      "Following up with the competent tax authority division.",
      "Obtaining the physical card and delivering it securely to your hands."
    ],
    whatWeHandleAr: [
      "تقديم طلب استخراج البطاقة الضريبية ومتابعة المصلحة.",
      "حضور المقابلات واستيفاء أي متطلبات إضافية من مأمور الضرائب.",
      "استلام البطاقة البلاستيكية أو الورقية الرسمية وتسليمها لك."
    ],
    requiredInfoEn: ["Tax file number", "Valid ID of owners", "Copy of Commercial Registry"],
    requiredInfoAr: ["رقم الملف الضريبي للشركة", "بطاقة الرقم القومي للمالك", "صورة حديثة من السجل التجاري"],
    processEn: ["Submit request to the Tax Authority.", "Obtain temporary card first, followed by the permanent plastic card."],
    processAr: ["تقديم الطلب للمأمورية المختصة.", "استخراج البطاقة المؤقتة فوراً تليها البطاقة الممغنطة والذكية."],
    faqEn: [{ q: "What is the validity of the Tax Card?", a: "It is valid for 5 years and must be renewed online or in person before expiration." }],
    faqAr: [{ q: "ما هي مدة صلاحية البطاقة الضريبية؟", a: "تكون صالحة لمدة ٥ سنوات ويتم تجديدها من مصلحة الضرائب قبل انتهاء الصلاحية." }]
  },
  "tax-file": {
    id: "tax-file",
    category: "tax-compliance",
    titleEn: "Tax File",
    titleAr: "الملف الضريبي",
    taglineEn: "Complete physical and digital tax registration database setup.",
    taglineAr: "تأسيس وفتح الملف الضريبي الشامل بمصلحة الضرائب.",
    descriptionEn: "Opening a Tax File entails mapping out your company's official tax parameters, including income taxes, salaries tax, and stamp duties. We design and activate your legal file structure correctly to avoid subsequent penalties.",
    descriptionAr: "فتح وتأسيس الملف الضريبي يتضمن تحديد النطاقات والالتزامات الضريبية الخاصة بشركتك مثل ضرائب الدخل، المرتبات، والدمغة. نضمن لك إعداد الملف بشكل صحيح من البداية لتلافي أي غرامات.",
    whoItsForEn: "Corporations, startups, and B2B operators requiring professional setup.",
    whoItsForAr: "الشركات التجارية بكافة قطاعاتها والكيانات الصناعية.",
    whatWeHandleEn: ["Opening the tax folder, determining applicable tax sections, and assigning specialized accountants."],
    whatWeHandleAr: ["فتح وتفعيل الملف الضريبي، تحديد مأمورية الفحص الملائمة لعملك وتفادي المشاكل."],
    requiredInfoEn: ["Establishment contract", "ID Cards", "Rental contract with tax proof of date"],
    requiredInfoAr: ["عقد التأسيس", "بطاقة الرقم القومي للمفوض", "عقد الإيجار مثبت التاريخ"],
    processEn: ["Collect papers", "Submit to district registry", "Verify and active file status"],
    processAr: ["جمع المستندات وتحليلها والتحقق من عقود التأسيس.", "التقديم والتفعيل بالمنظومة الإلكترونية."],
    faqEn: [{ q: "Do I need a tax file if I am a freelancer?", a: "Yes, under current regulations, freelancers in Egypt must open a tax file to legally claim their income." }],
    faqAr: [{ q: "هل أحتاج لملف ضريبي إذا كنت أعمل بشكل مستقل (Freelancer)؟", a: "نعم، وفقاً للقوانين المصرية الحالية، يلتزم أصحاب العمل الحر بفتح ملف ضريبي لتقنين مداخيلهم وعقودهم." }]
  },
  "vat-registration": {
    id: "vat-registration",
    category: "tax-compliance",
    titleEn: "VAT Registration",
    titleAr: "التسجيل في ضريبة القيمة المضافة",
    taglineEn: "Enroll in the Value Added Tax system professionally.",
    taglineAr: "تسجيل شركتك بنظام ضريبة القيمة المضافة بشكل صحيح.",
    descriptionEn: "Value Added Tax (VAT) registration is mandatory once a business exceeds the legal revenue threshold, or for specific import/export activities regardless of revenue. We handle your official registration with the Egyptian VAT department.",
    descriptionAr: "التسجيل في ضريبة القيمة المضافة (VAT) إلزامي بمجرد تخطي المبيعات أو الإيرادات السنوية الحد القانوني (٥٠٠ ألف جنيه)، أو لبعض الأنشطة كالتصدير والاستيراد بغض النظر عن حجم المبيعات. يتولى مستشارونا تسجيلك رسمياً بالمنظومة.",
    whoItsForEn: "Any manufacturer, reseller, importer, or service provider exceeding 500k EGP in annual turnover.",
    whoItsForAr: "المصنعون، التجار، المستوردون، ومقدمو الخدمات ممن تجاوزت مبيعاتهم السنوية ٥٠٠ ألف جنيه مصري، والأنشطة الخاضعة للجداول.",
    whatWeHandleEn: ["Assessing liability, preparing registry documents, submitting forms online, and delivering the VAT certificate."],
    whatWeHandleAr: ["تقييم الالتزام الضريبي، إعداد المستندات، تقديم الطلب الإلكتروني، واستلام شهادة التسجيل بالقيمة المضافة."],
    requiredInfoEn: ["Commercial Registry extract", "Tax Card Copy", "Sales ledger showing revenue threshold compliance"],
    requiredInfoAr: ["مستخرج حديث من السجل التجاري", "صورة البطاقة الضريبية", "دفتر مبيعات يوضح قيمة الإيرادات السنوية"],
    processEn: ["Validate revenue", "Submit via Tax Authority Portal", "Obtain VAT Certificate"],
    processAr: ["التحقق من تخطي حد التسجيل القانوني.", "التقديم عبر بوابة مصلحة الضرائب المصرية الموحدة واستلام الشهادة."],
    faqEn: [{ q: "What is the standard VAT rate in Egypt?", a: "The standard VAT rate is 14% on most goods and services, with some exempt items." }],
    faqAr: [{ q: "ما هي النسبة العامة لضريبة القيمة المضافة في مصر؟", a: "النسبة العامة هي ١٤٪ على معظم السلع والخدمات، باستثناء السلع المعفاة قانوناً وسلع الجدول." }]
  },
  "e-invoice-registration": {
    id: "e-invoice-registration",
    category: "tax-compliance",
    titleEn: "Electronic Invoice Registration",
    titleAr: "منظومة الفاتورة والإيصال الإلكتروني",
    taglineEn: "Connect seamlessly to the Egyptian electronic invoicing system.",
    taglineAr: "الربط المتكامل مع منظومة الفاتورة والإيصال الإلكتروني.",
    descriptionEn: "The Egyptian Tax Authority mandates that all corporate entities issue electronic invoices (الفاتورة الإلكترونية) and receipts. Our enterprise team manages your integration, security signature token setup (e-Seal/e-Signature), and portal registration.",
    descriptionAr: "ألزمت مصلحة الضرائب المصرية كافة الشركات بالتسجيل في منظومة الفاتورة الإلكترونية والإيصال الإلكتروني. يقدم فريقنا الاستشاري خدمة متكاملة لتسجيل شركتك، استخراج التوقيع أو الختم الإلكتروني، وتهيئة الحساب للبدء في إصدار الفواتير فوراً.",
    whoItsForEn: "All active registered corporate tax filers in Egypt, including B2B and B2C.",
    whoItsForAr: "جميع الشركات والأنشطة الخاضعة للتسجيل الضريبي في مصر (B2B و B2C).",
    whatWeHandleEn: [
      "Securing the official electronic seal (e-Seal) / signature token.",
      "Registering the company on the ETA Invoicing Portal.",
      "Guidance on GS1 or EGS system code registration for goods/services."
    ],
    whatWeHandleAr: [
      "مساعدتكم في استخراج الختم الإلكتروني (e-Seal) أو التوقيع الإلكتروني من الجهات المعتمدة.",
      "تسجيل وتفعيل حساب الشركة على بيئة العمل الفعلية بموقع مصلحة الضرائب.",
      "المساعدة في تكويد السلع والخدمات بنظام التكويد المصري (EGS) أو العالمي (GS1)."
    ],
    requiredInfoEn: ["Commercial registry", "Tax Card", "e-Seal token from Egypt Trust or MCDR", "Manager ID"],
    requiredInfoAr: ["السجل التجاري", "البطاقة الضريبية", "جهاز الختم الإلكتروني من إيجيبت ترست أو مصر للمقاصة", "بطاقة المدير المسؤول"],
    processEn: ["Procure Token", "Create ETA Portal Account", "Verify and issue test invoice"],
    processAr: ["الحصول على الختم/التوقيع الإلكتروني.", "التسجيل بالمنصة وتأكيد الحساب للمفوضين.", "إصدار أول فاتورة اختبارية."],
    faqEn: [{ q: "Is the Electronic Seal mandatory for B2B companies?", a: "Yes, all B2B companies must register and use the e-invoice system with e-Seal to deduct tax costs legally." }],
    faqAr: [{ q: "هل الختم الإلكتروني إلزامي للشركات ذات المعاملات التجارية (B2B)؟", a: "نعم، يعتبر الختم الإلكتروني متطلباً أساسياً لإصدار فواتير قانونية مقبولة الخصم والتحصيل بمصلحة الضرائب." }]
  },
  "tax-consulting": {
    id: "tax-consulting",
    category: "tax-compliance",
    titleEn: "Tax Consulting",
    titleAr: "الاستشارات الضريبية",
    taglineEn: "Expert advisory for tax optimization and legal compliance.",
    taglineAr: "استشارات مهنية لتخطيط الضرائب وتقليل الأخطار والمنازعات.",
    descriptionEn: "Avoid unnecessary tax disputes and plan your business expenses efficiently. Our premium consulting provides tailored tax structures that minimize tax exposure while staying 100% compliant with Egyptian corporate laws.",
    descriptionAr: "احمِ أرباح شركتك وتجنب النزاعات القانونية مع مصلحة الضرائب. نقدم استشارات ضريبية متخصصة تضمن لك هيكلة قانونية ومحاسبية ممتازة تقلل من الأعباء الضريبية بشكل شرعي ومتوافق مع القوانين المصرية.",
    whoItsForEn: "Established enterprises, mid-sized companies, and startup founders seeking corporate compliance.",
    whoItsForAr: "الشركات القائمة، الشركات المتوسطة، ورواد الأعمال الساعين للاستقرار الضريبي.",
    whatWeHandleEn: ["Drafting legal tax reports, evaluating tax risks, and representing clients in tax disputes and appeals."],
    whatWeHandleAr: ["إعداد التقارير الضريبية، تقييم الأخطار، والتمثيل القانوني للعميل في لجان فض المنازعات والطعون."],
    requiredInfoEn: ["Financial statements", "Previous tax filings", "Current business transaction models"],
    requiredInfoAr: ["القوائم المالية للشركة", "قرارات الفحص الضريبي السابقة", "نموذج المعاملات التجارية والتعاقدات"],
    processEn: ["Audit current files", "Design compliant strategy", "Implementation support"],
    processAr: ["مراجعة دقيقة لملفات الشركة ومراجعات الفحص السابق.", "رسم خطة ضريبية وقائية متكاملة.", "متابعة التنفيذ الفعلي مع محاسبي الشركة."],
    faqEn: [{ q: "Can we get consulting in English?", a: "Yes, our team serves multinational businesses with bilingual tax reports and global-standard reviews." }],
    faqAr: [{ q: "هل تقدم الاستشارات باللغة الإنجليزية للشركات الأجنبية؟", a: "نعم، نقدم تقارير واستشارات ضريبية ثنائية اللغة متوافقة مع المعايير الدولية واللوائح المصرية." }]
  },
  "tax-filing": {
    id: "tax-filing",
    category: "tax-compliance",
    titleEn: "Tax Filing",
    titleAr: "تقديم الإقرارات الضريبية",
    taglineEn: "Timely, accurate annual and quarterly tax declarations.",
    taglineAr: "إعداد وتقديم الإقرارات الضريبية ربع السنوية والسنوية بدقة.",
    descriptionEn: "Late or inaccurate filing of corporate tax returns leads to heavy financial penalties and legal investigations. Our dedicated accounting desk manages and files your quarterly VAT, salaries tax, and annual corporate income tax returns seamlessly.",
    descriptionAr: "التأخر في تقديم الإقرارات أو صياغتها بشكل غير دقيق قد يعرض شركتك لغرامات مالية باهظة وفحص تقديري جزافي. يتولى فريقنا إعداد الإقرارات الضريبية الدورية والسنوية وتقديمها إلكترونياً بدقة تامة.",
    whoItsForEn: "All businesses registered under Egypt's corporate tax jurisdiction.",
    whoItsForAr: "كافة الشركات والمنشآت الخاضعة للتسجيل الضريبي في مصر.",
    whatWeHandleEn: ["Quarterly form preparations (VAT, Form 41, Salaries tax) and Annual Income tax files."],
    whatWeHandleAr: ["إعداد النماذج الضريبية الدورية (ضريبة القيمة المضافة، نموذج ٤١ خصم وتحصيل، ضريبة المرتبات) والإقرار السنوي للأرباح التجارية."],
    requiredInfoEn: ["Monthly sales and purchases logs", "Payroll registries", "Bank statements"],
    requiredInfoAr: ["سجلات المبيعات والمشتريات الشهرية", "كشوف رواتب الموظفين والعمالة", "الحسابات والافتتاحيات البنكية"],
    processEn: ["Reconcile monthly ledger", "Submit official declaration online", "Issue tax payment invoice"],
    processAr: ["مطابقة الدفاتر والمستندات الشهرية.", "إعداد الإقرار وتقديمه عبر البوابة الموحدة لمصلحة الضرائب.", "إصدار وتأكيد السداد الضريبي."],
    faqEn: [{ q: "When is the annual corporate tax filing deadline in Egypt?", a: "For corporate entities, the deadline is April 30th of each year, or 4 months after the end of the fiscal year." }],
    faqAr: [{ q: "متى يجب تقديم الإقرار الضريبي السنوي للشركات؟", a: "للشركات ذات المسؤولية المحدودة وشركات الأموال، يجب تقديم الإقرار في موعد أقصاه ٣٠ أبريل من كل عام أو خلال ٤ أشهر من انتهاء السنة المالية." }]
  },

  // BUSINESS SETUP
  "company-establishment": {
    id: "company-establishment",
    category: "business-setup",
    titleEn: "Company Establishment",
    titleAr: "تأسيس الشركات وتحديد الكيان",
    taglineEn: "Comprehensive incorporation services for all company types.",
    taglineAr: "تأسيس الشركات بصياغة العقود وتحديد الكيان القانوني الأمثل.",
    descriptionEn: "We streamline incorporation from zero to one. Whether you are setting up a Sole Proprietorship, LLC (Limited Liability Company), Joint Stock Company, or One-Person Company, our legal team prepares the articles of incorporation, legal power of attorney, and secures all governmental approvals.",
    descriptionAr: "نسهل عليك عملية التأسيس من الألف إلى الياء. سواء أكنت تؤسس شركة ذات مسؤولية محدودة (LLC)، منشأة فردية، شركة الشخص الواحد، أو شركة مساهمة؛ يقوم محامونا المتخصصون بصياغة عقد التأسيس وعرض الشركاء وإنهاء الإجراءات بهيئة الاستثمار المصرية.",
    whoItsForEn: "Entrepreneurs, tech startups, local partnerships, and multinational firms establishing operations in Cairo.",
    whoItsForAr: "رواد الأعمال، الشركات الناشئة، المستثمرون المحليون والأجانب الساعون لتأسيس كيان تجاري رسمي.",
    whatWeHandleEn: [
      "Securing the company's official trade name clearance.",
      "Drafting of the Articles of Association and incorporation contracts.",
      "Representing clients at GAFI (General Authority for Investment and Free Zones).",
      "Securing security clearances for foreign shareholders."
    ],
    whatWeHandleAr: [
      "استخراج شهادة عدم الالتباس للاسم التجاري المقترح.",
      "صياغة النظام الأساسي وعقود التأسيس للشركات واعتمادها من النقابة والهيئة.",
      "إنهاء كافة الإجراءات القانونية بالهيئة العامة للاستثمار والمناطق الحرة (GAFI).",
      "متابعة الموافقات الأمنية للمساهمين الأجانب والمغتربين."
    ],
    requiredInfoEn: ["Proposed names", "Partner IDs", "Capital declaration amount", "Main business objective"],
    requiredInfoAr: ["الأسماء التجارية المقترحة", "صور بطاقات الشركاء", "تحديد رأس مال الشركة", "النشاط الأساسي المخطط لممارسته"],
    processEn: ["Reserve Name", "Draft Contract & Open Capital Account", "Submit to GAFI", "Receive Incorporation Decree"],
    processAr: ["حجز الاسم التجاري.", "صياغة العقد والتوجه للبنك لفتح حساب رأس المال وتجميده مؤقتاً.", "تخليص المعاملة بالهيئة العامة للاستثمار.", "استلاف عقد التأسيس النهائي والتراخيص."],
    faqEn: [{ q: "What is the minimum capital for an LLC in Egypt?", a: "Legally, there is no longer a high mandatory minimum capital for an LLC in Egypt, but registering with a reasonable amount like 10,000 to 50,000 EGP is practical." }],
    faqAr: [{ q: "ما هو الحد الأدنى لرأس المال لتأسيس شركة ذات مسؤولية محدودة؟", a: "قانوناً، تم إلغاء الحد الأدنى المرتفع لإيداع رأس مال الشركة ذات المسؤولية المحدودة في مصر، ويمكن البدء برأس مال رمزي يثبت بعقد التأسيس." }]
  },
  "commercial-registration": {
    id: "commercial-registration",
    category: "business-setup",
    titleEn: "Commercial Registration",
    titleAr: "السجل التجاري",
    taglineEn: "Secure your official Commercial Registry certificate.",
    taglineAr: "قيد الشركة واستخراج السجل التجاري الرسمي.",
    descriptionEn: "Your Commercial Registry (السجل التجاري) is the final operational license verifying your active incorporation. It is required to open a corporate bank account, sign official service contracts, import goods, and register physical workspaces.",
    descriptionAr: "السجل التجاري هو الوثيقة الرسمية الصادرة من وزارة التجارة والتي تؤكد قيد شركتك رسمياً في السجل الوطني للشركات النشطة. هو بمثابة رخصة التشغيل الأولى واللازمة لفتح الحسابات البنكية للمؤسسة وتصديق العقود والتعاملات.",
    whoItsForEn: "Incorporating startups, joint ventures, and retailers.",
    whoItsForAr: "الشركات القائمة وحديثة التأسيس لتقنين أوضاعها والتمثيل البنكي.",
    whatWeHandleEn: ["Filing with the Commercial Registry Office, getting registry renewals, and extracting verified electronic extracts."],
    whatWeHandleAr: ["تسجيل الشركة بمكتب السجل التجاري، استخراج مستخرجات رسمية حديثة، وتجديد السجلات المنتهية."],
    requiredInfoEn: ["Incorporation contract copy", "Tax card number", "Authorized managers list"],
    requiredInfoAr: ["صورة عقد تأسيس الشركة المعتمد من هيئة الاستثمار", "رقم البطاقة الضريبية", "بيان بأسماء المديرين المفوضين بالتوقيع"],
    processEn: ["Submit GAFI approval to Commercial Registry", "Pay official fees", "Extract Registry Certificate"],
    processAr: ["تقديم موافقة هيئة الاستثمار لمصلحة السجل التجاري.", "سداد الرسوم والضرائب المقررة.", "استخراج وتوثيق شهادة السجل التجاري الرسمية."],
    faqEn: [{ q: "How often should a Commercial Registry be updated?", a: "A fresh official extract is usually requested by banks and corporate clients every 3 months." }],
    faqAr: [{ q: "كم مرة يجب تحديث أو استخراج مستخرج السجل التجاري؟", a: "تطلب البنوك والجهات الرسمية عادةً مستخرجاً رسمياً حديثاً لم يمر على تاريخ استخراجه أكثر من ٣ أشهر للتأكد من عدم وجود تعديلات قانونية." }]
  },
  "business-consultation": {
    id: "business-consultation",
    category: "business-setup",
    titleEn: "Business Consultation",
    titleAr: "الاستشارات التأسيسية وإعداد الأعمال",
    taglineEn: "Expert structural alignment for Egyptian startups.",
    taglineAr: "جلسات استشارية لتخطيط وتسهيل انطلاق الشركات في مصر.",
    descriptionEn: "Establish your company right from day one. Our premium advisory sessions align your capital layout, legal structures, partner voting allocations, physical and virtual office logistics, and digital marketing roadmap into one cohesive launch plan.",
    descriptionAr: "ابدأ نشاطك التجاري بالاتجاه الصحيح وبدون تخبط. تغطي جلساتنا الاستشارية تخطيط هيكل رأس المال، وتوزيع حصص الشركاء، وتخطيط الهيكل القانوني المتوافق، وترتيب اللوجستيات الخاصة بالمقرات والهوية الرقمية.",
    whoItsForEn: "Founders, local investors, international partners, and B2B leaders starting in Egypt.",
    whoItsForAr: "المستثمرون، رواد الأعمال الجدد، والشركات الدولية الساعية للتوسع بالسوق المصري.",
    whatWeHandleEn: ["One-on-one expert blueprint sessions, corporate structure analysis, and cost estimation charts."],
    whatWeHandleAr: ["جلسات استشارية مباشرة مع مستشارين قانونيين وتجاريين، تحليل دراسات التكلفة التأسيسية والحلول اللوجستية."],
    requiredInfoEn: ["Rough outline of company goals, proposed capital, shareholder counts."],
    requiredInfoAr: ["مخطط عام لأهداف المشروع، رأس المال المقدر، وعدد الشركاء وجنسياتهم."],
    processEn: ["Schedule interactive session", "Evaluate custom legal models", "Receive execution checklist"],
    processAr: ["جدولة الاستشارة المباشرة أو الافتراضية.", "استعراض ودراسة النماذج القانونية والمقرية المناسبة لقطاع شركتك.", "استلام تقرير وخطوات التنفيذ بالتكاليف."],
    faqEn: [{ q: "Can we book consultations online?", a: "Yes, our team holds both Zoom/Teams sessions and physical consulting sessions at our central corporate office." }],
    faqAr: [{ q: "هل يمكننا عقد الجلسة الاستشارية عبر الإنترنت؟", a: "نعم، نقدم خيار الاجتماعات الافتراضية عبر Zoom/Teams بجانب المقابلات بمقرنا الإداري الرئيسي." }]
  },

  // ACCOUNTING
  "accounting-services": {
    id: "accounting-services",
    category: "accounting",
    titleEn: "Accounting Services",
    titleAr: "الخدمات المحاسبية وإمساك الدفاتر",
    taglineEn: "Professional bookkeeping, financial statements, and payroll management.",
    taglineAr: "إدارة الدفاتر المحاسبية، القوائم المالية، وإدارة شؤون الرواتب.",
    descriptionEn: "A robust business requires clear, accurate financial bookkeeping. Our firm acts as your outsource finance department: recording transactions, reconciling bank accounts, structuring payroll, preparing financial statements, and coordinating with statutory auditors.",
    descriptionAr: "تحتاج المؤسسات الناجحة إلى دفاتر محاسبية منتظمة وخالية من الأخطاء. نلعب دور الإدارة المالية الخارجية لشركتك: تسجيل اليوميات، جرد وتسوية الحسابات البنكية، إعداد كشوف المرتبات، ومطابقة الأصول والخصوم لضمان تقارير مالية يعتمد عليها.",
    whoItsForEn: "SMEs, tech companies, trade agencies, and growing startups in Cairo.",
    whoItsForAr: "الشركات الصغيرة والمتوسطة، الشركات الناشئة، ومختلف الأنشطة التجارية والخدمية.",
    whatWeHandleEn: ["Continuous bookkeeping, bank reconciliations, payroll calculations, social insurance registration support, and certified balance sheet preparations."],
    whatWeHandleAr: ["إمساك الدفاتر وإعداد اليومية والقيود، مطابقة الحسابات البنكية، حسابات الأجور والمرتبات، والتنسيق لإصدار الميزانيات المعتمدة."],
    requiredInfoEn: ["Company bank statements", "Monthly expense receipts", "Employee salaries and contracts"],
    requiredInfoAr: ["كشوف حسابات البنوك الدورية للشركة", "فواتير وإيصالات المصاريف والإيرادات", "بيانات الموظفين والرواتب وعقودهم"],
    processEn: ["Deploy cloud accounting access", "Monthly data entry & review", "Monthly financial status reports"],
    processAr: ["تهيئة النظام المحاسبي السحابي للشركة.", "إدخال ومراجعة البيانات والمستندات بصفة شهرية منتظمة.", "استخراج ومناقشة الموقف المالي الشهري للشركاء."],
    faqEn: [{ q: "Do you supply certified financial auditors?", a: "Yes, we collaborate with certified public accountants (CPAs) to audit and sign off on your official annual balance sheets." }],
    faqAr: [{ q: "هل تقومون باعتماد الميزانيات من محاسب قانوني؟", a: "نعم، نتعامل مع مكاتب مراجعة ومحاسبين قانونيين معتمدين لمراجعة وتوقيع الميزانيات السنوية الرسمية لشركتكم لتصبح مقبولة بالجهات الحكومية والبنوك." }]
  },

  // BUSINESS ADDRESS & SPACE
  "business-address": {
    id: "business-address",
    category: "address-space",
    titleEn: "Business Address Services",
    titleAr: "خدمات العنوان التجاري المعتمد",
    taglineEn: "Secure a prestigious commercial address for corporate registration.",
    taglineAr: "توفير عنوان تجاري معتمد ومرموق لتأسيس وتسجيل شركتك.",
    descriptionEn: "Avoid using a personal home address for business registration. Under Egyptian regulations, companies must register on a physical commercial address. We provide verified, legally compliant commercial addresses in prime business centers to fulfill incorporation requirements.",
    descriptionAr: "تجنب استخدام عناوين السكن الخاصة لتسجيل الشركات وتجنب المشاكل الضريبية. تشترط القوانين المصرية وجود مقر تجاري معتمد. نوفر لك عنواناً تجارياً وإدارياً رسمياً وموثقاً في أرقى مناطق الأعمال لتسجيل شركتك عليه واستخراج الأوراق الرسمية.",
    whoItsForEn: "Startups, virtual teams, international companies opening local branches, and consulting firms.",
    whoItsForAr: "رواد الأعمال، الشركات الافتراضية، الشركات الأجنبية الساعية لفتح مكاتب تمثيل، والمستشارين.",
    whatWeHandleEn: ["Providing verified lease agreements with tax proof-of-date eligibility, administrative support, and mail receipt forwarding."],
    whatWeHandleAr: ["توفير عقد إيجار تجاري قابل لإثبات التاريخ بالعملية القانونية، تعليق يافطة باسم شركتكم في المقر، واستقبال البريد والخطابات الحكومية والمطالبات."],
    requiredInfoEn: ["Company Name", "ID Card of Manager", "Intended business activities"],
    requiredInfoAr: ["اسم الشركة المعتمد للتسجيل", "بطاقة الرقم القومي للمدير المسؤول", "النشاط التجاري المخطط للتسجيل"],
    processEn: ["Select service package", "Draft lease contract", "Perform Tax validation/inspection on site"],
    processAr: ["اختيار الباقة المناسبة للعنوان.", "صياغة وتوقيع عقود الإيجار المعتمدة وإثبات تاريخها.", "تنسيق مرافقة مأمور الضرائب للمعاينة بالمقر."],
    faqEn: [{ q: "Is this address fully compliant with Egyptian tax inspector inspections?", a: "Yes, our executive commercial spaces are designed and managed to fully comply with physical inspections, with dedicated plaques and office desks for our clients." }],
    faqAr: [{ q: "هل هذا العنوان مقبول من مأموري فحص مصلحة الضرائب؟", a: "نعم، مقراتنا مهيأة تماماً ومجهزة لاستقبال واجتياز المعاينات الحكومية والضريبية بوجود لوحة تعريفية مخصصة ومكتب معتمد لشركتك." }]
  },
  "virtual-office": {
    id: "virtual-office",
    category: "address-space",
    titleEn: "Virtual Office",
    titleAr: "المكتب الافتراضي",
    taglineEn: "Operate a premium corporate office without the high overhead.",
    taglineAr: "مقر إداري وافتراضي متكامل بدون تكاليف التشغيل الباهظة.",
    descriptionEn: "Establish a corporate presence with professional back-office support. Get a premium commercial address, dedicated local phone answering, mail management, and meeting room booking credits without leasing full physical real estate.",
    descriptionAr: "احصل على حضور مؤسسي فخم في السوق مع خدمات دعم إدارية متكاملة. يشمل العقد عنواناً تجارياً، خدمة استقبال بريد، وإمكانية حجز غرف اجتماعات مجهزة بالكامل لشركائك وعملائك بشكل مرن.",
    whoItsForEn: "E-Commerce businesses, consulting houses, overseas operators, and digital service companies.",
    whoItsForAr: "شركات التجارة الإلكترونية، المكاتب الاستشارية، ومطوري البرمجيات ممن لا يحتاجون لتواجد جسدي دائم.",
    whatWeHandleEn: ["Premium business address, package reception, digital communication and meeting room bookings."],
    whatWeHandleAr: ["توفير العنوان، استقبال الطرود والبريد وإعادة توجيهها رقمياً، وتوفير ساعات استخدام غرف الاجتماعات."],
    requiredInfoEn: ["Company registration details, primary contact email and phone."],
    requiredInfoAr: ["تفاصيل قيد الشركة، البريد الإلكتروني المعتمد وجهات الاتصال."],
    processEn: ["Online registration", "Agreement execution", "Immediate mail redirection setup"],
    processAr: ["تسجيل البيانات عبر نموذج المنصة.", "توقيع عقد اتفاقية الخدمات والمقر الافتراضي.", "البدء الفوري في استخدام العنوان وتلقي البريد."],
    faqEn: [{ q: "Does the virtual office plan include meeting room hours?", a: "Yes, our packages include monthly credits to book physical meeting rooms and private offices at our corporate space." }],
    faqAr: [{ q: "هل تشمل باقة المكتب الافتراضي ساعات لاستخدام غرف الاجتماعات؟", a: "نعم، نوفر رصيداً شهرياً مجانياً ضمن الباقة لحجز غرف الاجتماعات واستقبل عملائك في بيئة احترافية ومكيفة." }]
  },
  "physical-workspace": {
    id: "physical-workspace",
    category: "address-space",
    titleEn: "Physical Office / Workspace",
    titleAr: "مساحات العمل والمكاتب الفعلية",
    taglineEn: "Fully furnished executive desks, office modules, and meeting venues.",
    taglineAr: "مكاتب إدارية فاخرة ومساحات عمل مشتركة جاهزة للتشغيل.",
    descriptionEn: "Secure fully serviced office cabins, executive desks, or collaborative co-working desks at our main corporate branches. Features include enterprise-grade high-speed internet, air conditioning, smart meeting rooms, administrative assistance, and coffee bars.",
    descriptionAr: "احجز مكتباً خاصاً ومؤثثاً بالكامل لفريقك، أو مكتباً مشتركاً مرناً في فروعنا الإدارية الرئيسية. نوفر إنترنت فائق السرعة، تكييف مركزي، غرف اجتماعات شاشات ذكية، خدمات الضيافة والاستقبال الفاخرة للزوار.",
    whoItsForEn: "Teams of 1 to 20 people requiring immediate, fully equipped office operations.",
    whoItsForAr: "فرق العمل والشركات من 1 إلى 20 فرداً والذين يحتاجون مكاتب إدارية جاهزة فوراً دون تضييع وقت في التشطيب والتأثيث.",
    whatWeHandleEn: ["Furnished offices, utilities (electricity, water, ultra-fast internet), receptionist, printing services, and cleanliness management."],
    whatWeHandleAr: ["توفير المكاتب والأثاث الفخم، المرافق (الكهرباء والمياه والإنترنت)، موظفة استقبال، ماكينات الطباعة، والخدمات الفندقية اليومية."],
    requiredInfoEn: ["Team size", "Desired duration", "Start date"],
    requiredInfoAr: ["حجم فريق العمل", "المدة المطلوبة للتعاقد", "تاريخ البدء المخطط"],
    processEn: ["Tour booking", "Workspace selection", "Contract signing and key collection"],
    processAr: ["حجز موعد لمعاينة مقرنا.", "اختيار المكتب أو مساحات العمل المناسبة لفريقك.", "توقيع التعاقد واستلام كروت الدخول والبدء فوراً."],
    faqEn: [{ q: "Are our office suites accessible 24/7?", a: "Yes, our corporate private office clients enjoy secure 24/7 keycard access to their spaces." }],
    faqAr: [{ q: "هل يمكننا استخدام المكاتب الخاصة على مدار 24 ساعة طوال أيام الأسبوع؟", a: "نعم، يحصل مستأجرو المكاتب المغلقة والخاصة على صلاحيات دخول آمنة لمقراتهم على مدار 24 ساعة يومياً." }]
  },
  "legal-contracts": {
    id: "legal-contracts",
    category: "address-space",
    titleEn: "Contracts Drafting",
    titleAr: "صياغة العقود ومراجعتها",
    taglineEn: "Legally compliant operational and lease agreements.",
    taglineAr: "صياغة العقود والاتفاقيات التجارية المعتمدة.",
    descriptionEn: "To protect your business investments, secure physical assets, and manage clients, we offer expert drafting of workspace agreements, commercial leases, partnership agreements, and vendor contracts verified by premium business lawyers.",
    descriptionAr: "لحماية استثمارات شركتك، تنظيم شراكاتك وتأمين ممتلكاتك؛ يتولى المستشارون القانونيون لدينا صياغة ومراجعة عقود الإيجار التجارية، اتفاقيات المساهمين والشركاء، وعقود تقديم الخدمات ومطابقتها للقانون المدني والتجاري المصري.",
    whoItsForEn: "Any startup or corporate entity executing agreements in the Egyptian territory.",
    whoItsForAr: "الشركات التجارية ورواد الأعمال المقبلين على إبرام تحالفات أو عقود إيجارية أو توظيفية.",
    whatWeHandleEn: ["Legal drafting, review of existing agreements, risk assessments, and official legal seals."],
    whatWeHandleAr: ["الصياغة القانونية الاحترافية، تدقيق العقود الحالية، تحديد بنود الغرامات والشروط الجزائية وحماية حقوق شركتك."],
    requiredInfoEn: ["Draft negotiation parameters, identities of parties, transaction objectives."],
    requiredInfoAr: ["أطراف التعاقد", "الشروط والالتزامات المتفق عليها مبدئياً", "الهدف المالي والقانوني للعقد"],
    processEn: ["Initial consultation", "Draft formulation", "Review and final seal certification"],
    processAr: ["جلسة عمل لاستيعاب شروط الاتفاق.", "صياغة البنود قانونياً باللغتين العربية والإنجليزية.", "المراجعة النهائية والاعتماد."],
    faqEn: [{ q: "Do you offer bilingual contracts?", a: "Yes, we draft international-standard bilingual (Arabic-English) agreements to support partners of different nationalities." }],
    faqAr: [{ q: "هل تصيغون عقوداً ثنائية اللغة؟", a: "نعم، نقوم بصياغة العقود التجارية والتشغيلية باللغتين العربية والإنجليزية بدقة تامة لتناسب كافة الجنسيات والمعاملات الدولية." }]
  },

  // BUSINESS IDENTITY & MARKETING
  "logo-design": {
    id: "logo-design",
    category: "identity-marketing",
    titleEn: "Logo Design",
    titleAr: "تصميم الشعارات",
    taglineEn: "Iconic, high-concept logo designs representing your corporate core.",
    taglineAr: "تصميم شعارات مبتكرة وراقية تعبر عن قيم وهوية شركتك.",
    descriptionEn: "A company logo is its first public ambassador. We create iconic, high-concept logos engineered specifically for your industry, ensuring distinctiveness, reproducibility on physical office facades, and digital formats.",
    descriptionAr: "شعار شركتك هو سفيرها الأول والواجهة البصرية التي تلتصق بالأذهان. نصمم لك شعاراً مبتكراً، فريداً، ومصمماً خصيصاً ليعبر عن روح نشاطك التجاري مع قابليته الكاملة للطباعة والاستخدام الرقمي واليافطات المضيئة.",
    whoItsForEn: "New businesses building their visual foundation.",
    whoItsForAr: "الشركات الجديدة وأصحاب المشاريع والشركات الراغبة في تجديد هويتها البصرية.",
    whatWeHandleEn: ["Concept ideation, creative reviews, file delivery in high-resolution vector formats (AI, SVG, PNG, PDF)."],
    whatWeHandleAr: ["العصف الذهني والتحليلي للمنافسين، تقديم خيارات وشروحات مبتكرة، وتسليم الملفات المفتوحة والمتجهية بجودة عالية."],
    requiredInfoEn: ["Business name, industry sector, preferred visual style, brand messages."],
    requiredInfoAr: ["اسم النشاط بدقة، الكيان المستهدف، الألوان المفضل استخدامها، والرسائل الأساسية."],
    processEn: ["Creative briefing", "Concept sketches", "Refinement and deliverables package preparation"],
    processAr: ["دراسة فلسفة الشركة ومنافسيها.", "رسم وتقديم النماذج الأولية المبتكرة.", "التعديل والوصول للنسخة الذهبية وتسليم الأصول."],
    faqEn: [{ q: "How many revisions do we get?", a: "We provide up to 3 rounds of design refinements to make sure the final logo matches your dream." }],
    faqAr: [{ q: "كم عدد التعديلات المتاحة لنا؟", a: "نوفر ما يصل إلى 3 تعديلات ومراجعات دقيقة لنضمن مطابقة الشعار لرؤيتكم تماماً." }]
  },
  "brand-identity": {
    id: "brand-identity",
    category: "identity-marketing",
    titleEn: "Brand Identity Creation",
    titleAr: "تأسيس الهوية البصرية المتكاملة",
    taglineEn: "Comprehensive brand identity guidelines, typography, and color systems.",
    taglineAr: "تصميم الهويات التجارية المتكاملة وكتيب الإرشادات والألوان.",
    descriptionEn: "Complete brand guidelines to ensure consistency. This includes color theory, professional typography pairings, stationery design (business cards, letterheads, invoice templates, corporate folders), and physical mockups.",
    descriptionAr: "بناء دليل هوية متكامل لضمان الاتساق البصري في كل تفاصيل شركتك. يشمل ذلك اختيار درجات الألوان المتوافقة، أنواع الخطوط المستخدمة، تصاميم المطبوعات (الكروت الشخصية، الأوراق الرسمية Letterhead، نماذج الفواتير، والأظرف ومجلدات الشركة).",
    whoItsForEn: "Startups and B2B enterprises aiming for a premium market position.",
    whoItsForAr: "الشركات الساعية لإثبات حضورها في السوق والمؤسسات الراغبة بظهور برستيجي راقٍ أمام العملاء.",
    whatWeHandleEn: ["Brand guide books, corporate stationery, pattern designs, and visual layout assets."],
    whatWeHandleAr: ["كتيب دليل الهوية (Brand Guideline)، أوراق الشركة والمطبوعات الإدارية، وتطبيقات الهوية على المقر والسيارات."],
    requiredInfoEn: ["Logo (if already exists), primary target audience, business culture details."],
    requiredInfoAr: ["الشعار (إن وجد)، الفئة المستهدفة، ثقافة وقيم الشركة الأساسية."],
    processEn: ["Strategy definition", "Design implementation", "Stationery mockups", "Digital asset packaging"],
    processAr: ["تحديد المرتكزات الاستراتيجية للهوية.", "تصميم الهوية وتنسيق خطوط الطباعة والويب.", "تصميم أظرف وأوراق ومستندات الشركة.", "تسليم الدليل المتكامل."],
    faqEn: [{ q: "Does this include printed stationery?", a: "Our deliverable is high-quality digital print-ready files. We can connect you with premium printing houses in Cairo to execute the physical print." }],
    faqAr: [{ q: "هل تشمل الخدمة طباعة المطبوعات؟", a: "خدمتنا تشمل تصميم وتسليم الملفات الرقمية الجاهزة للطباعة الفورية بأعلى دقة، ونرشح لكم أفضل دور الطباعة المعتمدة في القاهرة للتنفيذ المادي." }]
  },
  "digital-identity": {
    id: "digital-identity",
    category: "identity-marketing",
    titleEn: "Digital Identity",
    titleAr: "الهوية الرقمية والتواجد الإلكتروني",
    taglineEn: "Secure your domain, custom corporate emails, and basic digital profiles.",
    taglineAr: "حجز النطاقات، البريد الإلكتروني للشركات، والملفات الرقمية.",
    descriptionEn: "Build the electronic footprint your clients trust. We register your secure corporate domain, set up professional custom G Suite or Microsoft 365 business emails, and construct your core web portals.",
    descriptionAr: "تأسيس الأصول الرقمية التي تدعم مصداقية شركتك. نقوم بحجز النطاق (Domain) الخاص بشركتك باسمها التجاري، وتأسيس حسابات البريد الإلكتروني الاحترافية للموظفين (على Google Workspace أو Microsoft 365)، وإنشاء الملف الرقمي التعريفي للشركة.",
    whoItsForEn: "Modern businesses, tech startups, and consultancies aiming for professional communication.",
    whoItsForAr: "جميع الأنشطة والشركات التي ترغب بالاستغناء عن حسابات البريد المجانية وتأسيس تواصل بريدي رسمي ومحمي.",
    whatWeHandleEn: ["Domain purchase, cloud mail hosting configuration, setting up business signatures, and creating Google My Business profile."],
    whatWeHandleAr: ["شراء النطاق، إعداد وإضافة السجلات وحسابات البريد السحابية، تهيئة التوقيعات الرقمية، وضبط موقعك على خرائط جوجل للأعمال."],
    requiredInfoEn: ["Desired domains, list of employee names for email creation, company details."],
    requiredInfoAr: ["اسم النطاق المفضل، أسماء الموظفين لإنشاء إيميلاتهم، البيانات الأساسية للنشاط."],
    processEn: ["Domain search & buy", "DNS configuration", "Setup admin dashboard and deploy workspace"],
    processAr: ["البحث عن النطاقات المتاحة وحجزها.", "تكوين إعدادات الـ DNS والحماية.", "تأسيس لوحة التحكم وإنشاء الحسابات وتدريب موظفيك."],
    faqEn: [{ q: "Why do I need corporate emails?", a: "Sending proposals from personal Gmail addresses looks unprofessional to B2B decision makers. Corporate emails build trust instantly." }],
    faqAr: [{ q: "لماذا أحتاج لبريد إلكتروني رسمي باسم شركتي؟", a: "إرسال عروض الأسعار والمقترحات من بريد مجاني يضعف الثقة أمام العملاء والمؤسسات. البريد الرسمي باسم شركتك يعزز الاحترافية فوراً." }]
  },
  "website-creation": {
    id: "website-creation",
    category: "identity-marketing",
    titleEn: "Website Creation",
    titleAr: "تصميم وتطوير المواقع الإلكترونية",
    taglineEn: "High-performance, premium custom responsive business websites.",
    taglineAr: "برمجة وتصميم المواقع التعريفية والتفاعلية الراقية للشركات.",
    descriptionEn: "We develop ultra-fast, premium corporate websites optimized for speed, mobile compatibility, SEO, and user interaction. Fully aligned with your visual branding and engineered for maximum conversion.",
    descriptionAr: "نقوم بتصميم وبرمجة مواقع الإنترنت المتميزة وفائقة السرعة للشركات والناشئين. نضمن توافقها الكامل مع الهواتف الذكية، تهيئتها لمحركات البحث (SEO)، وتقديم تجربة مستخدم سلسة تحقق أعلى معدل تحويل للعملاء والاتصالات.",
    whoItsForEn: "B2B and B2C enterprises seeking a premium digital home.",
    whoItsForAr: "الشركات والمصانع ومقدمي الخدمات الساعين لبناء واجهة رقمية مشرفة على الإنترنت.",
    whatWeHandleEn: ["UI/UX custom design, responsive frontend coding, search engine optimization (SEO), and fast deployment hosting setup."],
    whatWeHandleAr: ["تصميم واجهات المستخدم الفريدة، تطوير وبرمجة الواجهات المتوافقة والجوال، كتابة المحتوى، وتهيئة السيرفرات السريعة والاستضافة الآمنة."],
    requiredInfoEn: ["Company profile details, list of services, high-quality images, preferred references."],
    requiredInfoAr: ["البيانات التعريفية والخدمات", "الصور والمراجع المفضلة للتصميم البصري"],
    processEn: ["Wireframing", "UI/UX Visual Design", "Development & Coding", "SEO Optimization & Launch"],
    processAr: ["رسم المخطط الأولي للهيكل.", "تصميم واجهات الويب البصرية واعتمادها.", "التكويد والبرمجة وربط النماذج.", "الاختبار، تهيئة محركات البحث، والإطلاق."],
    faqEn: [{ q: "Will our website support bilingual Arabic/English layouts?", a: "Yes, we specialize in high-end, responsive bilingual (Arabic-English) website architectures with proper LTR/RTL rendering." }],
    faqAr: [{ q: "هل يدعم الموقع اللغتين العربية والإنجليزية؟", a: "نعم، نتميز ببناء مواقع ثنائية اللغة تدعم التبديل السلس بين العربية (RTL) والإنجليزية (LTR) مع مراعاة الهوامش والخطوط المخصصة لكل لغة." }]
  },
  "social-media": {
    id: "social-media",
    category: "identity-marketing",
    titleEn: "Social Media Setup & Management",
    titleAr: "تأسيس وإدارة منصات التواصل الاجتماعي",
    taglineEn: "Establish an active presence on Instagram, LinkedIn, and Facebook.",
    taglineAr: "إطلاق وتصميم صفحات التواصل وإدارة المحتوى باحترافية.",
    descriptionEn: "Engage your customers where they spend their time. We establish professional profiles on major channels, design uniform visual post templates matching your identity, and formulate localized content strategies.",
    descriptionAr: "تواصل مع عملائك وتفاعل معهم باستمرار. نقوم بتأسيس حسابات شركتك على المنصات المناصة (إنستجرام، لينكد إن، فيسبوك)، تصميم قوالب المنشورات الثابتة والمتحركة المتناسقة مع هويتك، وإعداد خطة المحتوى ونشره.",
    whoItsForEn: "Businesses seeking continuous social engagement and a modern digital footprint.",
    whoItsForAr: "الشركات الراغبة في الحفاظ على حضور نشط وجذاب وبناء مجتمع من المتابعين والعملاء المهتمين.",
    whatWeHandleEn: ["Profile layout design, customized post templates, content calendar generation, and basic community moderation."],
    whatWeHandleAr: ["تصميم الأغلفة والواجهات للصفحات، إعداد قوالب التصاميم (Templates)، كتابة المحتوى وابتكار أفكار المنشورات وجدولتها."],
    requiredInfoEn: ["Access permissions, target services to highlight, target audience interests."],
    requiredInfoAr: ["صلاحيات الحسابات، الخدمات والمنتجات التي سيتم التركيز عليها، طبيعة اهتمامات جمهورك."],
    processEn: ["Platform Audit", "Template Design", "Content Calendar Formulation", "Publishing"],
    processAr: ["دراسة المنافسين وتحديد الهوية المناسبة للحسابات.", "تصميم قوالب المنشورات.", "إعداد جدول المحتوى الشهري والاعتماد والبدء بالنشر."],
    faqEn: [{ q: "Do you create video reels?", a: "Yes, we can script, plan, and assist in creating vertical video content optimized for Instagram and TikTok." }],
    faqAr: [{ q: "هل تقومون بتصميم فيديوهات ريلز قصيرة؟", a: "نعم، نساعد في كتابة السيناريو وصياغة الأفكار وتصميم الفيديوهات الرأسية وتعديلها لتناسب إنستجرام ريلز وتيك توك." }]
  },
  "marketing-advertising": {
    id: "marketing-advertising",
    category: "identity-marketing",
    titleEn: "Marketing & Advertising Campaigns",
    titleAr: "الحملات الإعلانية والتسويقية الرقمية",
    taglineEn: "Targeted digital advertising to drive leads and customer conversions.",
    taglineAr: "إدارة الحملات الإعلانية الممولة لجلب العملاء والاتصالات والطلبات.",
    descriptionEn: "Don't just launch; grow fast. We design and execute targeted pay-per-click (PPC) campaigns on Google Ads, Meta Ads (Instagram/Facebook), and LinkedIn to bring verified, hot leads directly to your business sales pipeline.",
    descriptionAr: "لا تكتفِ بالتأسيس؛ ابدأ بجذب المبيعات فوراً. نقوم بتخطيط وإطلاق الحملات الإعلانية المدفوعة والممولة على محرك بحث جوجل، منصات ميتا (فيسبوك وإنستجرام)، ولينكد إن لجذب عملاء محتملين مهتمين بخدماتك بشكل مباشر.",
    whoItsForEn: "Businesses needing immediate leads, B2B conversions, and active service sales in Egypt.",
    whoItsForAr: "الشركات والمصانع ومقدمي الخدمات الباحثين عن زيادة فورية في المبيعات والطلبات الواردة واتصالات العملاء.",
    whatWeHandleEn: ["Ad copy creation, graphic design for banners, campaign targeting setup, budget optimization, and conversion tracking reports."],
    whatWeHandleAr: ["كتابة وصياغة الإعلانات الجذابة، تصميم صور الفيجوالز والفيديوهات الدعائية، استهداف الفئات بدقة، وإدارة وتحسين ميزانيات الإعلانات لتقليل التكلفة."],
    requiredInfoEn: ["Target budget, target geography, core competitive advantages."],
    requiredInfoAr: ["الميزانية التسويقية المتاحة، النطاق الجغرافي للاستهداف، الميزات التنافسية لعملك."],
    processEn: ["Keyword and audience research", "Ad assets design", "Launch & Daily optimization", "Monthly reporting"],
    processAr: ["تحليل الكلمات البحثية وتحديد الجماهير.", "تصميم وكتابة الإعلانات الدعائية.", "إطلاق الحملات وتعديلها يومياً لتحسين النتائج.", "تقديم تقرير شهري بالأداء والتكلفة."],
    faqEn: [{ q: "Which platform is best for B2B lead generation?", a: "For B2B services, Google Search Ads and LinkedIn Ads yield the highest quality, most intent-driven leads." }],
    faqAr: [{ q: "ما هي المنصة الأفضل لجلب عملاء للشركات والخدمات (B2B)؟", a: "لشركات الخدمات والمعاملات الثنائية، إعلانات بحث جوجل (Google Search Ads) وإعلانات لينكد إن (LinkedIn) هي الأكثر كفاءة وجلباً لعملاء ذوي جودة وقرار حقيقي." }]
  },
  "content-creation": {
    id: "content-creation",
    category: "identity-marketing",
    titleEn: "Content Creation",
    titleAr: "صناعة وكتابة المحتوى الإبداعي",
    taglineEn: "High-grade business profile writing, blogging, and video scripts.",
    taglineAr: "كتابة المحتوى الإبداعي والتعريفي للشركات والمواقع.",
    descriptionEn: "Content is king in the modern economy. We craft premium corporate profiles, search-engine-optimized blogs, professional emails, and copywriting for brochures that positions your firm as the ultimate industry expert.",
    descriptionAr: "المحتوى هو لسان حال شركتك والقوة الدافعة للثقة. نقوم بكتابة وصياغة الملفات التعريفية للشركات (Company Profiles) بدقة واحترافية، كتابة المقالات المهنية لمدونات المواقع المتوافقة مع محركات البحث، وتأليف النصوص الإعلانية والبريد الترويجي.",
    whoItsForEn: "Companies publishing booklets, company profiles, websites, or engaging in active email marketing.",
    whoItsForAr: "المؤسسات الراغبة في صياغة بروفايل الشركة (كتيب تعريفي)، أو تعبئة موقعها الإلكتروني بنصوص فخمة ومقنعة.",
    whatWeHandleEn: ["Company profile copywriting, blog article writing, email marketing newsletters, and graphic copywriting."],
    whatWeHandleAr: ["كتابة بروفايل الشركة باللغتين، كتابة المقالات، صياغة رسائل البريد الإلكتروني الإخبارية والتسويقية."],
    requiredInfoEn: ["Key milestones, historical context, specific features of products, brand tone of voice."],
    requiredInfoAr: ["القيم والأهداف والنبذة التاريخية للنشاط، والأسلوب المفضل للكتابة (رسمي، تفاعلي، إبداعي)."],
    processEn: ["Interview and briefing", "Drafting content sections", "Client proofing & revisions", "Final delivery"],
    processAr: ["مقابلة لجمع معلومات تفصيلية عن إنجازاتك وقيمك.", "صياغة الأقسام والمسودات.", "المراجعة والتعديل مع العميل.", "التسليم النهائي."],
    faqEn: [{ q: "Do you write in both Arabic and English?", a: "Yes, our native copywriting team produces outstanding, grammatically flawless content in both professional Arabic and English." }],
    faqAr: [{ q: "هل تتم الكتابة بكلا اللغتين؟", a: "نعم، يتم صياغة وكتابة المحتوى عبر كُتّاب مبدعين متخصصين باللغتين العربية والإنجليزية الفصحى وبشكل خالٍ من الأخطاء النحوية واللغوية تماماً." }]
  }
};
