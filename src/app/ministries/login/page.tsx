"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState, type FormEvent } from "react";
import { ArrowRight, Mail } from "lucide-react";
import { SiteShell } from "@/components/layout/SiteShell";
import {
  AuthCardShell,
  AuthInputField,
  PasswordField,
} from "@/components/auth/AuthCardShell";
import { churchConfig } from "@/config/church.config";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextUrl = searchParams.get("next") || "/ministries";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Sign in failed.");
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
      eyebrow="Welcome Back"
      title="Sign In to Your Account"
      subtitle={`Enter your credentials to post questions, join groups, and reply in ${churchConfig.identity.shortName}.`}
      heroTitle="Connect, Ask Questions & Grow Together in Faith."
      heroSubtitle="Access your life groups, follow prayer requests, and join biblical discussions with our church community."
      footer={
        <p>
          New to {churchConfig.identity.shortName}?{" "}
          <Link
            href={`/ministries/register?next=${encodeURIComponent(nextUrl)}`}
            className="font-semibold text-[var(--church-fg)] underline underline-offset-4 hover:text-[var(--church-primary)]"
          >
            Create an Account
          </Link>
        </p>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <AuthInputField
          id="m-email"
          label="Email Address"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={setEmail}
          icon={<Mail className="w-4 h-4" aria-hidden="true" />}
        />

        <PasswordField
          id="m-pass"
          label="Password"
          value={password}
          onChange={setPassword}
          autoComplete="current-password"
          placeholder="••••••••"
          rightLabel={
            <Link
              href="/ministries/forgot-password"
              className="text-xs font-medium text-[var(--church-muted)] underline underline-offset-4 hover:text-[var(--church-primary)]"
            >
              Forgot password?
            </Link>
          }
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
          {loading ? "Signing In..." : "Sign In"}
          {!loading && <ArrowRight className="w-4 h-4" aria-hidden="true" />}
        </button>
      </form>
    </AuthCardShell>
  );
}

export default function CommunityLoginPage() {
  return (
    <SiteShell>
      <Suspense fallback={<div className="py-16 text-center text-sm">Loading...</div>}>
        <LoginForm />
      </Suspense>
    </SiteShell>
  );
}
