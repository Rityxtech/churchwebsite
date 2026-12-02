import { churchConfig } from "@/config/church.config";

export function hasResendConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY);
}

export async function sendEmail({
  to,
  subject,
  html,
  text,
}: {
  to: string;
  subject: string;
  html: string;
  text?: string;
}): Promise<{ ok: boolean; id?: string; skipped?: boolean }> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return { ok: false, skipped: true };
  }

  const from =
    process.env.RESEND_FROM_EMAIL ||
    `${churchConfig.identity.shortName} <noreply@rccgconnect.org>`;

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [to],
      subject,
      html,
      ...(text ? { text } : {}),
    }),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`Resend error (${res.status}): ${body}`);
  }

  const data = (await res.json()) as { id?: string };
  return { ok: true, id: data.id };
}

export async function sendPasswordResetOtpEmail({
  to,
  otp,
}: {
  to: string;
  otp: string;
}) {
  const brand = churchConfig.identity.name;
  return sendEmail({
    to,
    subject: `${otp} is your ${brand} verification code`,
    text: `Your ${brand} password reset verification code is ${otp}. It expires in 15 minutes. If you did not request this, you can safely ignore this email.`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; border: 1px solid #e5e7eb; border-radius: 12px;">
        <p style="font-size: 12px; letter-spacing: 0.14em; text-transform: uppercase; color: #b45309; font-weight: bold; margin: 0 0 8px;">
          ${brand}
        </p>
        <h2 style="margin: 0 0 12px; color: #111c30; font-size: 20px;">Password Reset Verification Code</h2>
        <p style="color: #4b5563; font-size: 14px; line-height: 1.5; margin: 0 0 20px;">
          Enter the 6-digit code below to reset your password. This code expires in 15 minutes.
        </p>
        <div style="background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 8px; padding: 16px; text-align: center; font-size: 28px; font-weight: bold; letter-spacing: 0.25em; color: #111c30;">
          ${otp}
        </div>
        <p style="color: #6b7280; font-size: 12px; margin: 20px 0 0;">
          If you did not request a password reset, you can safely ignore this message.
        </p>
      </div>
    `,
  });
}

export async function sendSignupVerificationOtpEmail({
  to,
  name,
  otp,
}: {
  to: string;
  name: string;
  otp: string;
}) {
  const brand = churchConfig.identity.name;
  return sendEmail({
    to,
    subject: `${otp} — Verify your ${brand} email`,
    text: `Welcome to ${brand}, ${name}! Your 6-digit email verification code is ${otp}. It expires in 15 minutes.`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; border: 1px solid #e5e7eb; border-radius: 12px;">
        <p style="font-size: 12px; letter-spacing: 0.14em; text-transform: uppercase; color: #b45309; font-weight: bold; margin: 0 0 8px;">
          ${brand}
        </p>
        <h2 style="margin: 0 0 12px; color: #111c30; font-size: 20px;">Verify Your Email Address</h2>
        <p style="color: #4b5563; font-size: 14px; line-height: 1.5; margin: 0 0 20px;">
          Hello ${name}, enter the 6-digit verification code below to activate your member account. This code expires in 15 minutes.
        </p>
        <div style="background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 8px; padding: 16px; text-align: center; font-size: 28px; font-weight: bold; letter-spacing: 0.25em; color: #111c30;">
          ${otp}
        </div>
        <p style="color: #6b7280; font-size: 12px; margin: 20px 0 0;">
          If you did not create an account, you can safely ignore this email.
        </p>
      </div>
    `,
  });
}
