// Simple in-memory sliding-window rate limiter (single process is fine for v1).
const hits = new Map<string, number[]>();

export function rateLimited(key: string, max = 5, windowMs = 10 * 60_000): boolean {
  const now = Date.now();
  const list = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (list.length >= max) {
    hits.set(key, list);
    return true;
  }
  list.push(now);
  hits.set(key, list);
  return false;
}

// Prevent unbounded growth.
setInterval(() => {
  const now = Date.now();
  for (const [k, v] of hits) if (v.every((t) => now - t > 3600_000)) hits.delete(k);
}, 10 * 60_000).unref?.();

export function clientIp(request: Request, server: { requestIP(r: Request): { address: string } | null } | null): string {
  const fwd = request.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0]!.trim();
  return server?.requestIP(request)?.address ?? "unknown";
}
