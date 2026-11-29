"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Play,
  Headphones,
  BookOpen,
  Search,
  X,
  Video,
  Calendar,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
} from "lucide-react";
import { Pagination } from "@/components/ui/Pagination";
import type { SermonRecord } from "@/lib/data";

type MediaKind = "all" | "video" | "audio" | "article";

const WEEKDAYS = ["S", "M", "T", "W", "T", "F", "S"] as const;
const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
] as const;
const SHORT_MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
] as const;

function toUtcDateKey(d: Date | string): string {
  const date = typeof d === "string" ? new Date(d) : d;
  if (Number.isNaN(date.getTime())) return "";
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function formatDateKeyLabel(key: string): string {
  const [y, m, d] = key.split("-").map(Number);
  if (!y || !m || !d) return key;
  return `${SHORT_MONTHS[m - 1]} ${d}, ${y}`;
}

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
  const [selectedDateKey, setSelectedDateKey] = useState<string | null>(null);
  const [selectedMonthOnly, setSelectedMonthOnly] = useState(false);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [showMonthPicker, setShowMonthPicker] = useState(false);
  const [viewYear, setViewYear] = useState<number>(2026);
  const [viewMonth, setViewMonth] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [selected, setSelected] = useState<SermonRecord | null>(null);
  const modalRef = useRef<HTMLDialogElement>(null);
  const calendarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const now = new Date();
    setViewYear(now.getFullYear());
    setViewMonth(now.getMonth());
  }, []);

  useEffect(() => {
    if (!calendarOpen) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (!calendarRef.current?.contains(e.target as Node)) {
        setCalendarOpen(false);
        setShowMonthPicker(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setCalendarOpen(false);
        setShowMonthPicker(false);
      }
    };
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [calendarOpen]);

  const sermonDateKeys = useMemo(() => {
    const set = new Set<string>();
    for (const s of sermons) {
      const k = toUtcDateKey(s.preachedAt);
      if (k) set.add(k);
    }
    return set;
  }, [sermons]);

  const calendarCells = useMemo(() => {
    const firstDay = new Date(Date.UTC(viewYear, viewMonth, 1)).getUTCDay();
    const daysInMonth = new Date(Date.UTC(viewYear, viewMonth + 1, 0)).getUTCDate();
    const cells: (number | null)[] = [];
    for (let i = 0; i < firstDay; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(d);
    return cells;
  }, [viewMonth, viewYear]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return sermons.filter((s) => {
      if (format !== "all" && getMediaKind(s) !== format) return false;
      if (selectedDateKey) {
        if (toUtcDateKey(s.preachedAt) !== selectedDateKey) return false;
      } else if (selectedMonthOnly) {
        const d = new Date(s.preachedAt);
        if (d.getUTCFullYear() !== viewYear || d.getUTCMonth() !== viewMonth) return false;
      }
      if (q) {
        const hay = `${s.title} ${s.preacher} ${s.series || ""} ${s.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [format, query, selectedDateKey, selectedMonthOnly, sermons, viewMonth, viewYear]);

  const dateFilterLabel = selectedDateKey
    ? formatDateKeyLabel(selectedDateKey)
    : selectedMonthOnly
      ? `${SHORT_MONTHS[viewMonth]} ${viewYear}`
      : "Any Date";

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const visibleItems = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const openModal = (sermon: SermonRecord) => {
    setSelected(sermon);
    modalRef.current?.showModal();
  };

  const closeModal = () => {
    modalRef.current?.close();
    setSelected(null);
  };

  return (
    <section className="py-5 md:py-7 px-4 md:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-3 sm:space-y-4">
        {/* Header */}
        <div className="space-y-1">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--church-accent)]">
            Media &amp; Teachings Archive
          </p>
          <h1 className="font-heading text-2xl sm:text-3xl font-bold leading-tight">
            {title}
          </h1>
          <p className="text-xs sm:text-sm text-[var(--church-muted)]">{subtitle}</p>
        </div>

        {/* Sticky Search & Filter Controls */}
        <div className="sticky top-14 z-30 -mx-4 md:-mx-6 lg:-mx-8 px-4 md:px-6 lg:px-8 py-1.5 sm:py-2 bg-[var(--church-bg)]/95 backdrop-blur-md border-b border-[var(--church-border)]">
          <search className="grid grid-cols-12 gap-1.5 sm:gap-2.5 items-center">
            <div ref={calendarRef} className="col-span-12 md:col-span-8 relative">
              <div className="church-input !p-0 !min-h-[38px] sm:!min-h-[42px] flex items-center focus-within:border-[var(--church-primary)] focus-within:ring-2 focus-within:ring-[var(--church-primary)]/15 transition-all">
                <div className="relative flex-1 min-w-0">
                  <Search
                    className="w-4 h-4 text-[var(--church-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => {
                      setQuery(e.target.value);
                      setCurrentPage(1);
                    }}
                    placeholder="Search sermons..."
                    aria-label="Search sermons"
                    className={`w-full min-w-0 bg-transparent py-1.5 sm:py-2 pl-10 text-sm text-[var(--church-fg)] placeholder:text-[var(--church-muted)] focus:outline-none ${
                      query ? "pr-8" : "pr-2"
                    }`}
                  />
                  {query && (
                    <button
                      type="button"
                      onClick={() => {
                        setQuery("");
                        setCurrentPage(1);
                      }}
                      aria-label="Clear search"
                      className="absolute right-1.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full inline-flex items-center justify-center text-[var(--church-muted)] hover:text-[var(--church-fg)]"
                    >
                      <X className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>

                <div className="border-l border-[var(--church-border)] pl-1 pr-1.5 shrink-0 flex items-center gap-0.5">
                  <button
                    type="button"
                    aria-haspopup="dialog"
                    aria-expanded={calendarOpen}
                    onClick={() => {
                      setCalendarOpen((prev) => !prev);
                      setShowMonthPicker(false);
                    }}
                    className={`h-[30px] px-2 rounded text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                      selectedDateKey || selectedMonthOnly
                        ? "text-[var(--church-primary)]"
                        : "text-[var(--church-muted)] hover:text-[var(--church-fg)]"
                    }`}
                  >
                    <Calendar className="w-3.5 h-3.5 text-[var(--church-accent)] shrink-0" aria-hidden="true" />
                    <span className="whitespace-nowrap">{dateFilterLabel}</span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 shrink-0 transition-transform duration-150 ${
                        calendarOpen ? "rotate-180" : ""
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {(selectedDateKey || selectedMonthOnly) && (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedDateKey(null);
                        setSelectedMonthOnly(false);
                        setCurrentPage(1);
                      }}
                      aria-label="Clear date filter"
                      className="w-5 h-5 rounded-full inline-flex items-center justify-center text-[var(--church-muted)] hover:text-[var(--church-fg)]"
                    >
                      <X className="w-3 h-3" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>

              {/* Embedded Calendar Popover */}
              {calendarOpen && (
                <div
                  role="dialog"
                  aria-label="Filter sermons by date"
                  className="absolute right-0 top-[calc(100%+6px)] z-40 w-[min(20rem,calc(100vw-2rem))] rounded-[var(--church-radius)] border border-[var(--church-border)] bg-[var(--church-surface)] p-3.5 shadow-xl space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={goPrevMonth}
                      aria-label="Previous month"
                      className="w-7 h-7 rounded-md border border-[var(--church-border)] inline-flex items-center justify-center hover:bg-[var(--church-secondary)]"
                    >
                      <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      onClick={() => setShowMonthPicker((p) => !p)}
                      className="px-2.5 py-1 rounded-md text-xs font-bold inline-flex items-center gap-1 hover:bg-[var(--church-secondary)]"
                    >
                      <span>{MONTH_NAMES[viewMonth]} {viewYear}</span>
                      <ChevronDown
                        className={`w-3.5 h-3.5 transition-transform ${showMonthPicker ? "rotate-180" : ""}`}
                        aria-hidden="true"
                      />
                    </button>

                    <button
                      type="button"
                      onClick={goNextMonth}
                      aria-label="Next month"
                      className="w-7 h-7 rounded-md border border-[var(--church-border)] inline-flex items-center justify-center hover:bg-[var(--church-secondary)]"
                    >
                      <ChevronRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>

                  {showMonthPicker ? (
                    <div className="space-y-2.5 pt-1">
                      <div className="flex items-center justify-between px-1">
                        <button
                          type="button"
                          onClick={() => setViewYear((y) => y - 1)}
                          aria-label="Previous year"
                          className="w-7 h-7 rounded-md border border-[var(--church-border)] inline-flex items-center justify-center hover:bg-[var(--church-secondary)]"
                        >
                          <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                        <span className="text-xs font-bold tabular-nums">{viewYear}</span>
                        <button
                          type="button"
                          onClick={() => setViewYear((y) => y + 1)}
                          aria-label="Next year"
                          className="w-7 h-7 rounded-md border border-[var(--church-border)] inline-flex items-center justify-center hover:bg-[var(--church-secondary)]"
                        >
                          <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                      <div className="grid grid-cols-4 gap-1.5">
                        {SHORT_MONTHS.map((mName, idx) => (
                          <button
                            key={mName}
                            type="button"
                            onClick={() => {
                              setViewMonth(idx);
                              setShowMonthPicker(false);
                            }}
                            className={`py-1.5 rounded-md text-xs font-semibold transition-colors ${
                              viewMonth === idx
                                ? "bg-[var(--church-primary)] text-[var(--church-primary-fg)]"
                                : "hover:bg-[var(--church-secondary)] text-[var(--church-fg)]"
                            }`}
                          >
                            {mName}
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="grid grid-cols-7 text-center text-[11px] font-bold text-[var(--church-muted)]">
                        {WEEKDAYS.map((w, i) => (
                          <span key={i} className="py-1">
                            {w}
                          </span>
                        ))}
                      </div>
                      <div className="grid grid-cols-7 gap-1 text-center">
                        {calendarCells.map((day, idx) => {
                          if (!day) return <span key={`empty-${idx}`} />;
                          const key = `${viewYear}-${String(viewMonth + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
                          const hasSermon = sermonDateKeys.has(key);
                          const isSelected = selectedDateKey === key;
                          return (
                            <button
                              key={key}
                              type="button"
                              onClick={() => {
                                setSelectedDateKey(isSelected ? null : key);
                                setSelectedMonthOnly(false);
                                setCurrentPage(1);
                                setCalendarOpen(false);
                              }}
                              className={`relative h-8 rounded-md text-xs font-medium inline-flex items-center justify-center transition-colors ${
                                isSelected
                                  ? "bg-[var(--church-primary)] text-[var(--church-primary-fg)] font-bold"
                                  : hasSermon
                                    ? "bg-[var(--church-secondary)] text-[var(--church-primary)] font-bold hover:bg-[var(--church-accent)]/20"
                                    : "hover:bg-[var(--church-secondary)] text-[var(--church-fg)]"
                              }`}
                            >
                              {day}
                              {hasSermon && !isSelected && (
                                <span className="absolute bottom-1 w-1 h-1 rounded-full bg-[var(--church-accent)]" />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </>
                  )}

                  <div className="pt-2 border-t border-[var(--church-border)] flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedDateKey(null);
                        setSelectedMonthOnly(true);
                        setCurrentPage(1);
                        setCalendarOpen(false);
                      }}
                      className="text-xs font-semibold text-[var(--church-primary)] hover:underline"
                    >
                      Filter {SHORT_MONTHS[viewMonth]} {viewYear}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedDateKey(null);
                        setSelectedMonthOnly(false);
                        setCurrentPage(1);
                        setCalendarOpen(false);
                      }}
                      className="text-xs font-semibold text-[var(--church-muted)] hover:text-[var(--church-fg)]"
                    >
                      Any Date
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div
              role="tablist"
              aria-label="Filter by media type"
              className="col-span-12 md:col-span-4 inline-flex items-center justify-between gap-1 p-0.5 sm:p-1 rounded-full bg-[var(--church-surface)] border border-[var(--church-border)]"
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
                    setCurrentPage(1);
                  }}
                  className={`flex-1 py-1 sm:py-1.5 rounded-full text-xs font-semibold transition-colors ${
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
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-5">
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
                  className="group cursor-pointer church-card overflow-hidden flex flex-row sm:flex-col hover:border-[var(--church-accent)] transition-all"
                >
                  <div className="relative w-28 sm:w-full shrink-0 sm:aspect-video bg-[var(--church-primary)]/10 overflow-hidden">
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
                        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 sm:w-11 sm:h-11 rounded-full bg-white/90 text-[var(--church-primary)] group-hover:bg-[var(--church-accent)] group-hover:text-white flex items-center justify-center shadow-lg transition-colors"
                      >
                        {kind === "video" ? (
                          <Play className="w-3.5 h-3.5 sm:w-5 sm:h-5 ml-0.5 fill-current" />
                        ) : (
                          <Headphones className="w-3.5 h-3.5 sm:w-5 sm:h-5" />
                        )}
                      </span>
                    )}

                    {/* Compact mobile type pill */}
                    <span className="sm:hidden absolute bottom-1.5 left-1.5 px-1.5 py-0.5 rounded bg-black/70 text-white text-[9px] font-bold uppercase tracking-wider inline-flex items-center gap-1">
                      {kind === "video" ? "Video" : kind === "audio" ? "Audio" : "Message"}
                    </span>

                    <div className="hidden sm:flex absolute top-2.5 left-2.5 right-2.5 items-center justify-between gap-2">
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

                  <div className="p-2.5 sm:p-4 flex-1 min-w-0 flex flex-col justify-between gap-1.5 sm:gap-2.5">
                    <div className="space-y-0.5 sm:space-y-1">
                      <p className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider text-[var(--church-accent)] truncate">
                        {sermon.preacher}
                      </p>
                      <h2 className="font-heading text-sm sm:text-lg font-bold leading-snug line-clamp-2 sm:line-clamp-1 group-hover:text-[var(--church-primary)]">
                        {sermon.title}
                      </h2>
                      <p className="text-[11px] sm:text-xs text-[var(--church-muted)] truncate sm:whitespace-normal sm:line-clamp-2">
                        {sermon.description}
                      </p>
                    </div>

                    <div className="pt-1.5 sm:pt-2 border-t border-[var(--church-border)] flex items-center justify-between text-[10px] sm:text-[11px] text-[var(--church-muted)]">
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

        <Pagination
          currentPage={currentPage}
          totalItems={filtered.length}
          pageSize={PAGE_SIZE}
          onPageChange={setCurrentPage}
        />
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
