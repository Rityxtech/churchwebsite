"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { ArrowRight, Expand, ChevronLeft, ChevronRight, X, Camera } from "lucide-react";
import type { SectionConfig } from "@/config/church.config";
import type { MediaRecord } from "@/lib/data";

type GalleryConfig = Extract<SectionConfig, { type: "gallery" }>;

export function GallerySection({
  config,
  media,
}: {
  config: GalleryConfig;
  media: MediaRecord[];
}) {
  const [activeAlbum, setActiveAlbum] = useState<string>("All");
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const albums = useMemo(() => {
    const unique = Array.from(
      new Set(media.map((m) => m.album).filter((a): a is string => Boolean(a)))
    );
    return ["All", ...unique];
  }, [media]);

  const items = useMemo(() => {
    const filtered =
      activeAlbum === "All"
        ? media
        : media.filter((m) => m.album === activeAlbum);
    return filtered.slice(0, config.maxItems ?? 6);
  }, [activeAlbum, config.maxItems, media]);

  const openLightbox = (idx: number) => {
    setLightboxIdx(idx);
    dialogRef.current?.showModal();
  };

  const closeLightbox = () => {
    dialogRef.current?.close();
    setLightboxIdx(null);
  };

  const currentItem = lightboxIdx !== null ? items[lightboxIdx] : null;

  const goPrev = () => {
    if (lightboxIdx === null || items.length === 0) return;
    setLightboxIdx((lightboxIdx - 1 + items.length) % items.length);
  };

  const goNext = () => {
    if (lightboxIdx === null || items.length === 0) return;
    setLightboxIdx((lightboxIdx + 1) % items.length);
  };

  const getBentoSpan = (idx: number, total: number) => {
    if (config.variant === "carousel-strip") {
      return "min-w-[260px] sm:min-w-[320px] aspect-[4/3] snap-start shrink-0";
    }
    if (total === 1) return "col-span-2 md:col-span-4 row-span-2";
    if (total === 2) return "col-span-1 md:col-span-2 row-span-2";
    if (total === 3) {
      if (idx === 0) return "col-span-2 row-span-2";
      return "col-span-1 md:col-span-2 row-span-1";
    }
    if (total === 4) {
      if (idx === 0) return "md:col-span-2 md:row-span-2";
      if (idx === 1) return "md:col-span-2 md:row-span-1";
      return "md:col-span-1 md:row-span-1";
    }
    if (total === 5) {
      if (idx === 0) return "md:col-span-2 md:row-span-2";
      return "md:col-span-1 md:row-span-1";
    }
    if (total === 6) {
      if (idx === 0) return "md:col-span-2 md:row-span-2";
      if (idx === 1 || idx === 2) return "md:col-span-1 md:row-span-1";
      return "md:col-span-2 md:row-span-1";
    }
    // 7-8+ items: 4+1+1+2 = 8 (top 2 rows), then 4 x 1-col images on row 3!
    if (idx === 0) return "md:col-span-2 md:row-span-2";
    if (idx === 3) return "md:col-span-2 md:row-span-1";
    return "md:col-span-1 md:row-span-1";
  };

  return (
    <section id="gallery" className="church-section">
      <div className="max-w-7xl mx-auto space-y-5">
        {/* Header + Album Filter Pills */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--church-accent)] inline-flex items-center gap-1.5">
              <Camera className="w-3.5 h-3.5" aria-hidden="true" />
              Captured Moments
            </p>
            <Link
              href="/gallery"
              className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-[var(--church-primary)] hover:underline whitespace-nowrap shrink-0"
            >
              Full Gallery <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
            <div className="space-y-1">
              <h2 className="font-heading text-2xl sm:text-3xl font-bold">{config.title}</h2>
              {config.subtitle && (
                <p className="text-sm text-[var(--church-muted)]">{config.subtitle}</p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3">
            <div
              role="tablist"
              aria-label="Filter gallery by album"
              className="inline-flex items-center gap-1 p-1 rounded-full bg-[var(--church-surface)] border border-[var(--church-border)] overflow-x-auto no-scrollbar max-w-full"
            >
              {albums.map((album) => (
                <button
                  key={album}
                  role="tab"
                  aria-selected={activeAlbum === album}
                  type="button"
                  onClick={() => setActiveAlbum(album)}
                  className={`px-2.5 sm:px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    activeAlbum === album
                      ? "bg-[var(--church-primary)] text-[var(--church-primary-fg)]"
                      : "text-[var(--church-muted)] hover:text-[var(--church-fg)]"
                  }`}
                >
                  {album}
                </button>
              ))}
            </div>
          </div>
        </div>
        </div>

        {/* Clean 3-col Mobile Photo Grid + Desktop Asymmetric Bento Mosaic */}
        <div
          className={
            config.variant === "carousel-strip"
              ? "no-scrollbar flex gap-3.5 overflow-x-auto pb-2 snap-x"
              : "grid grid-cols-3 md:grid-cols-4 auto-rows-[108px] sm:auto-rows-[150px] md:auto-rows-[170px] gap-1.5 sm:gap-3"
          }
        >
          {items.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => openLightbox(idx)}
              aria-label={item.title}
              className={`group relative overflow-hidden rounded-md sm:rounded-[var(--church-radius)] border border-[var(--church-border)] bg-black text-left focus-visible:outline-2 ${getBentoSpan(
                idx,
                items.length
              )}`}
            >
              {item.mediaType === "video" ? (
                <video
                  src={item.url}
                  muted
                  playsInline
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              ) : (
                <img
                  src={item.url}
                  alt={item.title}
                  className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-500 ease-out"
                />
              )}

              {/* Hover overlay on tablet/desktop only; photos stay unobstructed on mobile */}
              <div className="hidden sm:block absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

              {item.album && (
                <span className="hidden sm:inline-block absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-black/55 backdrop-blur text-[10px] font-semibold uppercase tracking-wider text-white opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                  {item.album}
                </span>
              )}

              <span
                aria-hidden="true"
                className="hidden sm:flex absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white/20 backdrop-blur text-white items-center justify-center opacity-0 scale-90 group-hover:opacity-100 group-hover:scale-100 transition-all duration-200"
              >
                <Expand className="w-3.5 h-3.5" />
              </span>

              <div className="hidden sm:block absolute bottom-0 inset-x-0 p-3 sm:p-4 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                <p className="font-heading font-bold text-sm sm:text-base leading-tight truncate">
                  {item.title}
                </p>
                {item.caption && (
                  <p className="text-[11px] sm:text-xs text-white/75 truncate mt-0.5">
                    {item.caption}
                  </p>
                )}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Interactive Lightbox Modal (Fullscreen on Mobile) */}
      <dialog
        ref={dialogRef}
        aria-label={currentItem?.title || "Gallery Lightbox"}
        onClick={(e) => {
          if (e.target === dialogRef.current) closeLightbox();
        }}
        className="m-0 w-screen h-dvh max-w-none max-h-none rounded-none sm:m-auto sm:w-[min(56rem,94dvw)] sm:h-auto sm:rounded-[var(--church-radius)] bg-[#0d1117] text-white p-0 shadow-2xl backdrop:bg-black/85 overflow-hidden"
      >
        {currentItem && (
          <div className="relative flex flex-col h-full sm:block">
            <button
              type="button"
              onClick={closeLightbox}
              aria-label="Close lightbox"
              className="absolute top-3 right-3 z-20 w-10 h-10 rounded-full bg-black/65 hover:bg-black text-white inline-flex items-center justify-center border border-white/20"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>

            <div
              className="relative flex-1 min-h-0 sm:aspect-[16/10] bg-black flex items-center justify-center touch-pan-y select-none"
              onTouchStart={(e) => {
                const t = e.touches[0];
                if (t) touchStartRef.current = { x: t.clientX, y: t.clientY };
              }}
              onTouchEnd={(e) => {
                const start = touchStartRef.current;
                const t = e.changedTouches[0];
                touchStartRef.current = null;
                if (!start || !t || items.length <= 1) return;
                const dx = t.clientX - start.x;
                const dy = t.clientY - start.y;
                if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
                  if (dx < 0) goNext();
                  else goPrev();
                }
              }}
            >
              {currentItem.mediaType === "video" ? (
                <video src={currentItem.url} controls autoPlay className="w-full h-full object-contain" />
              ) : (
                <img
                  src={currentItem.url}
                  alt={currentItem.title}
                  className="w-full h-full object-contain"
                />
              )}

              {items.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={goPrev}
                    aria-label="Previous photo"
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/60 hover:bg-black text-white inline-flex items-center justify-center border border-white/20"
                  >
                    <ChevronLeft className="w-5 h-5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={goNext}
                    aria-label="Next photo"
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/60 hover:bg-black text-white inline-flex items-center justify-center border border-white/20"
                  >
                    <ChevronRight className="w-5 h-5" aria-hidden="true" />
                  </button>
                </>
              )}
            </div>

            <div className="px-5 py-3.5 flex items-center justify-between gap-4 border-t border-white/10">
              <div>
                <p className="font-heading font-bold text-base">{currentItem.title}</p>
                {currentItem.caption && (
                  <p className="text-xs text-white/70">{currentItem.caption}</p>
                )}
              </div>
              <span className="text-xs font-mono text-white/60">
                {(lightboxIdx ?? 0) + 1} / {items.length}
              </span>
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
}
