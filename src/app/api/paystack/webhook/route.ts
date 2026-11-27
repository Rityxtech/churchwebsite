import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDb, hasDatabaseConfigured } from "@/db";
import { donations } from "@/db/schema";
import { verifyPaystackWebhookSignature } from "@/lib/paystack";

export async function POST(request: Request) {
  try {
    const rawBody = await request.text();
    const signature = request.headers.get("x-paystack-signature");

    if (!verifyPaystackWebhookSignature(rawBody, signature)) {
      return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
    }

    const event = JSON.parse(rawBody);
    if (event?.event === "charge.success" && event?.data?.reference) {
      const reference = String(event.data.reference);
      const channel = event.data.channel ? String(event.data.channel) : null;

      if (hasDatabaseConfigured()) {
        const db = getDb();
        await db
          .update(donations)
          .set({
            status: "success",
            paystackChannel: channel,
            verifiedAt: new Date(),
          })
          .where(eq(donations.reference, reference));
      }
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Paystack webhook error:", error);
    return NextResponse.json({ error: "Webhook error" }, { status: 500 });
  }
}
