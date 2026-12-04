import nodemailer from "nodemailer";
import { getEnv } from "@/lib/env";
import { logger } from "@/lib/logger";

let _transporter: nodemailer.Transporter | null = null;

function getGmailTransporter(): nodemailer.Transporter | null {
  const { GMAIL_USER, GMAIL_APP_PASSWORD } = getEnv();
  if (!GMAIL_USER || !GMAIL_APP_PASSWORD) return null;
  if (!_transporter) {
    _transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: GMAIL_USER,
        pass: GMAIL_APP_PASSWORD,
      },
    });
  }
  return _transporter;
}

export async function sendEmail(params: { to: string; subject: string; html: string }) {
  const { GMAIL_USER, EMAIL_FROM, EMAIL_PROVIDER_API_KEY } = getEnv();

  // 1. Prefer Gmail SMTP when configured
  const gmail = getGmailTransporter();
  if (gmail && GMAIL_USER) {
    try {
      await gmail.sendMail({
        from: `"ODL MOCK" <${GMAIL_USER}>`,
        to: params.to,
        subject: params.subject,
        html: params.html,
      });
      return { sent: true, provider: "gmail" };
    } catch (err) {
      logger.error("Gmail SMTP send failed", {
        to: params.to,
        subject: params.subject,
        error: err instanceof Error ? err.message : "unknown",
      });
      return { sent: false, reason: "gmail_error" };
    }
  }

  // 2. Fallback to Resend API if configured
  if (EMAIL_FROM && EMAIL_PROVIDER_API_KEY) {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${EMAIL_PROVIDER_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: EMAIL_FROM,
        to: [params.to],
        subject: params.subject,
        html: params.html,
      }),
    });

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      logger.error("Resend email failed", { status: res.status, body: text.slice(0, 200) });
      return { sent: false, reason: `http_${res.status}` };
    }
    return { sent: true, provider: "resend" };
  }

  logger.info("Email service not configured; skipping outbound email", {
    to: params.to,
    subject: params.subject,
  });
  return { sent: false, reason: "not_configured" };
}

export async function sendOwnerAlert(subject: string, html: string) {
  const { OWNER_ALERT_EMAIL } = getEnv();
  if (!OWNER_ALERT_EMAIL) return { sent: false, reason: "no_owner_email" };
  return sendEmail({ to: OWNER_ALERT_EMAIL, subject, html });
}
