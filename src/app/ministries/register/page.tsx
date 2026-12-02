"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState, type FormEvent } from "react";
import { ArrowRight, Mail, User } from "lucide-react";
import { SiteShell } from "@/components/layout/SiteShell";
import {
  AuthCardShell,
  AuthInputField,
  PasswordField,
} from "@/components/auth/AuthCardShell";
import { churchConfig } from "@/config/church.config";

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextUrl = searchParams.get("next") || "/ministries";

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [step, setStep] = useState<"form" | "verify">("form");
  const [otp, setOtp] = useState("");
  const [devOtpHint, setDevOtpHint] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    const fullName = `${firstName.trim()} ${lastName.trim()}`.trim();
    if (fullName.length < 2) {
      setError("Please enter your first and last name.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: fullName, email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Registration failed.");
        setLoading(false);
        return;
      }
      if (data.requiresVerification) {
        setDevOtpHint(data.devOtp || null);
        setStep("verify");
        setLoading(false);
        return;
      }
      router.push(nextUrl);
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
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
      router.push(nextUrl);
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  };

  return (
    <AuthCardShell
      badgeLabel="Member Community"
      eyebrow="Join the Fellowship"
      title="Create Your Account"
      subtitle="Join life groups, ask questions, share testimonies, and encourage others."
      heroTitle="Connect, Ask Questions & Grow Together in Faith."
      heroSubtitle="Create a free member profile to participate in group discussions, prayer threads, and church fellowship."
      footer={
        <p>
          Already have an account?{" "}
          <Link
            href={`/ministries/login?next=${encodeURIComponent(nextUrl)}`}
            className="font-semibold text-[var(--church-fg)] underline underline-offset-4 hover:text-[var(--church-primary)]"
          >
            Sign In
          </Link>
        </p>
      }
    >
      {step === "verify" ? (
        <form onSubmit={handleVerifyOtp} className="space-y-4">
          <div className="p-3 rounded-xl bg-[var(--church-secondary)]/60 border border-[var(--church-border)] text-xs text-[var(--church-muted)]">
            Enter the 6-digit verification code sent to{" "}
            <strong className="text-[var(--church-fg)]">{email}</strong>.
            {devOtpHint && (
              <span className="block mt-1 font-mono text-[var(--church-primary)]">
                Dev code (Resend not set): {devOtpHint}
              </span>
            )}
          </div>

          <div>
            <label htmlFor="r-otp" className="block text-xs font-semibold mb-1">
              6-Digit Verification Code
            </label>
            <input
              id="r-otp"
              type="text"
              inputMode="numeric"
              pattern="\d{6}"
              maxLength={6}
              required
              placeholder="123456"
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
              className="church-input text-center font-mono text-lg tracking-[0.35em]"
            />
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
            {loading ? "Verifying..." : "Verify & Complete Sign Up"}
            {!loading && <ArrowRight className="w-4 h-4" aria-hidden="true" />}
          </button>

          <div className="flex items-center justify-between text-xs">
            <button
              type="button"
              onClick={() => {
                setStep("form");
                setOtp("");
                setError(null);
              }}
              className="text-[var(--church-muted)] hover:text-[var(--church-fg)] underline"
            >
              Change email
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={loading}
              className="font-semibold text-[var(--church-primary)] hover:underline"
            >
              Resend code
            </button>
          </div>
        </form>
      ) : (
      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <AuthInputField
            id="r-first"
            label="First Name"
            autoComplete="given-name"
            placeholder="Grace"
            value={firstName}
            onChange={setFirstName}
            icon={<User className="w-4 h-4" aria-hidden="true" />}
          />
          <AuthInputField
            id="r-last"
            label="Last Name"
            autoComplete="family-name"
            placeholder="Johnson"
            value={lastName}
            onChange={setLastName}
          />
        </div>

        <AuthInputField
          id="r-email"
          label="Email Address"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={setEmail}
          icon={<Mail className="w-4 h-4" aria-hidden="true" />}
        />

        <PasswordField
          id="r-pass"
          label="Password"
          value={password}
          onChange={setPassword}
          autoComplete="new-password"
          minLength={8}
          placeholder="At least 8 characters"
        />

        <PasswordField
          id="r-confirm"
          label="Confirm Password"
          value={confirmPassword}
          onChange={setConfirmPassword}
          autoComplete="new-password"
          minLength={8}
          placeholder="Re-enter password"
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
          {loading ? "Sending Code..." : "Create Account"}
          {!loading && <ArrowRight className="w-4 h-4" aria-hidden="true" />}
        </button>
      </form>
      )}
    </AuthCardShell>
  );
}

export default function CommunityRegisterPage() {
  return (
    <SiteShell>
      <Suspense fallback={<div className="py-16 text-center text-sm">Loading...</div>}>
        <RegisterForm />
      </Suspense>
    </SiteShell>
  );
}
