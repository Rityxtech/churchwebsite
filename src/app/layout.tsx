import type { Metadata } from "next";
import type { CSSProperties } from "react";
import "./globals.css";
import { churchConfig } from "@/config/church.config";
import { allFontVariables, buildThemeCssVariables } from "@/lib/theme";

export const metadata: Metadata = {
  title: `${churchConfig.identity.name} | ${churchConfig.identity.tagline}`,
  description: churchConfig.identity.description,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  const themeVars = buildThemeCssVariables(churchConfig) as CSSProperties;

  return (
    <html
      lang="en"
      className={`${allFontVariables} h-full antialiased scroll-smooth`}
      style={themeVars}
    >
      <body className="min-h-full flex flex-col bg-[var(--church-bg)] text-[var(--church-fg)]">
        {children}
      </body>
    </html>
  );
}
