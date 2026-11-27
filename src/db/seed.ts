import { eq } from "drizzle-orm";
import { getDb } from "./index";
import {
  bankAccounts,
  churchServices,
  mediaItems,
  messages,
  sermons,
  users,
} from "./schema";
import { hashPassword } from "../lib/auth";

async function seed() {
  const db = getDb();

  const adminName = process.env.SEED_ADMIN_NAME || "Senior Pastor";
  const adminEmail = (process.env.SEED_ADMIN_EMAIL || "pastor@gracecovenant.org").toLowerCase();
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || "ChangeMeImmediately123!";

  const existingAdmin = await db
    .select()
    .from(users)
    .where(eq(users.email, adminEmail))
    .limit(1);

  let adminId: number;
  if (existingAdmin.length === 0) {
    const passwordHash = await hashPassword(adminPassword);
    const [inserted] = await db
      .insert(users)
      .values({
        name: adminName,
        email: adminEmail,
        passwordHash,
        role: "PASTOR_ADMIN",
        isActive: true,
      })
      .returning();
    adminId = inserted.id;
    console.log(`Seeded PASTOR_ADMIN: ${adminEmail}`);
  } else {
    adminId = existingAdmin[0].id;
    console.log(`PASTOR_ADMIN already exists: ${adminEmail}`);
  }

  const existingServices = await db.select().from(churchServices).limit(1);
  if (existingServices.length === 0) {
    await db.insert(churchServices).values([
      {
        name: "Sunday Morning Service",
        dayOfWeek: "Sundays",
        timeRange: "8:00 AM – 9:45 AM",
        location: "Main Sanctuary & Live Stream",
        description: "Worship, communion, and the Word.",
        isSpecialEvent: false,
      },
      {
        name: "Sunday Family Worship",
        dayOfWeek: "Sundays",
        timeRange: "10:30 AM – 12:30 PM",
        location: "Main Sanctuary & Kids Church",
        description: "Family worship with Kids & Teens Church.",
        isSpecialEvent: false,
      },
      {
        name: "Midweek Word & Prayer",
        dayOfWeek: "Wednesdays",
        timeRange: "6:00 PM – 7:30 PM",
        location: "Fellowship Hall",
        description: "Bible study and midweek prayer gathering.",
        isSpecialEvent: false,
      },
    ]);
    console.log("Seeded initial church services.");
  }

  const existingSermons = await db.select().from(sermons).limit(1);
  if (existingSermons.length === 0) {
    await db.insert(sermons).values([
      {
        title: "Walking in Unshakeable Grace",
        preacher: adminName,
        series: "Foundations of Faith",
        description:
          "How the grace of God empowers believers to live with courage and purpose.",
        videoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
        createdById: adminId,
      },
    ]);
    console.log("Seeded initial sermon.");
  }

  const existingMessages = await db.select().from(messages).limit(1);
  if (existingMessages.length === 0) {
    await db.insert(messages).values([
      {
        title: "Welcome to Our Church Family",
        author: adminName,
        body: "We are grateful you are here! Explore our services, listen to recent sermons, and connect with our pastoral team anytime.",
        category: "pastoral_letter",
        createdById: adminId,
      },
    ]);
    console.log("Seeded initial pastoral message.");
  }

  const existingMedia = await db.select().from(mediaItems).limit(1);
  if (existingMedia.length === 0) {
    await db.insert(mediaItems).values([
      {
        title: "Sunday Worship Gathering",
        mediaType: "image",
        url: "https://images.unsplash.com/photo-1438232992991-995b7058bbb3?auto=format&fit=crop&w=900&q=80",
        caption: "Sunday morning worship",
        album: "Worship",
        createdById: adminId,
      },
    ]);
    console.log("Seeded initial media item.");
  }

  const existingBanks = await db.select().from(bankAccounts).limit(1);
  if (existingBanks.length === 0) {
    await db.insert(bankAccounts).values([
      {
        bankName: "Zenith Bank PLC",
        accountName: "Church Tithes & Offerings Account",
        accountNumber: "1012345678",
        currency: "NGN",
        purpose: "Tithes & General Offerings",
        sortCodeOrSwift: "ZEIBNGLA",
      },
    ]);
    console.log("Seeded initial church bank account.");
  }

  console.log("Database seed completed.");
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
