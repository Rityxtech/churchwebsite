"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { ArrowRight, CheckCircle2, Mail } from "lucide-react";
import { SiteShell } from "@/components/layout/SiteShell";
import { AuthCardShell, AuthInputField } from "@/components/auth/AuthCardShell";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedMsg, setSubmittedMsg] = useState<string | null>(null);
  const [devResetUrl, setDevResetUrl] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to send reset instructions.");
        setLoading(false);
        return;
      }
      setSubmittedMsg(data.message);
      setDevResetUrl(data.devResetUrl || null);
      setLoading(false);
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  };

  return (
    <SiteShell>
      <AuthCardShell
        backHref="/ministries/login"
        backLabel="Back to Sign In"
        badgeLabel="Account Recovery"
        eyebrow="Password Help"
        title="Forgot Your Password?"
        subtitle="Enter your registered email address and we will prepare a secure password reset link."
        heroTitle="Secure Access to Your Church Community."
        heroSubtitle="Recover your account in seconds and jump right back into your life groups and prayer discussions."
        footer={
          <p>
            Remembered your password?{" "}
            <Link
              href="/ministries/login"
              className="font-semibold text-[var(--church-fg)] underline underline-offset-4 hover:text-[var(--church-primary)]"
            >
              Sign In
            </Link>
          </p>
        }
      >
        {submittedMsg ? (
          <div role="status" className="space-y-4">
            <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs sm:text-sm text-emerald-800 space-y-2">
              <div className="flex items-center gap-2 font-semibold">
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                Reset Request Processed
              </div>
              <p>{submittedMsg}</p>
            </div>

            {devResetUrl && (
              <Link
                href={devResetUrl}
                className="church-btn-primary w-full h-11 rounded-xl text-xs font-bold tracking-[0.12em] uppercase gap-2"
              >
                Continue to Reset Password
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            )}
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <AuthInputField
              id="fp-email"
              label="Email Address"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={setEmail}
              icon={<Mail className="w-4 h-4" aria-hidden="true" />}
            />

            {error && (
              <div
                role="alert"
                className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs sm:text-sm text-red-700 font-medium"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="church-btn-primary w-full h-11 rounded-xl text-xs font-bold tracking-[0.12em] uppercase gap-2 disabled:opacity-60"
            >
              {loading ? "Preparing Link..." : "Send Reset Link"}
              {!loading && <ArrowRight className="w-4 h-4" aria-hidden="true" />}
            </button>
          </form>
        )}
      </AuthCardShell>
    </SiteShell>
  );
}
