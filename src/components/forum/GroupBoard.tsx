"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  ArrowLeft,
  MessageSquare,
  Pin,
  Lock,
  Plus,
  ShieldCheck,
  LogIn,
  X,
  Edit3,
} from "lucide-react";
import type { SessionPayload } from "@/lib/auth";
import type { ForumGroupRecord, ForumTopicRecord } from "@/lib/forum";
import { Pagination } from "@/components/ui/Pagination";
import { LAST_GROUP_STORAGE_KEY } from "@/components/forum/GroupPicker";

const PAGE_SIZE = 10;

export function GroupBoard({
  group,
  topics,
  session,
}: {
  group: ForumGroupRecord;
  topics: ForumTopicRecord[];
  session: SessionPayload | null;
}) {
  const router = useRouter();
  const topicModalRef = useRef<HTMLDialogElement>(null);
  const rulesModalRef = useRef<HTMLDialogElement>(null);

  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [rulesText, setRulesText] = useState(group.rules);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    try {
      window.localStorage.setItem(LAST_GROUP_STORAGE_KEY, String(group.id));
    } catch {
      // Ignore storage access errors
    }
  }, [group.id]);

  const paginatedTopics = topics.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const isModerator =
    session?.role === "PASTOR_ADMIN" || session?.role === "COMMUNITY_ADMIN";

  const handleCreateTopic = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/forum/topics", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ groupId: group.id, title, body }),
      });
      const json = await res.json();
      if (!res.ok) {
        setErrorMsg(json.error || "Could not post topic.");
        setSubmitting(false);
        return;
      }
      topicModalRef.current?.close();
      setTitle("");
      setBody("");
      setSubmitting(false);
      router.push(`/ministries/${group.slug}/${json.topic.slug}`);
      router.refresh();
    } catch {
      setErrorMsg("Network error.");
      setSubmitting(false);
    }
  };

  const handleSaveRules = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    await fetch("/api/forum/groups", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: group.id, rules: rulesText }),
    });
    setSubmitting(false);
    rulesModalRef.current?.close();
    router.refresh();
  };

  return (
    <>
      <section className="py-5 md:py-6 px-4 md:px-6 lg:px-8 bg-[var(--church-secondary)]/45 border-b border-[var(--church-border)]">
        <div className="max-w-7xl mx-auto space-y-3">
          <Link
            href="/ministries"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--church-muted)] hover:text-[var(--church-primary)]"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            All Ministries & Groups
          </Link>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-1">
              <h1 className="font-heading text-2xl sm:text-3xl font-bold">{group.name}</h1>
              <p className="text-xs sm:text-sm text-[var(--church-muted)]">{group.description}</p>
            </div>

            {session ? (
              <button
                type="button"
                onClick={() => {
                  setErrorMsg(null);
                  topicModalRef.current?.showModal();
                }}
                className="church-btn-primary px-4 py-2.5 text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 shrink-0"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                Ask Question / New Topic
              </button>
            ) : (
              <Link
                href={`/ministries/login?next=/ministries/${group.slug}`}
                className="church-btn-accent px-4 py-2.5 text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 shrink-0"
              >
                <LogIn className="w-4 h-4" aria-hidden="true" />
                Sign In to Post
              </Link>
            )}
          </div>
        </div>
      </section>

      <section className="church-section">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Topics List */}
          <div className="lg:col-span-8 space-y-3">
            {topics.length === 0 ? (
              <div className="church-card p-8 text-center text-sm text-[var(--church-muted)]">
                No topics posted in this group yet. Be the first to start a discussion!
              </div>
            ) : (
              <>
                {paginatedTopics.map((topic) => (
                  <Link
                    key={topic.id}
                    href={`/ministries/${group.slug}/${topic.slug}`}
                    className="block church-card p-4 hover:border-[var(--church-accent)] transition-all space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <div className="flex items-center gap-2">
                        {topic.isPinned && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[var(--church-accent)]/15 text-[var(--church-accent)] font-bold uppercase">
                            <Pin className="w-3 h-3" aria-hidden="true" /> Pinned
                          </span>
                        )}
                        {topic.isLocked && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-red-500/10 text-red-600 font-bold uppercase">
                            <Lock className="w-3 h-3" aria-hidden="true" /> Locked
                          </span>
                        )}
                        <span className="font-semibold text-[var(--church-primary)]">
                          {topic.authorName}
                        </span>
                      </div>
                      <span className="text-[var(--church-muted)]">
                        {new Date(topic.createdAt).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </span>
                    </div>

                    <h2 className="font-heading text-lg font-bold leading-snug">
                      {topic.title}
                    </h2>
                    <p className="text-xs sm:text-sm text-[var(--church-muted)] line-clamp-2">
                      {topic.body}
                    </p>

                    <div className="pt-2 border-t border-[var(--church-border)] flex items-center justify-between text-xs text-[var(--church-muted)]">
                      <span className="inline-flex items-center gap-1">
                        <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
                        {topic.replyCount} replies
                      </span>
                      <span className="font-semibold text-[var(--church-primary)]">
                        Read Discussion →
                      </span>
                    </div>
                  </Link>
                ))}
                <Pagination
                  currentPage={currentPage}
                  totalItems={topics.length}
                  pageSize={PAGE_SIZE}
                  onPageChange={setCurrentPage}
                />
              </>
            )}
          </div>

          {/* Group Rules Panel */}
          <aside className="lg:col-span-4 church-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-heading text-base font-bold flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[var(--church-accent)]" aria-hidden="true" />
                Group Rules
              </h3>
              {isModerator && (
                <button
                  type="button"
                  onClick={() => rulesModalRef.current?.showModal()}
                  className="text-xs font-semibold text-[var(--church-primary)] hover:underline inline-flex items-center gap-1"
                >
                  <Edit3 className="w-3 h-3" aria-hidden="true" /> Edit
                </button>
              )}
            </div>
            <p className="text-xs sm:text-sm text-[var(--church-muted)] whitespace-pre-line leading-relaxed">
              {group.rules}
            </p>
          </aside>
        </div>
      </section>

      {/* New Topic Modal */}
      <dialog
        ref={topicModalRef}
        aria-label="Start a New Topic"
        onClick={(e) => {
          if (e.target === topicModalRef.current) topicModalRef.current?.close();
        }}
        className="m-auto w-[min(36rem,94dvw)] rounded-[var(--church-radius)] bg-[var(--church-surface)] text-[var(--church-fg)] p-0 shadow-2xl backdrop:bg-black/65 overflow-hidden"
      >
        <form onSubmit={handleCreateTopic} className="p-5 space-y-3.5">
          <div className="flex items-center justify-between border-b border-[var(--church-border)] pb-2.5">
            <h2 className="font-heading text-lg font-bold">Start a Discussion in {group.name}</h2>
            <button
              type="button"
              onClick={() => topicModalRef.current?.close()}
              aria-label="Close"
              className="w-8 h-8 rounded-md border border-[var(--church-border)] inline-flex items-center justify-center"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Topic / Question Title *</label>
            <input
              required
              minLength={5}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., How do I study the Book of Romans?"
              className="church-input !min-h-[40px] !py-1.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Details *</label>
            <textarea
              required
              minLength={10}
              rows={5}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Share your question or thought..."
              className="church-input text-sm"
            />
          </div>
          {errorMsg && <p className="text-xs text-red-600 font-medium">{errorMsg}</p>}
          <button
            type="submit"
            disabled={submitting}
            className="church-btn-primary w-full py-2.5 text-sm font-semibold disabled:opacity-60"
          >
            {submitting ? "Publishing..." : "Publish Topic"}
          </button>
        </form>
      </dialog>

      {/* Edit Rules Modal (Moderators Only) */}
      <dialog
        ref={rulesModalRef}
        aria-label="Edit Group Rules"
        onClick={(e) => {
          if (e.target === rulesModalRef.current) rulesModalRef.current?.close();
        }}
        className="m-auto w-[min(32rem,94dvw)] rounded-[var(--church-radius)] bg-[var(--church-surface)] text-[var(--church-fg)] p-0 shadow-2xl backdrop:bg-black/65 overflow-hidden"
      >
        <form onSubmit={handleSaveRules} className="p-5 space-y-3.5">
          <div className="flex items-center justify-between border-b border-[var(--church-border)] pb-2.5">
            <h2 className="font-heading text-lg font-bold">Edit Group Rules</h2>
            <button
              type="button"
              onClick={() => rulesModalRef.current?.close()}
              aria-label="Close"
              className="w-8 h-8 rounded-md border border-[var(--church-border)] inline-flex items-center justify-center"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
          <textarea
            required
            rows={5}
            value={rulesText}
            onChange={(e) => setRulesText(e.target.value)}
            className="church-input text-sm"
          />
          <button
            type="submit"
            disabled={submitting}
            className="church-btn-primary w-full py-2.5 text-sm font-semibold"
          >
            {submitting ? "Saving..." : "Save Rules"}
          </button>
        </form>
      </dialog>
    </>
  );
}
