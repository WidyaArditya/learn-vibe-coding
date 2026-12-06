// Customer self-edit via secret link: /edit/:token (no admin login needed).
import { Elysia } from "elysia";
import { h, page } from "../jsx";
import { findInvitation, parseInvitationForm, saveInvitation, toData, validateInvitation } from "../lib/invitations";
import { saveUpload } from "../lib/upload";
import { rateLimited, clientIp } from "../lib/ratelimit";
import { InvitationForm } from "../views/admin/form";
import { Unavailable } from "../views/unavailable";
import { getTheme } from "../views/themes";

type Body = Record<string, unknown>;
const invalid = () => page(<Unavailable title="Link edit tidak valid" message="Link edit salah atau sudah tidak berlaku. Hubungi penjual." />, 404);

export const editRoutes = new Elysia({ prefix: "/edit/:token" })
  .get("/", async ({ params, query }) => {
    const row = await findInvitation({ editToken: params.token });
    if (!row) return invalid();
    const action = `/edit/${params.token}`;
    return page(
      <InvitationForm mode="customer" data={toData(row)} action={action} uploadUrl={`${action}/upload`}
        flash={query.ok ? "Perubahan disimpan. Terima kasih!" : undefined} />,
    );
  })

  .post("/", async ({ params, body }) => {
    const row = await findInvitation({ editToken: params.token });
    if (!row) return invalid();
    const base = toData(row);
    const data = parseInvitationForm((body ?? {}) as Body, base);
    const errors = await validateInvitation(data);
    const action = `/edit/${params.token}`;
    if (Object.keys(errors).length) {
      return page(<InvitationForm mode="customer" data={data} errors={errors} action={action} uploadUrl={`${action}/upload`} />, 422);
    }
    await saveInvitation(row.id, data);
    return new Response(null, { status: 303, headers: { location: `${action}?ok=1` } });
  })

  .get("/preview", async ({ params }) => {
    const row = await findInvitation({ editToken: params.token });
    if (!row) return invalid();
    return page(getTheme(row.theme).render({ inv: toData(row), wishes: [], guest: "Nama Tamu", mode: "preview" }));
  })

  .post("/upload", async ({ params, body, request, server }) => {
    const row = await findInvitation({ editToken: params.token });
    if (!row) return Response.json({ error: "Link tidak valid." }, { status: 404 });
    if (rateLimited(`upload:${clientIp(request, server)}`, 60, 10 * 60_000))
      return Response.json({ error: "Terlalu banyak upload, coba lagi nanti." }, { status: 429 });
    const file = ((body ?? {}) as Body).file;
    if (!(file instanceof File)) return Response.json({ error: "File tidak ditemukan." }, { status: 400 });
    const res = await saveUpload(file);
    return Response.json(res, { status: "error" in res ? 400 : 200 });
  });
