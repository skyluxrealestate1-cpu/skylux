"use client";

import React, { useState } from "react";
import { MessageSquare, X } from "lucide-react";

export default function FloatingWhatsApp() {
  const [isDismissed, setIsDismissed] = useState(false);
  const whatsappNumber = "201018102365";
  const displayPhone = "01018102365";
  const defaultMessage = encodeURIComponent(
    "مرحباً، أود الاستفسار عن ترخيص وشراء منصة ENTERPRISE CRM."
  );
  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${defaultMessage}`;

  if (isDismissed) return null;

  return (
    <div className="fixed bottom-5 right-5 z-40 flex items-center gap-2 group animate-in fade-in slide-in-from-bottom-4 duration-300">
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-2.5 px-4 py-3 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white shadow-xl shadow-emerald-600/30 hover:shadow-emerald-600/50 hover:scale-105 transition-all duration-200 cursor-pointer border border-emerald-400/30"
        title="Contact on WhatsApp for Platform Acquisition: 01018102365"
      >
        <span className="relative flex h-3 w-3">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75" />
          <span className="relative inline-flex rounded-full h-3 w-3 bg-white" />
        </span>
        <MessageSquare size={18} className="fill-current" />
        <div className="flex flex-col text-left leading-tight pr-1">
          <span className="text-[10px] uppercase font-mono tracking-wider opacity-90">
            Acquire Platform
          </span>
          <span className="text-xs font-mono font-bold tracking-tight">
            {displayPhone}
          </span>
        </div>
      </a>

      <button
        type="button"
        onClick={() => setIsDismissed(true)}
        className="w-7 h-7 rounded-full bg-surface/90 hover:bg-surface border border-line text-muted hover:text-ink flex items-center justify-center text-xs shadow-md transition-all cursor-pointer opacity-70 hover:opacity-100"
        title="Dismiss"
      >
        <X size={13} />
      </button>
    </div>
  );
}

