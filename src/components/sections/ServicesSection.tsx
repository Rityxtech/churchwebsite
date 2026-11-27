"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Clock, MapPin, ArrowRight, Radio, Calendar } from "lucide-react";
import type { SectionConfig } from "@/config/church.config";
import type { ServiceRecord } from "@/lib/data";

type ServicesConfig = Extract<SectionConfig, { type: "services" }>;

export function ServicesSection({
  config,
  services,
}: {
  config: ServicesConfig;
  services: ServiceRecord[];
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);

  const activeService = services[activeIndex] ?? services[0];

  useEffect(() => {
    if (paused || services.length <= 1) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % services.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [paused, services.length]);

  if (!activeService) return null;

  return (
    <section
      id="services"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="church-section bg-[var(--church-secondary)]/40 border-y border-[var(--church-border)]"
    >
      <div className="max-w-7xl mx-auto space-y-5">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--church-accent)]">
            Weekly Gatherings &amp; Times
          </p>
          <h2 className="font-heading text-2xl sm:text-3xl font-bold">
            {config.title}
          </h2>
        </div>

        {/* Completely New Split Interactive Showcase */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-stretch">
          {/* Left: Compact Interactive Selector List (handles many services cleanly) */}
          <div
            role="tablist"
            aria-label="Church Services"
            className="lg:col-span-5 flex lg:flex-col gap-2 overflow-x-auto lg:overflow-visible no-scrollbar pb-1 lg:pb-0"
          >
            {services.map((service, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={service.id}
                  role="tab"
                  aria-selected={isActive}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className={`group text-left shrink-0 lg:shrink lg:flex-1 rounded-[var(--church-radius)] px-3.5 py-2 border transition-all duration-200 flex items-center justify-between gap-3 ${
                    isActive
                      ? "bg-[var(--church-surface)] border-[var(--church-accent)] shadow-md lg:translate-x-1"
                      : "bg-[var(--church-surface)]/55 border-[var(--church-border)] hover:bg-[var(--church-surface)]"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-7 h-7 rounded-md font-mono text-xs font-bold flex items-center justify-center shrink-0 transition-colors ${
                        isActive
                          ? "bg-[var(--church-accent)] text-white"
                          : "bg-[var(--church-secondary)] text-[var(--church-muted)]"
                      }`}
                    >
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <div className="min-w-0">
                      <p className="font-heading font-bold text-sm sm:text-base truncate">
                        {service.name}
                      </p>
                      <p className="text-[11px] text-[var(--church-muted)] truncate">
                        {service.dayOfWeek} • {service.timeRange}
                      </p>
                    </div>
                  </div>
                  <ArrowRight
                    className={`hidden lg:block w-4 h-4 shrink-0 transition-transform ${
                      isActive
                        ? "text-[var(--church-accent)] translate-x-0.5"
                        : "opacity-30 group-hover:opacity-70"
                    }`}
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </div>

          {/* Right: High-Contrast Video-Backed Spotlight Card */}
          <div className="lg:col-span-7 relative overflow-hidden rounded-[var(--church-radius)] bg-[var(--church-primary)] text-[var(--church-primary-fg)] p-5 sm:p-6 flex flex-col justify-between shadow-xl">
            {config.spotlightVideoUrl && !videoFailed ? (
              <video
                src={config.spotlightVideoUrl}
                poster={
                  config.spotlightPosterUrl ||
                  "https://images.unsplash.com/photo-1438232992991-995b7058bbb3?auto=format&fit=crop&w=1200&q=80"
                }
                autoPlay
                muted
                loop
                playsInline
                onError={() => setVideoFailed(true)}
                className="absolute inset-0 w-full h-full object-cover"
              />
            ) : (
              <img
                src={
                  config.spotlightPosterUrl ||
                  "https://images.unsplash.com/photo-1438232992991-995b7058bbb3?auto=format&fit=crop&w=1200&q=80"
                }
                alt={activeService.name}
                className="absolute inset-0 w-full h-full object-cover church-ken-burns-a"
              />
            )}
            {/* Tinted dark scrim for crisp contrast & readability */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#0c192c]/65 via-[var(--church-primary)]/50 to-black/65"
            />

            <div key={activeService.id} className="relative z-10 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-xs font-semibold uppercase tracking-wider">
                  <Calendar className="w-3.5 h-3.5 text-[var(--church-accent)]" aria-hidden="true" />
                  {activeService.dayOfWeek}
                </span>
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-white/80">
                  <Radio className="w-3.5 h-3.5 text-[var(--church-accent)] animate-pulse" aria-hidden="true" />
                  In-Person & Online
                </span>
              </div>

              <div className="space-y-1">
                <h3 className="font-heading text-xl sm:text-3xl font-bold leading-tight">
                  {activeService.name}
                </h3>
                <p className="text-xs sm:text-sm text-white/85 whitespace-nowrap truncate">
                  {activeService.description}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div className="rounded-lg bg-white/10 border border-white/10 px-3.5 py-2.5">
                  <p className="text-[11px] uppercase tracking-wider text-white/65 font-semibold">
                    Service Time
                  </p>
                  <p className="text-sm font-bold flex items-center gap-2 mt-0.5 truncate">
                    <Clock className="w-4 h-4 text-[var(--church-accent)] shrink-0" aria-hidden="true" />
                    <span className="truncate">{activeService.timeRange}</span>
                  </p>
                </div>
                <div className="rounded-lg bg-white/10 border border-white/10 px-3.5 py-2.5">
                  <p className="text-[11px] uppercase tracking-wider text-white/65 font-semibold">
                    Location
                  </p>
                  <p className="text-sm font-bold flex items-center gap-2 mt-0.5 truncate">
                    <MapPin className="w-4 h-4 text-[var(--church-accent)] shrink-0" aria-hidden="true" />
                    <span className="truncate">{activeService.location}</span>
                  </p>
                </div>
              </div>
            </div>

            <div className="relative z-10 mt-4 pt-3.5 border-t border-white/15 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2.5">
                <Link
                  href="/visit"
                  className="church-btn-accent px-5 py-2.5 text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5"
                >
                  Plan Your Visit <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/live"
                  className="px-5 py-2.5 text-xs sm:text-sm font-semibold rounded-[var(--church-radius)] border border-white/30 hover:bg-white/10 transition-colors"
                >
                  Watch Live
                </Link>
              </div>

              <span className="text-xs font-mono text-white/60">
                {activeIndex + 1} / {services.length}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
