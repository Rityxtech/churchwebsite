import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDb, hasDatabaseConfigured } from "@/db";
import { donations } from "@/db/schema";
import { verifyPaystackTransaction } from "@/lib/paystack";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const reference = searchParams.get("reference");

  if (!reference || reference.length < 4) {
    return NextResponse.json({ error: "Missing reference" }, { status: 400 });
  }

  try {
    const result = await verifyPaystackTransaction(reference);

    if (hasDatabaseConfigured()) {
      const db = getDb();
      await db
        .update(donations)
        .set({
          status: result.verified ? "success" : "failed",
          paystackChannel: result.channel,
          verifiedAt: result.verified ? new Date() : null,
        })
        .where(eq(donations.reference, reference));
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error("Paystack verify error:", error);
    return NextResponse.json(
      { error: "Could not verify transaction." },
      { status: 500 }
    );
  }
}
