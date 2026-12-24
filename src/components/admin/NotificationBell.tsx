"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Bell,
  CheckCheck,
  Trash2,
  ExternalLink,
  Shield,
  Clock,
  Inbox,
  Sparkles,
  X,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/components/LanguageContext";
import {
  getNotificationsAction,
  markNotificationAsReadAction,
  markAllNotificationsAsReadAction,
  deleteNotificationAction,
  deleteAllReadNotificationsAction,
} from "@/app/notification-actions";
import type { NotificationRecord } from "@/db/queries/notifications";
import { translateNotificationMessage } from "@/lib/translate-lead";
import { getLenisInstance } from "@/lib/animations/smooth-scroll";

interface NotificationBellProps {
  isSuperAdmin?: boolean;
}

export default function NotificationBell({ isSuperAdmin = false }: NotificationBellProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationRecord[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const [loading, setLoading] = useState(false);
  const [deletingRead, setDeletingRead] = useState(false);
  const [menuStyle, setMenuStyle] = useState<React.CSSProperties>({});

  const dropdownRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const { t, language } = useLanguage();
  const isArabic = language === "ar";

  // Fetch notifications
  const fetchNotifications = async () => {
    try {
      const res = await getNotificationsAction();
      if (res.success && res.notifications) {
        setNotifications(res.notifications);
        setUnreadCount(res.unreadCount ?? 0);
      }
    } catch (err) {
      console.error("[NotificationBell] Failed to fetch notifications:", err);
    }
  };

  // Initial load + Real-time polling every 6 seconds
  useEffect(() => {
    const initial=setTimeout(fetchNotifications,0);

    const interval = setInterval(() => {
      if (typeof document !== "undefined" && document.visibilityState === "visible") {
        fetchNotifications();
      }
    }, 6000);

    return () => {clearTimeout(initial);clearInterval(interval)};
  }, []);

  // Close on outside click (mouse + touch)
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent | TouchEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("touchstart", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleClickOutside);
    };
  }, [isOpen]);

  // Lock background smooth scroll and prevent page scrolling when menu is open
  useEffect(() => {
    if (!isOpen) return;

    const lenis = getLenisInstance();
    if (lenis) {
      lenis.stop();
    }

    // Attach active wheel listener on the notification list container
    // to guarantee smooth mouse wheel scrolling even inside smooth-scroll wrappers
    const listEl = listRef.current;
    const handleWheel = (e: WheelEvent) => {
      if (!listEl) return;
      e.stopPropagation();
      listEl.scrollTop += e.deltaY;
    };

    if (listEl) {
      listEl.addEventListener("wheel", handleWheel, { passive: false });
    }

    return () => {
      if (lenis) {
        lenis.start();
      }
      if (listEl) {
        listEl.removeEventListener("wheel", handleWheel);
      }
    };
  }, [isOpen]);

  // Viewport Boundary Guard: Ensures menu never overflows left or right of screen on PC/tablet
  useEffect(() => {
    if (!isOpen) return;

    const checkBounds = () => {
      if (typeof window === "undefined" || !menuRef.current) return;

      // On mobile (< 640px), the fixed inset-x-3 CSS handles perfect centering
      if (window.innerWidth < 640) {
        setMenuStyle({});
        return;
      }

      const rect = menuRef.current.getBoundingClientRect();
      const margin = 16;
      const vw = window.innerWidth;

      if (rect.right > vw - margin) {
        const overflow = rect.right - (vw - margin);
        setMenuStyle({ transform: `translateX(-${overflow}px)` });
      } else if (rect.left < margin) {
        const overflow = margin - rect.left;
        setMenuStyle({ transform: `translateX(${overflow}px)` });
      } else {
        setMenuStyle({});
      }
    };

    const timer = setTimeout(checkBounds, 20);
    window.addEventListener("resize", checkBounds);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("resize", checkBounds);
    };
  }, [isOpen, language]);

  const handleToggle = () => {
    setMenuStyle({});
    setIsOpen(!isOpen);
    if (!isOpen) {
      fetchNotifications();
    }
  };

  const handleNotificationClick = async (item: NotificationRecord) => {
    // Mark as read locally and remotely
    if (!item.isRead) {
      setNotifications((prev) =>
        prev.map((n) => (n.id === item.id ? { ...n, isRead: true } : n))
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
      markNotificationAsReadAction(item.id).catch(() => {});
    }
    setIsOpen(false);
    router.push(item.link);
  };

  const handleMarkAllRead = async () => {
    setLoading(true);
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    setUnreadCount(0);
    await markAllNotificationsAsReadAction();
    setLoading(false);
  };

  const handleDelete = async (e: React.MouseEvent, id: number) => {
    e.stopPropagation();
    const itemToDelete = notifications.find((n) => n.id === id);
    if (itemToDelete && !itemToDelete.isRead) {
      setUnreadCount((prev) => Math.max(0, prev - 1));
    }
    setNotifications((prev) => prev.filter((n) => n.id !== id));
    await deleteNotificationAction(id);
  };

  const handleDeleteAllRead = async () => {
    if (deletingRead) return;
    setDeletingRead(true);
    // Optimistically remove all read notifications from current list
    setNotifications((prev) => prev.filter((n) => !n.isRead));
    try {
      await deleteAllReadNotificationsAction();
    } catch (err) {
      console.error("[NotificationBell] Failed to delete all read:", err);
      // Re-fetch on error to ensure sync
      fetchNotifications();
    } finally {
      setDeletingRead(false);
    }
  };

  const readCount = notifications.filter((n) => n.isRead).length;

  const displayedNotifications =
    filter === "unread" ? notifications.filter((n) => !n.isRead) : notifications;

  const formatTimestamp = (date: Date | string) => {
    try {
      const d = new Date(date);
      return d.toLocaleTimeString(isArabic ? "ar-EG" : "en-US", {
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "Africa/Cairo",
      });
    } catch {
      return "";
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Bell Button */}
      <button
        type="button"
        onClick={handleToggle}
        aria-label={t.admin.notifications}
        title={t.admin.notifications}
        className={`relative w-9 h-9 rounded-xl border flex items-center justify-center transition-all duration-300 shadow-sm ${
          isOpen
            ? "bg-[#D4AF37] text-[#0B1428] border-[#D4AF37]"
            : "bg-[#16223D] hover:bg-[#22304F] border-[#D4AF37]/30 text-[#FCFBF7] hover:text-[#D4AF37]"
        }`}
      >
        <Bell size={17} className={unreadCount > 0 ? "animate-pulse" : ""} />

        {/* Counter Badge */}
        {unreadCount > 0 && (
          <span className="absolute -top-1.5 -right-1.5 min-w-[19px] h-[19px] px-1 bg-[#9A2F2F] text-[#FCFBF7] font-mono text-[10px] font-black rounded-full flex items-center justify-center shadow-sm border border-[#F0DCA0]/40 animate-in zoom-in-50 duration-200">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {/* Mobile Backdrop Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/25 backdrop-blur-[2px] z-40 sm:hidden animate-in fade-in-50 duration-200"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Dropdown Menu — Perfectly contained on Mobile (fixed inset-x-3) and PC (smart anchored) */}
      {isOpen && (
        <div
          ref={menuRef}
          style={menuStyle}
          dir={isArabic ? "rtl" : "ltr"}
          data-theme-isolated="auto"
          data-lenis-prevent="true"
          data-lenis-prevent-wheel="true"
          className={`fixed sm:absolute top-[68px] sm:top-full sm:mt-2 inset-x-3 sm:inset-x-auto sm:w-[380px] md:w-[400px] max-w-[calc(100vw-24px)] rounded-2xl bg-surface border border-line shadow-2xl z-50 overflow-hidden animate-in fade-in-50 zoom-in-95 duration-200 ${
            isArabic ? "sm:left-0 sm:right-auto" : "sm:right-0 sm:left-auto"
          }`}
        >
          {/* Header */}
          <div className="px-4 py-3 border-b border-line bg-page/70 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-2 h-2 rounded-full bg-[#2F6B3A] animate-ping shrink-0" />
              <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-ink truncate">
                {t.admin.notificationsTitle}
              </h3>
              {unreadCount > 0 && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#F0DCA0] text-[#0B1428] shrink-0">
                  {unreadCount} {t.admin.unreadOnly}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={handleMarkAllRead}
                  disabled={loading}
                  className="text-[11px] font-mono text-soft hover:text-[#A0801F] dark:hover:text-[#D4AF37] transition-colors flex items-center gap-1"
                >
                  <CheckCheck size={13} />
                  <span className="hidden xs:inline">{t.admin.markAllRead}</span>
                </button>
              )}
              {/* Mobile Close Button */}
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="sm:hidden p-1 rounded-lg text-soft hover:text-ink hover:bg-chip"
                aria-label="Close"
              >
                <X size={14} />
              </button>
            </div>
          </div>

          {/* Subheader Filters & Clear Read Button */}
          <div className="px-4 py-2 border-b border-line/60 bg-page/40 flex items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setFilter("all")}
                className={`px-2.5 py-1 rounded-lg text-[10px] sm:text-[11px] font-mono font-bold whitespace-nowrap transition-colors ${
                  filter === "all"
                    ? "bg-[#D4AF37] text-[#0B1428]"
                    : "text-muted hover:text-ink hover:bg-chip"
                }`}
              >
                {t.admin.allNotifications} ({notifications.length})
              </button>
              <button
                type="button"
                onClick={() => setFilter("unread")}
                className={`px-2.5 py-1 rounded-lg text-[10px] sm:text-[11px] font-mono font-bold whitespace-nowrap transition-colors ${
                  filter === "unread"
                    ? "bg-[#D4AF37] text-[#0B1428]"
                    : "text-muted hover:text-ink hover:bg-chip"
                }`}
              >
                {t.admin.unreadOnly} ({unreadCount})
              </button>

              {/* Clear All Read Notifications Button */}
              {readCount > 0 && (
                <button
                  type="button"
                  onClick={handleDeleteAllRead}
                  disabled={deletingRead}
                  title={t.admin.deleteReadNotifications}
                  className="px-2 py-1 rounded-lg text-[10px] sm:text-[11px] font-mono font-semibold text-rose-500 hover:text-white hover:bg-rose-500/90 bg-rose-500/10 transition-colors flex items-center gap-1 disabled:opacity-50"
                >
                  <Trash2 size={11} />
                  <span>{t.admin.deleteReadNotifications}</span>
                  <span className="opacity-75">({readCount})</span>
                </button>
              )}
            </div>

            {/* Live Indicator */}
            <div className="flex items-center gap-1.5 text-[10px] font-mono text-emerald-500 font-medium shrink-0">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              <span>{t.admin.liveSync}</span>
            </div>
          </div>

          {/* Notification List with Lenis bypass & mouse wheel support */}
          <div
            ref={listRef}
            data-lenis-prevent="true"
            data-lenis-prevent-wheel="true"
            className="max-h-[360px] sm:max-h-[380px] overflow-y-auto overscroll-contain divide-y divide-line/40"
          >
            {displayedNotifications.length === 0 ? (
              <div className="py-12 px-6 flex flex-col items-center justify-center text-center">
                <div className="w-12 h-12 rounded-2xl bg-chip flex items-center justify-center text-muted mb-3">
                  <Inbox size={22} />
                </div>
                <p className="text-xs font-mono text-soft">{t.admin.noNotifications}</p>
              </div>
            ) : (
              displayedNotifications.map((n) => {
                const rawTitle = isArabic ? n.titleAr : n.titleEn;
                const rawMessage = isArabic ? n.messageAr : n.messageEn;
                const title = translateNotificationMessage(rawTitle, isArabic);
                const message = translateNotificationMessage(rawMessage, isArabic);
                const isUnread = !n.isRead;

                return (
                  <div
                    key={n.id}
                    onClick={() => handleNotificationClick(n)}
                    className={`group px-4 py-3 cursor-pointer transition-all duration-150 flex items-start gap-3 relative ${
                      isUnread
                        ? "bg-[#F0DCA0]/25 dark:bg-[#22304F]/60 hover:bg-[#F0DCA0]/40 dark:hover:bg-[#22304F]"
                        : "hover:bg-chip/50 opacity-85 hover:opacity-100"
                    }`}
                  >
                    {/* Unread dot / Icon */}
                    <div className="pt-0.5 shrink-0">
                      {isUnread ? (
                        <div className="w-2.5 h-2.5 rounded-full bg-[#D4AF37]" />
                      ) : (
                        <div className="w-2.5 h-2.5 rounded-full bg-line" />
                      )}
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0 pr-6 rtl:pr-0 rtl:pl-6">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`text-xs tracking-tight line-clamp-1 ${
                            isUnread ? "font-bold text-ink" : "font-medium text-muted"
                          }`}
                        >
                          {title}
                        </span>
                        <span className="text-[10px] font-mono text-soft shrink-0 flex items-center gap-1">
                          <Clock size={10} />
                          {formatTimestamp(n.createdAt)}
                        </span>
                      </div>
                      <p className="text-xs text-muted line-clamp-2 mt-0.5 leading-relaxed font-sans">
                        {message}
                      </p>
                    </div>

                    {/* Delete action button */}
                    <button
                      type="button"
                      onClick={(e) => handleDelete(e, n.id)}
                      aria-label={t.admin.deleteNotification}
                      title={t.admin.deleteNotification}
                      className="absolute top-3 right-3 rtl:right-auto rtl:left-3 opacity-0 group-hover:opacity-100 p-1 rounded-lg text-soft hover:text-rose-500 hover:bg-rose-500/10 transition-all duration-200"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                );
              })
            )}
          </div>

          {/* Footer: Super Admin Audit Link */}
          {isSuperAdmin && (
            <div className="p-2.5 border-t border-line bg-page/50 flex items-center justify-between text-xs">
              <span className="text-[10px] font-mono text-soft flex items-center gap-1">
                <Shield size={12} className="text-[#D4AF37]" />
                {isArabic ? "مدير المبيعات" : "Sales Manager"}
              </span>
              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  router.push("/admin/notification-audit");
                }}
                className="text-[11px] font-mono font-bold text-[#A0801F] dark:text-[#D4AF37] hover:underline flex items-center gap-1"
              >
                <span>{t.admin.notificationAudit}</span>
                <ExternalLink size={11} className="rtl:rotate-180" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
