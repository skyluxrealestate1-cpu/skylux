"use client";

import React from "react";
import { Sparkles, Mail, PencilLine, CreditCard, MessageCircle, MessageSquare, Camera } from "lucide-react";
import { useLanguage } from "@/components/LanguageContext";

interface SourceBadgeProps {
  source?: string | null;
  size?: "sm" | "md";
}

export default function SourceBadge({ source, size = "md" }: SourceBadgeProps) {
  const { t, language } = useLanguage();
  const isArabic = language === "ar";
  const sizeClass = size === "sm" ? "px-2 py-0.5 text-[10px] gap-1" : "px-2.5 py-1 text-xs gap-1.5";
  const iconSize = size === "sm" ? 10 : 12;

  if (source === "WHATSAPP") {
    return (
      <span className={`inline-flex items-center font-sans font-bold tracking-wider rounded-md border bg-emerald-500/10 text-emerald-500 border-emerald-500/30 ${sizeClass}`}>
        <MessageCircle size={iconSize} className="shrink-0 text-emerald-500" />
        <span>{isArabic ? "واتساب" : "WhatsApp"}</span>
      </span>
    );
  }

  if (source === "FACEBOOK") {
    return (
      <span className={`inline-flex items-center font-sans font-bold tracking-wider rounded-md border bg-sky-500/10 text-sky-500 border-sky-500/30 ${sizeClass}`}>
        <MessageSquare size={iconSize} className="shrink-0 text-sky-500" />
        <span>{isArabic ? "فيسبوك" : "Facebook"}</span>
      </span>
    );
  }

  if (source === "INSTAGRAM") {
    return (
      <span className={`inline-flex items-center font-sans font-bold tracking-wider rounded-md border bg-pink-500/10 text-pink-500 border-pink-500/30 ${sizeClass}`}>
        <Camera size={iconSize} className="shrink-0 text-pink-500" />
        <span>{isArabic ? "إنستغرام" : "Instagram"}</span>
      </span>
    );
  }

  if (source === "ADMIN_CREATED") {
    return (
      <span className={`inline-flex items-center font-sans font-bold tracking-wider rounded-md border bg-purple-500/10 text-purple-400 border-purple-500/30 ${sizeClass}`}>
        <PencilLine size={iconSize} className="shrink-0 text-purple-400" />
        <span>{isArabic ? "إنشاء الموظفين" : "Staff Created"}</span>
      </span>
    );
  }

  if (source === "CONTACT_FORM") {
    return (
      <span className={`inline-flex items-center font-sans font-bold tracking-wider rounded-md border bg-teal-500/10 text-teal-400 border-teal-500/30 ${sizeClass}`}>
        <Mail size={iconSize} className="shrink-0 text-teal-400" />
        <span>{t.admin.sourceContact}</span>
      </span>
    );
  }

  if (source === "SERVICE_CARD") {
    return (
      <span className={`inline-flex items-center font-sans font-bold tracking-wider rounded-md border bg-blue-500/10 text-brand border-blue-500/30 ${sizeClass}`}>
        <CreditCard size={iconSize} className="shrink-0 text-blue-500" />
        <span>{isArabic ? "بطاقة خدمة" : "Service Card"}</span>
      </span>
    );
  }

  // Default: 6-Step Guided Wizard
  return (
    <span className={`inline-flex items-center font-sans font-bold tracking-wider rounded-md border bg-[#D4AF37]/10 text-[var(--crm-accent)] border-[#D4AF37]/30 ${sizeClass}`}>
      <Sparkles size={iconSize} className="shrink-0 text-[var(--crm-accent)]" />
      <span>{t.admin.source6Step}</span>
    </span>
  );
}

