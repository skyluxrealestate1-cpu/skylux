"use client";

import React from "react";
import { useLanguage } from "@/components/LanguageContext";

interface AdminI18nWrapperProps {
  children: React.ReactNode;
}

export default function AdminI18nWrapper({ children }: AdminI18nWrapperProps) {
  const { language } = useLanguage();
  const dir = language === "ar" ? "rtl" : "ltr";

  return (
    <div
      dir={dir}
      data-admin-lang={language}
      className={`min-h-screen w-full transition-colors ${
        language === "ar" ? "font-arabic" : "font-sans"
      }`}
    >
      {children}
    </div>
  );
}
