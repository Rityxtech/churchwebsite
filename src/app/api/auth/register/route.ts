import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb, hasDatabaseConfigured } from "@/db";
import { users } from "@/db/schema";
import {
  createSessionToken,
  createSignupOtpChallenge,
  hashPassword,
  setSessionCookie,
  verifySignupOtpChallenge,
} from "@/lib/auth";
import { hasResendConfigured, sendSignupVerificationOtpEmail } from "@/lib/email";
import { checkRateLimit, getClientIp, rateLimitResponse } from "@/lib/rate-limit";

export const SIGNUP_OTP_COOKIE = "church_signup_otp_challenge";

const startRegisterSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email(),
  password: z.string().min(8).max(128),
});

const verifyRegisterSchema = z.object({
  email: z.string().trim().email(),
  otp: z.string().trim().regex(/^\d{6}$/, "Enter the 6-digit verification code."),
  challengeToken: z.string().min(10).optional(),
});

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request);
    const rl = checkRateLimit({
      key: `register:${ip}`,
      limit: 6,
      windowMs: 15 * 60 * 1000,
    });
    if (!rl.allowed) {
      return rateLimitResponse(
        rl.retryAfterSec,
        "Too many registration attempts. Please wait a few minutes."
      );
    }

    if (!hasDatabaseConfigured()) {
      return NextResponse.json(
        { error: "Database is not configured yet." },
        { status: 503 }
      );
    }

    const body = await request.json();
    const db = getDb();

    // Step 2: Verify 6-digit email OTP and create account
    if (typeof body?.otp === "string") {
      const parsedVerify = verifyRegisterSchema.safeParse(body);
      if (!parsedVerify.success) {
        return NextResponse.json(
          { error: parsedVerify.error.issues[0]?.message || "Invalid verification code." },
          { status: 400 }
        );
      }

      const tokenToVerify =
        parsedVerify.data.challengeToken ||
        request.cookies.get(SIGNUP_OTP_COOKIE)?.value;

      if (!tokenToVerify) {
        return NextResponse.json(
          { error: "Verification session expired. Please request a new code." },
          { status: 400 }
        );
      }

      const verified = await verifySignupOtpChallenge(
        tokenToVerify,
        parsedVerify.data.email,
        parsedVerify.data.otp
      );

      if (!verified) {
        return NextResponse.json(
          { error: "Incorrect or expired verification code." },
          { status: 400 }
        );
      }

      const existing = await db
        .select({ id: users.id })
        .from(users)
        .where(eq(users.email, verified.email))
        .limit(1);

      if (existing.length > 0) {
        return NextResponse.json(
          { error: "An account with this email already exists. Please sign in." },
          { status: 409 }
        );
      }

      const [created] = await db
        .insert(users)
        .values({
          name: verified.name,
          email: verified.email,
          passwordHash: verified.passwordHash,
          role: "MEMBER",
          isActive: true,
        })
        .returning();

      const sessionPayload = {
        userId: created.id,
        email: created.email,
        name: created.name,
        role: "MEMBER" as const,
      };
      await setSessionCookie(sessionPayload);
      const token = await createSessionToken(sessionPayload);

      const response = NextResponse.json(
        {
          token,
          user: {
            id: created.id,
            name: created.name,
            email: created.email,
            role: "MEMBER",
          },
        },
        { status: 201 }
      );
      response.cookies.delete(SIGNUP_OTP_COOKIE);
      return response;
    }

    // Step 1: Validate registration fields and send 6-digit email OTP
    const parsed = startRegisterSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            "Provide your name, a valid email, and a password of at least 8 characters.",
        },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const existing = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (existing.length > 0) {
      return NextResponse.json(
        { error: "An account with this email already exists. Please sign in." },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(parsed.data.password);
    const { otp, challengeToken } = await createSignupOtpChallenge({
      name: parsed.data.name,
      email,
      passwordHash,
    });

    let devOtp: string | undefined;
    if (hasResendConfigured()) {
      await sendSignupVerificationOtpEmail({
        to: email,
        name: parsed.data.name,
        otp,
      });
    } else if (process.env.NODE_ENV !== "production") {
      devOtp = otp;
    }

    const response = NextResponse.json({
      requiresVerification: true,
      challengeToken,
      message: "We sent a 6-digit verification code to your email.",
      ...(devOtp ? { devOtp } : {}),
    });

    response.cookies.set(SIGNUP_OTP_COOKIE, challengeToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 15,
    });

    return response;
  } catch (error) {
    console.error("Register error:", error);
    return NextResponse.json({ error: "Registration failed." }, { status: 500 });
  }
}
