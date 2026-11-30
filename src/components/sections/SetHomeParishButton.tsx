"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Star } from "lucide-react";
import {
  HOME_PARISH_STORAGE_KEY,
  type ParishRecord,
  type StoredHomeParish,
} from "@/lib/parishes-data";

export function SetHomeParishButton({ parish }: { parish: ParishRecord }) {
  const [isHome, setIsHome] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(HOME_PARISH_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as StoredHomeParish;
      setIsHome(parsed?.slug === parish.slug);
    } catch {
      // ignore storage errors
    }
  }, [parish.slug]);

  function handleSelect() {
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
      window.localStorage.setItem(
        HOME_PARISH_STORAGE_KEY,
        JSON.stringify(payload)
      );
      window.dispatchEvent(new Event("rccg-home-parish-changed"));
    } catch {
      // ignore storage errors
    }
    setIsHome(true);
  }

  return (
    <button
      type="button"
      onClick={handleSelect}
      className={`inline-flex items-center justify-center gap-2 px-4 py-2 rounded-[var(--church-radius)] text-xs font-bold transition-all shrink-0 ${
        isHome
          ? "bg-[var(--church-accent)] text-white"
          : "church-btn-primary"
      }`}
    >
      {isHome ? (
        <>
          <CheckCircle2 className="w-4 h-4" />
          My Home Parish
        </>
      ) : (
        <>
          <Star className="w-4 h-4" />
          Set as My Home Parish
        </>
      )}
    </button>
  );
}
