import { Suspense } from "react";
import type { Metadata } from "next";
import { MapPin } from "lucide-react";
import { SiteShell } from "@/components/layout/SiteShell";
import { ParishesExplorer } from "@/components/sections/ParishesExplorer";
import { getHouseFellowships, getPublishedParishes } from "@/lib/parishes";
import { churchConfig } from "@/config/church.config";

export const metadata: Metadata = {
  title: "Parish & House Fellowship Directory | Grace Covenant Chapel",
  description:
    "Find RCCG parishes by Province, Zone, and Area, locate a nearby House Fellowship center, and set your Home Parish.",
};

export default async function ParishesPage() {
  const [parishes, houseFellowships] = await Promise.all([
    getPublishedParishes(),
    getHouseFellowships(),
  ]);
  const { identity } = churchConfig;

  return (
    <SiteShell>
      {/* Compact Consistent Page Header */}
      <section className="py-5 md:py-6 px-4 md:px-6 lg:px-8 bg-[var(--church-secondary)]/45 border-b border-[var(--church-border)]">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-2">
          <div className="space-y-1 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 text-[11px] uppercase tracking-widest font-bold text-[var(--church-accent)]">
              <span>Province · Zone · Area</span>
              <span className="text-[var(--church-border)]">•</span>
              <span className="inline-flex items-center gap-1 text-[var(--church-muted)] font-semibold normal-case tracking-normal">
                <MapPin className="w-3 h-3 text-[var(--church-accent)]" aria-hidden="true" />
                {identity.denomination}
              </span>
            </div>
            <h1 className="font-heading text-2xl sm:text-3xl font-bold leading-tight">
              Parishes &amp; Home Cells
            </h1>
            <p className="text-xs sm:text-sm text-[var(--church-muted)]">
              Find a parish or Sunday House Fellowship near you.
            </p>
          </div>
        </div>
      </section>

      <section className="pt-0 pb-6 md:py-6 px-4 md:px-6 lg:px-8 min-h-[60vh]">
        <div className="max-w-7xl mx-auto">
          <Suspense
            fallback={
              <div className="church-card p-6 text-center text-sm text-[var(--church-muted)]">
                Loading parish directory...
              </div>
            }
          >
            <ParishesExplorer
              parishes={parishes}
              houseFellowships={houseFellowships}
            />
          </Suspense>
        </div>
      </section>
    </SiteShell>
  );
}
