"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { ArrowRight, BookOpen, Bell, Mail, X } from "lucide-react";
import type { SectionConfig } from "@/config/church.config";
import type { MessageRecord } from "@/lib/data";

type MessagesConfig = Extract<SectionConfig, { type: "messages" }>;
type FilterCategory = "all" | MessageRecord["category"];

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
  const [filter, setFilter] = useState<FilterCategory>("all");
  const [selected, setSelected] = useState<MessageRecord | null>(null);
  const modalRef = useRef<HTMLDialogElement>(null);

  const items = useMemo(() => {
    const filtered =
      filter === "all" ? messages : messages.filter((m) => m.category === filter);
    return filtered.slice(0, config.maxItems ?? 5);
  }, [config.maxItems, filter, messages]);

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
      <div className="max-w-7xl mx-auto space-y-5">
        {/* Header + Category Filter Pills */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
          <div className="space-y-1">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--church-accent)]">
              Church Bulletin & Word
            </p>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold">{config.title}</h2>
            {config.subtitle && (
              <p className="text-sm text-[var(--church-muted)]">{config.subtitle}</p>
            )}
          </div>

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
                  onClick={() => setFilter(tab.id)}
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
        </div>

        {/* Editorial Bulletin Layout: 1 Featured Card + Compact Notice Rows */}
        {items.length === 0 ? (
          <div className="church-card p-6 text-center text-sm text-[var(--church-muted)]">
            No messages in this category yet.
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

        <div className="flex justify-end !mt-3">
          <Link
            href="/messages"
            className="church-btn-primary w-full sm:w-auto px-5 py-2.5 text-xs sm:text-sm font-semibold inline-flex items-center justify-between sm:justify-center gap-2 shadow-sm"
          >
            <span>View All Pastoral Messages</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {/* Distraction-Free In-Page Reader Modal */}
      <dialog
        ref={modalRef}
        aria-label={selected?.title || "Message Reader"}
        onClick={(e) => {
          if (e.target === modalRef.current) closeReader();
        }}
        className="m-auto w-[min(40rem,92dvw)] rounded-[var(--church-radius)] bg-[var(--church-surface)] text-[var(--church-fg)] p-0 shadow-2xl backdrop:bg-black/65"
      >
        {selected && (
          <div className="p-6 space-y-4">
            <div className="flex items-start justify-between gap-4 border-b border-[var(--church-border)] pb-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[var(--church-accent)]">
                  {CATEGORY_META[selected.category].label} • {selected.author}
                </p>
                <h3 className="font-heading text-xl sm:text-2xl font-bold mt-1">
                  {selected.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={closeReader}
                aria-label="Close message"
                className="w-8 h-8 rounded-md border border-[var(--church-border)] inline-flex items-center justify-center shrink-0"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            <p className="text-sm sm:text-base text-[var(--church-fg)]/90 leading-relaxed whitespace-pre-line">
              {selected.body}
            </p>
          </div>
        )}
      </dialog>
    </section>
  );
}
