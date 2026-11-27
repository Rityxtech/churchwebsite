import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb, hasDatabaseConfigured } from "@/db";
import { forumGroups } from "@/db/schema";
import { requireSession } from "@/lib/auth";
import { slugify } from "@/lib/forum";

const createGroupSchema = z.object({
  name: z.string().trim().min(3).max(90),
  description: z.string().trim().min(5).max(300),
  rules: z.string().trim().min(5).max(2000),
  schedule: z.string().trim().max(100).optional(),
  imageUrl: z.string().trim().url().optional().or(z.literal("")),
});

const updateGroupSchema = z.object({
  id: z.number().int().positive(),
  rules: z.string().trim().min(5).max(2000),
  description: z.string().trim().min(5).max(300).optional(),
});

export async function POST(request: Request) {
  try {
    const session = await requireSession(["PASTOR_ADMIN", "COMMUNITY_ADMIN"]);
    if (!hasDatabaseConfigured()) {
      return NextResponse.json(
        { error: "Database is not configured yet." },
        { status: 503 }
      );
    }

    const body = await request.json();
    const parsed = createGroupSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please provide group name, description, and rules." },
        { status: 400 }
      );
    }

    const db = getDb();
    const baseSlug = slugify(parsed.data.name) || `group-${Date.now()}`;
    const existing = await db
      .select({ id: forumGroups.id })
      .from(forumGroups)
      .where(eq(forumGroups.slug, baseSlug))
      .limit(1);

    const slug = existing.length > 0 ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

    const [created] = await db
      .insert(forumGroups)
      .values({
        name: parsed.data.name,
        slug,
        description: parsed.data.description,
        rules: parsed.data.rules,
        schedule: parsed.data.schedule || null,
        imageUrl: parsed.data.imageUrl || null,
        createdById: session.userId,
      })
      .returning();

    return NextResponse.json({ group: created }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Please sign in first." }, { status: 401 });
    }
    if (error instanceof Error && error.message === "FORBIDDEN") {
      return NextResponse.json(
        { error: "Only Community Admins or Senior Pastors can create groups." },
        { status: 403 }
      );
    }
    console.error("Create group error:", error);
    return NextResponse.json({ error: "Could not create group." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    await requireSession(["PASTOR_ADMIN", "COMMUNITY_ADMIN"]);
    if (!hasDatabaseConfigured()) {
      return NextResponse.json({ error: "Database not configured." }, { status: 503 });
    }
    const body = await request.json();
    const parsed = updateGroupSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid group update." }, { status: 400 });
    }

    const db = getDb();
    await db
      .update(forumGroups)
      .set({
        rules: parsed.data.rules,
        ...(parsed.data.description ? { description: parsed.data.description } : {}),
      })
      .where(eq(forumGroups.id, parsed.data.id));

    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (error instanceof Error && error.message === "FORBIDDEN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    console.error("Update group error:", error);
    return NextResponse.json({ error: "Could not update group." }, { status: 500 });
  }
}
