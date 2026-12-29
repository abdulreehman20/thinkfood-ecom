import { Resend } from "resend";

const SUBJECT: Record<string, string> = {
  "sign-in": "Your ThinkFood sign-in code",
  "email-verification": "Verify your ThinkFood email",
  "forget-password": "Reset your ThinkFood password",
  "change-email": "Confirm your new ThinkFood email",
};

const OTP_COPY: Record<string, { heading: string; intro: string }> = {
  "sign-in": {
    heading: "Your sign-in code",
    intro: "Use this code to sign in to ThinkFood.",
  },
  "email-verification": {
    heading: "Verify your email",
    intro:
      "Use this code on the signup screen to finish creating your ThinkFood account.",
  },
  "forget-password": {
    heading: "Reset your password",
    intro: "Use this code to reset your ThinkFood password.",
  },
  "change-email": {
    heading: "Confirm your new email",
    intro: "Use this code to confirm your new ThinkFood email address.",
  },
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

function emailShell(rows: string) {
  const appUrl = (
    process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"
  ).replace(/\/$/, "");
  const logoUrl = escapeHtml(`${appUrl}/think.png`);

  return `<!DOCTYPE html>
<html lang="en">
  <body style="margin:0;padding:0;background:#f4f4f5;font-family:Arial,Helvetica,sans-serif;color:#0B0B0B;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f4f5;padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#ffffff;border-radius:24px;overflow:hidden;">
            <tr>
              <td style="background:#0B0B0B;padding:22px 28px;text-align:center;">
                <img src="${logoUrl}" alt="" width="36" height="36" style="display:inline-block;vertical-align:middle;border:0;" />
                <span style="display:inline-block;vertical-align:middle;margin-left:8px;font-size:22px;font-weight:800;letter-spacing:-0.03em;color:#ffffff;">Think<span style="color:#FFE600;">Food</span></span>
              </td>
            </tr>
            ${rows}
            <tr>
              <td style="background:#0B0B0B;padding:16px 28px;text-align:center;">
                <p style="margin:0;font-size:12px;color:#d1d5db;">Thanks,<br />The ThinkFood team</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

function otpEmailHtml(type: string, otp: string) {
  const copy = OTP_COPY[type] ?? {
    heading: "Your verification code",
    intro: "Use this code to continue with ThinkFood.",
  };
  const code = escapeHtml(otp);

  return emailShell(`
            <tr>
              <td style="padding:32px 28px 8px;text-align:center;">
                <p style="margin:0 0 8px;font-size:12px;font-weight:700;letter-spacing:0.16em;text-transform:uppercase;color:#6b7280;">ThinkFood</p>
                <h1 style="margin:0;font-size:28px;line-height:1.2;font-weight:800;color:#0B0B0B;">${escapeHtml(copy.heading)}</h1>
                <p style="margin:14px 0 0;font-size:15px;line-height:1.6;color:#4b5563;">${escapeHtml(copy.intro)}</p>
              </td>
            </tr>
            <tr>
              <td style="padding:24px 28px 8px;text-align:center;">
                <p style="margin:0 0 10px;font-size:13px;color:#6b7280;">Your code</p>
                <div style="display:inline-block;background:#FFE600;color:#0B0B0B;border-radius:16px;padding:16px 22px 16px 28px;font-size:32px;line-height:1;font-weight:800;letter-spacing:0.28em;">${code}</div>
                <p style="margin:16px 0 0;font-size:13px;line-height:1.5;color:#6b7280;">This code expires in 5 minutes.</p>
              </td>
            </tr>
            <tr>
              <td style="padding:20px 28px 28px;text-align:center;">
                <p style="margin:0;font-size:13px;line-height:1.6;color:#6b7280;">If you did not request this code, you can ignore this email. ThinkFood will never ask you to share it.</p>
              </td>
            </tr>`);
}

function resetPasswordEmailHtml(name: string, url: string) {
  return emailShell(`
            <tr>
              <td style="padding:32px 28px 8px;text-align:center;">
                <p style="margin:0 0 8px;font-size:12px;font-weight:700;letter-spacing:0.16em;text-transform:uppercase;color:#6b7280;">ThinkFood</p>
                <h1 style="margin:0;font-size:28px;line-height:1.2;font-weight:800;color:#0B0B0B;">Reset your password</h1>
                <p style="margin:14px 0 0;font-size:15px;line-height:1.6;color:#4b5563;">Hi ${name}, we received a request to reset your ThinkFood password. Use the button below to choose a new one.</p>
              </td>
            </tr>
            <tr>
              <td style="padding:24px 28px 8px;text-align:center;">
                <a href="${url}" style="display:inline-block;background:#FFE600;color:#0B0B0B;border-radius:16px;padding:16px 28px;font-size:16px;line-height:1;font-weight:800;text-decoration:none;">Reset password</a>
                <p style="margin:16px 0 0;font-size:13px;line-height:1.5;color:#6b7280;">This link expires in 1 hour.</p>
              </td>
            </tr>
            <tr>
              <td style="padding:20px 28px 28px;text-align:center;">
                <p style="margin:0 0 10px;font-size:13px;line-height:1.6;color:#6b7280;">If the button does not work, copy and paste this URL into your browser:</p>
                <p style="margin:0 0 16px;font-size:12px;line-height:1.6;word-break:break-all;"><a href="${url}" style="color:#0B0B0B;">${url}</a></p>
                <p style="margin:0;font-size:13px;line-height:1.6;color:#6b7280;">If you did not ask for this, you can ignore this email. ThinkFood will never ask you to share this link.</p>
              </td>
            </tr>`);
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
      html: otpEmailHtml(input.type, input.otp),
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
      html: resetPasswordEmailHtml(name, url),
    },
    { idempotencyKey: `reset/${input.email}/${input.url}` },
  );

  if (error) {
    throw new Error(error.message);
  }
}
