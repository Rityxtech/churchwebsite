import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { churchConfig } from "@/config/church.config";
import { getDb, hasDatabaseConfigured } from "@/db";
import { donations } from "@/db/schema";
import { initializePaystackTransaction } from "@/lib/paystack";
import { checkRateLimit, getClientIp, rateLimitResponse } from "@/lib/rate-limit";

const initializeSchema = z.object({
  donorName: z.string().trim().min(2).max(120),
  donorEmail: z.string().trim().email(),
  amount: z.number().positive().max(100_000_000),
  category: z.string().trim().min(2).max(80),
  parishSlug: z.string().trim().max(120).optional().nullable(),
  parishName: z.string().trim().max(160).optional().nullable(),
  note: z.string().trim().max(300).optional(),
});

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rl = checkRateLimit({
      key: `paystack-init:${ip}`,
      limit: 10,
      windowMs: 10 * 60 * 1000,
    });
    if (!rl.allowed) {
      return rateLimitResponse(rl.retryAfterSec);
    }

    const body = await request.json();
    const parsed = initializeSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid donation details. Please check amount and email." },
        { status: 400 }
      );
    }

    const { donorName, donorEmail, amount, category, parishSlug, parishName, note } =
      parsed.data;
    const currency = churchConfig.paystack.currency;
    const amountSubunit = Math.round(amount * 100);
    const reference = `CH-${Date.now()}-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;

    const siteUrl =
      process.env.NEXT_PUBLIC_SITE_URL ||
      new URL(request.url).origin;
    const callbackUrl = `${siteUrl}/give/callback?reference=${encodeURIComponent(reference)}`;

    if (hasDatabaseConfigured()) {
      const db = getDb();
      await db.insert(donations).values({
        reference,
        donorName,
        donorEmail: donorEmail.toLowerCase(),
        amountSubunit,
        currency,
        category,
        parishSlug: parishSlug || null,
        parishName: parishName || null,
        note: note || null,
        status: "pending",
      });
    }

    const paystackResult = await initializePaystackTransaction({
      email: donorEmail,
      amountSubunit,
      currency,
      reference,
      callbackUrl,
      metadata: {
        donorName,
        category,
        parishSlug: parishSlug || "",
        parishName: parishName || "",
        note: note || "",
        church: churchConfig.identity.name,
      },
    });

    return NextResponse.json({
      authorizationUrl: paystackResult.authorizationUrl,
      reference: paystackResult.reference,
    });
  } catch (error) {
    console.error("Paystack initialize error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Could not start Paystack payment.",
      },
      { status: 500 }
    );
  }
}
