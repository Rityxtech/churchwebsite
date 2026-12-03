"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import {
  MessageSquare,
  Search,
  Plus,
  LogIn,
  UserPlus,
  LogOut,
  Pin,
  Eye,
  ChevronUp,
  CheckCircle2,
  FolderKanban,
  Flame,
  Clock,
  HelpCircle,
  X,
} from "lucide-react";
import type { SessionPayload } from "@/lib/auth";
import type { ForumGroupRecord, ForumTopicRecord } from "@/lib/forum";
import { CustomSelect } from "@/components/ui/CustomSelect";
import { Pagination } from "@/components/ui/Pagination";
import { GroupPicker, LAST_GROUP_STORAGE_KEY } from "@/components/forum/GroupPicker";

type SortMode = "latest" | "top" | "unanswered";
type TypeFilter = "All" | "Question" | "Discussion" | "Prayer" | "Testimony";

function RoleBadge({ role }: { role: string }) {
  if (role === "PASTOR_ADMIN") {
    return (
      <span className="px-1.5 py-0.5 rounded bg-[var(--church-primary)] text-[var(--church-primary-fg)] text-[10px] font-bold uppercase">
        Pastor
      </span>
    );
  }
  if (role === "COMMUNITY_ADMIN") {
    return (
      <span className="px-1.5 py-0.5 rounded bg-[var(--church-accent)] text-white text-[10px] font-bold uppercase">
        Admin
      </span>
    );
  }
  return null;
}

export function MinistriesHub({
  title,
  subtitle,
  groups,
  recentTopics,
  session,
}: {
  title: string;
  subtitle: string;
  groups: ForumGroupRecord[];
  recentTopics: ForumTopicRecord[];
  session: SessionPayload | null;
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [selectedGroupId, setSelectedGroupId] = useState<number | "all">("all");
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("All");
  const [sortBy, setSortBy] = useState<SortMode>("latest");
  const [currentPage, setCurrentPage] = useState(1);
  const [upvotedIds, setUpvotedIds] = useState<number[]>([]);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const PAGE_SIZE = 10;

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(LAST_GROUP_STORAGE_KEY);
      if (!saved || saved === "all") return;
      const parsed = Number(saved);
      if (Number.isFinite(parsed) && groups.some((g) => g.id === parsed)) {
        setSelectedGroupId(parsed);
      }
    } catch {
      // Ignore storage access errors
    }
  }, [groups]);

  const handleSelectGroup = (id: number | "all") => {
    setSelectedGroupId(id);
    setCurrentPage(1);
    try {
      if (id === "all") {
        window.localStorage.removeItem(LAST_GROUP_STORAGE_KEY);
      } else {
        window.localStorage.setItem(LAST_GROUP_STORAGE_KEY, String(id));
      }
    } catch {
      // Ignore storage access errors
    }
  };

  const createGroupRef = useRef<HTMLDialogElement>(null);
  const newTopicRef = useRef<HTMLDialogElement>(null);

  const [groupForm, setGroupForm] = useState({
    name: "",
    description: "",
    rules:
      "1. Speak with grace and respect.\n2. Keep discussions Christ-centered.\n3. No spam or personal attacks.",
    schedule: "",
  });
  const [topicForm, setTopicForm] = useState({
    groupId: String(groups[0]?.id || 1),
    title: "",
    body: "",
  });
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const canCreateGroup =
    session?.role === "PASTOR_ADMIN" || session?.role === "COMMUNITY_ADMIN";

  const filteredTopics = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = recentTopics.filter((t) => {
      if (selectedGroupId !== "all" && t.groupId !== selectedGroupId) return false;
      if (typeFilter !== "All" && (t.topicType || "Discussion") !== typeFilter) return false;
      if (q) {
        const hay = `${t.title} ${t.body} ${t.authorName} ${t.groupName || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === "top") {
      return [...list].sort((a, b) => (b.upvotes ?? 0) + b.viewCount - ((a.upvotes ?? 0) + a.viewCount));
    }
    if (sortBy === "unanswered") {
      return [...list].filter((t) => !t.isSolved && t.replyCount === 0);
    }
    return [...list].sort((a, b) => Number(b.isPinned) - Number(a.isPinned));
  }, [query, recentTopics, selectedGroupId, sortBy, typeFilter]);

  const paginatedTopics = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredTopics.slice(start, start + PAGE_SIZE);
  }, [currentPage, filteredTopics]);

  const toggleUpvote = (id: number, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setUpvotedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.refresh();
  };

  const handleCreateGroup = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSaving(true);
    try {
      const res = await fetch("/api/forum/groups", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(groupForm),
      });
      const json = await res.json();
      if (!res.ok) {
        setErrorMsg(json.error || "Could not create group.");
        setSaving(false);
        return;
      }
      createGroupRef.current?.close();
      setGroupForm({ name: "", description: "", rules: "", schedule: "" });
      setSaving(false);
      router.refresh();
    } catch {
      setErrorMsg("Network error.");
      setSaving(false);
    }
  };

  const handleCreateTopic = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSaving(true);
    try {
      const res = await fetch("/api/forum/topics", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          groupId: Number(topicForm.groupId),
          title: topicForm.title,
          body: topicForm.body,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setErrorMsg(json.error || "Could not publish topic.");
        setSaving(false);
        return;
      }
      const targetGroup = groups.find((g) => g.id === Number(topicForm.groupId));
      newTopicRef.current?.close();
      setSaving(false);
      router.push(`/ministries/${targetGroup?.slug || "faith-prayer-and-bible"}/${json.topic.slug}`);
      router.refresh();
    } catch {
      setErrorMsg("Network error.");
      setSaving(false);
    }
  };

  return (
    <>
      {/* Compact Forum Header Bar */}
      <section className="py-3 md:py-5 px-4 md:px-6 lg:px-8 bg-[var(--church-surface)] border-b border-[var(--church-border)]">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 lg:gap-3">
          <div className="min-w-0">
            <h1 className="font-heading text-2xl sm:text-3xl font-bold leading-tight">
              {title}
            </h1>
            <p className="text-xs sm:text-sm text-[var(--church-muted)] truncate">
              {subtitle}
            </p>
          </div>

          <div className="w-full lg:w-auto flex items-center gap-2 shrink-0">
            {session ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setErrorMsg(null);
                    newTopicRef.current?.showModal();
                  }}
                  className="church-btn-primary church-btn-sm flex-1 sm:flex-initial justify-center"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  Ask Question / New Topic
                </button>
                {canCreateGroup && (
                  <button
                    type="button"
                    onClick={() => {
                      setErrorMsg(null);
                      createGroupRef.current?.showModal();
                    }}
                    className="church-btn-accent church-btn-sm shrink-0"
                  >
                    <FolderKanban className="w-3.5 h-3.5" aria-hidden="true" />
                    <span className="hidden sm:inline">New Group</span>
                  </button>
                )}

                {/* Compact Profile Avatar Menu */}
                <div className="relative shrink-0">
                  <button
                    type="button"
                    onClick={() => setProfileMenuOpen((v) => !v)}
                    aria-label="Account menu"
                    aria-expanded={profileMenuOpen}
                    className="w-9 h-9 rounded-full bg-[var(--church-primary)]/10 border border-[var(--church-border)] text-[var(--church-primary)] text-xs font-bold inline-flex items-center justify-center hover:bg-[var(--church-secondary)] transition-colors uppercase"
                  >
                    {session.name
                      .split(" ")
                      .filter(Boolean)
                      .slice(0, 2)
                      .map((n) => n[0])
                      .join("") || "U"}
                  </button>

                  {profileMenuOpen && (
                    <>
                      <div
                        className="fixed inset-0 z-30"
                        onClick={() => setProfileMenuOpen(false)}
                      />
                      <div className="absolute right-0 top-[calc(100%+6px)] z-40 w-56 church-card p-3 shadow-xl space-y-2.5">
                        <div className="space-y-1 border-b border-[var(--church-border)] pb-2.5">
                          <p className="text-xs font-bold text-[var(--church-fg)] truncate">
                            {session.name}
                          </p>
                          <div className="flex items-center gap-1.5">
                            <RoleBadge role={session.role} />
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setProfileMenuOpen(false);
                            void handleLogout();
                          }}
                          className="w-full px-2.5 py-2 rounded-lg text-xs font-semibold text-red-600 hover:bg-red-50 flex items-center gap-2 transition-colors"
                        >
                          <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                          Sign Out
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </>
            ) : (
              <div className="grid grid-cols-2 sm:flex items-center gap-2 w-full sm:w-auto">
                <Link
                  href="/ministries/login"
                  className="church-btn-outline church-btn-sm"
                >
                  <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
                  Sign In to Post
                </Link>
                <Link
                  href="/ministries/register"
                  className="church-btn-primary church-btn-sm"
                >
                  <UserPlus className="w-3.5 h-3.5" aria-hidden="true" />
                  Register Free
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Real Discourse / Nairaland / Reddit-Style Scalable Forum Layout */}
      <section className="py-2.5 md:py-6 px-4 md:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
          {/* Left 3 Cols (Desktop Only): Sticky Categories / Groups Directory */}
          <aside className="hidden lg:block lg:col-span-3 lg:sticky lg:top-16 lg:max-h-[calc(100vh-5rem)] lg:overflow-y-auto space-y-4">
            <div className="church-card p-3.5 space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--church-muted)] px-2">
                Categories &amp; Groups
              </p>

              <nav aria-label="Forum categories" className="space-y-1">
                <button
                  type="button"
                  onClick={() => handleSelectGroup("all")}
                  className={`w-full text-left px-2.5 py-2 rounded-md text-sm font-semibold flex items-center justify-between transition-colors ${
                    selectedGroupId === "all"
                      ? "bg-[var(--church-primary)] text-[var(--church-primary-fg)]"
                      : "hover:bg-[var(--church-secondary)]"
                  }`}
                >
                  <span>All Discussions</span>
                  <span className="opacity-75 text-xs">{recentTopics.length}</span>
                </button>

                {groups.map((g) => (
                  <div key={g.id} className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleSelectGroup(g.id)}
                      className={`flex-1 text-left px-2.5 py-2 rounded-md text-sm font-medium flex items-center justify-between gap-2 transition-colors min-w-0 ${
                        selectedGroupId === g.id
                          ? "bg-[var(--church-primary)] text-[var(--church-primary-fg)] font-semibold"
                          : "hover:bg-[var(--church-secondary)]"
                      }`}
                    >
                      <span className="truncate">{g.name}</span>
                      <span className="opacity-70 text-xs shrink-0">{g.topicCount}</span>
                    </button>
                    <Link
                      href={`/ministries/${g.slug}`}
                      title={`Open ${g.name} board & rules`}
                      className="px-2 py-2 text-xs font-semibold text-[var(--church-accent)] hover:underline shrink-0"
                    >
                      Board
                    </Link>
                  </div>
                ))}
              </nav>
            </div>

            <div className="church-card p-4 space-y-2 text-[13px]">
              <p className="font-heading font-bold text-base">Community Guidelines</p>
              <p className="text-[var(--church-muted)] leading-relaxed">
                Guests can read all discussions freely. Register or sign in to ask questions, post testimonies, and reply.
              </p>
            </div>
          </aside>

          {/* Right 9 Cols: Interactive Topic Feed */}
          <div className="lg:col-span-9 space-y-2.5 lg:space-y-3">
            {/* Sticky Unified Search + Searchable Group Dropdown + Type Filter + Sort Bar */}
            <div className="sticky top-14 lg:top-16 z-30 -mx-4 px-4 py-1.5 bg-[var(--church-bg)]/95 backdrop-blur-md border-b border-[var(--church-border)] lg:mx-0 lg:px-0 lg:py-0 lg:bg-transparent lg:backdrop-blur-none lg:border-b-0">
              <div className="church-card p-2 lg:p-3 flex flex-col gap-1.5 lg:gap-2.5">
              {/* Row 1: Full-width Searchbox with Embedded Mobile Sort */}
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
                    placeholder="Search topics..."
                    aria-label="Search forum topics"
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

                <div className="border-l border-[var(--church-border)] pl-1 pr-1.5 shrink-0 lg:hidden">
                  <CustomSelect
                    id="forum-mobile-sort"
                    value={sortBy}
                    onChange={(val) => {
                      setSortBy(val as SortMode);
                      setCurrentPage(1);
                    }}
                    options={[
                      { value: "latest", label: "Latest" },
                      { value: "top", label: "Top" },
                      { value: "unanswered", label: "Unanswered" },
                    ]}
                    className="!w-auto !min-h-0 !h-[30px] !border-0 !bg-transparent !shadow-none !rounded-none !py-0 !px-2 !gap-1 text-xs font-semibold text-[var(--church-muted)] hover:text-[var(--church-fg)] focus:!ring-0"
                  />
                </div>

                {/* Embedded Desktop Group Search Drawer Trigger */}
                <div className="hidden lg:flex items-center border-l border-[var(--church-border)] pl-1.5 pr-2 shrink-0">
                  <GroupPicker
                    groups={groups}
                    selectedGroupId={selectedGroupId}
                    totalTopicsCount={recentTopics.length}
                    onSelectGroup={handleSelectGroup}
                    triggerClassName="h-[30px] px-2 rounded-md inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--church-muted)] hover:text-[var(--church-fg)] hover:bg-[var(--church-secondary)]/60 transition-colors cursor-pointer max-w-[210px]"
                  />
                </div>
              </div>

              {/* Row 2 (Mobile): Searchable Group Dropdown + Topic Type Filter */}
              <div className="lg:hidden space-y-1.5">
                <div className="grid grid-cols-12 gap-1.5 items-center">
                  <div className="col-span-7 min-w-0">
                    <GroupPicker
                      groups={groups}
                      selectedGroupId={selectedGroupId}
                      totalTopicsCount={recentTopics.length}
                      onSelectGroup={handleSelectGroup}
                    />
                  </div>
                  <div className="col-span-5 min-w-0">
                    <CustomSelect
                      id="forum-mobile-type"
                      value={typeFilter}
                      onChange={(val) => {
                        setTypeFilter(val as TypeFilter);
                        setCurrentPage(1);
                      }}
                      options={[
                        { value: "All", label: "All Types" },
                        { value: "Question", label: "Question" },
                        { value: "Discussion", label: "Discussion" },
                        { value: "Prayer", label: "Prayer" },
                        { value: "Testimony", label: "Testimony" },
                      ]}
                      className="!min-h-[36px] sm:!min-h-[40px] !py-1 sm:!py-1.5 text-xs font-semibold"
                    />
                  </div>
                </div>
              </div>

              {/* Desktop Row 2: Type Filter Pills + Desktop Sort Buttons */}
              <div className="hidden lg:flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center justify-start gap-1 p-1 rounded-full bg-[var(--church-secondary)]/70">
                  {(["All", "Question", "Discussion", "Prayer", "Testimony"] as const).map(
                    (t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => {
                          setTypeFilter(t);
                          setCurrentPage(1);
                        }}
                        className={`px-2.5 sm:px-3 py-1 rounded-full text-[11px] sm:text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                          typeFilter === t
                            ? "bg-[var(--church-surface)] text-[var(--church-primary)] shadow-xs"
                            : "text-[var(--church-muted)] hover:text-[var(--church-fg)]"
                        }`}
                      >
                        {t}
                      </button>
                    )
                  )}
                </div>

                <div className="hidden lg:inline-flex items-center gap-1 border-l border-[var(--church-border)] pl-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSortBy("latest");
                      setCurrentPage(1);
                    }}
                    className={`px-2.5 py-1 rounded text-xs font-semibold inline-flex items-center gap-1 ${
                      sortBy === "latest" ? "text-[var(--church-primary)] bg-[var(--church-secondary)]" : "text-[var(--church-muted)]"
                    }`}
                  >
                    <Clock className="w-3.5 h-3.5" aria-hidden="true" /> Latest
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSortBy("top");
                      setCurrentPage(1);
                    }}
                    className={`px-2.5 py-1 rounded text-xs font-semibold inline-flex items-center gap-1 ${
                      sortBy === "top" ? "text-[var(--church-primary)] bg-[var(--church-secondary)]" : "text-[var(--church-muted)]"
                    }`}
                  >
                    <Flame className="w-3.5 h-3.5" aria-hidden="true" /> Top
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSortBy("unanswered");
                      setCurrentPage(1);
                    }}
                    className={`px-2.5 py-1 rounded text-xs font-semibold inline-flex items-center gap-1 ${
                      sortBy === "unanswered" ? "text-[var(--church-primary)] bg-[var(--church-secondary)]" : "text-[var(--church-muted)]"
                    }`}
                  >
                    <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" /> Unanswered
                  </button>
                </div>
              </div>
              </div>
            </div>

            {/* Thread List Rows */}
            <div className="church-card divide-y divide-[var(--church-border)] overflow-hidden">
              {paginatedTopics.length === 0 ? (
                <div className="p-8 text-center text-sm text-[var(--church-muted)]">
                  No discussions matched your filters.
                </div>
              ) : (
                paginatedTopics.map((topic) => {
                  const isUpvoted = upvotedIds.includes(topic.id);
                  const score = (topic.upvotes ?? 0) + (isUpvoted ? 1 : 0);

                  return (
                    <div
                      key={topic.id}
                      className="p-2.5 sm:p-4 flex flex-col sm:flex-row sm:items-start gap-1.5 sm:gap-3.5 hover:bg-[var(--church-secondary)]/35 transition-colors"
                    >
                      {/* Desktop Left Upvote / Amen Counter */}
                      <button
                        type="button"
                        onClick={(e) => toggleUpvote(topic.id, e)}
                        aria-label={`Upvote ${topic.title}`}
                        className={`hidden sm:flex w-11 py-1.5 rounded-lg border flex-col items-center justify-center shrink-0 transition-colors ${
                          isUpvoted
                            ? "bg-[var(--church-accent)] text-white border-[var(--church-accent)]"
                            : "bg-[var(--church-surface)] border-[var(--church-border)] hover:border-[var(--church-accent)]"
                        }`}
                      >
                        <ChevronUp className="w-4 h-4" aria-hidden="true" />
                        <span className="text-xs font-bold">{score}</span>
                      </button>

                      {/* Center Thread Details */}
                      <Link
                        href={`/ministries/${topic.groupSlug || "faith-prayer-and-bible"}/${topic.slug}`}
                        className="flex-1 min-w-0 space-y-1 sm:space-y-1.5"
                      >
                        <div className="flex items-center gap-1.5 text-[10px] sm:text-xs overflow-x-auto no-scrollbar whitespace-nowrap">
                          {topic.isPinned && (
                            <span className="inline-flex items-center gap-0.5 text-[var(--church-accent)] font-bold uppercase shrink-0">
                              <Pin className="w-3 h-3 sm:w-3.5 sm:h-3.5" aria-hidden="true" />
                              <span className="hidden sm:inline">Pinned</span>
                            </span>
                          )}
                          <span className="px-2 py-0.5 rounded-full bg-[var(--church-secondary)] text-[var(--church-primary)] font-semibold truncate max-w-[165px] sm:max-w-none shrink-0">
                            {topic.groupName || "Community"}
                          </span>
                          {topic.topicType && (
                            <span className="ml-auto sm:ml-0 px-2 py-0.5 rounded-full border border-[var(--church-border)] text-[var(--church-muted)] font-semibold shrink-0">
                              {topic.topicType}
                            </span>
                          )}
                          {topic.isSolved && (
                            <span className="hidden sm:inline-flex items-center gap-0.5 text-emerald-700 font-bold shrink-0">
                              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Answered</span>
                            </span>
                          )}
                        </div>

                        <h2 className="font-heading text-[15px] sm:text-[1.15rem] font-bold leading-snug line-clamp-2 hover:text-[var(--church-primary)]">
                          {topic.title}
                        </h2>
                        <p className="text-[11px] sm:text-sm text-[var(--church-muted)] truncate sm:whitespace-normal sm:line-clamp-2 sm:leading-relaxed">
                          {topic.body}
                        </p>

                        <div className="hidden sm:flex flex-wrap items-center gap-2 text-xs text-[var(--church-muted)] pt-0.5">
                          <span className="inline-flex items-center gap-1.5 font-medium text-[var(--church-fg)]">
                            {topic.authorName}
                            <RoleBadge role={topic.authorRole} />
                          </span>
                          <span>•</span>
                          <span>
                            {new Date(topic.createdAt).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                            })}
                          </span>
                        </div>
                      </Link>

                      {/* Mobile Compact Single-Row Footer: Author/Date + Upvote/Replies */}
                      <div className="flex sm:hidden items-center justify-between gap-2 pt-0.5 text-[11px] text-[var(--church-muted)]">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="font-medium text-[var(--church-fg)] truncate">
                            {topic.authorName}
                          </span>
                          <RoleBadge role={topic.authorRole} />
                          <span>•</span>
                          <span className="whitespace-nowrap shrink-0">
                            {new Date(topic.createdAt).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                            })}
                          </span>
                        </div>

                        <Link
                          href={`/ministries/${topic.groupSlug || "faith-prayer-and-bible"}/${topic.slug}`}
                          className="inline-flex items-center gap-1 font-semibold bg-[var(--church-secondary)]/70 text-[var(--church-fg)] px-2 py-0.5 rounded-full shrink-0"
                        >
                          <MessageSquare className="w-3 h-3 text-[var(--church-accent)]" aria-hidden="true" />
                          {topic.replyCount}
                        </Link>
                      </div>

                      {/* Desktop Right Engagement Counters */}
                      <div className="hidden sm:flex flex-col items-end gap-1.5 shrink-0 text-xs text-[var(--church-muted)]">
                        <span className="inline-flex items-center gap-1 font-semibold text-[var(--church-fg)] bg-[var(--church-secondary)]/70 px-2.5 py-1 rounded-full">
                          <MessageSquare className="w-3.5 h-3.5 text-[var(--church-accent)]" aria-hidden="true" />
                          {topic.replyCount}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[11px]">
                          <Eye className="w-3 h-3" aria-hidden="true" />
                          {topic.viewCount}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <Pagination
              currentPage={currentPage}
              totalItems={filteredTopics.length}
              pageSize={PAGE_SIZE}
              onPageChange={(p) => {
                setCurrentPage(p);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
            />
          </div>
        </div>
      </section>

      {/* Ask Question / New Topic Modal */}
      <dialog
        ref={newTopicRef}
        aria-label="Ask a Question or Start Topic"
        onClick={(e) => {
          if (e.target === newTopicRef.current) newTopicRef.current?.close();
        }}
        className="m-auto w-[min(36rem,94dvw)] rounded-[var(--church-radius)] bg-[var(--church-surface)] text-[var(--church-fg)] p-0 shadow-2xl backdrop:bg-black/65 overflow-hidden"
      >
        <form onSubmit={handleCreateTopic} className="p-5 space-y-3.5">
          <div className="flex items-center justify-between border-b border-[var(--church-border)] pb-2.5">
            <h2 className="font-heading text-lg font-bold">Start a New Discussion</h2>
            <button
              type="button"
              onClick={() => newTopicRef.current?.close()}
              aria-label="Close"
              className="w-8 h-8 rounded-md border border-[var(--church-border)] inline-flex items-center justify-center"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Choose Group *</label>
            <CustomSelect
              value={topicForm.groupId}
              onChange={(val) => setTopicForm({ ...topicForm, groupId: val })}
              options={groups.map((g) => ({ value: String(g.id), label: g.name }))}
              className="!min-h-[40px] !py-1.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Question or Topic Title *</label>
            <input
              required
              minLength={5}
              value={topicForm.title}
              onChange={(e) => setTopicForm({ ...topicForm, title: e.target.value })}
              placeholder="e.g., How do I hear God's voice clearly?"
              className="church-input !min-h-[40px] !py-1.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Details *</label>
            <textarea
              required
              minLength={10}
              rows={4}
              value={topicForm.body}
              onChange={(e) => setTopicForm({ ...topicForm, body: e.target.value })}
              className="church-input text-sm"
            />
          </div>
          {errorMsg && <p className="text-xs text-red-600 font-medium">{errorMsg}</p>}
          <button
            type="submit"
            disabled={saving}
            className="church-btn-primary w-full py-2.5 text-sm font-semibold disabled:opacity-60"
          >
            {saving ? "Publishing..." : "Publish Discussion"}
          </button>
        </form>
      </dialog>

      {/* Create Group Modal (COMMUNITY_ADMIN / PASTOR_ADMIN) */}
      <dialog
        ref={createGroupRef}
        aria-label="Create Community Group"
        onClick={(e) => {
          if (e.target === createGroupRef.current) createGroupRef.current?.close();
        }}
        className="m-auto w-[min(34rem,94dvw)] rounded-[var(--church-radius)] bg-[var(--church-surface)] text-[var(--church-fg)] p-0 shadow-2xl backdrop:bg-black/65 overflow-hidden"
      >
        <form onSubmit={handleCreateGroup} className="p-5 space-y-3.5">
          <div className="flex items-center justify-between border-b border-[var(--church-border)] pb-2.5">
            <h2 className="font-heading text-lg font-bold">Create New Discussion Group</h2>
            <button
              type="button"
              onClick={() => createGroupRef.current?.close()}
              aria-label="Close"
              className="w-8 h-8 rounded-md border border-[var(--church-border)] inline-flex items-center justify-center"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Group Name *</label>
            <input
              required
              value={groupForm.name}
              onChange={(e) => setGroupForm({ ...groupForm, name: e.target.value })}
              className="church-input !min-h-[40px] !py-1.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Schedule / Tagline</label>
            <input
              value={groupForm.schedule}
              onChange={(e) => setGroupForm({ ...groupForm, schedule: e.target.value })}
              className="church-input !min-h-[40px] !py-1.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Description *</label>
            <textarea
              required
              rows={2}
              value={groupForm.description}
              onChange={(e) => setGroupForm({ ...groupForm, description: e.target.value })}
              className="church-input text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Group Rules *</label>
            <textarea
              required
              rows={3}
              value={groupForm.rules}
              onChange={(e) => setGroupForm({ ...groupForm, rules: e.target.value })}
              className="church-input text-sm"
            />
          </div>
          {errorMsg && <p className="text-xs text-red-600 font-medium">{errorMsg}</p>}
          <button
            type="submit"
            disabled={saving}
            className="church-btn-primary w-full py-2.5 text-sm font-semibold disabled:opacity-60"
          >
            {saving ? "Creating..." : "Publish Group"}
          </button>
        </form>
      </dialog>
    </>
  );
}
