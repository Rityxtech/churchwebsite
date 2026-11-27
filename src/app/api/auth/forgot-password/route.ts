import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb, hasDatabaseConfigured } from "@/db";
import { users } from "@/db/schema";
import { createPasswordResetToken } from "@/lib/auth";

const ForgotSchema = z.object({
  email: z.string().email("Please enter a valid email address."),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = ForgotSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid email address." },
        { status: 400 }
      );
    }

    const email = parsed.data.email.trim().toLowerCase();
    let devResetUrl: string | undefined;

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
        const token = await createPasswordResetToken({
          userId: user.id,
          email: user.email,
          pwHashPrefix: user.passwordHash.slice(0, 12),
        });
        const resetPath = `/ministries/reset-password?token=${encodeURIComponent(token)}`;
        if (process.env.NODE_ENV !== "production") {
          devResetUrl = resetPath;
        }
      }
    }

    return NextResponse.json({
      ok: true,
      message:
        "If an account exists for that email address, password reset instructions have been prepared.",
      ...(devResetUrl ? { devResetUrl } : {}),
    });
  } catch (err) {
    console.error("Forgot password error:", err);
    return NextResponse.json(
      { error: "Unable to process password reset request right now." },
      { status: 500 }
    );
  }
}
