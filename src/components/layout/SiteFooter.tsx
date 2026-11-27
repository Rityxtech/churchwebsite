import Link from "next/link";
import { churchConfig } from "@/config/church.config";
import { Mail, MapPin, Phone, Lock, Heart } from "lucide-react";

export function SiteFooter() {
  const { identity, layout, navigation } = churchConfig;
  const variant = layout.footerVariant;
  const year = 2026;

  if (variant === "minimal-centered") {
    return (
      <footer className="border-t border-[var(--church-border)] bg-[var(--church-surface)] py-10 px-4">
        <div className="max-w-4xl mx-auto text-center space-y-4">
          <p className="font-heading text-2xl font-bold">{identity.name}</p>
          <p className="text-sm text-[var(--church-muted)] max-w-md mx-auto">
            {identity.tagline}
          </p>
          <nav aria-label="Footer" className="flex flex-wrap justify-center gap-5 text-sm">
            {navigation.items.map((item) => (
              <Link key={item.href} href={item.href} className="hover:text-[var(--church-accent)]">
                {item.label}
              </Link>
            ))}
            <Link href="/give" className="hover:text-[var(--church-accent)] font-semibold">
              Give
            </Link>
          </nav>
          <div className="pt-4 border-t border-[var(--church-border)] flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[var(--church-muted)]">
            <span>© {year} {identity.copyrightName}. All rights reserved.</span>
            <Link href="/admin" className="inline-flex items-center gap-1 hover:underline">
              <Lock className="w-3 h-3" aria-hidden="true" /> Staff Portal
            </Link>
          </div>
        </div>
      </footer>
    );
  }

  const isDark = variant === "dark-editorial";

  return (
    <footer
      className={
        isDark
          ? "bg-[#0f1f36] text-white py-10 lg:py-12 px-4 md:px-6 lg:px-8 border-t border-white/10"
          : "bg-[var(--church-secondary)]/70 border-t border-[var(--church-border)] py-10 lg:py-12 px-4 md:px-6 lg:px-8"
      }
    >
      <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8">
        {/* Brand + Socials (4 cols) */}
        <div className="lg:col-span-4 space-y-3.5">
          <Link href="/" className="inline-flex items-center gap-2.5">
            {identity.logoUrl ? (
              <img
                src={identity.logoUrl}
                alt={identity.name}
                className="w-8 h-8 object-contain rounded-[var(--church-radius)]"
              />
            ) : (
              <span className="w-8 h-8 rounded-[var(--church-radius)] bg-[var(--church-accent)] text-white font-heading font-bold flex items-center justify-center text-base">
                {identity.shortName.charAt(0)}
              </span>
            )}
            <span className="font-heading text-lg font-bold tracking-tight">
              {identity.name}
            </span>
          </Link>

          <p className="text-xs sm:text-sm opacity-75 leading-relaxed max-w-sm">
            {identity.description}
          </p>

          <div className="flex items-center gap-2 pt-1">
            {identity.socials.youtube && (
              <a
                href={identity.socials.youtube}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="YouTube"
                className="w-8 h-8 rounded-full border border-current/20 hover:border-[var(--church-accent)] hover:text-[var(--church-accent)] flex items-center justify-center transition-colors"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31.3 31.3 0 0 0 0 12a31.3 31.3 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31.3 31.3 0 0 0 24 12a31.3 31.3 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.3 3.6-6.3 3.6Z" />
                </svg>
              </a>
            )}
            {identity.socials.instagram && (
              <a
                href={identity.socials.instagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="w-8 h-8 rounded-full border border-current/20 hover:border-[var(--church-accent)] hover:text-[var(--church-accent)] flex items-center justify-center transition-colors"
              >
                <svg className="w-4 h-4 fill-none stroke-current" strokeWidth="2" viewBox="0 0 24 24" aria-hidden="true">
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
                </svg>
              </a>
            )}
            {identity.socials.facebook && (
              <a
                href={identity.socials.facebook}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="w-8 h-8 rounded-full border border-current/20 hover:border-[var(--church-accent)] hover:text-[var(--church-accent)] flex items-center justify-center transition-colors"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.6-1.5h1.6V4.9c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.5-4 4.2V11H7.5v3h2.8v8h3.2Z" />
                </svg>
              </a>
            )}
          </div>
        </div>

        {/* Balanced 2-col Link Directory (2 + 2 cols) */}
        <div className="lg:col-span-2 space-y-2.5">
          <h4 className="font-semibold text-xs uppercase tracking-[0.15em] text-[var(--church-accent)]">
            Church
          </h4>
          <ul className="space-y-2 text-xs sm:text-sm opacity-85">
            <li><Link href="/about" className="hover:underline">Our Story</Link></li>
            <li><Link href="/visit" className="hover:underline">Plan a Visit</Link></li>
            <li><Link href="/ministries" className="hover:underline">Ministries</Link></li>
            <li><Link href="/events" className="hover:underline">Services & Events</Link></li>
          </ul>
        </div>

        <div className="lg:col-span-2 space-y-2.5">
          <h4 className="font-semibold text-xs uppercase tracking-[0.15em] text-[var(--church-accent)]">
            Resources
          </h4>
          <ul className="space-y-2 text-xs sm:text-sm opacity-85">
            <li><Link href="/sermons" className="hover:underline">Sermons & Media</Link></li>
            <li><Link href="/live" className="hover:underline">Watch Live</Link></li>
            <li><Link href="/messages" className="hover:underline">Devotionals</Link></li>
            <li><Link href="/prayer" className="hover:underline">Prayer & Care</Link></li>
          </ul>
        </div>

        {/* Visit & Give Column (4 cols) */}
        <div className="lg:col-span-4 space-y-3">
          <h4 className="font-semibold text-xs uppercase tracking-[0.15em] text-[var(--church-accent)]">
            Visit & Connect
          </h4>
          <ul className="space-y-2 text-xs sm:text-sm opacity-85">
            <li className="flex items-start gap-2">
              <MapPin className="w-4 h-4 mt-0.5 shrink-0 text-[var(--church-accent)]" aria-hidden="true" />
              <span>{identity.address}, {identity.cityCountry}</span>
            </li>
            <li className="flex items-center gap-2">
              <Phone className="w-4 h-4 shrink-0 text-[var(--church-accent)]" aria-hidden="true" />
              <span>{identity.phone}</span>
            </li>
            <li className="flex items-center gap-2">
              <Mail className="w-4 h-4 shrink-0 text-[var(--church-accent)]" aria-hidden="true" />
              <span>{identity.email}</span>
            </li>
          </ul>
          <div className="flex flex-wrap gap-2 pt-1">
            <Link
              href="/give"
              className="church-btn-accent px-4 py-2 text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Heart className="w-3.5 h-3.5" aria-hidden="true" />
              Give Online
            </Link>
            <Link
              href="/contact"
              className="px-4 py-2 text-xs font-semibold rounded-[var(--church-radius)] border border-current/25 hover:bg-white/10 transition-colors"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto mt-8 pt-5 border-t border-current/15 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs opacity-70">
        <span>© {year} {identity.copyrightName}. All rights reserved.</span>
        <div className="flex items-center gap-4">
          <span className="hidden md:inline">{identity.tagline}</span>
          <Link href="/admin" className="inline-flex items-center gap-1 hover:underline opacity-90">
            <Lock className="w-3 h-3" aria-hidden="true" /> Staff Portal
          </Link>
        </div>
      </div>
    </footer>
  );
}
