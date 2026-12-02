import { cacheLife } from "next/cache";
import { asc, eq } from "drizzle-orm";
import { getDb, hasDatabaseConfigured } from "@/db";
import { houseFellowships, parishes } from "@/db/schema";
import {
  DEMO_HOUSE_FELLOWSHIPS,
  DEMO_PARISHES,
  type HouseFellowshipRecord,
  type ParishRecord,
} from "@/lib/parishes-data";

export * from "@/lib/parishes-data";

export async function getPublishedParishes(): Promise<ParishRecord[]> {
  "use cache";
  cacheLife("minutes");
  if (!hasDatabaseConfigured()) {
    return DEMO_PARISHES;
  }
  try {
    const db = getDb();
    const rows = await db
      .select()
      .from(parishes)
      .where(eq(parishes.isPublished, true))
      .orderBy(asc(parishes.province), asc(parishes.name));

    if (rows.length > 0) {
      return rows.map((row) => ({
        id: row.id,
        slug: row.slug,
        name: row.name,
        province: row.province,
        zone: row.zone,
        area: row.area,
        city: row.city,
        state: row.state,
        address: row.address,
        pastorName: row.pastorName,
        pastorPhone: row.pastorPhone,
        whatsappNumber: row.whatsappNumber,
        sundayServiceTime: row.sundayServiceTime,
        midweekServiceTime: row.midweekServiceTime,
        streamUrl: row.streamUrl,
        mapUrl: row.mapUrl,
        latitude: row.latitude,
        longitude: row.longitude,
        isProvincialHq: row.isProvincialHq,
      }));
    }
  } catch {
    // Table not migrated yet; return curated RCCG directory
  }
  return DEMO_PARISHES;
}

export async function getParishBySlug(slug: string): Promise<ParishRecord | null> {
  const all = await getPublishedParishes();
  return all.find((p) => p.slug === slug) ?? null;
}

export async function getHouseFellowships(): Promise<HouseFellowshipRecord[]> {
  "use cache";
  cacheLife("minutes");
  if (!hasDatabaseConfigured()) {
    return DEMO_HOUSE_FELLOWSHIPS;
  }
  try {
    const db = getDb();
    const rows = await db
      .select()
      .from(houseFellowships)
      .where(eq(houseFellowships.isActive, true))
      .orderBy(asc(houseFellowships.area), asc(houseFellowships.centerName));

    if (rows.length > 0) {
      const parishList = await getPublishedParishes();
      const parishBySlug = new Map(parishList.map((p) => [p.slug, p.name]));
      return rows.map((row) => ({
        id: row.id,
        parishSlug: row.parishSlug,
        parishName: parishBySlug.get(row.parishSlug) ?? row.parishSlug,
        centerName: row.centerName,
        area: row.area,
        address: row.address,
        hostName: row.hostName,
        leaderPhone: row.leaderPhone,
        meetingDay: row.meetingDay,
        meetingTime: row.meetingTime,
        latitude: row.latitude,
        longitude: row.longitude,
      }));
    }
  } catch {
    // Fallback to curated demo centers
  }
  return DEMO_HOUSE_FELLOWSHIPS;
}

export async function getHouseFellowshipsByParish(
  parishSlug: string
): Promise<HouseFellowshipRecord[]> {
  const all = await getHouseFellowships();
  return all.filter((cell) => cell.parishSlug === parishSlug);
}
