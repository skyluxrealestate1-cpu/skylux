// ============================================================
// WhatsApp Cloud API Client — ENTERPRISE CRM
// Handles sending text messages and interactive buttons
// ============================================================

const GRAPH_API_VERSION = "v22.0";

export function getWhatsAppConfig() {
  const phoneNumberId =
    process.env.WHATSAPP_PHONE_NUMBER_ID || "1254463067757783";
  const accessToken =
    process.env.WHATSAPP_ACCESS_TOKEN ||
    "EAAWkAQiMQFMBSnubKZChlzgRh31jeuzZBHKWBLIP6bU2DOARqjD7XJIoMNZAQZAHOv1ntdYTGlGUv71LNq3pr0zxTa6EmkT1LA17o7p2firX2EnNU8OQr17gbDZBD626Jqorg9IQvGBvHAKeU9KOioVJ3A27DPzFubSlAgYa5j6S1NZBXoX6JEqTjXYOvGYwZDZD";

  return { phoneNumberId, accessToken };
}

/**
 * Send a plain text message via WhatsApp Cloud API
 */
export async function sendWhatsAppText(to: string, body: string): Promise<boolean> {
  const { phoneNumberId, accessToken } = getWhatsAppConfig();
  if (!accessToken) {
    console.error("❌ [WhatsApp Client] Missing WHATSAPP_ACCESS_TOKEN");
    return false;
  }

  const cleanTo = to.replace(/[^0-9]/g, "");
  const url = `https://graph.facebook.com/${GRAPH_API_VERSION}/${phoneNumberId}/messages`;

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        recipient_type: "individual",
        to: cleanTo,
        type: "text",
        text: { preview_url: false, body },
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      console.error("❌ [WhatsApp Client] Error sending text:", data);
      return false;
    }
    return true;
  } catch (error) {
    console.error("❌ [WhatsApp Client] Network exception sending text:", error);
    return false;
  }
}

/**
 * Send interactive quick-reply buttons (Max 3 buttons per WhatsApp API rules)
 */
export async function sendWhatsAppButtons(
  to: string,
  bodyText: string,
  buttons: { id: string; title: string }[]
): Promise<boolean> {
  const { phoneNumberId, accessToken } = getWhatsAppConfig();
  if (!accessToken) {
    console.error("❌ [WhatsApp Client] Missing WHATSAPP_ACCESS_TOKEN");
    return false;
  }

  const cleanTo = to.replace(/[^0-9]/g, "");
  const url = `https://graph.facebook.com/${GRAPH_API_VERSION}/${phoneNumberId}/messages`;

  // WhatsApp allows max 3 buttons in interactive button messages
  const formattedButtons = buttons.slice(0, 3).map((btn) => ({
    type: "reply",
    reply: {
      id: btn.id,
      title: btn.title.slice(0, 20), // WhatsApp max title length is 20 chars
    },
  }));

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        recipient_type: "individual",
        to: cleanTo,
        type: "interactive",
        interactive: {
          type: "button",
          body: { text: bodyText },
          action: { buttons: formattedButtons },
        },
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      console.error("❌ [WhatsApp Client] Error sending buttons:", data);
      // Fallback to sending text if interactive fails
      return sendWhatsAppText(
        to,
        `${bodyText}\n\n${buttons.map((b, i) => `${i + 1}. ${b.title}`).join("\n")}`
      );
    }
    return true;
  } catch (error) {
    console.error("❌ [WhatsApp Client] Exception sending buttons:", error);
    return false;
  }
}

export interface ListRow {
  id: string;
  title: string;
  description?: string;
}

export interface ListSection {
  title: string;
  rows: ListRow[];
}

/**
 * Send an interactive List Drawer message (Supports up to 10 choices)
 */
export async function sendWhatsAppList(
  to: string,
  bodyText: string,
  buttonText: string,
  sections: ListSection[]
): Promise<boolean> {
  const { phoneNumberId, accessToken } = getWhatsAppConfig();
  if (!accessToken) {
    console.error("❌ [WhatsApp Client] Missing WHATSAPP_ACCESS_TOKEN");
    return false;
  }

  const cleanTo = to.replace(/[^0-9]/g, "");
  const url = `https://graph.facebook.com/${GRAPH_API_VERSION}/${phoneNumberId}/messages`;

  const formattedSections = sections.map((sec) => ({
    title: sec.title.slice(0, 24),
    rows: sec.rows.map((r) => ({
      id: r.id,
      title: r.title.slice(0, 24),
      description: r.description ? r.description.slice(0, 72) : undefined,
    })),
  }));

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        recipient_type: "individual",
        to: cleanTo,
        type: "interactive",
        interactive: {
          type: "list",
          body: { text: bodyText },
          action: {
            button: buttonText.slice(0, 20),
            sections: formattedSections,
          },
        },
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      console.warn("⚠️ [WhatsApp Client] Interactive list fallback to text menu:", data?.error?.message || data);
      const allRows = sections.flatMap((s) => s.rows);
      const textFallback =
        `${bodyText}\n\n` +
        allRows.map((r, i) => `${i + 1}️⃣ *${r.title}*${r.description ? `\n   ${r.description}` : ""}`).join("\n\n") +
        `\n\n_(يمكنك كتابة رقم أو اسم الخدمة: 1، 2، 3، 4)_`;

      return sendWhatsAppText(to, textFallback);
    }
    return true;
  } catch (error) {
    console.error("❌ [WhatsApp Client] Exception sending list:", error);
    const allRows = sections.flatMap((s) => s.rows);
    const textFallback =
      `${bodyText}\n\n` +
      allRows.map((r, i) => `${i + 1}️⃣ *${r.title}*${r.description ? `\n   ${r.description}` : ""}`).join("\n\n") +
      `\n\n_(يمكنك كتابة رقم أو اسم الخدمة: 1، 2، 3، 4)_`;

    return sendWhatsAppText(to, textFallback);
  }
}
