"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Camera,
  Search,
  Expand,
  ChevronLeft,
  ChevronRight,
  X,
  Play,
  Download,
  LayoutGrid,
  Grid2x2,
} from "lucide-react";
import { CustomSelect } from "@/components/ui/CustomSelect";
import { Pagination } from "@/components/ui/Pagination";
import type { MediaRecord } from "@/lib/data";

type MediaTypeFilter = "all" | "image" | "video";
type GridDensity = "compact" | "large";

export function FullGalleryExplorer({
  title,
  subtitle,
  media,
}: {
  title: string;
  subtitle: string;
  media: MediaRecord[];
}) {
  const [query, setQuery] = useState("");
  const [activeAlbum, setActiveAlbum] = useState<string>("All");
  const [mediaType, setMediaType] = useState<MediaTypeFilter>("all");
  const [density, setDensity] = useState<GridDensity>("compact");
  const [currentPage, setCurrentPage] = useState(1);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const pageSize = density === "compact" ? 24 : 18;

  const albums = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of media) {
      if (item.album) {
        counts.set(item.album, (counts.get(item.album) ?? 0) + 1);
      }
    }
    return [
      { name: "All", count: media.length },
      ...Array.from(counts.entries()).map(([name, count]) => ({ name, count })),
    ];
  }, [media]);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return media.filter((item) => {
      if (activeAlbum !== "All" && item.album !== activeAlbum) return false;
      if (mediaType !== "all" && item.mediaType !== mediaType) return false;
      if (q) {
        const hay = `${item.title} ${item.caption ?? ""} ${item.album ?? ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [media, activeAlbum, mediaType, query]);

  const paginatedItems = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredItems.slice(start, start + pageSize);
  }, [filteredItems, currentPage, pageSize]);

  const handleAlbumChange = (album: string) => {
    setActiveAlbum(album);
    setCurrentPage(1);
  };

  const handleTypeChange = (type: MediaTypeFilter) => {
    setMediaType(type);
    setCurrentPage(1);
  };

  const handleQueryChange = (val: string) => {
    setQuery(val);
    setCurrentPage(1);
  };

  const handleDensityChange = (next: GridDensity) => {
    setDensity(next);
    setCurrentPage(1);
  };

  const openLightbox = (pageIndex: number) => {
    const globalIndex = (currentPage - 1) * pageSize + pageIndex;
    setLightboxIdx(globalIndex);
    dialogRef.current?.showModal();
  };

  const closeLightbox = () => {
    dialogRef.current?.close();
    setLightboxIdx(null);
  };

  const goPrev = () => {
    if (lightboxIdx === null || filteredItems.length === 0) return;
    setLightboxIdx((lightboxIdx - 1 + filteredItems.length) % filteredItems.length);
  };

  const goNext = () => {
    if (lightboxIdx === null || filteredItems.length === 0) return;
    setLightboxIdx((lightboxIdx + 1) % filteredItems.length);
  };

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        setLightboxIdx((prev) =>
          prev === null ? null : (prev - 1 + filteredItems.length) % filteredItems.length
        );
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        setLightboxIdx((prev) =>
          prev === null ? null : (prev + 1) % filteredItems.length
        );
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxIdx, filteredItems.length]);

  const currentItem = lightboxIdx !== null ? filteredItems[lightboxIdx] : null;

  return (
    <>
      {/* Consistent Compact Page Header */}
      <section className="py-5 md:py-6 px-4 md:px-6 lg:px-8 bg-[var(--church-secondary)]/45 border-b border-[var(--church-border)]">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1 max-w-2xl">
            <p className="text-[11px] uppercase tracking-widest font-bold text-[var(--church-accent)] inline-flex items-center gap-1.5">
              <Camera className="w-3.5 h-3.5" aria-hidden="true" />
              Captured Moments
            </p>
            <h1 className="font-heading text-2xl sm:text-3xl font-bold leading-tight">
              {title}
            </h1>
            <p className="text-xs sm:text-sm text-[var(--church-muted)]">{subtitle}</p>
          </div>
        </div>
      </section>

      {/* Main Scalable Gallery Browser */}
      <section className="py-2.5 md:py-6 px-4 md:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-3 sm:space-y-4">
          {/* Sticky Search + Embedded Media Type Filter + Album Bar */}
          <div className="sticky top-14 z-30 -mx-4 md:-mx-6 lg:-mx-8 px-4 md:px-6 lg:px-8 py-1.5 sm:py-2 bg-[var(--church-bg)]/95 backdrop-blur-md border-b border-[var(--church-border)]">
            <div className="church-card p-2 sm:p-3 flex flex-col gap-1.5 sm:gap-2">
              <div className="flex items-center gap-2.5">
                <div className="church-input !p-0 !min-h-[38px] sm:!min-h-[42px] flex-1 min-w-0 flex items-center focus-within:border-[var(--church-primary)] focus-within:ring-2 focus-within:ring-[var(--church-primary)]/15 transition-all">
                  <div className="relative flex-1 min-w-0">
                    <Search
                      className="w-4 h-4 text-[var(--church-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={query}
                      onChange={(e) => handleQueryChange(e.target.value)}
                      placeholder="Search photos..."
                      aria-label="Search gallery media"
                      className={`w-full min-w-0 bg-transparent py-1.5 sm:py-2 pl-10 text-sm text-[var(--church-fg)] placeholder:text-[var(--church-muted)] focus:outline-none ${
                        query ? "pr-8" : "pr-2"
                      }`}
                    />
                  {query && (
                    <button
                      type="button"
                      onClick={() => handleQueryChange("")}
                      aria-label="Clear search"
                      className="absolute right-1.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full inline-flex items-center justify-center text-[var(--church-muted)] hover:text-[var(--church-fg)]"
                    >
                      <X className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>

                <div className="border-l border-[var(--church-border)] pl-1 pr-1.5 shrink-0">
                  <CustomSelect
                    id="gallery-media-type"
                    value={mediaType}
                    onChange={(v) => handleTypeChange(v as MediaTypeFilter)}
                    className="!w-auto !min-h-0 !h-[30px] !border-0 !bg-transparent !shadow-none !rounded-none !py-0 !px-2 !gap-1 text-xs font-semibold text-[var(--church-muted)] hover:text-[var(--church-fg)] focus:!ring-0"
                    options={[
                      { value: "all", label: "All Media" },
                      { value: "image", label: "Photos" },
                      { value: "video", label: "Videos" },
                    ]}
                  />
                </div>
              </div>

              <div className="hidden sm:inline-flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleDensityChange("compact")}
                    aria-label="4-column compact grid"
                    title="4-column compact grid"
                    className={`p-1.5 rounded transition-colors ${
                      density === "compact"
                        ? "bg-[var(--church-secondary)] text-[var(--church-primary)]"
                        : "text-[var(--church-muted)] hover:text-[var(--church-fg)]"
                    }`}
                  >
                    <LayoutGrid className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDensityChange("large")}
                    aria-label="3-column large grid"
                    title="3-column large grid"
                    className={`p-1.5 rounded transition-colors ${
                      density === "large"
                        ? "bg-[var(--church-secondary)] text-[var(--church-primary)]"
                        : "text-[var(--church-muted)] hover:text-[var(--church-fg)]"
                    }`}
                  >
                    <Grid2x2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

            {/* Scrollable Album Filter Bar */}
            {albums.length > 1 && (
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-1.5 border-t border-[var(--church-border)]">
                {albums.map((album) => {
                  const active = activeAlbum === album.name;
                  return (
                    <button
                      key={album.name}
                      type="button"
                      onClick={() => handleAlbumChange(album.name)}
                      className={`px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full text-xs font-semibold whitespace-nowrap inline-flex items-center gap-1.5 transition-colors shrink-0 ${
                        active
                          ? "bg-[var(--church-primary)] text-[var(--church-primary-fg)]"
                          : "bg-[var(--church-secondary)]/60 text-[var(--church-muted)] hover:text-[var(--church-fg)] hover:bg-[var(--church-secondary)]"
                      }`}
                    >
                      <span>{album.name}</span>
                      <span
                        className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                          active ? "bg-white/20 text-white" : "bg-[var(--church-surface)]"
                        }`}
                      >
                        {album.count}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
            </div>
          </div>

          {/* Gallery Grid */}
          {paginatedItems.length === 0 ? (
            <div className="church-card p-10 text-center space-y-2">
              <p className="font-heading text-lg font-bold">No matching media found</p>
              <p className="text-sm text-[var(--church-muted)]">
                Try clearing your search or switching to another album.
              </p>
            </div>
          ) : (
            <>
              <div
                className={`grid gap-1.5 sm:gap-4 ${
                  density === "compact"
                    ? "grid-cols-3 lg:grid-cols-4"
                    : "grid-cols-2 lg:grid-cols-3"
                }`}
              >
                {paginatedItems.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => openLightbox(idx)}
                    aria-label={item.title}
                    className="group relative aspect-square sm:aspect-[4/3] rounded-md sm:rounded-[var(--church-radius)] overflow-hidden bg-[var(--church-secondary)] text-left shadow-sm hover:shadow-xl transition-all duration-300 border border-[var(--church-border)] focus-visible:ring-2 focus-visible:ring-[var(--church-accent)]"
                  >
                    {item.mediaType === "video" ? (
                      <video
                        src={item.url}
                        muted
                        playsInline
                        preload="metadata"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <img
                        src={item.url}
                        alt={item.title}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    )}

                    {/* Clean hover overlay on tablet/desktop only; photos stay unobstructed on mobile */}
                    <div className="hidden sm:block absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200" />

                    <div className="absolute top-1.5 left-1.5 sm:top-2.5 sm:left-2.5 flex items-center gap-1.5">
                      {item.album && (
                        <span className="hidden sm:inline-block px-2.5 py-0.5 rounded-full bg-black/55 backdrop-blur text-[10px] font-semibold uppercase tracking-wider text-white opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                          {item.album}
                        </span>
                      )}
                      {item.mediaType === "video" && (
                        <span className="w-6 h-6 rounded-full bg-black/65 backdrop-blur text-white inline-flex items-center justify-center shadow">
                          <Play className="w-3 h-3 fill-current" aria-hidden="true" />
                        </span>
                      )}
                    </div>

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

              <Pagination
                currentPage={currentPage}
                totalItems={filteredItems.length}
                pageSize={pageSize}
                onPageChange={setCurrentPage}
              />
            </>
          )}
        </div>
      </section>

      {/* Keyboard-Navigable Lightbox Modal (Fullscreen on Mobile) */}
      <dialog
        ref={dialogRef}
        aria-label={currentItem?.title || "Gallery Lightbox"}
        onClick={(e) => {
          if (e.target === dialogRef.current) closeLightbox();
        }}
        className="m-0 w-screen h-dvh max-w-none max-h-none rounded-none sm:m-auto sm:w-[min(60rem,94dvw)] sm:h-auto sm:rounded-[var(--church-radius)] bg-[#0d1117] text-white p-0 shadow-2xl backdrop:bg-black/85 overflow-hidden"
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
                if (!start || !t || filteredItems.length <= 1) return;
                const dx = t.clientX - start.x;
                const dy = t.clientY - start.y;
                if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
                  if (dx < 0) goNext();
                  else goPrev();
                }
              }}
            >
              {currentItem.mediaType === "video" ? (
                <video
                  src={currentItem.url}
                  controls
                  autoPlay
                  className="w-full h-full object-contain"
                />
              ) : (
                <img
                  src={currentItem.url}
                  alt={currentItem.title}
                  className="w-full h-full object-contain"
                />
              )}

              {filteredItems.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={goPrev}
                    aria-label="Previous item"
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/60 hover:bg-black text-white inline-flex items-center justify-center border border-white/20"
                  >
                    <ChevronLeft className="w-5 h-5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={goNext}
                    aria-label="Next item"
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/60 hover:bg-black text-white inline-flex items-center justify-center border border-white/20"
                  >
                    <ChevronRight className="w-5 h-5" aria-hidden="true" />
                  </button>
                </>
              )}
            </div>

            <div className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-4 border-t border-white/10">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <p className="font-heading font-bold text-base truncate">
                    {currentItem.title}
                  </p>
                  {currentItem.album && (
                    <span className="px-2 py-0.5 rounded-full bg-white/10 text-[10px] font-semibold uppercase tracking-wider text-white/80">
                      {currentItem.album}
                    </span>
                  )}
                </div>
                {currentItem.caption && (
                  <p className="text-xs text-white/70 truncate">{currentItem.caption}</p>
                )}
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <span className="text-xs font-mono text-white/60">
                  {(lightboxIdx ?? 0) + 1} / {filteredItems.length}
                </span>
                <a
                  href={currentItem.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  download
                  className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  Open Original
                </a>
              </div>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
