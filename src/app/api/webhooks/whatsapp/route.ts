import { NextRequest, NextResponse } from "next/server";
import { handleWhatsAppMessage, handleSocialMessage } from "@/lib/meta/bot-engine";

export const dynamic = "force-dynamic";

// Verify token configured in Meta Developer Dashboard
const VERIFY_TOKEN = process.env.WHATSAPP_VERIFY_TOKEN || "startup_crm_verify_token_2026";

/**
 * GET Handler — Meta Webhook Verification
 * Meta pings this with hub.mode, hub.verify_token, hub.challenge to establish the subscription.
 */
export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const mode = searchParams.get("hub.mode");
  const token = searchParams.get("hub.verify_token");
  const challenge = searchParams.get("hub.challenge");

  console.log("📥 [WhatsApp Webhook GET] Verification check:", { mode, token });

  if (mode === "subscribe" && token === VERIFY_TOKEN) {
    console.log("✅ [WhatsApp Webhook GET] Verification challenge accepted!");
    return new Response(challenge, {
      status: 200,
      headers: { "Content-Type": "text/plain" },
    });
  }

  console.error("❌ [WhatsApp Webhook GET] Verification failed (Token mismatch)");
  return new NextResponse("Forbidden", { status: 403 });
}

/**
 * POST Handler — Real-time WhatsApp Events
 * Receives incoming customer messages, interactive button clicks, and triggers bot engine
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Fast-path: Check for incoming messages
    const entry = body?.entry?.[0];
    const changes = entry?.changes?.[0]?.value;

    // Handler for Facebook Messenger & Instagram Direct
    if (body?.object === "page" || body?.object === "instagram" || entry?.messaging) {
      const channel = body?.object === "instagram" ? "INSTAGRAM" : "FACEBOOK";
      if (Array.isArray(entry?.messaging)) {
        for (const item of entry.messaging) {
          if (item.message?.is_echo) continue;
          const senderId = item.sender?.id;
          if (!senderId) continue;
          const text = item.message?.text || item.postback?.title || "";
          const payload = item.message?.quick_reply?.payload || item.postback?.payload;
          console.log(`💬 [Meta Social Webhook] Inbound from ${channel} (${senderId}): "${text}"`);
          try {
            await handleSocialMessage(channel, senderId, text, payload);
          } catch (socialErr) {
            console.error("❌ [Meta Social Webhook] Error:", socialErr);
          }
        }
      }
      return NextResponse.json({ status: "success" }, { status: 200 });
    }

    if (changes?.messages && changes.messages.length > 0) {
      const message = changes.messages[0];
      const fromPhone = message.from; // Customer's phone e.g. 201018102365
      const contactName = changes.contacts?.[0]?.profile?.name || "";

      let userText = "";
      if (message.type === "text") {
        userText = message.text?.body || "";
      } else if (message.type === "interactive") {
        // Button or list selection
        userText =
          message.interactive?.button_reply?.id ||
          message.interactive?.button_reply?.title ||
          message.interactive?.list_reply?.id ||
          "";
      }

      console.log(`💬 [WhatsApp Webhook] Incoming message from +${fromPhone} (${contactName}): "${userText}"`);

      // Trigger bot engine (await execution before closing serverless response)
      if (fromPhone && userText) {
        try {
          await handleWhatsAppMessage(fromPhone, userText, contactName);
        } catch (botErr) {
          console.error("❌ [WhatsApp Webhook] Bot execution error:", botErr);
        }
      }
    }

    // Always respond 200 OK so Meta knows the event was processed
    return NextResponse.json({ status: "success" }, { status: 200 });
  } catch (error) {
    console.error("❌ [WhatsApp Webhook POST] Error parsing payload:", error);
    return NextResponse.json({ status: "error" }, { status: 500 });
  }
}
