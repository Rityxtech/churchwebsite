import {
  pgTable,
  serial,
  text,
  integer,
  doublePrecision,
  boolean,
  timestamp,
  pgEnum,
} from "drizzle-orm/pg-core";

export const userRoleEnum = pgEnum("user_role", [
  "PASTOR_ADMIN",
  "CHURCH_WORKER",
  "COMMUNITY_ADMIN",
  "MEMBER",
]);
export const mediaTypeEnum = pgEnum("media_type", ["image", "video"]);
export const messageCategoryEnum = pgEnum("message_category", [
  "announcement",
  "devotional",
  "pastoral_letter",
]);
export const donationStatusEnum = pgEnum("donation_status", [
  "pending",
  "success",
  "failed",
]);

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  role: userRoleEnum("role").notNull().default("CHURCH_WORKER"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const sermons = pgTable("sermons", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  preacher: text("preacher").notNull(),
  series: text("series"),
  description: text("description").notNull(),
  videoUrl: text("video_url"),
  audioUrl: text("audio_url"),
  thumbnailUrl: text("thumbnail_url"),
  notesUrl: text("notes_url"),
  preachedAt: timestamp("preached_at").defaultNow().notNull(),
  published: boolean("published").notNull().default(true),
  createdById: integer("created_by_id").references(() => users.id, {
    onDelete: "set null",
  }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const mediaItems = pgTable("media_items", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  mediaType: mediaTypeEnum("media_type").notNull().default("image"),
  url: text("url").notNull(),
  caption: text("caption"),
  album: text("album").default("General"),
  published: boolean("published").notNull().default(true),
  createdById: integer("created_by_id").references(() => users.id, {
    onDelete: "set null",
  }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const churchServices = pgTable("church_services", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  dayOfWeek: text("day_of_week").notNull(),
  timeRange: text("time_range").notNull(),
  location: text("location").notNull(),
  description: text("description").notNull(),
  isSpecialEvent: boolean("is_special_event").notNull().default(false),
  eventDate: timestamp("event_date"),
  published: boolean("published").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const messages = pgTable("messages", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  author: text("author").notNull(),
  body: text("body").notNull(),
  category: messageCategoryEnum("category").notNull().default("announcement"),
  coverImage: text("cover_image"),
  published: boolean("published").notNull().default(true),
  createdById: integer("created_by_id").references(() => users.id, {
    onDelete: "set null",
  }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const bankAccounts = pgTable("bank_accounts", {
  id: serial("id").primaryKey(),
  bankName: text("bank_name").notNull(),
  accountName: text("account_name").notNull(),
  accountNumber: text("account_number").notNull(),
  currency: text("currency").notNull().default("NGN"),
  purpose: text("purpose").notNull(),
  sortCodeOrSwift: text("sort_code_or_swift"),
  isActive: boolean("is_active").notNull().default(true),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const donations = pgTable("donations", {
  id: serial("id").primaryKey(),
  reference: text("reference").notNull().unique(),
  donorName: text("donor_name").notNull(),
  donorEmail: text("donor_email").notNull(),
  amountSubunit: integer("amount_subunit").notNull(),
  currency: text("currency").notNull().default("NGN"),
  category: text("category").notNull(),
  parishSlug: text("parish_slug"),
  parishName: text("parish_name"),
  note: text("note"),
  status: donationStatusEnum("status").notNull().default("pending"),
  paystackChannel: text("paystack_channel"),
  verifiedAt: timestamp("verified_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const contactRequests = pgTable("contact_requests", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  phone: text("phone"),
  subject: text("subject").notNull(),
  message: text("message").notNull(),
  parishSlug: text("parish_slug"),
  parishName: text("parish_name"),
  isPrayerRequest: boolean("is_prayer_request").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const parishes = pgTable("parishes", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  province: text("province").notNull(),
  zone: text("zone").notNull(),
  area: text("area").notNull(),
  city: text("city").notNull(),
  state: text("state").notNull(),
  address: text("address").notNull(),
  pastorName: text("pastor_name").notNull(),
  pastorPhone: text("pastor_phone").notNull(),
  whatsappNumber: text("whatsapp_number"),
  sundayServiceTime: text("sunday_service_time").notNull(),
  midweekServiceTime: text("midweek_service_time").notNull(),
  streamUrl: text("stream_url"),
  mapUrl: text("map_url"),
  latitude: doublePrecision("latitude"),
  longitude: doublePrecision("longitude"),
  isProvincialHq: boolean("is_provincial_hq").notNull().default(false),
  isPublished: boolean("is_published").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const houseFellowships = pgTable("house_fellowships", {
  id: serial("id").primaryKey(),
  parishSlug: text("parish_slug").notNull(),
  centerName: text("center_name").notNull(),
  area: text("area").notNull(),
  address: text("address").notNull(),
  hostName: text("host_name").notNull(),
  leaderPhone: text("leader_phone").notNull(),
  meetingDay: text("meeting_day").notNull().default("Sundays"),
  meetingTime: text("meeting_time").notNull().default("5:00 PM – 6:00 PM"),
  latitude: doublePrecision("latitude"),
  longitude: doublePrecision("longitude"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const feedbackSubmissions = pgTable("feedback_submissions", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  feedbackType: text("feedback_type").notNull(),
  area: text("area").notNull(),
  parishSlug: text("parish_slug"),
  parishName: text("parish_name"),
  pageUrl: text("page_url"),
  message: text("message").notNull(),
  status: text("status").notNull().default("new"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const reels = pgTable("reels", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  speaker: text("speaker"),
  caption: text("caption"),
  parishSlug: text("parish_slug"),
  bunnyVideoId: text("bunny_video_id"),
  hlsUrl: text("hls_url").notNull(),
  thumbnailUrl: text("thumbnail_url"),
  durationSec: integer("duration_sec"),
  likesCount: integer("likes_count").notNull().default(0),
  viewsCount: integer("views_count").notNull().default(0),
  isPublished: boolean("is_published").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const auditLogs = pgTable("audit_logs", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id, { onDelete: "set null" }),
  userEmail: text("user_email").notNull(),
  action: text("action").notNull(),
  targetTable: text("target_table").notNull(),
  targetId: text("target_id"),
  details: text("details"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const forumGroups = pgTable("forum_groups", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  description: text("description").notNull(),
  rules: text("rules").notNull(),
  schedule: text("schedule"),
  imageUrl: text("image_url"),
  createdById: integer("created_by_id").references(() => users.id, {
    onDelete: "set null",
  }),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const forumTopics = pgTable("forum_topics", {
  id: serial("id").primaryKey(),
  groupId: integer("group_id")
    .notNull()
    .references(() => forumGroups.id, { onDelete: "cascade" }),
  authorId: integer("author_id").references(() => users.id, {
    onDelete: "set null",
  }),
  authorName: text("author_name").notNull(),
  authorRole: text("author_role").notNull().default("MEMBER"),
  title: text("title").notNull(),
  slug: text("slug").notNull().unique(),
  body: text("body").notNull(),
  isPinned: boolean("is_pinned").notNull().default(false),
  isLocked: boolean("is_locked").notNull().default(false),
  viewCount: integer("view_count").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const forumReplies = pgTable("forum_replies", {
  id: serial("id").primaryKey(),
  topicId: integer("topic_id")
    .notNull()
    .references(() => forumTopics.id, { onDelete: "cascade" }),
  authorId: integer("author_id").references(() => users.id, {
    onDelete: "set null",
  }),
  authorName: text("author_name").notNull(),
  authorRole: text("author_role").notNull().default("MEMBER"),
  body: text("body").notNull(),
  isBestAnswer: boolean("is_best_answer").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
