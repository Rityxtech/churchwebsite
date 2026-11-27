import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { SectionConfig } from "@/config/church.config";

type QuickTilesConfig = Extract<SectionConfig, { type: "quickTiles" }>;

export function QuickTilesSection({ config }: { config: QuickTilesConfig }) {
  const isGlass = config.variant === "glass-grid";

  return (
    <section className="pt-3 pb-5 md:pt-4 md:pb-7 px-4 md:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {config.title && (
          <h2 className="font-heading text-xl sm:text-2xl font-bold mb-4">
            {config.title}
          </h2>
        )}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 lg:gap-5">
          {config.tiles.map((tile) => (
            <Link
              key={tile.label}
              href={tile.href}
              className={`group relative overflow-hidden rounded-[var(--church-radius)] border border-[var(--church-border)] shadow-md hover:shadow-xl transition-all duration-200 hover:-translate-y-0.5 ${
                isGlass
                  ? "bg-[var(--church-surface)]/95 backdrop-blur-md p-4 sm:p-5 flex flex-col justify-between min-h-[120px]"
                  : "aspect-[4/3] md:aspect-[16/11] flex items-end"
              }`}
            >
              {!isGlass && tile.imageUrl && (
                <>
                  <img
                    src={tile.imageUrl}
                    alt={tile.label}
                    className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/10" />
                </>
              )}

              <span
                aria-hidden="true"
                className={`absolute top-2.5 right-2.5 sm:top-3.5 sm:right-3.5 z-10 w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${
                  isGlass
                    ? "bg-[var(--church-secondary)] text-[var(--church-primary)]"
                    : "bg-black/35 backdrop-blur-sm border border-white/15 text-white"
                }`}
              >
                <ArrowUpRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </span>

              <div
                className={`relative z-10 w-full ${
                  isGlass ? "pr-8" : "p-3 sm:p-5 text-white"
                }`}
              >
                <h3 className="font-heading text-base sm:text-xl font-bold leading-tight">
                  {tile.label}
                </h3>
                <p
                  className={`text-[11px] sm:text-sm mt-0.5 truncate ${
                    isGlass ? "text-[var(--church-muted)]" : "text-white/85"
                  }`}
                >
                  {tile.subtitle}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
