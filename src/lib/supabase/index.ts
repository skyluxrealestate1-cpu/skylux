import { createClient } from "@supabase/supabase-js";

const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL ||
  "https://pphtvmxhllbkwimbqswc.supabase.co";
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseServiceKey) {
  console.warn("⚠️ SUPABASE_SERVICE_ROLE_KEY is missing from environment variables");
}

// Server-side admin client with service role key for storage and auth management
export const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey || "", {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  },
});

export const OFFICE_BUCKET_NAME = "office-images";

export { createBrowserSupabaseClient } from "./client";
export { createServerSupabaseClient } from "./server";
