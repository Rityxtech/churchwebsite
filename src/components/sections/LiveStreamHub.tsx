"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Radio, Heart, HeartHandshake, FileText, Send, Play } from "lucide-react";
import { churchConfig } from "@/config/church.config";

type CompanionTab = "prayer" | "notes" | "give";

export function LiveStreamHub() {
  const { live } = churchConfig.pages;
  const { identity } = churchConfig;
  const [tab, setTab] = useState<CompanionTab>("prayer");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [prayerText, setPrayerText] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [notes, setNotes] = useState("");

  const isMp4 = Boolean(live.embedUrl && live.embedUrl.endsWith(".mp4"));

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
            {live.embedUrl ? (
              isMp4 ? (
                <video
                  src={live.embedUrl}
                  controls
                  autoPlay
                  muted
                  loop
                  playsInline
                  className="absolute inset-0 w-full h-full object-cover"
                />
              ) : (
                <iframe
                  src={live.embedUrl}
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
      </div>
    </section>
  );
}
