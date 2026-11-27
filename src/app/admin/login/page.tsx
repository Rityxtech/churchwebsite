"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { ArrowRight, Mail } from "lucide-react";
import {
  AuthCardShell,
  AuthInputField,
  PasswordField,
} from "@/components/auth/AuthCardShell";
import { churchConfig } from "@/config/church.config";

export default function AdminLoginPage() {
  const router = useRouter();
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
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Network error while signing in.");
      setLoading(false);
    }
  };

  return (
    <AuthCardShell
      backHref="/"
      backLabel={`Back to ${churchConfig.identity.shortName}`}
      badgeLabel="Staff Portal"
      eyebrow="Pastors & Workers"
      title="Sign In to Admin Portal"
      subtitle={`Manage sermons, events, gallery uploads, giving records, and ${churchConfig.identity.shortName} content.`}
      heroTitle="Steward Your Church Content, Sermons & Community."
      heroSubtitle="Update service schedules, upload sermon media, moderate life group forums, and review giving reports."
      footer={
        <p>
          Looking for the member forum?{" "}
          <Link
            href="/ministries/login"
            className="font-semibold text-[var(--church-fg)] underline underline-offset-4 hover:text-[var(--church-primary)]"
          >
            Member Sign In
          </Link>
        </p>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <AuthInputField
          id="admin-email"
          label="Staff Email"
          type="email"
          autoComplete="email"
          placeholder="pastor@church.org"
          value={email}
          onChange={setEmail}
          icon={<Mail className="w-4 h-4" aria-hidden="true" />}
        />

        <PasswordField
          id="admin-password"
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
          {loading ? "Signing In..." : "Sign In to Portal"}
          {!loading && <ArrowRight className="w-4 h-4" aria-hidden="true" />}
        </button>
      </form>
    </AuthCardShell>
  );
}
