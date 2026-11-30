"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  Bug,
  CheckCircle2,
  HelpCircle,
  Lightbulb,
  MessageSquarePlus,
  Send,
  Sparkles,
} from "lucide-react";
import { SiteShell } from "@/components/layout/SiteShell";
import { CustomSelect } from "@/components/ui/CustomSelect";
import { HOME_PARISH_STORAGE_KEY, type StoredHomeParish } from "@/lib/parishes-data";

const FEEDBACK_TYPES = [
  {
    value: "Bug / Something Wrong",
    label: "Something Wrong",
    icon: Bug,
    hint: "Report a broken link, layout issue, or error",
  },
  {
    value: "Improvement",
    label: "Improvement",
    icon: Sparkles,
    hint: "Suggest how an existing page can work better",
  },
  {
    value: "Feature Request",
    label: "Feature Request",
    icon: Lightbulb,
    hint: "Propose a new tool for parishes or members",
  },
  {
    value: "Platform Question",
    label: "Question",
    icon: HelpCircle,
    hint: "Ask how to use any part of the platform",
  },
] as const;

const PLATFORM_AREAS = [
  "Parish Finder & Home Cells",
  "Sermons & Video Library",
  "Live Stream & Programmes",
  "Online Giving & Paystack",
  "Ministries & Community Forum",
  "Events & Gallery",
  "Prayer & Plan a Visit",
  "Mobile / Navigation Experience",
  "General / Other",
];

type FeedbackTypeValue = (typeof FEEDBACK_TYPES)[number]["value"];

export default function FeedbackPage() {
  const [feedbackType, setFeedbackType] = useState<FeedbackTypeValue>("Improvement");
  const [area, setArea] = useState<string>(PLATFORM_AREAS[0]);
  const [pageUrl, setPageUrl] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [homeParish, setHomeParish] = useState<StoredHomeParish | null>(null);
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(HOME_PARISH_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as StoredHomeParish;
        if (parsed?.slug) {
          setHomeParish(parsed);
        }
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setStatus("sending");
    setErrorMsg(null);
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          feedbackType,
          area,
          pageUrl: pageUrl || null,
          parishSlug: homeParish?.slug ?? null,
          parishName: homeParish?.name ?? null,
          message,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Could not send feedback right now.");
        setStatus("error");
        return;
      }
      setStatus("sent");
      setMessage("");
      setPageUrl("");
    } catch {
      setErrorMsg("Network error. Please try again.");
      setStatus("error");
    }
  };

  return (
    <SiteShell>
      {/* Compact Consistent Page Header */}
      <section className="py-5 md:py-6 px-4 md:px-6 lg:px-8 bg-[var(--church-secondary)]/45 border-b border-[var(--church-border)]">
        <div className="max-w-7xl mx-auto">
          <div className="space-y-1 max-w-2xl">
            <div className="flex items-center gap-2 text-[11px] uppercase tracking-widest font-bold text-[var(--church-accent)]">
              <MessageSquarePlus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Platform Feedback &amp; Ideas</span>
            </div>
            <h1 className="font-heading text-2xl sm:text-3xl font-bold leading-tight">
              Help Us Improve This Platform
            </h1>
            <p className="text-xs sm:text-sm text-[var(--church-muted)]">
              Report an issue, suggest an improvement, request a feature, or ask a question.
            </p>
          </div>
        </div>
      </section>

      <section className="py-5 md:py-8 px-4 md:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
          {/* Left 7 Cols: Feedback Form */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-7 church-card p-4 sm:p-6 space-y-4 border-t-4 border-t-[var(--church-accent)]"
          >
            {/* 1-Tap Feedback Type Pills */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold">
                What would you like to share? <span aria-hidden="true">*</span>
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {FEEDBACK_TYPES.map((item) => {
                  const Icon = item.icon;
                  const active = feedbackType === item.value;
                  return (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => setFeedbackType(item.value)}
                      className={`p-2.5 rounded-[var(--church-radius)] border text-left transition-all flex flex-col gap-1 ${
                        active
                          ? "bg-[var(--church-primary)] text-[var(--church-primary-fg)] border-[var(--church-primary)] shadow-xs"
                          : "bg-[var(--church-surface)] border-[var(--church-border)] hover:bg-[var(--church-secondary)]/50"
                      }`}
                    >
                      <Icon
                        className={`w-4 h-4 ${
                          active ? "text-[var(--church-accent)]" : "text-[var(--church-accent)]"
                        }`}
                        aria-hidden="true"
                      />
                      <span className="text-xs font-bold leading-tight">
                        {item.label}
                      </span>
                    </button>
                  );
                })}
              </div>
              <p className="text-[11px] text-[var(--church-muted)]">
                {FEEDBACK_TYPES.find((t) => t.value === feedbackType)?.hint}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="feedback-area" className="block text-xs font-semibold mb-1">
                  Which part of the site?
                </label>
                <CustomSelect
                  id="feedback-area"
                  value={area}
                  onChange={setArea}
                  options={PLATFORM_AREAS}
                />
              </div>

              <div>
                <label htmlFor="feedback-page" className="block text-xs font-semibold mb-1">
                  Page Link / Section (optional)
                </label>
                <input
                  id="feedback-page"
                  type="text"
                  placeholder="e.g. /parishes or Home Cells"
                  value={pageUrl}
                  onChange={(e) => setPageUrl(e.target.value)}
                  className="church-input !min-h-[42px] !py-2 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="feedback-name" className="block text-xs font-semibold mb-1">
                  Your Name <span aria-hidden="true">*</span>
                </label>
                <input
                  id="feedback-name"
                  required
                  autoComplete="name"
                  placeholder="e.g. Bro. Tunde Adeyemi"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="church-input !min-h-[42px] !py-2 text-sm"
                />
              </div>

              <div>
                <label htmlFor="feedback-email" className="block text-xs font-semibold mb-1">
                  Email Address <span aria-hidden="true">*</span>
                </label>
                <input
                  id="feedback-email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="church-input !min-h-[42px] !py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label htmlFor="feedback-message" className="block text-xs font-semibold mb-1">
                Details <span aria-hidden="true">*</span>
              </label>
              <textarea
                id="feedback-message"
                required
                rows={4}
                placeholder="Tell us what happened, what should be improved, or the feature/question you have in mind..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="church-input text-sm resize-y"
              />
            </div>

            {homeParish && (
              <p className="text-[11px] text-[var(--church-muted)]">
                Linked Home Parish:{" "}
                <strong className="text-[var(--church-fg)]">{homeParish.name}</strong>
              </p>
            )}

            {status === "sent" && (
              <div
                role="status"
                className="p-3 rounded-[var(--church-radius)] bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs sm:text-sm flex items-start gap-2"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  Thank you! Your feedback has been received and will be reviewed by our
                  media &amp; technical team.
                </span>
              </div>
            )}

            {status === "error" && errorMsg && (
              <p role="alert" className="text-xs sm:text-sm text-red-600 font-medium">
                {errorMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={status === "sending"}
              className="church-btn-primary w-full py-3 rounded-[var(--church-radius)] text-sm font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-60"
            >
              <Send className="w-4 h-4" aria-hidden="true" />
              {status === "sending" ? "Submitting..." : "Submit Feedback"}
            </button>
          </form>

          {/* Right 5 Cols: Helpful Links & Context */}
          <aside className="lg:col-span-5 space-y-4 lg:sticky lg:top-20">
            <div className="church-card p-4 sm:p-5 space-y-3">
              <h2 className="font-heading text-base font-bold">
                Why Your Feedback Matters
              </h2>
              <p className="text-xs sm:text-sm text-[var(--church-muted)] leading-relaxed">
                This platform is built to serve every province, zone, parish, and member
                smoothly on mobile and desktop. Whether you spotted a typo, want a new
                ministry tool, or need help finding something, we read every submission.
              </p>
            </div>

            <div className="church-card p-4 sm:p-5 space-y-2.5">
              <h3 className="font-heading text-sm font-bold">
                Need Pastoral or General Help Instead?
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2">
                <Link
                  href="/prayer"
                  className="px-3.5 py-2.5 rounded-[var(--church-radius)] border border-[var(--church-border)] text-xs font-semibold hover:bg-[var(--church-secondary)]/50 transition-colors flex items-center justify-between"
                >
                  <span>Send a Prayer Request</span>
                  <span className="text-[var(--church-accent)]">→</span>
                </Link>
                <Link
                  href="/parishes"
                  className="px-3.5 py-2.5 rounded-[var(--church-radius)] border border-[var(--church-border)] text-xs font-semibold hover:bg-[var(--church-secondary)]/50 transition-colors flex items-center justify-between"
                >
                  <span>Find a Parish or Home Cell</span>
                  <span className="text-[var(--church-accent)]">→</span>
                </Link>
                <Link
                  href="/contact"
                  className="px-3.5 py-2.5 rounded-[var(--church-radius)] border border-[var(--church-border)] text-xs font-semibold hover:bg-[var(--church-secondary)]/50 transition-colors flex items-center justify-between"
                >
                  <span>Contact Church Office</span>
                  <span className="text-[var(--church-accent)]">→</span>
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </SiteShell>
  );
}
