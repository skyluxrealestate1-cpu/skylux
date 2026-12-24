"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Search, X } from "lucide-react";
import AdminSelect from "@/components/admin/AdminSelect";
import { useLanguage } from "@/components/LanguageContext";

interface LeadsFilterBarProps {
  currentSearch?: string;
  currentSource?: string;
  currentStatus?: string;
  currentPriority?: string;
  currentAssignedTo?: string;
  currentFollowUp?: string;
  isSuperAdmin?: boolean;
  admins: { id: string; name: string }[];
}

export default function LeadsFilterBar({
  currentSearch = "",
  currentSource = "",
  currentStatus = "",
  currentPriority = "",
  currentAssignedTo = "",
  currentFollowUp = "",
  isSuperAdmin = true,
  admins,
}: LeadsFilterBarProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { t, language } = useLanguage();
  const isArabic = language === "ar";

  const [searchTerm, setSearchTerm] = useState(currentSearch);
  const isFirstMount = useRef(true);

  const [lastSearch,setLastSearch]=useState(currentSearch);
  if(lastSearch!==currentSearch){setLastSearch(currentSearch);setSearchTerm(currentSearch)}

  useEffect(() => {
    if (isFirstMount.current) {
      isFirstMount.current = false;
      return;
    }

    const timer = setTimeout(() => {
      const params = new URLSearchParams(searchParams.toString());
      if (searchTerm.trim()) {
        params.set("search", searchTerm.trim());
      } else {
        params.delete("search");
      }
      params.set("page", "1");
      router.push(`/admin/leads?${params.toString()}`);
    }, 280);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  const updateFilters = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    params.set("page", "1");
    router.push(`/admin/leads?${params.toString()}`);
  };

  const handleSearchSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const params = new URLSearchParams(searchParams.toString());
    if (searchTerm.trim()) {
      params.set("search", searchTerm.trim());
    } else {
      params.delete("search");
    }
    params.set("page", "1");
    router.push(`/admin/leads?${params.toString()}`);
  };

  const handleClearSearch = () => {
    setSearchTerm("");
    const params = new URLSearchParams(searchParams.toString());
    params.delete("search");
    params.set("page", "1");
    router.push(`/admin/leads?${params.toString()}`);
  };

  const hasActiveFilters = Boolean(
    searchTerm || currentSource || currentStatus || currentPriority || currentFollowUp || (isSuperAdmin && currentAssignedTo)
  );

  const sourceOptions = [
    { value: "", label: isArabic ? "المصدر: الكل" : "Source: All" },
    { value: "WHATSAPP", label: isArabic ? "واتساب (WhatsApp)" : "WhatsApp" },
    { value: "FACEBOOK", label: isArabic ? "فيسبوك (Facebook)" : "Facebook Messenger" },
    { value: "ADMIN_CREATED", label: isArabic ? "إنشاء الموظفين (يدوي)" : "Staff Created Lead" },
    { value: "CONTACT_FORM", label: t.admin.sourceContact },
    { value: "SERVICE_CARD", label: isArabic ? "بطاقات الخدمات الرئيسية" : "Service Cards" },
    { value: "INSTAGRAM", label: isArabic ? "إنستغرام (Instagram)" : "Instagram Direct" },
  ];

  const priorityOptions = [
    { value: "", label: isArabic ? "الأولوية: الكل" : "Priority: All" },
    { value: "LOW", label: t.admin.priorityLow },
    { value: "NORMAL", label: t.admin.priorityNormal },
    { value: "HIGH", label: t.admin.priorityHigh },
    { value: "URGENT", label: t.admin.priorityUrgent },
  ];

  const followUpOptions = [
    { value: "", label: isArabic ? "المتابعة: الكل" : "Follow-up: All" },
    { value: "TODAY", label: isArabic ? "مستحقة اليوم" : "Due Today" },
    { value: "OVERDUE", label: isArabic ? "متأخرة" : "Overdue" },
    { value: "UPCOMING", label: isArabic ? "قادمة" : "Upcoming" },
    { value: "UNSCHEDULED", label: isArabic ? "غير مجدولة" : "Unscheduled" },
  ];

  const staffOptions = [
    { value: "", label: isArabic ? "المسؤول: الكل" : "Staff: All" },
    { value: "UNASSIGNED", label: isArabic ? "غير مُسند" : "Unassigned" },
    ...admins.map((a) => ({ value: a.id, label: a.name })),
  ];

  return (
    <div className="p-4 rounded-2xl bg-surface border border-line flex flex-col md:flex-row gap-4 items-center justify-between shadow-sm">
      {/* Live Search form */}
      <form onSubmit={handleSearchSubmit} className="w-full md:w-80 relative flex items-center">
        <input
          type="text"
          name="search"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder={isArabic ? "بحث بالكود، الاسم، الشركة، الهاتف..." : "Search by ID, name, company, phone..."}
          className="w-full bg-chip border border-line rounded-xl py-2.5 ps-10 pe-9 text-xs text-ink placeholder-muted focus:outline-none focus:border-[#D4AF37] transition-colors font-sans"
        />
        <Search
          size={14}
          className="absolute start-3.5 top-1/2 -translate-y-1/2 text-muted pointer-events-none"
        />
        {searchTerm && (
          <button
            type="button"
            onClick={handleClearSearch}
            className="absolute end-3 top-1/2 -translate-y-1/2 text-muted hover:text-ink p-1 rounded-full transition-colors cursor-pointer"
          >
            <X size={13} />
          </button>
        )}
      </form>

      {/* Dropdown Filters */}
      <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5 sm:gap-3 w-full md:w-auto sm:justify-end">
        {/* Source filter */}
        <div className="col-span-1">
          <AdminSelect
            value={currentSource}
            options={sourceOptions}
            onChange={(val) => updateFilters("source", val)}
            className="w-full sm:w-auto"
          />
        </div>

        {/* Priority filter */}
        <div className="col-span-1">
          <AdminSelect
            value={currentPriority}
            options={priorityOptions}
            onChange={(val) => updateFilters("priority", val)}
            className="w-full sm:w-auto"
          />
        </div>

        {/* Follow-up filter */}
        <div className="col-span-1">
          <AdminSelect
            value={currentFollowUp}
            options={followUpOptions}
            onChange={(val) => updateFilters("followUp", val)}
            className="w-full sm:w-auto"
          />
        </div>

        {/* Assigned Admin Filter (Super Admin only) */}
        {isSuperAdmin ? (
          <div className="col-span-2 sm:col-span-1">
            <AdminSelect
              value={currentAssignedTo}
              options={staffOptions}
              onChange={(val) => updateFilters("assignedTo", val)}
              className="w-full sm:w-auto"
            />
          </div>
        ) : (
          <div className="col-span-2 sm:col-span-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-blue-500/10 border border-blue-500/20 text-[11px] font-sans font-bold text-blue-400 w-full sm:w-auto">
            <span>{isArabic ? "طلباتي فقط" : "My Queue Only"}</span>
          </div>
        )}

        {hasActiveFilters && (
          <div className="col-span-2 sm:col-span-1 flex justify-center sm:justify-start">
            <Link
              href={searchParams.get("sort") ? `/admin/leads?sort=${encodeURIComponent(searchParams.get("sort")!)}` : "/admin/leads"}
              className="text-xs text-rose-400 hover:underline font-sans px-2 py-1 whitespace-nowrap"
            >
              {isArabic ? "إعادة الضبط" : "Reset Filters"}
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
