// ============================================================
// Meta Messenger & Instagram Direct API Client — ENTERPRISE CRM
// Supports sending messages, Quick Replies, and profile lookups
// ============================================================

export interface MessengerQuickReply {
  content_type: "text";
  title: string;
  payload: string;
}

export interface MessengerUserProfile {
  id: string;
  name?: string;
  first_name?: string;
  last_name?: string;
  username?: string;
}

const META_GRAPH_VERSION = process.env.META_GRAPH_VERSION || "v22.0";

/**
 * Gets the configured Meta Page Access Token
 */
export function getMetaPageAccessToken(): string {
  const token = process.env.META_PAGE_ACCESS_TOKEN || process.env.FACEBOOK_PAGE_ACCESS_TOKEN || process.env.WHATSAPP_ACCESS_TOKEN;
  if (!token) {
    console.warn("[Meta Messenger] Neither META_PAGE_ACCESS_TOKEN nor WHATSAPP_ACCESS_TOKEN is configured.");
    return "";
  }
  return token;
}

/**
 * Sends a plain text message via Messenger or Instagram DM
 */
export async function sendMessengerText(
  recipientId: string,
  text: string
): Promise<{ success: boolean; messageId?: string; error?: string }> {
  const token = getMetaPageAccessToken();
  if (!token) {
    return { success: false, error: "Missing Meta access token" };
  }

  const url = `https://graph.facebook.com/${META_GRAPH_VERSION}/me/messages`;

  const payload = {
    recipient: { id: recipientId },
    messaging_type: "RESPONSE",
    message: { text },
  };

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });

    const data = await res.json();

    if (!res.ok) {
      console.error("[Meta Messenger] Send text failed:", JSON.stringify(data));
      return { success: false, error: data?.error?.message || "Send failed" };
    }

    return { success: true, messageId: data.message_id };
  } catch (err) {
    console.error("[Meta Messenger] Network error sending text:", err);
    return { success: false, error: err instanceof Error?err.message:"Network error" };
  }
}

/**
 * Sends a message with interactive Quick Reply chips (buttons)
 * Supported natively on both Facebook Messenger and Instagram Direct!
 */
export async function sendMessengerQuickReplies(
  recipientId: string,
  text: string,
  quickReplies: MessengerQuickReply[]
): Promise<{ success: boolean; messageId?: string; error?: string }> {
  const token = getMetaPageAccessToken();
  if (!token) {
    return { success: false, error: "Missing Meta access token" };
  }

  const url = `https://graph.facebook.com/${META_GRAPH_VERSION}/me/messages`;

  const payload = {
    recipient: { id: recipientId },
    messaging_type: "RESPONSE",
    message: {
      text,
      quick_replies: quickReplies.map((qr) => ({
        content_type: "text",
        title: qr.title.substring(0, 20), // Meta limits title to 20 chars
        payload: qr.payload,
      })),
    },
  };

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });

    const data = await res.json();

    if (!res.ok) {
      console.warn("[Meta Messenger] Quick replies rejected, falling back to text:", JSON.stringify(data));
      // Fallback to regular text if quick replies fail
      return await sendMessengerText(recipientId, text);
    }

    return { success: true, messageId: data.message_id };
  } catch (err) {
    console.error("[Meta Messenger] Error sending quick replies:", err);
    return await sendMessengerText(recipientId, text);
  }
}

/**
 * Fetches public user profile information (Name / Username) from Meta Graph API
 */
export async function fetchMessengerUserProfile(
  senderId: string,
  isInstagram: boolean = false
): Promise<MessengerUserProfile | null> {
  const token = getMetaPageAccessToken();
  if (!token) return null;

  const fields = isInstagram ? "name,username,profile_pic" : "first_name,last_name,profile_pic";
  const url = `https://graph.facebook.com/${META_GRAPH_VERSION}/${senderId}?fields=${fields}&access_token=${token}`;

  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const data = await res.json();
    
    let fullName = "";
    if (data.first_name || data.last_name) {
      fullName = `${data.first_name || ""} ${data.last_name || ""}`.trim();
    } else if (data.name) {
      fullName = data.name;
    } else if (data.username) {
      fullName = data.username;
    }

    return {
      id: senderId,
      name: fullName,
      first_name: data.first_name,
      last_name: data.last_name,
      username: data.username,
    };
  } catch {
    return null;
  }
}
