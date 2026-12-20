"use client";

import React from "react";
import { useLanguage } from "@/components/LanguageContext";
import { motion } from "framer-motion";
import { Globe } from "lucide-react";

export default function AdminLangToggle() {
  const { language, setLanguage } = useLanguage();

  return (
    <div className="flex items-center gap-1.5 p-1 rounded-xl bg-chip border border-line select-none">
      <div className="px-1 text-muted">
        <Globe size={13} className="text-muted" />
      </div>

      <button
        type="button"
        onClick={() => setLanguage("en")}
        className={`relative px-2.5 py-1 text-[11px] font-mono font-bold tracking-wider rounded-lg transition-colors ${
          language === "en" ? "text-white" : "text-muted hover:text-ink"
        }`}
        aria-label="Switch admin to English"
      >
        {language === "en" && (
          <motion.div
            layoutId="admin-lang-pill"
            className="absolute inset-0 bg-[#0021FF] rounded-lg shadow-[0_0_10px_rgba(0,33,255,0.4)]"
            transition={{ type: "spring", stiffness: 380, damping: 28 }}
          />
        )}
        <span className="relative z-10">EN</span>
      </button>

      <button
        type="button"
        onClick={() => setLanguage("ar")}
        className={`relative px-2.5 py-1 text-[11px] font-mono font-bold tracking-wider rounded-lg transition-colors ${
          language === "ar" ? "text-white" : "text-muted hover:text-ink"
        }`}
        aria-label="التحويل للغة العربية"
      >
        {language === "ar" && (
          <motion.div
            layoutId="admin-lang-pill"
            className="absolute inset-0 bg-[#0021FF] rounded-lg shadow-[0_0_10px_rgba(0,33,255,0.4)]"
            transition={{ type: "spring", stiffness: 380, damping: 28 }}
          />
        )}
        <span className="relative z-10 font-arabic">عربي</span>
      </button>
    </div>
  );
}
