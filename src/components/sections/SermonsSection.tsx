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
            <div className="lg:col-span-6 flex flex-col gap-3">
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
                    className="group cursor-pointer church-card p-3 sm:p-3.5 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-3.5 hover:border-[var(--church-accent)] transition-all"
                  >
                    <div className="relative w-full sm:w-36 aspect-video rounded-md overflow-hidden bg-[var(--church-primary)]/10 shrink-0">
                      {thumb && (
                        <img
                          src={thumb}
                          alt={sermon.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      )}
                      <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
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
                    </div>

                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider">
                        <span
                          className={`px-2 py-0.5 rounded ${
                            kind === "video"
                              ? "bg-[var(--church-primary)]/10 text-[var(--church-primary)]"
                              : kind === "audio"
                                ? "bg-[var(--church-accent)]/15 text-[var(--church-accent)]"
                                : "bg-[var(--church-secondary)] text-[var(--church-muted)]"
                          }`}
                        >
                          {kind === "video" ? "Video" : kind === "audio" ? "Audio" : "Message"}
                        </span>
                        <span className="text-[var(--church-muted)]">{sermon.preacher}</span>
                      </div>
                      <h3 className="font-heading text-base font-bold leading-snug line-clamp-2 group-hover:text-[var(--church-primary)]">
                        {sermon.title}
                      </h3>
                      <p className="text-xs text-[var(--church-muted)] line-clamp-2 leading-relaxed">
                        {sermon.description}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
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
