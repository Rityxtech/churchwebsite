"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { ArrowLeft, Eye, EyeOff, Lock, Sparkles } from "lucide-react";
import { churchConfig } from "@/config/church.config";

export function AuthCardShell({
  backHref = "/ministries",
  backLabel = "Back to Ministries & Groups",
  badgeLabel = "Member Community",
  eyebrow,
  title,
  subtitle,
  heroTitle = "Connect, Ask Questions & Grow Together in Faith.",
  heroSubtitle = "Join vibrant life groups, share prayer requests, and participate in meaningful discussions with our church family.",
  imageUrl = churchConfig.pages.visit.heroImageUrl ||
    "https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&w=1400&q=80",
  children,
  footer,
}: {
  backHref?: string;
  backLabel?: string;
  badgeLabel?: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  heroTitle?: string;
  heroSubtitle?: string;
  imageUrl?: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <section className="py-4 sm:py-6 px-4 sm:px-6 lg:px-8 bg-[var(--church-secondary)]/45 min-h-[calc(100vh-8rem)] flex flex-col justify-center">
      <div className="w-full max-w-7xl mx-auto space-y-3">
        <Link
          href={backHref}
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[var(--church-muted)] hover:text-[var(--church-primary)] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          {backLabel}
        </Link>

        <div className="bg-[var(--church-surface)] rounded-2xl sm:rounded-3xl overflow-hidden shadow-xl border border-[var(--church-border)] grid grid-cols-1 lg:grid-cols-12 min-h-[520px]">
          {/* Left Editorial Image Panel */}
          <div className="lg:col-span-6 relative min-h-[148px] sm:min-h-[210px] lg:min-h-full bg-[#0f2438] text-white flex flex-col justify-between p-4 sm:p-8 lg:p-10 overflow-hidden">
            {/* Background Photo */}
            <img
              src={imageUrl}
              alt={`${churchConfig.identity.shortName} community fellowship`}
              className="absolute inset-0 w-full h-full object-cover object-center"
            />
            {/* Deep Atmospheric Gradient Overlay */}
            <div
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(160deg, rgba(12, 28, 46, 0.72) 0%, rgba(12, 28, 46, 0.42) 45%, rgba(8, 18, 30, 0.90) 100%)",
              }}
            />

            {/* Top Brand Row */}
            <div className="relative z-10 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0 shrink-0">
                {churchConfig.identity.logoUrl && (
                  <img
                    src={churchConfig.identity.logoUrl}
                    alt={churchConfig.identity.name}
                    className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg object-cover bg-white/95 p-0.5 shrink-0"
                  />
                )}
                <span className="font-heading text-base sm:text-xl font-bold tracking-[0.1em] sm:tracking-[0.14em] uppercase text-white whitespace-nowrap">
                  {churchConfig.identity.shortName}
                </span>
              </div>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-[10px] sm:text-[11px] font-semibold tracking-wider uppercase text-white/95 whitespace-nowrap shrink-0">
                <Sparkles className="w-3 h-3 text-[var(--church-accent)] shrink-0" aria-hidden="true" />
                {badgeLabel}
              </span>
            </div>

            {/* Bottom Editorial Copy */}
            <div className="relative z-10 space-y-1.5 sm:space-y-2.5 pt-4 sm:pt-8 lg:pt-10">
              <h2 className="font-heading text-lg sm:text-3xl lg:text-[2rem] font-normal leading-snug sm:leading-tight text-white">
                {heroTitle}
              </h2>
              <p className="hidden sm:block text-xs sm:text-sm text-white/80 leading-relaxed max-w-md">
                {heroSubtitle}
              </p>
            </div>
          </div>

          {/* Right Form Panel */}
          <div className="lg:col-span-6 p-5 sm:p-10 lg:p-12 flex flex-col justify-center bg-[var(--church-surface)]">
            <div className="w-full max-w-md mx-auto space-y-6">
              <div className="space-y-1.5">
                <p className="text-[11px] font-bold tracking-[0.16em] uppercase text-[var(--church-accent)]">
                  {eyebrow}
                </p>
                <h1 className="font-heading text-2xl sm:text-3xl font-bold tracking-tight text-[var(--church-fg)]">
                  {title}
                </h1>
                <p className="text-xs sm:text-sm text-[var(--church-muted)] leading-relaxed">
                  {subtitle}
                </p>
              </div>

              {children}

              {footer && (
                <div className="pt-2 text-xs sm:text-sm text-center text-[var(--church-muted)]">
                  {footer}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function AuthInputField({
  id,
  label,
  type = "text",
  value,
  onChange,
  autoComplete,
  placeholder,
  required = true,
  icon,
}: {
  id: string;
  label: string;
  type?: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete?: string;
  placeholder?: string;
  required?: boolean;
  icon?: ReactNode;
}) {
  return (
    <div>
      <label
        htmlFor={id}
        className="block text-[11px] font-bold tracking-[0.1em] uppercase text-[var(--church-muted)] mb-1.5"
      >
        {label}
      </label>
      <div className="relative">
        {icon && (
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--church-muted)] pointer-events-none">
            {icon}
          </span>
        )}
        <input
          id={id}
          type={type}
          required={required}
          autoComplete={autoComplete}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={`w-full h-11 ${
            icon ? "pl-10" : "pl-3.5"
          } pr-3.5 rounded-xl bg-[var(--church-secondary)]/55 border border-[var(--church-border)] text-sm text-[var(--church-fg)] placeholder:text-[var(--church-muted)]/70 focus:outline-none focus:ring-2 focus:ring-[var(--church-primary)]/25 focus:border-[var(--church-primary)] transition-colors`}
        />
      </div>
    </div>
  );
}

export function PasswordField({
  id,
  label,
  value,
  onChange,
  autoComplete,
  minLength,
  placeholder,
  rightLabel,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete: string;
  minLength?: number;
  placeholder?: string;
  rightLabel?: ReactNode;
}) {
  const [visible, setVisible] = useState(false);

  return (
    <div>
      <div className="flex items-center justify-between gap-2 mb-1.5">
        <label
          htmlFor={id}
          className="block text-[11px] font-bold tracking-[0.1em] uppercase text-[var(--church-muted)]"
        >
          {label}
        </label>
        {rightLabel}
      </div>
      <div className="relative">
        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--church-muted)] pointer-events-none">
          <Lock className="w-4 h-4" aria-hidden="true" />
        </span>
        <input
          id={id}
          type={visible ? "text" : "password"}
          required
          minLength={minLength}
          autoComplete={autoComplete}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full h-11 pl-10 pr-11 rounded-xl bg-[var(--church-secondary)]/55 border border-[var(--church-border)] text-sm text-[var(--church-fg)] placeholder:text-[var(--church-muted)]/70 focus:outline-none focus:ring-2 focus:ring-[var(--church-primary)]/25 focus:border-[var(--church-primary)] transition-colors"
        />
        <button
          type="button"
          aria-pressed={visible}
          aria-label={visible ? "Hide password" : "Show password"}
          onClick={() => setVisible((v) => !v)}
          className="absolute right-1.5 top-1/2 -translate-y-1/2 w-9 h-9 inline-flex items-center justify-center rounded-lg text-[var(--church-muted)] hover:text-[var(--church-fg)] transition-colors"
        >
          {visible ? (
            <EyeOff className="w-4 h-4" aria-hidden="true" />
          ) : (
            <Eye className="w-4 h-4" aria-hidden="true" />
          )}
        </button>
      </div>
    </div>
  );
}
