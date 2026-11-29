"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Play, ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import type { HeroSlide, SectionConfig } from "@/config/church.config";
import { churchConfig } from "@/config/church.config";

type HeroConfig = Extract<SectionConfig, { type: "hero" }>;

export function HeroSection({ config }: { config: HeroConfig }) {
  const defaultPoster =
    config.mediaUrl ||
    "https://images.unsplash.com/photo-1438232992991-995b7058bbb3?auto=format&fit=crop&w=1400&q=80";

  const slides: HeroSlide[] =
    config.slides && config.slides.length > 0
      ? config.slides
      : [
          {
            eyebrow: config.eyebrow,
            headline: config.headline,
            subheadline: config.subheadline,
            posterUrl: defaultPoster,
            primaryCta: config.primaryCta,
            secondaryCta: config.secondaryCta,
          },
        ];

  const [activeIndex, setActiveIndex] = useState(0);
  const [failedVideos, setFailedVideos] = useState<Record<number, boolean>>({});
  const currentSlide = slides[activeIndex] ?? slides[0];

  const goNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % slides.length);
  }, [slides.length]);

  const goPrev = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length);
  }, [slides.length]);

  // Moderate 5.5-second auto-advance per slide
  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setTimeout(goNext, 5500);
    return () => clearTimeout(timer);
  }, [activeIndex, goNext, slides.length]);

  if (config.variant === "full-bleed-video") {
    const primaryCta = currentSlide.primaryCta || config.primaryCta;
    const secondaryCta = currentSlide.secondaryCta || config.secondaryCta;

    return (
      <section className="relative flex flex-col text-white overflow-hidden bg-black">
        <div className="relative h-[340px] sm:h-[390px] md:h-[415px] lg:h-[445px] flex items-stretch justify-center overflow-hidden">
          {slides.map((slide, idx) => {
            const isActive = idx === activeIndex;
            const poster = slide.posterUrl || defaultPoster;
            const motionClass =
              idx % 2 === 0 ? "church-ken-burns-a" : "church-ken-burns-b";

            return (
              <div
                key={(slide.videoUrl || poster) + idx}
                aria-hidden={!isActive}
                className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                  isActive ? "opacity-100 z-0" : "opacity-0 z-0 pointer-events-none"
                }`}
              >
                {slide.videoUrl && !failedVideos[idx] ? (
                  <video
                    src={slide.videoUrl}
                    poster={poster}
                    autoPlay
                    muted
                    loop
                    playsInline
                    onError={() =>
                      setFailedVideos((prev) => ({ ...prev, [idx]: true }))
                    }
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <img
                    src={poster}
                    alt={churchConfig.identity.name}
                    className={`w-full h-full object-cover ${motionClass}`}
                  />
                )}
              </div>
            );
          })}

          <div className="absolute inset-0 bg-gradient-to-b from-black/65 via-black/50 to-black/75" />

          {slides.length > 1 && (
            <>
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous hero slide"
                className="hidden sm:inline-flex absolute left-3 lg:left-5 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-black/40 hover:bg-black/65 border border-white/20 items-center justify-center transition-colors"
              >
                <ChevronLeft className="w-5 h-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Next hero slide"
                className="hidden sm:inline-flex absolute right-3 lg:right-5 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-black/40 hover:bg-black/65 border border-white/20 items-center justify-center transition-colors"
              >
                <ChevronRight className="w-5 h-5" aria-hidden="true" />
              </button>
            </>
          )}

          <div className="relative z-10 w-full max-w-3xl mx-auto px-4 md:px-6 text-center py-6 md:py-9 flex flex-col justify-between">
            <div key={`hero-copy-${activeIndex}`} className="my-auto space-y-2 md:space-y-3">
              {currentSlide.eyebrow && (
                <span className="church-hero-eyebrow inline-block px-2.5 sm:px-3 py-0.5 rounded-full bg-white/15 backdrop-blur text-[10px] sm:text-[11px] uppercase tracking-widest font-semibold">
                  {currentSlide.eyebrow}
                </span>
              )}
              <h1 className="church-hero-title-glow font-heading text-[26px] sm:text-4xl lg:text-5xl font-bold leading-tight tracking-tight line-clamp-2">
                {currentSlide.headline.split(" ").map((word, idx, arr) => {
                  const accentThreshold = arr.length >= 3 ? arr.length - 2 : arr.length - 1;
                  const isAccentWord = idx >= accentThreshold;
                  const enterDelay = 100 + idx * 80;
                  return (
                    <span key={`${activeIndex}-${word}-${idx}`}>
                      <span
                        className={isAccentWord ? "church-hero-word-accent" : "church-hero-word"}
                        style={
                          isAccentWord
                            ? {
                                animationDelay: `${enterDelay}ms, ${enterDelay + 750 + (idx - accentThreshold) * 180}ms`,
                              }
                            : { animationDelay: `${enterDelay}ms` }
                        }
                      >
                        {word}
                      </span>
                      {idx < arr.length - 1 ? " " : ""}
                    </span>
                  );
                })}
              </h1>
              <p className="church-hero-subtitle text-xs sm:text-base lg:text-lg text-white/85 leading-relaxed max-w-md sm:max-w-2xl mx-auto line-clamp-2">
                {currentSlide.subheadline}
              </p>
            </div>

            <div className="space-y-3 pt-3 shrink-0">
              <div className="grid grid-cols-2 gap-2.5 max-w-sm mx-auto sm:max-w-none sm:flex sm:flex-row sm:justify-center sm:gap-3">
                <Link
                  href={primaryCta.href}
                  className="church-btn-accent px-3 sm:px-6 py-2.5 font-semibold text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 sm:gap-2 whitespace-nowrap"
                >
                  {primaryCta.label}
                  <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" aria-hidden="true" />
                </Link>
                {secondaryCta && (
                  <Link
                    href={secondaryCta.href}
                    className="px-3 sm:px-6 py-2.5 text-xs sm:text-sm rounded-[var(--church-radius)] border border-white/40 bg-white/10 hover:bg-white/20 font-semibold inline-flex items-center justify-center gap-1.5 sm:gap-2 whitespace-nowrap"
                  >
                    <Play className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" aria-hidden="true" />
                    {secondaryCta.label}
                  </Link>
                )}
              </div>

              {slides.length > 1 && (
                <div className="flex items-center justify-center gap-1.5 pt-0.5">
                  {slides.map((s, idx) => (
                    <button
                      key={s.headline + idx}
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      aria-label={`Go to slide ${idx + 1}`}
                      aria-current={idx === activeIndex ? "true" : undefined}
                      className={`h-1.5 rounded-full transition-all ${
                        idx === activeIndex
                          ? "w-6 bg-[var(--church-accent)]"
                          : "w-1.5 bg-white/45 hover:bg-white/75"
                      }`}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Sleek Continuous Moving Ticker Bar at the bottom of the Hero */}
        {config.tickerItems && config.tickerItems.length > 0 && (
          <div
            className="relative z-20 bg-[#0d1117]/95 border-t border-white/10 py-2.5 overflow-hidden select-none isolate"
            style={{ transform: "translateZ(0)" }}
          >
            <div className="pointer-events-none absolute inset-y-0 left-0 w-8 bg-gradient-to-r from-[#0d1117] to-transparent z-10" />
            <div className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-[#0d1117] to-transparent z-10" />
            <div className="church-marquee-track flex items-center">
              {[0, 1].map((copy) => (
                <div key={copy} aria-hidden={copy === 1} className="flex items-center shrink-0">
                  {config.tickerItems!.map((item, idx) => (
                    <span
                      key={`${copy}-${idx}`}
                      className="inline-flex items-center gap-3.5 px-5 text-xs font-medium tracking-wide text-white/85 whitespace-nowrap"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-[var(--church-accent)] shrink-0" aria-hidden="true" />
                      <span>{item}</span>
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    );
  }

  if (config.variant === "editorial-centered") {
    return (
      <section className="church-section bg-[var(--church-secondary)]/50 border-b border-[var(--church-border)]">
        <div className="max-w-4xl mx-auto text-center space-y-4">
          {config.eyebrow && (
            <p className="text-xs uppercase tracking-[0.2em] font-semibold text-[var(--church-accent)]">
              {config.eyebrow}
            </p>
          )}
          <h1 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-bold leading-[1.12]">
            {config.headline}
          </h1>
          <p className="text-base md:text-lg text-[var(--church-muted)] max-w-2xl mx-auto">
            {config.subheadline}
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-3 pt-1">
            <Link
              href={config.primaryCta.href}
              className="church-btn-primary px-6 py-2.5 font-semibold inline-flex items-center justify-center gap-2"
            >
              {config.primaryCta.label}
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            {config.secondaryCta && (
              <Link
                href={config.secondaryCta.href}
                className="px-6 py-2.5 rounded-[var(--church-radius)] border border-[var(--church-border)] bg-[var(--church-surface)] font-semibold inline-flex items-center justify-center gap-2 hover:bg-[var(--church-secondary)]"
              >
                <Play className="w-4 h-4" aria-hidden="true" />
                {config.secondaryCta.label}
              </Link>
            )}
          </div>
        </div>
      </section>
    );
  }

  // Default: "split-media" or "sermon-spotlight"
  return (
    <section className="church-section">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-8 lg:gap-10 items-center">
        <div className="md:col-span-6 space-y-4">
          {config.eyebrow && (
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--church-secondary)] text-[var(--church-primary)] text-xs font-semibold uppercase tracking-wider">
              {config.eyebrow}
            </span>
          )}
          <h1 className="font-heading text-3xl sm:text-4xl lg:text-[3rem] font-bold leading-[1.12]">
            {config.headline}
          </h1>
          <p className="text-sm sm:text-base lg:text-lg text-[var(--church-muted)] leading-relaxed">
            {config.subheadline}
          </p>
          <div className="flex flex-col sm:flex-row gap-3 pt-1">
            <Link
              href={config.primaryCta.href}
              className="church-btn-primary px-6 py-2.5 font-semibold inline-flex items-center justify-center gap-2"
            >
              {config.primaryCta.label}
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            {config.secondaryCta && (
              <Link
                href={config.secondaryCta.href}
                className="px-6 py-2.5 rounded-[var(--church-radius)] border border-[var(--church-border)] bg-[var(--church-surface)] font-semibold inline-flex items-center justify-center gap-2 hover:bg-[var(--church-secondary)]"
              >
                <Play className="w-4 h-4 text-[var(--church-accent)]" aria-hidden="true" />
                {config.secondaryCta.label}
              </Link>
            )}
          </div>
        </div>

        <div className="md:col-span-6">
          <div className="relative overflow-hidden rounded-[var(--church-radius)] border border-[var(--church-border)] shadow-lg aspect-[16/10] md:aspect-[4/3]">
            <img
              src={defaultPoster}
              alt={churchConfig.identity.name}
              className="w-full h-full object-cover"
            />
            {config.variant === "sermon-spotlight" && (
              <div className="absolute bottom-4 left-4 right-4 bg-[var(--church-surface)]/95 backdrop-blur p-4 rounded-[var(--church-radius)] border border-[var(--church-border)] flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-wider text-[var(--church-accent)] font-semibold">
                    Latest Message
                  </p>
                  <p className="font-heading font-bold text-sm sm:text-base">
                    Join Us Live This Sunday
                  </p>
                </div>
                <Link
                  href="/sermons"
                  className="church-btn-accent px-4 py-2 text-xs font-semibold inline-flex items-center gap-1.5 shrink-0"
                >
                  <Play className="w-3.5 h-3.5" aria-hidden="true" /> Watch
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
