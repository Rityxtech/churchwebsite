"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  Menu,
  X,
  ChevronDown,
  Heart,
  Play,
  Home,
  Users,
  BookOpen,
  Info,
  Mail,
  Phone,
  MapPin,
  Calendar,
  HeartHandshake,
  PlayCircle,
  Compass,
} from "lucide-react";
import { churchConfig } from "@/config/church.config";

function getMobileNavIcon(href: string) {
  if (href === "/") return Home;
  if (href.includes("/visit")) return Compass;
  if (href.includes("/about")) return Info;
  if (href.includes("/sermons")) return PlayCircle;
  if (href.includes("/events")) return Calendar;
  if (href.includes("/ministries")) return Users;
  if (href.includes("/prayer")) return HeartHandshake;
  if (href.includes("/messages")) return BookOpen;
  if (href.includes("/contact")) return Mail;
  return BookOpen;
}

export function SiteHeader({ onOpenSidebar }: { onOpenSidebar?: () => void }) {
  const pathname = usePathname();
  const navRef = useRef<HTMLElement>(null);
  const closeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [expandedMobileGroup, setExpandedMobileGroup] = useState<string | null>(null);

  useEffect(() => {
    setOpenDropdown(null);
  }, [pathname]);

  useEffect(() => {
    if (!openDropdown) return;
    const handlePointerDown = (e: PointerEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenDropdown(null);
      }
    };
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [openDropdown]);

  const handleDropdownEnter = (label: string) => {
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }
    setOpenDropdown(label);
  };

  const handleDropdownLeave = () => {
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current);
    }
    closeTimeoutRef.current = setTimeout(() => {
      setOpenDropdown(null);
    }, 120);
  };

  const { identity, layout, navigation, theme } = churchConfig;
  const variant = layout.headerVariant;
  const menuStyle = layout.menuStyle;

  const openDrawer = () => setDrawerOpen(true);
  const closeDrawer = () => setDrawerOpen(false);

  useEffect(() => {
    if (!drawerOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };
    document.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", handleKey);
    };
  }, [drawerOpen]);

  const isCurrent = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  const linkClass = (href: string) => {
    const active = isCurrent(href);
    const base = "text-sm font-medium transition-colors px-3 py-1.5 inline-flex items-center gap-1";
    if (menuStyle === "inline-pills") {
      return `${base} rounded-full ${
        active
          ? "bg-[var(--church-primary)] text-[var(--church-primary-fg)]"
          : "hover:bg-[var(--church-secondary)]"
      }`;
    }
    if (menuStyle === "underline-minimal") {
      return `${base} border-b-2 ${
        active
          ? "border-[var(--church-accent)] text-[var(--church-primary)] font-semibold"
          : "border-transparent hover:border-[var(--church-border)]"
      }`;
    }
    return `${base} rounded-md ${
      active ? "text-[var(--church-accent)] font-semibold" : "hover:opacity-80"
    }`;
  };

  const headerBg =
    variant === "transparent-hero"
      ? "bg-transparent text-white absolute top-0 left-0 right-0 z-40"
      : theme.darkHeader
        ? "bg-[var(--church-primary)] text-[var(--church-primary-fg)] sticky top-0 z-40 border-b border-white/10"
        : "bg-[var(--church-surface)]/95 backdrop-blur-md text-[var(--church-fg)] sticky top-0 z-40 border-b border-[var(--church-border)]";

  return (
    <>
      {layout.announcementBar?.enabled && (
        <div className="bg-[var(--church-primary)] text-[var(--church-primary-fg)] text-[11px] sm:text-xs py-1.5 px-2.5 sm:px-4 flex items-center justify-center gap-1.5 sm:gap-2">
          <span className="whitespace-nowrap">{layout.announcementBar.text}</span>
          {layout.announcementBar.linkLabel && layout.announcementBar.linkHref && (
            <Link
              href={layout.announcementBar.linkHref}
              className="underline font-semibold hover:opacity-85 shrink-0 whitespace-nowrap"
            >
              {layout.announcementBar.linkLabel} →
            </Link>
          )}
        </div>
      )}

      <header className={headerBg}>
        <div className="w-full px-4 sm:px-6 lg:px-8">
          {variant === "topbar-mega" && (
            <div className="hidden md:flex items-center justify-between text-xs py-1.5 border-b border-[var(--church-border)]/60 opacity-80">
              <span>{identity.address} • {identity.cityCountry}</span>
              <div className="flex items-center gap-4">
                <span>{identity.phone}</span>
                <span>{identity.email}</span>
              </div>
            </div>
          )}

          <div
            className={`flex items-center justify-between h-14 gap-2 sm:gap-4 ${
              variant === "centered-logo" ? "lg:grid lg:grid-cols-3" : ""
            }`}
          >
            {/* Left Nav for centered-logo */}
            {variant === "centered-logo" && (
              <nav aria-label="Primary Left" className="hidden lg:flex items-center gap-1">
                {navigation.items.slice(0, 3).map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={isCurrent(item.href) ? "page" : undefined}
                    className={linkClass(item.href)}
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>
            )}

            {/* Brand / Logo */}
            <div
              className={`min-w-0 flex-1 lg:flex-initial ${
                variant === "centered-logo" ? "lg:justify-self-center" : ""
              }`}
            >
              <Link href="/" className="flex items-center gap-2 sm:gap-2.5 group min-w-0 max-w-full">
                {identity.logoUrl ? (
                  <img
                    src={identity.logoUrl}
                    alt={identity.name}
                    className="w-9 h-9 shrink-0 object-contain rounded-[var(--church-radius)]"
                  />
                ) : (
                  <span className="w-9 h-9 shrink-0 rounded-[var(--church-radius)] bg-[var(--church-accent)] text-white font-heading font-bold flex items-center justify-center text-base sm:text-lg shadow-sm">
                    {identity.shortName.charAt(0)}
                  </span>
                )}
                <div className="leading-none min-w-0">
                  <span className="church-logo-3d font-heading font-extrabold tracking-tight text-xl sm:text-2xl block whitespace-nowrap truncate">
                    {identity.logoText}
                  </span>
                  <span className="text-[11px] opacity-70 hidden sm:block mt-0.5">
                    {identity.denomination}
                  </span>
                </div>
              </Link>
            </div>

            {/* Primary Nav (for non-centered, non-minimal-drawer) */}
            {variant !== "centered-logo" && variant !== "minimal-drawer" && (
              <nav ref={navRef} aria-label="Primary" className="hidden lg:flex items-center gap-1">
                {navigation.items.map((item) =>
                  item.children && item.children.length > 0 ? (
                    <div
                      key={item.label}
                      className="relative"
                      onMouseEnter={() => handleDropdownEnter(item.label)}
                      onMouseLeave={handleDropdownLeave}
                    >
                      <button
                        type="button"
                        aria-expanded={openDropdown === item.label}
                        aria-controls={`dropdown-${item.label}`}
                        onClick={() =>
                          setOpenDropdown(openDropdown === item.label ? null : item.label)
                        }
                        className={linkClass(item.href)}
                      >
                        {item.label}
                        <ChevronDown
                          className={`w-3.5 h-3.5 transition-transform duration-150 ${
                            openDropdown === item.label ? "rotate-180" : ""
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                      {openDropdown === item.label && (
                        <div className="absolute left-0 top-full pt-2 z-50">
                          <ul
                            id={`dropdown-${item.label}`}
                            className="w-64 church-card shadow-lg p-2 space-y-1 text-[var(--church-fg)]"
                          >
                            {item.children.map((child) => (
                              <li key={child.href}>
                                <Link
                                  href={child.href}
                                  onClick={() => setOpenDropdown(null)}
                                  className="block px-3 py-2 rounded-md hover:bg-[var(--church-secondary)] transition-colors"
                                >
                                  <span className="block text-sm font-medium">{child.label}</span>
                                  {child.description && (
                                    <span className="block text-xs text-[var(--church-muted)] truncate">
                                      {child.description}
                                    </span>
                                  )}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  ) : (
                    <Link
                      key={item.href}
                      href={item.href}
                      aria-current={isCurrent(item.href) ? "page" : undefined}
                      className={linkClass(item.href)}
                    >
                      {item.label}
                    </Link>
                  )
                )}
              </nav>
            )}

            {/* Right Actions */}
            <div
              className={`flex items-center gap-2 shrink-0 ${
                variant === "centered-logo" ? "lg:justify-self-end" : ""
              }`}
            >
              {variant === "centered-logo" && (
                <nav aria-label="Primary Right" className="hidden lg:flex items-center gap-1 mr-2">
                  {navigation.items.slice(3).map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      aria-current={isCurrent(item.href) ? "page" : undefined}
                      className={linkClass(item.href)}
                    >
                      {item.label}
                    </Link>
                  ))}
                </nav>
              )}

              {navigation.secondaryCta && (
                <Link
                  href={navigation.secondaryCta.href}
                  className="hidden sm:inline-flex church-btn-live church-btn-sm"
                >
                  <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                  {navigation.secondaryCta.label}
                </Link>
              )}

              <Link
                href={navigation.primaryCta.href}
                className="church-btn-primary church-btn-sm !px-3 sm:!px-4"
              >
                <Heart className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span className="sm:hidden">Give</span>
                <span className="hidden sm:inline">{navigation.primaryCta.label}</span>
              </Link>

              {layout.sidebarVariant === "floating-drawer" && onOpenSidebar && (
                <button
                  type="button"
                  onClick={onOpenSidebar}
                  className="hidden lg:inline-flex items-center justify-center w-10 h-10 rounded-[var(--church-radius)] border border-[var(--church-border)] hover:bg-[var(--church-secondary)]"
                  aria-label="Open quick hub sidebar"
                >
                  <Menu className="w-4 h-4" aria-hidden="true" />
                </button>
              )}

              <button
                type="button"
                onClick={openDrawer}
                aria-label="Open navigation menu"
                aria-controls="mobile-nav-drawer"
                className={`${
                  variant === "minimal-drawer" ? "inline-flex" : "lg:hidden inline-flex"
                } items-center justify-center w-9 h-9 rounded-[var(--church-radius)] border border-[var(--church-border)]`}
              >
                <Menu className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Standard Left-Sliding Mobile / Minimal Navigation Drawer */}
      <div
        id="mobile-nav-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Site navigation"
        aria-hidden={!drawerOpen}
        className={`fixed inset-0 z-50 flex transition-opacity duration-300 ${
          variant === "minimal-drawer" ? "" : "lg:hidden"
        } ${drawerOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}`}
      >
        {/* Backdrop */}
        <div
          onClick={closeDrawer}
          className="fixed inset-0 bg-black/50 backdrop-blur-[1px]"
        />

        {/* Left Slide-In Panel */}
        <aside
          className={`relative z-10 h-full w-[min(20rem,84vw)] bg-[var(--church-surface)] text-[var(--church-fg)] border-r border-[var(--church-border)] shadow-2xl flex flex-col transition-transform duration-300 ease-out ${
            drawerOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          {/* Drawer Header */}
          <div className="px-4 py-3.5 border-b border-[var(--church-border)] flex items-center justify-between gap-3 shrink-0">
            <Link
              href="/"
              onClick={closeDrawer}
              className="flex items-center gap-2.5 min-w-0"
            >
              {identity.logoUrl ? (
                <img
                  src={identity.logoUrl}
                  alt={identity.shortName}
                  className="w-8 h-8 rounded-[var(--church-radius)] object-cover shrink-0"
                />
              ) : (
                <span className="w-8 h-8 rounded-[var(--church-radius)] bg-[var(--church-accent)] text-[var(--church-accent-fg)] font-heading font-bold flex items-center justify-center text-sm shrink-0">
                  {identity.shortName.charAt(0)}
                </span>
              )}
              <div className="min-w-0">
                <p className="church-logo-3d font-heading font-extrabold text-lg tracking-tight leading-none truncate">
                  {identity.shortName}
                </p>
                <p className="text-[10px] uppercase tracking-wider text-[var(--church-muted)] mt-0.5">
                  Navigation
                </p>
              </div>
            </Link>

            <button
              type="button"
              onClick={closeDrawer}
              aria-label="Close navigation menu"
              className="w-8 h-8 inline-flex items-center justify-center rounded-lg border border-[var(--church-border)] hover:bg-[var(--church-secondary)] shrink-0"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          {/* Scrollable Navigation Links */}
          <nav aria-label="Mobile Navigation" className="flex-1 overflow-y-auto px-3 py-3 space-y-1">
            {navigation.items.map((item) => {
              const Icon = getMobileNavIcon(item.href);
              const active = isCurrent(item.href);
              const hasChildren = Boolean(item.children && item.children.length > 0);
              const childActive = Boolean(
                item.children?.some((c) => isCurrent(c.href))
              );
              const isExpanded =
                expandedMobileGroup === item.href ||
                (expandedMobileGroup === null && childActive);

              return (
                <div key={item.href} className="space-y-0.5">
                  {hasChildren ? (
                    <button
                      type="button"
                      aria-expanded={isExpanded}
                      onClick={() =>
                        setExpandedMobileGroup(isExpanded ? "" : item.href)
                      }
                      className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                        active || childActive
                          ? "bg-[var(--church-primary)] text-[var(--church-primary-fg)] font-semibold"
                          : "hover:bg-[var(--church-secondary)]/70 text-[var(--church-fg)]"
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <Icon className="w-4 h-4 shrink-0 opacity-85" aria-hidden="true" />
                        <span className="truncate">{item.label}</span>
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                          isExpanded ? "rotate-180" : ""
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  ) : (
                    <Link
                      href={item.href}
                      onClick={closeDrawer}
                      aria-current={active ? "page" : undefined}
                      className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                        active
                          ? "bg-[var(--church-primary)] text-[var(--church-primary-fg)] font-semibold"
                          : "hover:bg-[var(--church-secondary)]/70 text-[var(--church-fg)]"
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0 opacity-85" aria-hidden="true" />
                      <span className="truncate">{item.label}</span>
                    </Link>
                  )}

                  {hasChildren && isExpanded && (
                    <div className="ml-5 pl-3 border-l border-[var(--church-border)] space-y-0.5 py-1">
                      <Link
                        href={item.href}
                        onClick={closeDrawer}
                        aria-current={active ? "page" : undefined}
                        className={`block px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
                          active
                            ? "bg-[var(--church-secondary)] text-[var(--church-primary)] font-semibold"
                            : "text-[var(--church-muted)] hover:text-[var(--church-fg)] hover:bg-[var(--church-secondary)]/50"
                        }`}
                      >
                        {item.label} Overview
                      </Link>
                      {item.children!.map((child) => {
                        const cActive = isCurrent(child.href);
                        return (
                          <Link
                            key={child.href}
                            href={child.href}
                            onClick={closeDrawer}
                            aria-current={cActive ? "page" : undefined}
                            className={`block px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
                              cActive
                                ? "bg-[var(--church-secondary)] text-[var(--church-primary)] font-semibold"
                                : "text-[var(--church-muted)] hover:text-[var(--church-fg)] hover:bg-[var(--church-secondary)]/50"
                            }`}
                          >
                            {child.label}
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          {/* Compact Sticky Drawer Footer */}
          <div className="p-3.5 border-t border-[var(--church-border)] bg-[var(--church-secondary)]/30 space-y-2.5 shrink-0">
            <div className={navigation.secondaryCta ? "grid grid-cols-2 gap-2" : ""}>
              {navigation.secondaryCta && (
                <Link
                  href={navigation.secondaryCta.href}
                  onClick={closeDrawer}
                  className="church-btn-live w-full py-2.5 text-xs font-semibold flex items-center justify-center gap-1.5"
                >
                  <Play className="w-3.5 h-3.5 fill-current shrink-0" aria-hidden="true" />
                  {navigation.secondaryCta.label}
                </Link>
              )}
              <Link
                href={navigation.primaryCta.href}
                onClick={closeDrawer}
                className="church-btn-primary w-full py-2.5 text-xs font-semibold flex items-center justify-center gap-1.5"
              >
                <Heart className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                {navigation.primaryCta.label}
              </Link>
            </div>

            <div className="flex items-center justify-between gap-2 text-[11px] text-[var(--church-muted)] px-0.5">
              <a
                href={`tel:${identity.phone.replace(/\s+/g, "")}`}
                className="inline-flex items-center gap-1 hover:text-[var(--church-primary)] truncate"
              >
                <Phone className="w-3 h-3 text-[var(--church-accent)] shrink-0" aria-hidden="true" />
                <span className="truncate">{identity.phone}</span>
              </a>
              <Link
                href="/visit"
                onClick={closeDrawer}
                className="inline-flex items-center gap-1 hover:text-[var(--church-primary)] shrink-0"
              >
                <MapPin className="w-3 h-3 text-[var(--church-accent)] shrink-0" aria-hidden="true" />
                <span>Directions</span>
              </Link>
            </div>
          </div>
        </aside>
      </div>
    </>
  );
}
