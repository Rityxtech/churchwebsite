"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import {
  Radio,
  Heart,
  HeartHandshake,
  FileText,
  Send,
  Play,
  CalendarClock,
  Building2,
} from "lucide-react";
import { churchConfig } from "@/config/church.config";
import { HOME_PARISH_STORAGE_KEY, type StoredHomeParish } from "@/lib/parishes-data";

type CompanionTab = "prayer" | "notes" | "give";
type StreamMode = "national" | "parish";

interface RccgProgramme {
  id: string;
  name: string;
  schedule: string;
  description: string;
}

const RCCG_PROGRAMMES: RccgProgramme[] = [
  {
    id: "holy-ghost-service",
    name: "Holy Ghost Service",
    schedule: "1st Friday · 7:00 PM WAT",
    description: "Monthly all-night prayer & miracles from Redemption City",
  },
  {
    id: "thanksgiving-sunday",
    name: "Thanksgiving Sunday",
    schedule: "1st Sunday · 7:30 AM WAT",
    description: "Monthly praise, testimonies & covenant thanksgiving",
  },
  {
    id: "digging-deep",
    name: "Digging Deep",
    schedule: "Every Tuesday · 6:00 PM WAT",
    description: "Weekly systematic Bible study across all parishes",
  },
  {
    id: "faith-clinic",
    name: "Faith Clinic",
    schedule: "Every Thursday · 6:00 PM WAT",
    description: "Midweek hour of prevailing prayer & spiritual renewal",
  },
  {
    id: "holy-ghost-congress",
    name: "Holy Ghost Congress",
    schedule: "Annual December Gathering",
    description: "Global RCCG convocation of nations at Redemption City",
  },
];

function getNextFirstFriday(now: Date): Date {
  const year = now.getFullYear();
  const month = now.getMonth();
  const findFirstFriday = (y: number, m: number) => {
    const d = new Date(y, m, 1, 19, 0, 0, 0);
    const offset = (5 - d.getDay() + 7) % 7;
    d.setDate(1 + offset);
    return d;
  };
  let target = findFirstFriday(year, month);
  if (target.getTime() <= now.getTime()) {
    target = findFirstFriday(year, month + 1);
  }
  return target;
}

function formatCountdown(ms: number): string {
  if (ms <= 0) return "Live Now";
  const totalSec = Math.floor(ms / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  return `${days}d ${hours}h ${mins}m`;
}

export function LiveStreamHub() {
  const { live } = churchConfig.pages;
  const { identity } = churchConfig;
  const [tab, setTab] = useState<CompanionTab>("prayer");
  const [streamMode, setStreamMode] = useState<StreamMode>("national");
  const [homeParish, setHomeParish] = useState<StoredHomeParish | null>(null);
  const [countdownText, setCountdownText] = useState<string>("Calculating...");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [prayerText, setPrayerText] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [notes, setNotes] = useState("");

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

    const updateCountdown = () => {
      const now = new Date();
      const target = getNextFirstFriday(now);
      setCountdownText(formatCountdown(target.getTime() - now.getTime()));
    };
    updateCountdown();
    const timer = window.setInterval(updateCountdown, 30000);
    return () => window.clearInterval(timer);
  }, []);

  const activeEmbedUrl =
    streamMode === "parish" && homeParish?.streamUrl
      ? homeParish.streamUrl
      : live.embedUrl;

  const isMp4 = Boolean(activeEmbedUrl && activeEmbedUrl.endsWith(".mp4"));

  const handlePrayerSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setStatus("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          subject: "Live Stream Prayer Request",
          message: prayerText,
          parishSlug: homeParish?.slug ?? null,
          parishName: homeParish?.name ?? null,
          isPrayerRequest: true,
        }),
      });
      if (!res.ok) throw new Error();
      setStatus("sent");
      setName("");
      setEmail("");
      setPrayerText("");
    } catch {
      setStatus("error");
    }
  };

  return (
    <section className="bg-[#0b1322] text-white py-5 md:py-7 px-4 md:px-6 lg:px-8 border-b border-white/10">
      <div className="max-w-7xl mx-auto space-y-4">
        {/* Stream Switcher + Holy Ghost Service Countdown */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 bg-white/5 border border-white/10 rounded-xl p-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setStreamMode("national")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                streamMode === "national"
                  ? "bg-amber-500 text-[#111c30]"
                  : "bg-white/10 text-white/80 hover:bg-white/15"
              }`}
            >
              <Radio className="w-3.5 h-3.5" />
              National Stream (Redemption City)
            </button>

            {homeParish ? (
              <button
                type="button"
                onClick={() => setStreamMode("parish")}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  streamMode === "parish"
                    ? "bg-amber-500 text-[#111c30]"
                    : "bg-white/10 text-white/80 hover:bg-white/15"
                }`}
              >
                <Building2 className="w-3.5 h-3.5" />
                {homeParish.name}
              </button>
            ) : (
              <Link
                href="/parishes"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white/5 text-amber-300 hover:bg-white/10 transition-colors"
              >
                <Building2 className="w-3.5 h-3.5" />
                Set Home Parish Stream
              </Link>
            )}
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-200">
            <CalendarClock className="w-4 h-4 text-amber-400 shrink-0" />
            <span>Next Holy Ghost Service:</span>
            <span className="font-mono font-bold text-amber-300 bg-amber-500/15 px-2 py-0.5 rounded">
              {countdownText}
            </span>
          </div>
        </div>
        {/* Compact Top Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-red-600 text-[10px] font-bold uppercase tracking-wider">
                <Radio className="w-3 h-3 animate-pulse" aria-hidden="true" />
                Live Worship Stream
              </span>
              <span className="text-xs text-white/60 truncate">{identity.name}</span>
            </div>
            <h1 className="font-heading text-2xl sm:text-3xl font-bold leading-tight truncate">
              {live.title}
            </h1>
            <p className="text-xs sm:text-sm text-white/75 truncate">{live.subtitle}</p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <Link
              href="/give"
              className="church-btn-accent px-4 py-2 text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5"
            >
              <Heart className="w-4 h-4" aria-hidden="true" />
              Give During Service
            </Link>
            <Link
              href="/sermons"
              className="px-4 py-2 text-xs sm:text-sm font-semibold rounded-[var(--church-radius)] border border-white/25 hover:bg-white/10 inline-flex items-center gap-1.5 transition-colors"
            >
              <Play className="w-3.5 h-3.5" aria-hidden="true" />
              Past Sermons
            </Link>
          </div>
        </div>

        {/* Theater Split: 8-Col Player + 4-Col Interactive Companion */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
          <div className="lg:col-span-8 min-w-0 w-full relative aspect-video rounded-[var(--church-radius)] overflow-hidden bg-black border border-white/15 shadow-2xl">
            {activeEmbedUrl ? (
              isMp4 ? (
                <video
                  src={activeEmbedUrl}
                  controls
                  autoPlay
                  muted
                  loop
                  playsInline
                  className="absolute inset-0 w-full h-full object-cover"
                />
              ) : (
                <iframe
                  src={activeEmbedUrl}
                  title={`${identity.name} Live Stream`}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="absolute inset-0 w-full h-full border-0"
                />
              )
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center space-y-3">
                <p className="font-heading text-xl font-bold">Broadcast Standby</p>
                <p className="text-xs sm:text-sm text-white/70 max-w-md">
                  Join us live every Sunday or explore recent messages in our Sermon Library.
                </p>
                <Link href="/sermons" className="church-btn-accent px-5 py-2 text-xs font-semibold">
                  Browse Sermons
                </Link>
              </div>
            )}
          </div>

          {/* Interactive Live Companion Panel */}
          <aside className="lg:col-span-4 min-w-0 w-full rounded-[var(--church-radius)] bg-white/6 border border-white/12 p-4 flex flex-col justify-between gap-3">
            <div className="space-y-3">
              <div
                role="tablist"
                aria-label="Live service companion"
                className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-black/35 border border-white/10"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === "prayer"}
                  onClick={() => setTab("prayer")}
                  className={`py-1.5 rounded-md text-xs font-semibold inline-flex items-center justify-center gap-1 transition-colors ${
                    tab === "prayer" ? "bg-[var(--church-accent)] text-white" : "text-white/70 hover:text-white"
                  }`}
                >
                  <HeartHandshake className="w-3.5 h-3.5" aria-hidden="true" />
                  Prayer
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === "notes"}
                  onClick={() => setTab("notes")}
                  className={`py-1.5 rounded-md text-xs font-semibold inline-flex items-center justify-center gap-1 transition-colors ${
                    tab === "notes" ? "bg-[var(--church-accent)] text-white" : "text-white/70 hover:text-white"
                  }`}
                >
                  <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                  Notes
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === "give"}
                  onClick={() => setTab("give")}
                  className={`py-1.5 rounded-md text-xs font-semibold inline-flex items-center justify-center gap-1 transition-colors ${
                    tab === "give" ? "bg-[var(--church-accent)] text-white" : "text-white/70 hover:text-white"
                  }`}
                >
                  <Heart className="w-3.5 h-3.5" aria-hidden="true" />
                  Give
                </button>
              </div>

              {tab === "prayer" && (
                <form onSubmit={handlePrayerSubmit} className="space-y-2.5">
                  <p className="text-xs text-white/75">
                    Our online pastors are praying live during this service.
                  </p>
                  <input
                    required
                    placeholder="Your Name *"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3 py-2 rounded-md bg-white/10 border border-white/15 text-xs sm:text-sm text-white placeholder:text-white/50"
                  />
                  <input
                    required
                    type="email"
                    placeholder="Email Address *"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3 py-2 rounded-md bg-white/10 border border-white/15 text-xs sm:text-sm text-white placeholder:text-white/50"
                  />
                  <textarea
                    required
                    rows={3}
                    placeholder="Share your prayer request..."
                    value={prayerText}
                    onChange={(e) => setPrayerText(e.target.value)}
                    className="w-full px-3 py-2 rounded-md bg-white/10 border border-white/15 text-xs sm:text-sm text-white placeholder:text-white/50 max-h-32 resize-y"
                  />
                  {status === "sent" && (
                    <p role="status" className="text-xs text-emerald-400 font-medium">
                      Received! Our pastors are praying with you.
                    </p>
                  )}
                  {status === "error" && (
                    <p role="alert" className="text-xs text-red-400 font-medium">
                      Could not send. Please try again.
                    </p>
                  )}
                  <button
                    type="submit"
                    disabled={status === "sending"}
                    className="church-btn-accent w-full py-2.5 text-xs font-semibold inline-flex items-center justify-center gap-1.5"
                  >
                    <Send className="w-3.5 h-3.5" aria-hidden="true" />
                    {status === "sending" ? "Sending..." : "Send Live Prayer"}
                  </button>
                </form>
              )}

              {tab === "notes" && (
                <div className="space-y-2">
                  <p className="text-xs text-white/75">
                    Jot down sermon takeaways while you watch:
                  </p>
                  <textarea
                    rows={8}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Type your sermon notes here..."
                    className="w-full px-3 py-2 rounded-md bg-white/10 border border-white/15 text-xs sm:text-sm text-white placeholder:text-white/50 max-h-56 resize-y"
                  />
                </div>
              )}

              {tab === "give" && (
                <div className="space-y-3 py-2">
                  <p className="text-xs sm:text-sm text-white/80 leading-relaxed">
                    Partner with {identity.shortName} through tithes, offerings, and missions—processed securely online.
                  </p>
                  <Link
                    href="/give"
                    className="church-btn-accent w-full py-2.5 text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2"
                  >
                    <Heart className="w-4 h-4" aria-hidden="true" />
                    Give Online
                  </Link>
                </div>
              )}
            </div>
          </aside>
        </div>

        {/* RCCG Flagship Programmes Hub */}
        <div className="pt-3 border-t border-white/10 space-y-2.5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-amber-400">
            RCCG Flagship Programmes
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
            {RCCG_PROGRAMMES.map((prog) => (
              <div
                key={prog.id}
                className="rounded-lg bg-white/5 border border-white/10 p-3 space-y-1"
              >
                <p className="text-xs font-bold text-white">{prog.name}</p>
                <p className="text-[11px] font-semibold text-amber-300">
                  {prog.schedule}
                </p>
                <p className="text-[11px] text-slate-300 leading-snug">
                  {prog.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
