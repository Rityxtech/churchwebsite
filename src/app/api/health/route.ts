import { sql } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb, hasDatabaseConfigured } from "@/db";
import {
  hasBunnyStorageConfigured,
  hasBunnyStreamConfigured,
} from "@/lib/bunny";
import { hasResendConfigured } from "@/lib/email";

export async function GET() {
  let dbStatus: "connected" | "not_configured" | "error" = "not_configured";

  if (hasDatabaseConfigured()) {
    try {
      const db = getDb();
      await db.execute(sql`SELECT 1`);
      dbStatus = "connected";
    } catch {
      dbStatus = "error";
    }
  }

  return NextResponse.json({
    ok: dbStatus !== "error",
    services: {
      database: dbStatus,
      bunnyStorage: hasBunnyStorageConfigured(),
      bunnyStream: hasBunnyStreamConfigured(),
      resendEmail: hasResendConfigured(),
      paystack: Boolean(process.env.PAYSTACK_SECRET_KEY),
    },
    timestamp: new Date().toISOString(),
  });
}
