import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  createPasswordResetToken,
  verifyPasswordResetOtpChallenge,
} from "@/lib/auth";
import { OTP_CHALLENGE_COOKIE } from "@/app/api/auth/forgot-password/route";

const VerifyOtpSchema = z.object({
  email: z.string().email("Please enter a valid email address."),
  otp: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Please enter the 6-digit verification code."),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = VerifyOtpSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid verification code." },
        { status: 400 }
      );
    }

    const challengeToken = request.cookies.get(OTP_CHALLENGE_COOKIE)?.value;
    if (!challengeToken) {
      return NextResponse.json(
        { error: "Verification session expired. Please request a new code." },
        { status: 400 }
      );
    }

    const payload = await verifyPasswordResetOtpChallenge(
      challengeToken,
      parsed.data.email,
      parsed.data.otp
    );

    if (!payload) {
      return NextResponse.json(
        { error: "Invalid or expired verification code. Please check and try again." },
        { status: 400 }
      );
    }

    const resetToken = await createPasswordResetToken(payload);
    const response = NextResponse.json({
      ok: true,
      token: resetToken,
    });

    response.cookies.delete(OTP_CHALLENGE_COOKIE);
    return response;
  } catch (err) {
    console.error("Verify OTP error:", err);
    return NextResponse.json(
      { error: "Unable to verify code right now." },
      { status: 500 }
    );
  }
}
