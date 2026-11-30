"use client";

import Link from "next/link";
import { createPortal } from "react-dom";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  Check,
  ChevronRight,
  FolderKanban,
  MessageSquare,
  RotateCcw,
  Search,
  X,
} from "lucide-react";
import type { ForumGroupRecord } from "@/lib/forum";

type GroupSort = "default" | "active" | "az";

export const LAST_GROUP_STORAGE_KEY = "church_forum_last_group";

export function GroupPicker({
  groups,
  selectedGroupId,
  totalTopicsCount,
  onSelectGroup,
  triggerClassName,
}: {
  groups: ForumGroupRecord[];
  selectedGroupId: number | "all";
  totalTopicsCount: number;
  onSelectGroup: (groupId: number | "all") => void;
  triggerClassName?: string;
}) {
  const [open, setOpen] = useState(false);
  const [groupQuery, setGroupQuery] = useState("");
  const [groupSort, setGroupSort] = useState<GroupSort>("default");
  const searchInputRef = useRef<HTMLInputElement>(null);

  const selectedGroup = useMemo(
    () =>
      selectedGroupId === "all"
        ? null
        : groups.find((g) => g.id === selectedGroupId) ?? null,
    [groups, selectedGroupId]
  );

  const filteredGroups = useMemo(() => {
    const q = groupQuery.trim().toLowerCase();
    const matched = q
      ? groups.filter(
          (g) =>
            g.name.toLowerCase().includes(q) ||
            g.description.toLowerCase().includes(q)
        )
      : groups;

    if (groupSort === "active") {
      return [...matched].sort((a, b) => b.topicCount - a.topicCount);
    }
    if (groupSort === "az") {
      return [...matched].sort((a, b) => a.name.localeCompare(b.name));
    }
    return matched;
  }, [groups, groupQuery, groupSort]);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusTimer = setTimeout(() => searchInputRef.current?.focus(), 60);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(true)}
        className={
          triggerClassName ||
          "church-input !min-h-[36px] sm:!min-h-[40px] !py-1 sm:!py-1.5 text-xs sm:text-sm flex items-center justify-between gap-2 text-left cursor-pointer"
        }
      >
        <span className="inline-flex items-center gap-1.5 min-w-0">
          <FolderKanban
            className="w-3.5 h-3.5 text-[var(--church-accent)] shrink-0"
            aria-hidden="true"
          />
          <span className="truncate font-medium">
            {selectedGroup ? selectedGroup.name : "All Groups"}
          </span>
        </span>
        <ChevronRight
          className="w-4 h-4 shrink-0 text-[var(--church-muted)]"
          aria-hidden="true"
        />
      </button>

      {open &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-[1px]"
            role="dialog"
            aria-modal="true"
            aria-label="Browse ministry groups"
            onClick={(e) => {
              if (e.target === e.currentTarget) setOpen(false);
            }}
          >
          <div className="h-full w-full sm:w-[min(28rem,92vw)] bg-[var(--church-surface)] text-[var(--church-fg)] sm:border-l border-[var(--church-border)] shadow-2xl flex flex-col">
            {/* Drawer Header */}
            <div className="px-4 py-2.5 border-b border-[var(--church-border)] flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-7 h-7 rounded-lg bg-[var(--church-secondary)] flex items-center justify-center shrink-0">
                  <FolderKanban
                    className="w-3.5 h-3.5 text-[var(--church-accent)]"
                    aria-hidden="true"
                  />
                </span>
                <div className="min-w-0">
                  <h2 className="font-heading text-base font-bold leading-tight truncate">
                    Ministry Groups
                  </h2>
                  <p className="text-[11px] text-[var(--church-muted)]">
                    {groups.length} groups · {totalTopicsCount} discussions
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close groups drawer"
                className="w-8 h-8 rounded-lg border border-[var(--church-border)] inline-flex items-center justify-center hover:bg-[var(--church-secondary)] shrink-0"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {/* Search & Sort Controls */}
            <div className="px-4 py-2.5 border-b border-[var(--church-border)] space-y-2 bg-[var(--church-secondary)]/30 shrink-0">
              <div className="church-input !p-0 !min-h-[40px] flex items-center bg-[var(--church-surface)] focus-within:border-[var(--church-primary)] focus-within:ring-2 focus-within:ring-[var(--church-primary)]/15 transition-all">
                <div className="relative flex-1 min-w-0">
                  <Search
                    className="w-4 h-4 text-[var(--church-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    ref={searchInputRef}
                    type="search"
                    value={groupQuery}
                    onChange={(e) => setGroupQuery(e.target.value)}
                    placeholder="Search groups..."
                    aria-label="Search groups"
                    className={`w-full min-w-0 bg-transparent py-2 pl-9 text-sm text-[var(--church-fg)] placeholder:text-[var(--church-muted)] focus:outline-none ${
                      groupQuery ? "pr-8" : "pr-3"
                    }`}
                  />
                  {groupQuery && (
                    <button
                      type="button"
                      onClick={() => setGroupQuery("")}
                      aria-label="Clear group search"
                      className="absolute right-2 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full inline-flex items-center justify-center text-[var(--church-muted)] hover:text-[var(--church-fg)]"
                    >
                      <X className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between gap-2">
                <div className="inline-flex items-center gap-1 p-0.5 rounded-full bg-[var(--church-secondary)] border border-[var(--church-border)]">
                  {(
                    [
                      { id: "default", label: "Featured" },
                      { id: "active", label: "Most Active" },
                      { id: "az", label: "A–Z" },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setGroupSort(opt.id)}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors ${
                        groupSort === opt.id
                          ? "bg-[var(--church-surface)] text-[var(--church-primary)] shadow-xs"
                          : "text-[var(--church-muted)] hover:text-[var(--church-fg)]"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {selectedGroupId !== "all" && (
                    <button
                      type="button"
                      onClick={() => {
                        onSelectGroup("all");
                        setOpen(false);
                      }}
                      className="text-[11px] font-semibold text-[var(--church-accent)] hover:underline inline-flex items-center gap-1"
                    >
                      <RotateCcw className="w-3 h-3" aria-hidden="true" />
                      <span>Reset</span>
                    </button>
                  )}
                  <span className="text-[11px] text-[var(--church-muted)] tabular-nums">
                    {filteredGroups.length} shown
                  </span>
                </div>
              </div>
            </div>

            {/* Scrollable Groups List */}
            <div className="flex-1 overflow-y-auto px-4 py-2.5 space-y-2">
              {filteredGroups.length === 0 ? (
                <div className="p-6 text-center text-xs text-[var(--church-muted)] border border-dashed border-[var(--church-border)] rounded-[var(--church-radius)]">
                  No groups matched “{groupQuery}”.
                </div>
              ) : (
                filteredGroups.map((g) => {
                  const active = selectedGroupId === g.id;
                  return (
                    <div
                      key={g.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => {
                        onSelectGroup(g.id);
                        setOpen(false);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          onSelectGroup(g.id);
                          setOpen(false);
                        }
                      }}
                      className={`cursor-pointer px-3 py-2.5 rounded-[var(--church-radius)] border transition-colors space-y-1.5 ${
                        active
                          ? "bg-[var(--church-secondary)]/65 border-[var(--church-primary)]"
                          : "bg-[var(--church-surface)] border-[var(--church-border)] hover:border-[var(--church-accent)]"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-heading text-sm font-bold leading-snug text-[var(--church-fg)] truncate">
                          {g.name}
                        </h3>
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[var(--church-secondary)] text-[var(--church-primary)] whitespace-nowrap shrink-0">
                          <MessageSquare className="w-3 h-3" aria-hidden="true" />
                          {g.topicCount}
                        </span>
                      </div>

                      {g.description && (
                        <p className="text-xs text-[var(--church-muted)] line-clamp-1 leading-snug">
                          {g.description}
                        </p>
                      )}

                      <div className="pt-1 flex items-center justify-between gap-2">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[11px] font-semibold inline-flex items-center gap-1 transition-colors ${
                            active
                              ? "bg-[var(--church-primary)] text-[var(--church-primary-fg)]"
                              : "bg-[var(--church-secondary)] text-[var(--church-primary)]"
                          }`}
                        >
                          {active && <Check className="w-3 h-3" aria-hidden="true" />}
                          <span>{active ? "Selected" : "Select Group"}</span>
                        </span>

                        <Link
                          href={`/ministries/${g.slug}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectGroup(g.id);
                            setOpen(false);
                          }}
                          className="text-xs font-semibold text-[var(--church-accent)] hover:underline inline-flex items-center gap-1 whitespace-nowrap"
                        >
                          <span>Open Board</span>
                          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </Link>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>,
          document.body
        )}
    </>
  );
}
