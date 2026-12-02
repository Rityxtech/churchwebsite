import { desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb, hasDatabaseConfigured } from "@/db";
import { reels } from "@/db/schema";
import { requireSession } from "@/lib/auth";

const createReelSchema = z.object({
  title: z.string().trim().min(2).max(160),
  speaker: z.string().trim().max(120).optional().nullable(),
  caption: z.string().trim().max(500).optional().nullable(),
  parishSlug: z.string().trim().max(120).optional().nullable(),
  bunnyVideoId: z.string().trim().max(120).optional().nullable(),
  hlsUrl: z.string().trim().url(),
  thumbnailUrl: z.string().trim().url().optional().nullable(),
  durationSec: z.number().int().positive().max(600).optional().nullable(),
});

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const parishSlug = searchParams.get("parish")?.trim() || "";
    const limitParam = Number(searchParams.get("limit") || 20);
    const limit = Number.isFinite(limitParam)
      ? Math.min(Math.max(limitParam, 1), 50)
      : 20;

    if (!hasDatabaseConfigured()) {
      return NextResponse.json({ reels: [] });
    }

    const db = getDb();
    const rows = await db
      .select()
      .from(reels)
      .where(
        parishSlug
          ? eq(reels.parishSlug, parishSlug)
          : eq(reels.isPublished, true)
      )
      .orderBy(desc(reels.createdAt))
      .limit(limit);

    return NextResponse.json({
      reels: rows.filter((r) => r.isPublished),
    });
  } catch (error) {
    console.error("GET /api/reels error:", error);
    return NextResponse.json({ reels: [] });
  }
}

export async function POST(request: Request) {
  try {
    await requireSession(["PASTOR_ADMIN", "CHURCH_WORKER"]);
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!hasDatabaseConfigured()) {
    return NextResponse.json(
      { error: "Database is not configured." },
      { status: 503 }
    );
  }

  try {
    const body = await request.json();
    const parsed = createReelSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid reel payload.", issues: parsed.error.issues },
        { status: 400 }
      );
    }

    const db = getDb();
    const [created] = await db
      .insert(reels)
      .values({
        title: parsed.data.title,
        speaker: parsed.data.speaker || null,
        caption: parsed.data.caption || null,
        parishSlug: parsed.data.parishSlug || null,
        bunnyVideoId: parsed.data.bunnyVideoId || null,
        hlsUrl: parsed.data.hlsUrl,
        thumbnailUrl: parsed.data.thumbnailUrl || null,
        durationSec: parsed.data.durationSec ?? null,
      })
      .returning();

    return NextResponse.json({ reel: created }, { status: 201 });
  } catch (error) {
    console.error("POST /api/reels error:", error);
    return NextResponse.json(
      { error: "Could not publish reel." },
      { status: 500 }
    );
  }
}
