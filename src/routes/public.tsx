import { Elysia } from "elysia";
import { h, page } from "../jsx";
import { db, schema } from "../db/client";
import { findInvitation, invitationState, listWishes, toData } from "../lib/invitations";
import { demoInvitation, demoWishes } from "../lib/demo-data";
import { rateLimited, clientIp } from "../lib/ratelimit";
import { themes, getTheme } from "../views/themes";
import { Landing } from "../views/landing";
import { Unavailable } from "../views/unavailable";

type Body = Record<string, unknown>;
const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const guestName = (q: Record<string, string | undefined>) => (q.to ? q.to.trim().slice(0, 100) : null);

/** JSON for fetch() callers, redirect back for plain form posts (no-JS). */
function reply(request: Request, slug: string, anchor: string, ok: boolean, message: string, status = 200) {
  if (request.headers.get("accept")?.includes("application/json")) {
    return Response.json({ ok, message }, { status: ok ? 200 : status });
  }
  return new Response(null, { status: 303, headers: { location: `/u/${encodeURIComponent(slug)}#${anchor}` } });
}

async function liveInvitation(slug: string) {
  const row = await db.query.invitations.findFirst({
    where: (t, { eq }) => eq(t.slug, slug),
    columns: { id: true, status: true, expiresAt: true },
  });
  return row && invitationState(row) === "active" ? row : null;
}

export const publicRoutes = new Elysia()
  .get("/", () => page(<Landing />))

  .get("/demo/:theme", ({ params, query }) => {
    const theme = themes[params.theme];
    if (!theme) return page(<Unavailable title="Tema tidak ditemukan" />, 404);
    return page(
      theme.render({
        inv: demoInvitation(theme.config.id),
        wishes: demoWishes(),
        guest: guestName(query) ?? "Tamu Spesial",
        mode: "demo",
      }),
    );
  })

  .get("/u/:slug", async ({ params, query }) => {
    const row = await findInvitation({ slug: params.slug });
    if (!row || invitationState(row) !== "active") return page(<Unavailable />, 404);
    const wishes = await listWishes(row.id);
    return page(getTheme(row.theme).render({ inv: toData(row), wishes, guest: guestName(query), mode: "live" }));
  })

  .post("/u/:slug/rsvp", async ({ params, body, request, server }) => {
    const b = (body ?? {}) as Body;
    if (str(b.website, 10)) return reply(request, params.slug, "rsvp", true, "Terima kasih!"); // honeypot
    const inv = await liveInvitation(params.slug);
    if (!inv) return reply(request, params.slug, "rsvp", false, "Undangan tidak tersedia.", 404);
    if (rateLimited(`rsvp:${clientIp(request, server)}:${inv.id}`, 5))
      return reply(request, params.slug, "rsvp", false, "Terlalu banyak percobaan, coba lagi nanti.", 429);

    const name = str(b.guest_name, 100);
    const ATT = ["hadir", "tidak_hadir", "ragu"] as const;
    const attendance = ATT.find((a) => a === b.attendance) ?? null;
    const count = Math.min(10, Math.max(1, Number(b.guest_count) || 1));
    if (!name || !attendance) return reply(request, params.slug, "rsvp", false, "Nama dan kehadiran wajib diisi.", 422);

    await db.insert(schema.rsvps).values({ invitationId: inv.id, guestName: name, attendance, guestCount: count });
    const msg = attendance === "tidak_hadir"
      ? "Terima kasih atas konfirmasinya. Doa Anda sangat berarti bagi kami."
      : "Terima kasih! Konfirmasi kehadiran Anda telah kami terima.";
    return reply(request, params.slug, "rsvp", true, msg);
  })

  .post("/u/:slug/wishes", async ({ params, body, request, server }) => {
    const b = (body ?? {}) as Body;
    if (str(b.website, 10)) return reply(request, params.slug, "wishes", true, "Terima kasih!");
    const inv = await liveInvitation(params.slug);
    if (!inv) return reply(request, params.slug, "wishes", false, "Undangan tidak tersedia.", 404);
    if (rateLimited(`wish:${clientIp(request, server)}:${inv.id}`, 5))
      return reply(request, params.slug, "wishes", false, "Terlalu banyak ucapan, coba lagi nanti.", 429);

    const name = str(b.guest_name, 100);
    const message = str(b.message, 1000);
    if (!name || !message) return reply(request, params.slug, "wishes", false, "Nama dan ucapan wajib diisi.", 422);

    await db.insert(schema.wishes).values({ invitationId: inv.id, guestName: name, message });
    return reply(request, params.slug, "wishes", true, "Terima kasih atas ucapan & doanya!");
  });
