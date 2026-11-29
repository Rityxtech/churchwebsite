"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState, type FormEvent } from "react";
import { AlertTriangle, ArrowRight, CheckCircle2 } from "lucide-react";
import { SiteShell } from "@/components/layout/SiteShell";
import { AuthCardShell, PasswordField } from "@/components/auth/AuthCardShell";

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to reset password.");
        setLoading(false);
        return;
      }
      setSuccessMsg(data.message);
      setLoading(false);
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  };

  return (
    <AuthCardShell
      backHref="/ministries/login"
      backLabel="Back to Sign In"
      badgeLabel="Account Security"
      eyebrow="Reset Password"
      title="Set a New Password"
      subtitle="Choose a strong new password of at least 8 characters to protect your account."
      heroTitle="Secure Access to Your Church Community."
      heroSubtitle="Update your credentials and return to your ministries, life groups, and fellowship threads."
      footer={
        <p>
          Need a fresh verification code?{" "}
          <Link
            href="/ministries/forgot-password"
            className="font-semibold text-[var(--church-fg)] underline underline-offset-4 hover:text-[var(--church-primary)]"
          >
            Request another code
          </Link>
        </p>
      }
    >
      {!token ? (
        <div role="alert" className="space-y-4">
          <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs sm:text-sm text-amber-800 flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              Your verification session is missing or expired. Please request a new code.
            </span>
          </div>
          <Link
            href="/ministries/forgot-password"
            className="church-btn-primary w-full h-11 rounded-xl text-xs font-bold tracking-[0.12em] uppercase gap-2"
          >
            Request Verification Code
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      ) : successMsg ? (
        <div role="status" className="space-y-4">
          <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs sm:text-sm text-emerald-800 flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{successMsg}</span>
          </div>
          <Link
            href="/ministries/login"
            className="church-btn-primary w-full h-11 rounded-xl text-xs font-bold tracking-[0.12em] uppercase gap-2"
          >
            Sign In with New Password
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <PasswordField
            id="rp-pass"
            label="New Password"
            value={password}
            onChange={setPassword}
            autoComplete="new-password"
            minLength={8}
            placeholder="At least 8 characters"
          />

          <PasswordField
            id="rp-confirm"
            label="Confirm New Password"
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
            {loading ? "Updating Password..." : "Update Password"}
            {!loading && <ArrowRight className="w-4 h-4" aria-hidden="true" />}
          </button>
        </form>
      )}
    </AuthCardShell>
  );
}

export default function ResetPasswordPage() {
  return (
    <SiteShell>
      <Suspense fallback={<div className="py-16 text-center text-sm">Loading...</div>}>
        <ResetPasswordForm />
      </Suspense>
    </SiteShell>
  );
}
