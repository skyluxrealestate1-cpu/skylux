export type Language = "en" | "ar";

export interface TranslationDictionary {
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

      sourceContact: "Contact Form",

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

      sourceContact: "نموذج التواصل",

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
