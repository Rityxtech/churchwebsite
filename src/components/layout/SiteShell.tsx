"use client";

import { usePathname } from "next/navigation";
import { Suspense, useEffect, useState, type ReactNode } from "react";
import { churchConfig } from "@/config/church.config";
import { SiteHeader } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";
import { MobileBottomNav } from "./MobileBottomNav";
import { RouteLoader } from "./RouteLoader";
import { FloatingSidebarDrawer, SidebarContent } from "./SiteSidebar";

const STORAGE_KEY = "church_sidebar_collapsed";
const AUTH_PATHS = new Set([
  "/ministries/login",
  "/ministries/register",
  "/ministries/forgot-password",
  "/ministries/reset-password",
  "/admin/login",
]);

function ConditionalFooter() {
  const pathname = usePathname();
  if (AUTH_PATHS.has(pathname)) return null;
  return <SiteFooter />;
}

export function SiteShell({ children }: { children: ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === "true") setCollapsed(true);
  }, []);

  const toggleCollapsed = () => {
    setCollapsed((prev) => {
      const next = !prev;
      window.localStorage.setItem(STORAGE_KEY, String(next));
      return next;
    });
  };

  const sidebarVariant = churchConfig.layout.sidebarVariant;
  const hasMobileBottomNav = Boolean(churchConfig.layout.mobileBottomNav);

  const hasPersistentSidebar =
    sidebarVariant === "left-rail" || sidebarVariant === "right-quicklinks";

  return (
    <div className={`min-h-screen flex flex-col ${hasMobileBottomNav ? "pb-14 md:pb-0" : ""}`}>
      <Suspense fallback={<div className="h-14 border-b border-[var(--church-border)]" />}>
        <SiteHeader onOpenSidebar={() => setSidebarOpen(true)} />
      </Suspense>

      {hasPersistentSidebar ? (
        <div className="flex-1 flex w-full">
          {sidebarVariant === "left-rail" && (
            <aside
              aria-label="Church Sidebar"
              className={`hidden lg:block shrink-0 self-start sticky top-14 h-[calc(100vh-3.5rem)] border-r border-[var(--church-border)] bg-[var(--church-surface)] transition-all duration-200 ${
                collapsed ? "w-14 p-1.5" : "w-68 pt-2 px-3 pb-3"
              }`}
            >
              <div className="h-full overflow-y-auto no-scrollbar">
                <Suspense fallback={null}>
                  <SidebarContent collapsed={collapsed} onToggleCollapse={toggleCollapsed} />
                </Suspense>
              </div>
            </aside>
          )}

          <main className="flex-1 min-w-0">{children}</main>

          {sidebarVariant === "right-quicklinks" && (
            <aside
              aria-label="Church Sidebar"
              className={`hidden lg:block shrink-0 self-start sticky top-14 h-[calc(100vh-3.5rem)] border-l border-[var(--church-border)] bg-[var(--church-surface)] transition-all duration-200 ${
                collapsed ? "w-14 p-1.5" : "w-68 pt-2 px-3 pb-3"
              }`}
            >
              <div className="h-full overflow-y-auto no-scrollbar">
                <Suspense fallback={null}>
                  <SidebarContent collapsed={collapsed} onToggleCollapse={toggleCollapsed} />
                </Suspense>
              </div>
            </aside>
          )}
        </div>
      ) : (
        <main className="flex-1">{children}</main>
      )}

      {sidebarVariant === "floating-drawer" && (
        <Suspense fallback={null}>
          <FloatingSidebarDrawer
            open={sidebarOpen}
            onClose={() => setSidebarOpen(false)}
          />
        </Suspense>
      )}

      <Suspense fallback={null}>
        <ConditionalFooter />
      </Suspense>
      {hasMobileBottomNav && (
        <Suspense fallback={null}>
          <MobileBottomNav />
        </Suspense>
      )}
      <Suspense fallback={null}>
        <RouteLoader />
      </Suspense>
    </div>
  );
}
