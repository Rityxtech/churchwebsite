"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { ArrowRight, KeyRound, Mail, RotateCcw } from "lucide-react";
import { SiteShell } from "@/components/layout/SiteShell";
import { AuthCardShell, AuthInputField } from "@/components/auth/AuthCardShell";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [step, setStep] = useState<"email" | "otp">("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);
  const [devOtp, setDevOtp] = useState<string | null>(null);

  const requestOtp = async () => {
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
        setError(data.error || "Unable to send verification code.");
        setLoading(false);
        return;
      }
      setInfoMsg(data.message);
      setDevOtp(data.devOtp || null);
      setStep("otp");
      setLoading(false);
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  };

  const handleEmailSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await requestOtp();
  };

  const handleOtpSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid verification code.");
        setLoading(false);
        return;
      }
      router.push(`/ministries/reset-password?token=${encodeURIComponent(data.token)}`);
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
        title={step === "email" ? "Forgot Your Password?" : "Verify Your Email"}
        subtitle={
          step === "email"
            ? "Enter your registered email address to receive a 6-digit verification code."
            : `Enter the 6-digit code sent to ${email}.`
        }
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
        {step === "email" ? (
          <form onSubmit={handleEmailSubmit} className="space-y-4">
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
              {loading ? "Sending Code..." : "Send Verification Code"}
              {!loading && <ArrowRight className="w-4 h-4" aria-hidden="true" />}
            </button>
          </form>
        ) : (
          <form onSubmit={handleOtpSubmit} className="space-y-4">
            {infoMsg && (
              <div
                role="status"
                className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-800 space-y-1"
              >
                <p>{infoMsg}</p>
                {devOtp && (
                  <p className="font-mono font-bold text-emerald-900">
                    Dev Test OTP: {devOtp}
                  </p>
                )}
              </div>
            )}

            <div>
              <label
                htmlFor="fp-otp"
                className="block text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--church-muted)] mb-1.5"
              >
                6-Digit Verification Code
              </label>
              <div className="relative">
                <KeyRound
                  className="w-4 h-4 text-[var(--church-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="fp-otp"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  pattern="\d{6}"
                  maxLength={6}
                  required
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  placeholder="000000"
                  className="church-input !pl-10 tracking-[0.35em] font-mono font-bold text-base"
                />
              </div>
            </div>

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
              disabled={loading || otp.length !== 6}
              className="church-btn-primary w-full h-11 rounded-xl text-xs font-bold tracking-[0.12em] uppercase gap-2 disabled:opacity-60"
            >
              {loading ? "Verifying Code..." : "Verify & Continue"}
              {!loading && <ArrowRight className="w-4 h-4" aria-hidden="true" />}
            </button>

            <div className="flex items-center justify-between gap-2 pt-1 text-xs">
              <button
                type="button"
                onClick={() => {
                  setStep("email");
                  setOtp("");
                  setError(null);
                }}
                className="text-[var(--church-muted)] hover:text-[var(--church-fg)] font-semibold"
              >
                Change email
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={requestOtp}
                className="text-[var(--church-primary)] hover:underline font-semibold inline-flex items-center gap-1 disabled:opacity-60"
              >
                <RotateCcw className="w-3 h-3" aria-hidden="true" />
                Resend code
              </button>
            </div>
          </form>
        )}
      </AuthCardShell>
    </SiteShell>
  );
}
