import { NextResponse } from "next/server";
import { getHouseFellowships, getPublishedParishes } from "@/lib/parishes";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const tab = searchParams.get("tab") === "cells" ? "cells" : "parishes";
    const province = searchParams.get("province")?.trim() || "";
    const zone = searchParams.get("zone")?.trim() || "";
    const q = searchParams.get("q")?.trim().toLowerCase() || "";

    const [parishes, houseFellowships] = await Promise.all([
      getPublishedParishes(),
      getHouseFellowships(),
    ]);

    const filteredParishes = parishes.filter((p) => {
      if (province && p.province !== province) return false;
      if (zone && p.zone !== zone) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.province.toLowerCase().includes(q) ||
        p.zone.toLowerCase().includes(q) ||
        p.area.toLowerCase().includes(q) ||
        p.city.toLowerCase().includes(q) ||
        p.address.toLowerCase().includes(q) ||
        p.pastorName.toLowerCase().includes(q)
      );
    });

    if (tab === "cells") {
      const parishBySlug = new Map(parishes.map((p) => [p.slug, p]));
      const filteredCells = houseFellowships.filter((cell) => {
        const parent = parishBySlug.get(cell.parishSlug);
        if (province && parent?.province !== province) return false;
        if (zone && parent?.zone !== zone) return false;
        if (!q) return true;
        return (
          cell.centerName.toLowerCase().includes(q) ||
          cell.area.toLowerCase().includes(q) ||
          cell.address.toLowerCase().includes(q) ||
          cell.hostName.toLowerCase().includes(q) ||
          cell.leaderPhone.toLowerCase().includes(q) ||
          (cell.parishName ?? "").toLowerCase().includes(q)
        );
      });
      return NextResponse.json({ houseFellowships: filteredCells });
    }

    return NextResponse.json({
      parishes: filteredParishes,
      houseFellowships,
    });
  } catch (error) {
    console.error("GET /api/parishes error:", error);
    return NextResponse.json(
      { error: "Unable to load parishes." },
      { status: 500 }
    );
  }
}
