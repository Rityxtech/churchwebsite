"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useId } from "react";

type TabId = "home" | "sermons" | "forum" | "events" | "messages";

const MOBILE_TABS: { id: TabId; label: string; href: string }[] = [
  { id: "home", label: "Home", href: "/" },
  { id: "sermons", label: "Sermons", href: "/sermons" },
  { id: "forum", label: "Forum", href: "/ministries" },
  { id: "events", label: "Events", href: "/events" },
  { id: "messages", label: "Messages", href: "/messages" },
];

function NavIcon3D({ id, active }: { id: TabId; active: boolean }) {
  const uid = useId().replace(/:/g, "");
  const gradMain = `grad-main-${id}-${uid}`;
  const gradShade = `grad-shade-${id}-${uid}`;
  const gradHighlight = `grad-hi-${id}-${uid}`;

  // Mature warm gold/amber when active; refined slate-navy metallic when inactive
  const mainTop = active ? "#f5c55a" : "#64748b";
  const mainBottom = active ? "#b4690e" : "#334155";
  const shadeTop = active ? "#d98a1c" : "#475569";
  const shadeBottom = active ? "#8a4b08" : "#1e293b";
  const hiColor = active ? "#fff7d6" : "#e2e8f0";

  return (
    <svg
      viewBox="0 0 28 28"
      aria-hidden="true"
      className={`w-7 h-7 mb-0.5 transition-transform duration-200 ${
        active
          ? "-translate-y-0.5 scale-105 drop-shadow-[0_3px_5px_rgba(180,105,14,0.38)]"
          : "drop-shadow-[0_2px_3px_rgba(15,23,42,0.18)]"
      }`}
    >
      <defs>
        <linearGradient id={gradMain} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={mainTop} />
          <stop offset="100%" stopColor={mainBottom} />
        </linearGradient>
        <linearGradient id={gradShade} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={shadeTop} />
          <stop offset="100%" stopColor={shadeBottom} />
        </linearGradient>
        <linearGradient id={gradHighlight} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={hiColor} stopOpacity="0.9" />
          <stop offset="100%" stopColor={hiColor} stopOpacity="0.1" />
        </linearGradient>
      </defs>

      {id === "home" && (
        <g>
          {/* Base house body with 3D side bevel */}
          <path
            d="M5.5 13.2L14 6.5l8.5 6.7V22a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2v-8.8z"
            fill={`url(#${gradMain})`}
          />
          <path
            d="M14 6.5l8.5 6.7V22a2 2 0 0 1-2 2H14V6.5z"
            fill={`url(#${gradShade})`}
            opacity="0.35"
          />
          {/* Sculpted roof */}
          <path
            d="M3.2 13.6L13.1 5.3a1.4 1.4 0 0 1 1.8 0l9.9 8.3a1 1 0 0 1-.65 1.77H22.5L14 8.2l-8.5 7.17H3.85a1 1 0 0 1-.65-1.77z"
            fill={`url(#${gradShade})`}
          />
          {/* Roof specular highlight */}
          <path
            d="M4.6 12.8L13.4 5.6a1 1 0 0 1 1.2 0l8.8 7.2"
            fill="none"
            stroke={`url(#${gradHighlight})`}
            strokeWidth="1.1"
            strokeLinecap="round"
          />
          {/* Recessed doorway */}
          <rect x="11.5" y="15.8" width="5" height="8.2" rx="1.4" fill={hiColor} opacity="0.88" />
        </g>
      )}

      {id === "sermons" && (
        <g>
          {/* Outer 3D disc */}
          <circle cx="14" cy="14" r="10.5" fill={`url(#${gradShade})`} />
          <circle cx="14" cy="13.4" r="9.8" fill={`url(#${gradMain})`} />
          {/* Top specular rim */}
          <path
            d="M6.6 9.5A9.2 9.2 0 0 1 21.4 9.5"
            fill="none"
            stroke={`url(#${gradHighlight})`}
            strokeWidth="1.3"
            strokeLinecap="round"
          />
          {/* Raised play triangle */}
          <path
            d="M11.6 9.6a.9.9 0 0 1 1.36-.77l6.2 3.8a.9.9 0 0 1 0 1.54l-6.2 3.8a.9.9 0 0 1-1.36-.77V9.6z"
            fill={hiColor}
          />
        </g>
      )}

      {id === "forum" && (
        <g>
          {/* Back shadow bubble */}
          <rect
            x="4.2"
            y="5.6"
            width="19.6"
            height="14.5"
            rx="4.2"
            fill={`url(#${gradShade})`}
          />
          {/* Main front bubble + tail */}
          <path
            d="M4.2 9.2A4.2 4.2 0 0 1 8.4 5h11.2a4.2 4.2 0 0 1 4.2 4.2v6.1a4.2 4.2 0 0 1-4.2 4.2H11l-4.2 3.4a.8.8 0 0 1-1.3-.62V19.5a4.2 4.2 0 0 1-1.3-3.04V9.2z"
            fill={`url(#${gradMain})`}
          />
          {/* Top specular sheen */}
          <path
            d="M7.5 6.4h13"
            stroke={`url(#${gradHighlight})`}
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          {/* Chat dots */}
          <circle cx="9.8" cy="12.2" r="1.25" fill={hiColor} />
          <circle cx="14" cy="12.2" r="1.25" fill={hiColor} />
          <circle cx="18.2" cy="12.2" r="1.25" fill={hiColor} />
        </g>
      )}

      {id === "events" && (
        <g>
          {/* 3D calendar body */}
          <rect x="4" y="6.8" width="20" height="17.2" rx="3.4" fill={`url(#${gradShade})`} />
          <rect x="4" y="6.2" width="20" height="16.6" rx="3.2" fill={`url(#${gradMain})`} />
          {/* Header band */}
          <path
            d="M4 9.4A3.2 3.2 0 0 1 7.2 6.2h13.6A3.2 3.2 0 0 1 24 9.4v2H4v-2z"
            fill={`url(#${gradShade})`}
          />
          {/* Binding rings */}
          <rect x="8.5" y="3.8" width="2.4" height="4.2" rx="1.2" fill={hiColor} />
          <rect x="17.1" y="3.8" width="2.4" height="4.2" rx="1.2" fill={hiColor} />
          {/* Calendar date blocks */}
          <rect x="7.4" y="13.8" width="3.2" height="2.8" rx="0.8" fill={hiColor} opacity="0.85" />
          <rect x="12.4" y="13.8" width="3.2" height="2.8" rx="0.8" fill={hiColor} opacity="0.85" />
          <rect x="17.4" y="13.8" width="3.2" height="2.8" rx="0.8" fill={hiColor} opacity="0.55" />
          <rect x="7.4" y="17.8" width="3.2" height="2.8" rx="0.8" fill={hiColor} opacity="0.55" />
          <rect x="12.4" y="17.8" width="3.2" height="2.8" rx="0.8" fill={hiColor} opacity="0.85" />
        </g>
      )}

      {id === "messages" && (
        <g>
          {/* Book cover base */}
          <rect x="3.2" y="6.8" width="21.6" height="15.8" rx="2.4" fill={`url(#${gradShade})`} />
          {/* Left curved page */}
          <path
            d="M4.5 7.4c3.4-.6 6.8.1 9.5 1.8v12.2c-2.7-1.4-6.1-1.9-9.5-1.3V7.4z"
            fill={`url(#${gradMain})`}
          />
          {/* Right curved page */}
          <path
            d="M23.5 7.4c-3.4-.6-6.8.1-9.5 1.8v12.2c2.7-1.4 6.1-1.9 9.5-1.3V7.4z"
            fill={`url(#${gradMain})`}
            opacity="0.88"
          />
          {/* Top specular page edge */}
          <path
            d="M5.6 8.3c2.8-.3 5.6.3 7.8 1.5M22.4 8.3c-2.8-.3-5.6.3-7.8 1.5"
            fill="none"
            stroke={`url(#${gradHighlight})`}
            strokeWidth="1.1"
            strokeLinecap="round"
          />
          {/* Subtle text lines */}
          <path
            d="M6.8 12.2h4.2M6.8 15h3.6M17 12.2h4.2M17 15h3.6"
            stroke={hiColor}
            strokeWidth="1.2"
            strokeLinecap="round"
            opacity="0.85"
          />
        </g>
      )}
    </svg>
  );
}

export function MobileBottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Mobile Quick Navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[var(--church-surface)]/95 backdrop-blur-md px-2 py-1 shadow-[0_-4px_20px_rgba(0,0,0,0.06)]"
    >
      <div
        aria-hidden="true"
        className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-[var(--church-primary)] via-[var(--church-accent)] to-[var(--church-primary)]"
      />
      <ul className="grid grid-cols-5 gap-1">
        {MOBILE_TABS.map((item) => {
          const active =
            item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);

          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`flex flex-col items-center justify-center py-0.5 rounded-lg text-[11px] leading-tight font-medium transition-colors ${
                  active
                    ? "text-[var(--church-accent)] font-semibold"
                    : "text-[var(--church-muted)] hover:text-[var(--church-fg)]"
                }`}
              >
                <NavIcon3D id={item.id} active={active} />
                <span>{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
