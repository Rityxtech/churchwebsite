import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb, hasDatabaseConfigured } from "@/db";
import { users } from "@/db/schema";
import { hashPassword, verifyPasswordResetToken } from "@/lib/auth";

const ResetSchema = z.object({
  token: z.string().min(10, "Reset token is missing or invalid."),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .max(128, "Password is too long."),
});

export async function POST(request: NextRequest) {
  try {
    if (!hasDatabaseConfigured()) {
      return NextResponse.json(
        { error: "Database is not configured on this environment." },
        { status: 503 }
      );
    }

    const db = getDb();

    const body = await request.json();
    const parsed = ResetSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid reset request." },
        { status: 400 }
      );
    }

    const payload = await verifyPasswordResetToken(parsed.data.token);
    if (!payload) {
      return NextResponse.json(
        { error: "This reset link has expired or is invalid. Please request a new one." },
        { status: 400 }
      );
    }

    const [user] = await db
      .select({
        id: users.id,
        email: users.email,
        passwordHash: users.passwordHash,
        isActive: users.isActive,
      })
      .from(users)
      .where(eq(users.id, payload.userId))
      .limit(1);

    if (
      !user ||
      !user.isActive ||
      user.email !== payload.email ||
      user.passwordHash.slice(0, 12) !== payload.pwHashPrefix
    ) {
      return NextResponse.json(
        { error: "This reset link has already been used or is no longer valid." },
        { status: 400 }
      );
    }

    const newHash = await hashPassword(parsed.data.password);
    await db
      .update(users)
      .set({ passwordHash: newHash })
      .where(eq(users.id, user.id));

    return NextResponse.json({
      ok: true,
      message: "Your password has been updated. You can now sign in.",
    });
  } catch (err) {
    console.error("Reset password error:", err);
    return NextResponse.json(
      { error: "Unable to reset password right now." },
      { status: 500 }
    );
  }
}
