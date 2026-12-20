import React from "react";
import { listContactMessages } from "@/db/queries/contacts";
import { Users, Phone, Mail, ExternalLink, Clock } from "lucide-react";
import Link from "next/link";

import { getAdminSession } from "@/lib/auth/permissions";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

interface ContactsPageProps {
  searchParams: Promise<{ page?: string }>;
}

export default async function AdminContactsPage({ searchParams }: ContactsPageProps) {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  if (session.user.role !== "SUPER_ADMIN" && session.user.role !== "DEV_ADMIN") {
    return (
      <div className="p-16 text-center text-xs text-rose-400 font-sans">
        Access Denied: Only Super Administrators can view raw contact messages. Assigned leads can be accessed from the Leads menu.
      </div>
    );
  }
  const params = await searchParams;
  const page = parseInt(params.page || "1", 10);
  const result = await listContactMessages(page, 15);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-serif-lux text-3xl sm:text-4xl font-bold text-ink">
          Buyer Inquiries ({result.total})
        </h1>
        <p className="text-xs text-muted font-sans mt-1">
          Messages received through the public website contact form
        </p>
      </div>

      <div className="rounded-2xl border border-line bg-surface overflow-hidden shadow-xl">
        {result.data.length === 0 ? (
          <div className="p-16 text-center text-xs text-faint">
            No contact messages received yet.
          </div>
        ) : (
          <div className="divide-y divide-line">
            {result.data.map((msg) => (
              <div
                key={msg.id}
                className="p-6 hover:bg-elevated transition-colors flex flex-col md:flex-row md:items-start justify-between gap-6 text-xs"
              >
                <div className="flex flex-col gap-3 flex-1 min-w-0">
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-ink text-sm">
                      {msg.name}
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-chip text-[10px] font-sans text-soft uppercase">
                      Lang: {msg.language?.toUpperCase() || "EN"}
                    </span>
                  </div>

                  <p className="text-muted-strong leading-relaxed whitespace-pre-wrap bg-elevated p-4 rounded-xl border border-line font-sans">
                    {msg.message}
                  </p>

                  <div className="flex flex-wrap items-center gap-4 text-soft text-[11px] font-sans">
                    <span className="flex items-center gap-1.5" dir="ltr">
                      <Phone size={12} className="text-[var(--crm-accent)]" />
                      <a href={`tel:${msg.phone}`} className="hover:text-ink hover:underline">
                        {msg.phone}
                      </a>
                    </span>
                    {msg.secondaryPhone && (
                      <span className="flex items-center gap-1.5" dir="ltr" title="Secondary Phone">
                        <Phone size={12} className="text-emerald-500" />
                        <a href={`tel:${msg.secondaryPhone}`} className="hover:text-ink hover:underline">
                          {msg.secondaryPhone}
                        </a>
                      </span>
                    )}
                    {msg.email && (
                      <span className="flex items-center gap-1.5">
                        <Mail size={12} className="text-[var(--crm-accent)]" />
                        {msg.email}
                      </span>
                    )}
                    <span className="flex items-center gap-1 text-faint">
                      <Clock size={10} />
                      {new Date(msg.createdAt).toLocaleString("en-US", {
                        timeZone: "Africa/Cairo",
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <a
                    href={`https://wa.me/${msg.phone.replace(/[^0-9]/g, "")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-500 border border-emerald-500/30 text-[11px] font-bold px-3 py-2 rounded-lg font-sans transition-colors"
                  >
                    <span>WhatsApp</span>
                    <ExternalLink size={10} />
                  </a>
                  <a
                    href={`tel:${msg.phone}`}
                    className="inline-flex items-center gap-1 bg-chip hover:bg-chip-hover text-ink border border-line text-[11px] font-bold px-3 py-2 rounded-lg font-sans transition-colors"
                  >
                    <Phone size={12} className="text-[var(--crm-accent)]" />
                    <span>Call</span>
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
