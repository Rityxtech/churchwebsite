"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Mail, MapPin, Phone, Send, ArrowRight } from "lucide-react";
import { churchConfig, type SectionConfig } from "@/config/church.config";

type ContactConfig = Extract<SectionConfig, { type: "contact" }>;

const TOPICS = [
  "Prayer Request",
  "Plan a Visit",
  "Counseling",
  "General Question",
] as const;

export function ContactSection({ config }: { config: ContactConfig }) {
  const { identity } = churchConfig;
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [subject, setSubject] = useState<string>(TOPICS[0]);
  const [message, setMessage] = useState("");
  const [isPrayerRequest, setIsPrayerRequest] = useState(true);
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setStatus("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          phone,
          subject,
          message,
          isPrayerRequest,
        }),
      });
      if (!res.ok) throw new Error();
      setStatus("sent");
      setName("");
      setEmail("");
      setPhone("");
      setMessage("");
    } catch {
      setStatus("error");
    }
  };

  return (
    <section id="contact" className="church-section">
      <div className="max-w-7xl mx-auto">
        <div className="church-card overflow-hidden grid grid-cols-1 lg:grid-cols-12 shadow-lg">
          {/* Left Panel: Compact Header + Quick Tap Actions on Mobile, Full Info on Desktop */}
          <div className="lg:col-span-5 bg-[var(--church-secondary)]/65 p-4 sm:p-6 flex flex-col justify-between gap-4 lg:gap-5 border-b lg:border-b-0 lg:border-r border-[var(--church-border)]">
            <div className="space-y-1.5 sm:space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--church-accent)]">
                We’re Here For You
              </p>
              <h2 className="font-heading text-2xl sm:text-3xl font-bold leading-tight">
                {config.title}
              </h2>
              {config.subtitle && (
                <p className="text-xs sm:text-sm text-[var(--church-muted)]">
                  {config.subtitle}
                </p>
              )}
            </div>

            {/* Mobile 1-Row Quick Actions (Call / Email / Map) */}
            <div className="grid grid-cols-3 gap-2 lg:hidden">
              <a
                href={`tel:${identity.phone.replace(/\s+/g, "")}`}
                className="px-2.5 py-2 rounded-[var(--church-radius)] bg-[var(--church-surface)] border border-[var(--church-border)] text-xs font-semibold inline-flex items-center justify-center gap-1.5 text-[var(--church-primary)] hover:border-[var(--church-accent)] transition-colors"
              >
                <Phone className="w-3.5 h-3.5 text-[var(--church-accent)] shrink-0" aria-hidden="true" />
                <span>Call</span>
              </a>
              <a
                href={`mailto:${identity.email}`}
                className="px-2.5 py-2 rounded-[var(--church-radius)] bg-[var(--church-surface)] border border-[var(--church-border)] text-xs font-semibold inline-flex items-center justify-center gap-1.5 text-[var(--church-primary)] hover:border-[var(--church-accent)] transition-colors"
              >
                <Mail className="w-3.5 h-3.5 text-[var(--church-accent)] shrink-0" aria-hidden="true" />
                <span>Email</span>
              </a>
              <a
                href="#live-map"
                className="px-2.5 py-2 rounded-[var(--church-radius)] bg-[var(--church-surface)] border border-[var(--church-border)] text-xs font-semibold inline-flex items-center justify-center gap-1.5 text-[var(--church-primary)] hover:border-[var(--church-accent)] transition-colors"
              >
                <MapPin className="w-3.5 h-3.5 text-[var(--church-accent)] shrink-0" aria-hidden="true" />
                <span>Map</span>
              </a>
            </div>

            <div className="hidden lg:block space-y-3 text-xs sm:text-sm">
              <div className="flex items-center gap-3">
                <span className="w-8 h-8 rounded-lg bg-[var(--church-surface)] border border-[var(--church-border)] flex items-center justify-center shrink-0">
                  <MapPin className="w-4 h-4 text-[var(--church-accent)]" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="font-semibold text-xs">Location</p>
                  <p className="text-[var(--church-muted)] truncate">
                    {identity.address}, {identity.cityCountry}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className="w-8 h-8 rounded-lg bg-[var(--church-surface)] border border-[var(--church-border)] flex items-center justify-center shrink-0">
                  <Phone className="w-4 h-4 text-[var(--church-accent)]" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-semibold text-xs">Phone & Prayer Line</p>
                  <p className="text-[var(--church-muted)]">{identity.phone}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className="w-8 h-8 rounded-lg bg-[var(--church-surface)] border border-[var(--church-border)] flex items-center justify-center shrink-0">
                  <Mail className="w-4 h-4 text-[var(--church-accent)]" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-semibold text-xs">Email</p>
                  <p className="text-[var(--church-muted)]">{identity.email}</p>
                </div>
              </div>
            </div>

            <div className="hidden lg:flex pt-3 border-t border-[var(--church-border)] flex-wrap gap-3 text-xs font-semibold">
              <Link
                href="/visit"
                className="text-[var(--church-primary)] hover:underline inline-flex items-center gap-1"
              >
                Plan a Visit <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
              <Link
                href="/prayer"
                className="text-[var(--church-accent)] hover:underline inline-flex items-center gap-1"
              >
                Prayer & Testimonies <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Right Panel: Compact, Sleek Form */}
          <form
            onSubmit={handleSubmit}
            aria-labelledby="contact-form-heading"
            className="lg:col-span-7 p-4 sm:p-6 space-y-3.5 flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 id="contact-form-heading" className="font-heading text-lg sm:text-xl font-bold">
                  Send a Message
                </h3>
              </div>

              {/* Topic Selector Pills */}
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar sm:flex-wrap pb-0.5">
                {TOPICS.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => {
                      setSubject(t);
                      setIsPrayerRequest(t === "Prayer Request");
                    }}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold border text-center whitespace-nowrap shrink-0 transition-colors ${
                      subject === t
                        ? "bg-[var(--church-primary)] text-[var(--church-primary-fg)] border-[var(--church-primary)]"
                        : "border-[var(--church-border)] text-[var(--church-muted)] hover:bg-[var(--church-secondary)]"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div>
                  <label htmlFor="contact-name" className="block text-xs font-semibold mb-1">
                    Your Name <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="church-input !min-h-[40px] !py-1.5 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="contact-email" className="block text-xs font-semibold mb-1">
                    Email <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="church-input !min-h-[40px] !py-1.5 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="contact-phone" className="block text-xs font-semibold mb-1">
                    Phone (Optional)
                  </label>
                  <input
                    id="contact-phone"
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="church-input !min-h-[40px] !py-1.5 text-sm"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="contact-message" className="block text-xs font-semibold mb-1">
                  Message <span aria-hidden="true">*</span>
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={3}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="church-input !min-h-[84px] !py-2 text-sm"
                />
              </div>
            </div>

            {status === "sent" && (
              <p role="status" className="text-xs sm:text-sm font-medium text-emerald-700">
                Thank you! Our pastoral team has received your message.
              </p>
            )}
            {status === "error" && (
              <p role="alert" className="text-xs sm:text-sm font-medium text-red-600">
                Could not send message. Please check your details and try again.
              </p>
            )}

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
              <div className="flex items-center gap-2">
                <input
                  id="is-prayer"
                  type="checkbox"
                  checked={isPrayerRequest}
                  onChange={(e) => setIsPrayerRequest(e.target.checked)}
                  className="w-4 h-4 accent-[var(--church-primary)]"
                />
                <label htmlFor="is-prayer" className="text-xs text-[var(--church-muted)]">
                  Confidential prayer request for pastors
                </label>
              </div>

              <button
                type="submit"
                disabled={status === "sending"}
                className="church-btn-primary px-5 py-2.5 text-sm font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-60 shrink-0"
              >
                <Send className="w-4 h-4" aria-hidden="true" />
                {status === "sending" ? "Sending..." : "Send Message"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
