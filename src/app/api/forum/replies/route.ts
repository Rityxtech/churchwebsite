import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb, hasDatabaseConfigured } from "@/db";
import { forumReplies, forumTopics } from "@/db/schema";
import { requireSession } from "@/lib/auth";

const createReplySchema = z.object({
  topicId: z.number().int().positive(),
  body: z.string().trim().min(2).max(4000),
});

export async function POST(request: Request) {
  try {
    const session = await requireSession();
    if (!hasDatabaseConfigured()) {
      return NextResponse.json(
        { error: "Database is not configured yet. Connect Vercel Postgres to post replies." },
        { status: 503 }
      );
    }

    const body = await request.json();
    const parsed = createReplySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Reply must be at least 2 characters." },
        { status: 400 }
      );
    }

    const db = getDb();
    const [topic] = await db
      .select()
      .from(forumTopics)
      .where(eq(forumTopics.id, parsed.data.topicId))
      .limit(1);

    if (!topic) {
      return NextResponse.json({ error: "Topic not found." }, { status: 404 });
    }

    if (topic.isLocked) {
      return NextResponse.json(
        { error: "This topic has been locked by a Community Admin." },
        { status: 403 }
      );
    }

    const [created] = await db
      .insert(forumReplies)
      .values({
        topicId: parsed.data.topicId,
        authorId: session.userId,
        authorName: session.name,
        authorRole: session.role,
        body: parsed.data.body,
      })
      .returning();

    return NextResponse.json({ reply: created }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json(
        { error: "Please sign in or register to reply." },
        { status: 401 }
      );
    }
    console.error("Create reply error:", error);
    return NextResponse.json({ error: "Could not post reply." }, { status: 500 });
  }
}
