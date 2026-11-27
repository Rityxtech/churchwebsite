import Link from "next/link";
import { ArrowRight, Quote } from "lucide-react";
import type { SectionConfig } from "@/config/church.config";

type PastorConfig = Extract<SectionConfig, { type: "pastor" }>;

export function PastorSection({
  config,
  isAboutPage = false,
}: {
  config: PastorConfig;
  isAboutPage?: boolean;
}) {
  const img =
    config.imageUrl ||
    "https://images.unsplash.com/photo-1529070538774-1843cb3265df?auto=format&fit=crop&w=900&q=80";

  if (config.variant === "quote-banner") {
    return (
      <section id="pastor" className="church-section">
        <div className="max-w-4xl mx-auto church-card p-6 sm:p-8 lg:p-10 text-center space-y-4">
          <p className="text-xs uppercase tracking-widest font-semibold text-[var(--church-accent)]">
            {config.title}
          </p>
          {config.quote && (
            <blockquote className="font-heading text-xl sm:text-2xl lg:text-3xl font-bold leading-snug">
              “{config.quote}”
            </blockquote>
          )}
          <p className="text-sm font-semibold">
            {config.pastorName} — <span className="text-[var(--church-muted)]">{config.pastorRole}</span>
          </p>
        </div>
      </section>
    );
  }

  return (
    <section
      id="pastor"
      className="church-section bg-[var(--church-surface)] border-y border-[var(--church-border)]"
    >
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
        {/* Left: Compact 4:3 Editorial Frame with Floating Role Pill */}
        <div className="lg:col-span-5">
          <div className="relative rounded-[var(--church-radius)] overflow-hidden border border-[var(--church-border)] shadow-lg aspect-[4/3]">
            <img
              src={img}
              alt={config.pastorName}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
            <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 text-white">
              <span className="px-3 py-1 rounded-full bg-black/60 backdrop-blur text-xs font-semibold">
                {config.pastorRole}
              </span>
            </div>
          </div>
        </div>

        {/* Right: Structured Editorial Bio, Stats & Quote */}
        <div className="lg:col-span-7 space-y-4">
          <div className="space-y-1.5">
            <p className="text-[11px] uppercase tracking-[0.2em] font-bold text-[var(--church-accent)]">
              {config.title}
            </p>
            <h2 className="font-heading text-2xl sm:text-3xl lg:text-4xl font-bold leading-tight">
              {config.pastorName}
            </h2>
          </div>

          <p className="text-sm sm:text-base text-[var(--church-muted)] leading-relaxed">
            {config.bio}
          </p>

          {config.highlights && config.highlights.length > 0 && (
            <div className="grid grid-cols-3 gap-3 py-2 border-y border-[var(--church-border)]">
              {config.highlights.map((stat) => (
                <div key={stat.label}>
                  <p className="font-heading text-xl sm:text-2xl font-bold text-[var(--church-primary)]">
                    {stat.value}
                  </p>
                  <p className="text-[11px] sm:text-xs text-[var(--church-muted)]">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          )}

          {config.quote && (
            <blockquote className="flex items-start gap-3 p-3.5 rounded-[var(--church-radius)] bg-[var(--church-secondary)]/60 border-l-4 border-[var(--church-accent)] text-xs sm:text-sm italic">
              <Quote className="w-4 h-4 text-[var(--church-accent)] shrink-0 mt-0.5" aria-hidden="true" />
              <span>“{config.quote}”</span>
            </blockquote>
          )}

          <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2.5 sm:gap-3 pt-1">
            <Link
              href={isAboutPage ? "/ministries" : "/about"}
              className="church-btn-primary px-3 sm:px-5 py-2.5 text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
            >
              <span className="truncate">
                {isAboutPage ? "Explore Ministries" : "Our Story"}
              </span>
              <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" aria-hidden="true" />
            </Link>
            <Link
              href="/prayer"
              className="church-btn-outline px-3 sm:px-5 py-2.5 text-xs sm:text-sm font-semibold whitespace-nowrap"
            >
              Request Prayer
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
