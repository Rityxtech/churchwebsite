"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  ShieldCheck,
  Copy,
  Check,
  Landmark,
  CreditCard,
  ArrowRight,
  Lock,
  Printer,
} from "lucide-react";
import { churchConfig, type SectionConfig } from "@/config/church.config";
import type { BankAccountRecord } from "@/lib/data";
import { CustomSelect } from "@/components/ui/CustomSelect";
import {
  DEMO_PARISHES,
  HOME_PARISH_STORAGE_KEY,
  type StoredHomeParish,
} from "@/lib/parishes-data";

type GivingConfig = Extract<SectionConfig, { type: "giving" }>;

export function GivingSection({
  config,
  bankAccounts,
}: {
  config: GivingConfig;
  bankAccounts: BankAccountRecord[];
}) {
  const { paystack } = churchConfig;
  const [donorName, setDonorName] = useState("");
  const [donorEmail, setDonorEmail] = useState("");
  const [amount, setAmount] = useState<string>(
    String(paystack.suggestedAmounts[1] || 5000)
  );
  const [category, setCategory] = useState(paystack.categories[0] || "Tithe");
  const [parishSlug, setParishSlug] = useState<string>("general");
  const [note, setNote] = useState("");
  const [showNote, setShowNote] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<number | null>(null);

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
    { value: "general", label: "Provincial HQ / General" },
    ...DEMO_PARISHES.map((p) => ({
      value: p.slug,
      label: `${p.name} (${p.province})`,
    })),
  ];

  const handlePaystackSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const numericAmount = Number(amount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setErrorMsg("Please enter a valid donation amount.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/paystack/initialize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          donorName,
          donorEmail,
          amount: numericAmount,
          category,
          parishSlug: selectedParish?.slug ?? null,
          parishName: selectedParish?.name ?? null,
          note: note || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.authorizationUrl) {
        setErrorMsg(data.error || "Unable to start payment right now.");
        setSubmitting(false);
        return;
      }

      window.location.href = data.authorizationUrl;
    } catch {
      setErrorMsg("Network error while starting payment. Please try again.");
      setSubmitting(false);
    }
  };

  const copyAccountNumber = async (id: number, acct: string) => {
    const fallbackCopy = () => {
      const textarea = document.createElement("textarea");
      textarea.value = acct;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      textarea.setSelectionRange(0, acct.length);
      document.execCommand("copy");
      document.body.removeChild(textarea);
    };

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(acct);
      } else {
        fallbackCopy();
      }
    } catch {
      fallbackCopy();
    }

    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <section
      id="give"
      className="church-section bg-[var(--church-secondary)]/40 border-y border-[var(--church-border)]"
    >
      <div className="max-w-7xl mx-auto">
        <div className="rounded-[var(--church-radius)] overflow-hidden border border-[var(--church-border)] shadow-xl grid grid-cols-1 lg:grid-cols-12 bg-[var(--church-surface)]">
          {/* Left Panel: Compact Dark Editorial Intro + Bank Transfer Cards */}
          <div className="lg:col-span-5 relative overflow-hidden bg-[var(--church-primary)] text-[var(--church-primary-fg)] p-5 sm:p-7 flex flex-col justify-between gap-5">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-16 -left-16 w-56 h-56 rounded-full bg-[var(--church-accent)]/20 blur-3xl"
            />

            <div className="relative z-10 space-y-2.5">
              <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.18em] font-bold text-[var(--church-accent)]">
                <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                Secure Online Giving
              </span>
              <h2 className="font-heading text-2xl sm:text-3xl font-bold leading-tight">
                {config.title}
              </h2>
              {config.subtitle && (
                <p className="text-xs sm:text-sm text-white/80 leading-relaxed">
                  {config.subtitle}
                </p>
              )}
              {config.scriptureQuote && (
                <blockquote className="text-[11px] sm:text-xs italic text-white/70 border-l-2 border-[var(--church-accent)] pl-2.5">
                  {config.scriptureQuote}
                </blockquote>
              )}
            </div>

            {/* Compact Bank Transfer List */}
            <div className="relative z-10 space-y-2.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-white/75 flex items-center gap-1.5">
                <Landmark className="w-3.5 h-3.5 text-[var(--church-accent)]" aria-hidden="true" />
                Direct Bank Transfer
              </p>

              <div className="space-y-2">
                {bankAccounts.map((acct) => (
                  <div
                    key={acct.id}
                    className="rounded-lg bg-white/10 border border-white/12 px-3.5 py-2.5 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-[10px] uppercase tracking-wider font-semibold text-[var(--church-accent)] truncate">
                        {acct.purpose}
                      </p>
                      <p className="font-semibold text-xs sm:text-sm truncate">
                        {acct.bankName}
                      </p>
                      <p className="font-mono text-sm font-bold tracking-wider">
                        {acct.accountNumber}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => copyAccountNumber(acct.id, acct.accountNumber)}
                      aria-label={`Copy ${acct.bankName} account number`}
                      className="px-2.5 py-1.5 rounded-md bg-white/15 hover:bg-white/25 text-xs font-semibold inline-flex items-center gap-1 shrink-0 transition-colors"
                    >
                      {copiedId === acct.id ? (
                        <>
                          <Check className="w-3.5 h-3.5" aria-hidden="true" /> Copied
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" aria-hidden="true" /> Copy
                        </>
                      )}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Panel: Compact, Sleek Checkout Form */}
          <form
            onSubmit={handlePaystackSubmit}
            aria-labelledby="paystack-giving-heading"
            className="lg:col-span-7 p-4 sm:p-7 space-y-3.5 flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between border-b border-[var(--church-border)] pb-2.5">
                <h3
                  id="paystack-giving-heading"
                  className="font-heading text-lg sm:text-xl font-bold flex items-center gap-2"
                >
                  <CreditCard className="w-5 h-5 text-[var(--church-accent)]" aria-hidden="true" />
                  Give Online Instantly
                </h3>
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[var(--church-secondary)] text-[var(--church-primary)]">
                  <Lock className="w-3 h-3" aria-hidden="true" /> {paystack.currency}
                </span>
              </div>

              {/* Quick Amount Pills */}
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                {paystack.suggestedAmounts.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setAmount(String(preset))}
                    className={`px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-full border whitespace-nowrap shrink-0 transition-colors ${
                      amount === String(preset)
                        ? "bg-[var(--church-primary)] text-[var(--church-primary-fg)] border-[var(--church-primary)]"
                        : "border-[var(--church-border)] hover:bg-[var(--church-secondary)]"
                    }`}
                  >
                    {paystack.currencySymbol}
                    {preset.toLocaleString()}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                <div>
                  <label htmlFor="give-amount" className="block text-xs font-semibold mb-1">
                    Amount ({paystack.currency}) <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id="give-amount"
                    name="amount"
                    type="text"
                    inputMode="decimal"
                    required
                    value={(() => {
                      if (!amount) return "";
                      const [intPart, decPart] = amount.split(".");
                      const formattedInt = intPart ? Number(intPart).toLocaleString("en-US") : "";
                      return decPart !== undefined ? `${formattedInt}.${decPart}` : formattedInt;
                    })()}
                    onChange={(e) => {
                      const raw = e.target.value.replace(/,/g, "").replace(/[^0-9.]/g, "");
                      const parts = raw.split(".");
                      const sanitized =
                        parts.length > 2 ? `${parts[0]}.${parts.slice(1).join("")}` : raw;
                      setAmount(sanitized);
                    }}
                    className="church-input !min-h-[42px] !py-2 text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="give-category" className="block text-xs font-semibold mb-1">
                    Category <span aria-hidden="true">*</span>
                  </label>
                  <CustomSelect
                    id="give-category"
                    value={category}
                    onChange={setCategory}
                    options={paystack.categories}
                    className="!min-h-[42px] !py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="give-parish" className="block text-xs font-semibold mb-1">
                  Designate Parish (optional)
                </label>
                <CustomSelect
                  id="give-parish"
                  value={parishSlug}
                  onChange={setParishSlug}
                  options={parishOptions}
                  className="!min-h-[42px] !py-2 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">

                <div>
                  <label htmlFor="donor-name" className="block text-xs font-semibold mb-1">
                    Full Name <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id="donor-name"
                    name="donorName"
                    type="text"
                    autoComplete="name"
                    required
                    value={donorName}
                    onChange={(e) => setDonorName(e.target.value)}
                    className="church-input !min-h-[42px] !py-2 text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="donor-email" className="block text-xs font-semibold mb-1">
                    Email Address <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id="donor-email"
                    name="donorEmail"
                    type="email"
                    autoComplete="email"
                    required
                    value={donorEmail}
                    onChange={(e) => setDonorEmail(e.target.value)}
                    className="church-input !min-h-[42px] !py-2 text-sm"
                  />
                </div>
              </div>

              {showNote ? (
                <div>
                  <label htmlFor="give-note" className="block text-xs font-semibold mb-1">
                    Prayer / Dedication Note
                  </label>
                  <input
                    id="give-note"
                    name="note"
                    type="text"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    className="church-input !min-h-[40px] !py-1.5 text-sm"
                  />
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowNote(true)}
                  className="text-xs font-medium text-[var(--church-primary)] hover:underline"
                >
                  + Add a prayer or dedication note (optional)
                </button>
              )}

              {errorMsg && (
                <p role="alert" className="text-xs sm:text-sm text-red-600 font-medium">
                  {errorMsg}
                </p>
              )}
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <button
                type="submit"
                disabled={submitting}
                className="church-btn-accent flex-1 py-3 font-semibold text-sm sm:text-base inline-flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {submitting
                  ? "Processing..."
                  : `Give ${paystack.currencySymbol}${Number(amount || 0).toLocaleString()} Securely`}
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="px-4 py-3 rounded-[var(--church-radius)] border border-[var(--church-border)] text-xs sm:text-sm font-semibold text-[var(--church-primary)] hover:bg-gray-50 inline-flex items-center justify-center gap-1.5 print:hidden"
              >
                <Printer className="w-4 h-4" aria-hidden="true" />
                Print Record
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
