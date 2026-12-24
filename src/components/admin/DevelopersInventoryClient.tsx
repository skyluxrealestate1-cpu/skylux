"use client";

import InventoryMedia from "@/components/admin/InventoryMedia";
import SkySelect from "@/components/admin/SkySelect";
import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Building2,
  Plus,
  ArrowLeft,
  Layers,
  CheckCircle2,
  XCircle,
  Home,
  Trash2,
  MapPin,
  Search,
  UserCheck,
  RotateCcw,
  Radio,
  ShieldCheck,
  CreditCard,
  Percent,
  CalendarClock,
  Pencil,
} from "lucide-react";
import { useLanguage } from "@/components/LanguageContext";
import type { ReDeveloperWithInventory, ReUnit } from "@/db/queries/developers";
import type { SectorPaymentPlan } from "@/db/schema";
import {
  createDeveloperAction,
  createSectorWithUnitsAction,
  updateSectorPaymentPlansAction,
  addUnitsToSectorAction,
  deleteDeveloperAction,
  deleteSectorAction,
  markUnitSoldAction,
  reopenUnitAvailableAction,
} from "@/app/admin/units/developer-actions";

interface DevelopersInventoryClientProps {
  developers: ReDeveloperWithInventory[];
  isSuperAdmin: boolean;canDelete:boolean;
  currentUserName: string;
}

const fmtPriceShort = (val: string | number) => {
  const n = Number(val || 0);
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(2).replace(/\.00$/, "")}M EGP`;
  return `${n.toLocaleString("en-US", { maximumFractionDigits: 0 })} EGP`;
};

const fmtExactEgp = (val: number) =>
  `${Math.round(val).toLocaleString("en-US")} EGP`;

const makeInitialPlans = (): SectorPaymentPlan[] => [
  {
    id: `plan-${Date.now()}-1`,
    labelEn: "10% Down Payment • 7 Years Quarterly",
    labelAr: "مقدم 10% • تقسيط 7 سنوات ربع سنوي",
    downPaymentPercent: 10,
    years: 7,
    frequency: "QUARTERLY",
    discountPercent: 0,
  },
  {
    id: `plan-${Date.now()}-2`,
    labelEn: "Full Cash • 25% Discount",
    labelAr: "كاش كامل • خصم 25%",
    downPaymentPercent: 100,
    years: 0,
    frequency: "CASH",
    discountPercent: 25,
  },
];

function computePlanMetrics(unitPrice: number, plan: SectorPaymentPlan) {
  const discountPct = Math.min(50, Math.max(0, Number(plan.discountPercent || 0)));
  const effectivePrice = unitPrice * (1 - discountPct / 100);
  const dpPct = Math.min(100, Math.max(0, Number(plan.downPaymentPercent || 0)));
  const downPaymentAmount = effectivePrice * (dpPct / 100);
  const remaining = Math.max(0, effectivePrice - downPaymentAmount);

  const freq = plan.frequency || "QUARTERLY";
  const years = freq === "CASH" ? 0 : Math.max(1, Number(plan.years || 1));
  const periodsPerYear =
    freq === "MONTHLY" ? 12 : freq === "SEMI_ANNUAL" ? 2 : freq === "QUARTERLY" ? 4 : 0;
  const totalInstallments = years * periodsPerYear;
  const perInstallment = totalInstallments > 0 ? remaining / totalInstallments : 0;

  return {
    effectivePrice,
    downPaymentAmount,
    remaining,
    totalInstallments,
    perInstallment,
    discountPct,
  };
}

export default function DevelopersInventoryClient({
  developers,
  isSuperAdmin,canDelete,
  currentUserName,
}: DevelopersInventoryClientProps) {
  const { language } = useLanguage();
  const isArabic = language === "ar";
  const router = useRouter();

  const [selectedDevId, setSelectedDevId] = useState<number | null>(null);
  const [selectedSectorId, setSelectedSectorId] = useState<number | null>(null);
  const statusLabel=(status:string)=>isArabic?({ALL:"الكل",SOLD:"مباع",AVAILABLE:"متاح",RESERVED:"محجوز",HELD:"حجز مؤقت"} as Record<string,string>)[status]||"غير متاح":status;
  const [unitFilter, setUnitFilter] = useState<"ALL" | "AVAILABLE" | "RESERVED" | "HELD" | "SOLD">("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // Modals
  const [showAddDev, setShowAddDev] = useState(false);
  const [showAddSector, setShowAddSector] = useState(false);
  const [photos,setPhotos]=useState<string[]>([]);
  const [planUrl,setPlanUrl]=useState("");
  const [uploadingPhotos,setUploadingPhotos]=useState(false);
  const [uploadingPlan,setUploadingPlan]=useState(false);
  const mediaPending=uploadingPhotos||uploadingPlan;
  const [showAddUnits, setShowAddUnits] = useState(false);
  const [showEditPlans, setShowEditPlans] = useState(false);
  const [unitSelection,setActiveUnit]=useState<ReUnit|null>(null);
  const activeUnit=unitSelection?developers.flatMap(d=>d.sectors).flatMap(sector=>sector.units).find(u=>u.id===unitSelection.id):null;
  const [buyerNameInput, setBuyerNameInput] = useState("");
  const [selectedPlanId, setSelectedPlanId] = useState<string>("");

  // Developer form
  const [devForm, setDevForm] = useState({
    commissionRate:"",
    nameEn: "",
    nameAr: "",
    locationEn: "New Cairo & North Coast",
    locationAr: "القاهرة الجديدة والساحل الشمالي",
    coverImage:
      "https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&w=1200&q=80",
  });

  // Sector + Multi-Payment-Plan form
  const [sectorForm, setSectorForm] = useState({
    nameEn: "",
    nameAr: "",
    unitPrefix: "APT",
    numberOfApartments: 16,
    avgPrice: 0,
    avgAreaSqm: 165,
    paymentPlans: makeInitialPlans(),
  });

  // Edit Existing Sector Payment Plans state
  const [editPlansList, setEditPlansList] = useState<SectorPaymentPlan[]>([]);

  // Add Apartments inside Open Sector state
  const [addUnitsMode, setAddUnitsMode] = useState<"BULK" | "SINGLE">("BULK");
  const [addUnitsForm, setAddUnitsForm] = useState({
    count: 4,
    avgPrice: 0,
    avgAreaSqm: 165,
    unitCode: "",
    floor: 5,
    areaSqm: 170,
    price: 0,
  });

  // Live background sync every 8 seconds so units marked SOLD turn RED for everyone
  useEffect(() => {
    const interval = setInterval(() => {
      if (typeof document !== "undefined" && document.visibilityState === "visible") {
        router.refresh();
      }
    }, 8000);
    return () => clearInterval(interval);
  }, [router]);

  const notify = (type: "ok" | "err", text: string) => {
    setFeedback({ type, text });
    setTimeout(() => setFeedback(null), 4500);
  };

  const selectedDev = developers.find((d) => d.id === selectedDevId) || null;
  const activeSector =
    selectedDev?.sectors.find((s) => s.id === selectedSectorId) ||
    selectedDev?.sectors[0] ||
    null;

  const activeSectorPlans: SectorPaymentPlan[] = activeSector?.paymentPlans ?? [];

  // Global KPI stats
  const totalDevs = developers.length;
  const totalSectors = developers.reduce((sum, d) => sum + d.sectors.length, 0);
  const totalAvailable = developers.reduce((sum, d) => sum + d.availableCount, 0);
  const totalSold = developers.reduce((sum, d) => sum + d.soldCount, 0);

  const filteredDevelopers = developers.filter((d) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      d.nameEn.toLowerCase().includes(q) ||
      d.nameAr.includes(searchQuery) ||
      d.locationEn.toLowerCase().includes(q) ||
      d.locationAr.includes(q) ||
      d.sectors.some(s => s.nameEn.toLowerCase().includes(q) || s.nameAr.toLowerCase().includes(q))
    );
  });

  const handleOpenDeveloper = (dev: ReDeveloperWithInventory) => {
    setSelectedDevId(dev.id);
    setSelectedSectorId(dev.sectors[0]?.id ?? null);
    setUnitFilter("ALL");
  };

  const handleOpenAddUnitsModal = () => {
    if (!activeSector) return;
    const nextNum = (activeSector.units.length || 0) + 1;
    setAddUnitsMode("BULK");
    setAddUnitsForm({
      count: 4,
      avgPrice: Number(activeSector.avgPrice || 0),
      avgAreaSqm: Number(activeSector.avgAreaSqm || 165),
      unitCode: `${activeSector.unitPrefix}-${100 + nextNum}`,
      floor: Math.floor(nextNum / 4) + 1,
      areaSqm: Number(activeSector.avgAreaSqm || 165),
      price: Number(activeSector.avgPrice || 0),
    });
    setPhotos([]);setPlanUrl("");
    setShowAddUnits(true);
  };

  const handleOpenEditPlansModal = () => {
    if (!activeSector) return;
    const existing = activeSector.paymentPlans ?? [];
    setEditPlansList(existing.length > 0 ? [...existing] : makeInitialPlans());
    setShowEditPlans(true);
  };

  const handleCreateDeveloper = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const res = await createDeveloperAction(devForm);
    setBusy(false);
    if (res.success && res.data) {
      setShowAddDev(false);
      setDevForm({ ...devForm, nameEn: "", nameAr: "",commissionRate:"",coverImage:"" });
      notify("ok", isArabic ? "تمت إضافة المطور العقاري بنجاح" : `Developer "${res.data.nameEn}" added!`);
      router.refresh();
    } else {
      notify("err", res.error || "Failed to add developer");
    }
  };

  const handleCreateSector = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDev) return;
    setBusy(true);
    const res = await createSectorWithUnitsAction({
      developerId: selectedDev.id,
      nameEn: sectorForm.nameEn,
      nameAr: sectorForm.nameAr,
      unitPrefix: sectorForm.unitPrefix,
      numberOfApartments: sectorForm.numberOfApartments,
      avgPrice: sectorForm.avgPrice,
      avgAreaSqm: sectorForm.avgAreaSqm,
      paymentPlans: sectorForm.paymentPlans,
    });
    setBusy(false);
    if (res.success && res.data) {
      setShowAddSector(false);
      setSelectedSectorId(res.data.id);
      setSectorForm({
        nameEn: "",
        nameAr: "",
        unitPrefix: "APT",
        numberOfApartments: 16,
        avgPrice: 0,
        avgAreaSqm: 165,
        paymentPlans: makeInitialPlans(),
      });
      notify(
        "ok",
        isArabic
          ? `تمت إضافة القطاع وتوليد ${sectorForm.numberOfApartments} شقة مع خطط السداد`
          : `Sector added with ${sectorForm.numberOfApartments} apartments & ${sectorForm.paymentPlans.length} payment plan(s)!`
      );
      router.refresh();
    } else {
      notify("err", res.error || "Failed to add sector");
    }
  };

  const handleSaveEditedPlans = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSector) return;
    setBusy(true);
    const res = await updateSectorPaymentPlansAction({
      sectorId: activeSector.id,
      paymentPlans: editPlansList,
    });
    setBusy(false);
    if (res.success) {
      setShowEditPlans(false);
      notify("ok", isArabic ? "تم تحديث خطط السداد بنجاح" : "Sector payment plans updated!");
      router.refresh();
    } else {
      notify("err", res.error || "Failed to update payment plans");
    }
  };

  const handleAddUnitsToOpenSector = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSector || mediaPending || busy) return;
    setBusy(true);
    const res = await addUnitsToSectorAction({
      sectorId: activeSector.id,
      photos, floorPlanUrl:planUrl,
      mode: addUnitsMode,
      count: addUnitsForm.count,
      avgPrice: addUnitsForm.avgPrice,
      avgAreaSqm: addUnitsForm.avgAreaSqm,
      unitCode: addUnitsForm.unitCode,
      floor: addUnitsForm.floor,
      areaSqm: addUnitsForm.areaSqm,
      price: addUnitsForm.price,
    });
    setBusy(false);
    if (res.success) {
      setShowAddUnits(false);
      notify(
        "ok",
        isArabic
          ? `تمت إضافة ${res.addedCount} شقة جديدة إلى قطاع ${activeSector.nameAr}!`
          : `Added ${res.addedCount} new apartment(s) to ${activeSector.nameEn}!`
      );
      router.refresh();
    } else {
      notify("err", res.error || "Failed to add apartments");
    }
  };

  const handleMarkSold = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeUnit) return;
    const chosenPlan =
      activeSectorPlans.find((p) => p.id === selectedPlanId) || activeSectorPlans[0];
    const planLabel = chosenPlan
      ? isArabic
        ? chosenPlan.labelAr || chosenPlan.labelEn
        : chosenPlan.labelEn
      : undefined;

    setBusy(true);
    const res = await markUnitSoldAction({
      unitId: activeUnit.id,
      buyerName: buyerNameInput,
      selectedPaymentPlan: planLabel,
    });
    setBusy(false);
    if (res.success) {
      const code = activeUnit.unitCode;
      setActiveUnit(null);
      setBuyerNameInput("");
      notify(
        "ok",
        isArabic
          ? `تم تحويل الوحدة ${code} إلى مباعة (أحمر) وظهورها لجميع الوسطاء!`
          : `Unit ${code} marked SOLD (RED) — updated live for all brokers!`
      );
      router.refresh();
    } else {
      notify("err", res.error || "Could not mark unit as sold");
    }
  };

  const handleReopenUnit = async (unitId: number) => {
    setBusy(true);
    const res = await reopenUnitAvailableAction(unitId);
    setBusy(false);
    if (res.success) {
      setActiveUnit(null);
      notify("ok", isArabic ? "تم إعادة فتح الوحدة كمتاحة (أخضر)" : "Unit reopened as AVAILABLE (Green)");
      router.refresh();
    } else {
      notify("err", res.error || "Failed to reopen unit");
    }
  };

  const headingFont = isArabic ? "font-arabic" : "font-sans";

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1.5">
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-700 dark:text-emerald-400 text-[10px] font-bold uppercase ${headingFont}`}
            >
              <Building2 size={11} />
              <span>{isArabic ? "مخزون المطورين والوحدات العقارية" : "BROKERAGE DEVELOPER INVENTORY"}</span>
            </span>
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-500/10 border border-blue-500/25 text-blue-700 dark:text-blue-400 text-[10px] font-bold ${headingFont}`}
            >
              <Radio size={10} className="animate-pulse" />
              <span>{isArabic ? "تحديث حي لجميع الوسطاء" : "Live Multi-Broker Sync"}</span>
            </span>
            {isSuperAdmin ? (
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/25 text-amber-700 dark:text-amber-400 text-[10px] font-bold ${headingFont}`}
              >
                <ShieldCheck size={10} />
                <span>{isArabic ? "صلاحية المدير العام (إدارة كاملة)" : "Super Admin Control"}</span>
              </span>
            ) : (
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-chip border border-line text-muted text-[10px] font-bold ${headingFont}`}
              >
                <UserCheck size={10} />
                <span>
                  {isArabic
                    ? "وضع المبيعات (اضغط على أي شقة لتحديدها كمباعة)"
                    : "Sales View • Click Available Unit to Mark Sold"}
                </span>
              </span>
            )}
          </div>

          <h1 className={`text-2xl sm:text-3xl font-extrabold text-ink ${headingFont}`}>
            {selectedDev
              ? isArabic
                ? `${selectedDev.nameAr} — القطاعات والشقق`
                : `${selectedDev.nameEn} — Sectors & Apartments`
              : isArabic
              ? "المناطق والقطاعات والوحدات"
              : "Areas, Sectors & Units"}
          </h1>
          <p className={`text-xs text-muted mt-1 ${isArabic ? "font-arabic" : "font-sans"}`}>
            {isArabic
              ? "استعرض القطاعات والوحدات وخطط السداد. الأسعار وحالة التوفر بيانات تجريبية."
              : "Explore sectors, unit availability and payment plans. Prices and availability are illustrative."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {selectedDev && (
            <button
              type="button"
              onClick={() => {
                setSelectedDevId(null);
                setSelectedSectorId(null);
              }}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-chip hover:bg-chip-hover text-ink border border-line text-xs font-bold transition-all cursor-pointer ${headingFont}`}
            >
              <ArrowLeft size={14} className="rtl:rotate-180" />
              <span>{isArabic ? "كل المناطق" : "All Areas"}</span>
            </button>
          )}

          {isSuperAdmin && !selectedDev && (
            <button
              type="button"
              onClick={() => setShowAddDev(true)}
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#D4AF37] hover:bg-[#DEC164] text-[#0B1428] text-xs font-bold transition-all shadow-lg shadow-[#D4AF37]/20 cursor-pointer ${headingFont}`}
            >
              <Plus size={15} />
              <span>{isArabic ? "إضافة مطور عقاري" : "Add Developer"}</span>
            </button>
          )}

          {isSuperAdmin && selectedDev && (
            <button
              type="button"
              onClick={() => setShowAddSector(true)}
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#D4AF37] hover:bg-[#DEC164] text-[#0B1428] text-xs font-bold transition-all shadow-lg shadow-[#D4AF37]/20 cursor-pointer ${headingFont}`}
            >
              <Plus size={15} />
              <span>{isArabic ? "إضافة قطاع + شقق" : "Add Sector & Apartments"}</span>
            </button>
          )}
        </div>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          className={`px-4 py-3 rounded-xl border text-xs font-bold flex items-center gap-2 ${headingFont} ${
            feedback.type === "ok"
              ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-400"
              : "bg-rose-500/10 border-rose-500/30 text-rose-700 dark:text-rose-400"
          }`}
        >
          {feedback.type === "ok" ? <CheckCircle2 size={15} /> : <XCircle size={15} />}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* 4 Summary KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="p-4 rounded-2xl bg-surface border border-line shadow-sm">
          <div className={`text-[11px] font-bold uppercase text-muted ${headingFont}`}>
            {isArabic ? "المناطق" : "Areas"}
          </div>
          <div className="text-2xl font-sans font-extrabold text-ink mt-1.5 tabular-nums">{totalDevs}</div>
        </div>
        <div className="p-4 rounded-2xl bg-surface border border-line shadow-sm">
          <div className={`text-[11px] font-bold uppercase text-muted ${headingFont}`}>
            {isArabic ? "القطاعات والمشاريع" : "Active Sectors"}
          </div>
          <div className="text-2xl font-sans font-extrabold text-ink mt-1.5 tabular-nums">{totalSectors}</div>
        </div>
        <div className="p-4 rounded-2xl bg-surface border border-emerald-500/30 shadow-sm">
          <div className={`text-[11px] font-bold uppercase text-emerald-700 dark:text-emerald-400 ${headingFont}`}>
            {isArabic ? "شقق متاحة (أخضر)" : "Available Units (Green)"}
          </div>
          <div className="text-2xl font-sans font-extrabold text-emerald-700 dark:text-emerald-400 mt-1.5 tabular-nums">
            {totalAvailable}
          </div>
        </div>
        <div className="p-4 rounded-2xl bg-surface border border-rose-500/30 shadow-sm">
          <div className={`text-[11px] font-bold uppercase text-rose-700 dark:text-rose-400 ${headingFont}`}>
            {isArabic ? "شقق مباعة (أحمر)" : "Sold Units (Red)"}
          </div>
          <div className="text-2xl font-sans font-extrabold text-rose-700 dark:text-rose-400 mt-1.5 tabular-nums">
            {totalSold}
          </div>
        </div>
      </div>

      {/* =================================================================== */}
      {/* LEVEL 1: DEVELOPER BOXES GRID                                       */}
      {/* =================================================================== */}
      {!selectedDev && (
        <div className="space-y-4">
          <div className="relative max-w-md">
            <Search size={14} className="absolute start-3.5 top-1/2 -translate-y-1/2 text-muted" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                isArabic
                  ? "ابحث عن منطقة أو قطاع…"
                  : "Search areas or sectors…"
              }
              className="w-full ps-10 pe-4 py-2.5 rounded-xl bg-surface border border-line text-xs text-ink focus:outline-none focus:border-[#D4AF37] shadow-xs"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredDevelopers.map((dev) => {
              const soldPct = dev.totalUnits > 0 ? Math.round((dev.soldCount / dev.totalUnits) * 100) : 0;
              return (
                <div
                  key={dev.id}
                  onClick={() => handleOpenDeveloper(dev)}
                  className="group rounded-2xl bg-surface border border-line hover:border-emerald-500/50 overflow-hidden shadow-md hover:shadow-xl transition-all cursor-pointer flex flex-col justify-between"
                >
                  {/* Cover Image */}
                  <div data-theme-isolated="dark" className="relative h-44 w-full overflow-hidden bg-chip">
                    <img
                      src={dev.coverImage}
                      alt={dev.nameEn}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />

                    <div className="absolute top-3 inset-x-3 flex items-center justify-between">
                      <span
                        className={`px-2.5 py-1 rounded-lg bg-black/70 backdrop-blur-md text-white text-[10px] font-bold border border-white/15 ${headingFont}`}
                      >
                        {dev.sectors.length} {dev.sectors.length === 1 ? (isArabic ? "قطاع" : "Sector") : (isArabic ? "قطاعات" : "Sectors")}
                      </span>
                      {canDelete && (
                        <button
                          type="button"
                          onClick={async (e) => {
                            e.stopPropagation();
                            if (!confirm(`Delete developer "${dev.nameEn}" and all its sectors/units?`)) return;
                            await deleteDeveloperAction(dev.id);
                            router.refresh();
                          }}
                          className="p-1.5 rounded-lg bg-rose-600/80 hover:bg-rose-600 text-white transition-colors cursor-pointer"
                          title="Delete Developer"
                        >
                          <Trash2 size={13} />
                        </button>
                      )}
                    </div>

                    <div className="absolute bottom-3 inset-x-4 flex items-end justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-[#D4AF37] hover:bg-[#DEC164] text-[#0B1428] font-sans font-extrabold text-xs flex items-center justify-center shadow-lg border border-white/20 shrink-0">
                          {dev.logoInitials}
                        </div>
                        <div>
                          <h2 className="text-base font-extrabold text-white leading-tight">
                            {isArabic ? dev.nameAr : dev.nameEn}
                          </h2>
                          <div className="text-[11px] text-white/80 font-medium">
                            {isArabic ? dev.nameEn : dev.nameAr}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="p-5 space-y-4">
                    <div className="flex items-center gap-1.5 text-xs text-muted">
                      <MapPin size={13} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
                      <span className="truncate">{isArabic ? dev.locationAr : dev.locationEn}</span>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {dev.sectors.length === 0 ? (
                        <span className="text-[11px] text-muted italic">
                          {isArabic ? "لا توجد قطاعات بعد" : "No sectors added yet"}
                        </span>
                      ) : (
                        dev.sectors.slice(0, 3).map((s) => (
                          <button
                            type="button"
                            onClick={event => {
                              event.stopPropagation();
                              handleOpenDeveloper(dev);
                              setSelectedSectorId(s.id);
                            }}
                            key={s.id}
                            className={`px-2 py-0.5 rounded-md bg-chip hover:border-[#D4AF37] cursor-pointer border border-line text-[10px] font-semibold text-ink ${headingFont}`}
                          >
                            {isArabic ? s.nameAr : s.nameEn} ({s.units.length})
                          </button>
                        ))
                      )}
                    </div>

                    <div className="space-y-1.5 pt-2 border-t border-line">
                      <div className={`flex items-center justify-between text-[11px] font-bold ${headingFont}`}>
                        <span className="text-emerald-700 dark:text-emerald-400">
                          {dev.availableCount} {isArabic ? "متاح" : "Available"}
                        </span>
                        <span className="text-rose-600 dark:text-rose-400">
                          {dev.soldCount} {isArabic ? "مباع" : "Sold"} ({soldPct}%)
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-emerald-500/20 overflow-hidden">
                        <div
                          className="h-full bg-rose-600 rounded-full transition-all duration-500"
                          style={{ width: `${soldPct}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* LEVEL 2: INSIDE A DEVELOPER -> SECTORS, PAYMENT PLANS & UNITS       */}
      {/* =================================================================== */}
      {selectedDev && (
        <div className="space-y-5">
          {/* Sector Tabs */}
          <div className="flex flex-wrap items-center gap-2 p-2 rounded-2xl bg-surface border border-line shadow-sm">
            {selectedDev.sectors.length === 0 ? (
              <div className={`p-4 text-xs text-muted w-full text-center ${headingFont}`}>
                {isArabic
                  ? "لا توجد قطاعات في هذا المطور بعد. اضغط (إضافة قطاع + شقق) للبدء."
                  : "No sectors added under this developer yet. Click 'Add Sector & Apartments' to create one."}
              </div>
            ) : (
              selectedDev.sectors.map((sec) => {
                const isActive = activeSector?.id === sec.id;
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => setSelectedSectorId(sec.id)}
                    className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${headingFont} ${
                      isActive
                        ? "bg-[#D4AF37] hover:bg-[#DEC164] text-[#0B1428] shadow-md shadow-[#D4AF37]/20"
                        : "bg-chip hover:bg-chip-hover text-ink"
                    }`}
                  >
                    <Layers size={14} />
                    <span>{isArabic ? sec.nameAr : sec.nameEn}</span>
                    <span
                      className={`px-1.5 py-0.5 rounded text-[10px] font-sans ${
                        isActive ? "bg-white/20 text-white" : "bg-surface text-muted"
                      }`}
                    >
                      {sec.availableCount}/{sec.units.length}
                    </span>
                  </button>
                );
              })
            )}
          </div>

          {/* Active Sector Card */}
          {activeSector && (
            <div className="rounded-2xl border border-line bg-surface shadow-sm overflow-hidden">
              {/* Sector Toolbar */}
              <div className="p-4 sm:p-5 border-b border-line flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h2 className="text-base font-extrabold text-ink">
                      {isArabic ? activeSector.nameAr : activeSector.nameEn}
                    </h2><InventoryMedia key={activeSector.id} id={activeSector.id} kind="sector" editable={isSuperAdmin} initial={activeSector.coverImage?[activeSector.coverImage]:[]}/>
                    <span className={`px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30 text-[10px] font-bold ${headingFont}`}>
                      {activeSector.availableCount} {isArabic ? "متاح" : "Available"}
                    </span>
                    <span className={`px-2 py-0.5 rounded-md bg-rose-500/15 text-rose-700 dark:text-rose-400 border border-rose-500/30 text-[10px] font-bold ${headingFont}`}>
                      {activeSector.soldCount} {isArabic ? "مباع" : "Sold"}
                    </span>
                  </div>
                  <p className={`text-[11px] text-muted mt-1 ${isArabic ? "font-arabic" : "font-sans"}`}>
                    {isArabic
                      ? "اضغط على أي شقة خضراء لاختيار خطة السداد وتحديدها كمباعة (ستتحول للأحمر فوراً أمام الجميع)"
                      : "Click any green apartment tile to pick a payment plan and mark it SOLD (turns RED globally)"}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {/* Add Apartments INSIDE this Open Sector (Super Admin) */}
                  {isSuperAdmin && (
                    <button
                      type="button"
                      onClick={handleOpenAddUnitsModal}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#D4AF37] hover:bg-[#DEC164] text-[#0B1428] text-xs font-bold shadow-sm transition-colors cursor-pointer ${headingFont}`}
                    >
                      <Plus size={14} />
                      <span>{isArabic ? "إضافة شقق للقطاع" : "Add Apartments"}</span>
                    </button>
                  )}

                  {/* Availability Filter */}
                  <div className="flex items-center gap-1 p-1 rounded-xl bg-chip border border-line">
                    {(["ALL", "AVAILABLE", "RESERVED", "HELD", "SOLD"] as const).map((f) => (
                      <button
                        key={f}
                        type="button"
                        onClick={() => setUnitFilter(f)}
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-sans font-bold cursor-pointer transition-colors ${
                          unitFilter === f
                            ? f === "SOLD"
                              ? "bg-rose-600 text-white"
                              : "bg-[#D4AF37] hover:bg-[#DEC164] text-[#0B1428]"
                            : "text-muted hover:text-ink"
                        }`}
                      >
                        {statusLabel(f)}
                      </button>
                    ))}
                  </div>

                  {canDelete && (
                    <button
                      type="button"
                      onClick={async () => {
                        if (
                          !confirm(
                            `Delete sector "${activeSector.nameEn}" and all its ${activeSector.units.length} apartments?`
                          )
                        )
                          return;
                        await deleteSectorAction(activeSector.id);
                        setSelectedSectorId(null);
                        router.refresh();
                      }}
                      className="p-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 border border-rose-500/30 cursor-pointer"
                      title="Delete Sector"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </div>

              {/* Payment Plans Strip Inside Open Sector */}
              <div className="px-5 py-4 bg-chip/20 border-b border-line space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <CreditCard size={14} className="text-amber-600 dark:text-amber-400" />
                    <span className={`text-xs font-extrabold text-ink uppercase ${headingFont}`}>
                      {isArabic ? "خطط السداد المتاحة لهذا القطاع" : "Available Payment Plans for This Sector"}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/25 text-amber-700 dark:text-amber-400 text-[10px] font-sans font-bold">
                      {activeSectorPlans.length} {isArabic ? "خطط" : "Options"}
                    </span>
                  </div>

                  {isSuperAdmin && (
                    <button
                      type="button"
                      onClick={handleOpenEditPlansModal}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface hover:bg-chip border border-line text-[11px] font-bold text-ink cursor-pointer transition-colors ${headingFont}`}
                    >
                      <Pencil size={12} className="text-emerald-600 dark:text-emerald-400" />
                      <span>{isArabic ? "تعديل / إضافة خطط السداد" : "Edit Payment Plans"}</span>
                    </button>
                  )}
                </div>

                {activeSectorPlans.length === 0 ? (
                  <div className="text-xs text-muted">
                    {isArabic ? "لم يتم تحديد خطط سداد لهذا القطاع بعد." : "No payment plans configured yet."}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    {activeSectorPlans.map((plan) => (
                      <div
                        key={plan.id}
                        className="p-3 rounded-xl bg-surface border border-line flex items-start justify-between gap-2 shadow-xs"
                      >
                        <div className="space-y-1 min-w-0">
                          <div className={`text-xs font-bold text-ink ${isArabic ? "font-arabic" : ""}`}>
                            {isArabic ? plan.labelAr || plan.labelEn : plan.labelEn}
                          </div>
                          <div className="flex flex-wrap items-center gap-2 text-[10px] font-sans text-muted">
                            <span className="inline-flex items-center gap-1">
                              <Percent size={10} className="text-emerald-600 dark:text-emerald-400" />
                              {isArabic ? `مقدم ${plan.downPaymentPercent}%` : `${plan.downPaymentPercent}% Down`}
                            </span>
                            <span>•</span>
                            <span className="inline-flex items-center gap-1">
                              <CalendarClock size={10} className="text-blue-600 dark:text-blue-400" />
                              {plan.frequency === "CASH"
                                ? isArabic
                                  ? "كاش فوري"
                                  : "Full Cash"
                                : isArabic
                                ? `${plan.years} سنوات (${plan.frequency})`
                                : `${plan.years}Y ${plan.frequency.replace("_", " ")}`}
                            </span>
                          </div>
                        </div>

                        {Number(plan.discountPercent || 0) > 0 && (
                          <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-400 text-[10px] font-sans font-extrabold shrink-0">
                            -{plan.discountPercent}%
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Legend */}
              <div className={`px-5 py-2.5 bg-chip/30 border-b border-line flex flex-wrap items-center gap-5 text-[11px] ${headingFont}`}>
                <div className="flex items-center gap-2">
                  <span className="w-3.5 h-3.5 rounded bg-emerald-500/25 border-2 border-emerald-500" />
                  <span className="text-ink font-semibold">
                    {isArabic ? "متاح للبيع (اضغط لاختيار خطة السداد والبيع)" : "Available (Click to Choose Plan & Mark Sold)"}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3.5 h-3.5 rounded bg-rose-600 border-2 border-rose-500" />
                  <span className="text-ink font-semibold">
                    {isArabic ? "مباع (محجوز ومغلق للجميع)" : "SOLD (Locked Red for Everyone)"}
                  </span>
                </div>
              </div>

              {/* Apartments Grid */}
              <div className="p-5 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                {activeSector.units
                  .filter((u) => (unitFilter === "ALL" ? true : u.status === unitFilter))
                  .map((unit) => {
                    const isSold = unit.status === "SOLD";
                    return (
                      <button
                        key={unit.id}
                        type="button"
                        onClick={() => {
                          setActiveUnit(unit);
                          setBuyerNameInput(unit.buyerName || "");
                          setSelectedPlanId(activeSectorPlans[0]?.id || "");
                        }}
                        className={`p-3.5 rounded-xl border-2 text-start transition-all cursor-pointer flex flex-col justify-between gap-2 relative overflow-hidden ${
                          isSold
                            ? "bg-rose-600/15 border-rose-500 hover:bg-rose-600/25 shadow-sm shadow-rose-600/15"
                            : unit.status!=="AVAILABLE" ? "bg-amber-500/10 border-amber-500/60" : "bg-emerald-500/10 border-emerald-500/40 hover:border-emerald-500 hover:bg-emerald-500/20 hover:-translate-y-0.5 shadow-xs"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span
                            className={`text-xs font-sans font-extrabold ${
                              isSold ? "text-rose-700 dark:text-rose-300" : "text-ink"
                            }`}
                            dir="ltr"
                          >
                            {unit.unitCode}
                          </span>
                          <span
                            className={`px-1.5 py-0.5 rounded text-[9px] font-extrabold uppercase ${headingFont} ${
                              isSold ? "bg-rose-600 text-white" : "bg-[#D4AF37] hover:bg-[#DEC164] text-[#0B1428]"
                            }`}
                          >
                            {statusLabel(unit.status)}
                          </span>
                        </div>

                        <div className="space-y-0.5">
                          <div className="text-[11px] font-sans text-muted flex items-center gap-1">
                            <Home size={10} />
                            <span>
                              F{unit.floor} • {unit.areaSqm}m²
                            </span>
                          </div>
                          <div className="text-[11px] text-muted">
                            {[unit.bedrooms && (isArabic ? `${unit.bedrooms} غرف` : `${unit.bedrooms} beds`),
                              unit.deliveryYear && (isArabic ? `تسليم ${unit.deliveryYear}` : `Delivery ${unit.deliveryYear}`)
                            ].filter(Boolean).join(" • ")}
                          </div>
                          <div className="text-xs font-sans font-bold text-ink tabular-nums" dir="ltr">
                            {fmtPriceShort(unit.price)}
                          </div>
                        </div>

                        {isSold && (
                          <div className="pt-1.5 border-t border-rose-500/25 text-[10px] font-sans text-rose-700 dark:text-rose-300 truncate">
                            {unit.buyerName || "Sold"} • {unit.soldByName?.split(" ")[0] || "Broker"}
                          </div>
                        )}
                      </button>
                    );
                  })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* =================================================================== */}
      {/* MODAL: MARK APARTMENT AS SOLD + PAYMENT PLAN SELECTOR               */}
      {/* =================================================================== */}
      {activeUnit && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          onClick={() => setActiveUnit(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl bg-surface border border-line p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto"
          >
            <InventoryMedia kind="photos" id={activeUnit.id} initial={activeUnit.photos||[]} editable={isSuperAdmin}/>
            <InventoryMedia kind="plan" id={activeUnit.id} initial={activeUnit.floorPlanUrl?[activeUnit.floorPlanUrl]:[]} editable={isSuperAdmin}/>
            {activeUnit.status==="AVAILABLE"&&!isSuperAdmin?<div className="flex items-center justify-between"><b>{activeUnit.unitCode} · {statusLabel(activeUnit.status)}</b><button onClick={()=>setActiveUnit(null)}>{isArabic?"إغلاق":"Close"}</button></div>:activeUnit.status === "AVAILABLE" ? (
              <form onSubmit={handleMarkSold} className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <span className={`text-[10px] font-bold uppercase text-emerald-700 dark:text-emerald-400 ${headingFont}`}>
                      {isArabic ? "تأكيد بيع الشقة / الوحدة" : "MARK APARTMENT AS SOLD"}
                    </span>
                    <h3 className="text-lg font-sans font-extrabold text-ink mt-0.5" dir="ltr">
                      {activeUnit.unitCode} • {activeUnit.areaSqm}m² (Floor {activeUnit.floor})
                    </h3>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 font-sans font-bold text-xs shrink-0">
                    {fmtPriceShort(activeUnit.price)}
                  </span>
                </div>

                {/* Payment Plan Choice if Sector has Plans */}
                {activeSectorPlans.length > 0 && (
                  <div className="space-y-2.5">
                    <div className={`text-xs font-bold text-ink ${headingFont}`}>
                      {isArabic ? "اختر خطة السداد المتفق عليها:" : "Select Client Payment Plan:"}
                    </div>
                    <div className="space-y-2">
                      {activeSectorPlans.map((plan) => {
                        const isPicked =
                          (selectedPlanId || activeSectorPlans[0]?.id) === plan.id;
                        const metrics = computePlanMetrics(parseFloat(activeUnit.price), plan);
                        return (
                          <button
                            key={plan.id}
                            type="button"
                            onClick={() => setSelectedPlanId(plan.id)}
                            className={`w-full p-3 rounded-xl border text-start transition-all cursor-pointer space-y-1.5 ${
                              isPicked
                                ? "border-emerald-500 bg-emerald-500/10 shadow-xs"
                                : "border-line bg-chip/30 hover:border-emerald-500/40"
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className={`text-xs font-bold text-ink ${isArabic ? "font-arabic" : ""}`}>
                                {isArabic ? plan.labelAr || plan.labelEn : plan.labelEn}
                              </span>
                              {metrics.discountPct > 0 && (
                                <span className="px-1.5 py-0.5 rounded bg-[#D4AF37] hover:bg-[#DEC164] text-[#0B1428] text-[10px] font-sans font-bold">
                                  -{metrics.discountPct}%
                                </span>
                              )}
                            </div>
                            <div className="flex flex-wrap items-center gap-3 text-[11px] font-sans text-muted" dir="ltr">
                              <span>
                                Total: <strong className="text-ink">{fmtExactEgp(metrics.effectivePrice)}</strong>
                              </span>
                              <span>•</span>
                              <span>
                                Down: <strong className="text-emerald-700 dark:text-emerald-400">{fmtExactEgp(metrics.downPaymentAmount)}</strong>
                              </span>
                              {metrics.totalInstallments > 0 && (
                                <>
                                  <span>•</span>
                                  <span>
                                    Installment ({metrics.totalInstallments}x):{" "}
                                    <strong className="text-ink">{fmtExactEgp(metrics.perInstallment)}</strong>
                                  </span>
                                </>
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <label className="block space-y-1 text-xs">
                  <span className={`text-muted font-semibold ${headingFont}`}>
                    {isArabic ? "اسم المشتري (اختياري)" : "Buyer Name (Optional)"}
                  </span>
                  <input
                    value={buyerNameInput}
                    onChange={(e) => setBuyerNameInput(e.target.value)}
                    placeholder={isArabic ? "مثال: م. أحمد محمود" : "e.g. Eng. Ahmed Mahmoud"}
                    className="w-full px-3 py-2.5 rounded-xl bg-input border border-line text-ink"
                  />
                </label>

                <div className={`p-3 rounded-xl bg-rose-500/10 border border-rose-500/25 text-xs text-rose-700 dark:text-rose-300 ${isArabic ? "font-arabic" : ""}`}>
                  {isArabic
                    ? `بمجرد التأكيد ستتحول الوحدة ${activeUnit.unitCode} إلى اللون الأحمر (مباع) أمام جميع فريق المبيعات والإدارة باسمك (${currentUserName}).`
                    : `Confirming will immediately turn unit ${activeUnit.unitCode} RED (SOLD) for all brokers and admins under your name (${currentUserName}).`}
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setActiveUnit(null)}
                    className={`px-4 py-2 rounded-xl bg-chip text-ink text-xs font-bold cursor-pointer ${headingFont}`}
                  >
                    {isArabic ? "إلغاء" : "Cancel"}
                  </button>
                  <button
                    type="submit"
                    disabled={busy}
                    className={`px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-md shadow-rose-600/25 cursor-pointer ${headingFont}`}
                  >
                    {busy ? "..." : isArabic ? "تأكيد البيع (تحويل للأحمر)" : "Mark as SOLD (Turn Red)"}
                  </button>
                </div>
              </form>
            ) : activeUnit.status!=="SOLD" ? (
              <div className="space-y-3">
                <strong>{activeUnit.unitCode} · {statusLabel(activeUnit.status)}</strong>
                {activeUnit.holdUntil && <p>{isArabic?"حتى":"Until"} {new Date(activeUnit.holdUntil).toLocaleString(isArabic?"ar-EG":"en-GB",{timeZone:"Africa/Cairo"})}</p>}
                <p>{isArabic?"هذه الوحدة غير متاحة للبيع.":"This apartment is unavailable for sale."}</p>
                <button type="button" className="rounded-lg bg-chip p-3" onClick={()=>setActiveUnit(null)}>{isArabic?"إغلاق":"Close"}</button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <span className={`px-2 py-0.5 rounded bg-rose-600 text-white text-[10px] font-bold uppercase ${headingFont}`}>
                      {isArabic ? "تم البيع — SOLD" : "SOLD UNIT"}
                    </span>
                    <h3 className="text-lg font-sans font-extrabold text-ink mt-1" dir="ltr">
                      {activeUnit.unitCode} • {activeUnit.areaSqm}m² (Floor {activeUnit.floor})
                    </h3>
                  </div>
                  <span className="font-sans font-extrabold text-rose-700 dark:text-rose-400 text-sm">
                    {fmtPriceShort(activeUnit.price)}
                  </span>
                </div>

                <div className="p-4 rounded-xl bg-chip/50 border border-line space-y-2.5 text-xs">
                  <div className="flex justify-between gap-2">
                    <span className={`text-muted ${headingFont}`}>{isArabic ? "المشتري:" : "Buyer:"}</span>
                    <span className="font-bold text-ink">{activeUnit.buyerName || "Direct Client"}</span>
                  </div>
                  {activeUnit.selectedPaymentPlan && (
                    <div className="flex justify-between gap-2">
                      <span className={`text-muted ${headingFont}`}>{isArabic ? "خطة السداد:" : "Payment Plan:"}</span>
                      <span className="font-bold text-emerald-700 dark:text-emerald-400 text-end">
                        {activeUnit.selectedPaymentPlan}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between gap-2">
                    <span className={`text-muted ${headingFont}`}>{isArabic ? "تم البيع بواسطة:" : "Sold By Broker:"}</span>
                    <span className="font-bold text-ink">{activeUnit.soldByName || "Sales Team"}</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className={`text-muted ${headingFont}`}>{isArabic ? "التوقيت:" : "Sold Date:"}</span>
                    <span className="font-sans text-ink" dir="ltr">
                      {activeUnit.soldAt ? new Date(activeUnit.soldAt).toLocaleString(isArabic?"ar-EG":"en-GB",{timeZone:"Africa/Cairo"}) : "—"}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2">
                  {isSuperAdmin ? (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleReopenUnit(activeUnit.id)}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30 text-xs font-bold cursor-pointer ${headingFont}`}
                    >
                      <RotateCcw size={13} />
                      <span>{isArabic ? "إعادة فتحها كمتاحة" : "Reopen as Available"}</span>
                    </button>
                  ) : (
                    <span className={`text-[11px] text-muted ${headingFont}`}>
                      {isArabic ? "محجوزة ومغلقة بواسطة فريق المبيعات" : "Locked as sold across brokerage"}
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={() => setActiveUnit(null)}
                    className={`px-4 py-2 rounded-xl bg-chip text-ink text-xs font-bold cursor-pointer ${headingFont}`}
                  >
                    {isArabic ? "إغلاق" : "Close"}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* MODAL: ADD DEVELOPER (SUPER ADMIN ONLY)                             */}
      {/* =================================================================== */}
      {showAddDev && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          onClick={() => setShowAddDev(false)}
        >
          <form
            onSubmit={handleCreateDeveloper}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-surface border border-line p-6 space-y-4 shadow-2xl"
          >
            <h3 className={`text-base font-extrabold text-ink uppercase ${headingFont}`}>
              {isArabic ? "إضافة مطور عقاري جديد" : "Add New Real Estate Developer"}
            </h3>
            <div className="space-y-3 text-xs">
              <label className="block space-y-1">
                <span className={`text-muted font-semibold ${headingFont}`}>{isArabic ? "اسم المطور (إنجليزي) *" : "Developer Name (English) *"}</span>
                <input required placeholder="e.g. Mountain View" value={devForm.nameEn} onChange={(e) => setDevForm({ ...devForm, nameEn: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-input border border-line text-ink" />
              </label>
              <label>{isArabic?"نسبة عمولة المطور":"Developer commission"} %
                <input type="number" min="0" max="100" step="0.01" required className="field-input" value={devForm.commissionRate} onChange={e=>setDevForm({...devForm,commissionRate:e.target.value})}/>
              </label>
              <label className="block space-y-1">
                <span className={`text-muted font-semibold ${headingFont}`}>{isArabic ? "اسم المطور (عربي) *" : "Developer Name (Arabic) *"}</span>
                <input required placeholder="مثال: ماونتن فيو" value={devForm.nameAr} onChange={(e) => setDevForm({ ...devForm, nameAr: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-input border border-line text-ink" />
              </label>
              <label className="block space-y-1">
                <span className={`text-muted font-semibold ${headingFont}`}>{isArabic ? "المناطق / المواقع" : "Primary Locations"}</span>
                <input value={devForm.locationEn} onChange={(e) => setDevForm({ ...devForm, locationEn: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-input border border-line text-ink" />
              </label>
              <label className="block space-y-1">
                <span className={`text-muted font-semibold ${headingFont}`}>{isArabic ? "صورة الغلاف" : "Cover image"}</span>
                <InventoryMedia id={0} kind="developer" onChange={coverImage=>setDevForm(prev=>({...prev,coverImage}))}/>
              </label>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowAddDev(false)} className={`px-4 py-2 rounded-xl bg-chip text-ink text-xs font-bold cursor-pointer ${headingFont}`}>{isArabic ? "إلغاء" : "Cancel"}</button>
              <button type="submit" disabled={busy} className={`px-5 py-2 rounded-xl bg-[#D4AF37] hover:bg-[#DEC164] text-[#0B1428] text-xs font-bold cursor-pointer ${headingFont}`}>
                {busy ? "..." : isArabic ? "إضافة المطور" : "Add Developer"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* =================================================================== */}
      {/* MODAL: ADD SECTOR + APARTMENTS + MULTIPLE PAYMENT PLANS             */}
      {/* =================================================================== */}
      {showAddSector && selectedDev && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          onClick={() => setShowAddSector(false)}
        >
          <form
            onSubmit={handleCreateSector}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl rounded-2xl bg-surface border border-line p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto"
          >
            <h3 className={`text-base font-extrabold text-ink uppercase ${headingFont}`}>
              {isArabic
                ? `إضافة قطاع وشقق داخل ${selectedDev.nameAr}`
                : `Add Sector & Apartments — ${selectedDev.nameEn}`}
            </h3>

            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="block space-y-1">
                  <span className={`text-muted font-semibold ${headingFont}`}>{isArabic ? "اسم القطاع / المشروع (إنجليزي) *" : "Sector / Project Name (EN) *"}</span>
                  <input required placeholder="e.g. Mivida Gardens — Phase 5" value={sectorForm.nameEn} onChange={(e) => setSectorForm({ ...sectorForm, nameEn: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-input border border-line text-ink" />
                </label>
                <label className="block space-y-1">
                  <span className={`text-muted font-semibold ${headingFont}`}>{isArabic ? "اسم القطاع (عربي)" : "Sector Name (AR)"}</span>
                  <input placeholder="مثال: ميفيدا جاردنز — المرحلة 5" value={sectorForm.nameAr} onChange={(e) => setSectorForm({ ...sectorForm, nameAr: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-input border border-line text-ink" />
                </label>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <label className="space-y-1">
                  <span className={`text-muted font-semibold ${headingFont}`}>{isArabic ? "عدد الشقق *" : "Apartments *"}</span>
                  <input type="number" min={1} max={120} required value={sectorForm.numberOfApartments} onChange={(e) => setSectorForm({ ...sectorForm, numberOfApartments: Number(e.target.value) })} className="w-full px-3 py-2 rounded-xl bg-input border border-line text-ink font-sans font-bold" />
                </label>
                <label className="space-y-1">
                  <span className={`text-muted font-semibold ${headingFont}`}>{isArabic ? "رمز الوحدة" : "Prefix"}</span>
                  <input required maxLength={6} placeholder="MV" value={sectorForm.unitPrefix} onChange={(e) => setSectorForm({ ...sectorForm, unitPrefix: e.target.value.toUpperCase() })} className="w-full px-3 py-2 rounded-xl bg-input border border-line text-ink font-sans" />
                </label>
                <label className="space-y-1">
                  <span className={`text-muted font-semibold ${headingFont}`}>{isArabic ? "متوسط السعر (ج.م)" : "Avg. Price (EGP)"}</span>
                  <input type="number" required min="1" value={sectorForm.avgPrice||""} onChange={(e) => setSectorForm({ ...sectorForm, avgPrice: Number(e.target.value) })} className="w-full px-3 py-2 rounded-xl bg-input border border-line text-ink font-sans" />
                </label>
                <label className="space-y-1">
                  <span className={`text-muted font-semibold ${headingFont}`}>{isArabic ? "المساحة (م²)" : "Area (m²)"}</span>
                  <input type="number" required value={sectorForm.avgAreaSqm} onChange={(e) => setSectorForm({ ...sectorForm, avgAreaSqm: Number(e.target.value) })} className="w-full px-3 py-2 rounded-xl bg-input border border-line text-ink font-sans" />
                </label>
              </div>

              {/* Multi-Payment Plan Builder */}
              <div className="pt-2 space-y-2.5 border-t border-line">
                <div className="flex items-center justify-between">
                  <span className={`text-xs font-extrabold text-ink flex items-center gap-1.5 ${headingFont}`}>
                    <CreditCard size={14} className="text-amber-600 dark:text-amber-400" />
                    <span>{isArabic ? "خطط السداد المتاحة (يمكن إضافة أكثر من خطة)" : "Sector Payment Plans (Multiple Options Supported)"}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setSectorForm({
                        ...sectorForm,
                        paymentPlans: [
                          ...sectorForm.paymentPlans,
                          {
                            id: `plan-${Date.now()}-${sectorForm.paymentPlans.length + 1}`,
                            labelEn: "5% Down Payment • 8 Years Quarterly",
                            labelAr: "مقدم 5% • تقسيط 8 سنوات ربع سنوي",
                            downPaymentPercent: 5,
                            years: 8,
                            frequency: "QUARTERLY",
                            discountPercent: 0,
                          },
                        ],
                      })
                    }
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30 text-[11px] font-bold cursor-pointer ${headingFont}`}
                  >
                    <Plus size={12} />
                    <span>{isArabic ? "إضافة خطة سداد أخرى" : "Add Payment Plan"}</span>
                  </button>
                </div>

                <div className="space-y-2.5">
                  {sectorForm.paymentPlans.map((plan, idx) => (
                    <div key={plan.id} className="p-3 rounded-xl bg-chip/40 border border-line space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-sans font-bold text-muted uppercase">
                          Plan #{idx + 1}
                        </span>
                        {sectorForm.paymentPlans.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              setSectorForm({
                                ...sectorForm,
                                paymentPlans: sectorForm.paymentPlans.filter((p) => p.id !== plan.id),
                              })
                            }
                            className="text-rose-500 hover:text-rose-400 text-[11px] font-bold cursor-pointer"
                          >
                            {isArabic ? "حذف" : "Remove"}
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <input
                          required
                          placeholder="Plan Label (EN)"
                          value={plan.labelEn}
                          onChange={(e) => {
                            const updated = [...sectorForm.paymentPlans];
                            updated[idx] = { ...plan, labelEn: e.target.value };
                            setSectorForm({ ...sectorForm, paymentPlans: updated });
                          }}
                          className="w-full px-2.5 py-1.5 rounded-lg bg-input border border-line text-ink text-xs"
                        />
                        <input
                          placeholder="وصف الخطة بالعربي"
                          value={plan.labelAr}
                          onChange={(e) => {
                            const updated = [...sectorForm.paymentPlans];
                            updated[idx] = { ...plan, labelAr: e.target.value };
                            setSectorForm({ ...sectorForm, paymentPlans: updated });
                          }}
                          className="w-full px-2.5 py-1.5 rounded-lg bg-input border border-line text-ink text-xs"
                        />
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        <label className="space-y-0.5">
                          <span className="text-[10px] text-muted">{isArabic ? "المقدم (%)" : "Down %"}</span>
                          <input
                            type="number"
                            min={0}
                            max={100}
                            value={plan.downPaymentPercent}
                            onChange={(e) => {
                              const updated = [...sectorForm.paymentPlans];
                              updated[idx] = { ...plan, downPaymentPercent: Number(e.target.value) };
                              setSectorForm({ ...sectorForm, paymentPlans: updated });
                            }}
                            className="w-full px-2.5 py-1.5 rounded-lg bg-input border border-line text-ink font-sans text-xs"
                          />
                        </label>
                        <label className="space-y-0.5">
                          <span className="text-[10px] text-muted">{isArabic ? "السنوات" : "Years"}</span>
                          <input
                            type="number"
                            min={0}
                            max={15}
                            disabled={plan.frequency === "CASH"}
                            value={plan.frequency === "CASH" ? 0 : plan.years}
                            onChange={(e) => {
                              const updated = [...sectorForm.paymentPlans];
                              updated[idx] = { ...plan, years: Number(e.target.value) };
                              setSectorForm({ ...sectorForm, paymentPlans: updated });
                            }}
                            className="w-full px-2.5 py-1.5 rounded-lg bg-input border border-line text-ink font-sans text-xs disabled:opacity-50"
                          />
                        </label>
                        <label className="space-y-0.5">
                          <span className="text-[10px] text-muted">{isArabic ? "الدورية" : "Frequency"}</span>
                          <SkySelect
                            value={plan.frequency}
                            onChange={(e) => {
                              const updated = [...sectorForm.paymentPlans];
                              const freq = e.target.value as SectorPaymentPlan["frequency"];
                              updated[idx] = {
                                ...plan,
                                frequency: freq,
                                years: freq === "CASH" ? 0 : plan.years || 7,
                              };
                              setSectorForm({ ...sectorForm, paymentPlans: updated });
                            }}
                            className="w-full px-2 py-1.5 rounded-lg bg-input border border-line text-ink font-sans text-xs"
                          >
                            <option value="QUARTERLY">QUARTERLY</option>
                            <option value="MONTHLY">MONTHLY</option>
                            <option value="SEMI_ANNUAL">SEMI_ANNUAL</option>
                            <option value="CASH">CASH</option>
                          </SkySelect>
                        </label>
                        <label className="space-y-0.5">
                          <span className="text-[10px] text-muted">{isArabic ? "خصم (%)" : "Discount %"}</span>
                          <input
                            type="number"
                            min={0}
                            max={50}
                            value={plan.discountPercent ?? 0}
                            onChange={(e) => {
                              const updated = [...sectorForm.paymentPlans];
                              updated[idx] = { ...plan, discountPercent: Number(e.target.value) };
                              setSectorForm({ ...sectorForm, paymentPlans: updated });
                            }}
                            className="w-full px-2.5 py-1.5 rounded-lg bg-input border border-line text-ink font-sans text-xs"
                          />
                        </label>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-line">
              <button
                type="button"
                onClick={() => setShowAddSector(false)}
                className={`px-4 py-2 rounded-xl bg-chip text-ink text-xs font-bold cursor-pointer ${headingFont}`}
              >
                {isArabic ? "إلغاء" : "Cancel"}
              </button>
              <button
                type="submit"
                disabled={busy}
                className={`px-5 py-2 rounded-xl bg-[#D4AF37] hover:bg-[#DEC164] text-[#0B1428] text-xs font-bold cursor-pointer ${headingFont}`}
              >
                {busy ? "..." : isArabic ? "إنشاء القطاع والشقق" : "Create Sector & Units"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* =================================================================== */}
      {/* MODAL: ADD MORE APARTMENTS INSIDE CURRENTLY OPEN SECTOR             */}
      {/* =================================================================== */}
      {showAddUnits && activeSector && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          onClick={() => !mediaPending && !busy && setShowAddUnits(false)}
        >
          <form
            onSubmit={handleAddUnitsToOpenSector}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg max-h-[90dvh] overflow-y-auto rounded-2xl bg-surface border border-line p-6 space-y-4 shadow-2xl"
          >
            <div>
              <span className={`text-[10px] font-bold uppercase text-emerald-700 dark:text-emerald-400 ${headingFont}`}>
                {isArabic ? "توسيع مخزون القطاع" : "ADD APARTMENTS TO OPEN SECTOR"}
              </span>
              <h3 className={`text-base font-extrabold text-ink mt-0.5 ${headingFont}`}>
                {isArabic ? activeSector.nameAr : activeSector.nameEn}
              </h3>
            </div>

            {/* Bulk vs Single Toggle */}
            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-chip border border-line text-xs">
              <button
                type="button"
                onClick={() => setAddUnitsMode("BULK")}
                className={`py-2 rounded-lg font-bold cursor-pointer transition-colors ${headingFont} ${
                  addUnitsMode === "BULK" ? "bg-[#D4AF37] hover:bg-[#DEC164] text-[#0B1428] shadow-xs" : "text-muted hover:text-ink"
                }`}
              >
                {isArabic ? "إضافة مجموعة شقق" : "Bulk Generate"}
              </button>
              <button
                type="button"
                onClick={() => setAddUnitsMode("SINGLE")}
                className={`py-2 rounded-lg font-bold cursor-pointer transition-colors ${headingFont} ${
                  addUnitsMode === "SINGLE" ? "bg-[#D4AF37] hover:bg-[#DEC164] text-[#0B1428] shadow-xs" : "text-muted hover:text-ink"
                }`}
              >
                {isArabic ? "شقة محددة برقم" : "Single Custom Unit"}
              </button>
            </div>

            {addUnitsMode === "BULK" ? (
              <div className="space-y-3 text-xs">
                <label className="block space-y-1">
                  <span className={`text-muted font-semibold ${headingFont}`}>
                    {isArabic ? "عدد الشقق المراد إضافتها *" : "Number of New Apartments *"}
                  </span>
                  <input
                    type="number"
                    min={1}
                    max={100}
                    required
                    value={addUnitsForm.count}
                    onChange={(e) => setAddUnitsForm({ ...addUnitsForm, count: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl bg-input border border-line text-ink font-sans font-bold"
                  />
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <label className="space-y-1">
                    <span className={`text-muted font-semibold ${headingFont}`}>
                      {isArabic ? "متوسط السعر (ج.م)" : "Avg. Price (EGP)"}
                    </span>
                    <input
                      type="number"
                      required
                      value={addUnitsForm.avgPrice}
                      onChange={(e) => setAddUnitsForm({ ...addUnitsForm, avgPrice: Number(e.target.value) })}
                      className="w-full px-3 py-2 rounded-xl bg-input border border-line text-ink font-sans"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className={`text-muted font-semibold ${headingFont}`}>
                      {isArabic ? "متوسط المساحة (م²)" : "Avg. Area (m²)"}
                    </span>
                    <input
                      type="number"
                      required
                      value={addUnitsForm.avgAreaSqm}
                      onChange={(e) => setAddUnitsForm({ ...addUnitsForm, avgAreaSqm: Number(e.target.value) })}
                      className="w-full px-3 py-2 rounded-xl bg-input border border-line text-ink font-sans"
                    />
                  </label>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3 text-xs">
                <label className="space-y-1">
                  <span className={`text-muted font-semibold ${headingFont}`}>
                    {isArabic ? "كود الشقة *" : "Unit Code *"}
                  </span>
                  <input
                    required
                    placeholder={`${activeSector.unitPrefix}-501`}
                    value={addUnitsForm.unitCode}
                    onChange={(e) => setAddUnitsForm({ ...addUnitsForm, unitCode: e.target.value.toUpperCase() })}
                    className="w-full px-3 py-2 rounded-xl bg-input border border-line text-ink font-sans font-bold"
                  />
                </label>
                <label className="space-y-1">
                  <span className={`text-muted font-semibold ${headingFont}`}>
                    {isArabic ? "الدور" : "Floor"}
                  </span>
                  <input
                    type="number"
                    min={0}
                    required
                    value={addUnitsForm.floor}
                    onChange={(e) => setAddUnitsForm({ ...addUnitsForm, floor: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl bg-input border border-line text-ink font-sans"
                  />
                </label>
                <label className="space-y-1">
                  <span className={`text-muted font-semibold ${headingFont}`}>
                    {isArabic ? "المساحة (م²)" : "Area (m²)"}
                  </span>
                  <input
                    type="number"
                    min={30}
                    required
                    value={addUnitsForm.areaSqm}
                    onChange={(e) => setAddUnitsForm({ ...addUnitsForm, areaSqm: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl bg-input border border-line text-ink font-sans"
                  />
                </label>
                <label className="space-y-1">
                  <span className={`text-muted font-semibold ${headingFont}`}>
                    {isArabic ? "السعر (ج.م)" : "Price (EGP)"}
                  </span>
                  <input
                    type="number"
                    required
                    value={addUnitsForm.price}
                    onChange={(e) => setAddUnitsForm({ ...addUnitsForm, price: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl bg-input border border-line text-ink font-sans"
                  />
                </label>
              </div>
            )}

            <fieldset disabled={busy} className="border-t border-line pt-3">
              <legend className="text-xs font-bold">{isArabic?"صور ومخطط الشقة (اختياري)":"Apartment media (optional)"}</legend>
              {addUnitsMode==="BULK" && <p className="text-xs text-muted">{isArabic?"ستُضاف نفس الصور والمخطط لكل الشقق الجديدة في هذه المجموعة.":"All new apartments in this batch will share these photos and floor plan."}</p>}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <InventoryMedia id={0} kind="photos" onGallery={setPhotos} onPending={setUploadingPhotos}/>
                <InventoryMedia id={0} kind="plan" onChange={setPlanUrl} onPending={setUploadingPlan}/>
              </div>
            </fieldset>
            <div className="flex justify-end gap-2 pt-2 border-t border-line">
              <button
                type="button"
                onClick={() => !mediaPending && !busy && setShowAddUnits(false)}
                className={`px-4 py-2 rounded-xl bg-chip text-ink text-xs font-bold cursor-pointer ${headingFont}`}
              >
                {isArabic ? "إلغاء" : "Cancel"}
              </button>
              <button
                type="submit"
                disabled={busy || mediaPending}
                className={`px-5 py-2 rounded-xl bg-[#D4AF37] hover:bg-[#DEC164] text-[#0B1428] text-xs font-bold cursor-pointer ${headingFont}`}
              >
                {busy
                  ? "..."
                  : addUnitsMode === "BULK"
                  ? isArabic
                    ? `إضافة ${addUnitsForm.count} شقق`
                    : `Add ${addUnitsForm.count} Apartments`
                  : isArabic
                  ? "إضافة الشقة"
                  : "Add Unit"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* =================================================================== */}
      {/* MODAL: EDIT PAYMENT PLANS FOR EXISTING OPEN SECTOR                  */}
      {/* =================================================================== */}
      {showEditPlans && activeSector && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          onClick={() => setShowEditPlans(false)}
        >
          <form
            onSubmit={handleSaveEditedPlans}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl rounded-2xl bg-surface border border-line p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className={`text-base font-extrabold text-ink uppercase ${headingFont}`}>
                {isArabic
                  ? `خطط السداد — ${activeSector.nameAr}`
                  : `Payment Plans — ${activeSector.nameEn}`}
              </h3>
              <button
                type="button"
                onClick={() =>
                  setEditPlansList([
                    ...editPlansList,
                    {
                      id: `plan-${Date.now()}-${editPlansList.length + 1}`,
                      labelEn: "15% Down Payment • 6 Years Quarterly",
                      labelAr: "مقدم 15% • تقسيط 6 سنوات ربع سنوي",
                      downPaymentPercent: 15,
                      years: 6,
                      frequency: "QUARTERLY",
                      discountPercent: 0,
                    },
                  ])
                }
                className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30 text-xs font-bold cursor-pointer ${headingFont}`}
              >
                <Plus size={13} />
                <span>{isArabic ? "إضافة خطة سداد" : "Add Plan"}</span>
              </button>
            </div>

            <div className="space-y-3 text-xs">
              {editPlansList.map((plan, idx) => (
                <div key={plan.id} className="p-3.5 rounded-xl bg-chip/40 border border-line space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-sans font-bold text-muted uppercase">
                      Option #{idx + 1}
                    </span>
                    {editPlansList.length > 1 && (
                      <button
                        type="button"
                        onClick={() => setEditPlansList(editPlansList.filter((p) => p.id !== plan.id))}
                        className="text-rose-500 hover:text-rose-400 text-[11px] font-bold cursor-pointer"
                      >
                        {isArabic ? "حذف" : "Remove"}
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      required
                      placeholder="Plan Title (EN)"
                      value={plan.labelEn}
                      onChange={(e) => {
                        const next = [...editPlansList];
                        next[idx] = { ...plan, labelEn: e.target.value };
                        setEditPlansList(next);
                      }}
                      className="w-full px-3 py-1.5 rounded-lg bg-input border border-line text-ink"
                    />
                    <input
                      placeholder="عنوان خطة السداد بالعربي"
                      value={plan.labelAr}
                      onChange={(e) => {
                        const next = [...editPlansList];
                        next[idx] = { ...plan, labelAr: e.target.value };
                        setEditPlansList(next);
                      }}
                      className="w-full px-3 py-1.5 rounded-lg bg-input border border-line text-ink"
                    />
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <label className="space-y-0.5">
                      <span className="text-[10px] text-muted">{isArabic ? "المقدم (%)" : "Down %"}</span>
                      <input
                        type="number"
                        min={0}
                        max={100}
                        value={plan.downPaymentPercent}
                        onChange={(e) => {
                          const next = [...editPlansList];
                          next[idx] = { ...plan, downPaymentPercent: Number(e.target.value) };
                          setEditPlansList(next);
                        }}
                        className="w-full px-2.5 py-1.5 rounded-lg bg-input border border-line text-ink font-sans"
                      />
                    </label>
                    <label className="space-y-0.5">
                      <span className="text-[10px] text-muted">{isArabic ? "السنوات" : "Years"}</span>
                      <input
                        type="number"
                        min={0}
                        max={15}
                        disabled={plan.frequency === "CASH"}
                        value={plan.frequency === "CASH" ? 0 : plan.years}
                        onChange={(e) => {
                          const next = [...editPlansList];
                          next[idx] = { ...plan, years: Number(e.target.value) };
                          setEditPlansList(next);
                        }}
                        className="w-full px-2.5 py-1.5 rounded-lg bg-input border border-line text-ink font-sans disabled:opacity-50"
                      />
                    </label>
                    <label className="space-y-0.5">
                      <span className="text-[10px] text-muted">{isArabic ? "الدورية" : "Frequency"}</span>
                      <SkySelect
                        value={plan.frequency}
                        onChange={(e) => {
                          const next = [...editPlansList];
                          const freq = e.target.value as SectorPaymentPlan["frequency"];
                          next[idx] = { ...plan, frequency: freq, years: freq === "CASH" ? 0 : plan.years || 7 };
                          setEditPlansList(next);
                        }}
                        className="w-full px-2 py-1.5 rounded-lg bg-input border border-line text-ink font-sans"
                      >
                        <option value="QUARTERLY">QUARTERLY</option>
                        <option value="MONTHLY">MONTHLY</option>
                        <option value="SEMI_ANNUAL">SEMI_ANNUAL</option>
                        <option value="CASH">CASH</option>
                      </SkySelect>
                    </label>
                    <label className="space-y-0.5">
                      <span className="text-[10px] text-muted">{isArabic ? "خصم (%)" : "Discount %"}</span>
                      <input
                        type="number"
                        min={0}
                        max={50}
                        value={plan.discountPercent ?? 0}
                        onChange={(e) => {
                          const next = [...editPlansList];
                          next[idx] = { ...plan, discountPercent: Number(e.target.value) };
                          setEditPlansList(next);
                        }}
                        className="w-full px-2.5 py-1.5 rounded-lg bg-input border border-line text-ink font-sans"
                      />
                    </label>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-line">
              <button
                type="button"
                onClick={() => setShowEditPlans(false)}
                className={`px-4 py-2 rounded-xl bg-chip text-ink text-xs font-bold cursor-pointer ${headingFont}`}
              >
                {isArabic ? "إلغاء" : "Cancel"}
              </button>
              <button
                type="submit"
                disabled={busy}
                className={`px-5 py-2 rounded-xl bg-[#D4AF37] hover:bg-[#DEC164] text-[#0B1428] text-xs font-bold cursor-pointer ${headingFont}`}
              >
                {busy ? "..." : isArabic ? "حفظ خطط السداد" : "Save Payment Plans"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
