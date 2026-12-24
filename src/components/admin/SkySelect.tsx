"use client";

import React, { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronDown, Check } from "lucide-react";
import { useLanguage } from "@/components/LanguageContext";
import { translateLeadTerm } from "@/lib/translate-lead";

const AREA_AR_MAP: Record<string, string> = {
  Madinaty: "مدينتي",
  "Future City": "مدينة المستقبل",
  Wesal: "وصال",
  "New Cairo": "القاهرة الجديدة",
  "New Capital": "العاصمة الإدارية",
  Available: "متاحة",
  Reserved: "محجوزة",
  Sold: "مباعة",
};

function localizeValue(raw: string, ar: boolean): string {
  if (!raw || !ar) return raw;
  const trimmed = raw.trim();
  if (AREA_AR_MAP[trimmed]) return AREA_AR_MAP[trimmed];
  return translateLeadTerm(trimmed, true);
}

type Props = React.SelectHTMLAttributes<HTMLSelectElement> & { align?: "auto" | "start" | "end" };

export default function SkySelect({ className, children, disabled, align, ...props }: Props) {
  const { language, dir } = useLanguage();
  const ar = language === "ar";
  const field = useRef<HTMLSelectElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const id = useId();
  const [open, setOpen] = useState(false);
  const [label, setLabel] = useState("");
  const [active, setActive] = useState(0);
  const [pos, setPos] = useState<React.CSSProperties>({});
  const type = useRef({ last: 0, query: "" });
  const [itemsSnapshot, setItemsSnapshot] = useState<{ text: string; selected: boolean; disabled: boolean }[]>([]);
  const showOptions = () => {
    setItemsSnapshot(options().map(({ text, selected, disabled }) => ({ text, selected, disabled })));
    setOpen(true);
  };
  const options = () => Array.from(field.current?.options ?? []);
  const caption = (o?: { text: string }) => localizeValue(o?.text || "", ar);
  useLayoutEffect(() => {
    setLabel(caption(field.current?.selectedOptions[0]));
  });

  useLayoutEffect(() => {
    if (!open) return;
    function locate() {
      const r = trigger.current!.getBoundingClientRect();
      const width = Math.min(innerWidth - 24, Math.max(r.width, 220));
      const above = innerHeight - r.bottom < 220 && r.top > innerHeight - r.bottom;
      const right = align === "end" ? !ar : ar;
      setPos({
        width,
        left: Math.max(12, Math.min(innerWidth - width - 12, right ? r.right - width : r.left)),
        maxHeight: Math.min(296, (above ? r.top : innerHeight - r.bottom) - 16),
        ...(above ? { bottom: innerHeight - r.top + 6 } : { top: r.bottom + 6 }),
      });
    }
    locate();
    function reposition(event: Event) {
      if (!menu.current?.contains(event.target as Node)) locate();
    }
    function outside(e: Event) {
      if (!menu.current?.contains(e.target as Node) && !trigger.current?.contains(e.target as Node))
        setOpen(false);
    }
    document.addEventListener("pointerdown", outside, true);
    window.addEventListener("resize", locate);
    document.addEventListener("scroll", reposition, true);
    return () => {
      document.removeEventListener("pointerdown", outside, true);
      window.removeEventListener("resize", locate);
      document.removeEventListener("scroll", reposition, true);
    };
  }, [open, ar, align]);

  useEffect(() => {
    if (open) menu.current?.children[active]?.scrollIntoView({ block: "nearest" });
  }, [active, open]);

  function choose(i: number) {
    const native = field.current!;
    const item = native.options[i];
    if (!item || item.disabled) return;
    native.selectedIndex = i;
    setOpen(false);
    trigger.current?.focus({ preventScroll: true });
    native.dispatchEvent(new Event("change", { bubbles: true }));
  }

  function keys(e: React.KeyboardEvent<HTMLButtonElement>) {
    if (e.key === "Tab") {
      setOpen(false);
      return;
    }
    if (e.key === "Escape" && open) {
      e.preventDefault();
      e.stopPropagation();
      setOpen(false);
      return;
    }
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (open) choose(active);
      else trigger.current?.click();
      return;
    }
    const items = options();
    if (!items.length) return;
    const step = e.key === "ArrowUp" || e.key === "End" ? -1 : 1;
    let index = open ? active : field.current!.selectedIndex;
    let prefix = "";
    if (e.key === "Home") index = -1;
    else if (e.key === "End") index = items.length;
    else if (!["ArrowUp", "ArrowDown"].includes(e.key)) {
      if (e.key.length !== 1 || e.ctrlKey || e.metaKey || e.altKey) return;
      const now = Date.now();
      prefix = (now - type.current.last < 700 ? type.current.query : "") + e.key.toLowerCase();
      type.current = { last: now, query: prefix };
    }
    e.preventDefault();
    for (let i = 0; i < items.length; i++) {
      index = (index + step + items.length) % items.length;
      if (!items[index].disabled && caption(items[index]).toLowerCase().startsWith(prefix)) {
        setActive(index);
        showOptions();
        break;
      }
    }
  }

  return (
    <>
      <select
        {...props}
        disabled={disabled}
        ref={field}
        tabIndex={-1}
        aria-hidden="true"
        className="absolute opacity-0 pointer-events-none !w-px !h-px !p-0"
        onInvalid={(e) => {
          props.onInvalid?.(e);
          trigger.current?.focus();
          showOptions();
        }}
      >
        {children}
      </select>
      <button
        type="button"
        ref={trigger}
        disabled={disabled}
        role="combobox"
        aria-haspopup="listbox"
        aria-label={props["aria-label"] || label}
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        aria-activedescendant={open ? id + "-" + active : undefined}
        title={label}
        onKeyDown={keys}
        onClick={(e) => {
          e.preventDefault();
          setActive(Math.max(0, field.current!.selectedIndex));
          if (open) setOpen(false);
          else showOptions();
        }}
        className={`sky-select ${className ?? ""}`}
      >
        <span className="truncate">{label || (ar ? "اختر" : "Select")}</span>
        <ChevronDown
          size={15}
          className={`shrink-0 text-[var(--crm-accent)] transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open &&
        createPortal(
          <div
            ref={menu}
            id={id}
            role="listbox"
            dir={dir}
            style={pos}
            data-lenis-prevent=""
            onWheel={(e) => e.stopPropagation()}
            onClick={(e) => e.stopPropagation()}
            className="sky-options fixed z-[99999] overflow-y-auto overscroll-contain p-1.5 rounded-2xl border border-line text-ink shadow-xl"
          >
            {itemsSnapshot.map((o, i) => (
              <div
                key={i}
                id={id + "-" + i}
                role="option"
                aria-selected={o.selected}
                aria-disabled={o.disabled}
                data-active={active === i}
                onMouseDown={(e) => e.preventDefault()}
                onClick={(e) => {
                  e.preventDefault();
                  choose(i);
                }}
                className="flex items-center justify-between gap-3 py-2.5 px-3 rounded-xl text-start text-xs font-semibold"
              >
                <span>{caption(o)}</span>
                {o.selected && <Check size={15} className="shrink-0" />}
              </div>
            ))}
          </div>,
          document.body,
        )}
    </>
  );
}
