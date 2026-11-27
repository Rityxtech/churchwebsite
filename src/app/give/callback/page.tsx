"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { CheckCircle2, XCircle, Loader2 } from "lucide-react";
import { SiteShell } from "@/components/layout/SiteShell";

interface VerifyState {
  status: "loading" | "success" | "failed";
  reference: string | null;
  amountDisplay?: string;
  message?: string;
}

function CallbackContent() {
  const searchParams = useSearchParams();
  const reference = searchParams.get("reference") || searchParams.get("trxref");
  const [state, setState] = useState<VerifyState>({
    status: "loading",
    reference,
  });

  useEffect(() => {
    if (!reference) {
      setState({
        status: "failed",
        reference: null,
        message: "No transaction reference was provided.",
      });
      return;
    }

    fetch(`/api/paystack/verify?reference=${encodeURIComponent(reference)}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.verified) {
          const amount = (Number(data.amountSubunit || 0) / 100).toLocaleString();
          setState({
            status: "success",
            reference: data.reference,
            amountDisplay: `${data.currency} ${amount}`,
          });
        } else {
          setState({
            status: "failed",
            reference,
            message: "Payment was not completed or could not be verified.",
          });
        }
      })
      .catch(() => {
        setState({
          status: "failed",
          reference,
          message: "Unable to verify payment right now.",
        });
      });
  }, [reference]);

  return (
    <div className="max-w-lg mx-auto py-20 px-4">
      <div className="church-card p-8 text-center space-y-5">
        {state.status === "loading" && (
          <>
            <Loader2 className="w-12 h-12 mx-auto animate-spin text-[var(--church-accent)]" />
            <h1 className="font-heading text-2xl font-bold">Verifying Your Gift...</h1>
            <p className="text-sm text-[var(--church-muted)]">
              Confirming your transaction. Please wait.
            </p>
          </>
        )}

        {state.status === "success" && (
          <>
            <CheckCircle2 className="w-14 h-14 mx-auto text-emerald-600" />
            <h1 className="font-heading text-2xl font-bold">Thank You for Your Generosity!</h1>
            <p className="text-sm text-[var(--church-muted)]">
              Your gift of <strong>{state.amountDisplay}</strong> has been confirmed.
            </p>
            <p className="text-xs font-mono bg-[var(--church-secondary)] py-2 px-3 rounded">
              Reference: {state.reference}
            </p>
            <Link href="/" className="church-btn-primary inline-flex items-center px-6 py-3 font-semibold">
              Return Home
            </Link>
          </>
        )}

        {state.status === "failed" && (
          <>
            <XCircle className="w-14 h-14 mx-auto text-red-600" />
            <h1 className="font-heading text-2xl font-bold">Verification Incomplete</h1>
            <p className="text-sm text-[var(--church-muted)]">{state.message}</p>
            <Link href="/give" className="church-btn-primary inline-flex items-center px-6 py-3 font-semibold">
              Try Again
            </Link>
          </>
        )}
      </div>
    </div>
  );
}

export default function GiveCallbackPage() {
  return (
    <SiteShell>
      <Suspense fallback={<div className="py-20 text-center">Loading receipt...</div>}>
        <CallbackContent />
      </Suspense>
    </SiteShell>
  );
}
