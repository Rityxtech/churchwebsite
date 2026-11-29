"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import { ArrowRight, BookOpen, Bell, Calendar, Mail, Search, X } from "lucide-react";
import { CustomSelect } from "@/components/ui/CustomSelect";
import { Pagination } from "@/components/ui/Pagination";
import type { SectionConfig } from "@/config/church.config";
import type { MessageRecord } from "@/lib/data";

type MessagesConfig = Extract<SectionConfig, { type: "messages" }>;
type FilterCategory = "all" | MessageRecord["category"];
type SortOrder = "newest" | "oldest";

const PAGE_SIZE = 9;

function formatMessageDate(date: Date | string) {
  const d = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(d);
}

const CATEGORY_META: Record<
  MessageRecord["category"],
  { label: string; badgeClass: string; icon: typeof Bell }
> = {
  announcement: {
    label: "Announcement",
    badgeClass: "bg-[var(--church-accent)]/15 text-[var(--church-accent)]",
    icon: Bell,
  },
  devotional: {
    label: "Devotional",
    badgeClass: "bg-[var(--church-primary)]/10 text-[var(--church-primary)]",
    icon: BookOpen,
  },
  pastoral_letter: {
    label: "Pastoral Letter",
    badgeClass: "bg-emerald-600/12 text-emerald-700",
    icon: Mail,
  },
};

export function MessagesSection({
  config,
  messages,
}: {
  config: MessagesConfig;
  messages: MessageRecord[];
}) {
  const pathname = usePathname();
  const isFullPage = pathname === "/messages";
  const [filter, setFilter] = useState<FilterCategory>("all");
  const [query, setQuery] = useState("");
  const [sortOrder, setSortOrder] = useState<SortOrder>("newest");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<MessageRecord | null>(null);
  const modalRef = useRef<HTMLDialogElement>(null);
  const showAllLink = !isFullPage;

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    const byCategory =
      filter === "all" ? messages : messages.filter((m) => m.category === filter);
    const byQuery =
      isFullPage && q
        ? byCategory.filter(
            (m) =>
              m.title.toLowerCase().includes(q) ||
              m.body.toLowerCase().includes(q) ||
              m.author.toLowerCase().includes(q)
          )
        : byCategory;

    const sorted = [...byQuery].sort((a, b) => {
      const diff = new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      return sortOrder === "newest" ? diff : -diff;
    });

    return isFullPage ? sorted : sorted.slice(0, config.maxItems ?? 5);
  }, [config.maxItems, filter, isFullPage, messages, query, sortOrder]);

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const items = isFullPage
    ? filteredItems.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)
    : filteredItems;

  const featured = items[0];
  const rest = items.slice(1);

  const openReader = (msg: MessageRecord) => {
    setSelected(msg);
    modalRef.current?.showModal();
  };

  const closeReader = () => {
    modalRef.current?.close();
    setSelected(null);
  };

  return (
    <section
      id="messages"
      className="church-section bg-[var(--church-secondary)]/35 border-y border-[var(--church-border)]"
    >
      <div className="max-w-7xl mx-auto space-y-3 sm:space-y-4">
        {/* Header + Category Filter Pills */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--church-accent)]">
              Church Bulletin &amp; Word
            </p>
            {showAllLink && (
              <Link
                href="/messages"
                className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-[var(--church-primary)] hover:underline whitespace-nowrap shrink-0"
              >
                All Messages <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            )}
          </div>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
            <div className="space-y-1">
              <h2 className="font-heading text-2xl sm:text-3xl font-bold">{config.title}</h2>
              {config.subtitle && (
                <p className="text-xs sm:text-sm text-[var(--church-muted)]">{config.subtitle}</p>
              )}
            </div>

            {!isFullPage && (
              <div className="flex flex-wrap items-center gap-3">
                <div
                  role="tablist"
                  aria-label="Filter messages by category"
                  className="inline-flex items-center gap-1 p-1 rounded-full bg-[var(--church-surface)] border border-[var(--church-border)] overflow-x-auto no-scrollbar max-w-full"
                >
                  {(
                    [
                      { id: "all", label: "All" },
                      { id: "announcement", label: "Announcements" },
                      { id: "devotional", label: "Devotionals" },
                      { id: "pastoral_letter", label: "Letters" },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      role="tab"
                      aria-selected={filter === tab.id}
                      type="button"
                      onClick={() => {
                        setFilter(tab.id);
                        setPage(1);
                      }}
                      className={`px-2.5 sm:px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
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
            )}
          </div>
        </div>

        {/* Sticky Search + Sort + Category Filter on /messages */}
        {isFullPage && (
          <div className="sticky top-14 z-30 -mx-4 md:-mx-6 lg:-mx-8 px-4 md:px-6 lg:px-8 py-1.5 sm:py-2 bg-[var(--church-bg)]/95 backdrop-blur-md border-b border-[var(--church-border)] flex flex-col md:flex-row md:items-center gap-1.5 sm:gap-3">
            <div className="church-input !p-0 !min-h-[38px] sm:!min-h-[42px] flex-1 min-w-0 flex items-center focus-within:border-[var(--church-primary)] focus-within:ring-2 focus-within:ring-[var(--church-primary)]/15 transition-all">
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
                    setPage(1);
                  }}
                  placeholder="Search messages..."
                  aria-label="Search messages"
                  className={`w-full min-w-0 bg-transparent py-1.5 sm:py-2 pl-10 text-sm text-[var(--church-fg)] placeholder:text-[var(--church-muted)] focus:outline-none ${
                    query ? "pr-8" : "pr-2"
                  }`}
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery("");
                      setPage(1);
                    }}
                    aria-label="Clear search"
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full inline-flex items-center justify-center text-[var(--church-muted)] hover:text-[var(--church-fg)]"
                  >
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>

              <div className="border-l border-[var(--church-border)] pl-1 pr-1.5 shrink-0">
                <CustomSelect
                  id="messages-sort"
                  value={sortOrder}
                  onChange={(v) => {
                    setSortOrder(v as SortOrder);
                    setPage(1);
                  }}
                  className="!w-auto !min-h-0 !h-[30px] !border-0 !bg-transparent !shadow-none !rounded-none !py-0 !px-2 !gap-1 text-xs font-semibold text-[var(--church-muted)] hover:text-[var(--church-fg)] focus:!ring-0"
                  options={[
                    { value: "newest", label: "Newest" },
                    { value: "oldest", label: "Oldest" },
                  ]}
                />
              </div>
            </div>

            <div
              role="tablist"
              aria-label="Filter messages by category"
              className="inline-flex items-center gap-1 p-0.5 sm:p-1 rounded-full bg-[var(--church-surface)] border border-[var(--church-border)] overflow-x-auto no-scrollbar max-w-full shrink-0"
            >
              {(
                [
                  { id: "all", label: "All" },
                  { id: "announcement", label: "Announcements" },
                  { id: "devotional", label: "Devotionals" },
                  { id: "pastoral_letter", label: "Letters" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  role="tab"
                  aria-selected={filter === tab.id}
                  type="button"
                  onClick={() => {
                    setFilter(tab.id);
                    setPage(1);
                  }}
                  className={`flex-1 md:flex-initial px-2.5 sm:px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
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
        )}

        {/* Scalable Grid on /messages vs Editorial Bulletin Layout on Home */}
        {items.length === 0 ? (
          <div className="church-card p-6 text-center text-sm text-[var(--church-muted)]">
            {isFullPage && query
              ? `No messages matching "${query}".`
              : "No messages in this category yet."}
          </div>
        ) : isFullPage ? (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {items.map((msg) => {
                const meta = CATEGORY_META[msg.category];
                const Icon = meta.icon;
                const dateLabel = formatMessageDate(msg.createdAt);
                return (
                  <article
                    key={msg.id}
                    onClick={() => openReader(msg)}
                    className="group cursor-pointer church-card p-4 sm:p-5 flex flex-col justify-between gap-3 hover:border-[var(--church-accent)] transition-all"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider ${meta.badgeClass}`}
                        >
                          <Icon className="w-3 h-3" aria-hidden="true" />
                          {meta.label}
                        </span>
                        {dateLabel && (
                          <span className="inline-flex items-center gap-1 text-[11px] text-[var(--church-muted)] whitespace-nowrap">
                            <Calendar className="w-3 h-3" aria-hidden="true" />
                            {dateLabel}
                          </span>
                        )}
                      </div>

                      <div className="space-y-1.5">
                        <h3 className="font-heading text-base sm:text-lg font-bold leading-snug line-clamp-2 group-hover:text-[var(--church-primary)]">
                          {msg.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-[var(--church-muted)] line-clamp-3 leading-relaxed">
                          {msg.body}
                        </p>
                      </div>
                    </div>

                    <div className="pt-2.5 border-t border-[var(--church-border)] flex items-center justify-between gap-2 text-xs">
                      <span className="text-[var(--church-muted)] truncate">{msg.author}</span>
                      <span className="inline-flex items-center gap-1 font-semibold text-[var(--church-primary)] shrink-0">
                        Read <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>

            <Pagination
              currentPage={safePage}
              totalItems={filteredItems.length}
              pageSize={PAGE_SIZE}
              onPageChange={setPage}
            />
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            {featured && (() => {
              const meta = CATEGORY_META[featured.category];
              const Icon = meta.icon;
              const bgImage =
                featured.coverImage ||
                "https://images.unsplash.com/photo-1507692049790-de58290a4334?auto=format&fit=crop&w=900&q=80";

              return (
                <article
                  onClick={() => openReader(featured)}
                  className="lg:col-span-5 cursor-pointer group relative overflow-hidden rounded-[var(--church-radius)] bg-black text-white min-h-[260px] p-5 sm:p-6 flex flex-col justify-between shadow-lg border border-[var(--church-border)]"
                >
                  <img
                    src={bgImage}
                    alt={featured.title}
                    className="absolute inset-0 w-full h-full object-cover church-ken-burns-a"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/60 to-black/35" />

                  <div className="relative z-10 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-[var(--church-accent)] text-white">
                      <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                      {meta.label}
                    </span>
                    <span className="text-xs text-white/80 font-medium">{featured.author}</span>
                  </div>

                  <div className="relative z-10 space-y-2.5 pt-8">
                    <h3 className="font-heading text-xl sm:text-2xl font-bold leading-snug">
                      {featured.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-white/85 leading-relaxed line-clamp-3">
                      {featured.body}
                    </p>
                    <div className="pt-2 border-t border-white/15 flex items-center justify-between text-xs font-semibold text-white">
                      <span>Read Full Message</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" aria-hidden="true" />
                    </div>
                  </div>
                </article>
              );
            })()}

            <div className="lg:col-span-7 flex flex-col gap-3">
              {rest.map((msg) => {
                const meta = CATEGORY_META[msg.category];
                const Icon = meta.icon;
                return (
                  <article
                    key={msg.id}
                    onClick={() => openReader(msg)}
                    className="group cursor-pointer church-card p-3.5 sm:px-4 sm:py-3.5 space-y-2 hover:border-[var(--church-accent)] transition-all"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={`w-8 h-8 rounded-md flex items-center justify-center shrink-0 ${meta.badgeClass}`}
                        >
                          <Icon className="w-4 h-4" aria-hidden="true" />
                        </span>
                        <div className="min-w-0 leading-tight">
                          <span className="block text-[11px] font-bold uppercase tracking-wider text-[var(--church-accent)] whitespace-nowrap">
                            {meta.label}
                          </span>
                          <span className="block text-[11px] text-[var(--church-muted)] truncate mt-0.5">
                            {msg.author}
                          </span>
                        </div>
                      </div>

                      <span className="w-7 h-7 rounded-full bg-[var(--church-secondary)] text-[var(--church-primary)] group-hover:bg-[var(--church-primary)] group-hover:text-white flex items-center justify-center shrink-0 transition-colors">
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </span>
                    </div>

                    <div className="space-y-1">
                      <h3 className="font-heading text-base font-bold leading-snug line-clamp-2 group-hover:text-[var(--church-primary)]">
                        {msg.title}
                      </h3>
                      <p className="text-xs text-[var(--church-muted)] line-clamp-2 leading-relaxed">
                        {msg.body}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Fullscreen Distraction-Free Reader Window */}
      <dialog
        ref={modalRef}
        aria-label={selected?.title || "Message Reader"}
        onClick={(e) => {
          if (e.target === modalRef.current) closeReader();
        }}
        className="m-0 p-0 w-dvw max-w-none h-dvh max-h-none bg-[var(--church-surface)] text-[var(--church-fg)] border-0 overflow-hidden"
      >
        {selected && (
          <div className="flex flex-col h-dvh w-full">
            <div className="flex items-start justify-between gap-4 px-4 sm:px-8 py-4 border-b border-[var(--church-border)] shrink-0">
              <div className="min-w-0 max-w-3xl">
                <p className="text-xs font-bold uppercase tracking-wider text-[var(--church-accent)]">
                  {CATEGORY_META[selected.category].label} • {selected.author}
                  {formatMessageDate(selected.createdAt)
                    ? ` • ${formatMessageDate(selected.createdAt)}`
                    : ""}
                </p>
                <h3 className="font-heading text-xl sm:text-2xl font-bold mt-1">
                  {selected.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={closeReader}
                aria-label="Close message"
                className="w-10 h-10 rounded-full border border-[var(--church-border)] hover:bg-[var(--church-secondary)] inline-flex items-center justify-center shrink-0 transition-colors"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-4 sm:px-8 py-6">
              <div className="max-w-3xl mx-auto space-y-5">
                {selected.coverImage && (
                  <img
                    src={selected.coverImage}
                    alt={selected.title}
                    className="w-full max-h-[38dvh] object-cover rounded-[var(--church-radius)]"
                  />
                )}
                <p className="text-sm sm:text-base text-[var(--church-fg)]/90 leading-relaxed whitespace-pre-line">
                  {selected.body}
                </p>
              </div>
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
}
