// DB access + form parsing for invitations. Routes should go through here.
import { asc, desc, eq } from "drizzle-orm";
import { db, schema } from "../db/client";
import type { Invitation } from "../db/schema";
import type { EventItem, GiftItem, InvitationData, StoryItem, Timezone, WishItem } from "./types";
import { themeIds } from "../views/themes";

const { invitations, events, galleryPhotos, loveStories, giftAccounts, wishes } = schema;

export type InvitationState = "draft" | "active" | "expired";

export function invitationState(row: Pick<Invitation, "status" | "expiresAt">): InvitationState {
  if (row.status === "draft") return "draft";
  if (row.expiresAt && row.expiresAt.getTime() < Date.now()) return "expired";
  return "active";
}

type Where = { slug: string } | { id: number } | { editToken: string };

export async function findInvitation(where: Where) {
  const cond =
    "slug" in where ? eq(invitations.slug, where.slug)
    : "id" in where ? eq(invitations.id, where.id)
    : eq(invitations.editToken, where.editToken);
  return db.query.invitations.findFirst({
    where: cond,
    with: {
      events: { orderBy: [asc(events.sortOrder), asc(events.id)] },
      gallery: { orderBy: [asc(galleryPhotos.sortOrder), asc(galleryPhotos.id)] },
      stories: { orderBy: [asc(loveStories.sortOrder), asc(loveStories.id)] },
      gifts: { orderBy: [asc(giftAccounts.sortOrder), asc(giftAccounts.id)] },
    },
  });
}

export type FullInvitation = NonNullable<Awaited<ReturnType<typeof findInvitation>>>;

export function toData(row: FullInvitation): InvitationData {
  return {
    id: row.id,
    slug: row.slug,
    theme: row.theme,
    status: row.status,
    expiresAt: row.expiresAt ? toJakartaDate(row.expiresAt) : "",
    orderRef: row.orderRef,
    groom: {
      name: row.groomName, nickname: row.groomNickname, parents: row.groomParents,
      instagram: row.groomInstagram, photo: row.groomPhoto,
    },
    bride: {
      name: row.brideName, nickname: row.brideNickname, parents: row.brideParents,
      instagram: row.brideInstagram, photo: row.bridePhoto,
    },
    coverPhoto: row.coverPhoto,
    heroPhoto: row.heroPhoto,
    break1Photo: row.break1Photo,
    break2Photo: row.break2Photo,
    quote: row.quote ?? "",
    quoteSource: row.quoteSource,
    musicUrl: row.musicUrl,
    giftAddress: row.giftAddress ?? "",
    events: row.events.map((e) => ({
      title: e.title, date: e.date, startTime: e.startTime, endTime: e.endTime,
      timezone: e.timezone, venue: e.venue, address: e.address ?? "", mapsUrl: e.mapsUrl,
    })),
    gallery: row.gallery.map((g) => g.url),
    stories: row.stories.map((s) => ({ year: s.year, title: s.title, description: s.description ?? "" })),
    gifts: row.gifts.map((g) => ({
      type: g.type, provider: g.provider, accountNumber: g.accountNumber, accountName: g.accountName,
    })),
  };
}

export async function listWishes(invitationId: number, limit = 100): Promise<(WishItem & { id: number })[]> {
  return db
    .select({ id: wishes.id, guestName: wishes.guestName, message: wishes.message, createdAt: wishes.createdAt })
    .from(wishes)
    .where(eq(wishes.invitationId, invitationId))
    .orderBy(desc(wishes.createdAt), desc(wishes.id))
    .limit(limit);
}

function toJakartaDate(d: Date): string {
  return new Date(d.getTime() + 7 * 3600_000).toISOString().slice(0, 10);
}

/** Expiry date (YYYY-MM-DD) means "active until the end of that day, WIB". */
function expiryToDate(s: string): Date | null {
  return s ? new Date(`${s}T23:59:59+07:00`) : null;
}

function columns(d: InvitationData) {
  return {
    slug: d.slug,
    theme: d.theme,
    status: d.status,
    expiresAt: expiryToDate(d.expiresAt),
    orderRef: d.orderRef,
    groomName: d.groom.name, groomNickname: d.groom.nickname, groomParents: d.groom.parents,
    groomInstagram: d.groom.instagram, groomPhoto: d.groom.photo,
    brideName: d.bride.name, brideNickname: d.bride.nickname, brideParents: d.bride.parents,
    brideInstagram: d.bride.instagram, bridePhoto: d.bride.photo,
    coverPhoto: d.coverPhoto,
    heroPhoto: d.heroPhoto,
    break1Photo: d.break1Photo,
    break2Photo: d.break2Photo,
    quote: d.quote,
    quoteSource: d.quoteSource,
    musicUrl: d.musicUrl,
    giftAddress: d.giftAddress,
  };
}

/** Create (id = null) or update an invitation and replace all its child rows. */
export async function saveInvitation(id: number | null, d: InvitationData): Promise<number> {
  return db.transaction(async (tx) => {
    let invId: number;
    if (id == null) {
      const [res] = await tx.insert(invitations).values({
        ...columns(d),
        editToken: crypto.randomUUID().replace(/-/g, ""),
      });
      invId = res.insertId;
    } else {
      invId = id;
      await tx.update(invitations).set(columns(d)).where(eq(invitations.id, id));
      await tx.delete(events).where(eq(events.invitationId, id));
      await tx.delete(galleryPhotos).where(eq(galleryPhotos.invitationId, id));
      await tx.delete(loveStories).where(eq(loveStories.invitationId, id));
      await tx.delete(giftAccounts).where(eq(giftAccounts.invitationId, id));
    }
    if (d.events.length)
      await tx.insert(events).values(d.events.map((e, i) => ({ ...e, invitationId: invId, sortOrder: i })));
    if (d.gallery.length)
      await tx.insert(galleryPhotos).values(d.gallery.map((url, i) => ({ url, invitationId: invId, sortOrder: i })));
    if (d.stories.length)
      await tx.insert(loveStories).values(d.stories.map((s, i) => ({ ...s, invitationId: invId, sortOrder: i })));
    if (d.gifts.length)
      await tx.insert(giftAccounts).values(d.gifts.map((g, i) => ({ ...g, invitationId: invId, sortOrder: i })));
    return invId;
  });
}

// ---------------------------------------------------------------------------
// Form parsing. Repeater fields arrive flat, e.g. `events[0][title]`.

type Body = Record<string, unknown>;

const str = (v: unknown, max = 500) => (typeof v === "string" ? v.trim().slice(0, max) : "");

function group(body: Body, prefix: string): Record<string, string>[] {
  const rows = new Map<number, Record<string, string>>();
  const re = new RegExp(`^${prefix}\\[(\\d+)\\]\\[(\\w+)\\]$`);
  for (const [k, v] of Object.entries(body)) {
    const m = re.exec(k);
    if (!m) continue;
    const i = Number(m[1]);
    if (!rows.has(i)) rows.set(i, {});
    rows.get(i)![m[2]!] = str(v, 2000);
  }
  return [...rows.entries()].sort((a, b) => a[0] - b[0]).map(([, r]) => r);
}

function list(body: Body, prefix: string): string[] {
  const re = new RegExp(`^${prefix}\\[(\\d+)\\]$`);
  return Object.entries(body)
    .map(([k, v]) => [re.exec(k), v] as const)
    .filter(([m, v]) => m && str(v))
    .sort((a, b) => Number(a[0]![1]) - Number(b[0]![1]))
    .map(([, v]) => str(v));
}

const TZ: Timezone[] = ["WIB", "WITA", "WIT"];

/** `base` supplies fields the form does not show (e.g. customer self-edit). */
export function parseInvitationForm(body: Body, base?: InvitationData): InvitationData {
  const person = (p: "groom" | "bride") => ({
    name: str(body[`${p}_name`], 150),
    nickname: str(body[`${p}_nickname`], 60),
    parents: str(body[`${p}_parents`], 255),
    instagram: str(body[`${p}_instagram`], 60).replace(/^@/, ""),
    photo: str(body[`${p}_photo`]),
  });
  const expires = str(body.expires_at);
  // Customer self-edit cannot change slug/status/expiry/order (but may change theme).
  const admin = base
    ? { slug: base.slug, status: base.status, expiresAt: base.expiresAt, orderRef: base.orderRef }
    : {
        slug: str(body.slug, 100).toLowerCase(),
        status: body.status === "active" ? ("active" as const) : ("draft" as const),
        expiresAt: /^\d{4}-\d{2}-\d{2}$/.test(expires) ? expires : "",
        orderRef: str(body.order_ref, 100),
      };
  return {
    id: base?.id,
    ...admin,
    theme: str(body.theme, 50),
    groom: person("groom"),
    bride: person("bride"),
    coverPhoto: str(body.cover_photo),
    heroPhoto: str(body.hero_photo),
    break1Photo: str(body.break1_photo),
    break2Photo: str(body.break2_photo),
    quote: str(body.quote, 2000),
    quoteSource: str(body.quote_source, 150),
    musicUrl: str(body.music_url),
    giftAddress: str(body.gift_address, 1000),
    events: group(body, "events")
      .filter((e) => e.title || e.venue || e.date)
      .map<EventItem>((e) => ({
        title: e.title ?? "",
        date: e.date ?? "",
        startTime: e.start_time ?? "",
        endTime: e.end_time ?? "",
        timezone: TZ.includes(e.timezone as Timezone) ? (e.timezone as Timezone) : "WIB",
        venue: e.venue ?? "",
        address: e.address ?? "",
        mapsUrl: e.maps_url ?? "",
      })),
    gallery: list(body, "gallery").slice(0, 30),
    stories: group(body, "stories")
      .filter((s) => s.title || s.description)
      .map<StoryItem>((s) => ({ year: s.year ?? "", title: s.title ?? "", description: s.description ?? "" })),
    gifts: group(body, "gifts")
      .filter((g) => g.account_number)
      .map<GiftItem>((g) => ({
        type: g.type === "ewallet" ? "ewallet" : "bank",
        provider: g.provider ?? "",
        accountNumber: g.account_number ?? "",
        accountName: g.account_name ?? "",
      })),
  };
}

export async function validateInvitation(d: InvitationData): Promise<Record<string, string>> {
  const e: Record<string, string> = {};
  if (!/^[a-z0-9](?:[a-z0-9-]{1,98}[a-z0-9])$/.test(d.slug))
    e.slug = "Slug 3–100 karakter: huruf kecil, angka dan tanda minus.";
  else {
    const other = await db.query.invitations.findFirst({
      where: eq(invitations.slug, d.slug), columns: { id: true },
    });
    if (other && other.id !== d.id) e.slug = "Slug sudah dipakai undangan lain.";
  }
  if (!themeIds.includes(d.theme)) e.theme = "Pilih tema.";
  if (!d.groom.name || !d.groom.nickname) e.groom = "Nama lengkap & panggilan mempelai pria wajib diisi.";
  if (!d.bride.name || !d.bride.nickname) e.bride = "Nama lengkap & panggilan mempelai wanita wajib diisi.";
  if (d.events.length === 0) e.events = "Tambahkan minimal satu acara.";
  d.events.forEach((ev, i) => {
    if (!ev.title || !/^\d{4}-\d{2}-\d{2}$/.test(ev.date) || !/^\d{2}:\d{2}$/.test(ev.startTime) || !ev.venue)
      e.events = `Acara #${i + 1}: judul, tanggal, jam mulai dan tempat wajib diisi.`;
  });
  return e;
}
