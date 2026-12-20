// ============================================================
// Email Service — Resend
// ============================================================
import { Resend } from "resend";

const resendApiKey = process.env.RESEND_API_KEY;
const recipientEmail = process.env.EMAIL_TO || "admin@enterprise-demo.com";
const senderEmail = process.env.FROM_EMAIL || "onboarding@resend.dev";

function getResendClient(): Resend | null {
  if (!resendApiKey) {
    console.warn("[Email] RESEND_API_KEY not configured — emails will be simulated.");
    return null;
  }
  return new Resend(resendApiKey);
}

// ---- Business Request Notification ----
export async function sendBusinessRequestEmail(lead: {
  requestId: string;
  name: string;
  phone: string;
  secondaryPhone?: string | null;
  email?: string | null;
  whatsapp?: string | null;
  companyName: string;
  industry: string;
  businessType: string;
  isEstablished?: string | null;
  services?: string[] | null;
  spaceRequirement?: string | null;
  workspaceDescription?: string | null;
  brandStyles?: string[] | null;
  brandVision?: string | null;
  brandRequirements?: string[] | null;
  additionalNotes?: string | null;
  preferredContact?: string | null;
  language?: string | null;
  quizRecommendations?: string[] | null;
  referrer?: string | null;
}): Promise<{ success: boolean; error?: string }> {
  const submissionDate = new Date().toLocaleString("en-US", {
    timeZone: "Africa/Cairo",
  });

  const fmtList = (items: string[] | null | undefined) =>
    items && items.length > 0
      ? items.map((s) => `  • ${s}`).join("\n")
      : "  None selected";

  const emailBody = `
══════════════════════════════════════════════════
  NEW ENTERPRISE CRM BUSINESS REQUEST — ${lead.requestId}
══════════════════════════════════════════════════

CUSTOMER INFORMATION
─────────────────────
  Name:            ${lead.name}
  Phone:           ${lead.phone}
  Secondary Phone: ${lead.secondaryPhone || "Not Provided"}
  WhatsApp:        ${lead.whatsapp || "Not Provided"}
  Email:           ${lead.email || "Not Provided"}

BUSINESS INFORMATION
─────────────────────
  Company Name:       ${lead.companyName}
  Industry:           ${lead.industry}
  Business Type:      ${lead.businessType}
  Legally Established: ${lead.isEstablished || "Not Specified"}

REQUESTED SERVICES
─────────────────────
${fmtList(lead.services)}

SPACE REQUIREMENTS
─────────────────────
  Preferred Space:  ${lead.spaceRequirement || "Not Specified"}
  Space Notes:      ${lead.workspaceDescription || "None"}

BRAND & DIGITAL IDENTITY
─────────────────────
  Visual Style:
${fmtList(lead.brandStyles)}
  Brand Vision:     ${lead.brandVision || "None"}
  Requested Assets:
${fmtList(lead.brandRequirements)}

QUIZ RECOMMENDATIONS
─────────────────────
${fmtList(lead.quizRecommendations)}

ADDITIONAL DETAILS
─────────────────────
  Notes:             ${lead.additionalNotes || "None"}
  Preferred Contact: ${lead.preferredContact || "Phone"}
  Referrer:          ${lead.referrer || "Direct"}

──────────────────────────────────────────────────
SUBMISSION METADATA
──────────────────────────────────────────────────
  Request ID:       ${lead.requestId}
  Submission Time:  ${submissionDate} (Cairo Time)
  Language:         ${lead.language || "en"}
══════════════════════════════════════════════════
`;

  const resend = getResendClient();
  if (!resend) {
    console.log("[Email Simulation]\n", emailBody);
    return { success: true }; // simulated
  }

  try {
    await resend.emails.send({
      from: senderEmail,
      to: recipientEmail,
      subject: `NEW ENTERPRISE CRM BUSINESS REQUEST — ${lead.requestId}`,
      text: emailBody,
    });
    console.log(`[Email] ${lead.requestId} sent to ${recipientEmail}`);
    return { success: true };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown email error";
    console.error(`[Email Error] ${lead.requestId}:`, message);
    return { success: false, error: message };
  }
}

// ---- Contact Message Notification ----
export async function sendContactMessageEmail(contact: {
  name: string;
  phone: string;
  secondaryPhone?: string | null;
  email?: string | null;
  message: string;
}): Promise<{ success: boolean; error?: string }> {
  const submissionDate = new Date().toLocaleString("en-US", {
    timeZone: "Africa/Cairo",
  });

  const emailBody = `
══════════════════════════════════════════════════
  NEW ENTERPRISE CRM CONTACT FORM MESSAGE
══════════════════════════════════════════════════

CONTACT INFORMATION
─────────────────────
  Name:            ${contact.name}
  Phone:           ${contact.phone}
  Secondary Phone: ${contact.secondaryPhone || "Not Provided"}
  Email:           ${contact.email || "Not Provided"}

MESSAGE CONTENT
─────────────────────
  ${contact.message}

──────────────────────────────────────────────────
  Submission Time: ${submissionDate} (Cairo Time)
══════════════════════════════════════════════════
`;

  const resend = getResendClient();
  if (!resend) {
    console.log("[Email Simulation]\n", emailBody);
    return { success: true };
  }

  try {
    await resend.emails.send({
      from: senderEmail,
      to: recipientEmail,
      subject: `NEW CONTACT MESSAGE — ${contact.name}`,
      text: emailBody,
    });
    console.log(`[Email] Contact from ${contact.name} sent to ${recipientEmail}`);
    return { success: true };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown email error";
    console.error("[Email Error] Contact:", message);
    return { success: false, error: message };
  }
}

// ---- Staff Invitation Notification ----
export async function sendStaffInvitationEmail(params: {
  email: string;
  name: string;
  role: string;
  password?: string;
  appUrl?: string;
}): Promise<{ success: boolean; error?: string }> {
  const { getAppBaseUrlSync } = await import("@/lib/url");
  const baseAppUrl = getAppBaseUrlSync(params.appUrl);
  const portalUrl = `${baseAppUrl}/admin/login`;
  const roleDisplay =
    params.role === "SUPER_ADMIN"
      ? "Super Administrator (مشرف عام)"
      : "CRM Admin Specialist (مسؤول عمليات)";

  const plainText = `
══════════════════════════════════════════════════
  WELCOME TO ENTERPRISE CRM — INVITATION & ACCESS
══════════════════════════════════════════════════

Hello ${params.name},

You have been granted authorized access to the ENTERPRISE CRM Operations Portal.

ACCOUNT DETAILS:
─────────────────────
• Staff Name:     ${params.name}
• Email (Gmail):   ${params.email}
• Assigned Role:  ${roleDisplay}
${params.password ? `• Temporary Password: ${params.password}\n` : ""}
HOW TO LOG IN:
─────────────────────
You can access your account in two ways:

1. [RECOMMENDED] SIGN IN WITH GOOGLE:
   Go to ${portalUrl} and click "Continue with Google" using this Gmail account (${params.email}).

${
  params.password
    ? `2. SIGN IN WITH EMAIL & PASSWORD:
   Enter your Gmail (${params.email}) and temporary password: ${params.password}
`
    : ""
}
Direct Portal URL:
${portalUrl}

Security Notice: All login attempts and operations are cryptographically audited. Please keep your credentials secure.
══════════════════════════════════════════════════
`;

  const htmlContent = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>ENTERPRISE CRM Invitation</title>
</head>
<body style="margin: 0; padding: 30px 10px; background-color: #030307; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #ffffff;">
  <table align="center" border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width: 560px; background-color: #080910; border: 1px solid rgba(255,255,255,0.1); border-radius: 16px; overflow: hidden; box-shadow: 0 20px 40px rgba(0,0,0,0.6);">
    <!-- Header -->
    <tr>
      <td style="padding: 32px 32px 24px; text-align: center; background: linear-gradient(180deg, rgba(0,33,255,0.15) 0%, rgba(8,9,16,0) 100%); border-bottom: 1px solid rgba(255,255,255,0.06);">
        <div style="display: inline-block; padding: 10px 18px; border-radius: 12px; background: rgba(0,33,255,0.2); border: 1px solid rgba(0,33,255,0.4); color: #4d6eff; font-weight: 800; font-size: 13px; letter-spacing: 2px; text-transform: uppercase;">
          ENTERPRISE CRM PORTAL
        </div>
        <h1 style="margin: 20px 0 6px; font-size: 22px; font-weight: 800; color: #ffffff; letter-spacing: -0.5px;">
          Welcome to the Team, ${params.name}
        </h1>
        <p style="margin: 0; color: rgba(255,255,255,0.6); font-size: 13px;">
          You have been authorized as a staff member on the CRM operations system
        </p>
      </td>
    </tr>

    <!-- Body -->
    <tr>
      <td style="padding: 32px;">
        <!-- Account Info Box -->
        <table width="100%" cellpadding="0" cellspacing="0" style="background-color: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.08); border-radius: 12px; margin-bottom: 24px;">
          <tr>
            <td style="padding: 16px 20px; border-bottom: 1px solid rgba(255,255,255,0.05); font-size: 12px; color: rgba(255,255,255,0.5); width: 130px;">
              Authorized Gmail:
            </td>
            <td style="padding: 16px 20px; border-bottom: 1px solid rgba(255,255,255,0.05); font-size: 13px; font-weight: 600; color: #ffffff; font-family: monospace;">
              ${params.email}
            </td>
          </tr>
          <tr>
            <td style="padding: 16px 20px; ${params.password ? "border-bottom: 1px solid rgba(255,255,255,0.05);" : ""} font-size: 12px; color: rgba(255,255,255,0.5);">
              Role Tier:
            </td>
            <td style="padding: 16px 20px; ${params.password ? "border-bottom: 1px solid rgba(255,255,255,0.05);" : ""} font-size: 13px; font-weight: 600; color: #4d6eff;">
              ${roleDisplay}
            </td>
          </tr>
          ${
            params.password
              ? `
          <tr>
            <td style="padding: 16px 20px; font-size: 12px; color: rgba(255,255,255,0.5);">
              Temporary Password:
            </td>
            <td style="padding: 16px 20px; font-size: 13px; font-weight: 700; color: #22c55e; font-family: monospace;">
              ${params.password}
            </td>
          </tr>
          `
              : ""
          }
        </table>

        <h3 style="margin: 0 0 12px; font-size: 14px; font-weight: 700; color: #ffffff; text-transform: uppercase; letter-spacing: 0.5px;">
          How to access your portal:
        </h3>

        <!-- Method 1: Google Sign In -->
        <div style="padding: 16px; background-color: rgba(0,33,255,0.06); border: 1px solid rgba(0,33,255,0.25); border-radius: 12px; margin-bottom: 12px;">
          <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 6px;">
            <span style="font-size: 11px; font-weight: 800; background: #0021FF; color: white; padding: 2px 8px; border-radius: 6px;">RECOMMENDED</span>
            <strong style="font-size: 13px; color: white;">Option 1: One-Click Google Sign In</strong>
          </div>
          <p style="margin: 0; font-size: 12px; color: rgba(255,255,255,0.7); line-height: 1.5;">
            Click the button below and select <strong>"Continue with Google"</strong> using your <code>${params.email}</code> account. No password typing required.
          </p>
        </div>

        ${
          params.password
            ? `
        <!-- Method 2: Email & Password -->
        <div style="padding: 16px; background-color: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.08); border-radius: 12px; margin-bottom: 24px;">
          <strong style="font-size: 13px; color: white; display: block; margin-bottom: 4px;">Option 2: Email & Temporary Password</strong>
          <p style="margin: 0; font-size: 12px; color: rgba(255,255,255,0.7); line-height: 1.5;">
            You can alternatively type your email and temporary password (<code>${params.password}</code>) on the login screen.
          </p>
        </div>
        `
            : ""
        }

        <!-- CTA Button -->
        <div style="text-align: center; margin-top: 28px; margin-bottom: 28px;">
          <a href="${portalUrl}" style="display: inline-block; background-color: #0021FF; color: #ffffff; text-decoration: none; font-weight: 700; font-size: 13px; letter-spacing: 1px; padding: 14px 36px; border-radius: 12px; box-shadow: 0 0 20px rgba(0,33,255,0.4); text-transform: uppercase;">
            Sign In to Admin Console &rarr;
          </a>
        </div>

        <p style="margin: 0; font-size: 11px; color: rgba(255,255,255,0.4); text-align: center;">
          If the button does not work, copy and paste this link into your browser:<br>
          <a href="${portalUrl}" style="color: #4d6eff; text-decoration: underline;">${portalUrl}</a>
        </p>
      </td>
    </tr>

    <!-- Footer -->
    <tr>
      <td style="padding: 20px 32px; background-color: #040408; border-top: 1px solid rgba(255,255,255,0.06); text-align: center;">
        <p style="margin: 0; font-size: 10px; color: rgba(255,255,255,0.3); font-family: monospace;">
          ENTERPRISE CRM Egypt &bull; Authorized Personnel Only &bull; Cairo, Egypt
        </p>
      </td>
    </tr>
  </table>
</body>
</html>
`;

  const resend = getResendClient();
  if (!resend) {
    console.log(`[Email Simulation to ${params.email}]\n`, plainText);
    return { success: true };
  }

  try {
    await resend.emails.send({
      from: senderEmail,
      to: params.email,
      subject: `Staff Invitation: Access ENTERPRISE CRM Admin Portal — مرحباً بك في فريق العمل`,
      text: plainText,
      html: htmlContent,
    });
    console.log(`[Email] Staff invitation successfully dispatched to ${params.email}`);
    return { success: true };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown email error";
    console.error(`[Email Error] Staff invitation to ${params.email}:`, message);
    return { success: false, error: message };
  }
}

