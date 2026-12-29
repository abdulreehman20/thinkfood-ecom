import { Resend } from "resend";

const SUBJECT: Record<string, string> = {
  "sign-in": "Your ThinkFood sign-in code",
  "email-verification": "Verify your ThinkFood email",
  "forget-password": "Reset your ThinkFood password",
  "change-email": "Confirm your new ThinkFood email",
};

function resendClient() {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("Email sending is not configured. Set RESEND_API_KEY.");
  }
  const from = process.env.RESEND_FROM_EMAIL?.trim();
  if (!from) {
    throw new Error("Email sending is not configured. Set RESEND_FROM_EMAIL.");
  }
  return { resend: new Resend(apiKey), from };
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export async function sendOtpEmail(input: {
  email: string;
  otp: string;
  type: string;
}) {
  const { resend, from } = resendClient();
  const subject = SUBJECT[input.type] ?? "Your ThinkFood verification code";

  const { error } = await resend.emails.send(
    {
      from,
      to: [input.email],
      subject,
      html: `<p>Your ThinkFood verification code is <strong>${escapeHtml(input.otp)}</strong>.</p><p>This code expires in 5 minutes.</p>`,
    },
    { idempotencyKey: `otp/${input.type}/${input.email}/${input.otp}` },
  );

  if (error) {
    throw new Error(error.message);
  }
}

export async function sendResetPasswordEmail(input: {
  email: string;
  url: string;
  name?: string | null;
}) {
  const { resend, from } = resendClient();
  const name = escapeHtml(input.name?.trim() || "there");
  const url = escapeHtml(input.url);

  const { error } = await resend.emails.send(
    {
      from,
      to: [input.email],
      subject: "Reset your ThinkFood password",
      html: `<p>Hi ${name},</p><p>We received a request to reset your ThinkFood password. Click the button below to choose a new one. This link expires in 1 hour.</p><p><a href="${url}" style="display:inline-block;padding:12px 20px;background:#111;color:#fff;text-decoration:none;border-radius:999px;font-weight:700">Reset password</a></p><p>If the button does not work, copy and paste this URL into your browser:</p><p><a href="${url}">${url}</a></p><p>If you did not ask for this, you can ignore this email.</p>`,
    },
    { idempotencyKey: `reset/${input.email}/${input.url}` },
  );

  if (error) {
    throw new Error(error.message);
  }
}
