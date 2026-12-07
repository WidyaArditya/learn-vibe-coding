import { Elysia } from "elysia";
import { staticPlugin } from "@elysiajs/static";
import { join, normalize } from "node:path";
import { env } from "./env";
import { page } from "./jsx";
import { publicRoutes } from "./routes/public";
import { adminRoutes } from "./routes/admin";
import { editRoutes } from "./routes/edit";
import { UPLOAD_DIR } from "./lib/upload";
import { Unavailable } from "./views/unavailable";

const PUBLIC_DIR = join(import.meta.dir, "..", "public");
const isProd = process.env.NODE_ENV === "production";

const app = new Elysia()
  // Production: the plugin caches files in memory and lets browsers keep them for 1h.
  // Development: read the file fresh on every request. The plugin remembers each file's
  // size from the first request, so after editing a CSS/JS file it served a truncated copy.
  .use(
    isProd
      ? staticPlugin({ assets: "public", prefix: "/static", maxAge: 3600 })
      : new Elysia().get("/static/*", async ({ params }) => {
          const path = normalize(join(PUBLIC_DIR, params["*"]));
          if (!path.startsWith(PUBLIC_DIR + "/")) return new Response("Not found", { status: 404 });
          const file = Bun.file(path);
          if (!(await file.exists())) return new Response("Not found", { status: 404 });
          return new Response(file, { headers: { "cache-control": "no-cache" } });
        }),
  )

  // Uploaded files are served by hand (they appear at runtime; avoid path traversal).
  .get("/uploads/*", async ({ params }) => {
    const path = normalize(join(UPLOAD_DIR, params["*"]));
    if (!path.startsWith(UPLOAD_DIR + "/")) return new Response("Not found", { status: 404 });
    const file = Bun.file(path);
    if (!(await file.exists())) return new Response("Not found", { status: 404 });
    return new Response(file, { headers: { "cache-control": "public, max-age=31536000, immutable" } });
  })

  .get("/health", () => ({ ok: true }))
  .use(publicRoutes)
  .use(adminRoutes)
  .use(editRoutes)

  .onError(({ code, error }) => {
    if (code === "NOT_FOUND") {
      return page(Unavailable({ title: "Halaman tidak ditemukan", message: "Alamat yang Anda buka tidak tersedia." }), 404);
    }
    if (code === "VALIDATION" || code === "PARSE") {
      return new Response("Permintaan tidak valid", { status: 400 });
    }
    console.error(error);
    return page(Unavailable({ title: "Terjadi kesalahan", message: "Maaf, terjadi kesalahan pada server. Silakan coba lagi beberapa saat lagi." }), 500);
  })

  .listen(env.PORT);

console.log(`💌 Undangan running at ${env.BASE_URL} (port ${app.server?.port})`);
