"use client";

import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  ChevronRight,
  Clock,
  Home,
  LocateFixed,
  MapPin,
  Navigation,
  Phone,
  Search,
  SlidersHorizontal,
  Star,
  Users,
  X,
} from "lucide-react";
import { Pagination } from "@/components/ui/Pagination";
import {
  HOME_PARISH_STORAGE_KEY,
  haversineDistanceKm,
  type HouseFellowshipRecord,
  type ParishRecord,
  type StoredHomeParish,
} from "@/lib/parishes-data";

const PAGE_SIZE = 12;

export function ParishesExplorer({
  parishes,
  houseFellowships,
}: {
  parishes: ParishRecord[];
  houseFellowships: HouseFellowshipRecord[];
}) {
  const searchParams = useSearchParams();
  const initialTab = searchParams.get("tab") === "cells" ? "cells" : "parishes";

  const [activeTab, setActiveTab] = useState<"parishes" | "cells">(initialTab);
  const [query, setQuery] = useState("");
  const [selectedProvince, setSelectedProvince] = useState("ALL");
  const [selectedZone, setSelectedZone] = useState("ALL");
  const [filterOpen, setFilterOpen] = useState(false);
  const [drawerStep, setDrawerStep] = useState<"province" | "zone">("province");
  const [drawerQuery, setDrawerQuery] = useState("");
  const [drawerLimit, setDrawerLimit] = useState(40);
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [locating, setLocating] = useState(false);
  const [geoError, setGeoError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [homeParishSlug, setHomeParishSlug] = useState<string | null>(null);
  const [homeParishName, setHomeParishName] = useState<string | null>(null);

  useEffect(() => {
    const tabParam = searchParams.get("tab");
    if (tabParam === "cells" || tabParam === "parishes") {
      setActiveTab(tabParam);
      setPage(1);
    }
  }, [searchParams]);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(HOME_PARISH_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as StoredHomeParish;
      if (parsed?.slug) {
        setHomeParishSlug(parsed.slug);
        setHomeParishName(parsed.name);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const provinces = useMemo(
    () => Array.from(new Set(parishes.map((p) => p.province))).sort(),
    [parishes]
  );

  const zones = useMemo(() => {
    const base =
      selectedProvince === "ALL"
        ? parishes
        : parishes.filter((p) => p.province === selectedProvince);
    return Array.from(new Set(base.map((p) => p.zone))).sort();
  }, [parishes, selectedProvince]);

  const provinceCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of parishes) {
      counts.set(p.province, (counts.get(p.province) ?? 0) + 1);
    }
    return counts;
  }, [parishes]);

  const zoneCounts = useMemo(() => {
    const counts = new Map<string, number>();
    const base =
      selectedProvince === "ALL"
        ? parishes
        : parishes.filter((p) => p.province === selectedProvince);
    for (const p of base) {
      counts.set(p.zone, (counts.get(p.zone) ?? 0) + 1);
    }
    return counts;
  }, [parishes, selectedProvince]);

  const provinceOptions = useMemo(
    () => [
      { value: "ALL", label: "All Provinces", count: parishes.length },
      ...provinces.map((prov) => ({
        value: prov,
        label: prov,
        count: provinceCounts.get(prov) ?? 0,
      })),
    ],
    [provinces, parishes.length, provinceCounts]
  );

  const zoneOptions = useMemo(() => {
    const totalInScope =
      selectedProvince === "ALL"
        ? parishes.length
        : (provinceCounts.get(selectedProvince) ?? 0);
    return [
      { value: "ALL", label: "All Zones / Divisions", count: totalInScope },
      ...zones.map((z) => ({
        value: z,
        label: z,
        count: zoneCounts.get(z) ?? 0,
      })),
    ];
  }, [zones, selectedProvince, parishes.length, provinceCounts, zoneCounts]);

  const filteredDrawerOptions = useMemo(() => {
    const source = drawerStep === "province" ? provinceOptions : zoneOptions;
    const q = drawerQuery.trim().toLowerCase();
    if (!q) return source;
    return source.filter(
      (opt) => opt.value === "ALL" || opt.label.toLowerCase().includes(q)
    );
  }, [drawerStep, provinceOptions, zoneOptions, drawerQuery]);

  const visibleDrawerOptions = useMemo(
    () => filteredDrawerOptions.slice(0, drawerLimit),
    [filteredDrawerOptions, drawerLimit]
  );

  const filteredParishes = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = parishes
      .filter((p) => {
        if (selectedProvince !== "ALL" && p.province !== selectedProvince) {
          return false;
        }
        if (selectedZone !== "ALL" && p.zone !== selectedZone) {
          return false;
        }
        if (!q) return true;
        return (
          p.name.toLowerCase().includes(q) ||
          p.province.toLowerCase().includes(q) ||
          p.zone.toLowerCase().includes(q) ||
          p.area.toLowerCase().includes(q) ||
          p.city.toLowerCase().includes(q) ||
          p.state.toLowerCase().includes(q) ||
          p.address.toLowerCase().includes(q) ||
          p.pastorName.toLowerCase().includes(q)
        );
      })
      .map((p) => ({
        ...p,
        distanceKm:
          userCoords && p.latitude != null && p.longitude != null
            ? haversineDistanceKm(userCoords.lat, userCoords.lng, p.latitude, p.longitude)
            : null,
      }));

    if (userCoords) {
      list.sort(
        (a, b) =>
          (a.distanceKm ?? Number.POSITIVE_INFINITY) -
          (b.distanceKm ?? Number.POSITIVE_INFINITY)
      );
    }
    return list;
  }, [parishes, query, selectedProvince, selectedZone, userCoords]);

  const filteredCells = useMemo(() => {
    const q = query.trim().toLowerCase();
    const parishMap = new Map(parishes.map((p) => [p.slug, p]));
    const list = houseFellowships
      .filter((cell) => {
        const parent = parishMap.get(cell.parishSlug);
        if (selectedProvince !== "ALL" && parent?.province !== selectedProvince) {
          return false;
        }
        if (selectedZone !== "ALL" && parent?.zone !== selectedZone) {
          return false;
        }
        if (!q) return true;
        return (
          cell.centerName.toLowerCase().includes(q) ||
          cell.area.toLowerCase().includes(q) ||
          cell.address.toLowerCase().includes(q) ||
          cell.hostName.toLowerCase().includes(q) ||
          cell.leaderPhone.toLowerCase().includes(q) ||
          (cell.parishName ?? "").toLowerCase().includes(q) ||
          (parent?.city ?? "").toLowerCase().includes(q) ||
          (parent?.state ?? "").toLowerCase().includes(q) ||
          (parent?.zone ?? "").toLowerCase().includes(q) ||
          (parent?.province ?? "").toLowerCase().includes(q)
        );
      })
      .map((cell) => {
        const parent = parishMap.get(cell.parishSlug);
        const lat = cell.latitude ?? parent?.latitude ?? null;
        const lng = cell.longitude ?? parent?.longitude ?? null;
        return {
          ...cell,
          distanceKm:
            userCoords && lat != null && lng != null
              ? haversineDistanceKm(userCoords.lat, userCoords.lng, lat, lng)
              : null,
        };
      });

    if (userCoords) {
      list.sort(
        (a, b) =>
          (a.distanceKm ?? Number.POSITIVE_INFINITY) -
          (b.distanceKm ?? Number.POSITIVE_INFINITY)
      );
    }
    return list;
  }, [houseFellowships, parishes, query, selectedProvince, selectedZone, userCoords]);

  const activeTotal =
    activeTab === "parishes" ? filteredParishes.length : filteredCells.length;
  const totalPages = Math.max(1, Math.ceil(activeTotal / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);

  const pagedParishes = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredParishes.slice(start, start + PAGE_SIZE);
  }, [filteredParishes, safePage]);

  const pagedCells = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredCells.slice(start, start + PAGE_SIZE);
  }, [filteredCells, safePage]);

  function handleSetHomeParish(parish: ParishRecord) {
    const payload: StoredHomeParish = {
      slug: parish.slug,
      name: parish.name,
      province: parish.province,
      zone: parish.zone,
      area: parish.area,
      city: parish.city,
      address: parish.address,
      pastorName: parish.pastorName,
      pastorPhone: parish.pastorPhone,
      streamUrl: parish.streamUrl,
    };
    try {
      window.localStorage.setItem(HOME_PARISH_STORAGE_KEY, JSON.stringify(payload));
      window.dispatchEvent(new Event("rccg-home-parish-changed"));
    } catch {
      // ignore storage errors
    }
    setHomeParishSlug(parish.slug);
    setHomeParishName(parish.name);
  }

  function clearFilters() {
    setQuery("");
    setSelectedProvince("ALL");
    setSelectedZone("ALL");
    setPage(1);
  }

  async function fallbackToIpLocation() {
    try {
      const res = await fetch("https://ipwho.is/");
      if (!res.ok) throw new Error("IP lookup failed");
      const data = (await res.json()) as {
        success?: boolean;
        latitude?: number;
        longitude?: number;
      };
      if (
        data?.success !== false &&
        typeof data.latitude === "number" &&
        typeof data.longitude === "number"
      ) {
        setUserCoords({ lat: data.latitude, lng: data.longitude });
        setLocating(false);
        setPage(1);
        return;
      }
      throw new Error("Invalid coordinates");
    } catch {
      setLocating(false);
      setGeoError("Could not detect your location. Try searching your area or street.");
    }
  }

  function handleToggleNearMe() {
    setGeoError(null);
    if (userCoords) {
      setUserCoords(null);
      setPage(1);
      return;
    }
    setLocating(true);
    const canUseBrowserGps =
      typeof window !== "undefined" &&
      window.isSecureContext &&
      typeof navigator !== "undefined" &&
      "geolocation" in navigator;

    if (!canUseBrowserGps) {
      void fallbackToIpLocation();
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserCoords({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
        setLocating(false);
        setPage(1);
      },
      () => {
        void fallbackToIpLocation();
      },
      { enableHighAccuracy: false, timeout: 6000 }
    );
  }

  const hasFilters =
    query.trim() !== "" || selectedProvince !== "ALL" || selectedZone !== "ALL";

  const activeFilterCount =
    (selectedProvince !== "ALL" ? 1 : 0) + (selectedZone !== "ALL" ? 1 : 0);

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Home Parish Banner */}
      {homeParishSlug && homeParishName && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 text-sm text-amber-950">
            <Star className="w-4 h-4 text-amber-600 fill-amber-500 shrink-0" />
            <span>
              Your Home Parish:{" "}
              <strong className="font-semibold">{homeParishName}</strong>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href={`/parishes/${homeParishSlug}`}
              className="text-xs font-semibold text-[#111c30] bg-white border border-amber-300 hover:bg-amber-100 px-3 py-1.5 rounded-lg transition-colors"
            >
              Open Parish Page
            </Link>
            <Link
              href="/give"
              className="text-xs font-semibold text-white bg-[#111c30] hover:bg-[#1b2b48] px-3 py-1.5 rounded-lg transition-colors"
            >
              Give to Parish
            </Link>
          </div>
        </div>
      )}

      {/* Sticky Scalable Search & Filter Toolbar */}
      <div className="sticky top-14 z-30 -mx-4 md:mx-0 px-4 md:px-4 py-2.5 sm:py-3.5 bg-[var(--church-bg)]/95 backdrop-blur-md border-b md:border border-[var(--church-border)] md:rounded-[var(--church-radius)] space-y-2">
        <div className="flex items-center justify-between gap-1.5 sm:gap-2">
          {/* Mode Switcher */}
          <div className="inline-flex bg-[var(--church-secondary)] border border-[var(--church-border)] p-0.5 rounded-[var(--church-radius)] flex-1 sm:flex-initial min-w-0">
            <button
              type="button"
              onClick={() => {
                setActiveTab("parishes");
                setPage(1);
              }}
              className={`flex-1 sm:flex-initial h-8 inline-flex items-center justify-center gap-1 px-2 sm:px-3 rounded-[calc(var(--church-radius)-2px)] text-[11px] sm:text-xs font-semibold whitespace-nowrap transition-all ${
                activeTab === "parishes"
                  ? "bg-[var(--church-primary)] text-[var(--church-primary-fg)] shadow-xs"
                  : "text-[var(--church-muted)] hover:text-[var(--church-fg)]"
              }`}
            >
              <Building2 className="w-3.5 h-3.5 shrink-0" />
              <span>Parishes ({filteredParishes.length})</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab("cells");
                setPage(1);
              }}
              className={`flex-1 sm:flex-initial h-8 inline-flex items-center justify-center gap-1 px-2 sm:px-3 rounded-[calc(var(--church-radius)-2px)] text-[11px] sm:text-xs font-semibold whitespace-nowrap transition-all ${
                activeTab === "cells"
                  ? "bg-[var(--church-primary)] text-[var(--church-primary-fg)] shadow-xs"
                  : "text-[var(--church-muted)] hover:text-[var(--church-fg)]"
              }`}
            >
              <Home className="w-3.5 h-3.5 shrink-0" />
              <span>Home Cells ({filteredCells.length})</span>
            </button>
          </div>

          {/* Near Me GPS Toggle */}
          <button
            type="button"
            onClick={handleToggleNearMe}
            disabled={locating}
            aria-pressed={Boolean(userCoords)}
            title="Find parishes or home cells nearest to your current location"
            className={`h-9 inline-flex items-center justify-center gap-1 px-2.5 sm:px-3 rounded-[var(--church-radius)] border text-[11px] sm:text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
              userCoords
                ? "bg-emerald-600 text-white border-emerald-600"
                : "bg-[var(--church-surface)] text-[var(--church-fg)] border-[var(--church-border)] hover:bg-[var(--church-secondary)]"
            }`}
          >
            <LocateFixed className={`w-3.5 h-3.5 shrink-0 ${locating ? "animate-pulse" : ""}`} />
            <span>{locating ? "Locating..." : userCoords ? "Nearest" : "Near Me"}</span>
          </button>
        </div>

        {geoError && (
          <p role="alert" className="text-[11px] text-red-600 font-medium">
            {geoError}
          </p>
        )}

        {/* Row 2: Search Box with Embedded Province & Division Modal Trigger */}
        <div className="church-input !p-0 !min-h-[40px] sm:!min-h-[42px] flex items-center bg-[var(--church-surface)] focus-within:border-[var(--church-primary)] focus-within:ring-2 focus-within:ring-[var(--church-primary)]/15 transition-all">
          <div className="relative flex-1 min-w-0">
            <Search
              className="w-4 h-4 text-[var(--church-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder={
                activeTab === "parishes"
                  ? "Search parish, street, area, or pastor..."
                  : "Search street, household, area, or phone..."
              }
              className="w-full h-10 pl-9 pr-8 bg-transparent text-xs sm:text-sm focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setPage(1);
                }}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 text-[var(--church-muted)] hover:text-[var(--church-fg)]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              setDrawerStep(selectedProvince !== "ALL" ? "zone" : "province");
              setDrawerQuery("");
              setDrawerLimit(40);
              setFilterOpen(true);
            }}
            aria-label="Filter by Province and Zone"
            className={`mr-1.5 px-2.5 sm:px-3 py-1.5 rounded-[calc(var(--church-radius)-2px)] text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 border transition-colors ${
              activeFilterCount > 0
                ? "bg-[var(--church-primary)] text-[var(--church-primary-fg)] border-[var(--church-primary)]"
                : "bg-[var(--church-secondary)]/70 text-[var(--church-fg)] border-[var(--church-border)] hover:bg-[var(--church-secondary)]"
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="max-w-[110px] sm:max-w-[180px] truncate">
              {selectedZone !== "ALL"
                ? selectedZone
                : selectedProvince !== "ALL"
                  ? selectedProvince
                  : "Province"}
            </span>
            {activeFilterCount > 0 && (
              <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-[var(--church-accent)] text-white text-[10px] font-bold">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Right-Side Full-Height Scalable Province & Division Drawer */}
      {filterOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-[1px]"
            role="dialog"
            aria-modal="true"
            aria-labelledby="parish-filter-title"
            onClick={(e) => {
              if (e.target === e.currentTarget) setFilterOpen(false);
            }}
          >
            <div className="h-full w-full sm:w-[min(28rem,92vw)] bg-[var(--church-surface)] text-[var(--church-fg)] sm:border-l border-[var(--church-border)] shadow-2xl flex flex-col">
              {/* Drawer Header */}
              <div className="px-4 py-2.5 border-b border-[var(--church-border)] flex items-center justify-between gap-3 shrink-0">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-7 h-7 rounded-lg bg-[var(--church-secondary)] flex items-center justify-center shrink-0">
                    <SlidersHorizontal
                      className="w-3.5 h-3.5 text-[var(--church-accent)]"
                      aria-hidden="true"
                    />
                  </span>
                  <div className="min-w-0">
                    <h2
                      id="parish-filter-title"
                      className="font-heading text-base font-bold leading-tight truncate"
                    >
                      {drawerStep === "province"
                        ? "Select Province"
                        : selectedProvince}
                    </h2>
                    <p className="text-[11px] text-[var(--church-muted)]">
                      {drawerStep === "province"
                        ? `${provinces.length} provinces · Tap one to view its zones`
                        : `${zones.length} zones / divisions in this province`}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {activeFilterCount > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        clearFilters();
                        setDrawerStep("province");
                        setDrawerQuery("");
                        setDrawerLimit(40);
                      }}
                      className="text-xs font-semibold text-[var(--church-accent)] hover:underline px-1.5"
                    >
                      Reset
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setFilterOpen(false)}
                    aria-label="Close filter drawer"
                    className="w-8 h-8 rounded-lg border border-[var(--church-border)] inline-flex items-center justify-center hover:bg-[var(--church-secondary)]"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* Sticky Parent Back Bar + Search inside Drawer */}
              <div className="px-4 py-2.5 border-b border-[var(--church-border)] space-y-2 bg-[var(--church-secondary)]/30 shrink-0">
                {drawerStep === "zone" && (
                  <button
                    type="button"
                    onClick={() => {
                      setDrawerStep("province");
                      setDrawerQuery("");
                      setDrawerLimit(40);
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--church-primary)] hover:underline"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                    All Provinces
                  </button>
                )}

                <div className="church-input !p-0 !min-h-[38px] flex items-center bg-[var(--church-surface)] focus-within:border-[var(--church-primary)] focus-within:ring-2 focus-within:ring-[var(--church-primary)]/15 transition-all">
                  <div className="relative flex-1 min-w-0">
                    <Search
                      className="w-3.5 h-3.5 text-[var(--church-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={drawerQuery}
                      onChange={(e) => {
                        setDrawerQuery(e.target.value);
                        setDrawerLimit(40);
                      }}
                      placeholder={
                        drawerStep === "province"
                          ? "Search provinces..."
                          : `Search zones in ${selectedProvince}...`
                      }
                      className="w-full py-1.5 pl-8 pr-8 bg-transparent text-xs sm:text-sm focus:outline-none"
                    />
                    {drawerQuery && (
                      <button
                        type="button"
                        onClick={() => {
                          setDrawerQuery("");
                          setDrawerLimit(40);
                        }}
                        aria-label="Clear filter search"
                        className="absolute right-2 top-1/2 -translate-y-1/2 text-[var(--church-muted)] hover:text-[var(--church-fg)]"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Dense Scalable Options List */}
              <div className="flex-1 overflow-y-auto divide-y divide-[var(--church-border)]">
                {visibleDrawerOptions.length === 0 ? (
                  <div className="p-6 text-center text-xs text-[var(--church-muted)]">
                    No matching {drawerStep === "province" ? "provinces" : "zones"} found.
                  </div>
                ) : (
                  visibleDrawerOptions.map((opt) => {
                    const active =
                      drawerStep === "province"
                        ? selectedProvince === opt.value
                        : selectedZone === opt.value;
                    const displayLabel =
                      drawerStep === "zone" && opt.value === "ALL" && selectedProvince !== "ALL"
                        ? `All Zones in ${selectedProvince}`
                        : opt.label;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => {
                          if (drawerStep === "province") {
                            setSelectedProvince(opt.value);
                            setSelectedZone("ALL");
                            setPage(1);
                            if (opt.value === "ALL") {
                              setFilterOpen(false);
                            } else {
                              setDrawerStep("zone");
                              setDrawerQuery("");
                              setDrawerLimit(40);
                            }
                          } else {
                            setSelectedZone(opt.value);
                            setPage(1);
                            setFilterOpen(false);
                          }
                        }}
                        className={`w-full text-left px-4 py-2.5 text-xs sm:text-sm flex items-center justify-between gap-2 transition-colors ${
                          active
                            ? "bg-[var(--church-primary)]/10 text-[var(--church-primary)] font-semibold"
                            : "hover:bg-[var(--church-secondary)]/40"
                        }`}
                      >
                        <span className="truncate">{displayLabel}</span>
                        <span className="inline-flex items-center gap-1.5 shrink-0">
                          <span className="text-[11px] text-[var(--church-muted)] tabular-nums">
                            {opt.count}
                          </span>
                          {drawerStep === "province" && opt.value !== "ALL" ? (
                            <ChevronRight
                              className="w-4 h-4 text-[var(--church-muted)]"
                              aria-hidden="true"
                            />
                          ) : active ? (
                            <CheckCircle2
                              className="w-4 h-4 text-[var(--church-primary)]"
                              aria-hidden="true"
                            />
                          ) : null}
                        </span>
                      </button>
                    );
                  })
                )}

                {filteredDrawerOptions.length > drawerLimit && (
                  <div className="p-3 text-center">
                    <button
                      type="button"
                      onClick={() => setDrawerLimit((prev) => prev + 40)}
                      className="text-xs font-semibold text-[var(--church-primary)] hover:underline"
                    >
                      Show more (+{filteredDrawerOptions.length - drawerLimit} remaining)
                    </button>
                  </div>
                )}
              </div>

              {/* Drawer Footer */}
              <div className="px-4 py-3 border-t border-[var(--church-border)] bg-[var(--church-surface)] shrink-0">
                <button
                  type="button"
                  onClick={() => setFilterOpen(false)}
                  className="church-btn-primary w-full py-2.5 rounded-[var(--church-radius)] text-xs font-semibold"
                >
                  Show {activeTotal} {activeTab === "parishes" ? "Parishes" : "Home Cells"}
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* Results */}
      {activeTab === "parishes" ? (
        pagedParishes.length === 0 ? (
          <div className="church-card p-8 text-center space-y-2.5">
            <Building2 className="w-7 h-7 text-[var(--church-muted)] mx-auto opacity-50" />
            <p className="text-sm font-medium">
              No parishes match your current search or Province/Zone filter.
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="text-xs font-semibold text-[var(--church-accent)] hover:underline"
            >
              Show all parishes
            </button>
          </div>
        ) : (
          <>
            {/* Mobile Compact Full-Width List */}
            <div className="md:hidden church-card divide-y divide-[var(--church-border)] overflow-hidden">
              {pagedParishes.map((parish) => {
                const isHome = homeParishSlug === parish.slug;
                return (
                  <div
                    key={parish.slug}
                    className={`p-3 space-y-1.5 ${
                      isHome ? "bg-[var(--church-accent)]/8" : ""
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={`/parishes/${parish.slug}`}
                        className="text-sm font-bold text-[var(--church-fg)] hover:text-[var(--church-accent)] leading-snug"
                      >
                        {parish.name}
                      </Link>
                      {parish.distanceKm != null && (
                        <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-800 shrink-0">
                          {parish.distanceKm < 1
                            ? `${Math.round(parish.distanceKm * 1000)}m`
                            : `${parish.distanceKm.toFixed(1)} km`}
                        </span>
                      )}
                    </div>

                    <p className="text-[11px] text-[var(--church-muted)] leading-snug">
                      {parish.province} · {parish.zone}
                    </p>
                    <p className="text-[11px] text-[var(--church-fg)]/80 leading-snug">
                      {parish.address}
                    </p>

                    <div className="pt-1 flex items-center justify-between gap-2">
                      <span className="text-[11px] font-medium text-[var(--church-muted)]">
                        Sun: {parish.sundayServiceTime}
                      </span>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleSetHomeParish(parish)}
                          aria-label={isHome ? "My Home Parish" : `Set ${parish.name} as Home Parish`}
                          className={`h-7 px-2 rounded-md border text-[11px] font-semibold inline-flex items-center gap-1 transition-colors ${
                            isHome
                              ? "bg-[var(--church-accent)]/15 border-[var(--church-accent)] text-[var(--church-accent)]"
                              : "border-[var(--church-border)] text-[var(--church-muted)] hover:bg-[var(--church-secondary)]"
                          }`}
                        >
                          <Star className={`w-3 h-3 ${isHome ? "fill-current" : ""}`} />
                          {isHome ? "Home" : "Set"}
                        </button>
                        {parish.mapUrl && (
                          <a
                            href={parish.mapUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Directions to ${parish.name}`}
                            className="w-7 h-7 rounded-md border border-[var(--church-border)] text-[var(--church-muted)] hover:bg-[var(--church-secondary)] inline-flex items-center justify-center"
                          >
                            <Navigation className="w-3 h-3" />
                          </a>
                        )}
                        <Link
                          href={`/parishes/${parish.slug}`}
                          className="h-7 px-2.5 rounded-md bg-[var(--church-primary)] text-[var(--church-primary-fg)] text-[11px] font-semibold inline-flex items-center justify-center"
                        >
                          Open
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Tablet & Desktop Compact Grid */}
            <div className="hidden md:grid md:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {pagedParishes.map((parish) => {
                const isHome = homeParishSlug === parish.slug;
                return (
                  <article
                    key={parish.slug}
                    className={`church-card p-4 flex flex-col justify-between gap-3 transition-all ${
                      isHome
                        ? "border-[var(--church-accent)] ring-1 ring-[var(--church-accent)]/30"
                        : "hover:border-[var(--church-primary)]/30"
                    }`}
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[var(--church-primary)]/8 text-[var(--church-primary)]">
                            {parish.province}
                          </span>
                          {parish.isProvincialHq && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[var(--church-accent)]/15 text-[var(--church-accent)]">
                              HQ
                            </span>
                          )}
                          {parish.distanceKm != null && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-800">
                              <LocateFixed className="w-3 h-3" />
                              {parish.distanceKm < 1
                                ? `${Math.round(parish.distanceKm * 1000)}m`
                                : `${parish.distanceKm.toFixed(1)} km`}
                            </span>
                          )}
                        </div>
                        {isHome && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--church-accent)] shrink-0">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            My Parish
                          </span>
                        )}
                      </div>

                      <div>
                        <Link
                          href={`/parishes/${parish.slug}`}
                          className="text-sm font-bold hover:text-[var(--church-accent)] transition-colors line-clamp-1"
                        >
                          {parish.name}
                        </Link>
                        <p className="text-[11px] text-[var(--church-muted)] truncate">
                          {parish.zone} · {parish.area}
                        </p>
                      </div>

                      <div className="space-y-1 text-xs text-[var(--church-muted)] pt-0.5">
                        <p className="flex items-start gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-[var(--church-accent)] shrink-0 mt-0.5" />
                          <span className="line-clamp-1">{parish.address}</span>
                        </p>
                        <p className="flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-[var(--church-accent)] shrink-0" />
                          <span className="truncate">Sun: {parish.sundayServiceTime}</span>
                        </p>
                      </div>
                    </div>

                    <div className="pt-2.5 border-t border-[var(--church-border)] flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleSetHomeParish(parish)}
                        className={`flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                          isHome
                            ? "bg-[var(--church-accent)]/15 text-[var(--church-accent)]"
                            : "bg-[var(--church-secondary)] hover:bg-[var(--church-accent)]/10 text-[var(--church-fg)]"
                        }`}
                      >
                        <Star className={`w-3.5 h-3.5 ${isHome ? "fill-current" : ""}`} />
                        {isHome ? "Home Parish" : "Set Home"}
                      </button>

                      <Link
                        href={`/parishes/${parish.slug}`}
                        className="inline-flex items-center justify-center px-3 py-1.5 rounded-lg text-xs font-semibold bg-[var(--church-primary)] text-[var(--church-primary-fg)] transition-colors"
                      >
                        Details
                      </Link>

                      {parish.mapUrl && (
                        <a
                          href={parish.mapUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Directions to ${parish.name}`}
                          className="inline-flex items-center justify-center p-1.5 rounded-lg border border-[var(--church-border)] text-[var(--church-muted)] hover:bg-[var(--church-secondary)] transition-colors"
                        >
                          <Navigation className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </>
        )
      ) : pagedCells.length === 0 ? (
        <div className="church-card p-8 text-center space-y-2.5">
          <Home className="w-7 h-7 text-[var(--church-muted)] mx-auto opacity-50" />
          <p className="text-sm font-medium">
            No House Fellowship centers match your filter.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="text-xs font-semibold text-[var(--church-accent)] hover:underline"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <>
          {/* Mobile Compact Full-Width Home Cells List */}
          <div className="md:hidden church-card divide-y divide-[var(--church-border)] overflow-hidden">
            {pagedCells.map((cell) => (
              <div key={cell.id} className="p-3 space-y-1.5">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-sm font-bold text-[var(--church-fg)] leading-snug">
                    {cell.centerName}
                  </h3>
                  {cell.distanceKm != null && (
                    <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[10px] font-semibold bg-[var(--church-primary)]/10 text-[var(--church-primary)] shrink-0">
                      {cell.distanceKm < 1
                        ? `${Math.round(cell.distanceKm * 1000)}m`
                        : `${cell.distanceKm.toFixed(1)} km`}
                    </span>
                  )}
                </div>

                <p className="text-[11px] text-[var(--church-fg)]/80 leading-snug">
                  {cell.address}
                </p>
                <p className="text-[11px] text-[var(--church-muted)] leading-snug">
                  Host: {cell.hostName}
                </p>

                <div className="pt-1 flex items-center justify-between gap-2">
                  <span className="text-[11px] font-medium text-[var(--church-muted)]">
                    {cell.meetingDay} · {cell.meetingTime}
                  </span>
                  <div className="flex items-center gap-1 shrink-0">
                    <a
                      href={`tel:${cell.leaderPhone.replace(/\s+/g, "")}`}
                      aria-label={`Call ${cell.centerName} leader`}
                      className="h-7 px-2.5 rounded-md bg-[var(--church-primary)] text-[var(--church-primary-fg)] text-[11px] font-semibold inline-flex items-center gap-1"
                    >
                      <Phone className="w-3 h-3" />
                      Call
                    </a>
                    <Link
                      href={`/parishes/${cell.parishSlug}`}
                      className="h-7 px-2.5 rounded-md border border-[var(--church-border)] text-[11px] font-semibold text-[var(--church-fg)] inline-flex items-center"
                    >
                      Parish
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Tablet & Desktop Compact Grid */}
          <div className="hidden md:grid md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {pagedCells.map((cell) => (
              <article
                key={cell.id}
                className="church-card p-4 flex flex-col justify-between gap-3 hover:border-[var(--church-primary)]/30 transition-all"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-800">
                        {cell.area}
                      </span>
                      {cell.distanceKm != null && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[var(--church-primary)]/10 text-[var(--church-primary)]">
                          <LocateFixed className="w-3 h-3" />
                          {cell.distanceKm < 1
                            ? `${Math.round(cell.distanceKm * 1000)}m`
                            : `${cell.distanceKm.toFixed(1)} km`}
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] font-medium text-[var(--church-muted)] shrink-0">
                      {cell.meetingDay} · {cell.meetingTime}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-sm font-bold truncate">{cell.centerName}</h3>
                    {cell.parishName && (
                      <Link
                        href={`/parishes/${cell.parishSlug}`}
                        className="text-[11px] text-[var(--church-accent)] hover:underline truncate block"
                      >
                        Under {cell.parishName}
                      </Link>
                    )}
                  </div>

                  <div className="space-y-1 text-xs text-[var(--church-muted)] pt-0.5">
                    <p className="flex items-start gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[var(--church-accent)] shrink-0 mt-0.5" />
                      <span className="line-clamp-1">{cell.address}</span>
                    </p>
                    <p className="flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-[var(--church-accent)] shrink-0" />
                      <span className="truncate">Host: {cell.hostName}</span>
                    </p>
                  </div>
                </div>

                <div className="pt-2.5 border-t border-[var(--church-border)] flex items-center gap-1.5">
                  <a
                    href={`tel:${cell.leaderPhone.replace(/\s+/g, "")}`}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[var(--church-primary)] text-[var(--church-primary-fg)] transition-colors"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    Call Leader
                  </a>
                  <Link
                    href={`/parishes/${cell.parishSlug}`}
                    className="inline-flex items-center justify-center px-3 py-1.5 rounded-lg text-xs font-semibold border border-[var(--church-border)] hover:bg-[var(--church-secondary)] transition-colors"
                  >
                    Host Parish
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </>
      )}

      {activeTotal > PAGE_SIZE && (
        <Pagination
          currentPage={safePage}
          totalItems={activeTotal}
          pageSize={PAGE_SIZE}
          onPageChange={setPage}
        />
      )}
    </div>
  );
}
