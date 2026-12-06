import { Elysia } from "elysia";
import { jwt } from "@elysiajs/jwt";
import { env } from "../env";

export const AUTH_COOKIE = "admin_session";
export const SESSION_DAYS = 7;

/** JWT plugin + `adminId` (null when not logged in) on every request context. */
export const auth = new Elysia({ name: "auth" })
  .use(jwt({ name: "jwt", secret: env.JWT_SECRET, exp: `${SESSION_DAYS}d` }))
  .derive({ as: "scoped" }, async ({ jwt, cookie }) => {
    const token = cookie[AUTH_COOKIE]?.value;
    if (typeof token !== "string" || !token) return { adminId: null as number | null };
    const payload = await jwt.verify(token);
    return { adminId: payload && payload.sub ? Number(payload.sub) : null };
  });

export const cookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  path: "/",
  secure: env.BASE_URL.startsWith("https://"),
  maxAge: SESSION_DAYS * 86400,
};
