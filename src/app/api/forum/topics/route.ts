import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb, hasDatabaseConfigured } from "@/db";
import { forumTopics } from "@/db/schema";
import { requireSession } from "@/lib/auth";
import { slugify } from "@/lib/forum";

const createTopicSchema = z.object({
  groupId: z.number().int().positive(),
  title: z.string().trim().min(5).max(160),
  body: z.string().trim().min(10).max(6000),
});

const moderateTopicSchema = z.object({
  topicId: z.number().int().positive(),
  action: z.enum(["pin", "unpin", "lock", "unlock", "delete"]),
});

export async function POST(request: Request) {
  try {
    const session = await requireSession();
    if (!hasDatabaseConfigured()) {
      return NextResponse.json(
        { error: "Database is not configured yet. Connect Vercel Postgres to post topics." },
        { status: 503 }
      );
    }

    const body = await request.json();
    const parsed = createTopicSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Title must be at least 5 characters and post body at least 10 characters." },
        { status: 400 }
      );
    }

    const db = getDb();
    const baseSlug = slugify(parsed.data.title) || `topic-${Date.now()}`;
    const slug = `${baseSlug}-${Date.now().toString(36)}`;

    const [created] = await db
      .insert(forumTopics)
      .values({
        groupId: parsed.data.groupId,
        authorId: session.userId,
        authorName: session.name,
        authorRole: session.role,
        title: parsed.data.title,
        slug,
        body: parsed.data.body,
      })
      .returning();

    return NextResponse.json({ topic: created }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json(
        { error: "Please sign in or register to post a topic." },
        { status: 401 }
      );
    }
    console.error("Create topic error:", error);
    return NextResponse.json({ error: "Could not publish topic." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const session = await requireSession(["PASTOR_ADMIN", "COMMUNITY_ADMIN"]);
    if (!hasDatabaseConfigured()) {
      return NextResponse.json({ error: "Database not configured." }, { status: 503 });
    }
    const body = await request.json();
    const parsed = moderateTopicSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid moderation action." }, { status: 400 });
    }

    const db = getDb();
    const { topicId, action } = parsed.data;

    if (action === "delete") {
      await db.delete(forumTopics).where(eq(forumTopics.id, topicId));
    } else if (action === "pin" || action === "unpin") {
      await db
        .update(forumTopics)
        .set({ isPinned: action === "pin" })
        .where(eq(forumTopics.id, topicId));
    } else if (action === "lock" || action === "unlock") {
      await db
        .update(forumTopics)
        .set({ isLocked: action === "lock" })
        .where(eq(forumTopics.id, topicId));
    }

    return NextResponse.json({ ok: true, moderator: session.email });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (error instanceof Error && error.message === "FORBIDDEN") {
      return NextResponse.json({ error: "Moderators only." }, { status: 403 });
    }
    console.error("Moderate topic error:", error);
    return NextResponse.json({ error: "Moderation failed." }, { status: 500 });
  }
}
