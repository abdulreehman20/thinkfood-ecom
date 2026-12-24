import { Resend } from "resend";

const SUBJECT: Record<string, string> = {
  "sign-in": "Your ThinkFood sign-in code",
  "email-verification": "Verify your ThinkFood email",
  "forget-password": "Reset your ThinkFood password",
  "change-email": "Confirm your new ThinkFood email",
};

export async function sendOtpEmail(input: {
  email: string;
  otp: string;
  type: string;
}) {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("Email sending is not configured. Set RESEND_API_KEY.");
  }

  const from = process.env.RESEND_FROM_EMAIL?.trim();
  if (!from) {
    throw new Error("Email sending is not configured. Set RESEND_FROM_EMAIL.");
  }

  const resend = new Resend(apiKey);
  const subject = SUBJECT[input.type] ?? "Your ThinkFood verification code";

  const { error } = await resend.emails.send(
    {
      from,
      to: [input.email],
      subject,
      html: `<p>Your ThinkFood verification code is <strong>${input.otp}</strong>.</p><p>This code expires in 5 minutes.</p>`,
    },
    { idempotencyKey: `otp/${input.type}/${input.email}/${input.otp}` },
  );

  if (error) {
    throw new Error(error.message);
  }
}
