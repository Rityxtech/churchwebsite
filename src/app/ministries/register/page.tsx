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
          {loading ? "Creating Account..." : "Create Account"}
          {!loading && <ArrowRight className="w-4 h-4" aria-hidden="true" />}
        </button>
      </form>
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
