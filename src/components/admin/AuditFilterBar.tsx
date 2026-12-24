"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Search, X } from "lucide-react";
import { ACTIVITY_ACTIONS } from "@/types";
import { useLanguage } from "@/components/LanguageContext";
import { translateActivityAction } from "@/lib/translate-lead";

import AdminSelect from "@/components/admin/AdminSelect";

interface AuditFilterBarProps {
  currentSearch?: string;
  currentAction?: string;
  currentAdminId?: string;
  admins: { id: string; name: string }[];
}

export default function AuditFilterBar({
  currentSearch = "",
  currentAction = "",
  currentAdminId = "",
  admins,
}: AuditFilterBarProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { language } = useLanguage();
  const isArabic = language === "ar";
  const [searchTerm, setSearchTerm] = useState(currentSearch);
  const isFirstMount = useRef(true);

  const [lastSearch,setLastSearch]=useState(currentSearch);
  if(lastSearch!==currentSearch){setLastSearch(currentSearch);setSearchTerm(currentSearch)}

  // Live debounced search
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
      router.push(`/admin/audit-trail?${params.toString()}`);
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
    router.push(`/admin/audit-trail?${params.toString()}`);
  };

  const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const params = new URLSearchParams(searchParams.toString());
    if (searchTerm.trim()) {
      params.set("search", searchTerm.trim());
    } else {
      params.delete("search");
    }
    params.set("page", "1");
    router.push(`/admin/audit-trail?${params.toString()}`);
  };

  const handleClearSearch = () => {
    setSearchTerm("");
    const params = new URLSearchParams(searchParams.toString());
    params.delete("search");
    params.set("page", "1");
    router.push(`/admin/audit-trail?${params.toString()}`);
  };

  const hasActiveFilters = Boolean(searchTerm || currentAction || currentAdminId);

  const actionOptions = [
    { value: "", label: isArabic ? "كافة أنواع الإجراءات" : "All Action Types" },
    ...ACTIVITY_ACTIONS.map((act) => ({
      value: act,
      label: translateActivityAction(act, isArabic),
    })),
  ];

  const staffOptions = [
    { value: "", label: isArabic ? "كافة الموظفين والمسؤولين" : "All Staff" },
    ...admins.map((a) => ({ value: a.id, label: a.name })),
  ];

  return (
    <div className="p-4 rounded-2xl glass-panel border border-line flex flex-col md:flex-row gap-4 items-center justify-between">
      {/* Live Search Input */}
      <form onSubmit={handleSearch} className="w-full md:w-80 relative flex items-center">
        <input
          type="text"
          name="search"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder={
            isArabic
              ? "بحث بالإجراء أو البريد أو كود الطلب..."
              : "Search by action, user email, lead ID..."
          }
          className="w-full bg-input border border-line rounded-xl px-4 py-2.5 pl-10 pr-9 text-xs text-ink placeholder-soft focus:outline-none focus:border-[#D4AF37] transition-colors font-sans"
        />
        <Search
          size={14}
          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-soft pointer-events-none"
        />
        {searchTerm && (
          <button
            type="button"
            onClick={handleClearSearch}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-soft hover:text-ink p-1 rounded-full transition-colors cursor-pointer"
          >
            <X size={13} />
          </button>
        )}
      </form>

      {/* Filters */}
      <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5 sm:gap-3 w-full md:w-auto sm:justify-end">
        {/* Action Type */}
        <div className="col-span-1">
          <AdminSelect
            value={currentAction}
            options={actionOptions}
            onChange={(val) => updateFilters("action", val)}
            className="w-full sm:w-auto"
          />
        </div>

        {/* Administrator */}
        <div className="col-span-1">
          <AdminSelect
            value={currentAdminId}
            options={staffOptions}
            onChange={(val) => updateFilters("adminId", val)}
            className="w-full sm:w-auto"
          />
        </div>

        {hasActiveFilters && (
          <div className="col-span-2 sm:col-span-1 flex justify-center sm:justify-start">
            <Link
              href="/admin/audit-trail"
              className="text-xs text-rose-400 hover:underline font-sans px-2 py-1 whitespace-nowrap"
            >
              {isArabic ? "إعادة ضبط الفلاتر" : "Reset Filters"}
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

