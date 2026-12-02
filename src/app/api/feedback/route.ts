import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb, hasDatabaseConfigured } from "@/db";
import { feedbackSubmissions } from "@/db/schema";
import { checkRateLimit, getClientIp, rateLimitResponse } from "@/lib/rate-limit";

const feedbackSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email(),
  feedbackType: z.enum([
    "Bug / Something Wrong",
    "Improvement",
    "Feature Request",
    "Platform Question",
  ]),
  area: z.string().trim().min(2).max(80),
  parishSlug: z.string().trim().max(120).optional().nullable(),
  parishName: z.string().trim().max(160).optional().nullable(),
  pageUrl: z.string().trim().max(300).optional().nullable(),
  message: z.string().trim().min(5).max(2500),
});

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rl = checkRateLimit({
      key: `feedback:${ip}`,
      limit: 6,
      windowMs: 15 * 60 * 1000,
    });
    if (!rl.allowed) {
      return rateLimitResponse(rl.retryAfterSec);
    }

    const body = await request.json();
    const parsed = feedbackSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please fill in your name, email, and feedback message." },
        { status: 400 }
      );
    }

    if (hasDatabaseConfigured()) {
      const db = getDb();
      await db.insert(feedbackSubmissions).values({
        name: parsed.data.name,
        email: parsed.data.email.toLowerCase(),
        feedbackType: parsed.data.feedbackType,
        area: parsed.data.area,
        parishSlug: parsed.data.parishSlug || null,
        parishName: parsed.data.parishName || null,
        pageUrl: parsed.data.pageUrl || null,
        message: parsed.data.message,
      });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Feedback submit error:", error);
    return NextResponse.json(
      { error: "Could not submit feedback right now. Please try again." },
      { status: 500 }
    );
  }
}
