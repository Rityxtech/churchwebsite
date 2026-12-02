import { NextResponse } from "next/server";
import { getPublishedSermons } from "@/lib/data";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const q = searchParams.get("q")?.trim().toLowerCase() || "";
    const series = searchParams.get("series")?.trim() || "";

    const sermons = await getPublishedSermons();
    const filtered = sermons.filter((s) => {
      if (series && s.series !== series) return false;
      if (!q) return true;
      return (
        s.title.toLowerCase().includes(q) ||
        s.preacher.toLowerCase().includes(q) ||
        (s.series ?? "").toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q)
      );
    });

    return NextResponse.json({ sermons: filtered });
  } catch (error) {
    console.error("GET /api/sermons error:", error);
    return NextResponse.json(
      { error: "Unable to load sermons." },
      { status: 500 }
    );
  }
}
