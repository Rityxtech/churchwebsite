import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb, hasDatabaseConfigured } from "@/db";
import { users } from "@/db/schema";
import { createPasswordResetOtpChallenge } from "@/lib/auth";
import { hasResendConfigured, sendPasswordResetOtpEmail } from "@/lib/email";
import { checkRateLimit, getClientIp, rateLimitResponse } from "@/lib/rate-limit";

export const OTP_CHALLENGE_COOKIE = "church_pw_otp_challenge";

const ForgotSchema = z.object({
  email: z.string().email("Please enter a valid email address."),
});

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request);
    const rl = checkRateLimit({
      key: `forgot:${ip}`,
      limit: 4,
      windowMs: 15 * 60 * 1000,
    });
    if (!rl.allowed) {
      return rateLimitResponse(
        rl.retryAfterSec,
        "Too many reset code requests. Please wait a few minutes."
      );
    }

    const body = await request.json();
    const parsed = ForgotSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid email address." },
        { status: 400 }
      );
    }

    const email = parsed.data.email.trim().toLowerCase();
    let challengeToken: string | undefined;
    let devOtp: string | undefined;

    if (hasDatabaseConfigured()) {
      const db = getDb();
      const [user] = await db
        .select({
          id: users.id,
          email: users.email,
          passwordHash: users.passwordHash,
          isActive: users.isActive,
        })
        .from(users)
        .where(eq(users.email, email))
        .limit(1);

      if (user && user.isActive) {
        const created = await createPasswordResetOtpChallenge({
          userId: user.id,
          email: user.email,
          pwHashPrefix: user.passwordHash.slice(0, 12),
        });
        challengeToken = created.challengeToken;
        if (hasResendConfigured()) {
          await sendPasswordResetOtpEmail({
            to: user.email,
            otp: created.otp,
          });
        } else if (process.env.NODE_ENV !== "production") {
          devOtp = created.otp;
        }
      }
    }

    const response = NextResponse.json({
      ok: true,
      message:
        "If an account exists for that email address, a 6-digit verification code has been sent.",
      ...(devOtp ? { devOtp } : {}),
    });

    if (challengeToken) {
      response.cookies.set(OTP_CHALLENGE_COOKIE, challengeToken, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 60 * 15,
      });
    }

    return response;
  } catch (err) {
    console.error("Forgot password error:", err);
    return NextResponse.json(
      { error: "Unable to send verification code right now." },
      { status: 500 }
    );
  }
}
