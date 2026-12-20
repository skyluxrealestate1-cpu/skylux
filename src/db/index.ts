import path from "path";
import { config } from "dotenv";

// Strictly resolve .env.local from the crm-demo root directory
const crmDemoEnvPath = path.resolve(process.cwd(), ".env.local");
config({ path: crmDemoEnvPath });
config();
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

const rawDatabaseUrl =
  process.env.DATABASE_URL ||
  "postgresql://postgres:postgres@localhost:5432/postgres";

if (!process.env.DATABASE_URL) {
  console.warn(
    "⚠️ Warning: DATABASE_URL is not defined in environment variables.\n" +
    "Provide your dedicated demo Supabase or PostgreSQL connection string in Vercel or .env.local"
  );
}

// Strip sslmode from the connection string so pg doesn't override rejectUnauthorized: false
let sanitizedDatabaseUrl = rawDatabaseUrl;
try {
  const parsedUrl = new URL(rawDatabaseUrl);
  if (parsedUrl.searchParams.has("sslmode")) {
    parsedUrl.searchParams.delete("sslmode");
    sanitizedDatabaseUrl = parsedUrl.toString();
  }
} catch {
  // If parsing fails, use raw string
  sanitizedDatabaseUrl = rawDatabaseUrl.replace(/[?&]sslmode=[^&]+/g, "");
}

// Automatic IPv4 pooler fallback for local environments without IPv6 routing
if (sanitizedDatabaseUrl.includes("db.pphtvmxhllbkwimbqswc.supabase.co")) {
  sanitizedDatabaseUrl = sanitizedDatabaseUrl
    .replace("db.pphtvmxhllbkwimbqswc.supabase.co:5432", "aws-0-eu-west-1.pooler.supabase.com:5432")
    .replace("db.pphtvmxhllbkwimbqswc.supabase.co", "aws-0-eu-west-1.pooler.supabase.com")
    .replace("://postgres:", "://postgres.pphtvmxhllbkwimbqswc:");
} else if (sanitizedDatabaseUrl.includes("db.elqjkavewzvwwdijnjpv.supabase.co")) {
  sanitizedDatabaseUrl = sanitizedDatabaseUrl
    .replace("db.elqjkavewzvwwdijnjpv.supabase.co:5432", "aws-1-eu-west-1.pooler.supabase.com:5432")
    .replace("db.elqjkavewzvwwdijnjpv.supabase.co", "aws-1-eu-west-1.pooler.supabase.com")
    .replace("postgres:Sayed_ali28", "postgres.elqjkavewzvwwdijnjpv:Sayed_ali28");
}

const globalForDb = globalThis as typeof globalThis & {
  __arenaNextJsPostgresqlPool?: Pool;
  __arenaLastDbUrl?: string;
};

// If connection string changed, close and purge cached pool instance
if (
  globalForDb.__arenaNextJsPostgresqlPool &&
  globalForDb.__arenaLastDbUrl !== sanitizedDatabaseUrl
) {
  try {
    globalForDb.__arenaNextJsPostgresqlPool.end();
  } catch {}
  delete globalForDb.__arenaNextJsPostgresqlPool;
}

export const pool =
  globalForDb.__arenaNextJsPostgresqlPool ??
  new Pool({
    connectionString: sanitizedDatabaseUrl,
    ssl: { rejectUnauthorized: false },
  });

if (process.env.NODE_ENV !== "production") {
  globalForDb.__arenaNextJsPostgresqlPool = pool;
  globalForDb.__arenaLastDbUrl = sanitizedDatabaseUrl;
}

export const db = drizzle(pool);
