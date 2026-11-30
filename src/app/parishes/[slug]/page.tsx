import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Clock,
  HeartHandshake,
  Home,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  Radio,
  Users,
} from "lucide-react";
import { SiteShell } from "@/components/layout/SiteShell";
import { SetHomeParishButton } from "@/components/sections/SetHomeParishButton";
import {
  getHouseFellowshipsByParish,
  getParishBySlug,
  getPublishedParishes,
} from "@/lib/parishes";

export async function generateStaticParams() {
  const list = await getPublishedParishes();
  return list.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const parish = await getParishBySlug(slug);
  if (!parish) {
    return { title: "Parish Not Found" };
  }
  return {
    title: `${parish.name} | ${parish.province}`,
    description: `${parish.name} in ${parish.zone}, ${parish.area}. Service times: ${parish.sundayServiceTime}.`,
  };
}

export default async function ParishDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const parish = await getParishBySlug(slug);
  if (!parish) {
    notFound();
  }

  const cells = await getHouseFellowshipsByParish(parish.slug);
  const cleanPhone = parish.pastorPhone.replace(/\s+/g, "");
  const whatsappUrl = parish.whatsappNumber
    ? `https://wa.me/${parish.whatsappNumber.replace(/\D/g, "")}`
    : null;

  return (
    <SiteShell>
      {/* Compact Consistent Page Header */}
      <section className="py-5 md:py-6 px-4 md:px-6 lg:px-8 bg-[var(--church-secondary)]/45 border-b border-[var(--church-border)]">
        <div className="max-w-5xl mx-auto space-y-2.5">
          <Link
            href="/parishes"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--church-primary)] hover:text-[var(--church-accent)] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Parishes
          </Link>

          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
            <span className="px-2 py-0.5 rounded-full font-bold uppercase tracking-wider bg-[var(--church-primary)]/10 text-[var(--church-primary)]">
              {parish.province}
            </span>
            <span className="px-2 py-0.5 rounded-full font-medium bg-[var(--church-surface)] border border-[var(--church-border)] text-[var(--church-muted)]">
              {parish.zone}
            </span>
            {parish.isProvincialHq && (
              <span className="px-2 py-0.5 rounded-full font-semibold bg-[var(--church-accent)] text-white">
                Provincial HQ
              </span>
            )}
          </div>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="space-y-1">
              <h1 className="font-heading text-2xl sm:text-3xl font-bold leading-tight">
                {parish.name}
              </h1>
              <p className="text-xs sm:text-sm text-[var(--church-muted)] flex items-start gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[var(--church-accent)] shrink-0 mt-0.5" />
                <span>{parish.address}</span>
              </p>
            </div>

            <SetHomeParishButton parish={parish} />
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-5 sm:py-8 px-4 md:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto space-y-5">
          {/* Quick Action Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
            <a
              href={`tel:${cleanPhone}`}
              className="church-card p-3 sm:p-3.5 flex items-center gap-2.5 hover:border-[var(--church-accent)] transition-colors"
            >
              <Phone className="w-4 h-4 text-[var(--church-accent)] shrink-0" />
              <div className="min-w-0">
                <p className="text-[11px] text-[var(--church-muted)]">Call Pastor</p>
                <p className="text-xs font-bold truncate">{parish.pastorPhone}</p>
              </div>
            </a>

            {whatsappUrl ? (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="church-card p-3 sm:p-3.5 flex items-center gap-2.5 hover:border-emerald-500 transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                <div className="min-w-0">
                  <p className="text-[11px] text-[var(--church-muted)]">WhatsApp</p>
                  <p className="text-xs font-bold truncate">Parish Desk</p>
                </div>
              </a>
            ) : (
              <Link
                href={`/prayer?parish=${parish.slug}`}
                className="church-card p-3 sm:p-3.5 flex items-center gap-2.5 hover:border-[var(--church-accent)] transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-[var(--church-accent)] shrink-0" />
                <div className="min-w-0">
                  <p className="text-[11px] text-[var(--church-muted)]">Prayer Desk</p>
                  <p className="text-xs font-bold truncate">Send Request</p>
                </div>
              </Link>
            )}

            {parish.mapUrl ? (
              <a
                href={parish.mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="church-card p-3 sm:p-3.5 flex items-center gap-2.5 hover:border-[var(--church-accent)] transition-colors"
              >
                <Navigation className="w-4 h-4 text-[var(--church-accent)] shrink-0" />
                <div className="min-w-0">
                  <p className="text-[11px] text-[var(--church-muted)]">Directions</p>
                  <p className="text-xs font-bold truncate">Open Maps</p>
                </div>
              </a>
            ) : (
              <Link
                href={`/visit?parish=${parish.slug}`}
                className="church-card p-3 sm:p-3.5 flex items-center gap-2.5 hover:border-[var(--church-accent)] transition-colors"
              >
                <Navigation className="w-4 h-4 text-[var(--church-accent)] shrink-0" />
                <div className="min-w-0">
                  <p className="text-[11px] text-[var(--church-muted)]">Plan Visit</p>
                  <p className="text-xs font-bold truncate">RSVP Sunday</p>
                </div>
              </Link>
            )}

            <Link
              href={`/give?parish=${parish.slug}`}
              className="church-btn-primary p-3 sm:p-3.5 rounded-[var(--church-radius)] flex items-center gap-2.5"
            >
              <HeartHandshake className="w-4 h-4 text-[var(--church-accent)] shrink-0" />
              <div className="min-w-0">
                <p className="text-[11px] opacity-80">Parish Giving</p>
                <p className="text-xs font-bold truncate">Tithe &amp; Offering</p>
              </div>
            </Link>
          </div>

          {/* Info Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="church-card p-4 sm:p-5 space-y-3">
              <h2 className="font-heading text-base font-bold flex items-center gap-2">
                <Clock className="w-4 h-4 text-[var(--church-accent)]" />
                Service Schedule
              </h2>
              <div className="space-y-2.5 text-sm">
                <div className="bg-[var(--church-secondary)]/50 rounded-lg p-3">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--church-muted)]">
                    Sunday Worship Service
                  </p>
                  <p className="font-semibold mt-0.5">{parish.sundayServiceTime}</p>
                </div>
                <div className="bg-[var(--church-secondary)]/50 rounded-lg p-3">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--church-muted)]">
                    Midweek Services
                  </p>
                  <p className="font-semibold mt-0.5">{parish.midweekServiceTime}</p>
                </div>
              </div>
            </div>

            <div className="church-card p-4 sm:p-5 space-y-3">
              <h2 className="font-heading text-base font-bold flex items-center gap-2">
                <Users className="w-4 h-4 text-[var(--church-accent)]" />
                Parish Leadership &amp; Actions
              </h2>
              <div className="bg-[var(--church-secondary)]/50 rounded-lg p-3 space-y-0.5">
                <p className="text-[11px] text-[var(--church-muted)]">Parish Pastor</p>
                <p className="text-sm font-bold">{parish.pastorName}</p>
                <p className="text-xs text-[var(--church-muted)]">{parish.pastorPhone}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link
                  href={`/visit?parish=${parish.slug}`}
                  className="church-btn-accent flex-1 text-center px-3 py-2 text-xs font-semibold"
                >
                  Plan a Visit Here
                </Link>
                <Link
                  href="/live"
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-[var(--church-radius)] text-xs font-semibold border border-[var(--church-border)] hover:bg-[var(--church-secondary)]/50 transition-colors"
                >
                  <Radio className="w-3.5 h-3.5 text-red-500" />
                  Watch Live
                </Link>
              </div>
            </div>
          </div>

          {/* House Fellowships under this Parish */}
          <div className="church-card p-4 sm:p-5 space-y-3.5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <h2 className="font-heading text-base font-bold flex items-center gap-2">
                <Home className="w-4 h-4 text-[var(--church-accent)]" />
                House Fellowship Centers ({cells.length})
              </h2>
              <Link
                href="/parishes?tab=cells"
                className="text-xs font-semibold text-[var(--church-primary)] hover:underline"
              >
                Browse all Home Cells →
              </Link>
            </div>

            {cells.length === 0 ? (
              <p className="text-sm text-[var(--church-muted)]">
                Contact the Parish Pastor above to be connected to the nearest
                Sunday evening House Fellowship center in {parish.area}.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {cells.map((cell) => (
                  <div
                    key={cell.id}
                    className="border border-[var(--church-border)] rounded-lg p-3.5 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-bold">{cell.centerName}</p>
                      <span className="text-[11px] font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                        {cell.meetingDay} {cell.meetingTime}
                      </span>
                    </div>
                    <p className="text-xs text-[var(--church-muted)]">{cell.address}</p>
                    <div className="flex items-center justify-between pt-1 text-xs">
                      <span className="text-[var(--church-muted)]">
                        Host: {cell.hostName}
                      </span>
                      <a
                        href={`tel:${cell.leaderPhone.replace(/\s+/g, "")}`}
                        className="font-semibold text-[var(--church-primary)] hover:underline"
                      >
                        {cell.leaderPhone}
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
