import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase";
import { db } from "@/db";
import { user } from "@/db/schema";
import { sql, eq } from "drizzle-orm";
import { ALL_PERMISSIONS } from "@/types";
import type { EmailOtpType } from "@supabase/supabase-js";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const token_hash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const next = searchParams.get("next") || "/admin/dashboard";

  const supabase = await createServerSupabaseClient();
  let authUser = null;

  // 1. Handle PKCE / OAuth code exchange
  if (code) {
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error && data?.user) {
      authUser = data.user;
    }
  } 
  // 2. Handle Supabase Invite / Email verification / Recovery token_hash
  else if (token_hash && type) {
    const { data, error } = await supabase.auth.verifyOtp({
      type,
      token_hash,
    });
    if (!error && data?.user) {
      authUser = data.user;
    }
  }

  if (authUser?.email) {
    const userEmail = authUser.email.toLowerCase().trim();

    // Look up user in database (case-insensitive)
    const [dbUser] = await db
      .select()
      .from(user)
      .where(sql`lower(${user.email}) = ${userEmail}`)
      .limit(1);

    if (!dbUser) {
      // Check if this is the initial Super Admin
      const initialEmail = (
        process.env.INITIAL_ADMIN_EMAIL || "admin@startup-egypt.com"
      )
        .toLowerCase()
        .trim();

      if (userEmail === initialEmail) {
        await db
          .insert(user)
          .values({
            id: authUser.id,
            name: authUser.user_metadata?.name || authUser.user_metadata?.full_name || "Super Admin",
            email: userEmail,
            role: "SUPER_ADMIN",
            permissions: [...ALL_PERMISSIONS],
            emailVerified: true,
            isActive: true,
          })
          .onConflictDoUpdate({
            target: user.email,
            set: {
              role: "SUPER_ADMIN",
              emailVerified: true,
              isActive: true,
              updatedAt: new Date(),
            },
          });

        return NextResponse.redirect(`${origin}${next}`);
      }

      // Unknown / unauthorized account
      await supabase.auth.signOut();
      return NextResponse.redirect(`${origin}/admin/login?error=unauthorized`);
    }

    // Check if user is active
    if (!dbUser.isActive) {
      await supabase.auth.signOut();
      return NextResponse.redirect(`${origin}/admin/login?error=deactivated`);
    }

    // Mark as verified in both Database and Supabase Auth
    try {
      await db
        .update(user)
        .set({ emailVerified: true, updatedAt: new Date() })
        .where(eq(user.id, dbUser.id));

      await supabaseAdmin.auth.admin.updateUserById(authUser.id, {
        email_confirm: true,
      });
    } catch (e) {
      console.warn("[Auth Callback] Verification flag update note:", e);
    }

    // Valid active staff member!
    return NextResponse.redirect(`${origin}${next}`);
  }

  // Error during authentication or token verification
  return NextResponse.redirect(`${origin}/admin/login?error=auth_failed`);
}

