export type Language = "en" | "ar";

export interface TranslationDictionary {
  // Navigation
  navHome: string;
  navAbout: string;
  navServices: string;
  navHowItWorks: string;
  navLocations: string;
  navContact: string;
  navCTA: string;
  
  // Slogans & Core Wording
  brandName: string;
  brandSlogan: string;
  brandDescription: string;
  tagline: string;
  
  // Hero & Welcome Page
  welcomeHeadline: string;
  welcomeSubheadline: string;
  exploreStartUp: string;
  scrollToExplore: string;
  homeHeroTitle1: string;
  homeHeroTitle2: string;
  homeHeroSub: string;
  
  // Journey Steps
  journeyTitle: string;
  journeySub: string;
  journeyStep1: string;
  journeyStep2: string;
  journeyStep3: string;
  journeyStep4: string;
  journeyStep5: string;
  journeyStep6: string;
  journeyDesc1: string;
  journeyDesc2: string;
  journeyDesc3: string;
  journeyDesc4: string;
  journeyDesc5: string;
  journeyDesc6: string;
  
  // What We Do
  whatWeDoTitle: string;
  whatWeDoSub: string;
  whatWeDoDesc: string;
  whatWeDoCard1Title: string;
  whatWeDoCard1Desc: string;
  whatWeDoCard2Title: string;
  whatWeDoCard2Desc: string;
  whatWeDoCard3Title: string;
  whatWeDoCard3Desc: string;

  // Services
  servicesTitle: string;
  servicesSub: string;
  viewDetails: string;
  startApplication: string;
  
  // How It Works
  howItWorksTitle: string;
  howItWorksSub: string;
  howStep1Title: string;
  howStep1Desc: string;
  howStep2Title: string;
  howStep2Desc: string;
  howStep3Title: string;
  howStep3Desc: string;
  howStep4Title: string;
  howStep4Desc: string;
  howStep5Title: string;
  howStep5Desc: string;
  
  // Quiz Section
  quizTitle: string;
  quizSubtitle: string;
  quizDescription: string;
  quizCTA: string;
  quizPrev: string;
  quizNext: string;
  quizRecommendTitle: string;
  quizRecommendDesc: string;
  quizRecommendCTA: string;
  
  // Locations
  locationsTitle: string;
  locationsSub: string;
  nasrCityTitle: string;
  nasrCityAddress: string;
  viewOnMap: string;
  fifthSettlementTitle: string;
  fifthSettlementSub: string;
  comingSoon: string;
  underConstruction: string;
  
  // Contact
  contactTitle: string;
  contactSub: string;
  contactFormTitle: string;
  fullNameLabel: string;
  phoneLabel: string;
  secondaryPhoneLabel: string;
  emailLabel: string;
  messageLabel: string;
  sendingBtn: string;
  sendBtn: string;
  contactSuccess: string;
  contactSuccessSub: string;
  
  // Wizard / Customer Form
  wizardTitle: string;
  wizardSub: string;
  stepOf: string;
  btnNext: string;
  btnBack: string;
  btnSubmit: string;
  btnSubmitting: string;
  summaryTitle: string;
  summarySub: string;
  editBtn: string;
  
  // Wizard Step Labels
  step1Title: string;
  step1Sub: string;
  step2Title: string;
  step2Sub: string;
  step3Title: string;
  step3Sub: string;
  step4Title: string;
  step4Sub: string;
  step5Title: string;
  step5Sub: string;
  step6Title: string;
  step6Sub: string;
  
  // Form placeholders & specific fields
  fieldName: string;
  fieldPhone: string;
  fieldSecondaryPhone: string;
  fieldEmail: string;
  fieldWhatsApp: string;
  fieldCompanyName: string;
  fieldIndustry: string;
  fieldBusinessType: string;
  fieldIsEstablished: string;
  fieldSpaceRequirement: string;
  fieldSpaceDetail: string;
  fieldBrandStyle: string;
  fieldBrandVision: string;
  fieldBrandElements: string;
  fieldAdditionalNotes: string;
  fieldPreferredContact: string;
  
  // Form options
  optYes: string;
  optNo: string;
  optNotSure: string;
  optPreferredPhone: string;
  optPreferredWhatsApp: string;
  optPreferredEmail: string;
  
  // About Page
  aboutTitle: string;
  aboutSub: string;
  aboutWhoWeAre: string;
  aboutWhoWeAreDesc: string;
  aboutMission: string;
  aboutMissionDesc: string;
  aboutVision: string;
  aboutVisionDesc: string;
  aboutWhyUs: string;
  aboutWhyUsDesc: string;
  
  // Form Success Page
  successTitle: string;
  successSub: string;
  successReqNo: string;
  successBackHome: string;
  successContactUs: string;
  successCallUs: string;
  successWhatsAppUs: string;
  
  // Footer
  footerSlogan: string;
  footerLinks: string;
  footerServices: string;
  footerContact: string;
  footerAllRights: string;
  
  // 404 Page
  notFoundTitle: string;
  notFoundDesc: string;

  // Admin CRM & Analytics
  admin: AdminTranslationDictionary;
}

export interface AdminTranslationDictionary {
  // Navigation
  navDashboard: string;
  navLeads: string;
  navOffices: string;
  navContacts: string;
  navAudits: string;
  navAdmins: string;
  navSettings: string;
  navAnalytics: string;
  navPublicSite: string;
  navSignOut: string;
  navCrmTitle: string;

  // Header / Topbar
  secureNode: string;
  lightMode: string;
  darkMode: string;

  // Statuses
  statusNew: string;
  statusContacted: string;
  statusInProgress: string;
  statusCompleted: string;
  statusCancelled: string;
  statusOnHold: string;

  // Priorities
  priorityLow: string;
  priorityNormal: string;
  priorityHigh: string;
  priorityUrgent: string;

  // Dashboard Overview
  operationsDashboard: string;
  myOperationsDesk: string;
  globalMetricsSub: string;
  myWorkloadSub: string;
  viewAllLeads: string;
  viewMyLeads: string;
  recentInquiries: string;
  auditStream: string;
  seeAllLeadsCount: string;
  noRequestsYet: string;
  noAuditsYet: string;

  // Table Headers & Actions
  requestId: string;
  company: string;
  contact: string;
  status: string;
  priority: string;
  action: string;
  manage: string;
  filter: string;
  search: string;
  export: string;
  save: string;
  cancel: string;
  delete: string;

  // Analytics
  analyticsTitle: string;
  analyticsSubtitle: string;
  commandMode: string;
  reportMode: string;
  range7d: string;
  range30d: string;
  range90d: string;
  customRange: string;
  from: string;
  to: string;
  apply: string;
  exportCsv: string;
  exportExcel: string;
  exportPdf: string;
  printPdf: string;
  previewReport: string;
  executiveReport: string;

  // KPI Tiles
  kpiTotalLeads: string;
  kpiCompletedRate: string;
  kpiPipeline: string;
  kpiAvgDays: string;
  kpiNewThisWeek: string;
  kpiHighUrgent: string;
  kpiUnassigned: string;
  kpiVsPriorPeriod: string;
  kpiNeedsTriage: string;
  kpiRequiresAttention: string;

  // Charts
  chartLeadVolume: string;
  chartLeadVolumeDesc: string;
  chartStatusFunnel: string;
  chartStatusFunnelDesc: string;
  chartSources: string;
  chartSourcesDesc: string;
  chartPriorityMatrix: string;
  chartPriorityMatrixDesc: string;
  chartIndustries: string;
  chartIndustriesDesc: string;
  chartAdminPerf: string;
  chartAdminPerfDesc: string;
  chartHeatmap: string;
  chartHeatmapDesc: string;
  chartCompletionTrend: string;
  chartCompletionTrendDesc: string;

  // Tables
  tableStaleLeads: string;
  tableStaleLeadsDesc: string;
  tableRecentWins: string;
  tableRecentWinsDesc: string;
  colDaysStuck: string;
  colAssignedTo: string;
  colCompletedBy: string;
  colCompletionDate: string;
  colAssignedTotal: string;
  colCompletedTotal: string;
  colAvgSpeed: string;
  colSuccessRate: string;

  // Heatmap Days
  sun: string;
  mon: string;
  tue: string;
  wed: string;
  thu: string;
  fri: string;
  sat: string;

  // Sources
  source6Step: string;
  sourceContact: string;

  // Lead Detail View
  callLead: string;
  whatsappLead: string;
  submittedOn: string;
  langPrefix: string;
  pipelineStatus: string;
  priorityTier: string;
  assignedSpecialist: string;
  unassigned: string;
  followUpSchedule: string;
  followUpDate: string;
  noFollowUp: string;
  scheduleFollowUp: string;
  followUpDueToday: string;
  followUpOverdue: string;
  followUpUpcoming: string;
  clearFollowUp: string;
  quickToday: string;
  quickTomorrow: string;
  quickIn3Days: string;
  quickIn1Week: string;
  deleteLead: string;
  deleteLeadConfirmTitle: string;
  deleteLeadConfirmDesc: string;
  customerProfile: string;
  fullName: string;
  primaryPhone: string;
  secondaryPhone: string;
  email: string;
  whatsapp: string;
  submissionOrigin: string;
  preferredChannel: string;
  businessEntity: string;
  companyName: string;
  industry: string;
  entityType: string;
  legallyEstablished: string;
  requestedServices: string;
  noServicesSelected: string;
  workspaceNeeds: string;
  spaceScale: string;
  workspaceNotes: string;
  brandRequirements: string;
  visualStyles: string;
  deliverablesNeeded: string;
  brandVision: string;
  additionalConsiderations: string;
  contactFormMessage: string;
  internalNotes: string;
  confidentialStaff: string;
  addNotePlaceholder: string;
  addNoteBtn: string;
  addingNote: string;
  noInternalNotes: string;
  addSectionNote: string;
  cancelSectionNote: string;
  sectionNotesCount: string;
  sectionNotePlaceholder: string;
  saveSectionNote: string;
  sectionNoteNotice: string;
  sectionLabels: {
    customerProfile: string;
    businessEntity: string;
    services: string;
    workspace: string;
    brand: string;
    additional: string;
  };
  auditHistory: string;
  noAuditHistory: string;
  notSpecified: string;
  noNotesProvided: string;
  noneSelected: string;
  backToLeads: string;
  duplicateNumber: string;
  duplicateAlertTitle: string;
  duplicateAlertDesc: string;
  otherMatchingLeads: string;
  viewLead: string;
  notifications: string;
  notificationsTitle: string;
  markAllRead: string;
  noNotifications: string;
  unreadOnly: string;
  allNotifications: string;
  notificationAudit: string;
  deleteNotification: string;
  deleteReadNotifications: string;
  deleteAllReadSuccess: string;
  liveSync: string;
  liveSyncActive: string;
  newLeadNotification: string;
  leadAssignedNotification: string;
  statusChangedNotification: string;
  priorityChangedNotification: string;
  noteAddedNotification: string;
  followUpNotification: string;
}

export const translations: Record<Language, TranslationDictionary> = {
  en: {
    navHome: "Home",
    navAbout: "About Us",
    navServices: "Services",
    navHowItWorks: "How It Works",
    navLocations: "Locations",
    navContact: "Contact Us",
    navCTA: "START YOUR BUSINESS",
    
    brandName: "ENTERPRISE CRM",
    brandSlogan: "INTELLIGENT CRM & PIPELINE PLATFORM.",
    brandDescription: "From business establishment and tax registration to workspace, business address, and digital identity—ENTERPRISE CRM provides the enterprise operational infrastructure you need.",
    tagline: "INTELLIGENT CRM & PIPELINE PLATFORM.",
    
    welcomeHeadline: "ENTERPRISE CRM",
    welcomeSubheadline: "ENTERPRISE LEADS & OPERATIONS PLATFORM.",
    exploreStartUp: "EXPLORE THE PLATFORM",
    scrollToExplore: "SCROLL TO EXPLORE",
    
    homeHeroTitle1: "SCALE YOUR BUSINESS.",
    homeHeroTitle2: "WE BUILD THE FOUNDATION.",
    homeHeroSub: "From business establishment and tax registration to workspace, business address and identity, ENTERPRISE CRM provides the infrastructure you need to turn your business idea into an operating business.",
    
    journeyTitle: "THE ENTERPRISE JOURNEY",
    journeySub: "The core path every enterprise travels, fully supported at every milestone.",
    journeyStep1: "IDEA",
    journeyStep2: "LEGAL & TAX SETUP",
    journeyStep3: "BUSINESS ADDRESS",
    journeyStep4: "CONTRACT & SPACE",
    journeyStep5: "BUSINESS IDENTITY",
    journeyStep6: "READY TO OPERATE",
    journeyDesc1: "You have a vision. We analyze the legal structure best suited for your goals.",
    journeyDesc2: "We handle your commercial registry, tax card, VAT, and electronic invoices.",
    journeyDesc3: "Obtain a high-end corporate address in prime business hubs to establish trust.",
    journeyDesc4: "Secure virtual office, hot desks, or private spaces with compliant contracts.",
    journeyDesc5: "Our branding team designs your premium logo, website, and visual footprint.",
    journeyDesc6: "Your business is fully operational, registered, housed, and visible. Go live!",
    
    whatWeDoTitle: "EVERYTHING YOU NEED TO OPERATE",
    whatWeDoSub: "ONE COMPLETE PARTNER",
    whatWeDoDesc: "Our platform is not just an administrative service. We are a hybrid enterprise operations suite, businesssetup agency, co-working center, and digital branding house. We combine all fundamental business services in one place.",
    whatWeDoCard1Title: "Corporate Setup & Legal",
    whatWeDoCard1Desc: "Comprehensive company establishment, official commercial registries, tax files, cards, and tax planning.",
    whatWeDoCard2Title: "Premium Business Address",
    whatWeDoCard2Desc: "Prestigious corporate registration address, virtual offices, physical desk spaces, and administrative support.",
    whatWeDoCard3Title: "Branding & Digital Presence",
    whatWeDoCard3Desc: "Tailored brand identity creation, logo design, professional websites, social media, and digital marketing setups.",

    servicesTitle: "OUR SERVICES",
    servicesSub: "Explore our modular, professional-grade services. Custom-tailored to accelerate your launch in the Egyptian market.",
    viewDetails: "View Details",
    startApplication: "Start Your Application",
    
    howItWorksTitle: "HOW IT WORKS",
    howItWorksSub: "A seamless, 5-step process designed for modern entrepreneurs and B2B leaders.",
    howStep1Title: "01. Tell Us About Your Business",
    howStep1Desc: "Complete our quick interactive quiz or complete the comprehensive digital setup form detailing your company's core vision.",
    howStep2Title: "02. Choose What You Need",
    howStep2Desc: "Select modules from Tax & Compliance, Setup, Workspace, or Marketing. We customize a startup package based on your request.",
    howStep3Title: "03. Expert Review & Consultation",
    howStep3Desc: "Our dedicated legal, real estate, and marketing specialists analyze your project and connect with you to refine the blueprint.",
    howStep4Title: "04. We Prepare Your Setup",
    howStep4Desc: "We draft legal files, register your business, issue your tax card, secure your workspace contract, and build your digital assets.",
    howStep5Title: "05. Your Business is Operational",
    howStep5Desc: "Receive your official documents, physical keys, and brand assets. Your enterprise is fully compliant and ready to start trading.",
    
    quizTitle: "NOT SURE WHERE TO START?",
    quizSubtitle: "LET OUR PLATFORM GUIDE YOU.",
    quizDescription: "Answer a few basic questions about your business, and our system will generate a custom infrastructure plan recommended for your legal and spatial compliance.",
    quizCTA: "START THE QUIZ",
    quizPrev: "Back",
    quizNext: "Next",
    quizRecommendTitle: "YOUR RECOMMENDED ACTION PLAN",
    quizRecommendDesc: "Based on your inputs, we recommend securing the following setup blocks to start your operation safely and successfully in Egypt:",
    quizRecommendCTA: "PROCEED TO SETUP ASSISTANT",
    
    locationsTitle: "OUR LOCATIONS",
    locationsSub: "Establish your corporate headquarters in Egypt's most prestigious commercial districts.",
    nasrCityTitle: "CENTRAL BUSINESS DISTRICT (HQ)",
    nasrCityAddress: "Financial & Business Center, Cairo, Egypt",
    viewOnMap: "VIEW ON GOOGLE MAPS",
    fifthSettlementTitle: "FIFTH SETTLEMENT",
    fifthSettlementSub: "NEW BRANCH — COMING SOON",
    comingSoon: "COMING SOON",
    underConstruction: "UNDER CONSTRUCTION",
    
    contactTitle: "GET IN TOUCH",
    contactSub: "Have questions? Our business setup consultants are ready to assist you. Call, WhatsApp, or send us a secure message.",
    contactFormTitle: "Send a Message",
    fullNameLabel: "Full Name *",
    phoneLabel: "Phone Number *",
    secondaryPhoneLabel: "Secondary Phone (Optional)",
    emailLabel: "Email Address",
    messageLabel: "How Can We Help You? *",
    sendingBtn: "Sending Message...",
    sendBtn: "SEND MESSAGE",
    contactSuccess: "MESSAGE RECEIVED",
    contactSuccessSub: "Thank you. Our business support team has received your message and will contact you shortly.",
    
    wizardTitle: "LET'S BUILD YOUR BUSINESS",
    wizardSub: "Launch your business in Egypt with a premium, multi-step digital setup assistant.",
    stepOf: "Step",
    btnNext: "NEXT",
    btnBack: "BACK",
    btnSubmit: "SUBMIT REQUEST",
    btnSubmitting: "SUBMITTING...",
    summaryTitle: "REVIEW YOUR INFRASTRUCTURE PLAN",
    summarySub: "Please review all entered details before launching your official request. Our team will prepare your setup files upon review.",
    editBtn: "Edit Step",
    
    step1Title: "Step 01: About You",
    step1Sub: "Provide your primary contact information for communication.",
    step2Title: "Step 02: Your Business",
    step2Sub: "Tell us about your company and current establishment status.",
    step3Title: "Step 03: What Do You Need?",
    step3Sub: "Select all the corporate foundation services you wish to activate.",
    step4Title: "Step 04: Space Requirements",
    step4Sub: "Define your physical or virtual workspace and headquarter needs.",
    step5Title: "Step 05: Brand & Digital Identity",
    step5Sub: "Choose the design style and brand elements to launch your market presence.",
    step6Title: "Step 06: Final Review",
    step6Sub: "Double-check your business registration summary before secure submission.",
    
    fieldName: "Full Name *",
    fieldPhone: "Phone Number *",
    fieldSecondaryPhone: "Secondary Phone Number (Optional)",
    fieldEmail: "Email Address",
    fieldWhatsApp: "WhatsApp Number (Optional)",
    fieldCompanyName: "Company Name *",
    fieldIndustry: "Industry / Sector *",
    fieldBusinessType: "Business Type / Legal Structure *",
    fieldIsEstablished: "Is the business already legally established?",
    fieldSpaceRequirement: "How much office space or support does your business need?",
    fieldSpaceDetail: "Tell us more about your workspace and meeting requirements",
    fieldBrandStyle: "What brand style best communicates your corporate vision?",
    fieldBrandVision: "Describe your brand vision and design expectations",
    fieldBrandElements: "What digital and branding elements should we build?",
    fieldAdditionalNotes: "Is there anything else our legal or real estate team should know?",
    fieldPreferredContact: "Preferred Contact Method",
    
    optYes: "Yes, fully established",
    optNo: "No, starting brand new",
    optNotSure: "I'm not sure / Need advice",
    optPreferredPhone: "Direct Call",
    optPreferredWhatsApp: "WhatsApp Chat",
    optPreferredEmail: "Email Correspondence",
    
    aboutTitle: "ABOUT OUR PLATFORM",
    aboutSub: "We build the official business infrastructure required for entrepreneurs and B2B leaders to operate and scale.",
    aboutWhoWeAre: "WHO WE ARE",
    aboutWhoWeAreDesc: "ENTERPRISE CRM is a premium, multi-service corporate foundation platform based in Cairo, Egypt. Founded to streamline the complex business launch process, we serve as a comprehensive physical and digital infrastructure partner. Rather than forcing founders to coordinate separately with lawyers, real estate brokers, accountants, and creative design studios, we gather every single foundational asset in one unified platform.",
    aboutMission: "OUR MISSION",
    aboutMissionDesc: "To empower local and international businesses in Egypt by delivering robust legal setup, prime corporate addresses, fully compliant workspaces, and modern brand identities, allowing founders to focus purely on their core product and growth.",
    aboutVision: "OUR VISION",
    aboutVisionDesc: "To become the absolute standard for corporate launchpad infrastructure in the MENA region, bridging the gap between innovative business ideas and flawless, institutional-grade commercial execution.",
    aboutWhyUs: "WHY CHOOSE US",
    aboutWhyUsDesc: "We provide high-speed execution, deep compliance knowledge of Egyptian tax and commercial laws, premium executive spaces in Cairo, and top-tier branding. One contract, one partner, infinite capabilities.",
    
    successTitle: "REQUEST RECEIVED SUCCESSFULLY",
    successSub: "Thank you. Our executive advisory board is already analyzing your infrastructure blueprint. We will coordinate with you via your preferred channel within 24 business hours.",
    successReqNo: "Your Custom Request Reference Number:",
    successBackHome: "BACK TO HOME",
    successContactUs: "CONTACT CONSULTANT",
    successCallUs: "CALL US NOW",
    successWhatsAppUs: "WHATSAPP US",
    
    footerSlogan: "BUILD YOUR BUSINESS. WE BUILD THE FOUNDATION.",
    footerLinks: "QUICK LINKS",
    footerServices: "OUR SERVICE SECTORS",
    footerContact: "CONTACT INFO",
    footerAllRights: "© 2026 ENTERPRISE CRM. All rights reserved. Created for premium Egyptian enterprises.",
    
    notFoundTitle: "PAGE NOT FOUND",
    notFoundDesc: "It looks like this business path doesn't exist. Let's redirect you to the main foundation route.",

    admin: {
      navDashboard: "Dashboard",
      navLeads: "Property Leads",
      navOffices: "Developers & Units",
      navContacts: "Buyer Inquiries",
      navAudits: "Audit Trail",
      navAdmins: "Brokers & Roles",
      navSettings: "System Settings",
      navAnalytics: "BI Analytics",
      navPublicSite: "View Launchpad",
      navSignOut: "Sign Out",
      navCrmTitle: "Real Estate ERP",

      secureNode: "QBD CRM • Secure Node",
      lightMode: "Switch to Light Mode",
      darkMode: "Switch to Dark Mode",

      statusNew: "Fresh Lead",
      statusContacted: "Call Back",
      statusInProgress: "Meeting / Viewing",
      statusCompleted: "Done Deal",
      statusCancelled: "Cancellation",
      statusOnHold: "Hold On",

      priorityLow: "Low",
      priorityNormal: "Normal",
      priorityHigh: "High",
      priorityUrgent: "Urgent",

      operationsDashboard: "Real Estate Sales Dashboard",
      myOperationsDesk: "My Brokerage Desk",
      globalMetricsSub: "Live property inquiries, site visits, reservations & closed deals",
      myWorkloadSub: "Assigned buyers, scheduled viewings & deal follow-ups",
      viewAllLeads: "View All Leads",
      viewMyLeads: "View My Leads",
      recentInquiries: "Recent Property Buyer Inquiries",
      auditStream: "Activity & Audit Stream",
      seeAllLeadsCount: "See all property leads",
      noRequestsYet: "No property inquiries recorded yet. Incoming buyer leads will appear here immediately.",
      noAuditsYet: "No activity records yet.",

      requestId: "Lead ID",
      company: "Project / Compound",
      contact: "Buyer Contact",
      status: "Status",
      priority: "Priority",
      action: "Action",
      manage: "Manage",
      filter: "Filter",
      search: "Search",
      export: "Export",
      save: "Save",
      cancel: "Cancel",
      delete: "Delete",

      analyticsTitle: "Analytics Command Center",
      analyticsSubtitle: "Lead conversion, time to close and sales team performance",
      commandMode: "Command Mode",
      reportMode: "Report Mode",
      range7d: "7 Days",
      range30d: "30 Days",
      range90d: "90 Days",
      customRange: "Custom",
      from: "From",
      to: "To",
      apply: "Apply",
      exportCsv: "Export CSV",
      exportExcel: "Export Excel (.xlsx)",
      exportPdf: "Export as PDF",
      printPdf: "Print / Save PDF",
      previewReport: "Executive Report",
      executiveReport: "ENTERPRISE CRM Executive Analytics & Client Leads Report",

      kpiTotalLeads: "Total Leads",
      kpiCompletedRate: "Completed Rate",
      kpiPipeline: "Active Pipeline",
      kpiAvgDays: "Avg. Days to Close",
      kpiNewThisWeek: "New This Week",
      kpiHighUrgent: "High / Urgent %",
      kpiUnassigned: "Unassigned Leads",
      kpiVsPriorPeriod: "vs prior period",
      kpiNeedsTriage: "Needs triage",
      kpiRequiresAttention: "Requires immediate attention",

      chartLeadVolume: "Lead Volume Over Time",
      chartLeadVolumeDesc: "Daily intake trajectory vs completed milestone leads",
      chartStatusFunnel: "Lead Progression Funnel",
      chartStatusFunnelDesc: "Conversion drop-off across CRM pipeline stages",
      chartSources: "Lead Acquisition Channels",
      chartSourcesDesc: "Traffic source breakdown of incoming submissions",
      chartPriorityMatrix: "Priority vs Status Matrix",
      chartPriorityMatrixDesc: "Cross-distribution of request urgency across operational stages",
      chartIndustries: "Top Business Industries",
      chartIndustriesDesc: "Most frequent company sectors applying for setup",
      chartAdminPerf: "Admin Workload & Performance",
      chartAdminPerfDesc: "Lead completion count and turnaround velocity per team member",
      chartHeatmap: "Weekly Intake Heatmap",
      chartHeatmapDesc: "Submission intensity by day-of-week and Cairo local hour",
      chartCompletionTrend: "Completion vs Cancellation Velocity",
      chartCompletionTrendDesc: "Net positive outcome ratio over selected timeline",

      tableStaleLeads: "Stale Leads Alert",
      tableStaleLeadsDesc: "Leads with no status or note activity for 7+ days",
      tableRecentWins: "Recent Closed Deals",
      tableRecentWinsDesc: "Last completed client company setups and incorporations",
      colDaysStuck: "Days Inactive",
      colAssignedTo: "Assigned To",
      colCompletedBy: "Completed By",
      colCompletionDate: "Completed Date",
      colAssignedTotal: "Total Assigned",
      colCompletedTotal: "Closed",
      colAvgSpeed: "Avg. Speed",
      colSuccessRate: "Success Rate",

      sun: "Sun",
      mon: "Mon",
      tue: "Tue",
      wed: "Wed",
      thu: "Thu",
      fri: "Fri",
      sat: "Sat",

      source6Step: "6-Step Guided Wizard",
      sourceContact: "Contact Inquiry Form",

      callLead: "Call",
      whatsappLead: "WhatsApp Lead",
      submittedOn: "Submitted on",
      langPrefix: "Lang",
      pipelineStatus: "Pipeline Status",
      priorityTier: "Priority Tier",
      assignedSpecialist: "Assigned Specialist",
      unassigned: "Unassigned",
      followUpSchedule: "Follow-Up Schedule",
      followUpDate: "Follow-up Date",
      noFollowUp: "No follow-up set",
      scheduleFollowUp: "Schedule Follow-up",
      followUpDueToday: "Due Today",
      followUpOverdue: "Overdue",
      followUpUpcoming: "Upcoming",
      clearFollowUp: "Clear",
      quickToday: "Today",
      quickTomorrow: "Tomorrow",
      quickIn3Days: "In 3 Days",
      quickIn1Week: "In 1 Week",
      deleteLead: "Delete Lead",
      deleteLeadConfirmTitle: "Permanently Delete Lead",
      deleteLeadConfirmDesc: "Are you sure you want to delete this business setup request? This will remove all associated internal notes and activity audit logs.",
      customerProfile: "Buyer Contact Profile",
      fullName: "Buyer Name",
      primaryPhone: "Primary Phone",
      secondaryPhone: "Secondary Phone",
      email: "Email",
      whatsapp: "WhatsApp",
      submissionOrigin: "Lead Channel",
      preferredChannel: "Preferred Channel",
      businessEntity: "Property & Compound Interest",
      companyName: "Target Project / Compound",
      industry: "Property Type",
      entityType: "Purchase Purpose",
      legallyEstablished: "Cash / Mortgage Ready",
      requestedServices: "Payment Plan & Amenities",
      noServicesSelected: "No preferences selected",
      workspaceNeeds: "Unit Specs & Area Requirements",
      spaceScale: "Area & Bedrooms",
      workspaceNotes: "Unit & Floor Preferences",
      brandRequirements: "Budget & Location Preferences",
      visualStyles: "Preferred Zones",
      deliverablesNeeded: "Viewing & Finishing Needs",
      brandVision: "Budget & Delivery Timeline",
      additionalConsiderations: "Buyer Additional Notes",
      contactFormMessage: "Buyer Inquiry Message",
      internalNotes: "Broker Call & Viewing Notes",
      confidentialStaff: "Confidential • Brokers Only",
      addNotePlaceholder: "Log call outcome (Call Back, No Answer, Site Visit feedback, unit offer)...",
      addNoteBtn: "Add Note",
      addingNote: "Adding...",
      noInternalNotes: "No call or viewing notes yet. Add one above to keep the sales team synced.",
      addSectionNote: "Add Note / Correction",
      cancelSectionNote: "Cancel",
      sectionNotesCount: "Section Notes & Corrections",
      sectionNotePlaceholder: "Note a buyer preference update or call detail...",
      saveSectionNote: "Save Note",
      sectionNoteNotice: "Original inquiry remains intact. Notes are internal to brokerage staff.",
      sectionLabels: {
        customerProfile: "Buyer Contact Profile",
        businessEntity: "Project & Property Type",
        services: "Payment Plan & Amenities",
        workspace: "Unit Area & Specs",
        brand: "Budget & Preferred Zones",
        additional: "Viewing Notes / Inquiry",
      },
      auditHistory: "Audit & Activity History",
      noAuditHistory: "No activity logged yet.",
      notSpecified: "Not specified",
      noNotesProvided: "No notes provided",
      noneSelected: "None selected",
      backToLeads: "Return to Leads",
      duplicateNumber: "Duplicated Number",
      duplicateAlertTitle: "Duplicate Phone Number Detected",
      duplicateAlertDesc: "This client's phone number is associated with {count} other lead(s) in the CRM.",
      otherMatchingLeads: "Matching Leads",
      viewLead: "View Lead",
      notifications: "Notifications",
      notificationsTitle: "Notification Center",
      markAllRead: "Mark all as read",
      noNotifications: "No notifications yet",
      unreadOnly: "Unread",
      allNotifications: "All",
      notificationAudit: "Audit Trail",
      deleteNotification: "Delete notification",
      deleteReadNotifications: "Clear read",
      deleteAllReadSuccess: "Read notifications cleared",
      liveSync: "Live Sync",
      liveSyncActive: "Real-time updates active",
      newLeadNotification: "New Lead Created",
      leadAssignedNotification: "Lead Assigned",
      statusChangedNotification: "Status Updated",
      priorityChangedNotification: "Priority Updated",
      noteAddedNotification: "New Note Added",
      followUpNotification: "Follow-up Reminder",
    }
  },
  ar: {
    navHome: "الرئيسية",
    navAbout: "من نحن",
    navServices: "الخدمات",
    navHowItWorks: "كيف نعمل",
    navLocations: "فروعنا",
    navContact: "اتصل بنا",
    navCTA: "ابدأ شركتك الآن",
    
    brandName: "ENTERPRISE CRM",
    brandSlogan: "ابنِ عملك. نحن نبني الأساس.",
    brandDescription: "من تأسيس الشركات والتسجيل الضريبي إلى مساحات العمل والعناوين التجارية المعتمدة والهوية الرقمية المتكاملة - نوفر لك البنية التحتية المهنية التي تحتاجها للتشغيل.",
    tagline: "ابنِ عملك. نحن نبني الأساس.",
    
    welcomeHeadline: "ENTERPRISE CRM",
    welcomeSubheadline: "منظومة إدارة العملاء والعمليات المؤسسية.",
    exploreStartUp: "استكشف المنصة",
    scrollToExplore: "اسحب للاستكشاف",
    
    homeHeroTitle1: "ابدأ عملك التجاري.",
    homeHeroTitle2: "ونحن نبني لك الأساس.",
    homeHeroSub: "من التأسيس القانوني واستخراج السجل التجاري والبطاقة الضريبية، إلى توفير عنوان مقر الشركة، مكاتب العمل، والهوية البصرية؛ تمنحك منصتنا البنية التحتية الكاملة لتحويل فكرتك إلى نشاط يعمل على أرض الواقع.",
    
    journeyTitle: "رحلة تأسيس الشركة والنمو",
    journeySub: "المسار الأساسي لكل شركة ومؤسسة، ندعمه خطوة بخطوة حتى التشغيل الفعلي.",
    journeyStep1: "الفكرة",
    journeyStep2: "التأسيس والضرائب",
    journeyStep3: "العنوان التجاري",
    journeyStep4: "العقود ومساحة العمل",
    journeyStep5: "الهوية التجارية",
    journeyStep6: "جاهز للتشغيل",
    journeyDesc1: "لديك رؤية وهدف. نحن نقوم بتحليل الهيكل القانوني الأنسب لتطلعاتك.",
    journeyDesc2: "نستخرج السجل التجاري، البطاقة الضريبية، شهادة القيمة المضافة، والتسجيل في الفاتورة الإلكترونية.",
    journeyDesc3: "احصل على عنوان رسمي مرموق لشركتك في أرقى المناطق التجارية لبناء الثقة.",
    journeyDesc4: "نوفر عقوداً قانونية متوافقة، مكاتب افتراضية، مكاتب مشتركة، أو غرف عمل خاصة.",
    journeyDesc5: "يصمم فريقنا الإبداعي شعارك البصري، موقعك الإلكتروني، وحضورك الرقمي الفاخر.",
    journeyDesc6: "شركتك الآن مرخصة، مسجلة، لها مقر رسمي، وهوية واضحة. انطلق في السوق!",
    
    whatWeDoTitle: "كل ما تحتاجه لبدء التشغيل في مكان واحد",
    whatWeDoSub: "شريكك المتكامل للبنية التحتية",
    whatWeDoDesc: "منصتنا توفر دمجاً فريداً بين خدمات تأسيس الشركات، مركز لخدمات المكاتب والعمل المشترك، وإدارة الهوية الرقمية والبراندينج. نجمع لك كل الخدمات الأساسية تحت سقف واحد.",
    whatWeDoCard1Title: "تأسيس الشركات والخدمات القانونية",
    whatWeDoCard1Desc: "تأسيس شامل للشركات بجميع أنواعها، استخراج السجلات التجارية، البطاقات الضريبية، والتخطيط الضريبي المتكامل.",
    whatWeDoCard2Title: "العناوين التجارية والمكاتب",
    whatWeDoCard2Desc: "عنوان رسمي لتسجيل الشركات، مكاتب افتراضية، مساحات عمل فعلية مجهزة، ودعم إداري متكامل لاستقبال البريد والمكالمات.",
    whatWeDoCard3Title: "الهوية التجارية والتسويق الرقمي",
    whatWeDoCard3Desc: "تصميم الهوية البصرية، الشعارات، المواقع الإلكترونية الاحترافية، إدارة شبكات التواصل الاجتماعي، والحملات الإعلانية.",

    servicesTitle: "خدماتنا الاحترافية",
    servicesSub: "اكتشف باقة خدماتنا المتكاملة، المصممة خصيصاً لتسريع انطلاقتك في السوق المصري بأعلى مستويات الموثوقية.",
    viewDetails: "عرض التفاصيل",
    startApplication: "ابدأ تقديم طلبك",
    
    howItWorksTitle: "كيف نعمل",
    howItWorksSub: "منظومة عمل سلسة من 5 خطوات مصممة لتلبية احتياجات رواد الأعمال والشركات المعاصرة.",
    howStep1Title: "01. أخبرنا عن طبيعة نشاطك",
    howStep1Desc: "ابدأ بالإجابة على أسئلة الاختبار التفاعلي السريع أو املأ نموذج المساعد الرقمي الشامل لتوضيح رؤيتك.",
    howStep2Title: "02. اختر الخدمات المطلوبة",
    howStep2Desc: "حدد الوحدات والخدمات التي تحتاجها في مجالات الضرائب، التأسيس، مساحات العمل، أو التسويق لتفصيل الباقة المناسبة لك.",
    howStep3Title: "03. المراجعة والاستشارة المهنية",
    howStep3Desc: "يقوم مستشارونا القانونيون والإداريون بدراسة طلبك والتواصل معك لتأكيد التفاصيل وتعديل المخطط.",
    howStep4Title: "04. إعداد وتجهيز المستندات والأصول",
    howStep4Desc: "نقوم بصياغة العقود وتأسيس الشركة واستخراج الأوراق الضريبية وتجهيز مساحة العمل وبناء هوية شركتك الرقمية.",
    howStep5Title: "05. شركتك جاهزة للانطلاق الفعلي",
    howStep5Desc: "تستلم كافة مستنداتك الرسمية، مفاتيح مقر عملك، وأصول هويتك البصرية لتصبح شركتك جاهزة لبدء المعاملات التجارية فوراً.",
    
    quizTitle: "هل أنت متردد من أين تبدأ؟",
    quizSubtitle: "دع مستشارينا يرشدونك.",
    quizDescription: "أجب عن بضعة أسئلة بسيطة حول طبيعة نشاطك، وسيقوم نظامنا التفاعلي بإنشاء خطة بنية تحتية مخصصة وموصى بها لشركتك قانونياً وعملياً.",
    quizCTA: "ابدأ الاختبار الآن",
    quizPrev: "السابق",
    quizNext: "التالي",
    quizRecommendTitle: "خطة التأسيس الموصى بها لشركتك",
    quizRecommendDesc: "بناءً على إجاباتك، نوصي بالحصول على حزم الخدمات التالية لتأسيس نشاطك بشكل قانوني وآمن وبدء التشغيل بنجاح في مصر:",
    quizRecommendCTA: "الانتقال إلى نموذج التأسيس وتأكيد الطلب",
    
    locationsTitle: "فروعنا ومقراتنا",
    locationsSub: "أسس المقر الرئيسي لشركتك في أرقى المناطق التجارية بمصر.",
    nasrCityTitle: "حي المال والأعمال (المقر الرئيسي)",
    nasrCityAddress: "المركز الإداري للأعمال، القاهرة، مصر",
    viewOnMap: "عرض على الخريطة",
    fifthSettlementTitle: "فرع التجمع الخامس",
    fifthSettlementSub: "فرع جديد — قريباً",
    comingSoon: "قريباً",
    underConstruction: "قيد الإنشاء والتجهيز",
    
    contactTitle: "تواصل معنا",
    contactSub: "هل لديك أي استفسارات؟ مستشارو تأسيس الشركات لدينا جاهزون لمساعدتك. اتصل بنا، تواصل عبر الواتساب، أو أرسل رسالة آمنة.",
    contactFormTitle: "إرسال رسالة مباشرة",
    fullNameLabel: "الاسم الكامل *",
    phoneLabel: "رقم الهاتف *",
    secondaryPhoneLabel: "رقم هاتف إضافي (اختياري)",
    emailLabel: "البريد الإلكتروني",
    messageLabel: "كيف يمكننا مساعدتك؟ *",
    sendingBtn: "جاري إرسال الرسالة...",
    sendBtn: "إرسال الرسالة",
    contactSuccess: "تم استلام رسالتك بنجاح",
    contactSuccessSub: "نشكرك على تواصلك. سيقوم فريق الدعم الإداري لدينا بمراجعة رسالتك والتواصل معك في أقرب وقت ممكن.",
    
    wizardTitle: "دعنا نبني شركتك سوياً",
    wizardSub: "انطلق بمشروعك في مصر عبر نموذج مساعد التأسيس الرقمي المبتكر والمتعدد الخطوات.",
    stepOf: "الخطوة",
    btnNext: "التالي",
    btnBack: "السابق",
    btnSubmit: "إرسال طلب التأسيس",
    btnSubmitting: "جاري الإرسال...",
    summaryTitle: "مراجعة خطة البنية التحتية لشركتك",
    summarySub: "يرجى مراجعة كافة التفاصيل والبيانات المدخلة بعناية قبل الإرسال. سيقوم فريقنا بالبدء الفوري في صياغة الملفات فور تلقي طلبك.",
    editBtn: "تعديل الخطوة",
    
    step1Title: "الخطوة الأولى: بيانات التواصل",
    step1Sub: "أدخل معلومات الاتصال الأساسية للتواصل المباشر معك.",
    step2Title: "الخطوة الثانية: تفاصيل النشاط",
    step2Sub: "أخبرنا عن شركتك وحالتها القانونية الحالية في السوق.",
    step3Title: "الخطوة الثالثة: ما هي احتياجاتك؟",
    step3Sub: "اختر كافة الخدمات التي ترغب في تفعيلها لشركتك.",
    step4Title: "الخطوة الرابعة: مساحات العمل والمقر",
    step4Sub: "حدد احتياجاتك من المكاتب والاجتماعات والعناوين المعتمدة.",
    step5Title: "الخطوة الخامسة: الهوية البصرية والتسويق",
    step5Sub: "اختر الأسلوب الفني والعناصر البصرية لتأسيس حضورك في السوق.",
    step6Title: "الخطوة السادسة: المراجعة النهائية",
    step6Sub: "تحقق من ملخص طلب تسجيل وتأسيس شركتك قبل الإرسال الآمن.",
    
    fieldName: "الاسم الكامل *",
    fieldPhone: "رقم الهاتف *",
    fieldSecondaryPhone: "رقم هاتف إضافي (اختياري)",
    fieldEmail: "البريد الإلكتروني",
    fieldWhatsApp: "رقم الواتساب (اختياري)",
    fieldCompanyName: "اسم الشركة / النشاط المقترح *",
    fieldIndustry: "قطاع العمل / الصناعة *",
    fieldBusinessType: "نوع الشركة / الشكل القانوني *",
    fieldIsEstablished: "هل الشركة مؤسسة قانوناً بالفعل ولها أوراق رسمية؟",
    fieldSpaceRequirement: "ما هي طبيعة مساحة العمل أو الدعم المقري الذي تحتاجه؟",
    fieldSpaceDetail: "أخبرنا بمزيد من التفاصيل حول متطلبات مكتبك واجتماعاتك",
    fieldBrandStyle: "ما هو الأسلوب الفني الأنسب للتعبير عن هوية شركتك البصرية؟",
    fieldBrandVision: "صِف لنا رؤيتك لتصميم الشعار والهوية والتطلعات الإبداعية",
    fieldBrandElements: "ما هي العناصر والخدمات الرقمية التي ترغب في أن نقوم ببنائها؟",
    fieldAdditionalNotes: "هل هناك أي تفاصيل أخرى تود إطلاع فريقنا القانوني أو العقاري عليها؟",
    fieldPreferredContact: "طريقة التواصل المفضلة لديك",
    
    optYes: "نعم، مؤسسة قانوناً بالفعل ولها أوراق",
    optNo: "لا، نبدأ نشاطاً جديداً بالكامل",
    optNotSure: "لست متأكداً / أحتاج إلى استشارة قانونية",
    optPreferredPhone: "اتصال هاتفي مباشر",
    optPreferredWhatsApp: "محادثة عبر الواتساب",
    optPreferredEmail: "مراسلة بالبريد الإلكتروني",
    
    aboutTitle: "عن المنصة",
    aboutSub: "نحن نبني البنية التحتية القانونية والمكانية والرقمية اللازمة لتمكين الشركات ورواد الأعمال من التشغيل والنمو الفعلي.",
    aboutWhoWeAre: "من نحن",
    aboutWhoWeAreDesc: "منصتنا المؤسسية ENTERPRISE CRM هي بوابة الأعمال والخدمات المؤسسية المتطورة في القاهرة، مصر. تأسست المنصة لتبسيط المعاملات وتذليل صعوبات التأسيس وتكامل الخدمات لرواد الأعمال. بدلاً من تشتيت وقت المؤسسين بين المحامين، ووكلاء العقارات، ومكاتب المحاسبة، واستوديوهات الدعاية والإعلان؛ قمنا بجمع كافة ركائز البنية التحتية للأعمال (القانونية، المقرية، الإدارية، والرقمية) تحت مظلة واحدة متكاملة وبأعلى معايير الجودة.",
    aboutMission: "رسالتنا",
    aboutMissionDesc: "تمكين الشركات المحلية والدولية في مصر من خلال تقديم حلول تأسيسية قانونية متكاملة، ومقرات أعمال ممتازة، وعناوين موثقة، وهويات تجارية حديثة؛ مما يتيح للمؤسسين التركيز المطلق على تطوير منتجاتهم وتنمية أعمالهم في السوق.",
    aboutVision: "رؤيتنا",
    aboutVisionDesc: "أن نصبح المعيار والوجهة الأولى لحلول تأسيس وتدشين الشركات في منطقة الشرق الأوسط وشمال أفريقيا، واصلين بين الأفكار التجارية الملهمة والتنفيذ المؤسسي الاحترافي الخالي من العيوب.",
    aboutWhyUs: "لماذا تختارنا",
    aboutWhyUsDesc: "نتميز بالسرعة الفائقة في التنفيذ، والفهم العميق لكافة القوانين واللوائح الضريبية والتجارية المصرية، وتوفير مقرات عمل وصالات اجتماعات فاخرة في أرقى المناطق الإدارية بالقاهرة، وفريق إبداعي لتصميم الهويات والمواقع. شريك واحد، عقد واحد، وإمكانات لا حصر لها.",
    
    successTitle: "تم استلام طلب التأسيس بنجاح",
    successSub: "نشكرك على اختيارك. يقوم مستشارونا حالياً بدراسة المخطط الأولي لشركتك. سنتواصل معك عبر وسيلة الاتصال المفضلة التي اخترتها خلال ٢٤ ساعة عمل كحد أقصى لتأكيد الخطوات التنفيذية.",
    successReqNo: "رقم مرجع الطلب الخاص بك:",
    successBackHome: "العودة للرئيسية",
    successContactUs: "اتصل بمستشار التأسيس",
    successCallUs: "اتصل بنا الآن",
    successWhatsAppUs: "تواصل عبر الواتساب",
    
    footerSlogan: "ابنِ عملك. نحن نبني الأساس.",
    footerLinks: "روابط سريعة",
    footerServices: "قطاعات الخدمات",
    footerContact: "بيانات الاتصال",
    footerAllRights: "© ٢٠٢٦ ENTERPRISE CRM. جميع الحقوق محفوظة. صُمم باحترافية للشركات المصرية المتميزة.",
    
    notFoundTitle: "الصفحة غير موجودة",
    notFoundDesc: "يبدو أن مسار الأعمال هذا غير موجود حالياً. دعنا نعيدك إلى الطريق الصحيح لتأسيس شركتك.",

    admin: {
      navDashboard: "لوحة التحكم",
      navLeads: "عملاء العقارات (CRM)",
      navOffices: "المطورين والوحدات",
      navContacts: "استفسارات المشترين",
      navAudits: "سجل التدقيق",
      navAdmins: "الوسطاء والصلاحيات",
      navSettings: "إعدادات النظام",
      navAnalytics: "التحليلات العقارية",
      navPublicSite: "عرض الواجهة الرئيسية",
      navSignOut: "تسجيل الخروج",
      navCrmTitle: "نظام الوساطة العقارية",

      secureNode: "بوابة بروبيكس العقارية • وضع آمن",
      lightMode: "التحويل للوضع النهاري",
      darkMode: "التحويل للوضع الليلي",

      statusNew: "عميل جديد",
      statusContacted: "معاودة اتصال",
      statusInProgress: "معاينة / تفاوض",
      statusCompleted: "صفقة مغلقة",
      statusCancelled: "إلغاء",
      statusOnHold: "قيد الانتظار",

      priorityLow: "منخفض",
      priorityNormal: "عادي",
      priorityHigh: "مرتفع",
      priorityUrgent: "عاجل جداً",

      operationsDashboard: "لوحة المبيعات العقارية",
      myOperationsDesk: "مكتب الاستشارات العقارية",
      globalMetricsSub: "مؤشرات العملاء العقاريين، المعاينات الميدانية، الحجوزات والصفقات المغلقة",
      myWorkloadSub: "العملاء المسندون إليك، مواعيد المعاينات ومتابعات الصفقات",
      viewAllLeads: "عرض كافة العملاء",
      viewMyLeads: "عرض عملائي العقاريين",
      recentInquiries: "أحدث استفسارات المشترين والوحدات",
      auditStream: "سجل النشاط والتدقيق",
      seeAllLeadsCount: "عرض جميع العملاء",
      noRequestsYet: "لا توجد استفسارات عقارية مسجلة حتى الآن.",
      noAuditsYet: "لا توجد سجلات نشاط مسجلة حتى الآن.",

      requestId: "كود العميل",
      company: "المشروع / الكمبوند",
      contact: "بيانات المشتري",
      status: "الحالة",
      priority: "الأولوية",
      action: "الإجراء",
      manage: "إدارة",
      filter: "تصفية",
      search: "بحث",
      export: "تصدير",
      save: "حفظ",
      cancel: "إلغاء",
      delete: "حذف",

      analyticsTitle: "مركز التحليلات الاستراتيجية",
      analyticsSubtitle: "مؤشرات لحظية دقيقة، ومعدلات تحويل العملاء، ومدة إغلاق الصفقات",
      commandMode: "وضع التحكم المركز",
      reportMode: "وضع التقارير الموسع",
      range7d: "آخر ٧ أيام",
      range30d: "آخر ٣٠ يوماً",
      range90d: "آخر ٩٠ يوماً",
      customRange: "مخصص",
      from: "من",
      to: "إلى",
      apply: "تطبيق",
      exportCsv: "تصدير CSV",
      exportExcel: "تصدير إكسيل (.xlsx)",
      exportPdf: "تصدير كتقرير PDF",
      printPdf: "طباعة وحفظ PDF",
      previewReport: "التقرير التنفيذي",
      executiveReport: "تقرير ENTERPRISE CRM التنفيذي للتحليلات وقائمة العملاء",

      kpiTotalLeads: "إجمالي العملاء",
      kpiCompletedRate: "معدل الإنجاز النهائي",
      kpiPipeline: "الطلبات النشطة بالمسار",
      kpiAvgDays: "متوسط أيام الإنجاز",
      kpiNewThisWeek: "عملاء هذا الأسبوع",
      kpiHighUrgent: "نسبة الأولوية العالية",
      kpiUnassigned: "عملاء غير مُسنَدين",
      kpiVsPriorPeriod: "مقارنة بالفترة السابقة",
      kpiNeedsTriage: "يتطلب التوزيع والفرز",
      kpiRequiresAttention: "يحتاج إلى تدخل فوري",

      chartLeadVolume: "حجم العملاء عبر الزمن",
      chartLeadVolumeDesc: "مسار التدفق اليومي للطلبات الواردة مقارنة بالطلبات المكتملة",
      chartStatusFunnel: "قمع تحول مراحل العملاء",
      chartStatusFunnelDesc: "انتقال الطلبات عبر مراحل دورة العمل في النظام",
      chartSources: "قنوات استقبال العملاء",
      chartSourcesDesc: "توزيع مصادر الطلبات الواردة إلى المنصة",
      chartPriorityMatrix: "مصفوفة الأولوية مقابل الحالة",
      chartPriorityMatrixDesc: "توزيع مستويات الاستعجال عبر مراحل المعالجة التشغيلية",
      chartIndustries: "أبرز قطاعات الأعمال للعملاء",
      chartIndustriesDesc: "القطاعات الأكثر طلباً لخدمات التأسيس والمقرات",
      chartAdminPerf: "أداء وإنتاجية فريق المدراء",
      chartAdminPerfDesc: "إجمالي الطلبات المنجزة وسرعة المعالجة لكل مسؤول",
      chartHeatmap: "خريطة كثافة الاستقبال الأسبوعية",
      chartHeatmapDesc: "معدل تدفق الطلبات حسب أيام الأسبوع وساعات اليوم بتوقيت القاهرة",
      chartCompletionTrend: "وتيرة الإنجاز مقابل الإلغاء",
      chartCompletionTrendDesc: "صافي مسار النجاح الإيجابي على مدار الفترة المحددة",

      tableStaleLeads: "تنبيه: عملاء بحاجة إلى متابعة (راكدون)",
      tableStaleLeadsDesc: "طلبات لم يطرأ عليها أي تحديث أو ملاحظة لأكثر من ٧ أيام",
      tableRecentWins: "أحدث الشركات المنتهية إجراءاتها بنجاح",
      tableRecentWinsDesc: "آخر طلبات التأسيس والخدمات المكتملة والموثقة",
      colDaysStuck: "أيام دون نشاط",
      colAssignedTo: "المسؤول",
      colCompletedBy: "تم الإنجاز بواسطة",
      colCompletionDate: "تاريخ الإنجاز",
      colAssignedTotal: "المسند إليه",
      colCompletedTotal: "المنجز",
      colAvgSpeed: "متوسط السرعة",
      colSuccessRate: "معدل النجاح",

      sun: "الأحد",
      mon: "الإثنين",
      tue: "الثلاثاء",
      wed: "الأربعاء",
      thu: "الخميس",
      fri: "الجمعة",
      sat: "السبت",

      source6Step: "النموذج التفاعلي الموجّه (٦ خطوات)",
      sourceContact: "نموذج التواصل السريع",

      callLead: "اتصال هاتفي",
      whatsappLead: "مراسلة واتساب",
      submittedOn: "تاريخ التقديم",
      langPrefix: "اللغة",
      pipelineStatus: "حالة المسار",
      priorityTier: "مستوى الأولوية",
      assignedSpecialist: "المسؤول المُسنَد",
      unassigned: "غير مُسنَد",
      followUpSchedule: "موعد المتابعة",
      followUpDate: "تاريخ المتابعة",
      noFollowUp: "لا توجد متابعة مجدولة",
      scheduleFollowUp: "تحديد موعد متابعة",
      followUpDueToday: "مستحقة اليوم",
      followUpOverdue: "متأخرة",
      followUpUpcoming: "قادمة",
      clearFollowUp: "إلغاء الموعد",
      quickToday: "اليوم",
      quickTomorrow: "غداً",
      quickIn3Days: "بعد ٣ أيام",
      quickIn1Week: "بعد أسبوع",
      deleteLead: "حذف الطلب",
      deleteLeadConfirmTitle: "تأكيد حذف الطلب نهائياً",
      deleteLeadConfirmDesc: "هل أنت متأكد من رغبتك في حذف هذا الطلب؟ سيؤدي ذلك أيضاً إلى إزالة جميع الملاحظات وسجلات النشاط المرتبطة به نهائياً.",
      customerProfile: "بيانات وتواصل المشتري",
      fullName: "اسم المشتري",
      primaryPhone: "رقم الهاتف الأساسي",
      secondaryPhone: "رقم الهاتف الإضافي",
      email: "البريد الإلكتروني",
      whatsapp: "رقم الواتساب",
      submissionOrigin: "مصدر العميل",
      preferredChannel: "طريقة التواصل المفضلة",
      businessEntity: "المشروع ونوع العقار المطلوب",
      companyName: "المشروع / الكمبوند المستهدف",
      industry: "نوع العقار",
      entityType: "غرض الشراء",
      legallyEstablished: "جاهزية الدفع / التمويل",
      requestedServices: "خطة السداد والمميزات",
      noServicesSelected: "لم يتم تحديد تفضيلات",
      workspaceNeeds: "مواصفات ومساحة الوحدة",
      spaceScale: "المساحة وعدد الغرف",
      workspaceNotes: "تفضيلات الدور والتشطيب",
      brandRequirements: "الميزانية والمناطق المفضلة",
      visualStyles: "المناطق المستهدفة",
      deliverablesNeeded: "متطلبات المعاينة والتسليم",
      brandVision: "الميزانية وموعد الاستلام",
      additionalConsiderations: "ملاحظات المشتري الإضافية",
      contactFormMessage: "رسالة واستفسار المشتري",
      internalNotes: "ملاحظات المكالمات والمعاينات",
      confidentialStaff: "سري • للوسطاء فقط",
      addNotePlaceholder: "...سجّل نتيجة المكالمة (معاودة اتصال، لا رد، تفاصيل المعاينة، عرض السعر)",
      addNoteBtn: "إضافة ملاحظة",
      addingNote: "جارٍ الحفظ...",
      noInternalNotes: "لا توجد ملاحظات مكالمات أو معاينات بعد.",
      addSectionNote: "إضافة ملاحظة / تصحيح",
      cancelSectionNote: "إلغاء",
      sectionNotesCount: "ملاحظات وتصحيحات هذا القسم",
      sectionNotePlaceholder: "اكتب تحديثاً لتفضيلات المشتري أو تفاصيل المكالمة...",
      saveSectionNote: "حفظ الملاحظة",
      sectionNoteNotice: "بيانات الاستفسار الأصلية تظل ثابتة. الملاحظات داخلية لفريق المبيعات.",
      sectionLabels: {
        customerProfile: "بيانات المشتري",
        businessEntity: "المشروع ونوع العقار",
        services: "خطة السداد والمميزات",
        workspace: "مساحة ومواصفات الوحدة",
        brand: "الميزانية والمناطق المفضلة",
        additional: "ملاحظات المعاينة / الاستفسار",
      },
      auditHistory: "سجل الأحداث والنشاط",
      noAuditHistory: "لا توجد أنشطة مسجلة بعد.",
      notSpecified: "غير محدد",
      noNotesProvided: "لا توجد ملاحظات مدخلة",
      noneSelected: "لم يتم التحديد",
      backToLeads: "العودة لقائمة العملاء",
      duplicateNumber: "رقم مكرر",
      duplicateAlertTitle: "تنبيه: رقم هاتف مكرر مسجل بالنظام",
      duplicateAlertDesc: "رقم هاتف هذا العميل مسجل في {count} طلبات أخرى بقاعدة البيانات.",
      otherMatchingLeads: "الطلبات المتطابقة",
      viewLead: "فتح الطلب",
      notifications: "الإشعارات",
      notificationsTitle: "مركز الإشعارات والتنبيهات",
      markAllRead: "تحديد الكل كمقروء",
      noNotifications: "لا توجد إشعارات حالياً",
      unreadOnly: "غير المقروءة",
      allNotifications: "الكل",
      notificationAudit: "سجل الإشعارات الموثق",
      deleteNotification: "حذف الإشعار",
      deleteReadNotifications: "حذف المقروءة",
      deleteAllReadSuccess: "تم حذف الإشعارات المقروءة",
      liveSync: "مزامنة لحظية",
      liveSyncActive: "التحديث اللحظي نشط",
      newLeadNotification: "طلب عميل جديد",
      leadAssignedNotification: "تم إسناد العميل",
      statusChangedNotification: "تم تحديث المرحلة",
      priorityChangedNotification: "تم تحديث الأولوية",
      noteAddedNotification: "ملاحظة جديدة",
      followUpNotification: "تذكير المتابعة",
    }
  }
};
