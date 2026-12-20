"use client";

import React, { useState, useRef, useEffect } from "react";
import { ChevronDown, Check } from "lucide-react";

export interface AdminSelectOption {
  value: string;
  label: string;
  badge?: React.ReactNode;
}

interface AdminSelectProps {
  label?: string;
  value: string;
  options: AdminSelectOption[] | string[];
  placeholder?: string;
  disabled?: boolean;
  onChange: (value: string) => void;
  className?: string;
  align?: "auto" | "start" | "end";
}

export default function AdminSelect({
  label,
  value,
  options,
  placeholder = "Select...",
  disabled = false,
  onChange,
  className = "",
  align = "auto",
}: AdminSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [placement, setPlacement] = useState<"start" | "end">("start");
  const containerRef = useRef<HTMLDivElement>(null);

  // Normalize options to { value, label }
  const normalizedOptions: AdminSelectOption[] = options.map((opt) => {
    if (typeof opt === "string") {
      return { value: opt, label: opt.replace(/_/g, " ") };
    }
    return opt;
  });

  const selectedOption = normalizedOptions.find((opt) => opt.value === value);

  // Intelligent positioning to ensure menu is always 100% visible inside the viewport
  useEffect(() => {
    if (!isOpen || !containerRef.current) return;

    const calculatePlacement = () => {
      if (!containerRef.current) return;

      if (align === "start" || align === "end") {
        setPlacement(align);
        return;
      }

      const rect = containerRef.current.getBoundingClientRect();
      const viewportWidth = window.innerWidth;
      const isRtl =
        document.documentElement.dir === "rtl" ||
        document.body.dir === "rtl" ||
        Boolean(containerRef.current.closest('[dir="rtl"]'));

      // Minimum expected width of dropdown popover
      const estimatedWidth = Math.max(rect.width, 180);

      if (!isRtl) {
        // LTR: start-0 is left-0. If rect.left + width > viewportWidth - 12, flip to end-0 (right-0)
        if (rect.left + estimatedWidth > viewportWidth - 12) {
          setPlacement("end");
        } else {
          setPlacement("start");
        }
      } else {
        // RTL: start-0 is right-0. If rect.right - width < 12, flip to end-0 (left-0)
        if (rect.right - estimatedWidth < 12) {
          setPlacement("end");
        } else {
          setPlacement("start");
        }
      }
    };

    calculatePlacement();
    window.addEventListener("resize", calculatePlacement);
    return () => window.removeEventListener("resize", calculatePlacement);
  }, [isOpen, align]);

  // Handle click outside and Escape key to close dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const handleSelect = (val: string) => {
    onChange(val);
    setIsOpen(false);
  };

  return (
    <div className={`flex flex-col gap-1 relative ${className}`} ref={containerRef}>
      {label && (
        <label className="text-[10px] font-sans font-bold uppercase tracking-wider text-muted truncate">
          {label}
        </label>
      )}

      {/* Trigger Button */}
      <button
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setIsOpen(!isOpen)}
        className={`w-full flex items-center justify-between gap-2.5 bg-surface border rounded-xl px-3 py-2 text-xs font-sans transition-all text-start ${
          isOpen
            ? "border-[#D4AF37] shadow-sm text-ink"
            : "border-line hover:border-muted/40 text-ink"
        } ${disabled ? "opacity-40 cursor-not-allowed" : "cursor-pointer"}`}
      >
        <span className="truncate font-semibold">
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <ChevronDown
          size={14}
          className={`shrink-0 text-muted transition-transform duration-200 ${
            isOpen ? "rotate-180 text-[var(--crm-accent)]" : ""
          }`}
        />
      </button>

      {/* Custom Popover Dropdown Menu */}
      {isOpen && (
        <div
          data-lenis-prevent="true"
          data-lenis-prevent-wheel="true"
          data-lenis-prevent-touch="true"
          onWheel={(e) => e.stopPropagation()}
          className={`absolute top-full ${
            placement === "end" ? "end-0" : "start-0"
          } mt-1.5 w-full min-w-[180px] max-w-[calc(100vw-32px)] z-[80] border border-line-strong rounded-xl p-1.5 shadow-2xl max-h-64 overflow-y-auto flex flex-col gap-0.5 overscroll-contain`}
          style={{ backgroundColor: "var(--bg-elevated)", opacity: 1 }}
        >
          {normalizedOptions.map((opt) => {
            const isSelected = opt.value === value;

            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => handleSelect(opt.value)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-sans transition-all text-start cursor-pointer ${
                  isSelected
                    ? "bg-[#D4AF37] hover:bg-[#DEC164] text-[#0B1428] font-bold shadow-sm"
                    : "text-ink hover:bg-chip"
                }`}
              >
                <span className="truncate">{opt.label}</span>
                {isSelected && <Check size={12} className="shrink-0 ms-2" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
