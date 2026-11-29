"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  Calendar as CalendarIcon,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  Search,
  Sparkles,
  ArrowRight,
  RotateCcw,
} from "lucide-react";
import { Pagination } from "@/components/ui/Pagination";
import type { ServiceRecord } from "@/lib/data";

type EventFilter = "all" | "weekly" | "special";
type TimeframeFilter = "all" | "upcoming" | "past" | "range";

const WEEKDAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;
const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

const PAGE_SIZE = 6;

function matchesWeekday(dayOfWeek: string, weekdayIndex: number): boolean {
  const normalized = dayOfWeek.toLowerCase();
  const map: Record<number, string[]> = {
    0: ["sunday", "sundays"],
    1: ["monday", "mondays"],
    2: ["tuesday", "tuesdays"],
    3: ["wednesday", "wednesdays"],
    4: ["thursday", "thursdays"],
    5: ["friday", "fridays"],
    6: ["saturday", "saturdays"],
  };
  return (map[weekdayIndex] ?? []).some((key) => normalized.includes(key));
}

function toIsoDateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function toUtcDateKey(dateVal: Date | string | null): string | null {
  if (!dateVal) return null;
  const d = dateVal instanceof Date ? dateVal : new Date(dateVal);
  if (Number.isNaN(d.getTime())) return null;
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function isSameCalendarDay(
  dateVal: Date | string | null,
  year: number,
  month: number,
  day: number
): boolean {
  if (!dateVal) return false;
  const d = dateVal instanceof Date ? dateVal : new Date(dateVal);
  if (Number.isNaN(d.getTime())) return false;
  return (
    d.getUTCFullYear() === year &&
    d.getUTCMonth() === month &&
    d.getUTCDate() === day
  );
}

function recurringFallsInRange(dayOfWeek: string, fromKey: string, toKey: string): boolean {
  const start = new Date(`${fromKey}T00:00:00`);
  const end = new Date(`${toKey}T00:00:00`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || start > end) {
    return false;
  }
  // Check up to 7 consecutive days (any 7-day span covers all weekdays)
  const cursor = new Date(start);
  for (let i = 0; i < 7 && cursor <= end; i++) {
    if (matchesWeekday(dayOfWeek, cursor.getDay())) return true;
    cursor.setDate(cursor.getDate() + 1);
  }
  return false;
}

export function EventsExplorer({
  title,
  subtitle,
  services,
}: {
  title: string;
  subtitle: string;
  services: ServiceRecord[];
}) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<EventFilter>("all");
  const [timeframe, setTimeframe] = useState<TimeframeFilter>("all");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  // Safe static initial date for Next.js 16 prerender; synced to today on mount
  const [viewYear, setViewYear] = useState(2026);
  const [viewMonth, setViewMonth] = useState(10);
  const [todayIso, setTodayIso] = useState("2026-11-28");
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);

  useEffect(() => {
    const now = new Date();
    setViewYear(now.getFullYear());
    setViewMonth(now.getMonth());
    setTodayIso(toIsoDateKey(now));
  }, []);

  const yearOptions = useMemo(() => {
    const base = viewYear;
    const min = Math.min(2024, base - 2);
    const max = Math.max(2028, base + 2);
    const list: number[] = [];
    for (let y = min; y <= max; y++) list.push(y);
    return list;
  }, [viewYear]);

  const daysInMonth = useMemo(
    () => new Date(viewYear, viewMonth + 1, 0).getDate(),
    [viewYear, viewMonth]
  );
  const firstWeekday = useMemo(
    () => new Date(viewYear, viewMonth, 1).getDay(),
    [viewYear, viewMonth]
  );

  const goPrevMonth = () => {
    setSelectedDay(null);
    setCurrentPage(1);
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    setSelectedDay(null);
    setCurrentPage(1);
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const goToday = () => {
    const now = new Date();
    setViewYear(now.getFullYear());
    setViewMonth(now.getMonth());
    setSelectedDay(now.getDate());
    setTimeframe("all");
    setCurrentPage(1);
  };

  const dayEventsMap = useMemo(() => {
    const map = new Map<number, ServiceRecord[]>();
    for (let day = 1; day <= daysInMonth; day++) {
      const weekday = new Date(viewYear, viewMonth, day).getDay();
      const matching = services.filter((s) => {
        if (s.eventDate) {
          return isSameCalendarDay(s.eventDate, viewYear, viewMonth, day);
        }
        return matchesWeekday(s.dayOfWeek, weekday);
      });
      if (matching.length > 0) {
        map.set(day, matching);
      }
    }
    return map;
  }, [daysInMonth, services, viewMonth, viewYear]);

  const filteredServices = useMemo(() => {
    const q = query.trim().toLowerCase();
    const base =
      selectedDay !== null
        ? dayEventsMap.get(selectedDay) ?? []
        : services;

    return base.filter((s) => {
      if (filter === "weekly" && s.isSpecialEvent) return false;
      if (filter === "special" && !s.isSpecialEvent) return false;

      const eventKey = toUtcDateKey(s.eventDate);

      if (selectedDay === null) {
        if (timeframe === "upcoming") {
          if (eventKey && eventKey < todayIso) return false;
        } else if (timeframe === "past") {
          if (!eventKey || eventKey >= todayIso) return false;
        } else if (timeframe === "range") {
          if (eventKey) {
            if (fromDate && eventKey < fromDate) return false;
            if (toDate && eventKey > toDate) return false;
          } else if (fromDate && toDate) {
            if (!recurringFallsInRange(s.dayOfWeek, fromDate, toDate)) return false;
          }
        }
      }

      if (q) {
        const hay = `${s.name} ${s.dayOfWeek} ${s.location} ${s.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [
    dayEventsMap,
    filter,
    fromDate,
    query,
    selectedDay,
    services,
    timeframe,
    toDate,
    todayIso,
  ]);

  const paginatedServices = filteredServices.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const weeklyCount = useMemo(
    () => services.filter((s) => !s.isSpecialEvent).length,
    [services]
  );
  const specialCount = useMemo(
    () => services.filter((s) => s.isSpecialEvent).length,
    [services]
  );

  const selectedDateLabel =
    selectedDay !== null
      ? `${MONTH_NAMES[viewMonth]} ${selectedDay}, ${viewYear}`
      : null;

  return (
    <>
      {/* Compact Consistent Page Header */}
      <section className="py-5 md:py-6 px-4 md:px-6 lg:px-8 bg-[var(--church-secondary)]/45 border-b border-[var(--church-border)]">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="space-y-1 max-w-2xl">
            <p className="text-[11px] uppercase tracking-widest font-bold text-[var(--church-accent)] inline-flex items-center gap-1.5">
              <CalendarIcon className="w-3.5 h-3.5" aria-hidden="true" />
              Calendar &amp; Gatherings
            </p>
            <h1 className="font-heading text-2xl sm:text-3xl font-bold leading-tight">
              {title}
            </h1>
            <p className="text-xs sm:text-sm text-[var(--church-muted)]">{subtitle}</p>
          </div>
        </div>
      </section>

      {/* Main Scalable Calendar + Events Explorer */}
      <section className="py-3 md:py-6 px-4 md:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-3 sm:space-y-4">
          {/* Sticky Top Search Bar */}
          <div className="sticky top-14 z-30 -mx-4 md:-mx-6 lg:-mx-8 px-4 md:px-6 lg:px-8 py-1.5 sm:py-2 bg-[var(--church-bg)]/95 backdrop-blur-md border-b border-[var(--church-border)]">
            <div className="relative">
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
                placeholder="Search services or events..."
                aria-label="Search events"
                className="church-input !min-h-[38px] sm:!min-h-[42px] !py-1.5 sm:!py-2 !pl-10 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
          {/* Interactive Month/Year Calendar (Backdate / Frontdate) */}
          <aside className="lg:col-span-5 church-card p-4 sm:p-5 space-y-3.5 lg:sticky lg:top-32">
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setPickerOpen((v) => !v)}
                aria-expanded={pickerOpen}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[var(--church-secondary)]/70 hover:bg-[var(--church-secondary)] font-heading text-base sm:text-lg font-bold text-[var(--church-fg)] transition-colors min-w-0"
              >
                <span className="truncate">
                  {MONTH_NAMES[viewMonth]} {viewYear}
                </span>
                <ChevronDown
                  className={`w-4 h-4 shrink-0 text-[var(--church-muted)] transition-transform duration-150 ${
                    pickerOpen ? "rotate-180" : ""
                  }`}
                  aria-hidden="true"
                />
              </button>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    goToday();
                    setPickerOpen(false);
                  }}
                  className="px-2.5 py-1.5 rounded-lg border border-[var(--church-border)] text-xs font-semibold hover:bg-[var(--church-secondary)] transition-colors"
                >
                  Today
                </button>
                <button
                  type="button"
                  onClick={goPrevMonth}
                  aria-label="Previous month"
                  className="w-8 h-8 rounded-lg border border-[var(--church-border)] inline-flex items-center justify-center hover:bg-[var(--church-secondary)] transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={goNextMonth}
                  aria-label="Next month"
                  className="w-8 h-8 rounded-lg border border-[var(--church-border)] inline-flex items-center justify-center hover:bg-[var(--church-secondary)] transition-colors"
                >
                  <ChevronRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {pickerOpen ? (
              <div className="space-y-3 pt-1">
                {/* Year Switcher */}
                <div className="flex items-center justify-between px-2 py-1.5 rounded-lg bg-[var(--church-secondary)]/55">
                  <button
                    type="button"
                    onClick={() => setViewYear((y) => y - 1)}
                    aria-label="Previous year"
                    className="w-8 h-8 rounded-md inline-flex items-center justify-center hover:bg-[var(--church-surface)] transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <span className="font-heading text-base font-bold">{viewYear}</span>
                  <button
                    type="button"
                    onClick={() => setViewYear((y) => y + 1)}
                    aria-label="Next year"
                    className="w-8 h-8 rounded-md inline-flex items-center justify-center hover:bg-[var(--church-surface)] transition-colors"
                  >
                    <ChevronRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>

                {/* 12-Month Grid */}
                <div className="grid grid-cols-3 gap-2">
                  {MONTH_NAMES.map((m, idx) => {
                    const active = idx === viewMonth;
                    return (
                      <button
                        key={m}
                        type="button"
                        onClick={() => {
                          setViewMonth(idx);
                          setSelectedDay(null);
                          setCurrentPage(1);
                          setPickerOpen(false);
                        }}
                        className={`py-2 px-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors ${
                          active
                            ? "bg-[var(--church-primary)] text-[var(--church-primary-fg)]"
                            : "bg-[var(--church-secondary)]/50 hover:bg-[var(--church-secondary)] text-[var(--church-fg)]"
                        }`}
                      >
                        {m.slice(0, 3)}
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <>
                {/* Weekday Header */}
                <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-bold uppercase text-[var(--church-muted)] pt-1">
                  {WEEKDAY_NAMES.map((d) => (
                    <span key={d} className="py-1">
                      {d}
                    </span>
                  ))}
                </div>

                {/* Calendar Days Grid */}
                <div className="grid grid-cols-7 gap-1">
                  {Array.from({ length: firstWeekday }).map((_, idx) => (
                    <div key={`empty-${idx}`} className="h-9 sm:h-10" />
                  ))}

                  {Array.from({ length: daysInMonth }).map((_, idx) => {
                    const day = idx + 1;
                    const hasEvents = dayEventsMap.has(day);
                    const isSelected = selectedDay === day;
                    const cellIso = `${viewYear}-${String(viewMonth + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
                    const isToday = todayIso === cellIso;

                    return (
                      <button
                        key={day}
                        type="button"
                        onClick={() => {
                          setSelectedDay(isSelected ? null : day);
                          setCurrentPage(1);
                        }}
                        aria-pressed={isSelected}
                        className={`relative h-9 sm:h-10 rounded-lg text-xs sm:text-sm font-semibold flex flex-col items-center justify-center transition-colors ${
                          isSelected
                            ? "bg-[var(--church-primary)] text-[var(--church-primary-fg)] shadow-sm"
                            : isToday
                              ? "bg-[var(--church-accent)]/15 text-[var(--church-primary)] border border-[var(--church-accent)]"
                              : hasEvents
                                ? "bg-[var(--church-secondary)]/65 text-[var(--church-fg)] hover:bg-[var(--church-secondary)]"
                                : "text-[var(--church-muted)] hover:bg-[var(--church-secondary)]/45"
                        }`}
                      >
                        <span>{day}</span>
                        {hasEvents && (
                          <span className="w-1.5 h-1.5 rounded-full mt-0.5 bg-[var(--church-accent)]" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </>
            )}

            <div className="pt-2 border-t border-[var(--church-border)] flex items-center justify-between gap-2 text-xs text-[var(--church-muted)]">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[var(--church-accent)]" />
                Service or Event scheduled
              </span>
              {selectedDay !== null && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedDay(null);
                    setCurrentPage(1);
                  }}
                  className="inline-flex items-center gap-1 font-semibold text-[var(--church-primary)] hover:underline"
                >
                  <RotateCcw className="w-3 h-3" aria-hidden="true" />
                  Show All
                </button>
              )}
            </div>
          </aside>

          {/* Paginated Events List */}
          <div className="lg:col-span-7 space-y-3.5">

            {selectedDateLabel && (
              <div className="px-3.5 py-2 rounded-[var(--church-radius)] bg-[var(--church-secondary)]/60 border border-[var(--church-border)] flex items-center justify-between gap-2 text-xs">
                <span>
                  Showing schedule for{" "}
                  <strong className="text-[var(--church-primary)]">{selectedDateLabel}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedDay(null);
                    setCurrentPage(1);
                  }}
                  className="font-semibold text-[var(--church-accent)] hover:underline"
                >
                  Clear date
                </button>
              </div>
            )}

            {paginatedServices.length === 0 ? (
              <div className="church-card p-8 text-center space-y-2">
                <p className="font-heading text-lg font-bold">
                  No gatherings matched
                </p>
                <p className="text-sm text-[var(--church-muted)]">
                  {selectedDateLabel
                    ? `Nothing scheduled on ${selectedDateLabel}. Select another highlighted date or clear the filter.`
                    : "Try adjusting your date range, timeframe, or search query."}
                </p>
              </div>
            ) : (
              <>
                <div className="space-y-2 sm:space-y-3">
                  {paginatedServices.map((item) => {
                    const eventKey = toUtcDateKey(item.eventDate);
                    const isPast = Boolean(eventKey && eventKey < todayIso);
                    return (
                      <article
                        key={item.id}
                        className="church-card p-3 sm:p-5 space-y-1.5 sm:space-y-3 hover:border-[var(--church-accent)] transition-colors"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[var(--church-secondary)] text-[var(--church-primary)] text-[10px] sm:text-[11px] font-bold uppercase tracking-wider">
                            <CalendarIcon className="w-3 h-3 text-[var(--church-accent)]" aria-hidden="true" />
                            {item.dayOfWeek}
                          </span>
                          <div className="flex items-center gap-1.5 shrink-0">
                            {eventKey && (
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                                  isPast
                                    ? "bg-slate-500/15 text-[var(--church-muted)]"
                                    : "bg-emerald-500/15 text-emerald-700"
                                }`}
                              >
                                {isPast ? "Past" : "Upcoming"}
                              </span>
                            )}
                            {item.isSpecialEvent && (
                              <span className="px-2 py-0.5 rounded-full bg-[var(--church-accent)]/15 text-[var(--church-accent)] text-[10px] sm:text-[11px] font-bold uppercase tracking-wider">
                                Special
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="space-y-0.5 sm:space-y-1">
                          <h3 className="font-heading text-base sm:text-xl font-bold leading-snug">
                            {item.name}
                          </h3>
                          <p className="text-[11px] sm:text-sm text-[var(--church-muted)] truncate sm:whitespace-normal sm:leading-relaxed">
                            {item.description}
                          </p>
                        </div>

                        <div className="pt-1.5 sm:pt-2.5 border-t border-[var(--church-border)] flex items-center justify-between gap-2 text-[11px] sm:text-xs">
                          <div className="min-w-0 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[var(--church-muted)]">
                            <span className="inline-flex items-center gap-1 font-medium text-[var(--church-fg)] whitespace-nowrap">
                              <Clock className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[var(--church-accent)] shrink-0" aria-hidden="true" />
                              {item.timeRange}
                            </span>
                            <span className="inline-flex items-center gap-1 truncate min-w-0">
                              <MapPin className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[var(--church-accent)] shrink-0" aria-hidden="true" />
                              <span className="truncate">{item.location}</span>
                            </span>
                          </div>

                          <Link
                            href="/visit"
                            className="inline-flex items-center gap-1 font-semibold text-[var(--church-primary)] hover:underline shrink-0 whitespace-nowrap"
                          >
                            <span className="sm:hidden">Visit</span>
                            <span className="hidden sm:inline">Plan a Visit</span>
                            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                          </Link>
                        </div>
                      </article>
                    );
                  })}
                </div>

                <Pagination
                  currentPage={currentPage}
                  totalItems={filteredServices.length}
                  pageSize={PAGE_SIZE}
                  onPageChange={setCurrentPage}
                />
              </>
            )}
          </div>
          </div>
        </div>
      </section>
    </>
  );
}
