// Date/time helpers. All public text is Bahasa Indonesia (id-ID locale).

export const TZ_OFFSET: Record<string, string> = { WIB: "+07:00", WITA: "+08:00", WIT: "+09:00" };

/** "2026-02-14" -> "Sabtu, 14 Februari 2026" */
export function formatDateLong(date: string): string {
  if (!date) return "";
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`));
}

/** "2026-02-14" -> "14 . 02 . 2026" */
export function formatDateDots(date: string): string {
  if (!date) return "";
  const [y, m, d] = date.split("-");
  return `${d} . ${m} . ${y}`;
}

/** "08:00" -> "08.00" (Indonesian style) */
export function formatTime(t: string): string {
  return t ? t.replace(":", ".") : "";
}

export function formatTimeRange(start: string, end: string, tz: string): string {
  return `${formatTime(start)} – ${end ? formatTime(end) : "Selesai"} ${tz}`;
}

/** ISO string with zone offset, used by the countdown. */
export function eventIso(date: string, time: string, tz: string): string {
  return `${date}T${time || "00:00"}:00${TZ_OFFSET[tz] ?? "+07:00"}`;
}

function gcalStamp(d: Date): string {
  return d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

export function googleCalendarUrl(ev: {
  title: string; date: string; startTime: string; endTime: string; timezone: string;
  venue: string; address: string;
}, coupleTitle: string): string {
  const start = new Date(eventIso(ev.date, ev.startTime, ev.timezone));
  const end = ev.endTime
    ? new Date(eventIso(ev.date, ev.endTime, ev.timezone))
    : new Date(start.getTime() + 2 * 3600_000);
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: `${ev.title} – ${coupleTitle}`,
    dates: `${gcalStamp(start)}/${gcalStamp(end)}`,
    details: `${ev.title} ${coupleTitle}`,
    location: [ev.venue, ev.address].filter(Boolean).join(", "),
  });
  return `https://calendar.google.com/calendar/render?${params}`;
}

export function mapsEmbedUrl(venue: string, address: string): string {
  const q = [venue, address].filter(Boolean).join(", ");
  return `https://maps.google.com/maps?q=${encodeURIComponent(q)}&output=embed`;
}

export function mapsSearchUrl(venue: string, address: string): string {
  const q = [venue, address].filter(Boolean).join(", ");
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
}

/** "3 hari lalu" style relative time for wishes. */
export function timeAgo(d: Date): string {
  const s = Math.max(1, Math.floor((Date.now() - d.getTime()) / 1000));
  const units: [number, string][] = [
    [31536000, "tahun"], [2592000, "bulan"], [604800, "minggu"],
    [86400, "hari"], [3600, "jam"], [60, "menit"],
  ];
  for (const [sec, label] of units) {
    if (s >= sec) return `${Math.floor(s / sec)} ${label} lalu`;
  }
  return "baru saja";
}

export function formatRupiah(n: number): string {
  return "Rp " + n.toLocaleString("id-ID");
}

/** "2026-12-01T..." -> "1 Des 2026" (admin tables) */
export function formatShortDate(d: Date | null | undefined): string {
  if (!d) return "-";
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Jakarta",
  }).format(d);
}

export function absoluteUrl(base: string, url: string): string {
  if (!url) return "";
  return /^https?:\/\//.test(url) ? url : `${base}${url.startsWith("/") ? "" : "/"}${url}`;
}

export function slugify(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 100);
}
