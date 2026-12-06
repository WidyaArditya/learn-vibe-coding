import { Elysia } from "elysia";
import { and, desc, eq, like, or, sql } from "drizzle-orm";
import { h, page } from "../jsx";
import { db, schema } from "../db/client";
import { env } from "../env";
import { auth, AUTH_COOKIE, cookieOptions } from "./auth";
import {
  findInvitation, invitationState, parseInvitationForm, saveInvitation, toData, validateInvitation,
  type InvitationState,
} from "../lib/invitations";
import { saveUpload } from "../lib/upload";
import { rateLimited, clientIp } from "../lib/ratelimit";
import { getTheme } from "../views/themes";
import { LoginPage } from "../views/admin/login";
import { Dashboard, type DashboardRow } from "../views/admin/dashboard";
import { InvitationForm, emptyInvitation } from "../views/admin/form";
import { GuestsPage } from "../views/admin/guests";
import { ResponsesPage } from "../views/admin/responses";
import { Unavailable } from "../views/unavailable";

const { invitations, rsvps, wishes } = schema;
type Body = Record<string, unknown>;

const FLASH: Record<string, string> = {
  created: "Undangan berhasil dibuat.",
  saved: "Perubahan disimpan.",
  deleted: "Undangan dihapus.",
  wish_deleted: "Ucapan dihapus.",
};

const see = (location: string) => new Response(null, { status: 303, headers: { location } });
const notFound = () => page(<Unavailable title="Data tidak ditemukan" message="Undangan ini tidak ada atau sudah dihapus." />, 404);
const editUrl = (token: string) => `${env.BASE_URL}/edit/${token}`;

export const adminRoutes = new Elysia({ prefix: "/admin" })
  .use(auth)

  // ---------------------------------------------------------------- public auth pages
  .get("/login", ({ adminId }) => (adminId ? see("/admin") : page(<LoginPage />)))

  .post("/login", async ({ body, jwt, cookie, request, server }) => {
    const b = (body ?? {}) as Body;
    const email = String(b.email ?? "").trim().toLowerCase();
    const password = String(b.password ?? "");
    if (rateLimited(`login:${clientIp(request, server)}`, 10)) {
      return page(<LoginPage email={email} error="Terlalu banyak percobaan. Coba lagi 10 menit lagi." />, 429);
    }
    const admin = await db.query.admins.findFirst({ where: eq(schema.admins.email, email) });
    if (!admin || !(await Bun.password.verify(password, admin.passwordHash))) {
      return page(<LoginPage email={email} error="Email atau password salah." />, 401);
    }
    cookie[AUTH_COOKIE]!.set({ value: await jwt.sign({ sub: String(admin.id) }), ...cookieOptions });
    return see("/admin");
  })

  .post("/logout", ({ cookie }) => {
    cookie[AUTH_COOKIE]!.remove();
    return see("/admin/login");
  })

  // ---------------------------------------------------------------- everything below requires login
  .onBeforeHandle(({ adminId, request }) => {
    if (adminId) return;
    if (request.method === "GET") return see("/admin/login");
    return new Response("Unauthorized", { status: 401 });
  })

  .get("/", async ({ query }) => {
    const q = (query.q ?? "").trim();
    const where = q
      ? or(
          like(invitations.slug, `%${q}%`),
          like(invitations.groomNickname, `%${q}%`),
          like(invitations.brideNickname, `%${q}%`),
          like(invitations.groomName, `%${q}%`),
          like(invitations.brideName, `%${q}%`),
          like(invitations.orderRef, `%${q}%`),
        )
      : undefined;
    const rows = await db
      .select({
        id: invitations.id, slug: invitations.slug, theme: invitations.theme, status: invitations.status,
        groomNickname: invitations.groomNickname, brideNickname: invitations.brideNickname,
        orderRef: invitations.orderRef, expiresAt: invitations.expiresAt, createdAt: invitations.createdAt,
        rsvpCount: sql<number>`(select count(*) from ${rsvps} where ${rsvps.invitationId} = ${invitations.id})`,
        wishCount: sql<number>`(select count(*) from ${wishes} where ${wishes.invitationId} = ${invitations.id})`,
      })
      .from(invitations)
      .where(where)
      .orderBy(desc(invitations.createdAt), desc(invitations.id))
      .limit(200);

    const all = await db.select({ status: invitations.status, expiresAt: invitations.expiresAt }).from(invitations);
    const stats: Record<InvitationState, number> = { active: 0, draft: 0, expired: 0 };
    for (const r of all) stats[invitationState(r)]++;

    const list: DashboardRow[] = rows.map((r) => ({
      ...r, state: invitationState(r), rsvpCount: Number(r.rsvpCount), wishCount: Number(r.wishCount),
    }));
    return page(<Dashboard rows={list} q={q} stats={stats} flash={FLASH[query.ok ?? ""]} />);
  })

  // ---------------------------------------------------------------- create
  .get("/invitations/new", () =>
    page(<InvitationForm mode="new" data={emptyInvitation()} action="/admin/invitations/new" uploadUrl="/admin/upload" />),
  )

  .post("/invitations/new", async ({ body }) => {
    const data = parseInvitationForm((body ?? {}) as Body);
    const errors = await validateInvitation(data);
    if (Object.keys(errors).length) {
      return page(<InvitationForm mode="new" data={data} errors={errors} action="/admin/invitations/new" uploadUrl="/admin/upload" />, 422);
    }
    const id = await saveInvitation(null, data);
    return see(`/admin/invitations/${id}?ok=created`);
  })

  // ---------------------------------------------------------------- edit
  .get("/invitations/:id", async ({ params, query }) => {
    const row = await findInvitation({ id: Number(params.id) });
    if (!row) return notFound();
    return page(
      <InvitationForm mode="edit" data={toData(row)} action={`/admin/invitations/${row.id}`} uploadUrl="/admin/upload"
        flash={FLASH[query.ok ?? ""]} editUrl={editUrl(row.editToken)} />,
    );
  })

  .post("/invitations/:id", async ({ params, body }) => {
    const row = await findInvitation({ id: Number(params.id) });
    if (!row) return notFound();
    const data = { ...parseInvitationForm((body ?? {}) as Body), id: row.id };
    const errors = await validateInvitation(data);
    if (Object.keys(errors).length) {
      return page(
        <InvitationForm mode="edit" data={data} errors={errors} action={`/admin/invitations/${row.id}`} uploadUrl="/admin/upload"
          editUrl={editUrl(row.editToken)} />, 422,
      );
    }
    await saveInvitation(row.id, data);
    return see(`/admin/invitations/${row.id}?ok=saved`);
  })

  .post("/invitations/:id/delete", async ({ params }) => {
    await db.delete(invitations).where(eq(invitations.id, Number(params.id)));
    return see("/admin?ok=deleted");
  })

  .get("/invitations/:id/preview", async ({ params, query }) => {
    const row = await findInvitation({ id: Number(params.id) });
    if (!row) return notFound();
    const w = await db.select().from(wishes).where(eq(wishes.invitationId, row.id)).orderBy(desc(wishes.createdAt)).limit(100);
    return page(getTheme(row.theme).render({ inv: toData(row), wishes: w, guest: query.to ?? "Nama Tamu", mode: "preview" }));
  })

  // ---------------------------------------------------------------- guests & responses
  .get("/invitations/:id/guests", async ({ params }) => {
    const row = await findInvitation({ id: Number(params.id) });
    if (!row) return notFound();
    return page(<GuestsPage inv={toData(row)} baseUrl={env.BASE_URL} />);
  })

  .get("/invitations/:id/responses", async ({ params, query }) => {
    const id = Number(params.id);
    const row = await db.query.invitations.findFirst({ where: eq(invitations.id, id) });
    if (!row) return notFound();
    const [r, w] = await Promise.all([
      db.select().from(rsvps).where(eq(rsvps.invitationId, id)).orderBy(desc(rsvps.createdAt)),
      db.select().from(wishes).where(eq(wishes.invitationId, id)).orderBy(desc(wishes.createdAt)),
    ]);
    return page(
      <ResponsesPage id={id} couple={`${row.groomNickname} & ${row.brideNickname}`} rsvps={r} wishes={w} flash={FLASH[query.ok ?? ""]} />,
    );
  })

  .post("/wishes/:id/delete", async ({ params }) => {
    const id = Number(params.id);
    const w = await db.query.wishes.findFirst({ where: eq(wishes.id, id) });
    if (w) await db.delete(wishes).where(and(eq(wishes.id, id)));
    return see(w ? `/admin/invitations/${w.invitationId}/responses?ok=wish_deleted` : "/admin");
  })

  // ---------------------------------------------------------------- uploads
  .post("/upload", async ({ body }) => {
    const file = ((body ?? {}) as Body).file;
    if (!(file instanceof File)) return Response.json({ error: "File tidak ditemukan." }, { status: 400 });
    const res = await saveUpload(file);
    return Response.json(res, { status: "error" in res ? 400 : 200 });
  });
