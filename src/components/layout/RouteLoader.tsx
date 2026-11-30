"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { churchConfig } from "@/config/church.config";

export function RouteLoader() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [visible, setVisible] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const routeKey = `${pathname}?${searchParams.toString()}`;

  // Hide loader as soon as the destination route renders
  useEffect(() => {
    setVisible(false);
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, [routeKey]);

  // Show loader on internal same-origin link navigation
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (
        e.defaultPrevented ||
        e.button !== 0 ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey
      ) {
        return;
      }

      const target = e.target as HTMLElement | null;
      const anchor = target?.closest("a");
      if (!anchor) return;

      const href = anchor.getAttribute("href");
      if (
        !href ||
        href.startsWith("#") ||
        href.startsWith("mailto:") ||
        href.startsWith("tel:") ||
        anchor.target === "_blank" ||
        anchor.hasAttribute("download")
      ) {
        return;
      }

      try {
        const nextUrl = new URL(href, window.location.href);
        if (nextUrl.origin !== window.location.origin) return;
        const currentUrl = new URL(window.location.href);
        if (
          nextUrl.pathname === currentUrl.pathname &&
          nextUrl.search === currentUrl.search
        ) {
          return;
        }

        setVisible(true);
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
        timeoutRef.current = setTimeout(() => setVisible(false), 4000);
      } catch {
        // Ignore malformed URLs
      }
    };

    document.addEventListener("click", handleClick, true);
    return () => {
      document.removeEventListener("click", handleClick, true);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  if (!visible) return null;

  const { identity } = churchConfig;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading page"
      className="fixed inset-0 z-[70] flex flex-col items-center justify-center gap-3 bg-[var(--church-bg)]/85 backdrop-blur-sm pointer-events-none"
    >
      <div className="relative w-20 h-20 flex items-center justify-center">
        {/* Spinning brand ring */}
        <div
          aria-hidden="true"
          className="absolute inset-0 rounded-full border-[3px] border-[var(--church-border)] border-t-[var(--church-accent)] border-r-[var(--church-primary)] animate-spin"
        />

        {/* Centered RCCG logo */}
        {identity.logoUrl ? (
          <img
            src={identity.logoUrl}
            alt={identity.shortName}
            className="w-14 h-14 rounded-full object-contain bg-white p-1 shadow-md animate-pulse"
          />
        ) : (
          <span className="w-14 h-14 rounded-full bg-[var(--church-primary)] text-white font-heading font-bold text-xl flex items-center justify-center shadow-md animate-pulse">
            {identity.shortName.charAt(0)}
          </span>
        )}
      </div>

      <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[var(--church-primary)]">
        {identity.shortName}
      </p>
    </div>
  );
}
