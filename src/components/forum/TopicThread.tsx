"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import {
  ArrowLeft,
  Pin,
  Lock,
  Trash2,
  Send,
  LogIn,
  CheckCircle2,
  Eye,
  MessageSquare,
  ChevronUp,
  ShieldCheck,
  Share2,
  Check,
} from "lucide-react";
import type { SessionPayload } from "@/lib/auth";
import type {
  ForumGroupRecord,
  ForumReplyRecord,
  ForumTopicRecord,
} from "@/lib/forum";

export function TopicThread({
  group,
  topic,
  replies,
  session,
}: {
  group: ForumGroupRecord;
  topic: ForumTopicRecord;
  replies: ForumReplyRecord[];
  session: SessionPayload | null;
}) {
  const router = useRouter();
  const [replyText, setReplyText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [upvoted, setUpvoted] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const isModerator =
    session?.role === "PASTOR_ADMIN" || session?.role === "COMMUNITY_ADMIN";

  const handleModerate = async (
    action: "pin" | "unpin" | "lock" | "unlock" | "delete"
  ) => {
    const res = await fetch("/api/forum/topics", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ topicId: topic.id, action }),
    });
    if (res.ok) {
      if (action === "delete") {
        router.push(`/ministries/${group.slug}`);
      } else {
        router.refresh();
      }
    }
  };

  const handleReply = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/forum/replies", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topicId: topic.id, body: replyText }),
      });
      const json = await res.json();
      if (!res.ok) {
        setErrorMsg(json.error || "Could not post reply.");
        setSubmitting(false);
        return;
      }
      setReplyText("");
      setSubmitting(false);
      router.refresh();
    } catch {
      setErrorMsg("Network error.");
      setSubmitting(false);
    }
  };

  const copyShareUrl = async () => {
    await navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const totalVotes = (topic.upvotes ?? 0) + (upvoted ? 1 : 0);

  return (
    <section className="church-section">
      <div className="max-w-7xl mx-auto space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <Link
              href="/ministries"
              className="inline-flex items-center gap-1.5 font-semibold text-[var(--church-muted)] hover:text-[var(--church-primary)]"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              Back to Ministries & Groups
            </Link>
            <span className="text-[var(--church-muted)]">/</span>
            <Link
              href={`/ministries/${group.slug}`}
              className="font-semibold text-[var(--church-accent)] hover:underline"
            >
              {group.name}
            </Link>
          </div>

          {isModerator && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleModerate(topic.isPinned ? "unpin" : "pin")}
                className="px-2.5 py-1 rounded border border-[var(--church-border)] text-xs font-semibold inline-flex items-center gap-1 hover:bg-[var(--church-secondary)]"
              >
                <Pin className="w-3 h-3" aria-hidden="true" />
                {topic.isPinned ? "Unpin" : "Pin"}
              </button>
              <button
                type="button"
                onClick={() => handleModerate(topic.isLocked ? "unlock" : "lock")}
                className="px-2.5 py-1 rounded border border-[var(--church-border)] text-xs font-semibold inline-flex items-center gap-1 hover:bg-[var(--church-secondary)]"
              >
                <Lock className="w-3 h-3" aria-hidden="true" />
                {topic.isLocked ? "Unlock" : "Lock"}
              </button>
              <button
                type="button"
                onClick={() => handleModerate("delete")}
                className="px-2.5 py-1 rounded border border-red-200 text-red-600 text-xs font-semibold inline-flex items-center gap-1 hover:bg-red-50"
              >
                <Trash2 className="w-3 h-3" aria-hidden="true" />
                Delete
              </button>
            </div>
          )}
        </div>

        {/* 12-Col Thread + Right Wing Stats & Group Info */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Main Thread (8 cols) */}
          <div className="lg:col-span-8 space-y-5">
            {/* Original Question / Post */}
            <article className="church-card p-5 sm:p-6 space-y-3 border-t-4 border-t-[var(--church-primary)]">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-sm text-[var(--church-primary)]">
                    {topic.authorName}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-[var(--church-secondary)] text-[10px] font-semibold uppercase">
                    {topic.authorRole.replace("_", " ")}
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

              <h1 className="font-heading text-2xl sm:text-3xl font-bold leading-snug">
                {topic.title}
              </h1>

              <p className="text-sm sm:text-base leading-relaxed whitespace-pre-line text-[var(--church-fg)]/90">
                {topic.body}
              </p>
            </article>

            {/* Replies */}
            <div className="space-y-3">
              <h2 className="font-heading text-lg font-bold">
                Responses ({replies.length})
              </h2>

              {replies.map((reply) => (
                <article
                  key={reply.id}
                  className={`church-card p-4 sm:p-5 space-y-2 ${
                    reply.isBestAnswer ? "border-emerald-500/50 bg-emerald-50/40" : ""
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm">{reply.authorName}</span>
                      <span className="px-2 py-0.5 rounded bg-[var(--church-secondary)] text-[10px] font-semibold uppercase">
                        {reply.authorRole.replace("_", " ")}
                      </span>
                      {reply.isBestAnswer && (
                        <span className="inline-flex items-center gap-1 text-emerald-700 font-bold text-xs">
                          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                          Pastoral / Helpful Answer
                        </span>
                      )}
                    </div>
                    <span className="text-[var(--church-muted)]">
                      {new Date(reply.createdAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </span>
                  </div>
                  <p className="text-sm sm:text-[15px] leading-relaxed whitespace-pre-line">
                    {reply.body}
                  </p>
                </article>
              ))}
            </div>

            {/* Reply Box or Guest Login Prompt */}
            {topic.isLocked ? (
              <div className="church-card p-5 text-center text-sm text-[var(--church-muted)]">
                This discussion has been locked by a Community Admin.
              </div>
            ) : session ? (
              <form onSubmit={handleReply} className="church-card p-5 space-y-3">
                <label htmlFor="reply-body" className="block text-sm font-bold">
                  Post a Response as {session.name}
                </label>
                <textarea
                  id="reply-body"
                  required
                  minLength={2}
                  rows={3}
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Write a helpful, encouraging response..."
                  className="church-input text-sm"
                />
                {errorMsg && <p className="text-xs text-red-600 font-medium">{errorMsg}</p>}
                <button
                  type="submit"
                  disabled={submitting}
                  className="church-btn-primary px-5 py-2.5 text-sm font-semibold inline-flex items-center gap-1.5"
                >
                  <Send className="w-4 h-4" aria-hidden="true" />
                  {submitting ? "Posting..." : "Post Reply"}
                </button>
              </form>
            ) : (
              <div className="church-card p-6 text-center space-y-3 bg-[var(--church-secondary)]/50">
                <p className="font-heading text-lg font-bold">
                  Want to ask a question or join this discussion?
                </p>
                <p className="text-sm text-[var(--church-muted)]">
                  Guests can read all topics freely. Sign in or create a free member account to post and reply.
                </p>
                <div className="flex flex-wrap justify-center gap-3 pt-1">
                  <Link
                    href={`/ministries/login?next=/ministries/${group.slug}/${topic.slug}`}
                    className="church-btn-primary px-5 py-2.5 text-sm font-semibold inline-flex items-center gap-1.5"
                  >
                    <LogIn className="w-4 h-4" aria-hidden="true" />
                    Sign In
                  </Link>
                  <Link
                    href={`/ministries/register?next=/ministries/${group.slug}/${topic.slug}`}
                    className="church-btn-accent px-5 py-2.5 text-sm font-semibold inline-flex items-center gap-1.5"
                  >
                    Register Free
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* Right Wing: Thread Stats, Upvote & Group Rules (4 cols) */}
          <aside className="lg:col-span-4 space-y-4 lg:sticky lg:top-20">
            <div className="church-card p-4 sm:p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-heading text-base font-bold">Discussion Stats</h3>
                <button
                  type="button"
                  onClick={copyShareUrl}
                  className="px-2.5 py-1 rounded-md border border-[var(--church-border)] text-xs font-semibold inline-flex items-center gap-1 hover:bg-[var(--church-secondary)]"
                >
                  {copiedLink ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" /> Copied
                    </>
                  ) : (
                    <>
                      <Share2 className="w-3.5 h-3.5" aria-hidden="true" /> Share
                    </>
                  )}
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="p-2.5 rounded-lg bg-[var(--church-secondary)]/60">
                  <p className="font-heading text-lg font-bold">{replies.length}</p>
                  <p className="text-[11px] text-[var(--church-muted)] inline-flex items-center justify-center gap-1">
                    <MessageSquare className="w-3 h-3" aria-hidden="true" /> Replies
                  </p>
                </div>
                <div className="p-2.5 rounded-lg bg-[var(--church-secondary)]/60">
                  <p className="font-heading text-lg font-bold">{topic.viewCount}</p>
                  <p className="text-[11px] text-[var(--church-muted)] inline-flex items-center justify-center gap-1">
                    <Eye className="w-3 h-3" aria-hidden="true" /> Views
                  </p>
                </div>
                <div className="p-2.5 rounded-lg bg-[var(--church-secondary)]/60">
                  <p className="font-heading text-lg font-bold">{totalVotes}</p>
                  <p className="text-[11px] text-[var(--church-muted)] inline-flex items-center justify-center gap-1">
                    <ChevronUp className="w-3 h-3" aria-hidden="true" /> Amens
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setUpvoted((v) => !v)}
                className={`w-full py-2.5 rounded-[var(--church-radius)] text-sm font-semibold border inline-flex items-center justify-center gap-1.5 transition-colors ${
                  upvoted
                    ? "bg-[var(--church-accent)] text-white border-[var(--church-accent)]"
                    : "bg-[var(--church-surface)] border-[var(--church-border)] hover:border-[var(--church-accent)]"
                }`}
              >
                <ChevronUp className="w-4 h-4" aria-hidden="true" />
                {upvoted ? "Upvoted / Amen!" : "Upvote / Say Amen"}
              </button>
            </div>

            <div className="church-card p-4 sm:p-5 space-y-2.5">
              <h3 className="font-heading text-base font-bold flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[var(--church-accent)]" aria-hidden="true" />
                {group.name} Rules
              </h3>
              <p className="text-xs sm:text-sm text-[var(--church-muted)] whitespace-pre-line leading-relaxed">
                {group.rules}
              </p>
              <Link
                href={`/ministries/${group.slug}`}
                className="inline-block text-xs font-semibold text-[var(--church-primary)] hover:underline pt-1"
              >
                View All Topics in {group.name} →
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
