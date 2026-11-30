"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  MapPin,
  CalendarCheck,
  Coffee,
  Baby,
  BookOpen,
  Sparkles,
  ChevronDown,
  Car,
  Clock,
  ExternalLink,
  Phone,
} from "lucide-react";
import { SiteShell } from "@/components/layout/SiteShell";
import { CustomSelect } from "@/components/ui/CustomSelect";
import { LocationMapSection } from "@/components/sections/LocationMapSection";
import { churchConfig } from "@/config/church.config";
import {
  DEMO_PARISHES,
  HOME_PARISH_STORAGE_KEY,
  type StoredHomeParish,
} from "@/lib/parishes-data";

const EXPECTATION_ICONS = [Coffee, Baby, BookOpen, Sparkles];

export default function VisitPage() {
  const { identity } = churchConfig;
  const { visit } = churchConfig.pages;

  const serviceOptions = visit.serviceOptions || [
    "Sunday First Service (8:00 AM)",
    "Sunday Family Worship (10:30 AM)",
  ];

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [parishSlug, setParishSlug] = useState("general");
  const [serviceChoice, setServiceChoice] = useState(serviceOptions[0]);
  const [guests, setGuests] = useState("1 Adult");
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const fromUrl = params.get("parish");
      if (fromUrl && DEMO_PARISHES.some((p) => p.slug === fromUrl)) {
        setParishSlug(fromUrl);
        return;
      }
      const raw = window.localStorage.getItem(HOME_PARISH_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as StoredHomeParish;
        if (parsed?.slug && DEMO_PARISHES.some((p) => p.slug === parsed.slug)) {
          setParishSlug(parsed.slug);
        }
      }
    } catch {
      // ignore storage/url errors
    }
  }, []);

  const selectedParish =
    parishSlug === "general"
      ? null
      : DEMO_PARISHES.find((p) => p.slug === parishSlug) ?? null;

  const parishOptions = [
    { value: "general", label: "Provincial HQ / Main Sanctuary" },
    ...DEMO_PARISHES.map((p) => ({
      value: p.slug,
      label: `${p.name} (${p.city})`,
    })),
  ];

  const fullAddress = `${identity.address}, ${identity.cityCountry}`;
  const mapSrc =
    visit.mapEmbedUrl ||
    `https://maps.google.com/maps?q=${encodeURIComponent(fullAddress)}&t=&z=14&ie=UTF8&iwloc=&output=embed`;
  const googleMapsLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(fullAddress)}`;

  const handleRsvp = async (e: FormEvent) => {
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
          parishSlug: selectedParish?.slug ?? null,
          parishName: selectedParish?.name ?? null,
          subject: `Plan a Visit RSVP (${serviceChoice} • ${guests})`,
          message: `${name} plans to attend ${serviceChoice} (${guests})${selectedParish ? ` at ${selectedParish.name}` : ""}. Phone: ${phone || "N/A"}`,
          isPrayerRequest: false,
        }),
      });
      if (!res.ok) throw new Error();
      setStatus("sent");
      setName("");
      setEmail("");
      setPhone("");
    } catch {
      setStatus("error");
    }
  };

  return (
    <SiteShell>
      {/* Compact Consistent Page Header */}
      <section className="py-5 md:py-6 px-4 md:px-6 lg:px-8 bg-[var(--church-secondary)]/45 border-b border-[var(--church-border)]">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1 max-w-2xl">
            <p className="text-[11px] uppercase tracking-widest font-bold text-[var(--church-accent)]">
              {visit.eyebrow}
            </p>
            <h1 className="font-heading text-2xl sm:text-3xl font-bold leading-tight">
              {visit.title}
            </h1>
            <p className="text-xs sm:text-sm text-[var(--church-muted)]">
              {visit.subtitle}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center sm:gap-2.5 shrink-0">
            <a href="#live-map" className="church-btn-outline church-btn-sm justify-center">
              <MapPin className="w-3.5 h-3.5 text-[var(--church-accent)] shrink-0" aria-hidden="true" />
              View Live Map
            </a>
            <a href="#visit-rsvp-form" className="church-btn-primary church-btn-sm justify-center">
              <CalendarCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              RSVP Now
            </a>
          </div>
        </div>
      </section>

      {/* Main Content: What to Expect + FAQs (Left) & RSVP Form (Right) */}
      <section className="py-4 md:py-10 px-4 md:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-start">
          {/* Left 7 Cols */}
          <div className="lg:col-span-7 space-y-5 sm:space-y-6">
            <div className="space-y-2.5 sm:space-y-3">
              <h2 className="font-heading text-xl sm:text-2xl font-bold">What to Expect</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3.5">
                {visit.expectations.map((item, idx) => {
                  const Icon = EXPECTATION_ICONS[idx % EXPECTATION_ICONS.length];
                  return (
                    <article
                      key={item.title}
                      className="church-card p-3 sm:p-5 flex items-start gap-3 sm:block sm:space-y-2 hover:-translate-y-0.5 transition-all"
                    >
                      <span className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-[var(--church-secondary)] text-[var(--church-accent)] inline-flex items-center justify-center shrink-0 mt-0.5 sm:mt-0">
                        <Icon className="w-4 h-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0 space-y-0.5 sm:space-y-1">
                        <h3 className="font-heading text-sm sm:text-lg font-bold leading-snug">
                          {item.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-[var(--church-muted)] leading-snug sm:leading-relaxed">
                          {item.description}
                        </p>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>

            {/* Interactive First-Time Guest FAQ Accordion */}
            {visit.faqs && visit.faqs.length > 0 && (
              <div className="space-y-2.5 sm:space-y-3">
                <h2 className="font-heading text-xl sm:text-2xl font-bold">Common Questions</h2>
                <div className="space-y-1.5 sm:space-y-2">
                  {visit.faqs.map((faq, idx) => {
                    const isOpen = openFaq === idx;
                    return (
                      <div key={faq.question} className="church-card overflow-hidden">
                        <button
                          type="button"
                          aria-expanded={isOpen}
                          onClick={() => setOpenFaq(isOpen ? null : idx)}
                          className="w-full px-3.5 sm:px-4 py-2.5 sm:py-3 text-left flex items-center justify-between gap-3 font-semibold text-xs sm:text-sm hover:bg-[var(--church-secondary)]/40 transition-colors"
                        >
                          <span>{faq.question}</span>
                          <ChevronDown
                            className={`w-4 h-4 shrink-0 text-[var(--church-muted)] transition-transform ${
                              isOpen ? "rotate-180" : ""
                            }`}
                            aria-hidden="true"
                          />
                        </button>
                        {isOpen && (
                          <div className="px-3.5 sm:px-4 pb-3 text-xs sm:text-sm text-[var(--church-muted)] leading-relaxed border-t border-[var(--church-border)] pt-2">
                            {faq.answer}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Right 5 Cols: RSVP Form */}
          <form
            id="visit-rsvp-form"
            onSubmit={handleRsvp}
            aria-labelledby="visit-rsvp-heading"
            className="lg:col-span-5 church-card p-5 sm:p-6 space-y-3.5 lg:sticky lg:top-20 shadow-lg border-t-4 border-t-[var(--church-accent)]"
          >
            <div className="flex items-center gap-2 text-[var(--church-accent)] text-xs font-semibold uppercase tracking-wider">
              <CalendarCheck className="w-4 h-4" aria-hidden="true" />
              VIP Guest Welcome
            </div>
            <div>
              <h2 id="visit-rsvp-heading" className="font-heading text-xl font-bold">
                I’m Coming This Sunday
              </h2>
              <p className="text-xs text-[var(--church-muted)] mt-0.5 truncate">
                Let us know you’re coming so our team can welcome you.
              </p>
            </div>

            <div>
              <label htmlFor="visit-parish" className="block text-xs font-semibold mb-1">
                Which Parish?
              </label>
              <CustomSelect
                id="visit-parish"
                value={parishSlug}
                onChange={setParishSlug}
                options={parishOptions}
                className="!min-h-[42px] !py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="visit-service" className="block text-xs font-semibold mb-1">
                Which Service?
              </label>
              <CustomSelect
                id="visit-service"
                value={serviceChoice}
                onChange={setServiceChoice}
                options={serviceOptions}
                className="!min-h-[42px] !py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="visit-name" className="block text-xs font-semibold mb-1">
                Full Name <span aria-hidden="true">*</span>
              </label>
              <input
                id="visit-name"
                required
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="church-input !min-h-[42px] !py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="visit-email" className="block text-xs font-semibold mb-1">
                Email Address <span aria-hidden="true">*</span>
              </label>
              <input
                id="visit-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="church-input !min-h-[42px] !py-2 text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="visit-phone" className="block text-xs font-semibold mb-1">
                  Phone
                </label>
                <input
                  id="visit-phone"
                  type="tel"
                  autoComplete="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="church-input !min-h-[42px] !py-2 text-sm"
                />
              </div>
              <div>
                <label htmlFor="visit-guests" className="block text-xs font-semibold mb-1">
                  Who’s Coming?
                </label>
                <CustomSelect
                  id="visit-guests"
                  value={guests}
                  onChange={setGuests}
                  options={["1 Adult", "Couple / 2 Adults", "Family with Kids", "Group"]}
                  className="!min-h-[42px] !py-2 text-sm"
                />
              </div>
            </div>

            {status === "sent" && (
              <p role="status" className="text-xs sm:text-sm font-medium text-emerald-700">
                We can’t wait to welcome you! Our hospitality team will be ready for you.
              </p>
            )}
            {status === "error" && (
              <p role="alert" className="text-xs sm:text-sm font-medium text-red-600">
                Could not submit RSVP. Please try again.
              </p>
            )}

            <button
              type="submit"
              disabled={status === "sending"}
              className="church-btn-primary w-full py-3 font-semibold text-sm disabled:opacity-60"
            >
              {status === "sending" ? "Confirming..." : "Reserve My Welcome"}
            </button>
          </form>
        </div>
      </section>

      {/* Live Map Location & Parking Info */}
      <LocationMapSection />
    </SiteShell>
  );
}
