"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, PlayCircle, Heart, Calendar, BookOpen } from "lucide-react";

const MOBILE_TABS = [
  { label: "Home", href: "/", icon: Home },
  { label: "Sermons", href: "/sermons", icon: PlayCircle },
  { label: "Give", href: "/give", icon: Heart },
  { label: "Events", href: "/events", icon: Calendar },
  { label: "Messages", href: "/messages", icon: BookOpen },
];

export function MobileBottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Mobile Quick Navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[var(--church-surface)]/95 backdrop-blur-md border-t border-[var(--church-border)] px-2 py-1.5 shadow-[0_-4px_20px_rgba(0,0,0,0.06)]"
    >
      <ul className="grid grid-cols-5 gap-1">
        {MOBILE_TABS.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);

          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`flex flex-col items-center justify-center py-1.5 rounded-lg text-[11px] font-medium transition-colors ${
                  active
                    ? "text-[var(--church-accent)] font-semibold"
                    : "text-[var(--church-muted)] hover:text-[var(--church-fg)]"
                }`}
              >
                <Icon className="w-5 h-5 mb-0.5" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
