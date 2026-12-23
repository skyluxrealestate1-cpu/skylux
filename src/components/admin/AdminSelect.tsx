"use client";

import React from "react";
import SkySelect from "./SkySelect";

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
  placeholder,
  disabled = false,
  onChange,
  className = "",
  align = "auto",
}: AdminSelectProps) {
  return (
    <div className={`flex flex-col gap-1 relative ${className}`}>
      {label && <span className="text-[10px] font-bold uppercase tracking-wider text-muted">{label}</span>}
      <SkySelect aria-label={label || placeholder} value={value} disabled={disabled} align={align}
        className="w-full bg-surface border border-line rounded-xl px-3 py-2 text-xs font-semibold text-ink"
        onChange={event => onChange(event.target.value)}>
        {placeholder && !options.some(o => (typeof o === "string" ? o : o.value) === value)
          && <option value={value} disabled>{placeholder}</option>}
        {options.map(o => typeof o === "string"
          ? <option key={o} value={o}>{o.replace(/_/g," ")}</option>
          : <option key={o.value} value={o.value}>{o.label}</option>)}
      </SkySelect>
    </div>
  );
}
