"use client";

import React from "react";
import { useTheme } from "@/components/ThemeContext";
import { Sun, Moon } from "lucide-react";

export default function ThemeToggle({ className = "" }: { className?: string }) {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-chip hover:bg-chip-hover text-ink border border-line text-xs font-mono font-semibold transition-all cursor-pointer shadow-sm ${className}`}
      aria-label={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
      title={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
    >
      {theme === "dark" ? (
        <>
          <Sun size={14} className="text-amber-400" />
          <span>Light Mode</span>
        </>
      ) : (
        <>
          <Moon size={14} className="text-blue-600" />
          <span>Dark Mode</span>
        </>
      )}
    </button>
  );
}

