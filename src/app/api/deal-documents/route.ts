import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth/permissions";
import { getScopedTeamUserIds, normalizeSkyLuxRole } from "@/lib/rbac";
import { db } from "@/db";
import { financeContracts } from "@/db/schema";
import { eq } from "drizzle-orm";
import { supabaseAdmin } from "@/lib/supabase";

const bucket = "skylux-private-documents";
async function access(id: number, write: boolean) {
  const s = await getAdminSession();
  if (!s || s.isDeactivated || !Number.isSafeInteger(id) || id <= 0) return false;
  const role = normalizeSkyLuxRole(s.user.role);
  if (role === "HR" || role === "AGENT" || (write && role === "FINANCE")) return false;
  const [deal] = await db.select().from(financeContracts).where(eq(financeContracts.id, id));
  if (!deal || (write && deal.status === "CANCELLED")) return false;
  const scope = await getScopedTeamUserIds(s.user);
  return role === "FINANCE" || role === "ADMIN" || scope?.includes(deal.agentUserId || "") ? deal : false;
}
export async function GET(req: Request) {
  const key = new URL(req.url).searchParams.get("key") || "";
  const deal = /^\d+\/[a-f0-9-]{36}$/.test(key) && (await access(Number(key.split("/")[0]), false));
  const doc = deal && deal.documents?.find((item) => item.url === "/api/deal-documents?key=" + key);
  if (!doc) return new Response(null, { status: 403 });
  const safeName = doc.name.replace(/[^\p{L}\p{N}_. -]/gu, "_").slice(0, 140);
  const download = /\.(pdf|png|jpe?g|webp)$/i.test(safeName) ? safeName : "SkyLux-document";
  const { data } = await supabaseAdmin.storage.from(bucket).createSignedUrl(key, 60, { download });
  if (!data) return new Response(null, { status: 404 });
  return NextResponse.redirect(data.signedUrl, { headers: { "Cache-Control": "private, no-store" } });
}
export async function POST(req: Request) {
  const form = await req.formData(),
    id = Number(form.get("id")),
    file = form.get("file");
  if (!(await access(id, true)))
    return NextResponse.json({ error: "Cannot attach to this deal" }, { status: 403 });
  if (!(file instanceof File) || file.size > 4194304 || !file.size)
    return NextResponse.json({ error: "Maximum 4 MB" }, { status: 400 });
  const sig = Buffer.from(await file.slice(0, 12).arrayBuffer()).toString("hex");
  const accepted: Record<string, RegExp> = {
    "application/pdf": /^255044462d/,
    "image/jpeg": /^ffd8ff/,
    "image/png": /^89504e470d0a1a0a/,
    "image/webp": /^52494646.{8}57454250/,
  };
  if (!accepted[file.type]?.test(sig))
    return NextResponse.json({ error: "Expected PDF, JPG, PNG or WebP" }, { status: 400 });
  const storage = supabaseAdmin.storage;
  let { data } = await storage.getBucket(bucket);
  if (!data) {
    await storage.createBucket(bucket, { public: false, fileSizeLimit: 4194304 });
    data = (await storage.getBucket(bucket)).data;
  }
  if (!data || data.public) return NextResponse.json({ error: "Private storage unavailable" }, { status: 503 });
  const key = id + "/" + crypto.randomUUID();
  const { error } = await storage
    .from(bucket)
    .upload(key, Buffer.from(await file.arrayBuffer()), { contentType: file.type, upsert: false });
  if (error) return NextResponse.json({ error: "Upload failed" }, { status: 502 });
  return NextResponse.json({ success: true, url: "/api/deal-documents?key=" + key });
}
