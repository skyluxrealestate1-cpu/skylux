"use client";

import React, { useState } from "react";
import { authClient } from "@/lib/auth/auth-client";
import { ShieldAlert, LogOut, ArrowRight } from "lucide-react";
import { useRouter } from "next/navigation";

export default function DeactivatedScreen({ email }: { email?: string }) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSignOut = async () => {
    setLoading(true);
    try {
      const { createBrowserSupabaseClient } = await import("@/lib/supabase/client");
      const supabase = createBrowserSupabaseClient();
      await supabase.auth.signOut();
    } catch {}
    try {
      await authClient.signOut();
    } catch {}
    router.push("/admin/login");
    router.refresh();
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-6 bg-page text-ink tech-grid relative transition-colors">
      <div className="max-w-md w-full bg-surface border border-rose-500/20 rounded-2xl p-8 shadow-2xl relative z-10 flex flex-col items-center text-center gap-6">
        <div className="w-14 h-14 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-500 dark:text-rose-400 shadow-[0_0_20px_rgba(244,63,94,0.3)]">
          <ShieldAlert size={28} />
        </div>

        <div className="flex flex-col gap-2">
          <h1 className="text-lg font-mono font-bold text-ink uppercase tracking-wider">
            Account Access Suspended
          </h1>
          <p className="text-xs text-muted leading-relaxed">
            Your administrator account {email ? `(${email})` : ""} has been marked as <span className="text-rose-500 dark:text-rose-400 font-bold">DISABLED</span> by a Super Admin.
          </p>
        </div>

        <button
          onClick={handleSignOut}
          disabled={loading}
          className="w-full inline-flex items-center justify-center gap-2 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs tracking-wider py-3.5 rounded-xl uppercase transition-all shadow-[0_0_20px_rgba(244,63,94,0.4)] font-mono disabled:opacity-50 cursor-pointer"
        >
          <LogOut size={14} />
          <span>{loading ? "Signing Out..." : "Sign Out & Switch Account"}</span>
        </button>

        <div className="text-[10px] font-mono text-muted/60 pt-2 border-t border-line w-full">
          Contact your organization Super Admin to reactivate access.
        </div>
      </div>
    </div>
  );
}
