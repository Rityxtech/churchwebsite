"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Menu, X, ChevronDown, Heart, Play } from "lucide-react";
import { churchConfig } from "@/config/church.config";

export function SiteHeader({ onOpenSidebar }: { onOpenSidebar?: () => void }) {
  const pathname = usePathname();
  const drawerRef = useRef<HTMLDialogElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const closeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);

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

  const openDrawer = () => {
    drawerRef.current?.showModal();
  };

  const closeDrawer = () => {
    drawerRef.current?.close();
  };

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
                    className="w-8 h-8 sm:w-9 sm:h-9 shrink-0 object-contain rounded-[var(--church-radius)]"
                  />
                ) : (
                  <span className="w-8 h-8 sm:w-9 sm:h-9 shrink-0 rounded-[var(--church-radius)] bg-[var(--church-accent)] text-white font-heading font-bold flex items-center justify-center text-base sm:text-lg shadow-sm">
                    {identity.shortName.charAt(0)}
                  </span>
                )}
                <div className="leading-tight min-w-0">
                  <span className="font-heading font-bold tracking-tight text-sm sm:text-lg block whitespace-nowrap truncate">
                    {identity.logoText}
                  </span>
                  <span className="text-[11px] opacity-70 hidden sm:block">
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

      {/* Native top-layer <dialog> mobile/minimal navigation drawer */}
      <dialog
        ref={drawerRef}
        id="mobile-nav-drawer"
        aria-label="Site navigation"
        onClick={(e) => {
          if (e.target === drawerRef.current) closeDrawer();
        }}
        className="m-0 ml-auto h-dvh max-h-none w-[min(22rem,88dvw)] bg-[var(--church-surface)] text-[var(--church-fg)] p-6 shadow-2xl backdrop:bg-black/50"
      >
        <div className="flex items-center justify-between pb-4 border-b border-[var(--church-border)]">
          <span className="font-heading font-bold text-lg">{identity.shortName}</span>
          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Close navigation menu"
            autoFocus
            className="w-10 h-10 inline-flex items-center justify-center rounded-md border border-[var(--church-border)]"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <nav aria-label="Mobile Navigation" className="mt-6 flex flex-col gap-1">
          {navigation.items.map((item) => (
            <div key={item.href}>
              <Link
                href={item.href}
                onClick={closeDrawer}
                aria-current={isCurrent(item.href) ? "page" : undefined}
                className={`block px-3 py-3 rounded-md text-base font-medium ${
                  isCurrent(item.href)
                    ? "bg-[var(--church-secondary)] text-[var(--church-primary)] font-semibold"
                    : "hover:bg-[var(--church-secondary)]/60"
                }`}
              >
                {item.label}
              </Link>
              {item.children && (
                <div className="pl-4 space-y-1">
                  {item.children.map((child) => (
                    <Link
                      key={child.href}
                      href={child.href}
                      onClick={closeDrawer}
                      className="block px-3 py-2 text-sm text-[var(--church-muted)] hover:text-[var(--church-fg)]"
                    >
                      {child.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          ))}
        </nav>

        <div className="mt-8 pt-6 border-t border-[var(--church-border)] space-y-3">
          <Link
            href={navigation.primaryCta.href}
            onClick={closeDrawer}
            className="church-btn-primary w-full flex items-center justify-center gap-2 font-semibold"
          >
            <Heart className="w-4 h-4" aria-hidden="true" />
            {navigation.primaryCta.label}
          </Link>
          <p className="text-xs text-[var(--church-muted)]">
            {identity.address} • {identity.phone}
          </p>
        </div>
      </dialog>
    </>
  );
}
