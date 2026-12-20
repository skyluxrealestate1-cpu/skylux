"use client";

import React, { useState } from "react";
import { SiteSettingsData } from "@/types/settings";
import { updateSiteSettingsAction } from "@/app/admin-actions";
import {
  Phone,
  Mail,
  MapPin,
  Save,
  CheckCircle2,
  AlertTriangle,
  ExternalLink,
  Globe,
  Share2,
  Sparkles,
  Map
} from "lucide-react";

interface SiteSettingsFormProps {
  initialSettings: SiteSettingsData;
  isSuperAdmin: boolean;
}

export default function SiteSettingsForm({
  initialSettings,
  isSuperAdmin
}: SiteSettingsFormProps) {
  const [formData, setFormData] = useState<SiteSettingsData>(initialSettings);
  const [isSaving, setIsSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSuperAdmin) {
      setStatusMsg({ type: "error", text: "Only Super Admins can update public site settings." });
      return;
    }

    setIsSaving(true);
    setStatusMsg(null);

    try {
      const res = await updateSiteSettingsAction(formData);
      if (res.success) {
        setStatusMsg({ type: "success", text: "Site settings & map embed updated successfully! Live website reflects changes immediately." });
      } else {
        setStatusMsg({ type: "error", text: res.error || "Failed to update settings" });
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Unexpected error";
      setStatusMsg({ type: "error", text: msg });
    } finally {
      setIsSaving(false);
    }
  };

  const getCleanEmbedSrc = () => {
    const raw = formData.mapEmbedUrl?.trim() || "";
    if (raw.includes("<iframe") && raw.includes("src=")) {
      const match = raw.match(/src=["']([^"']+)["']/);
      if (match && match[1]) return match[1];
    }
    if (raw.startsWith("http")) return raw;
    return "https://maps.google.com/maps?q=22+El-Tayaran+St,+Nasr+City,+Cairo&t=&z=16&ie=UTF8&iwloc=&output=embed";
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-8">
      {/* Notice Banner */}
      <div className="p-4 rounded-xl bg-[#0021FF]/5 border border-[#0021FF]/20 flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <Sparkles size={18} className="text-[#0021FF] shrink-0 mt-0.5" />
          <div className="flex flex-col gap-0.5">
            <span className="text-xs font-mono font-bold uppercase text-ink">
              Dynamic Contact, Location Map & Social Controls
            </span>
            <p className="text-xs text-muted">
              Customize live phone numbers, addresses, Google Maps 3D embed, and social profiles. Blank social channels will stay hidden from public pages.
            </p>
          </div>
        </div>
        {!isSuperAdmin && (
          <span className="px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-500 border border-amber-500/20 text-[10px] font-mono font-bold shrink-0">
            READ ONLY
          </span>
        )}
      </div>

      {statusMsg && (
        <div
          className={`p-4 rounded-xl border flex items-center gap-3 text-xs font-medium ${
            statusMsg.type === "success"
              ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-500"
              : "bg-rose-500/10 border-rose-500/30 text-rose-500"
          }`}
        >
          {statusMsg.type === "success" ? <CheckCircle2 size={16} /> : <AlertTriangle size={16} />}
          <span>{statusMsg.text}</span>
        </div>
      )}

      {/* SECTION 1: DIRECT PHONE & WHATSAPP */}
      <div className="p-6 rounded-2xl bg-surface border border-line flex flex-col gap-6 shadow-sm">
        <div className="flex items-center gap-2 border-b border-line pb-3">
          <Phone size={16} className="text-[#0021FF]" />
          <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-ink">
            Phone & WhatsApp Lines
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {/* Primary Website WhatsApp Icon (Floating & Direct CTA) */}
          <div className="sm:col-span-2 flex flex-col gap-2 p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/20">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-mono font-bold uppercase text-ink flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                <span>Primary Website WhatsApp Icon (Floating Button & Direct Contact)</span>
              </label>
              <span className="text-[10px] font-mono text-emerald-500 font-bold bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded">
                PUBLIC FLOATING BUTTON TARGET
              </span>
            </div>
            <p className="text-[11px] text-muted font-sans">
              The phone number connected to the floating WhatsApp icon on all public website pages. When visitors click the icon, this WhatsApp chat opens instantly.
            </p>
            <div className="flex items-center gap-2 mt-1">
              <div className="relative flex-1">
                <input
                  type="text"
                  value={formData.floatingWhatsapp || ""}
                  disabled={!isSuperAdmin}
                  onChange={(e) => setFormData({ ...formData, floatingWhatsapp: e.target.value })}
                  placeholder="+201000002026"
                  className="w-full bg-surface border border-emerald-500/30 rounded-xl px-4 py-3 text-sm text-ink font-mono focus:outline-none focus:border-emerald-500 disabled:opacity-50 transition-colors"
                />
              </div>
              {formData.floatingWhatsapp && (
                <a
                  href={`https://wa.me/${formData.floatingWhatsapp.replace(/[^0-9]/g, "")}?text=${encodeURIComponent("Hello, I would like to inquire about your business services.")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3.5 py-3 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-500 font-mono text-xs font-bold flex items-center gap-1.5 transition-colors shrink-0"
                  title="Test WhatsApp Chat"
                >
                  <ExternalLink size={14} />
                  <span>Test Link</span>
                </a>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-xs font-mono font-bold uppercase text-ink">
              Primary Direct Phone
            </label>
            <input
              type="text"
              value={formData.phone1}
              disabled={!isSuperAdmin}
              onChange={(e) => setFormData({ ...formData, phone1: e.target.value })}
              placeholder="+201000002026"
              className="w-full bg-chip/40 border border-line rounded-xl px-4 py-3 text-sm text-ink font-mono focus:outline-none focus:border-[#0021FF] disabled:opacity-50 transition-colors"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-xs font-mono font-bold uppercase text-ink">
              Secondary Direct Phone
            </label>
            <input
              type="text"
              value={formData.phone2}
              disabled={!isSuperAdmin}
              onChange={(e) => setFormData({ ...formData, phone2: e.target.value })}
              placeholder="+201100002026"
              className="w-full bg-chip/40 border border-line rounded-xl px-4 py-3 text-sm text-ink font-mono focus:outline-none focus:border-[#0021FF] disabled:opacity-50 transition-colors"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-xs font-mono font-bold uppercase text-ink">
              Primary WhatsApp Number
            </label>
            <input
              type="text"
              value={formData.whatsapp1}
              disabled={!isSuperAdmin}
              onChange={(e) => setFormData({ ...formData, whatsapp1: e.target.value })}
              placeholder="+201000002026"
              className="w-full bg-chip/40 border border-line rounded-xl px-4 py-3 text-sm text-ink font-mono focus:outline-none focus:border-[#0021FF] disabled:opacity-50 transition-colors"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-xs font-mono font-bold uppercase text-ink">
              Secondary WhatsApp Number
            </label>
            <input
              type="text"
              value={formData.whatsapp2}
              disabled={!isSuperAdmin}
              onChange={(e) => setFormData({ ...formData, whatsapp2: e.target.value })}
              placeholder="+201100002026"
              className="w-full bg-chip/40 border border-line rounded-xl px-4 py-3 text-sm text-ink font-mono focus:outline-none focus:border-[#0021FF] disabled:opacity-50 transition-colors"
            />
          </div>
        </div>
      </div>

      {/* SECTION 2: EMAIL & ADDRESS */}
      <div className="p-6 rounded-2xl bg-surface border border-line flex flex-col gap-6 shadow-sm">
        <div className="flex items-center gap-2 border-b border-line pb-3">
          <Mail size={16} className="text-[#0021FF]" />
          <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-ink">
            Official Email & Headquarter Address
          </h2>
        </div>

        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <label className="text-xs font-mono font-bold uppercase text-ink">
              Public Contact Email
            </label>
            <input
              type="email"
              value={formData.email}
              disabled={!isSuperAdmin}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="contact@enterprise-crm.com"
              className="w-full bg-chip/40 border border-line rounded-xl px-4 py-3 text-sm text-ink font-mono focus:outline-none focus:border-[#0021FF] disabled:opacity-50 transition-colors"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="flex flex-col gap-2">
              <label className="text-xs font-mono font-bold uppercase text-ink">
                HQ Address (English)
              </label>
              <input
                type="text"
                value={formData.addressEn}
                disabled={!isSuperAdmin}
                onChange={(e) => setFormData({ ...formData, addressEn: e.target.value })}
                placeholder="Financial & Business District, Cairo, Egypt"
                className="w-full bg-chip/40 border border-line rounded-xl px-4 py-3 text-sm text-ink focus:outline-none focus:border-[#0021FF] disabled:opacity-50 transition-colors"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-xs font-mono font-bold uppercase text-ink">
                HQ Address (Arabic)
              </label>
              <input
                type="text"
                value={formData.addressAr}
                disabled={!isSuperAdmin}
                onChange={(e) => setFormData({ ...formData, addressAr: e.target.value })}
                placeholder="حي المال والأعمال، القاهرة، مصر"
                dir="rtl"
                className="w-full bg-chip/40 border border-line rounded-xl px-4 py-3 text-sm text-ink focus:outline-none focus:border-[#0021FF] disabled:opacity-50 font-arabic transition-colors"
              />
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 3: GOOGLE MAPS LOCATION & EMBED */}
      <div className="p-6 rounded-2xl bg-surface border border-[#0021FF]/20 bg-[#0021FF]/5 flex flex-col gap-6 shadow-sm">
        <div className="flex items-center justify-between border-b border-line pb-3">
          <div className="flex items-center gap-2">
            <Map size={16} className="text-[#0021FF]" />
            <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-ink">
              Google Maps Location & 3D Iframe Embed
            </h2>
          </div>
          <span className="text-[10px] font-mono text-[#0021FF] bg-[#0021FF]/10 border border-[#0021FF]/30 px-2 py-0.5 rounded uppercase">
            Interactive Map Engine
          </span>
        </div>

        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-mono font-bold uppercase text-ink">
                Google Maps Embed URL or Iframe HTML
              </label>
              <span className="text-[10px] font-mono text-muted">
                Accepts embed URL or standard &lt;iframe&gt; code
              </span>
            </div>
            <textarea
              value={formData.mapEmbedUrl || ""}
              disabled={!isSuperAdmin}
              onChange={(e) => setFormData({ ...formData, mapEmbedUrl: e.target.value })}
              placeholder="https://maps.google.com/maps?q=Financial+District,+Cairo&output=embed"
              rows={3}
              className="w-full bg-chip/40 border border-line rounded-xl px-4 py-3 text-xs text-ink font-mono focus:outline-none focus:border-[#0021FF] disabled:opacity-50 resize-none transition-colors"
            />
            <p className="text-[11px] text-muted">
              Paste standard Google Maps embed URL (iframe src). Leave blank to disable on public portal.
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-xs font-mono font-bold uppercase text-ink">
              Google Maps Direct Share / Navigation Link
            </label>
            <div className="flex items-center gap-2">
              <input
                type="url"
                value={formData.mapDirectUrl || ""}
                disabled={!isSuperAdmin}
                onChange={(e) => setFormData({ ...formData, mapDirectUrl: e.target.value })}
                placeholder="https://maps.app.goo.gl/..."
                className="w-full bg-chip/40 border border-line rounded-xl px-4 py-3 text-xs text-ink font-mono focus:outline-none focus:border-[#0021FF] disabled:opacity-50 transition-colors"
              />
              {formData.mapDirectUrl && (
                <a
                  href={formData.mapDirectUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-3 rounded-xl bg-chip hover:bg-chip-hover border border-line text-ink flex items-center justify-center shrink-0"
                  title="Open Link"
                >
                  <ExternalLink size={14} className="text-[#0021FF]" />
                </a>
              )}
            </div>
          </div>

          {/* Live Admin Preview */}
          <div className="flex flex-col gap-2 pt-2 border-t border-line">
            <span className="text-[11px] font-mono font-bold uppercase text-muted">
              Live Map Embed Preview:
            </span>
            <div className="w-full h-56 rounded-xl overflow-hidden border border-line bg-surface">
              <iframe
                src={getCleanEmbedSrc()}
                width="100%"
                height="100%"
                style={{ border: 0 }}
                loading="lazy"
                title="Admin Map Preview"
              />
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 4: SOCIAL MEDIA CHANNELS */}
      <div className="p-6 rounded-2xl bg-surface border border-line flex flex-col gap-6 shadow-sm">
        <div className="flex items-center justify-between border-b border-line pb-3">
          <div className="flex items-center gap-2">
            <Share2 size={16} className="text-[#0021FF]" />
            <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-ink">
              Social Media Links & Profiles
            </h2>
          </div>
          <span className="text-[10px] font-mono text-muted uppercase">
            Shown only when URL is provided
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {/* Instagram */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-mono font-bold uppercase text-ink flex items-center gap-1.5">
                <span>Instagram Profile</span>
              </label>
              {formData.instagramUrl?.trim() ? (
                <span className="text-[9px] font-mono text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                  LIVE ON SITE
                </span>
              ) : (
                <span className="text-[9px] font-mono text-muted bg-chip px-2 py-0.5 rounded">
                  HIDDEN
                </span>
              )}
            </div>
            <input
              type="url"
              value={formData.instagramUrl || ""}
              disabled={!isSuperAdmin}
              onChange={(e) => setFormData({ ...formData, instagramUrl: e.target.value })}
              placeholder="https://www.instagram.com/enterprise.crm"
              className="w-full bg-chip/40 border border-line rounded-xl px-4 py-3 text-xs text-ink font-mono focus:outline-none focus:border-[#0021FF] disabled:opacity-50 transition-colors"
            />
          </div>

          {/* TikTok */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-mono font-bold uppercase text-ink flex items-center gap-1.5">
                <span>TikTok Profile</span>
              </label>
              {formData.tiktokUrl?.trim() ? (
                <span className="text-[9px] font-mono text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                  LIVE ON SITE
                </span>
              ) : (
                <span className="text-[9px] font-mono text-muted bg-chip px-2 py-0.5 rounded">
                  HIDDEN
                </span>
              )}
            </div>
            <input
              type="url"
              value={formData.tiktokUrl || ""}
              disabled={!isSuperAdmin}
              onChange={(e) => setFormData({ ...formData, tiktokUrl: e.target.value })}
              placeholder="https://www.tiktok.com/@enterprise.crm"
              className="w-full bg-chip/40 border border-line rounded-xl px-4 py-3 text-xs text-ink font-mono focus:outline-none focus:border-[#0021FF] disabled:opacity-50 transition-colors"
            />
          </div>

          {/* Facebook */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-mono font-bold uppercase text-ink flex items-center gap-1.5">
                <span>Facebook Page</span>
              </label>
              {formData.facebookUrl?.trim() ? (
                <span className="text-[9px] font-mono text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                  LIVE ON SITE
                </span>
              ) : (
                <span className="text-[9px] font-mono text-muted bg-chip px-2 py-0.5 rounded">
                  HIDDEN
                </span>
              )}
            </div>
            <input
              type="url"
              value={formData.facebookUrl || ""}
              disabled={!isSuperAdmin}
              onChange={(e) => setFormData({ ...formData, facebookUrl: e.target.value })}
              placeholder="https://facebook.com/enterprise.crm"
              className="w-full bg-chip/40 border border-line rounded-xl px-4 py-3 text-xs text-ink font-mono focus:outline-none focus:border-[#0021FF] disabled:opacity-50 transition-colors"
            />
          </div>

          {/* Twitter / X */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-mono font-bold uppercase text-ink flex items-center gap-1.5">
                <span>Twitter / X Profile</span>
              </label>
              {formData.twitterUrl?.trim() ? (
                <span className="text-[9px] font-mono text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                  LIVE ON SITE
                </span>
              ) : (
                <span className="text-[9px] font-mono text-muted bg-chip px-2 py-0.5 rounded">
                  HIDDEN
                </span>
              )}
            </div>
            <input
              type="url"
              value={formData.twitterUrl || ""}
              disabled={!isSuperAdmin}
              onChange={(e) => setFormData({ ...formData, twitterUrl: e.target.value })}
              placeholder="https://x.com/enterprise_crm"
              className="w-full bg-chip/40 border border-line rounded-xl px-4 py-3 text-xs text-ink font-mono focus:outline-none focus:border-[#0021FF] disabled:opacity-50 transition-colors"
            />
          </div>

          {/* LinkedIn */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-mono font-bold uppercase text-ink flex items-center gap-1.5">
                <span>LinkedIn Company Page</span>
              </label>
              {formData.linkedinUrl?.trim() ? (
                <span className="text-[9px] font-mono text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                  LIVE ON SITE
                </span>
              ) : (
                <span className="text-[9px] font-mono text-muted bg-chip px-2 py-0.5 rounded">
                  HIDDEN
                </span>
              )}
            </div>
            <input
              type="url"
              value={formData.linkedinUrl || ""}
              disabled={!isSuperAdmin}
              onChange={(e) => setFormData({ ...formData, linkedinUrl: e.target.value })}
              placeholder="https://linkedin.com/company/enterprise-crm"
              className="w-full bg-chip/40 border border-line rounded-xl px-4 py-3 text-xs text-ink font-mono focus:outline-none focus:border-[#0021FF] disabled:opacity-50 transition-colors"
            />
          </div>

          {/* YouTube */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-mono font-bold uppercase text-ink flex items-center gap-1.5">
                <span>YouTube Channel</span>
              </label>
              {formData.youtubeUrl?.trim() ? (
                <span className="text-[9px] font-mono text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                  LIVE ON SITE
                </span>
              ) : (
                <span className="text-[9px] font-mono text-muted bg-chip px-2 py-0.5 rounded">
                  HIDDEN
                </span>
              )}
            </div>
            <input
              type="url"
              value={formData.youtubeUrl || ""}
              disabled={!isSuperAdmin}
              onChange={(e) => setFormData({ ...formData, youtubeUrl: e.target.value })}
              placeholder="https://youtube.com/@enterprise_crm"
              className="w-full bg-chip/40 border border-line rounded-xl px-4 py-3 text-xs text-ink font-mono focus:outline-none focus:border-[#0021FF] disabled:opacity-50 transition-colors"
            />
          </div>
        </div>
      </div>

      {/* Submit CTA */}
      {isSuperAdmin && (
        <div className="flex items-center justify-end">
          <button
            type="submit"
            disabled={isSaving}
            className="inline-flex items-center gap-2 bg-[#0021FF] hover:bg-[#0021FF]/80 text-white font-mono font-bold text-xs uppercase tracking-wider px-8 py-3.5 rounded-xl shadow-[0_0_20px_rgba(0,33,255,0.4)] disabled:opacity-50 transition-all"
          >
            <Save size={14} />
            <span>{isSaving ? "Saving Settings..." : "Save Site Settings"}</span>
          </button>
        </div>
      )}
    </form>
  );
}
