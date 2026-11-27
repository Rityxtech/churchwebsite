import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { z } from "zod";
import { getDb, hasDatabaseConfigured } from "@/db";
import {
  auditLogs,
  bankAccounts,
  churchServices,
  contactRequests,
  donations,
  mediaItems,
  messages,
  sermons,
  users,
} from "@/db/schema";
import { hashPassword, requireSession } from "@/lib/auth";
import { recordAuditLog } from "@/lib/audit";

const RESOURCE_TYPES = [
  "sermon",
  "media",
  "service",
  "message",
  "bankAccount",
  "staff",
] as const;

export async function GET() {
  try {
    const session = await requireSession(["PASTOR_ADMIN", "CHURCH_WORKER"]);
    if (!hasDatabaseConfigured()) {
      return NextResponse.json({
        configured: false,
        session,
        sermons: [],
        mediaItems: [],
        services: [],
        messages: [],
        bankAccounts: [],
        donations: [],
        contactRequests: [],
        staff: [],
        auditLogs: [],
      });
    }

    const db = getDb();
    const [
      sermonRows,
      mediaRows,
      serviceRows,
      messageRows,
      bankRows,
      donationRows,
      contactRows,
    ] = await Promise.all([
      db.select().from(sermons).orderBy(desc(sermons.preachedAt)),
      db.select().from(mediaItems).orderBy(desc(mediaItems.createdAt)),
      db.select().from(churchServices).orderBy(desc(churchServices.createdAt)),
      db.select().from(messages).orderBy(desc(messages.createdAt)),
      db.select().from(bankAccounts).orderBy(desc(bankAccounts.updatedAt)),
      db.select().from(donations).orderBy(desc(donations.createdAt)).limit(100),
      db.select().from(contactRequests).orderBy(desc(contactRequests.createdAt)).limit(50),
    ]);

    let staffRows: { id: number; name: string; email: string; role: string; isActive: boolean; createdAt: Date }[] = [];
    let auditRows: typeof auditLogs.$inferSelect[] = [];

    if (session.role === "PASTOR_ADMIN") {
      staffRows = await db
        .select({
          id: users.id,
          name: users.name,
          email: users.email,
          role: users.role,
          isActive: users.isActive,
          createdAt: users.createdAt,
        })
        .from(users)
        .orderBy(desc(users.createdAt));

      auditRows = await db
        .select()
        .from(auditLogs)
        .orderBy(desc(auditLogs.createdAt))
        .limit(50);
    }

    return NextResponse.json({
      configured: true,
      session,
      sermons: sermonRows,
      mediaItems: mediaRows,
      services: serviceRows,
      messages: messageRows,
      bankAccounts: bankRows,
      donations: donationRows,
      contactRequests: contactRows,
      staff: staffRows,
      auditLogs: auditRows,
    });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("Admin GET error:", error);
    return NextResponse.json({ error: "Failed to load data" }, { status: 500 });
  }
}

const createPayloadSchema = z.discriminatedUnion("resource", [
  z.object({
    resource: z.literal("sermon"),
    title: z.string().trim().min(2),
    preacher: z.string().trim().min(2),
    series: z.string().trim().optional(),
    description: z.string().trim().min(2),
    videoUrl: z.string().trim().optional(),
    audioUrl: z.string().trim().optional(),
    thumbnailUrl: z.string().trim().optional(),
  }),
  z.object({
    resource: z.literal("media"),
    title: z.string().trim().min(2),
    mediaType: z.enum(["image", "video"]),
    url: z.string().trim().url(),
    caption: z.string().trim().optional(),
    album: z.string().trim().optional(),
  }),
  z.object({
    resource: z.literal("service"),
    name: z.string().trim().min(2),
    dayOfWeek: z.string().trim().min(2),
    timeRange: z.string().trim().min(2),
    location: z.string().trim().min(2),
    description: z.string().trim().min(2),
    isSpecialEvent: z.boolean().optional(),
  }),
  z.object({
    resource: z.literal("message"),
    title: z.string().trim().min(2),
    author: z.string().trim().min(2),
    body: z.string().trim().min(2),
    category: z.enum(["announcement", "devotional", "pastoral_letter"]),
    coverImage: z.string().trim().optional(),
  }),
  z.object({
    resource: z.literal("bankAccount"),
    bankName: z.string().trim().min(2),
    accountName: z.string().trim().min(2),
    accountNumber: z.string().trim().min(5).max(34),
    currency: z.string().trim().min(3).max(6),
    purpose: z.string().trim().min(2),
    sortCodeOrSwift: z.string().trim().optional(),
  }),
  z.object({
    resource: z.literal("staff"),
    name: z.string().trim().min(2),
    email: z.string().trim().email(),
    password: z.string().min(8),
    role: z.enum(["PASTOR_ADMIN", "CHURCH_WORKER", "COMMUNITY_ADMIN", "MEMBER"]),
  }),
]);

export async function POST(request: Request) {
  try {
    const session = await requireSession(["PASTOR_ADMIN", "CHURCH_WORKER"]);
    const body = await request.json();
    const parsed = createPayloadSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid fields provided.", issues: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const db = getDb();
    const data = parsed.data;

    if (data.resource === "bankAccount" || data.resource === "staff") {
      if (session.role !== "PASTOR_ADMIN") {
        return NextResponse.json(
          { error: "Only Senior Pastors (PASTOR_ADMIN) can manage bank accounts or staff." },
          { status: 403 }
        );
      }
    }

    switch (data.resource) {
      case "sermon": {
        const [created] = await db
          .insert(sermons)
          .values({
            title: data.title,
            preacher: data.preacher,
            series: data.series || null,
            description: data.description,
            videoUrl: data.videoUrl || null,
            audioUrl: data.audioUrl || null,
            thumbnailUrl: data.thumbnailUrl || null,
            createdById: session.userId,
          })
          .returning();
        return NextResponse.json({ item: created }, { status: 201 });
      }
      case "media": {
        const [created] = await db
          .insert(mediaItems)
          .values({
            title: data.title,
            mediaType: data.mediaType,
            url: data.url,
            caption: data.caption || null,
            album: data.album || "General",
            createdById: session.userId,
          })
          .returning();
        return NextResponse.json({ item: created }, { status: 201 });
      }
      case "service": {
        const [created] = await db
          .insert(churchServices)
          .values({
            name: data.name,
            dayOfWeek: data.dayOfWeek,
            timeRange: data.timeRange,
            location: data.location,
            description: data.description,
            isSpecialEvent: Boolean(data.isSpecialEvent),
          })
          .returning();
        return NextResponse.json({ item: created }, { status: 201 });
      }
      case "message": {
        const [created] = await db
          .insert(messages)
          .values({
            title: data.title,
            author: data.author,
            body: data.body,
            category: data.category,
            coverImage: data.coverImage || null,
            createdById: session.userId,
          })
          .returning();
        return NextResponse.json({ item: created }, { status: 201 });
      }
      case "bankAccount": {
        const [created] = await db
          .insert(bankAccounts)
          .values({
            bankName: data.bankName,
            accountName: data.accountName,
            accountNumber: data.accountNumber,
            currency: data.currency.toUpperCase(),
            purpose: data.purpose,
            sortCodeOrSwift: data.sortCodeOrSwift || null,
          })
          .returning();
        await recordAuditLog({
          userId: session.userId,
          userEmail: session.email,
          action: "CREATE_BANK_ACCOUNT",
          targetTable: "bank_accounts",
          targetId: created.id,
          details: `${data.bankName} - ${data.accountNumber}`,
        });
        return NextResponse.json({ item: created }, { status: 201 });
      }
      case "staff": {
        const passwordHash = await hashPassword(data.password);
        const [created] = await db
          .insert(users)
          .values({
            name: data.name,
            email: data.email.toLowerCase(),
            passwordHash,
            role: data.role,
          })
          .returning({
            id: users.id,
            name: users.name,
            email: users.email,
            role: users.role,
            isActive: users.isActive,
          });
        await recordAuditLog({
          userId: session.userId,
          userEmail: session.email,
          action: "CREATE_STAFF",
          targetTable: "users",
          targetId: created.id,
          details: `${created.email} (${created.role})`,
        });
        return NextResponse.json({ item: created }, { status: 201 });
      }
    }
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("Admin POST error:", error);
    return NextResponse.json({ error: "Failed to save item" }, { status: 500 });
  }
}

const deleteSchema = z.object({
  resource: z.enum(RESOURCE_TYPES),
  id: z.number().int().positive(),
});

export async function DELETE(request: Request) {
  try {
    const session = await requireSession(["PASTOR_ADMIN", "CHURCH_WORKER"]);
    const body = await request.json();
    const parsed = deleteSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid delete request" }, { status: 400 });
    }

    const { resource, id } = parsed.data;

    if (resource === "bankAccount" || resource === "staff") {
      if (session.role !== "PASTOR_ADMIN") {
        return NextResponse.json(
          { error: "Only Senior Pastors can delete bank accounts or staff." },
          { status: 403 }
        );
      }
    }

    const db = getDb();
    switch (resource) {
      case "sermon":
        await db.delete(sermons).where(eq(sermons.id, id));
        break;
      case "media":
        await db.delete(mediaItems).where(eq(mediaItems.id, id));
        break;
      case "service":
        await db.delete(churchServices).where(eq(churchServices.id, id));
        break;
      case "message":
        await db.delete(messages).where(eq(messages.id, id));
        break;
      case "bankAccount":
        await db.delete(bankAccounts).where(eq(bankAccounts.id, id));
        await recordAuditLog({
          userId: session.userId,
          userEmail: session.email,
          action: "DELETE_BANK_ACCOUNT",
          targetTable: "bank_accounts",
          targetId: id,
        });
        break;
      case "staff":
        if (id === session.userId) {
          return NextResponse.json(
            { error: "You cannot delete your own active account." },
            { status: 400 }
          );
        }
        await db.delete(users).where(eq(users.id, id));
        await recordAuditLog({
          userId: session.userId,
          userEmail: session.email,
          action: "DELETE_STAFF",
          targetTable: "users",
          targetId: id,
        });
        break;
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("Admin DELETE error:", error);
    return NextResponse.json({ error: "Failed to delete item" }, { status: 500 });
  }
}

const patchStaffRoleSchema = z.object({
  userId: z.number().int().positive(),
  role: z.enum(["PASTOR_ADMIN", "CHURCH_WORKER", "COMMUNITY_ADMIN", "MEMBER"]),
});

export async function PATCH(request: Request) {
  try {
    const session = await requireSession(["PASTOR_ADMIN"]);
    const body = await request.json();
    const parsed = patchStaffRoleSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid role update" }, { status: 400 });
    }
    if (parsed.data.userId === session.userId) {
      return NextResponse.json(
        { error: "You cannot change your own active role." },
        { status: 400 }
      );
    }

    const db = getDb();
    await db
      .update(users)
      .set({ role: parsed.data.role })
      .where(eq(users.id, parsed.data.userId));

    await recordAuditLog({
      userId: session.userId,
      userEmail: session.email,
      action: "UPDATE_USER_ROLE",
      targetTable: "users",
      targetId: parsed.data.userId,
      details: `New role: ${parsed.data.role}`,
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (error instanceof Error && error.message === "FORBIDDEN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    console.error("Admin PATCH error:", error);
    return NextResponse.json({ error: "Failed to update role" }, { status: 500 });
  }
}
