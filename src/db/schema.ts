import {
  mysqlTable, int, varchar, text, timestamp, datetime, date, mysqlEnum, index,
} from "drizzle-orm/mysql-core";
import { relations } from "drizzle-orm";

export const admins = mysqlTable("admins", {
  id: int("id").autoincrement().primaryKey(),
  email: varchar("email", { length: 191 }).notNull().unique(),
  passwordHash: varchar("password_hash", { length: 255 }).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const invitations = mysqlTable("invitations", {
  id: int("id").autoincrement().primaryKey(),
  slug: varchar("slug", { length: 100 }).notNull().unique(),
  theme: varchar("theme", { length: 50 }).notNull().default("elegant-gold"),
  status: mysqlEnum("status", ["draft", "active"]).notNull().default("draft"),

  groomName: varchar("groom_name", { length: 150 }).notNull(),
  groomNickname: varchar("groom_nickname", { length: 60 }).notNull(),
  groomParents: varchar("groom_parents", { length: 255 }).notNull().default(""),
  groomInstagram: varchar("groom_instagram", { length: 60 }).notNull().default(""),
  groomPhoto: varchar("groom_photo", { length: 500 }).notNull().default(""),

  brideName: varchar("bride_name", { length: 150 }).notNull(),
  brideNickname: varchar("bride_nickname", { length: 60 }).notNull(),
  brideParents: varchar("bride_parents", { length: 255 }).notNull().default(""),
  brideInstagram: varchar("bride_instagram", { length: 60 }).notNull().default(""),
  bridePhoto: varchar("bride_photo", { length: 500 }).notNull().default(""),

  coverPhoto: varchar("cover_photo", { length: 500 }).notNull().default(""),
  // Optional section backgrounds. Empty = fall back to gallery photos 1/2/3, then the cover.
  heroPhoto: varchar("hero_photo", { length: 500 }).notNull().default(""),
  break1Photo: varchar("break1_photo", { length: 500 }).notNull().default(""),
  break2Photo: varchar("break2_photo", { length: 500 }).notNull().default(""),
  quote: text("quote"),
  quoteSource: varchar("quote_source", { length: 150 }).notNull().default(""),
  musicUrl: varchar("music_url", { length: 500 }).notNull().default(""),
  giftAddress: text("gift_address"),

  editToken: varchar("edit_token", { length: 64 }).notNull().unique(),
  orderRef: varchar("order_ref", { length: 100 }).notNull().default(""),
  expiresAt: datetime("expires_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

const invitationFk = () =>
  int("invitation_id").notNull().references(() => invitations.id, { onDelete: "cascade" });

export const events = mysqlTable("events", {
  id: int("id").autoincrement().primaryKey(),
  invitationId: invitationFk(),
  title: varchar("title", { length: 100 }).notNull(),
  date: date("date", { mode: "string" }).notNull(),
  startTime: varchar("start_time", { length: 5 }).notNull(),
  endTime: varchar("end_time", { length: 5 }).notNull().default(""), // "" = "Selesai"
  timezone: mysqlEnum("timezone", ["WIB", "WITA", "WIT"]).notNull().default("WIB"),
  venue: varchar("venue", { length: 200 }).notNull(),
  address: text("address"),
  mapsUrl: varchar("maps_url", { length: 500 }).notNull().default(""),
  sortOrder: int("sort_order").notNull().default(0),
}, (t) => [index("events_inv_idx").on(t.invitationId)]);

export const galleryPhotos = mysqlTable("gallery_photos", {
  id: int("id").autoincrement().primaryKey(),
  invitationId: invitationFk(),
  url: varchar("url", { length: 500 }).notNull(),
  sortOrder: int("sort_order").notNull().default(0),
}, (t) => [index("gallery_inv_idx").on(t.invitationId)]);

export const loveStories = mysqlTable("love_stories", {
  id: int("id").autoincrement().primaryKey(),
  invitationId: invitationFk(),
  year: varchar("year", { length: 30 }).notNull(),
  title: varchar("title", { length: 150 }).notNull(),
  description: text("description"),
  sortOrder: int("sort_order").notNull().default(0),
}, (t) => [index("stories_inv_idx").on(t.invitationId)]);

export const giftAccounts = mysqlTable("gift_accounts", {
  id: int("id").autoincrement().primaryKey(),
  invitationId: invitationFk(),
  type: mysqlEnum("type", ["bank", "ewallet"]).notNull().default("bank"),
  provider: varchar("provider", { length: 50 }).notNull(),
  accountNumber: varchar("account_number", { length: 50 }).notNull(),
  accountName: varchar("account_name", { length: 150 }).notNull(),
  sortOrder: int("sort_order").notNull().default(0),
}, (t) => [index("gifts_inv_idx").on(t.invitationId)]);

export const rsvps = mysqlTable("rsvps", {
  id: int("id").autoincrement().primaryKey(),
  invitationId: invitationFk(),
  guestName: varchar("guest_name", { length: 100 }).notNull(),
  attendance: mysqlEnum("attendance", ["hadir", "tidak_hadir", "ragu"]).notNull(),
  guestCount: int("guest_count").notNull().default(1),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (t) => [index("rsvps_inv_idx").on(t.invitationId)]);

export const wishes = mysqlTable("wishes", {
  id: int("id").autoincrement().primaryKey(),
  invitationId: invitationFk(),
  guestName: varchar("guest_name", { length: 100 }).notNull(),
  message: text("message").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (t) => [index("wishes_inv_idx").on(t.invitationId)]);

export const invitationRelations = relations(invitations, ({ many }) => ({
  events: many(events),
  gallery: many(galleryPhotos),
  stories: many(loveStories),
  gifts: many(giftAccounts),
  rsvps: many(rsvps),
  wishes: many(wishes),
}));
export const eventRelations = relations(events, ({ one }) => ({
  invitation: one(invitations, { fields: [events.invitationId], references: [invitations.id] }),
}));
export const galleryRelations = relations(galleryPhotos, ({ one }) => ({
  invitation: one(invitations, { fields: [galleryPhotos.invitationId], references: [invitations.id] }),
}));
export const storyRelations = relations(loveStories, ({ one }) => ({
  invitation: one(invitations, { fields: [loveStories.invitationId], references: [invitations.id] }),
}));
export const giftRelations = relations(giftAccounts, ({ one }) => ({
  invitation: one(invitations, { fields: [giftAccounts.invitationId], references: [invitations.id] }),
}));
export const rsvpRelations = relations(rsvps, ({ one }) => ({
  invitation: one(invitations, { fields: [rsvps.invitationId], references: [invitations.id] }),
}));
export const wishRelations = relations(wishes, ({ one }) => ({
  invitation: one(invitations, { fields: [wishes.invitationId], references: [invitations.id] }),
}));

export type Invitation = typeof invitations.$inferSelect;
