import { headers } from "next/headers";

/**
 * Intelligently resolves the public base URL of the application.
 * Priority order:
 * 1. Explicitly provided URL (e.g. from window.location.origin in client UI)
 * 2. Next.js incoming request headers (x-forwarded-host / host & x-forwarded-proto)
 * 3. NEXT_PUBLIC_APP_URL environment variable (if not localhost)
 * 4. Vercel deployment URLs (VERCEL_PROJECT_PRODUCTION_URL, VERCEL_URL)
 * 5. BETTER_AUTH_URL environment variable (if not localhost)
 * 6. Fallback to NEXT_PUBLIC_APP_URL or "http://localhost:3000"
 */
export async function getAppBaseUrl(explicitUrl?: string): Promise<string> {
  // If explicitly passed and not localhost, use it immediately
  if (explicitUrl && !explicitUrl.includes("localhost")) {
    return explicitUrl.replace(/\/$/, "");
  }

  // Check request headers (works dynamically in server actions and route handlers)
  try {
    const headersList = await headers();
    const host = headersList.get("x-forwarded-host") || headersList.get("host");
    const proto = headersList.get("x-forwarded-proto") || "https";
    if (host && !host.includes("localhost")) {
      return `${proto}://${host}`.replace(/\/$/, "");
    }
  } catch {
    // headers() might throw outside a request context
  }

  // Check NEXT_PUBLIC_APP_URL if defined and not localhost
  const envAppUrl = process.env.NEXT_PUBLIC_APP_URL;
  if (envAppUrl && !envAppUrl.includes("localhost")) {
    return envAppUrl.replace(/\/$/, "");
  }

  // Check Vercel production system variables
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`.replace(/\/$/, "");
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`.replace(/\/$/, "");
  }

  // Check BETTER_AUTH_URL if defined and not localhost
  const betterAuthUrl = process.env.BETTER_AUTH_URL;
  if (betterAuthUrl && !betterAuthUrl.includes("localhost")) {
    return betterAuthUrl.replace(/\/$/, "");
  }

  // If explicitUrl was given (even localhost in local development), use it
  if (explicitUrl) {
    return explicitUrl.replace(/\/$/, "");
  }

  // Final fallback
  return (envAppUrl || "http://localhost:3000").replace(/\/$/, "");
}

/**
 * Synchronous URL resolver for utility functions or email templates where async headers aren't available.
 */
export function getAppBaseUrlSync(explicitUrl?: string): string {
  if (explicitUrl && !explicitUrl.includes("localhost")) {
    return explicitUrl.replace(/\/$/, "");
  }

  const envAppUrl = process.env.NEXT_PUBLIC_APP_URL;
  if (envAppUrl && !envAppUrl.includes("localhost")) {
    return envAppUrl.replace(/\/$/, "");
  }

  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`.replace(/\/$/, "");
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`.replace(/\/$/, "");
  }

  const betterAuthUrl = process.env.BETTER_AUTH_URL;
  if (betterAuthUrl && !betterAuthUrl.includes("localhost")) {
    return betterAuthUrl.replace(/\/$/, "");
  }

  if (explicitUrl) {
    return explicitUrl.replace(/\/$/, "");
  }

  return (envAppUrl || "http://localhost:3000").replace(/\/$/, "");
}
