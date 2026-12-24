import { intakeAd, validSignature } from "@/lib/meta/lead-ads";
// ============================================================
// Meta Messenger & Instagram Direct Webhook Handler — ENTERPRISE CRM
// Receives inbound messages from Facebook Pages & Instagram Accounts
// ============================================================

import { NextRequest, NextResponse } from "next/server";
import { handleSocialMessage } from "@/lib/meta/bot-engine";

export const dynamic = "force-dynamic";

/**
 * Verification Endpoint for Meta Webhooks (GET)
 */
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const mode = searchParams.get("hub.mode");
  const token = searchParams.get("hub.verify_token");
  const challenge = searchParams.get("hub.challenge");

  const expectedToken = process.env.META_VERIFY_TOKEN || process.env.FACEBOOK_VERIFY_TOKEN || process.env.WHATSAPP_VERIFY_TOKEN;

  if (mode === "subscribe" && expectedToken && token === expectedToken) {
    console.log("✅ [Meta Messenger Webhook] Verification successful");
    return new NextResponse(challenge, { status: 200 });
  }

  console.warn("⚠️ [Meta Messenger Webhook] Verification token mismatch");
  return new NextResponse("Forbidden", { status: 403 });
}

/**
 * Event Receiver for Facebook Messenger & Instagram Direct Messages (POST)
 */
export async function POST(req: NextRequest) {
  try {
    const raw = await req.text();
    const body = JSON.parse(raw);
    const results: string[] = [];
    const signed = validSignature(raw, req.headers.get("x-hub-signature-256"));
    if (process.env.META_APP_SECRET && !signed) return new Response(null, { status: 403 });

    // Verify it is a page or instagram event
    if (body.object !== "page" && body.object !== "instagram") {
      console.warn("⚠️ [Meta Messenger Webhook] Unexpected event object:", body.object);
      return NextResponse.json({ status: "ignored" }, { status: 200 });
    }

    const channel = body.object === "instagram" ? "INSTAGRAM" : "FACEBOOK";

    if (Array.isArray(body.entry)) {
      for (const entry of body.entry) {
        for (const change of entry.changes || []) {
          if (change.field !== "leadgen") continue;
          if (!signed) return new Response(null, { status: 403 });
          if (body.object !== "page" || !/^\d+$/.test(change.value?.leadgen_id ?? ""))
            return NextResponse.json({ error: "Invalid lead event" }, { status: 400 });
          try {
            results.push(await intakeAd(String(change.value.leadgen_id)));
          } catch {
            return NextResponse.json({ error: "Lead import unavailable" }, { status: 503 });
          }
        }
        if (Array.isArray(entry.messaging)) {
          for (const item of entry.messaging) {
            // Ignore echoes (messages sent by the page/admin)
            if (item.message?.is_echo) {
              continue;
            }

            const senderId = item.sender?.id;
            if (!senderId) continue;

            const text = item.message?.text || item.postback?.title || "";
            const payload = item.message?.quick_reply?.payload || item.postback?.payload;

            console.log(
              `💬 [Meta Messenger Webhook] Inbound from ${channel} (sender: ${senderId}): "${text}" (payload: ${payload || "none"})`,
            );

            // Await processing to guarantee execution on Vercel serverless
            await handleSocialMessage(channel, senderId, text, payload);
          }
        }
      }
    }

    return NextResponse.json({ status: "success", results }, { status: 200 });
  } catch (error: unknown) {
    console.error("❌ [Meta Messenger Webhook] Error processing event:", error);
    return NextResponse.json({ status: "error" }, { status: error instanceof SyntaxError ? 400 : 503 });
  }
}
