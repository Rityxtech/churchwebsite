import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb, hasDatabaseConfigured } from "@/db";
import { contactRequests } from "@/db/schema";
import { checkRateLimit, getClientIp, rateLimitResponse } from "@/lib/rate-limit";

const contactSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email(),
  phone: z.string().trim().max(40).optional(),
  subject: z.string().trim().min(2).max(120),
  message: z.string().trim().min(5).max(2000),
  parishSlug: z.string().trim().max(120).optional().nullable(),
  parishName: z.string().trim().max(160).optional().nullable(),
  isPrayerRequest: z.boolean().optional(),
});

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rl = checkRateLimit({
      key: `contact:${ip}`,
      limit: 6,
      windowMs: 15 * 60 * 1000,
    });
    if (!rl.allowed) {
      return rateLimitResponse(rl.retryAfterSec);
    }

    const body = await request.json();
    const parsed = contactSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please fill in all required fields." },
        { status: 400 }
      );
    }

    if (hasDatabaseConfigured()) {
      const db = getDb();
      await db.insert(contactRequests).values({
        name: parsed.data.name,
        email: parsed.data.email.toLowerCase(),
        phone: parsed.data.phone || null,
        subject: parsed.data.subject,
        message: parsed.data.message,
        parishSlug: parsed.data.parishSlug || null,
        parishName: parsed.data.parishName || null,
        isPrayerRequest: Boolean(parsed.data.isPrayerRequest),
      });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Contact submit error:", error);
    return NextResponse.json(
      { error: "Could not submit your message." },
      { status: 500 }
    );
  }
}
