import Link from "next/link";
import { BookOpen, Heart, Users, MapPin, CalendarCheck, ArrowRight } from "lucide-react";
import { SiteShell } from "@/components/layout/SiteShell";
import { PastorSection } from "@/components/sections/PastorSection";
import { churchConfig } from "@/config/church.config";

const CORE_PILLARS = [
  {
    icon: BookOpen,
    title: "Biblical Teaching",
    description: "Practical, Christ-centered Scripture exposition for everyday life and growth.",
  },
  {
    icon: Heart,
    title: "Heartfelt Worship",
    description: "Gatherings marked by reverence, gratitude, and authentic prayer together.",
  },
  {
    icon: Users,
    title: "Practical Love",
    description: "Life groups, family care, and local outreach serving our city with compassion.",
  },
] as const;

export default function AboutPage() {
  const pastorSection = churchConfig.homeSections.find((s) => s.type === "pastor");
  const page = churchConfig.pages.about;
  const { identity } = churchConfig;

  return (
    <SiteShell>
      {/* Compact Consistent Page Header */}
      <section className="py-5 md:py-6 px-4 md:px-6 lg:px-8 bg-[var(--church-secondary)]/45 border-b border-[var(--church-border)]">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 text-[11px] uppercase tracking-widest font-bold text-[var(--church-accent)]">
              <span>{page.eyebrow}</span>
              <span className="text-[var(--church-border)]">•</span>
              <span className="inline-flex items-center gap-1 text-[var(--church-muted)] font-semibold normal-case tracking-normal">
                <MapPin className="w-3 h-3 text-[var(--church-accent)]" aria-hidden="true" />
                {identity.denomination} · {identity.cityCountry}
              </span>
            </div>
            <h1 className="font-heading text-2xl sm:text-3xl font-bold leading-tight">
              {page.title}
            </h1>
            <p className="text-xs sm:text-sm text-[var(--church-muted)]">
              {page.subtitle || identity.description}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link href="/visit" className="church-btn-outline church-btn-sm">
              <CalendarCheck className="w-3.5 h-3.5" aria-hidden="true" />
              Plan a Visit
            </Link>
            <Link href="/ministries" className="church-btn-primary church-btn-sm">
              Join a Group
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* Lead Pastor & Church Story */}
      {pastorSection && pastorSection.type === "pastor" && (
        <PastorSection config={{ ...pastorSection, variant: "portrait-bio" }} isAboutPage />
      )}

      {/* Core Pillars */}
      <section className="py-6 md:py-8 px-4 md:px-6 lg:px-8 bg-[var(--church-secondary)]/35 border-t border-[var(--church-border)]">
        <div className="max-w-7xl mx-auto space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--church-accent)]">
                Our Heart &amp; Mission
              </p>
              <h2 className="font-heading text-xl sm:text-2xl font-bold">
                What Guides Our Church Family
              </h2>
            </div>
            <Link
              href="/contact"
              className="text-xs sm:text-sm font-semibold text-[var(--church-primary)] hover:underline inline-flex items-center gap-1"
            >
              Connect with a Pastor
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {CORE_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <article
                  key={pillar.title}
                  className="church-card p-5 space-y-2.5 hover:border-[var(--church-accent)] transition-colors"
                >
                  <div className="w-9 h-9 rounded-lg bg-[var(--church-primary)]/10 text-[var(--church-primary)] flex items-center justify-center">
                    <Icon className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <h3 className="font-heading text-lg font-bold">{pillar.title}</h3>
                  <p className="text-xs sm:text-sm text-[var(--church-muted)] leading-relaxed">
                    {pillar.description}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
