// ============================================================
// CRM Alert Email Engine — Direct Gmail SMTP & Resend Relay
// Dispatches real-time alerts to staff accounts
// ============================================================
import nodemailer from "nodemailer";
import { Resend } from "resend";

const smtpHost = process.env.SMTP_HOST || "smtp.gmail.com";
const smtpPort = parseInt(process.env.SMTP_PORT || "465", 10);
const smtpUser = process.env.SMTP_USER || "admin@enterprise-demo.com";
const smtpPassword = process.env.SMTP_PASSWORD;
const fromEmail = process.env.FROM_EMAIL || `ENTERPRISE CRM <${smtpUser}>`;

const resendApiKey = process.env.RESEND_API_KEY;

function getMailTransporter() {
  if (smtpUser && smtpPassword) {
    return nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465,
      auth: {
        user: smtpUser,
        pass: smtpPassword.replace(/\s+/g, ""), // remove spaces in app passwords
      },
    });
  }
  return null;
}

export interface CrmAlertPayload {
  type: string; // LEAD_ASSIGNED | NOTE_ADDED | STATUS_CHANGED | PRIORITY_CHANGED | LEAD_CREATED
  titleEn: string;
  titleAr: string;
  messageEn: string;
  messageAr: string;
  link: string;
  leadDetails?: {
    requestId?: string;
    companyName?: string;
    industry?: string;
    phone?: string;
    status?: string;
    priority?: string;
    noteText?: string;
  } | null;
  actorName?: string;
}

export async function sendCrmAlertEmail(
  recipient: { email: string; name: string },
  alert: CrmAlertPayload
): Promise<{ success: boolean; error?: string }> {
  const { getAppBaseUrlSync } = await import("@/lib/url");
  const appUrl = getAppBaseUrlSync();
  const actionUrl = alert.link.startsWith("http")
    ? alert.link
    : `${appUrl}${alert.link.startsWith("/") ? "" : "/"}${alert.link}`;

  // Theme color based on event type
  let badgeColor = "#0021FF";
  let badgeBg = "rgba(0, 33, 255, 0.15)";
  let badgeBorder = "rgba(0, 33, 255, 0.4)";
  let badgeText = "CRM ALERT";

  if (alert.type === "LEAD_ASSIGNED") {
    badgeColor = "#0021FF";
    badgeText = "LEAD ASSIGNED • إسناد عميل";
  } else if (alert.type === "NOTE_ADDED") {
    badgeColor = "#8b5cf6";
    badgeBg = "rgba(139, 92, 246, 0.15)";
    badgeBorder = "rgba(139, 92, 246, 0.4)";
    badgeText = "INTERNAL NOTE • ملاحظة داخلية";
  } else if (alert.type === "STATUS_CHANGED") {
    badgeColor = "#22c55e";
    badgeBg = "rgba(34, 197, 94, 0.15)";
    badgeBorder = "rgba(34, 197, 94, 0.4)";
    badgeText = "STATUS UPDATE • تحديث المرحلة";
  } else if (alert.type === "PRIORITY_CHANGED") {
    badgeColor = "#f59e0b";
    badgeBg = "rgba(245, 158, 11, 0.15)";
    badgeBorder = "rgba(245, 158, 11, 0.4)";
    badgeText = "PRIORITY ALERT • تنبيه أولوية";
  } else if (alert.type === "LEAD_CREATED") {
    badgeColor = "#06b6d4";
    badgeBg = "rgba(6, 182, 212, 0.15)";
    badgeBorder = "rgba(6, 182, 212, 0.4)";
    badgeText = "NEW LEAD • طلب جديد";
  }

  const subject = `[ENTERPRISE CRM] ${alert.titleEn} — ${alert.titleAr}`;

  const plainText = `
══════════════════════════════════════════════════
  ENTERPRISE CRM — NOTIFICATION ALERT
══════════════════════════════════════════════════

Hello ${recipient.name},

${alert.messageEn}
${alert.messageAr}

${
  alert.leadDetails?.companyName
    ? `
LEAD DETAILS:
─────────────────────
• Company:    ${alert.leadDetails.companyName}
${alert.leadDetails.requestId ? `• Request ID: ${alert.leadDetails.requestId}` : ""}
${alert.leadDetails.industry ? `• Industry:   ${alert.leadDetails.industry}` : ""}
${alert.leadDetails.phone ? `• Phone:      ${alert.leadDetails.phone}` : ""}
${alert.leadDetails.status ? `• Status:     ${alert.leadDetails.status}` : ""}
${alert.leadDetails.priority ? `• Priority:   ${alert.leadDetails.priority}` : ""}
`
    : ""
}
${
  alert.leadDetails?.noteText
    ? `
NOTE CONTENT:
─────────────────────
"${alert.leadDetails.noteText}"
`
    : ""
}
TAKE ACTION IN CRM:
${actionUrl}

══════════════════════════════════════════════════
ENTERPRISE CRM • Authorized Personnel Only
`;

  const htmlContent = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>${alert.titleEn}</title>
</head>
<body style="margin: 0; padding: 24px 8px; background-color: #030307; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #ffffff;">
  <table align="center" border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width: 580px; background-color: #080910; border: 1px solid rgba(255,255,255,0.08); border-radius: 16px; overflow: hidden; box-shadow: 0 20px 40px rgba(0,0,0,0.6);">
    
    <!-- Top Bar -->
    <tr>
      <td style="padding: 24px 30px; background: linear-gradient(180deg, rgba(0,33,255,0.12) 0%, rgba(8,9,16,0) 100%); border-bottom: 1px solid rgba(255,255,255,0.06);">
        <table width="100%" cellpadding="0" cellspacing="0">
          <tr>
            <td>
              <div style="display: inline-block; padding: 6px 14px; border-radius: 8px; background: ${badgeBg}; border: 1px solid ${badgeBorder}; color: ${badgeColor}; font-weight: 800; font-size: 11px; letter-spacing: 1.5px; text-transform: uppercase; font-family: monospace;">
                ${badgeText}
              </div>
            </td>
            <td align="right">
              <span style="font-size: 11px; font-family: monospace; color: rgba(255,255,255,0.4);">
                ENTERPRISE CRM
              </span>
            </td>
          </tr>
        </table>

        <h1 style="margin: 18px 0 6px; font-size: 20px; font-weight: 800; color: #ffffff; letter-spacing: -0.3px;">
          ${alert.titleEn}
        </h1>
        <h2 style="margin: 0; font-size: 15px; font-weight: 600; color: rgba(255,255,255,0.7); direction: rtl; text-align: left;">
          ${alert.titleAr}
        </h2>
      </td>
    </tr>

    <!-- Body -->
    <tr>
      <td style="padding: 28px 30px;">
        <p style="margin: 0 0 16px; font-size: 13px; color: rgba(255,255,255,0.85); line-height: 1.6;">
          Hello <strong style="color: #ffffff;">${recipient.name}</strong>,
        </p>

        <!-- Message Box -->
        <div style="padding: 16px; border-radius: 12px; background-color: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.08); margin-bottom: 20px;">
          <p style="margin: 0 0 8px; font-size: 13px; color: #ffffff; line-height: 1.5;">
            ${alert.messageEn}
          </p>
          <p style="margin: 0; font-size: 12px; color: rgba(255,255,255,0.6); direction: rtl; text-align: left; line-height: 1.5;">
            ${alert.messageAr}
          </p>
        </div>

        ${
          alert.leadDetails?.companyName
            ? `
        <!-- Lead Metadata Card -->
        <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #040409; border: 1px solid rgba(255,255,255,0.06); border-radius: 12px; margin-bottom: 24px;">
          <tr>
            <td style="padding: 12px 18px; border-bottom: 1px solid rgba(255,255,255,0.05); font-size: 11px; color: rgba(255,255,255,0.4); width: 110px;">
              Company:
            </td>
            <td style="padding: 12px 18px; border-bottom: 1px solid rgba(255,255,255,0.05); font-size: 13px; font-weight: 700; color: #ffffff;">
              ${alert.leadDetails.companyName}
            </td>
          </tr>
          ${
            alert.leadDetails.requestId
              ? `
          <tr>
            <td style="padding: 12px 18px; border-bottom: 1px solid rgba(255,255,255,0.05); font-size: 11px; color: rgba(255,255,255,0.4);">
              Request ID:
            </td>
            <td style="padding: 12px 18px; border-bottom: 1px solid rgba(255,255,255,0.05); font-size: 12px; font-weight: 600; color: #4d6eff; font-family: monospace;">
              ${alert.leadDetails.requestId}
            </td>
          </tr>
          `
              : ""
          }
          ${
            alert.leadDetails.industry
              ? `
          <tr>
            <td style="padding: 12px 18px; border-bottom: 1px solid rgba(255,255,255,0.05); font-size: 11px; color: rgba(255,255,255,0.4);">
              Industry:
            </td>
            <td style="padding: 12px 18px; border-bottom: 1px solid rgba(255,255,255,0.05); font-size: 12px; color: rgba(255,255,255,0.8);">
              ${alert.leadDetails.industry}
            </td>
          </tr>
          `
              : ""
          }
          ${
            alert.leadDetails.phone
              ? `
          <tr>
            <td style="padding: 12px 18px; font-size: 11px; color: rgba(255,255,255,0.4);">
              Customer Phone:
            </td>
            <td style="padding: 12px 18px; font-size: 12px; color: rgba(255,255,255,0.8); font-family: monospace;">
              ${alert.leadDetails.phone}
            </td>
          </tr>
          `
              : ""
          }
        </table>
        `
            : ""
        }

        ${
          alert.leadDetails?.noteText
            ? `
        <!-- Note Quote Block -->
        <div style="padding: 14px 18px; background-color: rgba(139,92,246,0.08); border-left: 3px solid #8b5cf6; border-radius: 8px; margin-bottom: 24px;">
          <span style="font-size: 10px; font-family: monospace; font-weight: 700; color: #a78bfa; text-transform: uppercase;">NOTE EXCERPT:</span>
          <p style="margin: 6px 0 0; font-size: 12px; color: #ffffff; line-height: 1.5; font-style: italic;">
            "${alert.leadDetails.noteText}"
          </p>
        </div>
        `
            : ""
        }

        <!-- Action Button -->
        <div style="text-align: center; margin: 28px 0;">
          <a href="${actionUrl}" style="display: inline-block; background-color: #0021FF; color: #ffffff; text-decoration: none; font-weight: 700; font-size: 12px; letter-spacing: 1.2px; padding: 13px 32px; border-radius: 12px; box-shadow: 0 0 25px rgba(0,33,255,0.4); text-transform: uppercase; font-family: monospace;">
            View Lead in CRM Console &rarr;
          </a>
        </div>

        <p style="margin: 0; font-size: 11px; color: rgba(255,255,255,0.3); text-align: center;">
          Direct link: <a href="${actionUrl}" style="color: #4d6eff; text-decoration: underline;">${actionUrl}</a>
        </p>
      </td>
    </tr>

    <!-- Footer -->
    <tr>
      <td style="padding: 16px 30px; background-color: #040408; border-top: 1px solid rgba(255,255,255,0.06); text-align: center;">
        <p style="margin: 0; font-size: 10px; color: rgba(255,255,255,0.3); font-family: monospace;">
          Sent by ENTERPRISE CRM (${smtpUser}) &bull; Cairo, Egypt
        </p>
      </td>
    </tr>
  </table>
</body>
</html>
`;

  // 1. Try Gmail SMTP (Nodemailer) first
  const transporter = getMailTransporter();
  if (transporter) {
    try {
      await transporter.sendMail({
        from: fromEmail,
        to: recipient.email,
        subject,
        text: plainText,
        html: htmlContent,
      });
      console.log(`[SMTP Alert Sent] To ${recipient.email} (${alert.type})`);
      return { success: true };
    } catch (smtpErr) {
      console.error(`[SMTP Alert Error] Failed to send via Gmail SMTP to ${recipient.email}:`, smtpErr);
    }
  }

  // 2. Fallback to Resend
  if (resendApiKey) {
    try {
      const resend = new Resend(resendApiKey);
      await resend.emails.send({
        from: process.env.FROM_EMAIL || "onboarding@resend.dev",
        to: recipient.email,
        subject,
        text: plainText,
        html: htmlContent,
      });
      console.log(`[Resend Alert Sent] To ${recipient.email} (${alert.type})`);
      return { success: true };
    } catch (resendErr) {
      console.warn(`[Resend Alert Notice] To ${recipient.email}:`, resendErr);
    }
  }

  return { success: false, error: "No working email transport available" };
}
