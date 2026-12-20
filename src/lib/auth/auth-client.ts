// ============================================================
// Better Auth — Client
// ============================================================
import { createAuthClient } from "better-auth/react";

function getAuthClientBaseURL(): string {
  if (typeof window !== "undefined" && window.location.origin) {
    return window.location.origin;
  }
  return (
    process.env.NEXT_PUBLIC_APP_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000")
  );
}

export const authClient = createAuthClient({
  baseURL: getAuthClientBaseURL(),
});
