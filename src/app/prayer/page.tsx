"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  Quote,
  HeartHandshake,
  Search,
  Heart,
  Clock,
  CheckCircle2,
  Send,
  X,
} from "lucide-react";
import { SiteShell } from "@/components/layout/SiteShell";
import { CustomSelect } from "@/components/ui/CustomSelect";
import { Pagination } from "@/components/ui/Pagination";
import { churchConfig } from "@/config/church.config";
import {
  DEMO_PARISHES,
  HOME_PARISH_STORAGE_KEY,
  type StoredHomeParish,
} from "@/lib/parishes-data";

const PRAYER_CATEGORIES = [
  "General Prayer",
  "Healing & Strength",
  "Family & Marriage",
  "Guidance & Provision",
  "Salvation & Faith",
  "Thanksgiving / Testimony",
] as const;

const FILTER_TABS = ["All", "Family", "Healing", "Community", "Testimony"] as const;
const PAGE_SIZE = 6;

function inferCategory(quote: string, roleOrCity: string): string {
  const hay = `${quote} ${roleOrCity}`.toLowerCase();
  if (hay.includes("heal") || hay.includes("recover") || hay.includes("health")) return "Healing";
  if (hay.includes("family") || hay.includes("home") || hay.includes("children")) return "Family";
  if (hay.includes("group") || hay.includes("accountability") || hay.includes("outreach"))
    return "Community";
  return "Testimony";
}

export default function PrayerPage() {
  const { prayer } = churchConfig.pages;

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [parishSlug, setParishSlug] = useState("general");
  const [category, setCategory] = useState<string>(PRAYER_CATEGORIES[0]);
  const [requestText, setRequestText] = useState("");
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
    { value: "general", label: "Provincial Prayer Desk (General)" },
    ...DEMO_PARISHES.map((p) => ({
      value: p.slug,
      label: `${p.name} (${p.city})`,
    })),
  ];

  const [query, setQuery] = useState("");
  const [activeTab, setActiveTab] = useState<(typeof FILTER_TABS)[number]>("All");
  const [mobileView, setMobileView] = useState<"testimonies" | "submit">("testimonies");
  const [currentPage, setCurrentPage] = useState(1);
  const [amenMap, setAmenMap] = useState<Record<string, boolean>>({});

  const enrichedTestimonies = useMemo(() => {
    return prayer.testimonies.map((t, idx) => ({
      ...t,
      category: inferCategory(t.quote, t.roleOrCity),
      baseAmen: 12 + idx * 7,
    }));
  }, [prayer.testimonies]);

  const filteredTestimonies = useMemo(() => {
    const q = query.trim().toLowerCase();
    return enrichedTestimonies.filter((t) => {
      if (activeTab !== "All" && t.category !== activeTab) return false;
      if (q) {
        const hay = `${t.name} ${t.roleOrCity} ${t.quote} ${t.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [enrichedTestimonies, activeTab, query]);

  const paginatedTestimonies = filteredTestimonies.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const handleFilterChange = (tab: (typeof FILTER_TABS)[number]) => {
    setActiveTab(tab);
    setCurrentPage(1);
  };

  const handleSearchChange = (value: string) => {
    setQuery(value);
    setCurrentPage(1);
  };

  const toggleAmen = (key: string) => {
    setAmenMap((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handlePrayer = async (e: FormEvent) => {
    e.preventDefault();
    setStatus("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          parishSlug: selectedParish?.slug ?? null,
          parishName: selectedParish?.name ?? null,
          subject: `Prayer Request: ${category}`,
          message: requestText,
          isPrayerRequest: true,
        }),
      });
      if (!res.ok) throw new Error();
      setStatus("sent");
      setName("");
      setEmail("");
      setRequestText("");
    } catch {
      setStatus("error");
    }
  };

  const searchFilterBar = (
    <div className="church-input !p-0 !min-h-[38px] sm:!min-h-[42px] flex items-center focus-within:border-[var(--church-primary)] focus-within:ring-2 focus-within:ring-[var(--church-primary)]/15 transition-all">
      <div className="relative flex-1 min-w-0">
        <Search
          className="w-4 h-4 text-[var(--church-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
          aria-hidden="true"
        />
        <input
          type="search"
          value={query}
          onChange={(e) => handleSearchChange(e.target.value)}
          placeholder="Search testimonies..."
          aria-label="Search testimonies"
          className={`w-full min-w-0 bg-transparent py-1.5 sm:py-2 pl-10 text-sm text-[var(--church-fg)] placeholder:text-[var(--church-muted)] focus:outline-none ${
            query ? "pr-8" : "pr-2"
          }`}
        />
        {query && (
          <button
            type="button"
            onClick={() => handleSearchChange("")}
            aria-label="Clear search"
            className="absolute right-1.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full inline-flex items-center justify-center text-[var(--church-muted)] hover:text-[var(--church-fg)]"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        )}
      </div>

      <div className="border-l border-[var(--church-border)] pl-1 pr-1.5 shrink-0">
        <CustomSelect
          id="prayer-filter-category"
          value={activeTab}
          onChange={(v) => handleFilterChange(v as (typeof FILTER_TABS)[number])}
          className="!w-auto !min-h-0 !h-[30px] !border-0 !bg-transparent !shadow-none !rounded-none !py-0 !px-2 !gap-1 text-xs font-semibold text-[var(--church-muted)] hover:text-[var(--church-fg)] focus:!ring-0"
          options={[...FILTER_TABS]}
        />
      </div>
    </div>
  );

  return (
    <SiteShell>
      {/* Compact Consistent Page Header */}
      <section className="py-5 md:py-6 px-4 md:px-6 lg:px-8 bg-[var(--church-secondary)]/45 border-b border-[var(--church-border)]">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="space-y-1 max-w-2xl">
            <p className="text-[11px] uppercase tracking-widest font-bold text-[var(--church-accent)]">
              Faith &amp; Pastoral Care
            </p>
            <h1 className="font-heading text-2xl sm:text-3xl font-bold leading-tight">
              {prayer.title}
            </h1>
            <p className="text-xs sm:text-sm text-[var(--church-muted)]">
              {prayer.subtitle}
            </p>
          </div>
        </div>
      </section>

      {/* Main Scalable 12-Col Layout */}
      <section className="py-2 md:py-6 px-4 md:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-2.5 lg:space-y-0 lg:grid lg:grid-cols-12 lg:gap-6 lg:items-start">
          {/* Mobile Sticky Switcher + Search/Filter Bar */}
          <div className="lg:hidden sticky top-14 z-30 -mx-4 md:-mx-6 px-4 md:px-6 py-1.5 bg-[var(--church-bg)]/95 backdrop-blur-md border-b border-[var(--church-border)] space-y-1.5">
            <div
              role="tablist"
              aria-label="Prayer wall sections"
              className="grid grid-cols-2 gap-1 p-0.5 rounded-[var(--church-radius)] bg-[var(--church-secondary)] border border-[var(--church-border)]"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mobileView === "testimonies"}
                onClick={() => setMobileView("testimonies")}
                className={`py-1.5 px-3 rounded-[calc(var(--church-radius)-2px)] text-xs font-semibold transition-colors ${
                  mobileView === "testimonies"
                    ? "bg-[var(--church-surface)] text-[var(--church-primary)] shadow-xs"
                    : "text-[var(--church-muted)] hover:text-[var(--church-fg)]"
                }`}
              >
                Testimonies ({filteredTestimonies.length})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mobileView === "submit"}
                onClick={() => setMobileView("submit")}
                className={`py-1.5 px-3 rounded-[calc(var(--church-radius)-2px)] text-xs font-semibold transition-colors ${
                  mobileView === "submit"
                    ? "bg-[var(--church-primary)] text-[var(--church-primary-fg)] shadow-xs"
                    : "text-[var(--church-muted)] hover:text-[var(--church-fg)]"
                }`}
              >
                Submit Prayer
              </button>
            </div>

            {mobileView === "testimonies" && searchFilterBar}
          </div>

          {/* Left 7 Cols: Searchable, Filterable & Paginated Testimonies */}
          <div
            className={`lg:col-span-7 space-y-2.5 sm:space-y-4 ${
              mobileView === "testimonies" ? "block" : "hidden lg:block"
            }`}
          >
            <div className="hidden lg:flex items-center justify-between gap-2">
              <h2 className="font-heading text-2xl font-bold">
                Testimonies of God’s Faithfulness
              </h2>
              <span className="text-xs font-semibold text-[var(--church-muted)] whitespace-nowrap shrink-0">
                {filteredTestimonies.length}{" "}
                {filteredTestimonies.length === 1 ? "story" : "stories"}
              </span>
            </div>

            {/* Desktop Search + Embedded Category Filter */}
            <div className="hidden lg:block">{searchFilterBar}</div>

            {/* Testimonies Grid */}
            {paginatedTestimonies.length === 0 ? (
              <div className="church-card p-6 sm:p-8 text-center space-y-2">
                <p className="font-heading text-lg font-bold">No matching testimonies</p>
                <p className="text-sm text-[var(--church-muted)]">
                  Try clearing your search or selecting a different category.
                </p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-4">
                  {paginatedTestimonies.map((t) => {
                    const isAmen = Boolean(amenMap[t.name]);
                    const count = t.baseAmen + (isAmen ? 1 : 0);
                    const searchFilterBar = (
    <div className="church-input !p-0 !min-h-[38px] sm:!min-h-[42px] flex items-center focus-within:border-[var(--church-primary)] focus-within:ring-2 focus-within:ring-[var(--church-primary)]/15 transition-all">
      <div className="relative flex-1 min-w-0">
        <Search
          className="w-4 h-4 text-[var(--church-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
          aria-hidden="true"
        />
        <input
          type="search"
          value={query}
          onChange={(e) => handleSearchChange(e.target.value)}
          placeholder="Search testimonies..."
          aria-label="Search testimonies"
          className={`w-full min-w-0 bg-transparent py-1.5 sm:py-2 pl-10 text-sm text-[var(--church-fg)] placeholder:text-[var(--church-muted)] focus:outline-none ${
            query ? "pr-8" : "pr-2"
          }`}
        />
        {query && (
          <button
            type="button"
            onClick={() => handleSearchChange("")}
            aria-label="Clear search"
            className="absolute right-1.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full inline-flex items-center justify-center text-[var(--church-muted)] hover:text-[var(--church-fg)]"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        )}
      </div>

      <div className="border-l border-[var(--church-border)] pl-1 pr-1.5 shrink-0">
        <CustomSelect
          id="prayer-filter-category"
          value={activeTab}
          onChange={(v) => handleFilterChange(v as (typeof FILTER_TABS)[number])}
          className="!w-auto !min-h-0 !h-[30px] !border-0 !bg-transparent !shadow-none !rounded-none !py-0 !px-2 !gap-1 text-xs font-semibold text-[var(--church-muted)] hover:text-[var(--church-fg)] focus:!ring-0"
          options={[...FILTER_TABS]}
        />
      </div>
    </div>
  );

  return (
                      <article
                        key={t.name}
                        className="church-card p-4 sm:p-5 flex flex-col justify-between gap-3.5 hover:border-[var(--church-accent)] transition-colors"
                      >
                        <div className="space-y-3">
                          <div className="flex items-center justify-between gap-2">
                            <Quote
                              className="w-5 h-5 text-[var(--church-accent)] opacity-85"
                              aria-hidden="true"
                            />
                            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wide bg-[var(--church-secondary)] text-[var(--church-primary)]">
                              {t.category}
                            </span>
                          </div>
                          <blockquote className="text-sm sm:text-[15px] leading-relaxed text-[var(--church-fg)]">
                            “{t.quote}”
                          </blockquote>
                        </div>

                        <div className="pt-3 border-t border-[var(--church-border)] flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-[var(--church-primary)] truncate">
                              {t.name}
                            </p>
                            <p className="text-[11px] text-[var(--church-muted)] truncate">
                              {t.roleOrCity}
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => toggleAmen(t.name)}
                            aria-pressed={isAmen}
                            className={`px-2.5 py-1 rounded-full text-xs font-semibold inline-flex items-center gap-1 border transition-colors shrink-0 ${
                              isAmen
                                ? "bg-[var(--church-accent)]/15 border-[var(--church-accent)] text-[var(--church-accent)]"
                                : "border-[var(--church-border)] text-[var(--church-muted)] hover:text-[var(--church-primary)] hover:bg-[var(--church-secondary)]/50"
                            }`}
                          >
                            <Heart
                              className={`w-3.5 h-3.5 ${isAmen ? "fill-current" : ""}`}
                              aria-hidden="true"
                            />
                            <span>Amen ({count})</span>
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>

                <Pagination
                  currentPage={currentPage}
                  totalItems={filteredTestimonies.length}
                  pageSize={PAGE_SIZE}
                  onPageChange={setCurrentPage}
                />
              </>
            )}
          </div>

          {/* Right 5 Cols: Sticky Confidential Prayer Form + Prayer Hours */}
          <aside
            className={`lg:col-span-5 space-y-4 lg:sticky lg:top-20 ${
              mobileView === "submit" ? "block" : "hidden lg:block"
            }`}
          >
            <form
              onSubmit={handlePrayer}
              aria-labelledby="prayer-form-heading"
              className="church-card overflow-hidden"
            >
              <div className="h-1 bg-gradient-to-r from-[var(--church-primary)] via-[var(--church-accent)] to-[var(--church-primary)]" />

              <div className="p-5 sm:p-6 space-y-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[var(--church-accent)]">
                    <HeartHandshake className="w-4 h-4" aria-hidden="true" />
                    Confidential Pastoral Prayer
                  </div>
                  <h2 id="prayer-form-heading" className="font-heading text-xl font-bold">
                    Submit a Prayer Request
                  </h2>
                  <p className="text-xs text-[var(--church-muted)]">
                    Prayed over privately by our pastoral team.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="prayer-name"
                      className="block text-xs font-semibold mb-1"
                    >
                      Your Name <span aria-hidden="true">*</span>
                    </label>
                    <input
                      id="prayer-name"
                      required
                      autoComplete="name"
                      placeholder="Grace Johnson"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="church-input !min-h-[42px] !py-2 text-sm"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="prayer-email"
                      className="block text-xs font-semibold mb-1"
                    >
                      Email <span aria-hidden="true">*</span>
                    </label>
                    <input
                      id="prayer-email"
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
                  <label
                    htmlFor="prayer-parish"
                    className="block text-xs font-semibold mb-1"
                  >
                    Route to Parish Pastorate (optional)
                  </label>
                  <CustomSelect
                    id="prayer-parish"
                    value={parishSlug}
                    onChange={setParishSlug}
                    options={parishOptions}
                  />
                </div>

                <div>
                  <label
                    htmlFor="prayer-category"
                    className="block text-xs font-semibold mb-1"
                  >
                    Prayer Focus
                  </label>
                  <CustomSelect
                    id="prayer-category"
                    value={category}
                    onChange={setCategory}
                    options={[...PRAYER_CATEGORIES]}
                  />
                </div>

                <div>
                  <label
                    htmlFor="prayer-text"
                    className="block text-xs font-semibold mb-1"
                  >
                    How Can We Pray With You? <span aria-hidden="true">*</span>
                  </label>
                  <textarea
                    id="prayer-text"
                    rows={4}
                    required
                    placeholder="Share your prayer request or praise report..."
                    value={requestText}
                    onChange={(e) => setRequestText(e.target.value)}
                    className="church-input text-sm"
                  />
                </div>

                {status === "sent" && (
                  <div
                    role="status"
                    className="p-3 rounded-[var(--church-radius)] bg-emerald-500/10 border border-emerald-500/30 text-xs sm:text-sm font-medium text-emerald-800 flex items-start gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>
                      Your prayer request has been shared with our pastors. We are standing in faith with you!
                    </span>
                  </div>
                )}

                {status === "error" && (
                  <div
                    role="alert"
                    className="p-3 rounded-[var(--church-radius)] bg-red-500/10 border border-red-500/30 text-xs sm:text-sm font-medium text-red-700"
                  >
                    Could not submit request. Please try again.
                  </div>
                )}

                <button
                  type="submit"
                  disabled={status === "sending"}
                  className="church-btn-primary w-full py-2.5 text-sm font-semibold gap-2 disabled:opacity-60"
                >
                  <Send className="w-4 h-4" aria-hidden="true" />
                  {status === "sending" ? "Sending..." : "Send Prayer Request"}
                </button>
              </div>
            </form>

            {/* Supportive Prayer Gatherings & Scripture Card */}
            <div className="church-card p-5 space-y-2.5 bg-[var(--church-secondary)]/45">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--church-primary)]">
                <Clock className="w-4 h-4 text-[var(--church-accent)]" aria-hidden="true" />
                Midweek Prayer &amp; Care
              </div>
              <p className="text-xs sm:text-sm text-[var(--church-muted)] leading-relaxed">
                “The prayer of a righteous person is powerful and effective.” — James 5:16. Join our Wednesday Word &amp; Prayer gathering at 6:00 PM in person or online.
              </p>
            </div>
          </aside>
        </div>
      </section>
    </SiteShell>
  );
}
