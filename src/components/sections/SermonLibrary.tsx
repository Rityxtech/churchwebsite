"use client";

import { useMemo, useRef, useState } from "react";
import {
  Play,
  Headphones,
  BookOpen,
  Search,
  X,
  Video,
  Calendar,
} from "lucide-react";
import { CustomSelect } from "@/components/ui/CustomSelect";
import type { SermonRecord } from "@/lib/data";

type MediaKind = "all" | "video" | "audio" | "article";

function getMediaKind(sermon: SermonRecord): "video" | "audio" | "article" {
  if (sermon.videoUrl) return "video";
  if (sermon.audioUrl) return "audio";
  return "article";
}

function getYoutubeId(url: string | null): string | null {
  if (!url) return null;
  const match = url.match(/(?:v=|youtu\.be\/|embed\/)([A-Za-z0-9_-]{11})/);
  return match ? match[1] : null;
}

const PAGE_SIZE = 9;

export function SermonLibrary({
  title,
  subtitle,
  sermons,
}: {
  title: string;
  subtitle: string;
  sermons: SermonRecord[];
}) {
  const [query, setQuery] = useState("");
  const [format, setFormat] = useState<MediaKind>("all");
  const [seriesFilter, setSeriesFilter] = useState("All Series");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [selected, setSelected] = useState<SermonRecord | null>(null);
  const modalRef = useRef<HTMLDialogElement>(null);

  const seriesOptions = useMemo(() => {
    const unique = Array.from(
      new Set(sermons.map((s) => s.series).filter((s): s is string => Boolean(s)))
    );
    return ["All Series", ...unique];
  }, [sermons]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return sermons.filter((s) => {
      if (format !== "all" && getMediaKind(s) !== format) return false;
      if (seriesFilter !== "All Series" && s.series !== seriesFilter) return false;
      if (q) {
        const hay = `${s.title} ${s.preacher} ${s.series || ""} ${s.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [format, query, seriesFilter, sermons]);

  const visibleItems = filtered.slice(0, visibleCount);
  const hasMore = visibleCount < filtered.length;

  const openModal = (sermon: SermonRecord) => {
    setSelected(sermon);
    modalRef.current?.showModal();
  };

  const closeModal = () => {
    modalRef.current?.close();
    setSelected(null);
  };

  return (
    <section className="church-section">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header + Scalable Search & Filter Controls */}
        <div className="space-y-4 border-b border-[var(--church-border)] pb-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--church-accent)]">
                Media & Teachings Archive
              </p>
              <h1 className="font-heading text-3xl sm:text-4xl font-bold">{title}</h1>
              <p className="text-sm text-[var(--church-muted)] mt-1">{subtitle}</p>
            </div>
            <p className="text-xs font-medium text-[var(--church-muted)] shrink-0">
              Showing {visibleItems.length} of {filtered.length} teachings
            </p>
          </div>

          <search className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
            <div className="md:col-span-5 relative">
              <Search
                className="w-4 h-4 text-[var(--church-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setVisibleCount(PAGE_SIZE);
                }}
                placeholder="Search sermons, preachers, or topics..."
                aria-label="Search sermons"
                className="church-input !min-h-[42px] !py-2 !pl-10 text-sm"
              />
            </div>

            <div className="md:col-span-3">
              <CustomSelect
                value={seriesFilter}
                onChange={(val) => {
                  setSeriesFilter(val);
                  setVisibleCount(PAGE_SIZE);
                }}
                options={seriesOptions}
                className="!min-h-[42px] !py-2 text-sm"
              />
            </div>

            <div
              role="tablist"
              aria-label="Filter by media type"
              className="md:col-span-4 inline-flex items-center justify-between gap-1 p-1 rounded-full bg-[var(--church-surface)] border border-[var(--church-border)]"
            >
              {(
                [
                  { id: "all", label: "All" },
                  { id: "video", label: "Videos" },
                  { id: "audio", label: "Audio" },
                  { id: "article", label: "Messages" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  role="tab"
                  aria-selected={format === tab.id}
                  type="button"
                  onClick={() => {
                    setFormat(tab.id);
                    setVisibleCount(PAGE_SIZE);
                  }}
                  className={`flex-1 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                    format === tab.id
                      ? "bg-[var(--church-primary)] text-[var(--church-primary-fg)]"
                      : "text-[var(--church-muted)] hover:text-[var(--church-fg)]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </search>
        </div>

        {/* Scalable 3-Column Grid */}
        {visibleItems.length === 0 ? (
          <div className="church-card p-10 text-center space-y-2">
            <p className="font-heading text-lg font-bold">No matching teachings found</p>
            <p className="text-sm text-[var(--church-muted)]">
              Try clearing your search or switching the series/format filter.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {visibleItems.map((sermon) => {
              const kind = getMediaKind(sermon);
              const ytId = getYoutubeId(sermon.videoUrl);
              const thumb =
                sermon.thumbnailUrl ||
                (ytId ? `https://img.youtube.com/vi/${ytId}/hqdefault.jpg` : null);

              return (
                <article
                  key={sermon.id}
                  onClick={() => openModal(sermon)}
                  className="group cursor-pointer church-card overflow-hidden flex flex-col hover:border-[var(--church-accent)] transition-all"
                >
                  <div className="relative aspect-video bg-[var(--church-primary)]/10 overflow-hidden">
                    {thumb && (
                      <img
                        src={thumb}
                        alt={sermon.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent" />

                    {kind !== "article" && (
                      <span
                        aria-hidden="true"
                        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/90 text-[var(--church-primary)] group-hover:bg-[var(--church-accent)] group-hover:text-white flex items-center justify-center shadow-lg transition-colors"
                      >
                        {kind === "video" ? (
                          <Play className="w-5 h-5 ml-0.5 fill-current" />
                        ) : (
                          <Headphones className="w-5 h-5" />
                        )}
                      </span>
                    )}

                    <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-black/65 backdrop-blur text-white text-[10px] font-bold uppercase tracking-wider inline-flex items-center gap-1">
                        {kind === "video" && <Video className="w-3 h-3" aria-hidden="true" />}
                        {kind === "audio" && <Headphones className="w-3 h-3" aria-hidden="true" />}
                        {kind === "article" && <BookOpen className="w-3 h-3" aria-hidden="true" />}
                        {kind === "video" ? "Video" : kind === "audio" ? "Audio" : "Message"}
                      </span>
                      {sermon.series && (
                        <span className="px-2 py-0.5 rounded bg-white/85 text-[var(--church-fg)] text-[10px] font-semibold truncate max-w-[55%]">
                          {sermon.series}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="p-4 flex-1 flex flex-col justify-between space-y-2.5">
                    <div className="space-y-1">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--church-accent)] truncate">
                        {sermon.preacher}
                      </p>
                      <h2 className="font-heading text-lg font-bold leading-snug line-clamp-1 group-hover:text-[var(--church-primary)]">
                        {sermon.title}
                      </h2>
                      <p className="text-xs text-[var(--church-muted)] line-clamp-2">
                        {sermon.description}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-[var(--church-border)] flex items-center justify-between text-[11px] text-[var(--church-muted)]">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3 h-3" aria-hidden="true" />
                        {new Date(sermon.preachedAt).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </span>
                      <span className="font-semibold text-[var(--church-primary)]">
                        {kind === "video" ? "Watch →" : kind === "audio" ? "Listen →" : "Read →"}
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {hasMore && (
          <div className="flex justify-center pt-2">
            <button
              type="button"
              onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
              className="church-btn-primary px-6 py-2.5 text-sm font-semibold"
            >
              Load More Teachings ({filtered.length - visibleCount} remaining)
            </button>
          </div>
        )}
      </div>

      {/* Native In-Page Media Player / Reader Modal */}
      <dialog
        ref={modalRef}
        aria-label={selected?.title || "Sermon Player"}
        onClick={(e) => {
          if (e.target === modalRef.current) closeModal();
        }}
        className="m-auto w-[min(46rem,94dvw)] max-h-[90dvh] rounded-[var(--church-radius)] bg-[var(--church-surface)] text-[var(--church-fg)] p-0 shadow-2xl backdrop:bg-black/70 overflow-hidden"
      >
        {selected && (
          <div className="flex flex-col max-h-[90dvh]">
            <div className="flex items-center justify-between px-4 py-2.5 border-b border-[var(--church-border)] shrink-0">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold text-[var(--church-accent)] uppercase">
                  {selected.preacher}
                </p>
                <h3 className="font-heading text-base sm:text-lg font-bold truncate">{selected.title}</h3>
              </div>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Close player"
                className="w-8 h-8 rounded-md border border-[var(--church-border)] inline-flex items-center justify-center shrink-0"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="p-3.5 space-y-2.5 overflow-y-auto">
              {selected.videoUrl && (
                <div className="aspect-video max-h-[55dvh] w-full rounded-md overflow-hidden bg-black">
                  {getYoutubeId(selected.videoUrl) ? (
                    <iframe
                      src={`https://www.youtube.com/embed/${getYoutubeId(selected.videoUrl)}`}
                      title={selected.title}
                      allowFullScreen
                      className="w-full h-full border-0"
                    />
                  ) : (
                    <video src={selected.videoUrl} controls autoPlay className="w-full h-full" />
                  )}
                </div>
              )}

              {selected.audioUrl && (
                <audio src={selected.audioUrl} controls autoPlay className="w-full" />
              )}

              <p className="text-sm text-[var(--church-muted)] leading-relaxed">
                {selected.description}
              </p>
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
}
