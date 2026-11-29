"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { Play, Headphones, BookOpen, ArrowRight, X, Video } from "lucide-react";
import type { SectionConfig } from "@/config/church.config";
import type { SermonRecord } from "@/lib/data";

type SermonsConfig = Extract<SectionConfig, { type: "sermons" }>;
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

export function SermonsSection({
  config,
  sermons,
}: {
  config: SermonsConfig;
  sermons: SermonRecord[];
}) {
  const [filter, setFilter] = useState<MediaKind>("all");
  const [selected, setSelected] = useState<SermonRecord | null>(null);
  const modalRef = useRef<HTMLDialogElement>(null);

  const items = useMemo(() => {
    const filtered =
      filter === "all"
        ? sermons
        : sermons.filter((s) => getMediaKind(s) === filter);
    return filtered.slice(0, config.maxItems ?? 4);
  }, [config.maxItems, filter, sermons]);

  const openMediaModal = (sermon: SermonRecord) => {
    setSelected(sermon);
    modalRef.current?.showModal();
  };

  const closeModal = () => {
    modalRef.current?.close();
    setSelected(null);
  };

  const featured = items[0];
  const rest = items.slice(1);

  return (
    <section id="sermons" className="church-section">
      <div className="max-w-7xl mx-auto space-y-5">
        {/* Header + Media Type Filter Pills */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--church-accent)]">
              Media &amp; Teachings
            </p>
            <Link
              href="/sermons"
              className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-[var(--church-primary)] hover:underline whitespace-nowrap shrink-0"
            >
              Full Library <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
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
              aria-label="Filter sermons by format"
              className="inline-flex items-center gap-1 p-1 rounded-full bg-[var(--church-surface)] border border-[var(--church-border)]"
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
                  aria-selected={filter === tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors ${
                    filter === tab.id
                      ? "bg-[var(--church-primary)] text-[var(--church-primary-fg)]"
                      : "text-[var(--church-muted)] hover:text-[var(--church-fg)]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>
        </div>

        {/* Sleek Featured + Compact Playlist Layout */}
        {items.length === 0 ? (
          <div className="church-card p-6 text-center text-sm text-[var(--church-muted)]">
            No items in this category yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            {/* Left Featured Card */}
            {featured && (() => {
              const kind = getMediaKind(featured);
              const ytId = getYoutubeId(featured.videoUrl);
              const thumb =
                featured.thumbnailUrl ||
                (ytId ? `https://img.youtube.com/vi/${ytId}/hqdefault.jpg` : null);

              return (
                <article
                  onClick={() => openMediaModal(featured)}
                  className="lg:col-span-6 group cursor-pointer relative overflow-hidden rounded-[var(--church-radius)] bg-black text-white min-h-[260px] sm:min-h-[300px] flex items-end shadow-lg"
                >
                  {thumb && (
                    <img
                      src={thumb}
                      alt={featured.title}
                      className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-black/15" />

                  {/* Center Overlay Play / Audio / Read Indicator */}
                  {kind !== "article" && (
                    <span
                      aria-hidden="true"
                      className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-14 h-14 rounded-full bg-[var(--church-accent)] text-white flex items-center justify-center shadow-2xl group-hover:scale-110 transition-transform"
                    >
                      {kind === "video" ? (
                        <Play className="w-6 h-6 ml-0.5 fill-current" />
                      ) : (
                        <Headphones className="w-6 h-6" />
                      )}
                    </span>
                  )}

                  {/* Top Badge Row */}
                  <div className="absolute top-4 left-4 right-4 z-10 flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-wider">
                    <span className="px-2.5 py-1 rounded-full bg-black/45 backdrop-blur-sm border border-white/15 inline-flex items-center gap-1.5">
                      {kind === "video" && <Video className="w-3 h-3" aria-hidden="true" />}
                      {kind === "audio" && <Headphones className="w-3 h-3" aria-hidden="true" />}
                      {kind === "article" && <BookOpen className="w-3 h-3" aria-hidden="true" />}
                      {kind === "video" ? "Video Sermon" : kind === "audio" ? "Audio Message" : "Written Message"}
                    </span>
                    {featured.series && (
                      <span className="hidden sm:inline-flex px-2.5 py-1 rounded-full bg-black/35 backdrop-blur-sm text-white/85">
                        {featured.series}
                      </span>
                    )}
                  </div>

                  {/* Bottom Title & Description */}
                  <div className="relative z-10 p-5 sm:p-6 pt-24 w-full space-y-1.5">
                    <h3 className="font-heading text-xl sm:text-2xl font-bold leading-snug">
                      {featured.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-white/85 line-clamp-2 leading-relaxed">
                      {featured.preacher} — {featured.description}
                    </p>
                  </div>
                </article>
              );
            })()}

            {/* Right Compact Playlist of Videos, Audios & Written Messages */}
            <div className="lg:col-span-6 flex flex-col gap-2.5 sm:gap-3">
              {rest.map((sermon) => {
                const kind = getMediaKind(sermon);
                const ytId = getYoutubeId(sermon.videoUrl);
                const thumb =
                  sermon.thumbnailUrl ||
                  (ytId ? `https://img.youtube.com/vi/${ytId}/hqdefault.jpg` : null);

                return (
                  <article
                    key={sermon.id}
                    onClick={() => openMediaModal(sermon)}
                    className="group cursor-pointer church-card overflow-hidden p-0 sm:p-3.5 flex flex-row items-stretch sm:items-center gap-0 sm:gap-3.5 hover:border-[var(--church-accent)] transition-all"
                  >
                    <div className="relative w-28 sm:w-36 sm:aspect-video sm:rounded-md overflow-hidden bg-[var(--church-primary)]/10 shrink-0">
                      {thumb && (
                        <img
                          src={thumb}
                          alt={sermon.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      )}
                      <div className="absolute inset-0 bg-black/25 flex items-center justify-center">
                        {kind === "video" && (
                          <span className="w-8 h-8 rounded-full bg-white/90 text-[var(--church-primary)] flex items-center justify-center shadow group-hover:bg-[var(--church-accent)] group-hover:text-white transition-colors">
                            <Play className="w-4 h-4 ml-0.5 fill-current" aria-hidden="true" />
                          </span>
                        )}
                        {kind === "audio" && (
                          <span className="w-8 h-8 rounded-full bg-white/90 text-[var(--church-primary)] flex items-center justify-center shadow group-hover:bg-[var(--church-accent)] group-hover:text-white transition-colors">
                            <Headphones className="w-4 h-4" aria-hidden="true" />
                          </span>
                        )}
                      </div>
                      <span className="sm:hidden absolute bottom-1.5 left-1.5 px-1.5 py-0.5 rounded bg-black/70 text-white text-[9px] font-bold uppercase tracking-wider">
                        {kind === "video" ? "Video" : kind === "audio" ? "Audio" : "Message"}
                      </span>
                    </div>

                    <div className="p-2.5 sm:p-0 min-w-0 flex-1 flex flex-col justify-between gap-1">
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider">
                          <span
                            className={`hidden sm:inline-block px-2 py-0.5 rounded ${
                              kind === "video"
                                ? "bg-[var(--church-primary)]/10 text-[var(--church-primary)]"
                                : kind === "audio"
                                  ? "bg-[var(--church-accent)]/15 text-[var(--church-accent)]"
                                  : "bg-[var(--church-secondary)] text-[var(--church-muted)]"
                            }`}
                          >
                            {kind === "video" ? "Video" : kind === "audio" ? "Audio" : "Message"}
                          </span>
                          <span className="text-[var(--church-accent)] sm:text-[var(--church-muted)] truncate">
                            {sermon.preacher}
                          </span>
                        </div>
                        <h3 className="font-heading text-sm sm:text-base font-bold leading-snug line-clamp-2 group-hover:text-[var(--church-primary)]">
                          {sermon.title}
                        </h3>
                        <p className="text-[11px] sm:text-xs text-[var(--church-muted)] truncate sm:whitespace-normal sm:line-clamp-2 sm:leading-relaxed">
                          {sermon.description}
                        </p>
                      </div>

                      <div className="sm:hidden pt-1 border-t border-[var(--church-border)] flex items-center justify-between text-[10px] text-[var(--church-muted)]">
                        <span>
                          {new Date(sermon.preachedAt).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                            timeZone: "UTC",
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
          </div>
        )}
      </div>

      {/* Fullscreen Media Player / Reader Window (matches Gallery Lightbox) */}
      <dialog
        ref={modalRef}
        aria-label={selected?.title || "Sermon Player"}
        onClick={(e) => {
          if (e.target === modalRef.current) closeModal();
        }}
        className="m-0 p-0 w-dvw max-w-none h-dvh max-h-none bg-black text-white border-0 overflow-hidden"
      >
        {selected && (
          <div className="flex flex-col h-dvh w-full">
            {/* Top Bar: Close Button */}
            <div className="flex items-center justify-end px-4 sm:px-6 py-3 shrink-0">
              <button
                type="button"
                onClick={closeModal}
                aria-label="Close player"
                className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white inline-flex items-center justify-center shrink-0 transition-colors"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            {/* Center Media Stage */}
            <div className="flex-1 min-h-0 flex items-center justify-center px-3 sm:px-6 pb-4">
              <div className="w-full max-w-4xl mx-auto space-y-3">
                {selected.videoUrl && (
                  <div className="aspect-video w-full rounded-lg overflow-hidden bg-black shadow-2xl">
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
                  <div className="space-y-3 rounded-xl bg-white/5 border border-white/10 p-4">
                    {!selected.videoUrl && selected.thumbnailUrl && (
                      <img
                        src={selected.thumbnailUrl}
                        alt={selected.title}
                        className="w-full max-h-[42dvh] object-cover rounded-lg"
                      />
                    )}
                    <audio src={selected.audioUrl} controls autoPlay className="w-full" />
                  </div>
                )}

                {!selected.videoUrl && !selected.audioUrl && selected.thumbnailUrl && (
                  <img
                    src={selected.thumbnailUrl}
                    alt={selected.title}
                    className="w-full max-h-[48dvh] object-cover rounded-lg shadow-2xl"
                  />
                )}
              </div>
            </div>

            {/* Bottom Details & Message Panel */}
            <div className="px-4 sm:px-6 py-4 border-t border-white/10 bg-[#0d1117] max-h-[40dvh] overflow-y-auto shrink-0">
              <div className="max-w-4xl mx-auto space-y-1.5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--church-accent)] truncate">
                  {selected.preacher}
                  {selected.series ? ` • ${selected.series}` : ""}
                </p>
                <h3 className="font-heading text-lg sm:text-xl font-bold text-white leading-snug">
                  {selected.title}
                </h3>
                <p className="text-xs sm:text-sm text-white/80 leading-relaxed whitespace-pre-line">
                  {selected.description}
                </p>
              </div>
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
}
