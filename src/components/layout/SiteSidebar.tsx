"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import {
  Phone,
  Clock,
  ArrowRight,
  X,
  CalendarCheck,
  Radio,
  PlayCircle,
  Users,
  HeartHandshake,
  Heart,
  MapPin,
  Sparkles,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import { churchConfig } from "@/config/church.config";

function getQuickLinkIcon(href: string) {
  if (href.includes("/visit")) return CalendarCheck;
  if (href.includes("/live")) return Radio;
  if (href.includes("/sermons")) return PlayCircle;
  if (href.includes("/ministries")) return Users;
  if (href.includes("/prayer")) return HeartHandshake;
  if (href.includes("/give")) return Heart;
  if (href.includes("/contact")) return MapPin;
  return Sparkles;
}

export function SidebarContent({
  onClose,
  collapsed = false,
  onToggleCollapse,
}: {
  onClose?: () => void;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
}) {
  const pathname = usePathname();
  const { sidebar, identity } = churchConfig;

  if (collapsed) {
    return (
      <div className="flex flex-col items-center gap-1">
        {onToggleCollapse && (
          <div className="w-full flex justify-center pb-1.5 mb-0.5 border-b border-[var(--church-border)]">
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label="Expand sidebar"
              title="Expand sidebar"
              className="w-10 h-10 rounded-[var(--church-radius)] text-[var(--church-muted)] hover:bg-[var(--church-secondary)] hover:text-[var(--church-primary)] flex items-center justify-center transition-colors"
            >
              <PanelLeftOpen className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        )}
        {sidebar.quickLinks.map((item) => {
          const Icon = getQuickLinkIcon(item.href);
          const active = pathname === item.href;
          return (
            <Link
              key={item.href + item.label}
              href={item.href}
              title={item.label}
              aria-label={item.label}
              aria-current={active ? "page" : undefined}
              className={`relative w-10 h-10 rounded-[var(--church-radius)] flex items-center justify-center transition-colors ${
                active
                  ? "bg-[var(--church-primary)] text-[var(--church-primary-fg)] shadow-sm"
                  : "text-[var(--church-muted)] hover:bg-[var(--church-secondary)] hover:text-[var(--church-primary)]"
              }`}
            >
              <Icon className="w-5 h-5" aria-hidden="true" />
              {item.badge && (
                <span
                  aria-hidden="true"
                  className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-[var(--church-accent)]"
                />
              )}
            </Link>
          );
        })}
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <h2 className="font-heading text-sm font-bold truncate">{sidebar.title}</h2>
        {onToggleCollapse && (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label="Collapse sidebar"
            title="Collapse sidebar"
            className="w-7 h-7 inline-flex items-center justify-center rounded-md text-[var(--church-muted)] hover:bg-[var(--church-secondary)] hover:text-[var(--church-primary)] transition-colors shrink-0"
          >
            <PanelLeftClose className="w-5 h-5" aria-hidden="true" />
          </button>
        )}
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="w-8 h-8 inline-flex items-center justify-center rounded-md border border-[var(--church-border)]"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        )}
      </div>

      <nav aria-label="Church Quick Links" className="space-y-2">
        {sidebar.quickLinks.map((item) => {
          const Icon = getQuickLinkIcon(item.href);
          const active = pathname === item.href;
          return (
            <Link
              key={item.href + item.label}
              href={item.href}
              onClick={onClose}
              aria-current={active ? "page" : undefined}
              className={`flex items-center justify-between px-2.5 py-1.5 rounded-[var(--church-radius)] transition-colors text-[13px] font-medium ${
                active
                  ? "bg-[var(--church-primary)] text-[var(--church-primary-fg)]"
                  : "bg-[var(--church-secondary)]/50 hover:bg-[var(--church-secondary)]"
              }`}
            >
              <span className="inline-flex items-center gap-2 min-w-0">
                <Icon className="w-3.5 h-3.5 shrink-0 opacity-80" aria-hidden="true" />
                <span className="truncate">{item.label}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 shrink-0">
                {item.badge && (
                  <span className="text-[9px] uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-[var(--church-accent)] text-white font-semibold leading-none">
                    {item.badge}
                  </span>
                )}
                <ArrowRight className="w-3 h-3 opacity-60" aria-hidden="true" />
              </span>
            </Link>
          );
        })}
      </nav>

      <div className="church-card p-3 space-y-2 text-xs">
        {sidebar.prayerLine && (
          <div className="flex items-start gap-2">
            <Phone className="w-3.5 h-3.5 mt-0.5 text-[var(--church-accent)] shrink-0" aria-hidden="true" />
            <div>
              <p className="font-semibold">Prayer & Care Line</p>
              <p className="text-[var(--church-muted)]">{sidebar.prayerLine}</p>
            </div>
          </div>
        )}
        {sidebar.officeHours && (
          <div className="flex items-start gap-2">
            <Clock className="w-3.5 h-3.5 mt-0.5 text-[var(--church-accent)] shrink-0" aria-hidden="true" />
            <div>
              <p className="font-semibold">Church Office</p>
              <p className="text-[var(--church-muted)]">{sidebar.officeHours}</p>
            </div>
          </div>
        )}
        <p className="text-[11px] text-[var(--church-muted)] pt-1.5 border-t border-[var(--church-border)]">
          {identity.address}, {identity.cityCountry}
        </p>
      </div>
    </div>
  );
}

export function FloatingSidebarDrawer({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      aria-label="Church quick hub"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
      className="m-0 ml-auto h-dvh max-h-none w-[min(22rem,90dvw)] bg-[var(--church-surface)] text-[var(--church-fg)] p-6 shadow-2xl backdrop:bg-black/40"
    >
      <SidebarContent onClose={onClose} />
    </dialog>
  );
}
