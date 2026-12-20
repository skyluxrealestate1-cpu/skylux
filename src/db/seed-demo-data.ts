import { demoLocations, addDemoInventory } from "./seed-inventory";
// ============================================================
// SkyLux Properties × B-Blox — Complete Prototype & ERP Seeder
// Populates all 9 Sales Stages, PDF Sample Buyers, Inventory,
// Deals, Tasks, Campaigns, Lead Sharing Settings, HR & Finance
// ============================================================
import { db } from "./index";
import {
  user,
  businessRequests,
  leadNotes,
  activityLogs,
  notifications,
  siteSettings,
  offices,
  databaseBackups,
  systemSubscription,
  contactMessages,
  hrEmployees,
  hrAttendance,
  hrLeaveRequests,
  hrPayrollRuns,
  hrPayslips,
  financeContracts,
  financeInstallments,
  financeCommissions,
  financeTransactions,
  reDevelopers,
  reSectors,
  reUnits,
  crmTasks,
  crmCampaigns,
  skyluxSettings,
} from "./schema";
import { ALL_PERMISSIONS } from "../types";
import { DEFAULT_LOST_REASONS, DEFAULT_WHATSAPP_TEMPLATES } from "./queries/skylux";

export async function seedDemoData() {
  console.log("🚀 Starting SkyLux Properties × B-Blox CRM Demo Data Seeding...");

  // 0. Clear previous operational records for a crisp SkyLux prototype dataset
  console.log("🧹 Cleaning previous demo operational records...");
  await db.delete(crmTasks);
  await db.delete(crmCampaigns);
  await db.delete(hrPayslips);
  await db.delete(hrPayrollRuns);
  await db.delete(hrLeaveRequests);
  await db.delete(hrAttendance);
  await db.delete(financeCommissions);
  await db.delete(financeInstallments);
  await db.delete(financeTransactions);
  await db.delete(financeContracts);
  await db.delete(reUnits);
  await db.delete(reSectors);
  await db.delete(reDevelopers);
  await db.delete(hrEmployees);
  await db.delete(leadNotes);
  await db.delete(activityLogs);
  await db.delete(notifications);
  await db.delete(businessRequests);
  await db.delete(offices);
  await db.delete(contactMessages);

  // 1. Site Settings & Subscription
  console.log("📦 Seeding SkyLux Site Settings...");
  await db
    .insert(siteSettings)
    .values({
      id: "default",
      phone1: "+201018102365",
      phone2: "+201100002026",
      whatsapp1: "+201018102365",
      whatsapp2: "+201100002026",
      floatingWhatsapp: "+201018102365",
      email: "hello@skylux-properties.eg",
      addressEn: "East Cairo Hub — Madinaty, Future City & Wesal",
      addressAr: "شرق القاهرة — مدينتي، مدينة المستقبل ووصال",
      mapEmbedUrl: "",
      mapDirectUrl: "",
    })
    .onConflictDoNothing();

  await db
    .insert(systemSubscription)
    .values({
      id: "default",
      isLocked: false,
      lockAt: null,
      gracePeriodHours: 48,
      amount: "15000.00",
      currency: "EGP",
      billingPeriod: "SkyLux Enterprise Cloud Subscription",
      titleEn: "SkyLux CRM Active",
      titleAr: "ترخيص SkyLux CRM سارٍ",
      messageEn: "SkyLux Properties × B-Blox CRM is active.",
      messageAr: "نظام SkyLux العقاري يعمل بكفاءة عالية.",
      paymentMethodEn: "Instapay / CIB Bank",
      paymentMethodAr: "انستاباي / البنك التجاري الدولي",
      paymentDetailsEn: "Instapay: billing@b-blox.agency",
      paymentDetailsAr: "انستاباي: billing@b-blox.agency",
      contactWhatsapp: "+201018102365",
      reasonPoints: [],
    })
    .onConflictDoNothing();

  // 2. SkyLux Staff & Agents (Hany = Owner/Manager, Omar = Agent, Sara = Agent — PDF Pages 9–18)
  console.log("👥 Seeding SkyLux Team (Hany, Omar, Sara)...");
  const staffUsers = [
    {
      id: "usr-dev-admin-001",
      name: "B-Blox Developer",
      email: "dev@enterprise-demo.com",
      role: "DEV_ADMIN",
      permissions: [...ALL_PERMISSIONS],
      isActive: true,
      emailVerified: true,
    },
    {
      id: "usr-super-admin-002",
      name: "Hany (Owner & Sales Manager)",
      email: "admin@enterprise-demo.com",
      role: "SUPER_ADMIN",
      permissions: [...ALL_PERMISSIONS],
      isActive: true,
      emailVerified: true,
    },
    {
      id: "usr-sales-lead-003",
      name: "Omar (Senior Sales Agent)",
      email: "sales@enterprise-demo.com",
      role: "ADMIN",
      permissions: [
        "leads.view",
        "leads.update",
        "leads.change_status",
        "leads.change_priority",
        "leads.add_notes",
        "contacts.view",
      ],
      isActive: true,
      emailVerified: true,
    },
    {
      id: "usr-ops-lead-004",
      name: "Sara (Sales & Deals Agent)",
      email: "operations@enterprise-demo.com",
      role: "ADMIN",
      permissions: [
        "leads.view",
        "leads.update",
        "leads.change_status",
        "leads.change_priority",
        "leads.add_notes",
        "settings.view",
        "hr.view",
        "hr.manage",
        "payroll.process",
        "finance.view",
        "finance.manage",
      ],
      isActive: true,
      emailVerified: true,
    },
  ];

  for (const u of staffUsers) {
    await db
      .insert(user)
      .values(u)
      .onConflictDoUpdate({
        target: user.email,
        set: { name: u.name, permissions: u.permissions, role: u.role, isActive: true },
      });
  }

  // 3. Lead Sharing & SkyLux Settings (PDF Page 18)
  console.log("⚙️ Seeding SkyLux Lead Sharing & WhatsApp Templates...");
  await db
    .insert(skyluxSettings)
    .values({
      id: "default",
      roundRobinEnabled: true,
      roundRobinOrder: ["usr-sales-lead-003", "usr-ops-lead-004", "usr-super-admin-002"],
      roundRobinIndex: 0,
      skipAgentsOnLeave: true,
      autoReassignEnabled: true,
      autoReassignMinutes: 30,
      defaultAgentSharePercent: "40.00",
      lostReasons: DEFAULT_LOST_REASONS,
      whatsappTemplates: DEFAULT_WHATSAPP_TEMPLATES,
      stageLabels: {},
    })
    .onConflictDoUpdate({
      target: skyluxSettings.id,
      set: {
        roundRobinEnabled: true,
        roundRobinOrder: ["usr-sales-lead-003", "usr-ops-lead-004", "usr-super-admin-002"],
        skipAgentsOnLeave: true,
        autoReassignEnabled: true,
        autoReassignMinutes: 30,
        lostReasons: DEFAULT_LOST_REASONS,
        whatsappTemplates: DEFAULT_WHATSAPP_TEMPLATES,
      },
    });

  // 4. Developers › Projects › Units Inventory (PDF Pages 13, 14, 15)
  console.log("🏗️ Seeding Developers, Projects & SkyLux Units (B12-304, T3-110, Villa V-18, W-07)...");
  const [devMadinaty, devFuture, devWesal] = await db
    .insert(reDevelopers)
    .values(demoLocations)
    .returning();

  const [secMadinatyB12, secMadinatyVillas, secFutureGardens, secWesalTownhouses] = await db
    .insert(reSectors)
    .values([
      {
        developerId: devMadinaty.id,
        nameEn: "Madinaty B12 Park Residences",
        nameAr: "مدينتي B12 ريزيدنس",
        unitPrefix: "B12",
        totalUnits: 24,
        avgPrice: "7200000.00",
        avgAreaSqm: 165,
        paymentPlans: [
          {
            id: "mad-8y",
            labelEn: "10% down, 8 years",
            labelAr: "10% مقدم وتقسيط 8 سنوات",
            downPaymentPercent: 10,
            years: 8,
            frequency: "QUARTERLY",
          },
        ],
      },
      {
        developerId: devMadinaty.id,
        nameEn: "Madinaty Golf Villas",
        nameAr: "فيلات جولف مدينتي",
        unitPrefix: "V",
        totalUnits: 10,
        avgPrice: "21000000.00",
        avgAreaSqm: 320,
        paymentPlans: [
          {
            id: "mad-v8y",
            labelEn: "10% down, 8 years",
            labelAr: "10% مقدم وتقسيط 8 سنوات",
            downPaymentPercent: 10,
            years: 8,
            frequency: "QUARTERLY",
          },
        ],
      },
      {
        developerId: devFuture.id,
        nameEn: "Future City Bloomfields Terraces",
        nameAr: "بلومفيلدز مدينة المستقبل",
        unitPrefix: "T3",
        totalUnits: 18,
        avgPrice: "5900000.00",
        avgAreaSqm: 140,
        paymentPlans: [
          {
            id: "fc-9y",
            labelEn: "5% down, 9 years",
            labelAr: "5% مقدم وتقسيط 9 سنوات",
            downPaymentPercent: 5,
            years: 9,
            frequency: "QUARTERLY",
          },
        ],
      },
      {
        developerId: devWesal.id,
        nameEn: "Wesal Views Townhouses",
        nameAr: "تاون هاوس وصال فيوز",
        unitPrefix: "W",
        totalUnits: 14,
        avgPrice: "11500000.00",
        avgAreaSqm: 210,
        paymentPlans: [
          {
            id: "wsl-7y",
            labelEn: "10% down, 7 years",
            labelAr: "10% مقدم وتقسيط 7 سنوات",
            downPaymentPercent: 10,
            years: 7,
            frequency: "QUARTERLY",
          },
        ],
      },
    ])
    .returning();

  const insertedUnits = await db
    .insert(reUnits)
    .values([
      {
        developerId: devMadinaty.id,
        sectorId: secMadinatyB12.id,
        unitCode: "B12-304",
        unitTitle: "Apartment B12-304",
        areaName: "Madinaty",
        unitType: "Apartment",
        bedrooms: 3,
        deliveryYear: "2028",
        paymentPlanSummary: "10% down, 8 years",
        photos: ["https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80"],
        unitNumber: 304,
        floor: 3,
        areaSqm: 165,
        price: "7200000.00",
        status: "AVAILABLE",
      },
      {
        developerId: devFuture.id,
        sectorId: secFutureGardens.id,
        unitCode: "T3-110",
        unitTitle: "Garden unit T3-110",
        areaName: "Future City",
        unitType: "Garden unit",
        bedrooms: 3,
        deliveryYear: "2028",
        paymentPlanSummary: "5% down, 9 years",
        photos: ["https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80"],
        unitNumber: 110,
        floor: 0,
        areaSqm: 140,
        price: "5900000.00",
        status: "AVAILABLE",
      },
      {
        developerId: devMadinaty.id,
        sectorId: secMadinatyVillas.id,
        unitCode: "V-18",
        unitTitle: "Villa V-18",
        areaName: "Madinaty",
        unitType: "Villa",
        bedrooms: 4,
        deliveryYear: "2027",
        paymentPlanSummary: "10% down, 8 years",
        photos: ["https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&w=1200&q=80"],
        unitNumber: 18,
        floor: 1,
        areaSqm: 320,
        price: "21000000.00",
        status: "RESERVED",
        buyerName: "Tarek Gamal",
        soldByUserId: "usr-ops-lead-004",
        soldByName: "Sara",
      },
      {
        developerId: devWesal.id,
        sectorId: secWesalTownhouses.id,
        unitCode: "W-07",
        unitTitle: "Townhouse W-07",
        areaName: "Wesal",
        unitType: "Townhouse",
        bedrooms: 4,
        deliveryYear: "2027",
        paymentPlanSummary: "10% down, 7 years",
        photos: ["https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80"],
        unitNumber: 7,
        floor: 1,
        areaSqm: 210,
        price: "11500000.00",
        status: "SOLD",
        buyerName: "Sherif El-Naggar",
        soldByUserId: "usr-sales-lead-003",
        soldByName: "Omar",
        soldAt: new Date(Date.now() - 4 * 86400000),
      },
      {
        developerId: devMadinaty.id,
        sectorId: secMadinatyB12.id,
        unitCode: "B12-208",
        unitTitle: "Apartment B12-208",
        areaName: "Madinaty",
        unitType: "Apartment",
        bedrooms: 3,
        deliveryYear: "2028",
        paymentPlanSummary: "10% down, 8 years",
        photos: ["https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1200&q=80"],
        unitNumber: 208,
        floor: 2,
        areaSqm: 155,
        price: "6800000.00",
        status: "AVAILABLE",
      },
      {
        developerId: devFuture.id,
        sectorId: secFutureGardens.id,
        unitCode: "T3-205",
        unitTitle: "Sky Penthouse T3-205",
        areaName: "Future City",
        unitType: "Apartment",
        bedrooms: 4,
        deliveryYear: "2028",
        paymentPlanSummary: "5% down, 9 years",
        photos: ["https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80"],
        unitNumber: 205,
        floor: 5,
        areaSqm: 215,
        price: "9400000.00",
        status: "AVAILABLE",
      },
    ])
    .returning();

  await addDemoInventory();
  const unitB12 = insertedUnits[0];
  const unitVillaV18 = insertedUnits[2];
  const unitTownhouseW07 = insertedUnits[3];

  // 5. Seed Buyer Leads Across All 9 SkyLux Sales Stages (PDF Pages 6–15)
  console.log("📈 Seeding SkyLux Buyers across all 9 Sales Stages...");
  const now = new Date();
  const todayAt = (h: number, m: number) => {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate(), h, m, 0);
    return d;
  };
  const daysAgo = (d: number) => new Date(now.getTime() - d * 86400000);
  const daysAhead = (d: number) => new Date(now.getTime() + d * 86400000);

  const buyers = await db
    .insert(businessRequests)
    .values([
      // 1. Ahmed Samir (PDF Pages 6, 7, 9, 10, 11, 12 — Stage 3 Qualified)
      {
        requestId: "SLX-2026-1001",
        name: "Ahmed Samir",
        phone: "01028494821",
        whatsapp: "01028494821",
        email: "ahmed.samir@client.eg",
        companyName: "Ahmed Samir · Madinaty",
        industry: "Madinaty",
        businessType: "Apartment, 3 bedrooms",
        spaceRequirement: "Apartment, 3 bedrooms",
        area: "Madinaty",
        unitType: "Apartment, 3 bedrooms",
        budgetMin: "6000000",
        budgetMax: "8000000",
        budgetLabel: "EGP 6–8M",
        source: "META_AD",
        campaign: "Madinaty apartments",
        status: "QUALIFIED",
        priority: "URGENT",
        assignedTo: "usr-sales-lead-003",
        assignedAt: daysAgo(2),
        followUpAt: todayAt(11, 0),
        nextStep: "Call today 11:00",
        replyMinutes: 11,
        linkedUnitId: unitB12.id,
        createdAt: daysAgo(2),
        updatedAt: daysAgo(1),
      },
      // 2. Mona Adel (PDF Pages 6, 7, 9, 10, 12, 16 — Stage 4 Site visit booked)
      {
        requestId: "SLX-2026-1002",
        name: "Mona Adel",
        phone: "01145002219",
        whatsapp: "01145002219",
        email: "mona.adel@client.eg",
        companyName: "Mona Adel · Future City",
        industry: "Future City",
        businessType: "Garden unit",
        spaceRequirement: "Garden unit",
        area: "Future City",
        unitType: "Garden unit",
        budgetMin: "5500000",
        budgetMax: "7000000",
        budgetLabel: "EGP 5.5–7M",
        source: "WEBSITE",
        campaign: "Future City garden units",
        status: "SITE_VISIT_BOOKED",
        priority: "HIGH",
        assignedTo: "usr-ops-lead-004",
        assignedAt: daysAgo(3),
        followUpAt: todayAt(16, 0),
        siteVisitAt: daysAhead(2),
        nextStep: "Visit Saturday",
        replyMinutes: 16,
        createdAt: daysAgo(3),
        updatedAt: daysAgo(1),
      },
      // 3. Karim Fathy (PDF Pages 7, 9, 10, 12, 16 — Stage 2 Contacted, Late by 2 days, 8 days here!)
      {
        requestId: "SLX-2026-1003",
        name: "Karim Fathy",
        phone: "01288903341",
        whatsapp: "01288903341",
        email: "karim.fathy@client.eg",
        companyName: "Karim Fathy · Wesal",
        industry: "Wesal",
        businessType: "Townhouse",
        spaceRequirement: "Townhouse",
        area: "Wesal",
        unitType: "Townhouse",
        budgetMin: "10000000",
        budgetMax: "12500000",
        budgetLabel: "EGP 10–12.5M",
        source: "WHATSAPP",
        campaign: "Wesal townhouses",
        status: "CONTACTED",
        priority: "HIGH",
        assignedTo: "usr-sales-lead-003",
        assignedAt: daysAgo(8),
        followUpAt: daysAgo(2),
        nextStep: "Late by 2 days",
        replyMinutes: 14,
        createdAt: daysAgo(9),
        updatedAt: daysAgo(8),
      },
      // 4. Nour Hassan (PDF Pages 10, 16 — Stage 2 Contacted)
      {
        requestId: "SLX-2026-1004",
        name: "Nour Hassan",
        phone: "01099214450",
        whatsapp: "01099214450",
        email: "nour.hassan@client.eg",
        companyName: "Nour Hassan · Madinaty",
        industry: "Madinaty",
        businessType: "Apartment, 3 bedrooms",
        spaceRequirement: "Apartment, 3 bedrooms",
        area: "Madinaty",
        unitType: "Apartment, 3 bedrooms",
        budgetMin: "6500000",
        budgetMax: "8000000",
        budgetLabel: "EGP 6.5–8M",
        source: "PHONE_CALL",
        campaign: "Madinaty apartments",
        status: "CONTACTED",
        priority: "NORMAL",
        assignedTo: "usr-sales-lead-003",
        assignedAt: daysAgo(2),
        followUpAt: todayAt(13, 0),
        nextStep: "Call Sunday",
        replyMinutes: 12,
        createdAt: daysAgo(2),
        updatedAt: daysAgo(1),
      },
      // 5. Youssef Ali (PDF Pages 10, 12, 16 — Stage 1 New lead)
      {
        requestId: "SLX-2026-1005",
        name: "Youssef Ali",
        phone: "01066337812",
        whatsapp: "01066337812",
        email: "youssef.ali@client.eg",
        companyName: "Youssef Ali · Future City",
        industry: "Future City",
        businessType: "Garden unit",
        spaceRequirement: "Garden unit",
        area: "Future City",
        unitType: "Garden unit",
        budgetMin: "5000000",
        budgetMax: "6500000",
        budgetLabel: "EGP 5–6.5M",
        source: "META_AD",
        campaign: "Future City garden units",
        status: "NEW",
        priority: "HIGH",
        assignedTo: "usr-sales-lead-003",
        assignedAt: now,
        followUpAt: todayAt(18, 0),
        nextStep: "New, not called",
        createdAt: now,
        updatedAt: now,
      },
      // 6. Tarek Gamal (PDF Pages 12, 15 — Villa V-18 Reserved, EOI 100K + Reservation 500K)
      {
        requestId: "SLX-2026-1006",
        name: "Tarek Gamal",
        phone: "01001122339",
        whatsapp: "01001122339",
        email: "tarek.gamal@client.eg",
        companyName: "Tarek Gamal · Madinaty Villa V-18",
        industry: "Madinaty",
        businessType: "Standalone Villa",
        spaceRequirement: "Villa V-18",
        area: "Madinaty",
        unitType: "Villa, 4 bedrooms",
        budgetMin: "20000000",
        budgetMax: "22000000",
        budgetLabel: "EGP 21M",
        source: "META_AD",
        campaign: "Madinaty apartments",
        status: "RESERVED",
        priority: "URGENT",
        assignedTo: "usr-ops-lead-004",
        assignedAt: daysAgo(6),
        followUpAt: daysAhead(1),
        nextStep: "Sign developer contract",
        replyMinutes: 18,
        eoiAmount: "100000.00",
        linkedUnitId: unitVillaV18.id,
        createdAt: daysAgo(6),
        updatedAt: daysAgo(1),
      },
      // 7. Salma Mansour — Stage 5 Offer / EOI
      {
        requestId: "SLX-2026-1007",
        name: "Salma Mansour",
        phone: "01123456700",
        whatsapp: "01123456700",
        companyName: "Salma Mansour · Future City",
        industry: "Future City",
        businessType: "Garden unit",
        area: "Future City",
        unitType: "Garden unit, 3 bedrooms",
        budgetMin: "5500000",
        budgetMax: "6500000",
        budgetLabel: "EGP 5.9M",
        source: "META_AD",
        campaign: "Future City garden units",
        status: "OFFER_EOI",
        priority: "HIGH",
        assignedTo: "usr-ops-lead-004",
        assignedAt: daysAgo(4),
        followUpAt: daysAhead(1),
        nextStep: "EOI EGP 100K paid · book unit",
        replyMinutes: 19,
        eoiAmount: "100000.00",
        createdAt: daysAgo(4),
        updatedAt: daysAgo(1),
      },
      // 8. Sherif El-Naggar — Stage 7 Contract signed
      {
        requestId: "SLX-2026-1008",
        name: "Sherif El-Naggar",
        phone: "01055443322",
        whatsapp: "01055443322",
        companyName: "Sherif El-Naggar · Wesal W-07",
        industry: "Wesal",
        businessType: "Townhouse",
        area: "Wesal",
        unitType: "Townhouse, 4 bedrooms",
        budgetMin: "11000000",
        budgetMax: "12000000",
        budgetLabel: "EGP 11.5M",
        source: "WEBSITE",
        campaign: "Wesal townhouses",
        status: "CONTRACT_SIGNED",
        priority: "HIGH",
        assignedTo: "usr-sales-lead-003",
        assignedAt: daysAgo(12),
        nextStep: "Collect developer commission",
        replyMinutes: 10,
        linkedUnitId: unitTownhouseW07.id,
        createdAt: daysAgo(12),
        updatedAt: daysAgo(3),
      },
      // 9. Hisham El-Kady — Stage 8 Commission collected (Won!)
      {
        requestId: "SLX-2026-1009",
        name: "Hisham El-Kady",
        phone: "01077889900",
        whatsapp: "01077889900",
        companyName: "Hisham El-Kady · Madinaty",
        industry: "Madinaty",
        businessType: "Apartment, 3 bedrooms",
        area: "Madinaty",
        unitType: "Apartment, 3 bedrooms",
        budgetMin: "7000000",
        budgetMax: "8000000",
        budgetLabel: "EGP 7.4M",
        source: "META_AD",
        campaign: "Madinaty apartments",
        status: "COMMISSION_COLLECTED",
        priority: "NORMAL",
        assignedTo: "usr-ops-lead-004",
        assignedAt: daysAgo(18),
        nextStep: "Won · Commission collected",
        replyMinutes: 17,
        createdAt: daysAgo(18),
        updatedAt: daysAgo(2),
      },
      // 10. Dina Shawky — Stage 9 Lost (with required lost reason!)
      {
        requestId: "SLX-2026-1010",
        name: "Dina Shawky",
        phone: "01233445566",
        whatsapp: "01233445566",
        companyName: "Dina Shawky · Wesal",
        industry: "Wesal",
        businessType: "Townhouse",
        area: "Wesal",
        unitType: "Townhouse",
        budgetLabel: "EGP 4.5M",
        source: "META_AD",
        campaign: "Wesal townhouses",
        status: "LOST",
        lostReason: "Budget lower than market",
        priority: "LOW",
        assignedTo: "usr-sales-lead-003",
        assignedAt: daysAgo(10),
        nextStep: "Lost · Budget lower than market",
        replyMinutes: 13,
        createdAt: daysAgo(10),
        updatedAt: daysAgo(5),
      },
    ])
    .returning();

  const ahmedLead = buyers[0];
  const monaLead = buyers[1];
  const karimLead = buyers[2];
  const nourLead = buyers[3];
  const youssefLead = buyers[4];
  const tarekLead = buyers[5];
  const sherifLead = buyers[7];
  const hishamLead = buyers[8];

  // 6. Seed Exact Activity Notes on Ahmed Samir (PDF Page 11!)
  await db.insert(leadNotes).values([
    {
      leadId: ahmedLead.id,
      adminId: "usr-sales-lead-003",
      section: "CALL",
      content: "Call, 6 min: wants ready to move in by summer, 3 bedrooms in Madinaty within EGP 6–8M.",
      createdAt: daysAgo(1),
    },
    {
      leadId: ahmedLead.id,
      adminId: "usr-sales-lead-003",
      section: "WHATSAPP",
      content: "WhatsApp: sent 2 Madinaty units (Apartment B12-304 & B12-208) with 10% down payment plan.",
      createdAt: todayAt(10, 5),
    },
    {
      leadId: tarekLead.id,
      adminId: "usr-ops-lead-004",
      section: "STAGE_MOVE",
      content: "Reservation paid to TMG for Villa V-18 (EOI EGP 100,000 + Reservation EGP 500,000).",
      createdAt: daysAgo(1),
    },
  ]);

  // 7. Seed SkyLux Tasks (PDF Page 16 — Late Karim Fathy first, then 11:00, 13:00, 16:00, 18:00)
  console.log("📅 Seeding SkyLux Daily Calls & Site Visits Tasks...");
  await db.insert(crmTasks).values([
    {
      leadId: karimLead.id,
      leadName: "Karim Fathy",
      leadPhone: karimLead.phone,
      area: "Wesal",
      assignedTo: "usr-sales-lead-003",
      assignedName: "Omar",
      taskType: "CALL",
      title: "Call Karim Fathy",
      subtitle: "Wesal · 2 days late",
      dueAt: daysAgo(2),
      status: "OPEN",
      rescheduleCount: 2,
    },
    {
      leadId: ahmedLead.id,
      leadName: "Ahmed Samir",
      leadPhone: ahmedLead.phone,
      area: "Madinaty",
      assignedTo: "usr-sales-lead-003",
      assignedName: "Omar",
      taskType: "CALL",
      title: "Call Ahmed Samir",
      subtitle: "Madinaty · send 2 more units",
      dueAt: todayAt(11, 0),
      status: "OPEN",
      rescheduleCount: 0,
    },
    {
      leadId: nourLead.id,
      leadName: "Nour Hassan",
      leadPhone: nourLead.phone,
      area: "Madinaty",
      assignedTo: "usr-sales-lead-003",
      assignedName: "Omar",
      taskType: "CALL",
      title: "Call Nour Hassan",
      subtitle: "Madinaty · budget check",
      dueAt: todayAt(13, 0),
      status: "OPEN",
      rescheduleCount: 0,
    },
    {
      leadId: monaLead.id,
      leadName: "Mona Adel",
      leadPhone: monaLead.phone,
      area: "Future City",
      assignedTo: "usr-ops-lead-004",
      assignedName: "Sara",
      taskType: "SITE_VISIT",
      title: "Site visit",
      subtitle: "Mona Adel · Future City",
      dueAt: todayAt(16, 0),
      status: "OPEN",
      rescheduleCount: 0,
    },
    {
      leadId: youssefLead.id,
      leadName: "Youssef Ali",
      leadPhone: youssefLead.phone,
      area: "Future City",
      assignedTo: "usr-sales-lead-003",
      assignedName: "Omar",
      taskType: "WHATSAPP",
      title: "WhatsApp follow-up",
      subtitle: "Youssef Ali · first contact",
      dueAt: todayAt(18, 0),
      status: "OPEN",
      rescheduleCount: 0,
    },
  ]);

  // 8. Seed SkyLux Deals & Finance Contracts (PDF Page 15: Villa V-18 · Tarek Gamal)
  console.log("💰 Seeding SkyLux Deals, Contracts, Installments & Ledger...");
  const [dealTarek, dealSherif] = await db
    .insert(financeContracts)
    .values([
      {
        contractNo: "SLX-DL-2026-01",
        leadId: tarekLead.id,
        clientName: "Tarek Gamal",
        clientPhone: tarekLead.phone,
        projectName: "Madinaty Golf Villas",
        areaName: "Madinaty",
        unitId: unitVillaV18.id,
        developerId: devMadinaty.id,
        unitCode: "V-18",
        propertyType: "Villa V-18",
        unitPrice: "21000000.00",
        downPayment: "2100000.00",
        installmentYears: 8,
        paymentPlan: "QUARTERLY",
        commissionRate: "2.50",
        commissionAmount: "525000.00",
        agentUserId: "usr-ops-lead-004",
        agentName: "Sara",
        dealStage: "RESERVED",
        eoiAmount: "100000.00",
        reservationAmount: "500000.00",
        agentSharePercent: "40.00",
        documents: [
          {
            id: "doc-eoi-1",
            name: "Villa-V18-EOI-Form.pdf",
            docType: "EOI_FORM",
            url: "#eoi-receipt",
            uploadedAt: daysAgo(4).toISOString(),
          },
          {
            id: "doc-res-2",
            name: "TMG-Reservation-Receipt-500K.pdf",
            docType: "RESERVATION_RECEIPT",
            url: "#reservation-receipt",
            uploadedAt: daysAgo(1).toISOString(),
          },
        ],
        status: "RESERVED",
        signedAt: new Date().toISOString().slice(0, 10),
      },
      {
        contractNo: "SLX-DL-2026-02",
        leadId: sherifLead.id,
        clientName: "Sherif El-Naggar",
        clientPhone: sherifLead.phone,
        projectName: "Wesal Views Townhouses",
        areaName: "Wesal",
        unitId: unitTownhouseW07.id,
        developerId: devWesal.id,
        unitCode: "W-07",
        propertyType: "Townhouse W-07",
        unitPrice: "11500000.00",
        downPayment: "1150000.00",
        installmentYears: 7,
        paymentPlan: "QUARTERLY",
        commissionRate: "2.50",
        commissionAmount: "287500.00",
        agentUserId: "usr-sales-lead-003",
        agentName: "Omar",
        dealStage: "CONTRACT_SIGNED",
        eoiAmount: "100000.00",
        reservationAmount: "350000.00",
        agentSharePercent: "40.00",
        documents: [
          {
            id: "doc-con-1",
            name: "Wesal-W07-Signed-Contract.pdf",
            docType: "SIGNED_CONTRACT",
            url: "#signed-contract",
            uploadedAt: daysAgo(3).toISOString(),
          },
        ],
        status: "CONTRACTED",
        signedAt: daysAgo(3).toISOString().slice(0, 10),
      },
      {
        contractNo: "SLX-DL-2026-03",
        leadId: hishamLead.id,
        clientName: "Hisham El-Kady",
        clientPhone: hishamLead.phone,
        projectName: "Madinaty B12 Park Residences",
        areaName: "Madinaty",
        developerId: devMadinaty.id,
        unitCode: "B12-102",
        propertyType: "Apartment B12-102",
        unitPrice: "7400000.00",
        downPayment: "740000.00",
        installmentYears: 8,
        paymentPlan: "QUARTERLY",
        commissionRate: "2.50",
        commissionAmount: "185000.00",
        agentUserId: "usr-ops-lead-004",
        agentName: "Sara",
        dealStage: "COMMISSION_COLLECTED",
        eoiAmount: "100000.00",
        reservationAmount: "250000.00",
        agentSharePercent: "40.00",
        documents: [],
        status: "DELIVERED",
        signedAt: daysAgo(14).toISOString().slice(0, 10),
      },
    ])
    .returning();

  await db.insert(financeInstallments).values([
    {
      contractId: dealTarek.id,
      installmentNo: 1,
      title: "EOI + Reservation Deposit",
      dueDate: daysAgo(1).toISOString().slice(0, 10),
      amount: "600000.00",
      paidAmount: "600000.00",
      paymentMethod: "BANK_TRANSFER",
      pdcStatus: "CLEARED",
      status: "PAID",
      paidAt: daysAgo(1),
    },
    {
      contractId: dealTarek.id,
      installmentNo: 2,
      title: "Contract Completion (10%)",
      dueDate: daysAhead(14).toISOString().slice(0, 10),
      amount: "1500000.00",
      paidAmount: "0.00",
      paymentMethod: "PDC_CHEQUE",
      chequeNumber: "CIB-904812",
      pdcStatus: "IN_HAND",
      status: "UPCOMING",
    },
    {
      contractId: dealSherif.id,
      installmentNo: 1,
      title: "10% Contract Down Payment",
      dueDate: daysAgo(3).toISOString().slice(0, 10),
      amount: "1150000.00",
      paidAmount: "1150000.00",
      paymentMethod: "BANK_TRANSFER",
      pdcStatus: "CLEARED",
      status: "PAID",
      paidAt: daysAgo(3),
    },
  ]);

  await db.insert(financeTransactions).values([
    {
      referenceNo: "SLX-TXN-1001",
      type: "INCOME",
      category: "BROKERAGE_FEE",
      projectTag: "Madinaty B12",
      unitTag: "B12-102",
      description: "TMG brokerage commission collected (Hisham El-Kady)",
      amount: "185000.00",
      paymentMethod: "BANK_TRANSFER",
      status: "CLEARED",
      transactionDate: daysAgo(2).toISOString().slice(0, 10),
      createdBy: "usr-super-admin-002",
    },
    {
      referenceNo: "SLX-TXN-1002",
      type: "EXPENSE",
      category: "MARKETING_ADS",
      projectTag: "Madinaty & Future City",
      description: "Meta Ads Lead Generation Campaigns (Madinaty, Future City, Wesal)",
      amount: "32610.00",
      paymentMethod: "BANK_TRANSFER",
      status: "CLEARED",
      transactionDate: daysAgo(5).toISOString().slice(0, 10),
      createdBy: "usr-super-admin-002",
    },
  ]);

  // 9. Seed Campaigns for Reports Screen 9 (PDF Page 17 exact figures!)
  console.log("📊 Seeding SkyLux Ad Campaigns (Madinaty, Future City, Wesal)...");
  await db.insert(crmCampaigns).values([
    {
      nameEn: "Madinaty apartments",
      nameAr: "شقق مدينتي",
      source: "META_AD",
      area: "Madinaty",
      leadsCount: 142,
      costPerLeadEgp: "95.00",
      dealsCount: 3,
      isActive: true,
    },
    {
      nameEn: "Future City garden units",
      nameAr: "وحدات بحديقة — المستقبل سيتي",
      source: "META_AD",
      area: "Future City",
      leadsCount: 88,
      costPerLeadEgp: "120.00",
      dealsCount: 1,
      isActive: true,
    },
    {
      nameEn: "Wesal townhouses",
      nameAr: "تاون هاوس وصال",
      source: "META_AD",
      area: "Wesal",
      leadsCount: 61,
      costPerLeadEgp: "140.00",
      dealsCount: 1,
      isActive: true,
    },
  ]);

  // 10. Seed HR Employees & Payroll (for HR & Payroll sidebar module)
  console.log("👔 Seeding HR Brokers, Attendance & Payroll...");
  const [empOmar, empSara] = await db
    .insert(hrEmployees)
    .values([
      {
        employeeCode: "SLX-EMP-01",
        userId: "usr-sales-lead-003",
        fullName: "Omar El-alfy",
        email: "sales@enterprise-demo.com",
        phone: "+201011223344",
        department: "SALES_BROKERAGE",
        jobTitle: "Senior Property Consultant",
        employmentType: "FULL_TIME",
        baseSalary: "18000.00",
        housingAllowance: "3000.00",
        transportAllowance: "2500.00",
        commissionRate: "1.00",
        hireDate: "2025-02-01",
        status: "ACTIVE",
      },
      {
        employeeCode: "SLX-EMP-02",
        userId: "usr-ops-lead-004",
        fullName: "Sara Mansour",
        email: "operations@enterprise-demo.com",
        phone: "+201122334455",
        department: "SALES_BROKERAGE",
        jobTitle: "Senior Deals & Closing Specialist",
        employmentType: "FULL_TIME",
        baseSalary: "20000.00",
        housingAllowance: "3500.00",
        transportAllowance: "2500.00",
        commissionRate: "1.00",
        hireDate: "2025-01-15",
        status: "ACTIVE",
      },
    ])
    .returning();

  await db.insert(hrAttendance).values([
    {
      employeeId: empOmar.id,
      date: new Date().toISOString().slice(0, 10),
      checkIn: "09:15",
      workLocation: "HQ_OFFICE",
      siteName: "SkyLux East Cairo Desk",
      status: "PRESENT",
      hoursWorked: "8.00",
    },
    {
      employeeId: empSara.id,
      date: new Date().toISOString().slice(0, 10),
      checkIn: "09:30",
      workLocation: "PROJECT_SITE",
      siteName: "Madinaty Villa V-18 Viewing",
      status: "SITE_VISIT",
      hoursWorked: "8.00",
    },
  ]);

  const [payrollRun] = await db
    .insert(hrPayrollRuns)
    .values({
      periodMonth: "2026-12",
      periodLabel: "December 2026",
      status: "APPROVED",
      totalBase: "38000.00",
      totalAllowances: "11500.00",
      totalCommissions: "74000.00",
      totalDeductions: "3800.00",
      totalNetPayout: "119700.00",
      employeeCount: 2,
      processedBy: "usr-super-admin-002",
    })
    .returning();

  await db.insert(hrPayslips).values([
    {
      payrollRunId: payrollRun.id,
      employeeId: empOmar.id,
      periodMonth: "2026-12",
      baseSalary: "18000.00",
      allowances: "5500.00",
      salesCommission: "0.00",
      bonuses: "2000.00",
      taxDeduction: "1800.00",
      netSalary: "23700.00",
      paymentStatus: "PENDING",
    },
    {
      payrollRunId: payrollRun.id,
      employeeId: empSara.id,
      periodMonth: "2026-12",
      baseSalary: "20000.00",
      allowances: "6000.00",
      salesCommission: "74000.00",
      bonuses: "0.00",
      taxDeduction: "2000.00",
      netSalary: "98000.00",
      paymentStatus: "PAID",
    },
  ]);

  // 11. Audit Logs & Notifications
  await db.insert(activityLogs).values([
    {
      adminId: "usr-sales-lead-003",
      leadId: ahmedLead.id,
      action: "lead.unit_sent",
      metadata: { buyer: "Ahmed Samir", units: ["B12-304", "B12-208"], area: "Madinaty" },
      createdAt: todayAt(10, 5),
    },
    {
      adminId: "usr-ops-lead-004",
      leadId: tarekLead.id,
      action: "inventory.unit_reserved",
      metadata: { buyer: "Tarek Gamal", unitCode: "V-18", reservationEgp: 500000 },
      createdAt: daysAgo(1),
    },
    {
      adminId: "usr-super-admin-002",
      action: "settings.skylux_updated",
      metadata: { roundRobin: "Omar -> Sara -> Hany", autoReassignMin: 30 },
      createdAt: daysAgo(2),
    },
  ]);

  await db.insert(notifications).values([
    {
      userId: "usr-sales-lead-003",
      actorId: "usr-super-admin-002",
      leadId: youssefLead.id,
      type: "LEAD_ASSIGNED",
      titleEn: "New Meta Lead Assigned: Youssef Ali",
      titleAr: "تم إسناد عميل جديد: يوسف علي",
      messageEn: "Youssef Ali (Future City) assigned automatically in turn.",
      messageAr: "تم تعيين العميل يوسف علي (المستقبل سيتي) إليك تلقائياً بالدور.",
      link: `/admin/leads/${youssefLead.id}`,
      isRead: false,
    },
    {
      userId: "usr-super-admin-002",
      actorId: "usr-ops-lead-004",
      leadId: tarekLead.id,
      type: "STATUS_CHANGED",
      titleEn: "Villa V-18 Reserved (EGP 21M)",
      titleAr: "تم حجز فيلا V-18 (21 مليون ج.م)",
      messageEn: "Sara reserved Villa V-18 in Madinaty for Tarek Gamal.",
      messageAr: "قامت سارة بحجز فيلا V-18 في مدينتي للعميل طارق جمال.",
      link: "/admin/deals",
      isRead: false,
    },
  ]);

  // 12. Backup Snapshot Record
  const existingBackups = await db.select().from(databaseBackups).limit(1);
  if (existingBackups.length === 0) {
    await db.insert(databaseBackups).values({
      filename: "skylux-properties-crm-snapshot-2026-12.json.gz",
      storagePath: "backups/skylux-properties-crm-snapshot-2026-12.json.gz",
      fileSizeBytes: 486200,
      backupType: "AUTOMATED_DAILY",
      status: "COMPLETED",
      tablesIncluded: [
        "business_requests",
        "re_units",
        "finance_contracts",
        "crm_tasks",
        "crm_campaigns",
        "skylux_settings",
      ],
      recordCounts: { leads: 10, units: 6, deals: 3, tasks: 5, campaigns: 3 },
      checksum: "sha256:9d4e2a91c0b3d7e5a6f1b8c2d9e0f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e1",
      createdBy: "usr-super-admin-002",
    });
  }

  console.log("✅ SkyLux Properties × B-Blox CRM Demo Data Seeded Successfully!");
}

if (require.main === module) {
  seedDemoData()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error("❌ Seeding failed:", err);
      process.exit(1);
    });
}
