import { desc, eq } from "drizzle-orm";
import { getDb, hasDatabaseConfigured } from "@/db";
import {
  bankAccounts,
  churchServices,
  mediaItems,
  messages,
  sermons,
} from "@/db/schema";

export interface SermonRecord {
  id: number;
  title: string;
  preacher: string;
  series: string | null;
  description: string;
  videoUrl: string | null;
  audioUrl: string | null;
  thumbnailUrl: string | null;
  notesUrl: string | null;
  preachedAt: Date;
}

export interface ServiceRecord {
  id: number;
  name: string;
  dayOfWeek: string;
  timeRange: string;
  location: string;
  description: string;
  isSpecialEvent: boolean;
  eventDate: Date | null;
}

export interface MessageRecord {
  id: number;
  title: string;
  author: string;
  body: string;
  category: "announcement" | "devotional" | "pastoral_letter";
  coverImage: string | null;
  createdAt: Date;
}

export interface MediaRecord {
  id: number;
  title: string;
  mediaType: "image" | "video";
  url: string;
  caption: string | null;
  album: string | null;
}

export interface BankAccountRecord {
  id: number;
  bankName: string;
  accountName: string;
  accountNumber: string;
  currency: string;
  purpose: string;
  sortCodeOrSwift: string | null;
}

const DEMO_SERMONS: SermonRecord[] = [
  {
    id: 1,
    title: "Walking in Unshakeable Grace",
    preacher: "Pastor David Adeyemi",
    series: "Foundations of Faith",
    description:
      "Discover how the grace of God empowers everyday believers to live with courage, peace, and purpose in uncertain times.",
    videoUrl: "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4",
    audioUrl: null,
    thumbnailUrl: "https://images.unsplash.com/photo-1438232992991-995b7058bbb3?auto=format&fit=crop&w=900&q=80",
    notesUrl: null,
    preachedAt: new Date("2026-11-22T10:00:00Z"),
  },
  {
    id: 2,
    title: "The Power of a Praying Church",
    preacher: "Pastor Grace Adeyemi",
    series: "Upper Room Encounters",
    description:
      "A practical audio teaching on corporate prayer, intercession, and watching God answer when His people unite in one accord.",
    videoUrl: null,
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    thumbnailUrl: "https://images.unsplash.com/photo-1507692049790-de58290a4334?auto=format&fit=crop&w=900&q=80",
    notesUrl: null,
    preachedAt: new Date("2026-11-15T10:00:00Z"),
  },
  {
    id: 3,
    title: "Generous Hearts, Abundant Harvest",
    preacher: "Pastor David Adeyemi",
    series: "Kingdom Stewardship",
    description:
      "Read this week's pastoral study guide on biblical stewardship, cheerful giving, and advancing God's work in our city.",
    videoUrl: null,
    audioUrl: null,
    thumbnailUrl: "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?auto=format&fit=crop&w=900&q=80",
    notesUrl: "/messages",
    preachedAt: new Date("2026-11-08T10:00:00Z"),
  },
  {
    id: 4,
    title: "Building Strong Christian Homes",
    preacher: "Pastor Grace Adeyemi",
    series: "Family & Covenant",
    description:
      "Biblical wisdom for marriage, parenting, and cultivating an atmosphere of love and faith at home.",
    videoUrl: "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4",
    audioUrl: null,
    thumbnailUrl: "https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&w=900&q=80",
    notesUrl: null,
    preachedAt: new Date("2026-11-01T10:00:00Z"),
  },
  {
    id: 5,
    title: "Living as Salt and Light",
    preacher: "Pastor David Adeyemi",
    series: "Kingdom Influence",
    description:
      "Bringing Christ-like integrity, excellence, and compassion into your workplace and neighborhood.",
    videoUrl: "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4",
    audioUrl: null,
    thumbnailUrl: "https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=900&q=80",
    notesUrl: null,
    preachedAt: new Date("2026-10-25T10:00:00Z"),
  },
  {
    id: 6,
    title: "Anchored in Hope",
    preacher: "Pastor Samuel Okafor",
    series: "Psalms of Ascent",
    description:
      "Finding unshakeable peace and joy in God's promises during seasons of transition.",
    videoUrl: "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4",
    audioUrl: null,
    thumbnailUrl: "https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?auto=format&fit=crop&w=900&q=80",
    notesUrl: null,
    preachedAt: new Date("2026-10-18T10:00:00Z"),
  },
  {
    id: 7,
    title: "Hearing God's Voice Clearly",
    preacher: "Pastor Grace Adeyemi",
    series: "Spirit-Led Living",
    description:
      "An intimate audio session on discernment, stillness, and walking daily with the Holy Spirit.",
    videoUrl: null,
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
    thumbnailUrl: "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?auto=format&fit=crop&w=900&q=80",
    notesUrl: null,
    preachedAt: new Date("2026-10-11T10:00:00Z"),
  },
  {
    id: 8,
    title: "Midweek Communion Meditation",
    preacher: "Pastor David Adeyemi",
    series: "Upper Room Encounters",
    description:
      "Reflective audio worship and communion teaching from our Wednesday evening gathering.",
    videoUrl: null,
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
    thumbnailUrl: "https://images.unsplash.com/photo-1438232992991-995b7058bbb3?auto=format&fit=crop&w=900&q=80",
    notesUrl: null,
    preachedAt: new Date("2026-10-04T10:00:00Z"),
  },
  {
    id: 9,
    title: "Overcoming Fear With Faith",
    preacher: "Pastor Samuel Okafor",
    series: "Foundations of Faith",
    description:
      "Audio encouragement on standing firm in Scripture when anxiety knocks at the door.",
    videoUrl: null,
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3",
    thumbnailUrl: "https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&w=900&q=80",
    notesUrl: null,
    preachedAt: new Date("2026-09-27T10:00:00Z"),
  },
  {
    id: 10,
    title: "7-Day Fasting & Prayer Guide",
    preacher: "Pastoral Office",
    series: "Church Devotional",
    description:
      "Daily Scripture readings, prayer points, and reflection questions for our church-wide prayer week.",
    videoUrl: null,
    audioUrl: null,
    thumbnailUrl: "https://images.unsplash.com/photo-1507692049790-de58290a4334?auto=format&fit=crop&w=900&q=80",
    notesUrl: "/messages",
    preachedAt: new Date("2026-09-20T10:00:00Z"),
  },
  {
    id: 11,
    title: "The Heart of a Servant Leader",
    preacher: "Pastor Grace Adeyemi",
    series: "Leadership Notes",
    description:
      "Written study notes for ministry workers and life group leaders on humility and faithfulness.",
    videoUrl: null,
    audioUrl: null,
    thumbnailUrl: "https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?auto=format&fit=crop&w=900&q=80",
    notesUrl: "/messages",
    preachedAt: new Date("2026-09-13T10:00:00Z"),
  },
  {
    id: 12,
    title: "Discipleship Foundations: Week 1",
    preacher: "Pastor David Adeyemi",
    series: "New Believers",
    description:
      "A clear, practical written guide on salvation, baptism, daily Bible reading, and church family.",
    videoUrl: null,
    audioUrl: null,
    thumbnailUrl: "https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=900&q=80",
    notesUrl: "/messages",
    preachedAt: new Date("2026-09-06T10:00:00Z"),
  },
];

const DEMO_SERVICES: ServiceRecord[] = [
  {
    id: 1,
    name: "Sunday Morning Service",
    dayOfWeek: "Sundays",
    timeRange: "8:00 AM – 9:45 AM",
    location: "Main Sanctuary & YouTube Live",
    description: "Worship, communion, and the Word.",
    isSpecialEvent: false,
    eventDate: null,
  },
  {
    id: 2,
    name: "Sunday Family Worship",
    dayOfWeek: "Sundays",
    timeRange: "10:30 AM – 12:30 PM",
    location: "Main Sanctuary & Children's Church",
    description: "Family worship with Kids & Teens Church.",
    isSpecialEvent: false,
    eventDate: null,
  },
  {
    id: 3,
    name: "Midweek Word & Prayer",
    dayOfWeek: "Wednesdays",
    timeRange: "6:00 PM – 7:30 PM",
    location: "Fellowship Hall & Online",
    description: "Bible study and midweek prayer gathering.",
    isSpecialEvent: false,
    eventDate: null,
  },
  {
    id: 4,
    name: "Friday Night Encounter",
    dayOfWeek: "Fridays",
    timeRange: "7:00 PM – 9:00 PM",
    location: "Main Sanctuary",
    description: "Worship, healing prayer, and ministry.",
    isSpecialEvent: false,
    eventDate: null,
  },
  {
    id: 5,
    name: "NextGen Youth & Young Adults",
    dayOfWeek: "Saturdays",
    timeRange: "4:00 PM – 6:00 PM",
    location: "Youth Auditorium",
    description: "Fellowship, Q&A, and leadership growth.",
    isSpecialEvent: true,
    eventDate: null,
  },
  {
    id: 6,
    name: "Christmas Carol & Candlelight Night",
    dayOfWeek: "Sunday, Dec 20",
    timeRange: "5:00 PM – 7:30 PM",
    location: "Main Sanctuary",
    description: "An evening of carols, scripture, and candlelight worship.",
    isSpecialEvent: true,
    eventDate: new Date("2026-12-20T17:00:00Z"),
  },
  {
    id: 7,
    name: "Annual Thanksgiving & Harvest Sunday",
    dayOfWeek: "Sunday, Oct 18",
    timeRange: "9:00 AM – 12:00 PM",
    location: "Main Sanctuary",
    description: "Celebrating God's faithfulness and harvest together.",
    isSpecialEvent: true,
    eventDate: new Date("2026-10-18T09:00:00Z"),
  },
];

const DEMO_MESSAGES: MessageRecord[] = [
  {
    id: 1,
    title: "Monthly Fasting & Prayer Week",
    author: "Pastoral Office",
    body: "Join us this Monday through Friday at 6:00 PM as we seek God together for our families, city, and upcoming outreach.",
    category: "announcement",
    coverImage: "https://images.unsplash.com/photo-1507692049790-de58290a4334?auto=format&fit=crop&w=900&q=80",
    createdAt: new Date("2026-11-24T09:00:00Z"),
  },
  {
    id: 2,
    title: "Daily Strength in Quiet Moments",
    author: "Pastor Grace Adeyemi",
    body: "Before the noise of the day begins, anchor your heart in Psalm 23. The Shepherd goes ahead of you and prepares a table.",
    category: "devotional",
    coverImage: "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?auto=format&fit=crop&w=900&q=80",
    createdAt: new Date("2026-11-21T07:00:00Z"),
  },
  {
    id: 3,
    title: "Welcome to Our New Season of Outreach",
    author: "Pastor David Adeyemi",
    body: "We are launching three new community care hubs this quarter. Sign up with the hospitality desk to serve with your gifts.",
    category: "pastoral_letter",
    coverImage: "https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?auto=format&fit=crop&w=900&q=80",
    createdAt: new Date("2026-11-18T12:00:00Z"),
  },
  {
    id: 4,
    title: "Workers & Volunteers Leadership Summit",
    author: "Pastoral Office",
    body: "All department heads, ushers, media crew, and choir members are invited to our quarterly equipping summit this Saturday at 10:00 AM.",
    category: "announcement",
    coverImage: null,
    createdAt: new Date("2026-11-14T09:00:00Z"),
  },
  {
    id: 5,
    title: "Standing Firm When Seasons Shift",
    author: "Pastor Grace Adeyemi",
    body: "God's faithfulness is not tied to changing circumstances. Root your expectations in His unchanging Word and watch Him make a way.",
    category: "devotional",
    coverImage: null,
    createdAt: new Date("2026-11-10T07:00:00Z"),
  },
];

const DEMO_MEDIA: MediaRecord[] = [
  {
    id: 1,
    title: "Sunday Worship Gathering",
    mediaType: "image",
    url: "https://images.unsplash.com/photo-1438232992991-995b7058bbb3?auto=format&fit=crop&w=900&q=80",
    caption: "Hearts lifted in Sunday worship",
    album: "Worship",
  },
  {
    id: 2,
    title: "Community Fellowship",
    mediaType: "image",
    url: "https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&w=900&q=80",
    caption: "Connecting together after service",
    album: "Fellowship",
  },
  {
    id: 3,
    title: "Bible Study & Discipleship",
    mediaType: "image",
    url: "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?auto=format&fit=crop&w=900&q=80",
    caption: "Growing deeper in Scripture",
    album: "Word",
  },
  {
    id: 4,
    title: "Youth & NextGen Night",
    mediaType: "image",
    url: "https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=900&q=80",
    caption: "Empowering the next generation",
    album: "NextGen",
  },
  {
    id: 5,
    title: "City Care Outreach",
    mediaType: "image",
    url: "https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?auto=format&fit=crop&w=900&q=80",
    caption: "Serving families in our neighborhood",
    album: "Outreach",
  },
  {
    id: 6,
    title: "Prayer & Intercession",
    mediaType: "image",
    url: "https://images.unsplash.com/photo-1507692049790-de58290a4334?auto=format&fit=crop&w=900&q=80",
    caption: "Evening prayer gathering",
    album: "Prayer",
  },
  {
    id: 7,
    title: "Choir & Worship Rehearsal",
    mediaType: "image",
    url: "https://images.unsplash.com/photo-1510915361894-db8b60106cb1?auto=format&fit=crop&w=900&q=80",
    caption: "Preparing hearts for Sunday",
    album: "Worship",
  },
  {
    id: 8,
    title: "Welcome & Hospitality Team",
    mediaType: "image",
    url: "https://images.unsplash.com/photo-1529070538774-1843cb3265df?auto=format&fit=crop&w=900&q=80",
    caption: "Warm smiles at every door",
    album: "Fellowship",
  },
];

const DEMO_BANK_ACCOUNTS: BankAccountRecord[] = [
  {
    id: 1,
    bankName: "Zenith Bank PLC",
    accountName: "Grace Covenant Chapel - Tithes & Offerings",
    accountNumber: "1012345678",
    currency: "NGN",
    purpose: "Tithes & General Offerings",
    sortCodeOrSwift: "ZEIBNGLA",
  },
  {
    id: 2,
    bankName: "Guaranty Trust Bank (GTB)",
    accountName: "Grace Covenant Chapel - Building Project",
    accountNumber: "0123456789",
    currency: "NGN",
    purpose: "Sanctuary & Missions Fund",
    sortCodeOrSwift: "GTBINGLA",
  },
];

export async function getPublishedSermons(limit = 12): Promise<SermonRecord[]> {
  if (!hasDatabaseConfigured()) return DEMO_SERMONS.slice(0, limit);
  try {
    const db = getDb();
    const rows = await db
      .select()
      .from(sermons)
      .where(eq(sermons.published, true))
      .orderBy(desc(sermons.preachedAt))
      .limit(limit);
    return rows.length > 0 ? rows : DEMO_SERMONS.slice(0, limit);
  } catch {
    return DEMO_SERMONS.slice(0, limit);
  }
}

export async function getPublishedServices(): Promise<ServiceRecord[]> {
  if (!hasDatabaseConfigured()) return DEMO_SERVICES;
  try {
    const db = getDb();
    const rows = await db
      .select()
      .from(churchServices)
      .where(eq(churchServices.published, true));
    return rows.length > 0 ? rows : DEMO_SERVICES;
  } catch {
    return DEMO_SERVICES;
  }
}

export async function getPublishedMessages(limit = 12): Promise<MessageRecord[]> {
  if (!hasDatabaseConfigured()) return DEMO_MESSAGES.slice(0, limit);
  try {
    const db = getDb();
    const rows = await db
      .select()
      .from(messages)
      .where(eq(messages.published, true))
      .orderBy(desc(messages.createdAt))
      .limit(limit);
    return rows.length > 0 ? rows : DEMO_MESSAGES.slice(0, limit);
  } catch {
    return DEMO_MESSAGES.slice(0, limit);
  }
}

export async function getPublishedMedia(limit = 24): Promise<MediaRecord[]> {
  if (!hasDatabaseConfigured()) return DEMO_MEDIA.slice(0, limit);
  try {
    const db = getDb();
    const rows = await db
      .select()
      .from(mediaItems)
      .where(eq(mediaItems.published, true))
      .orderBy(desc(mediaItems.createdAt))
      .limit(limit);
    return rows.length > 0 ? rows : DEMO_MEDIA.slice(0, limit);
  } catch {
    return DEMO_MEDIA.slice(0, limit);
  }
}

export async function getActiveBankAccounts(): Promise<BankAccountRecord[]> {
  if (!hasDatabaseConfigured()) return DEMO_BANK_ACCOUNTS;
  try {
    const db = getDb();
    const rows = await db
      .select()
      .from(bankAccounts)
      .where(eq(bankAccounts.isActive, true));
    return rows.length > 0 ? rows : DEMO_BANK_ACCOUNTS;
  } catch {
    return DEMO_BANK_ACCOUNTS;
  }
}
