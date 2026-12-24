"use client";

import {holdUnit} from "@/app/admin/media-actions";
import InventoryMedia from "@/components/admin/InventoryMedia";
import SkySelect from "@/components/admin/SkySelect";
import React, { useState, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import * as XLSX from "xlsx";
import {
  Plus,
  Upload,
  SlidersHorizontal,
  Share2,
  Lock,
  ExternalLink,
  Building2,
  Loader2,
} from "lucide-react";
import { useLanguage } from "@/components/LanguageContext";
import { formatEgpShort } from "@/lib/skylux-stages";
import {
  createSkyLuxUnitAction,
  importDeveloperPriceListAction,
  reserveUnitForBuyerAction,
  sendUnitToLeadAction,
} from "@/app/admin/skylux-actions";

interface InventoryClientProps {
  data: {
    developers: Array<{
      id: number;
      nameEn: string;
      nameAr: string;
      logoInitials: string;
      locationEn: string;
      locationAr: string;
      coverImage: string;
      commissionRate: string;
    }>;
    sectors: Array<{
      id: number;
      developerId: number;
      nameEn: string;
      nameAr: string;
      totalUnits: number;
      avgPrice: string;
      avgAreaSqm: number;
    }>;
    units: Array<{
      id: number;
      developerId: number;
      sectorId: number;
      holdBy?:string|null; holdUntil?:Date|null; photos?:string[]|null; floorPlanUrl?:string|null;
      unitCode: string;
      displayTitle: string;
      areaName: string | null;
      unitType: string | null;
      bedrooms: number | null;
      areaSqm: number;
      priceNum: number;
      deliveryYear: string | null;
      paymentPlanSummary: string | null;
      status: string;
      buyerName: string | null;
      developerNameEn: string;
      projectNameEn: string;
    }>;
    openLeads: Array<{
      id: number;
      name: string;
      phone: string;
      area: string;
      budgetLabel: string;
    }>;
  };
  viewerId:string; canHold:boolean; isManager: boolean;
}

export default function InventoryClient({ data,isManager,viewerId,canHold }: InventoryClientProps) {
  const { language } = useLanguage();
  const isAr = language === "ar";
  const router = useRouter();
  const priceListRef = useRef<HTMLInputElement>(null);

  const [tab, setTab] = useState<"DEVELOPERS" | "PROJECTS" | "UNITS">("UNITS");
  const [selectedDevId, setSelectedDevId] = useState<number | null>(null);
  const [selectedSectorId, setSelectedSectorId] = useState<number | null>(null);

  const [filtersOpen, setFiltersOpen] = useState(false);
  const [areaFilter, setAreaFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [minSize,setMinSize]=useState("");
  const [rooms,setRooms]=useState("");
  const [delivery,setDelivery]=useState("");
  const [maxBudgetM, setMaxBudgetM] = useState("");

  const [selectedUnitId, setSelectedUnitId] = useState<number | null>(
    data.units[0]?.id ?? null
  );

  // Modals
  const [addUnitOpen, setAddUnitOpen] = useState(false);
  const [reserveOpen, setReserveOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [pickedLeadId, setPickedLeadId] = useState<number>(
    data.openLeads[0]?.id || 0
  );
  const [reservationAmt, setReservationAmt] = useState("");

  // New Unit fields
  const [uCode, setUCode] = useState("");
  const [uTitle, setUTitle] = useState("");
  const [uArea, setUArea] = useState("Madinaty");
  const [uType, setUType] = useState("Apartment");
  const [uBeds, setUBeds] = useState("");
  const [uSqm, setUSqm] = useState("");
  const [uFloor,setUFloor]=useState("");
  const [uPrice, setUPrice] = useState("");
  const [uDelivery, setUDelivery] = useState("");
  const [uPlan, setUPlan] = useState("");
  const [uPhoto, setUPhoto] = useState("");

  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState("");

  const filteredUnits = data.units.filter((u) => {
    if (selectedDevId && u.developerId !== selectedDevId) return false;
    if (selectedSectorId && u.sectorId !== selectedSectorId) return false;
    if (areaFilter && (u.areaName || "").toLowerCase() !== areaFilter.toLowerCase())
      return false;
    if (typeFilter && !(u.unitType || "").toLowerCase().includes(typeFilter.toLowerCase()))
      return false;
    if (statusFilter && u.status.toUpperCase() !== statusFilter.toUpperCase())
      return false;
    if(minSize&&u.areaSqm<Number(minSize))return false;
    if(rooms&&u.bedrooms!==Number(rooms))return false;
    if(delivery&&(!u.deliveryYear||Number(u.deliveryYear)>Number(delivery)))return false;
    if (maxBudgetM && u.priceNum > Number(maxBudgetM) * 1_000_000) return false;
    return true;
  });

  const selectedUnit =
    filteredUnits.find((u) => u.id === selectedUnitId) ||
    filteredUnits[0] ||
    null;

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const r = await fetch("/api/offices/upload", { method: "POST", body: fd });
      const j = await r.json();
      if (j.success && j.url) {
        setUPhoto(j.url);
        setToast(isAr ? "تم رفع صورة الوحدة إلى Supabase Storage" : "Uploaded unit photo to Supabase Storage.");
      }
      else throw Error("Image upload failed");
    } catch {setToast(isAr?"فشل رفع الصورة":"Image upload failed");}
    setBusy(false);
  };

  const handleCreateUnit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uCode.trim()) return;
    setBusy(true);
    const res = await createSkyLuxUnitAction({
      unitCode: uCode,floor:Number(uFloor),
      unitTitle: uTitle || `${uType} ${uCode}`,
      areaName: uArea,
      unitType: uType,
      bedrooms: Number(uBeds),
      areaSqm: Number(uSqm),
      price: Number(uPrice),
      deliveryYear: uDelivery,
      paymentPlanSummary: uPlan,
      photoUrl: uPhoto || undefined,
      developerId: selectedDevId || undefined,
      sectorId: selectedSectorId || undefined,
    });
    setBusy(false);
    if (res.success) {
      setAddUnitOpen(false);
      setUCode("");
      setUTitle("");
      setToast(isAr ? "تمت إضافة الوحدة بنجاح" : "Unit added to SkyLux inventory.");
      router.refresh();
    } else {
      setToast(res.error || "Failed");
    }
  };

  const handlePriceListUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    try {
      const buf = await file.arrayBuffer();
      const wb = XLSX.read(buf, { type: "array" });
      const ws = wb.Sheets[wb.SheetNames[0]];
      const json = XLSX.utils.sheet_to_json<Record<string, unknown>>(ws);
      const rows = json.map((r) => ({
        sectorId:Number(r.SectorId||selectedSectorId),floor:Number(r.Floor??0),
        unitCode: String(r.UnitCode || r.Code || r.Unit || ""),
        unitTitle: String(r.Title || r.Unit || ""),
        areaName: String(r.Area||""),
        unitType: String(r.Type||""),
        areaSqm: Number(r.Size || r.AreaSqm),
        bedrooms: Number(r.Bedrooms||0),
        price: Number(r.Price),
        deliveryYear: String(r.Delivery||""),
        paymentPlan: String(r.Plan||""),
      }));
      const res = await importDeveloperPriceListAction(rows);
      if (res.success && res.data) {
        setToast(`Imported ${res.data.imported} of ${rows.length}. Check project, code, type, area, size and price for skipped rows.`);
        router.refresh();
      }
    } catch {
      setToast("Could not read Excel sheet. Expected columns: Unit, Area, Size, Price.");
    } finally {
      setBusy(false);
      if (priceListRef.current) priceListRef.current.value = "";
    }
  };

  const handleShareSelected = async () => {
    if (!selectedUnit || !pickedLeadId) return;
    setBusy(true);
    const res = await sendUnitToLeadAction({
      leadId: pickedLeadId,
      unitId: selectedUnit.id,
    });
    setBusy(false);
    if (res.success && res.data?.whatsappUrl) {
      window.open(res.data.whatsappUrl, "_blank");
      setShareOpen(false);
      setToast(`Sent ${selectedUnit.displayTitle} & logged on buyer's record.`);
      router.refresh();
    }
  };

  const handleReserveSelected = async () => {
    if (!selectedUnit || !pickedLeadId) return;
    setBusy(true);
    const res = await reserveUnitForBuyerAction({
      unitId: selectedUnit.id,
      leadId: pickedLeadId,
      reservationAmount: Number(reservationAmt),
    });
    setBusy(false);
    if (res.success) {
      setReserveOpen(false);
      setToast(`Reserved ${selectedUnit.displayTitle} — unit is now held so no other agent sells it.`);
      router.refresh();
    } else {
      setToast(res.error || "Reserve failed");
    }
  };

  return (
    <div className="space-y-5 pb-16">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#A0801F] dark:text-[#D4AF37]">
            {isAr ? "الشاشة 5 · الوحدات والمشاريع" : "SCREEN 5 · INVENTORY"}
          </div>
          <h1 className="font-serif-lux text-3xl sm:text-4xl font-bold text-ink mt-0.5">
            {isAr ? "المطورون، المشاريع والوحدات المتاحة" : "Developers, projects and units"}
          </h1>
        </div>

        {/* 1 Developers › Projects › Units Switcher (PDF Page 13) */}
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-surface border border-line shadow-sm">
          {(
            [
              { key: "DEVELOPERS", en: "Developers", ar: "المطورون" },
              { key: "PROJECTS", en: "Projects", ar: "المشاريع" },
              { key: "UNITS", en: "Units", ar: "الوحدات" },
            ] as const
          ).map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => {
                setTab(t.key);
                if (t.key === "DEVELOPERS") {
                  setSelectedDevId(null);
                  setSelectedSectorId(null);
                }
              }}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
                tab === t.key
                  ? "bg-[#D4AF37] text-[#0B1428] shadow-xs"
                  : "text-muted hover:text-ink"
              }`}
            >
              {isAr ? t.ar : t.en}
            </button>
          ))}
        </div>
      </div>

      <div className="flex gap-2 flex-wrap">
        <input type="number" min="0" className="field-input" placeholder={isAr?"أقل مساحة":"Min area m²"} value={minSize} onChange={e=>setMinSize(e.target.value)}/>
        <input type="number" min="0" className="field-input" placeholder={isAr?"عدد الغرف":"Bedrooms"} value={rooms} onChange={e=>setRooms(e.target.value)}/>
        <input type="number" min="2000" className="field-input" placeholder={isAr?"التسليم حتى":"Deliver by year"} value={delivery} onChange={e=>setDelivery(e.target.value)}/>
      </div>
      {/* Toolbar: 2 Filters | 4 Upload price list | 3 + Unit (PDF Page 13) */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          {/* 2 Filters */}
          <button
            type="button"
            onClick={() => setFiltersOpen(!filtersOpen)}
            className={`px-4 py-2.5 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 transition-colors ${
              filtersOpen
                ? "bg-[#D4AF37] text-[#0B1428] border-[#D4AF37] shadow-sm"
                : "bg-surface hover:bg-chip text-ink border-line shadow-sm"
            }`}
          >
            <SlidersHorizontal size={14} />
            <span>{isAr ? "تصفية" : "Filters"}</span>
          </button>

          {/* 4 Upload price list */}
          <input
            ref={priceListRef}
            type="file"
            accept=".xlsx,.xls,.csv"
            onChange={handlePriceListUpload}
            className="hidden"
          />
          {isManager&&(<button
            type="button"
            onClick={() => priceListRef.current?.click()}
            className="px-4 py-2.5 rounded-xl bg-surface hover:bg-chip border border-line text-xs font-bold text-ink inline-flex items-center gap-1.5 shadow-sm transition-colors"
          >
            <Upload size={14} className="text-[#A0801F] dark:text-[#D4AF37]" />
            <span>{isAr ? "رفع قائمة أسعار المطور (Excel)" : "Upload price list"}</span>
          </button>)}

          {(selectedDevId || selectedSectorId) && (
            <button
              type="button"
              onClick={() => {
                setSelectedDevId(null);
                setSelectedSectorId(null);
              }}
              className="px-3 py-2 rounded-xl bg-[#F0DCA0] text-[#0B1428] text-xs font-bold"
            >
              {isAr ? "عرض كل المطورين ✕" : "Clear developer filter ✕"}
            </button>
          )}
        </div>

        {/* 3 + Unit */}
        {isManager&&(<button
          type="button"
          onClick={() => setAddUnitOpen(true)}
          className="btn-lux-gold px-5 py-2.5 text-xs inline-flex items-center gap-1.5"
        >
          <Plus size={14} />
          <span>{isAr ? "+ إضافة وحدة" : "+ Unit"}</span>
        </button>)}
      </div>

      {toast && (
        <div className="p-3 rounded-xl bg-surface border border-[#D4AF37]/40 text-xs font-semibold text-ink flex items-center justify-between">
          <span>{toast}</span>
          <button onClick={() => setToast("")}>✕</button>
        </div>
      )}

      {/* Filters Bar */}
      {filtersOpen && (
        <div className="p-4 rounded-2xl bg-surface border border-line shadow-sm grid grid-cols-1 sm:grid-cols-4 gap-3">
          <SkySelect
            value={areaFilter}
            onChange={(e) => setAreaFilter(e.target.value)}
            className="field-input !py-2 !text-xs"
          >
            <option value="">{isAr ? "كل المناطق" : "All areas"}</option>
            <option value="Madinaty">Madinaty</option>
            <option value="Future City">Future City</option>
            <option value="Wesal">Wesal</option>
          </SkySelect>

          <SkySelect
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="field-input !py-2 !text-xs"
          >
            <option value="">{isAr ? "كل أنواع الوحدات" : "All unit types"}</option>
            <option value="Apartment">Apartment</option>
            <option value="Garden">Garden unit</option>
            <option value="Villa">Villa</option>
            <option value="Townhouse">Townhouse</option>
          </SkySelect>

          <SkySelect
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="field-input !py-2 !text-xs"
          >
            <option value="">{isAr ? "كل الحالات" : "All statuses"}</option>
            <option value="AVAILABLE">{isAr?"متاح":"Available"}</option>
            <option value="HELD">{isAr?"حجز مؤقت":"Held"}</option>
            <option value="RESERVED">{isAr?"محجوز":"Reserved"}</option>
            <option value="SOLD">{isAr?"مباع":"Sold"}</option>
          </SkySelect>

          <input
            type="number"
            value={maxBudgetM}
            onChange={(e) => setMaxBudgetM(e.target.value)}
            placeholder={isAr ? "الحد الأقصى بالمليون (مثال 12)" : "Max budget in Millions (e.g. 12)"}
            className="field-input !py-2 !text-xs"
          />
        </div>
      )}

      {/* TAB 1: DEVELOPERS */}
      {tab === "DEVELOPERS" && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {data.developers.map((dev) => {
            const devUnitsCount = data.units.filter((u) => u.developerId === dev.id).length;
            return (
              <button
                key={dev.id}
                type="button"
                onClick={() => {
                  setSelectedDevId(dev.id);
                  setTab("PROJECTS");
                }}
                className="text-start p-5 rounded-2xl bg-surface border border-line hover:border-[#D4AF37] shadow-sm hover:shadow-md transition-all space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-[#0B1428] dark:bg-[#22304F] border border-[#D4AF37]/35 text-[#D4AF37] font-serif-lux font-bold text-sm flex items-center justify-center">
                    {dev.logoInitials}
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-[#F0DCA0] text-[#0B1428] text-[11px] font-bold">
                    {devUnitsCount} {isAr ? "وحدة" : "units"}
                  </span>
                </div>
                <div>
                  <h3 className="font-bold text-base text-ink">
                    {isAr ? dev.nameAr : dev.nameEn}
                  </h3>
                  <p className="text-xs text-muted mt-0.5">
                    {isAr ? dev.locationAr : dev.locationEn} · Commission {dev.commissionRate}%
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* TAB 2: PROJECTS */}
      {tab === "PROJECTS" && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {data.sectors
            .filter((s) => !selectedDevId || s.developerId === selectedDevId)
            .map((sec) => {
              const secUnitsCount = data.units.filter((u) => u.sectorId === sec.id).length;
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => {
                    setSelectedSectorId(sec.id);
                    setTab("UNITS");
                  }}
                  className="text-start p-5 rounded-2xl bg-surface border border-line hover:border-[#D4AF37] shadow-sm hover:shadow-md transition-all space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <Building2 size={18} className="text-[#D4AF37]" />
                    <span className="px-2.5 py-1 rounded-full bg-[#F0DCA0] text-[#0B1428] text-[11px] font-bold">
                      {secUnitsCount} {isAr ? "وحدة" : "units"}
                    </span>
                  </div>
                  <div>
                    <h3 className="font-bold text-base text-ink">
                      {isAr ? sec.nameAr : sec.nameEn}
                    </h3>
                    <p className="text-xs text-muted mt-1">
                      Avg {sec.avgAreaSqm} m² · {formatEgpShort(sec.avgPrice)}
                    </p>
                  </div>
                </button>
              );
            })}
        </div>
      )}

      {/* TAB 3: UNITS TABLE (PDF Page 13) */}
      {tab === "UNITS" && (
        <div className="rounded-2xl bg-surface border border-line shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-start border-collapse">
              <thead>
                <tr className="border-b border-line text-[11px] font-bold uppercase tracking-wider text-muted bg-page/40">
                  <th className="py-3.5 px-5 text-start">{isAr ? "الوحدة" : "Unit"}</th>
                  <th className="py-3.5 px-5 text-start">{isAr ? "المنطقة" : "Area"}</th>
                  <th className="py-3.5 px-5 text-start">{isAr ? "المساحة · السعر" : "Size · Price"}</th>
                  <th className="py-3.5 px-5 text-start">{isAr ? "خطة السداد" : "Plan"}</th>
                  <th className="py-3.5 px-5 text-start">{isAr ? "الحالة" : "Status"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line text-sm">
                {filteredUnits.map((u) => {
                  const isSelected = selectedUnit?.id === u.id;
                  const statusUpper = u.status.toUpperCase();
                  return (
                    <tr
                      key={u.id}
                      onClick={() => setSelectedUnitId(u.id)}
                      className={`cursor-pointer transition-colors ${
                        isSelected
                          ? "bg-[#F0DCA0]/25 dark:bg-[#22304F]/60"
                          : "hover:bg-page/50"
                      }`}
                    >
                      <td className="py-3.5 px-5">
                        <Link
                          href={`/admin/inventory/${u.id}`}
                          onClick={(e) => e.stopPropagation()}
                          className="font-bold text-ink hover:text-[#A0801F] dark:hover:text-[#D4AF37] hover:underline"
                        >
                          {u.displayTitle}
                        </Link>
                        <div className="text-xs text-muted mt-0.5">
                          {u.developerNameEn} · Delivery {u.deliveryYear || "2028"}
                        </div>
                      </td>

                      <td className="py-3.5 px-5 text-xs font-semibold text-ink">
                        {u.areaName || "Madinaty"}
                      </td>

                      <td className="py-3.5 px-5 text-xs font-bold text-ink">
                        {u.areaSqm} m² · {formatEgpShort(u.priceNum).replace("EGP ", "")}
                      </td>

                      <td className="py-3.5 px-5 text-xs text-muted">
                        {u.paymentPlanSummary || "10% down, 8 years"}
                      </td>

                      <td className="py-3.5 px-5">
                        <span
                          className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${
                            statusUpper === "AVAILABLE"
                              ? "bg-[#F0DCA0] text-[#0B1428]"
                              : ["RESERVED","HELD"].includes(statusUpper)
                              ? "bg-chip text-ink border border-line"
                              : "bg-[#9A2F2F]/15 text-[#9A2F2F] dark:text-[#F0DCA0]"
                          }`}
                        >
                          {statusUpper === "AVAILABLE"
                            ? isAr
                              ? "متاحة"
                              : "Available"
                            : statusUpper==="HELD"?(isAr?"حجز مؤقت":"Held"): statusUpper === "RESERVED"
                            ? isAr
                              ? "محجوزة"
                              : "Reserved"
                            : isAr
                            ? "مباعة"
                            : "Sold"}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Bottom Selected Unit Action Bar: Selected: Apartment B12-304 | 5 Share | 6 Reserve (PDF Page 13) */}
      {canHold&&selectedUnit?.status==="AVAILABLE"&&<div className="flex items-center gap-3">
        {[30,120,1440].map(n=><button key={n} className="border rounded px-3 py-2" onClick={async()=>{try{await holdUnit(selectedUnit.id,n);router.refresh()}catch{setToast(isAr?"تعذر الحجز":"Hold failed")}}}>{isAr?"حجز مؤقت":"Hold"} · {n} {isAr?"دقيقة":"min"}</button>)}
      </div>}
      {selectedUnit?.holdUntil&&<p>{isAr?"محجوز حتى":"Held until"} {new Date(selectedUnit.holdUntil).toLocaleString(isAr?"ar-EG":"en-GB",{timeZone:"Africa/Cairo"})}</p>}
      {selectedUnit&&<details key={selectedUnit.id}><summary>{selectedUnit.unitCode} · {isAr?"صور الوحدة والمخطط":"Photos and floor plan"}</summary>
        <InventoryMedia kind="photos" id={selectedUnit.id} initial={selectedUnit.photos||[]} editable={isManager}/>
        <InventoryMedia kind="plan" id={selectedUnit.id} initial={selectedUnit.floorPlanUrl?[selectedUnit.floorPlanUrl]:[]} editable={isManager}/>
      </details>}
      {selectedUnit && (
        <div className="sticky bottom-16 md:bottom-4 z-20 p-4 rounded-2xl bg-surface border-2 border-[#D4AF37]/60 shadow-xl flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="text-xs sm:text-sm font-bold text-ink">
              {isAr ? "الوحدة المحددة:" : "Selected:"}{" "}
              <span className="text-[#A0801F] dark:text-[#D4AF37]">
                {selectedUnit.displayTitle}
              </span>
            </span>
            <Link
              href={`/admin/inventory/${selectedUnit.id}`}
              className="inline-flex items-center gap-1 text-xs font-bold text-muted hover:text-ink underline"
            >
              <span>{isAr ? "فتح بطاقة الوحدة (PDF وحاسبة)" : "Open Unit Card"}</span>
              <ExternalLink size={12} />
            </Link>
          </div>

          <div className="flex items-center gap-2.5">
            {/* 5 Share */}
            <button
              type="button"
              disabled={selectedUnit.status!=="AVAILABLE"} onClick={() => setShareOpen(true)}
              className="btn-sky-navy px-4 py-2 text-xs inline-flex items-center gap-2"
            >
              <Share2 size={13} className="text-[#D4AF37]" />
              <span>{isAr ? "مشاركة واتساب" : "Share"}</span>
            </button>

            {/* 6 Reserve */}
            <button
              type="button"
              disabled={!canHold||(selectedUnit.status !== "AVAILABLE" && !(selectedUnit.status==="HELD"&&selectedUnit.holdBy===viewerId))}
              onClick={() => setReserveOpen(true)}
              className="btn-sky-navy px-4 py-2 text-xs inline-flex items-center gap-2 disabled:opacity-40"
            >
              <Lock size={13} className="text-[#D4AF37]" />
              <span>{isAr ? "حجز لمشتري" : "Reserve"}</span>
            </button>
          </div>
        </div>
      )}

      {/* + Unit Modal */}
      {addUnitOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1428]/70 backdrop-blur-sm p-4">
          <form
            onSubmit={handleCreateUnit}
            className="w-full max-w-lg rounded-2xl bg-surface border border-line p-6 space-y-4 shadow-2xl"
          >
            <h3 className="font-serif-lux text-2xl font-bold text-ink">
              {isAr ? "+ إضافة وحدة جديدة" : "+ Add unit to inventory"}
            </h3>

            <div className="grid grid-cols-2 gap-3">
              <label>{isAr?"المشروع":"Project"}<select className="field-input" required value={selectedSectorId||""} onChange={e=>{const sector=data.sectors.find(v=>v.id===Number(e.target.value));setSelectedSectorId(sector?.id||null);setSelectedDevId(sector?.developerId||null)}}>
                <option value="">—</option>{data.sectors.map(v=><option key={v.id} value={v.id}>{isAr?v.nameAr:v.nameEn}</option>)}</select></label>
                <label>{isAr?"الدور":"Floor"}<input className="field-input" type="number" required value={uFloor} onChange={e=>setUFloor(e.target.value)}/></label>
                <div>
                <label className="block text-xs font-semibold text-muted mb-1">Unit code *</label>
                <input
                  type="text"
                  required
                  value={uCode}
                  onChange={(e) => setUCode(e.target.value)}
                  placeholder="B12-304"
                  className="field-input !py-2"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-muted mb-1">Display title</label>
                <input
                  type="text"
                  value={uTitle}
                  onChange={(e) => setUTitle(e.target.value)}
                  placeholder="Apartment B12-304"
                  className="field-input !py-2"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-muted mb-1">Area</label>
                <SkySelect value={uArea} onChange={(e) => setUArea(e.target.value)} className="field-input !py-2">
                  <option value="Madinaty">Madinaty</option>
                  <option value="Future City">Future City</option>
                  <option value="Wesal">Wesal</option>
                </SkySelect>
              </div>
              <div>
                <label className="block text-xs font-semibold text-muted mb-1">Type</label>
                <SkySelect value={uType} onChange={(e) => setUType(e.target.value)} className="field-input !py-2">
                  <option value="Apartment">Apartment</option>
                  <option value="Garden unit">Garden unit</option>
                  <option value="Villa">Villa</option>
                  <option value="Townhouse">Townhouse</option>
                </SkySelect>
              </div>
              <div>
                <label className="block text-xs font-semibold text-muted mb-1">Size (m²)</label>
                <input type="number" value={uSqm} onChange={(e) => setUSqm(e.target.value)} className="field-input !py-2" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-muted mb-1">Bedrooms</label>
                <input type="number" value={uBeds} onChange={(e) => setUBeds(e.target.value)} className="field-input !py-2" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-muted mb-1">Price (EGP)</label>
                <input type="number" value={uPrice} onChange={(e) => setUPrice(e.target.value)} className="field-input !py-2" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-muted mb-1">Delivery year</label>
                <input type="text" value={uDelivery} onChange={(e) => setUDelivery(e.target.value)} className="field-input !py-2" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-muted mb-1">Payment plan</label>
              <input
                type="text"
                value={uPlan}
                onChange={(e) => setUPlan(e.target.value)}
                className="field-input !py-2"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-muted mb-1">
                Unit photo (upload to Supabase Storage or paste URL)
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={uPhoto}
                  onChange={(e) => setUPhoto(e.target.value)}
                  placeholder="https://..."
                  className="field-input !py-2 flex-1"
                />
                <label className="px-3 py-2 rounded-xl bg-chip hover:bg-chip-hover text-xs font-bold cursor-pointer shrink-0">
                  Upload
                  <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                </label>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setAddUnitOpen(false)} className="px-4 py-2 rounded-xl bg-chip text-xs font-semibold">
                Cancel
              </button>
              <button type="submit" disabled={busy} className="btn-lux-gold px-5 py-2 text-xs inline-flex items-center gap-1.5">
                {busy && <Loader2 size={13} className="animate-spin" />}
                <span>Save unit</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Share on WhatsApp Modal */}
      {shareOpen && selectedUnit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1428]/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl bg-surface border border-line p-6 space-y-4 shadow-2xl">
            <h3 className="font-serif-lux text-2xl font-bold text-ink">
              Share {selectedUnit.displayTitle} on WhatsApp
            </h3>
            <SkySelect
              value={pickedLeadId}
              onChange={(e) => setPickedLeadId(Number(e.target.value))}
              className="field-input !py-2.5"
            >
              {data.openLeads.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name} ({l.area})
                </option>
              ))}
            </SkySelect>
            <div className="flex justify-end gap-2">
              <button onClick={() => setShareOpen(false)} className="px-4 py-2 rounded-xl bg-chip text-xs font-semibold">
                Cancel
              </button>
              <button onClick={handleShareSelected} className="btn-lux-gold px-5 py-2 text-xs">
                Send & log on record
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reserve Unit Modal */}
      {reserveOpen && selectedUnit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1428]/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl bg-surface border border-line p-6 space-y-4 shadow-2xl">
            <h3 className="font-serif-lux text-2xl font-bold text-ink">
              Reserve {selectedUnit.displayTitle}
            </h3>
            <p className="text-xs text-muted">
              Holds this unit exclusively for the selected buyer so no other agent sells it, and opens a Deal record.
            </p>
            <div>
              <label className="block text-xs font-semibold text-muted mb-1">Buyer</label>
              <SkySelect
                value={pickedLeadId}
                onChange={(e) => setPickedLeadId(Number(e.target.value))}
                className="field-input !py-2.5"
              >
                {data.openLeads.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.name} ({l.area})
                  </option>
                ))}
              </SkySelect>
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted mb-1">Reservation amount (EGP)</label>
              <input
                type="number"
                value={reservationAmt}
                onChange={(e) => setReservationAmt(e.target.value)}
                className="field-input !py-2.5"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button onClick={() => setReserveOpen(false)} className="px-4 py-2 rounded-xl bg-chip text-xs font-semibold">
                Cancel
              </button>
              <button onClick={handleReserveSelected} className="btn-lux-gold px-5 py-2 text-xs">
                Hold & Reserve Unit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
