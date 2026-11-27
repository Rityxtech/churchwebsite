import {
  Playfair_Display,
  Inter,
  Cormorant_Garamond,
  Plus_Jakarta_Sans,
  Outfit,
  DM_Sans,
  Merriweather,
  Source_Sans_3,
} from "next/font/google";
import type { ChurchConfig, DensityScale, FontPairing, RadiusScale } from "@/config/church.config";

const playfair = Playfair_Display({ subsets: ["latin"], variable: "--font-playfair" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-cormorant",
});
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta" });
const outfit = Outfit({ subsets: ["latin"], variable: "--font-outfit" });
const dmSans = DM_Sans({ subsets: ["latin"], variable: "--font-dmsans" });
const merriweather = Merriweather({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-merriweather",
});
const sourceSans = Source_Sans_3({ subsets: ["latin"], variable: "--font-sourcesans" });

export const allFontVariables = [
  playfair.variable,
  inter.variable,
  cormorant.variable,
  jakarta.variable,
  outfit.variable,
  dmSans.variable,
  merriweather.variable,
  sourceSans.variable,
].join(" ");

export function getFontVars(pairing: FontPairing): { heading: string; body: string } {
  switch (pairing) {
    case "serif-classic":
      return { heading: "var(--font-cormorant), Georgia, serif", body: "var(--font-sourcesans), sans-serif" };
    case "modern-sans":
      return { heading: "var(--font-jakarta), sans-serif", body: "var(--font-inter), sans-serif" };
    case "bold-contemporary":
      return { heading: "var(--font-outfit), sans-serif", body: "var(--font-dmsans), sans-serif" };
    case "minimal-clean":
      return { heading: "var(--font-inter), sans-serif", body: "var(--font-inter), sans-serif" };
    case "editorial-mix":
    default:
      return { heading: "var(--font-playfair), Georgia, serif", body: "var(--font-dmsans), sans-serif" };
  }
}

export function getRadiusValue(radius: RadiusScale): string {
  switch (radius) {
    case "none":
      return "0px";
    case "sm":
      return "0.375rem";
    case "lg":
      return "1.25rem";
    case "full":
      return "1.75rem";
    case "md":
    default:
      return "0.75rem";
  }
}

export function getDensityPaddings(density: DensityScale): {
  mobile: string;
  tablet: string;
  desktop: string;
} {
  switch (density) {
    case "compact":
      return { mobile: "1.25rem", tablet: "1.75rem", desktop: "2.25rem" };
    case "spacious":
      return { mobile: "2rem", tablet: "2.75rem", desktop: "3.75rem" };
    case "balanced":
    default:
      return { mobile: "1.5rem", tablet: "2.25rem", desktop: "2.75rem" };
  }
}

export function buildThemeCssVariables(config: ChurchConfig): Record<string, string> {
  const fonts = getFontVars(config.theme.fontPairing);
  const paddings = getDensityPaddings(config.theme.density);
  return {
    "--church-primary": config.theme.palette.primary,
    "--church-primary-fg": config.theme.palette.primaryForeground,
    "--church-secondary": config.theme.palette.secondary,
    "--church-accent": config.theme.palette.accent,
    "--church-bg": config.theme.palette.background,
    "--church-surface": config.theme.palette.surface,
    "--church-fg": config.theme.palette.foreground,
    "--church-muted": config.theme.palette.muted,
    "--church-border": config.theme.palette.border,
    "--church-heading-font": fonts.heading,
    "--church-body-font": fonts.body,
    "--church-radius": getRadiusValue(config.theme.radius),
    "--church-section-py-mobile": paddings.mobile,
    "--church-section-py-tablet": paddings.tablet,
    "--church-section-py-desktop": paddings.desktop,
  };
}
