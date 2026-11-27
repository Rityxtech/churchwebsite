import crypto from "node:crypto";

const PAYSTACK_BASE_URL = "https://api.paystack.co";

function getPaystackSecretKey(): string {
  const key = process.env.PAYSTACK_SECRET_KEY;
  if (!key) {
    throw new Error("PAYSTACK_SECRET_KEY is not configured.");
  }
  return key;
}

export interface PaystackInitializeInput {
  email: string;
  amountSubunit: number;
  currency: string;
  reference: string;
  callbackUrl: string;
  metadata: Record<string, unknown>;
}

export interface PaystackInitializeResponse {
  authorizationUrl: string;
  accessCode: string;
  reference: string;
}

export async function initializePaystackTransaction(
  input: PaystackInitializeInput
): Promise<PaystackInitializeResponse> {
  const response = await fetch(`${PAYSTACK_BASE_URL}/transaction/initialize`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${getPaystackSecretKey()}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email: input.email,
      amount: input.amountSubunit,
      currency: input.currency,
      reference: input.reference,
      callback_url: input.callbackUrl,
      metadata: input.metadata,
    }),
    cache: "no-store",
  });

  const json = await response.json();
  if (!response.ok || !json?.status || !json?.data?.authorization_url) {
    throw new Error(json?.message || "Failed to initialize Paystack transaction.");
  }

  return {
    authorizationUrl: json.data.authorization_url,
    accessCode: json.data.access_code,
    reference: json.data.reference,
  };
}

export interface PaystackVerifyResult {
  verified: boolean;
  status: string;
  reference: string;
  amountSubunit: number;
  currency: string;
  channel: string | null;
  paidAt: string | null;
}

export async function verifyPaystackTransaction(
  reference: string
): Promise<PaystackVerifyResult> {
  const safeRef = encodeURIComponent(reference);
  const response = await fetch(`${PAYSTACK_BASE_URL}/transaction/verify/${safeRef}`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${getPaystackSecretKey()}`,
    },
    cache: "no-store",
  });

  const json = await response.json();
  if (!response.ok || !json?.status || !json?.data) {
    throw new Error(json?.message || "Unable to verify Paystack transaction.");
  }

  return {
    verified: json.data.status === "success",
    status: String(json.data.status || "failed"),
    reference: String(json.data.reference || reference),
    amountSubunit: Number(json.data.amount || 0),
    currency: String(json.data.currency || "NGN"),
    channel: json.data.channel ? String(json.data.channel) : null,
    paidAt: json.data.paid_at ? String(json.data.paid_at) : null,
  };
}

export function verifyPaystackWebhookSignature(
  rawBody: string,
  signatureHeader: string | null
): boolean {
  if (!signatureHeader) return false;
  const secret = process.env.PAYSTACK_SECRET_KEY;
  if (!secret) return false;

  const expectedHash = crypto
    .createHmac("sha512", secret)
    .update(rawBody)
    .digest("hex");

  const expectedBuffer = Buffer.from(expectedHash, "utf8");
  const receivedBuffer = Buffer.from(signatureHeader, "utf8");

  if (expectedBuffer.length !== receivedBuffer.length) {
    return false;
  }

  return crypto.timingSafeEqual(expectedBuffer, receivedBuffer);
}
