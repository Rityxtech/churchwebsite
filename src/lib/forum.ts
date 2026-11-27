import { desc, eq, sql } from "drizzle-orm";
import { getDb, hasDatabaseConfigured } from "@/db";
import { forumGroups, forumReplies, forumTopics } from "@/db/schema";

export interface ForumGroupRecord {
  id: number;
  name: string;
  slug: string;
  description: string;
  rules: string;
  schedule: string | null;
  imageUrl: string | null;
  topicCount: number;
}

export interface ForumTopicRecord {
  id: number;
  groupId: number;
  groupSlug?: string;
  groupName?: string;
  authorId: number | null;
  authorName: string;
  authorRole: string;
  topicType?: "Question" | "Discussion" | "Prayer" | "Testimony";
  upvotes?: number;
  isSolved?: boolean;
  title: string;
  slug: string;
  body: string;
  isPinned: boolean;
  isLocked: boolean;
  viewCount: number;
  replyCount: number;
  createdAt: Date;
}

export interface ForumReplyRecord {
  id: number;
  topicId: number;
  authorId: number | null;
  authorName: string;
  authorRole: string;
  body: string;
  isBestAnswer: boolean;
  createdAt: Date;
}

const DEMO_GROUPS: ForumGroupRecord[] = [
  {
    id: 1,
    name: "Faith, Prayer & Bible Questions",
    slug: "faith-prayer-and-bible",
    description: "Ask biblical questions, share prayer requests, and grow together in Scripture.",
    rules: "1. Speak with grace and respect.\n2. Back up doctrinal answers with Scripture.\n3. No spam, politics, or personal attacks.",
    schedule: "Open 24/7 • Pastors respond daily",
    imageUrl: "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?auto=format&fit=crop&w=800&q=80",
    topicCount: 2,
  },
  {
    id: 2,
    name: "NextGen Youth & Young Adults",
    slug: "nextgen-youth",
    description: "Career, purpose, university life, relationships, and living boldly for Christ.",
    rules: "1. Keep discussions encouraging and Christ-centered.\n2. Respect privacy—do not share others' personal struggles outside.",
    schedule: "Saturdays • 4:00 PM",
    imageUrl: "https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=800&q=80",
    topicCount: 1,
  },
  {
    id: 3,
    name: "Marriage, Family & Parenting",
    slug: "marriage-and-family",
    description: "Godly wisdom for building strong homes, parenting, and healthy marriages.",
    rules: "1. Honor your spouse and family in how you share.\n2. Seek wise counsel; sensitive matters can be sent privately to pastors.",
    schedule: "Monthly • First Saturdays",
    imageUrl: "https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&w=800&q=80",
    topicCount: 1,
  },
  {
    id: 4,
    name: "Worship, Choir & City Outreach",
    slug: "worship-and-outreach",
    description: "Department updates, song lists, volunteer coordination, and city care projects.",
    rules: "1. Stay on-topic for ministry logistics and encouragement.\n2. Confirm rehearsal attendance in advance.",
    schedule: "Thursdays • 6:00 PM",
    imageUrl: "https://images.unsplash.com/photo-1438232992991-995b7058bbb3?auto=format&fit=crop&w=800&q=80",
    topicCount: 1,
  },
];

const DEMO_TOPICS: ForumTopicRecord[] = [
  {
    id: 1,
    groupId: 1,
    groupSlug: "faith-prayer-and-bible",
    groupName: "Faith, Prayer & Bible Questions",
    authorId: null,
    authorName: "Pastor David Adeyemi",
    authorRole: "PASTOR_ADMIN",
    title: "Welcome! How to Pray Effectively During Our Fasting Week",
    slug: "how-to-pray-effectively-during-fasting-week",
    body: "Welcome to our Faith & Bible forum! As we begin our monthly fasting and prayer week, many new believers ask how to structure their daily prayer time. Here is a simple 3-part rhythm: 1) Start with Thanksgiving (Psalm 100), 2) Read one chapter of the Gospels slowly, and 3) Pray specifically for your family and city. Feel free to drop your questions below!",
    isPinned: true,
    isLocked: false,
    topicType: "Discussion",
    upvotes: 28,
    isSolved: true,
    viewCount: 342,
    replyCount: 2,
    createdAt: new Date("2026-11-24T08:00:00Z"),
  },
  {
    id: 2,
    groupId: 1,
    groupSlug: "faith-prayer-and-bible",
    groupName: "Faith, Prayer & Bible Questions",
    authorId: null,
    authorName: "Chinedu O.",
    authorRole: "MEMBER",
    title: "How do you stay consistent with daily Bible study when work is busy?",
    slug: "staying-consistent-with-daily-bible-study",
    body: "I work long hours in Victoria Island and often leave home by 6:00 AM. Whenever I try to read at night, I fall asleep after two verses. How do other working members stay consistent in the Word?",
    isPinned: false,
    isLocked: false,
    topicType: "Question",
    upvotes: 19,
    isSolved: true,
    viewCount: 189,
    replyCount: 2,
    createdAt: new Date("2026-11-22T14:30:00Z"),
  },
  {
    id: 3,
    groupId: 2,
    groupSlug: "nextgen-youth",
    groupName: "NextGen Youth & Young Adults",
    authorId: null,
    authorName: "Toluwase A.",
    authorRole: "COMMUNITY_ADMIN",
    title: "Navigating Career Decisions & Waiting on God's Direction",
    slug: "navigating-career-decisions-gods-direction",
    body: "For young adults weighing job offers or considering a career switch, let's share Scriptures and practical wisdom that helped you discern God's peace.",
    isPinned: true,
    isLocked: false,
    topicType: "Question",
    upvotes: 15,
    isSolved: true,
    viewCount: 145,
    replyCount: 1,
    createdAt: new Date("2026-11-20T11:00:00Z"),
  },
  {
    id: 4,
    groupId: 3,
    groupSlug: "marriage-and-family",
    groupName: "Marriage, Family & Parenting",
    authorId: null,
    authorName: "Pastor Grace Adeyemi",
    authorRole: "PASTOR_ADMIN",
    title: "Starting a 10-Minute Family Devotion With Young Kids",
    slug: "starting-10-minute-family-devotion",
    body: "Parents often ask how to keep toddlers and primary-school kids engaged during family prayer. Keep it short, interactive, and joyful! Share what works in your home.",
    isPinned: false,
    isLocked: false,
    topicType: "Discussion",
    upvotes: 22,
    isSolved: false,
    viewCount: 112,
    replyCount: 1,
    createdAt: new Date("2026-11-18T16:00:00Z"),
  },
  {
    id: 5,
    groupId: 4,
    groupSlug: "worship-and-outreach",
    groupName: "Worship, Choir & City Outreach",
    authorId: null,
    authorName: "Kemi B.",
    authorRole: "COMMUNITY_ADMIN",
    title: "Volunteers Needed for Next Saturday's City Care Food Drive",
    slug: "volunteers-needed-city-care-food-drive",
    body: "We are packing 200 care hampers for families in our neighborhood next Saturday at 9:00 AM. Reply below if you can join the logistics or prayer team!",
    isPinned: true,
    isLocked: false,
    topicType: "Discussion",
    upvotes: 31,
    isSolved: false,
    viewCount: 98,
    replyCount: 1,
    createdAt: new Date("2026-11-25T10:00:00Z"),
  },
];

const DEMO_REPLIES: ForumReplyRecord[] = [
  {
    id: 1,
    topicId: 1,
    authorId: null,
    authorName: "Toluwase A.",
    authorRole: "COMMUNITY_ADMIN",
    body: "Thank you Pastor! Starting with thanksgiving before bringing requests really shifted my focus this morning.",
    isBestAnswer: false,
    createdAt: new Date("2026-11-24T09:15:00Z"),
  },
  {
    id: 2,
    topicId: 1,
    authorId: null,
    authorName: "Amaka O.",
    authorRole: "MEMBER",
    body: "Amen! Is the evening prayer call at 6:00 PM open for guests who want to join online?",
    isBestAnswer: false,
    createdAt: new Date("2026-11-24T11:20:00Z"),
  },
  {
    id: 3,
    topicId: 2,
    authorId: null,
    authorName: "Pastor Grace Adeyemi",
    authorRole: "PASTOR_ADMIN",
    body: "Audio Bible during your morning commute is a game changer! Even 10 focused minutes in the morning before checking WhatsApp sets the tone for your entire day.",
    isBestAnswer: true,
    createdAt: new Date("2026-11-22T15:10:00Z"),
  },
  {
    id: 4,
    topicId: 2,
    authorId: null,
    authorName: "Toluwase A.",
    authorRole: "COMMUNITY_ADMIN",
    body: "I also keep a small notebook in my bag and read one Psalm during lunch break. Consistency beats length!",
    isBestAnswer: false,
    createdAt: new Date("2026-11-22T16:45:00Z"),
  },
  {
    id: 5,
    topicId: 3,
    authorId: null,
    authorName: "Pastor David Adeyemi",
    authorRole: "PASTOR_ADMIN",
    body: "Proverbs 3:5–6 and Colossians 3:15 ('Let the peace of Christ rule in your hearts') are great anchors when making big career moves.",
    isBestAnswer: true,
    createdAt: new Date("2026-11-20T13:00:00Z"),
  },
];

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 70);
}

export async function getForumGroups(): Promise<ForumGroupRecord[]> {
  if (!hasDatabaseConfigured()) return DEMO_GROUPS;
  try {
    const db = getDb();
    const groups = await db
      .select()
      .from(forumGroups)
      .where(eq(forumGroups.isActive, true))
      .orderBy(desc(forumGroups.createdAt));

    if (groups.length === 0) return DEMO_GROUPS;

    const counts = await db
      .select({
        groupId: forumTopics.groupId,
        count: sql<number>`count(*)::int`,
      })
      .from(forumTopics)
      .groupBy(forumTopics.groupId);

    const countMap = new Map(counts.map((c) => [c.groupId, c.count]));
    return groups.map((g) => ({
      ...g,
      topicCount: countMap.get(g.id) ?? 0,
    }));
  } catch {
    return DEMO_GROUPS;
  }
}

export async function getForumGroupBySlug(
  slug: string
): Promise<ForumGroupRecord | null> {
  const groups = await getForumGroups();
  return groups.find((g) => g.slug === slug) ?? null;
}

export async function getTopicsByGroup(
  groupId: number
): Promise<ForumTopicRecord[]> {
  if (!hasDatabaseConfigured()) {
    return DEMO_TOPICS.filter((t) => t.groupId === groupId).sort(
      (a, b) => Number(b.isPinned) - Number(a.isPinned)
    );
  }
  try {
    const db = getDb();
    const rows = await db
      .select()
      .from(forumTopics)
      .where(eq(forumTopics.groupId, groupId))
      .orderBy(desc(forumTopics.isPinned), desc(forumTopics.createdAt));

    if (rows.length === 0) {
      return DEMO_TOPICS.filter((t) => t.groupId === groupId);
    }

    const replyCounts = await db
      .select({
        topicId: forumReplies.topicId,
        count: sql<number>`count(*)::int`,
      })
      .from(forumReplies)
      .groupBy(forumReplies.topicId);

    const rMap = new Map(replyCounts.map((r) => [r.topicId, r.count]));
    return rows.map((r) => ({
      ...r,
      replyCount: rMap.get(r.id) ?? 0,
    }));
  } catch {
    return DEMO_TOPICS.filter((t) => t.groupId === groupId);
  }
}

export async function getRecentForumTopics(
  limit = 10
): Promise<ForumTopicRecord[]> {
  if (!hasDatabaseConfigured()) {
    return DEMO_TOPICS.slice(0, limit);
  }
  try {
    const db = getDb();
    const rows = await db
      .select({
        topic: forumTopics,
        groupName: forumGroups.name,
        groupSlug: forumGroups.slug,
      })
      .from(forumTopics)
      .innerJoin(forumGroups, eq(forumTopics.groupId, forumGroups.id))
      .orderBy(desc(forumTopics.isPinned), desc(forumTopics.createdAt))
      .limit(limit);

    if (rows.length === 0) return DEMO_TOPICS.slice(0, limit);

    return rows.map((r) => ({
      ...r.topic,
      groupName: r.groupName,
      groupSlug: r.groupSlug,
      replyCount: 0,
    }));
  } catch {
    return DEMO_TOPICS.slice(0, limit);
  }
}

export async function getTopicWithReplies(
  groupSlug: string,
  topicSlug: string
): Promise<{
  group: ForumGroupRecord;
  topic: ForumTopicRecord;
  replies: ForumReplyRecord[];
} | null> {
  const group = await getForumGroupBySlug(groupSlug);
  if (!group) return null;

  if (!hasDatabaseConfigured()) {
    const topic = DEMO_TOPICS.find(
      (t) => t.groupId === group.id && t.slug === topicSlug
    );
    if (!topic) return null;
    const replies = DEMO_REPLIES.filter((r) => r.topicId === topic.id);
    return { group, topic, replies };
  }

  try {
    const db = getDb();
    const [topicRow] = await db
      .select()
      .from(forumTopics)
      .where(eq(forumTopics.slug, topicSlug))
      .limit(1);

    if (!topicRow) {
      const demoTopic = DEMO_TOPICS.find(
        (t) => t.groupId === group.id && t.slug === topicSlug
      );
      if (!demoTopic) return null;
      return {
        group,
        topic: demoTopic,
        replies: DEMO_REPLIES.filter((r) => r.topicId === demoTopic.id),
      };
    }

    const replies = await db
      .select()
      .from(forumReplies)
      .where(eq(forumReplies.topicId, topicRow.id))
      .orderBy(desc(forumReplies.isBestAnswer), forumReplies.createdAt);

    return {
      group,
      topic: { ...topicRow, replyCount: replies.length },
      replies,
    };
  } catch {
    const topic = DEMO_TOPICS.find(
      (t) => t.groupId === group.id && t.slug === topicSlug
    );
    if (!topic) return null;
    return {
      group,
      topic,
      replies: DEMO_REPLIES.filter((r) => r.topicId === topic.id),
    };
  }
}
