/**
 * Shared invitation page. A theme = ThemeConfig (colors, fonts, ornaments,
 * motion preset) passed into this shell. Themes may also override sections by
 * passing `slots` if they need a radically different layout.
 */
import { h, Fragment, raw, jsonScript, type Html } from "../../jsx";
import type { ThemeProps, EventItem } from "../../lib/types";
import {
  absoluteUrl, eventIso, formatDateDots, formatDateLong, formatTimeRange, googleCalendarUrl,
  mapsEmbedUrl, mapsSearchUrl, timeAgo,
} from "../../lib/format";
import { env } from "../../env";
import { HEAD_BOOT, MOTION_SCRIPTS, type MotionPreset } from "./_motion";

export interface ThemeConfig {
  id: string;
  name: string;
  tagline: string;
  /** Google Fonts stylesheet URL. */
  fontsHref: string;
  /** CSS custom properties, e.g. { "--bg": "#fff" }. See public/css/invitation.css. */
  vars: Record<string, string>;
  ornaments: {
    corner: string; // SVG, drawn top-left; mirrored for other corners
    divider: string; // SVG, wide & short
    float: string[]; // small SVGs drifting in the background
    crest?: string; // optional SVG above the names on the cover
  };
  motion: MotionPreset;
  /** Extra theme CSS. */
  css?: string;
  /** Card thumbnail background for the landing page. */
  swatch: string;
}

const svg = (s: string) => raw(s);
/** Make a URL safe inside CSS url('…'). */
const cssUrl = (u: string) => u.replace(/['"()\\\s]/g, (c) => encodeURIComponent(c));

function Corner({ t, pos, size = 110, speed }: { t: ThemeConfig; pos: "tl" | "tr" | "bl" | "br"; size?: number; speed?: number }) {
  const flip = { tl: "", tr: "flip-x", bl: "flip-y", br: "flip-xy" }[pos];
  return (
    <div class={`orn ${pos}`} style={`width:${size}px;height:${size}px`} data-speed={speed} aria-hidden="true">
      <div class="sway-slow" style="width:100%;height:100%">
        <div class={flip} style="width:100%;height:100%">{svg(t.ornaments.corner)}</div>
      </div>
    </div>
  );
}

function Floaters({ t, count = 5, seed = 1 }: { t: ThemeConfig; count?: number; seed?: number }) {
  if (!t.ornaments.float.length) return <></>;
  const items: Html[] = [];
  for (let i = 0; i < count; i++) {
    const r = (n: number) => ((Math.sin(seed * 97 + i * 31 + n * 13) + 1) / 2); // deterministic pseudo-random
    const size = 14 + Math.round(r(1) * 18);
    // Alternate left/right and stay in the outer 6% of the width so they never sit on text.
    const side = i % 2 === 0 ? "left" : "right";
    const top = Math.round(((i + r(3)) / count) * 86) + 4; // spread top-to-bottom
    const style = `${side}:${(r(2) * 6).toFixed(1)}%;top:${top}%;width:${size}px;height:${size}px;opacity:${(0.35 + r(4) * 0.4).toFixed(2)}`;
    items.push(
      <div class={`orn fl ${side === "left" ? "l" : "r"}`} style={style} data-speed={(-0.6 + r(5) * 1.4).toFixed(2)} aria-hidden="true">
        <div class="float" style={`width:100%;height:100%;animation-delay:-${(r(6) * 8).toFixed(1)}s`}>
          {svg(t.ornaments.float[i % t.ornaments.float.length]!)}
        </div>
      </div>,
    );
  }
  return <>{items}</>;
}

/**
 * Gallery = 1 wide photo + a grid (2 per row on phones, 3 on desktop).
 * Stretch the leftover photos so the last row never has a gap:
 *   m-full  phone: the single leftover photo spans the full row
 *   d-full  desktop: the single leftover photo spans the full row
 *   d-half  desktop: the two leftover photos split the row in half
 */
function galleryFill(i: number, total: number): string {
  if (i === 0) return "";
  const rest = total - 1; // photos in the grid
  const pos = i - 1; // position within the grid
  const cls: string[] = [];
  if (rest % 2 === 1 && pos === rest - 1) cls.push("m-full");
  if (rest % 3 === 1 && pos === rest - 1) cls.push("d-full");
  if (rest % 3 === 2 && pos >= rest - 2) cls.push("d-half");
  return cls.join(" ");
}

const Divider = ({ t }: { t: ThemeConfig }) => (
  <span class="divider reveal" aria-hidden="true">{svg(t.ornaments.divider)}</span>
);

function EventCard({ ev, couple }: { ev: EventItem; couple: string }) {
  const mapsLink = ev.mapsUrl || mapsSearchUrl(ev.venue, ev.address);
  return (
    <div class="card event">
      <h3>{ev.title}</h3>
      <p class="date">{formatDateLong(ev.date)}</p>
      <p class="time">{formatTimeRange(ev.startTime, ev.endTime, ev.timezone)}</p>
      <p class="venue">{ev.venue}</p>
      {ev.address && <p class="addr">{ev.address}</p>}
      <div class="actions">
        <a class="btn small" href={mapsLink} target="_blank" rel="noopener">📍 Lihat Lokasi</a>
        <a class="btn small ghost" href={googleCalendarUrl(ev, couple)} target="_blank" rel="noopener">🗓 Simpan Tanggal</a>
      </div>
      <div class="map-box" data-map={mapsEmbedUrl(ev.venue, ev.address)} hidden></div>
      <button type="button" class="btn small ghost" style="margin-top:12px" data-map-toggle>Tampilkan Peta</button>
    </div>
  );
}

const IgIcon = () =>
  raw(`<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>`);

export function InvitationShell(props: ThemeProps & { theme: ThemeConfig }) {
  const { theme: t, inv, wishes, guest, mode } = props;
  const couple = `${inv.groom.nickname} & ${inv.bride.nickname}`;
  const first = inv.events[0];
  const coverImg = inv.coverPhoto || inv.gallery[0] || "";
  const heroImg = inv.heroPhoto || inv.gallery[0] || coverImg;
  const breakImg1 = inv.break1Photo || inv.gallery[1] || coverImg;
  const breakImg2 = inv.break2Photo || inv.gallery[2] || coverImg;
  const title = `The Wedding of ${couple}`;
  const desc = first
    ? `${formatDateLong(first.date)} · ${first.venue}. Tanpa mengurangi rasa hormat, kami mengundang Anda untuk hadir.`
    : "Undangan Pernikahan";
  const base = mode === "demo" ? `/demo/${t.id}` : `/u/${inv.slug}`;
  const pageUrl = `${env.BASE_URL}${base}`;
  const vars = Object.entries(t.vars).map(([k, v]) => `${k}:${v}`).join(";");
  const isFake = mode !== "live"; // demo & preview never write to the DB
  const waOrder = `https://wa.me/${env.SELLER_WHATSAPP}?text=${encodeURIComponent(`Halo, saya mau pesan undangan digital tema ${t.name}`)}`;

  return (
    <html lang="id" class={`cover-${t.motion.cover}`}>
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <title>{title}</title>
        <meta name="description" content={desc} />
        <meta name="robots" content="noindex, nofollow" />
        <meta name="theme-color" content={t.vars["--bg"]} />
        <meta property="og:type" content="website" />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={desc} />
        <meta property="og:url" content={pageUrl} />
        {coverImg && <meta property="og:image" content={absoluteUrl(env.BASE_URL, coverImg)} />}
        <meta name="twitter:card" content="summary_large_image" />
        <script dangerouslySetInnerHTML={{ __html: HEAD_BOOT }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
        <link rel="stylesheet" href={t.fontsHref} />
        <link rel="stylesheet" href="/static/css/invitation.css" />
        <style dangerouslySetInnerHTML={{ __html: `:root{${vars}}${t.css ?? ""}` }} />
        {coverImg && <link rel="preload" as="image" href={coverImg} />}
      </head>
      <body class={`theme-${t.id} locked${mode === "demo" ? " is-demo" : ""}`}>
        {mode === "preview" && <div class="preview-bar">Mode pratinjau — RSVP & ucapan tidak disimpan</div>}

        {/* ================= COVER ================= */}
        <section id="cover" aria-label="Sampul undangan">
          <div class="cover-bg" style={coverImg ? `background-image:url('${cssUrl(coverImg)}')` : ""}></div>
          <div class="curtain l"></div>
          <div class="curtain r"></div>
          <Corner t={t} pos="tl" />
          <Corner t={t} pos="tr" />
          <Corner t={t} pos="bl" />
          <Corner t={t} pos="br" />
          <div class="cover-inner">
            {t.ornaments.crest && <div class="crest cover-anim">{svg(t.ornaments.crest)}</div>}
            <p class="upper cover-anim">The Wedding of</p>
            <h1 class="cover-names cover-anim">{inv.groom.nickname} <span class="accent">&amp;</span> {inv.bride.nickname}</h1>
            {first && <p class="upper cover-anim">{formatDateDots(first.date)}</p>}
            <div class="cover-guest cover-anim">
              <p>Kepada Yth. Bapak/Ibu/Saudara/i</p>
              <strong>{guest || "Tamu Undangan"}</strong>
              <button id="open-btn" class="btn" type="button">✉ Buka Undangan</button>
            </div>
          </div>
        </section>

        <main id="content">
          {/* ================= HERO ================= */}
          <section class="hero plx" id="home">
            <div class="plx-bg" data-speed="0.5" style={heroImg ? `background-image:url('${cssUrl(heroImg)}')` : ""}></div>
            <Floaters t={t} count={6} seed={2} />
            <div class="wrap reveal-group">
              <p class="upper">The Wedding of</p>
              <h2 class="hero-names">{inv.groom.nickname} &amp; {inv.bride.nickname}</h2>
              {first && <p class="font-display" style="font-size:18px">{formatDateLong(first.date)}</p>}
              <div class="scroll-hint">GULIR<span></span></div>
            </div>
          </section>

          {/* ================= QUOTE ================= */}
          {inv.quote && (
            <section class="section pattern">
              <Floaters t={t} count={4} seed={3} />
              <div class="wrap">
                <Divider t={t} />
                <p class="quote-text reveal">“{inv.quote}”</p>
                {inv.quoteSource && <p class="quote-src reveal">— {inv.quoteSource} —</p>}
                <Divider t={t} />
              </div>
            </section>
          )}

          {/* ================= COUPLE ================= */}
          <section class="section alt" id="couple">
            <Corner t={t} pos="tl" size={90} speed={0.3} />
            <Corner t={t} pos="tr" size={90} speed={0.3} />
            <div class="wrap">
              <p class="upper center reveal">Assalamu'alaikum Wr. Wb.</p>
              <p class="section-sub reveal" style="margin-top:12px">
                Dengan memohon rahmat dan ridho Allah SWT, kami bermaksud menyelenggarakan pernikahan <span style="white-space:nowrap">putra-putri</span> kami:
              </p>
              <div class="couple">
                {[inv.groom, null, inv.bride].map((p) =>
                  p === null ? (
                    <div class="amp reveal">&amp;</div>
                  ) : (
                    <div class="person reveal">
                      {p.photo && (
                        <div class="frame"><img src={p.photo} alt={p.name} loading="lazy" /></div>
                      )}
                      <p class="nick">{p.nickname}</p>
                      <p class="full">{p.name}</p>
                      {p.parents && <p class="muted" style="font-size:14px">{p === inv.groom ? "Putra" : "Putri"} dari {p.parents}</p>}
                      {p.instagram && (
                        <a class="ig" href={`https://instagram.com/${p.instagram}`} target="_blank" rel="noopener">
                          {IgIcon()} @{p.instagram}
                        </a>
                      )}
                    </div>
                  ),
                )}
              </div>
            </div>
          </section>

          {/* ================= PHOTO BREAK ================= */}
          {breakImg1 && (
            <section class="plx photo-break">
              <div class="plx-bg" data-speed="0.6" style={`background-image:url('${cssUrl(breakImg1)}')`}></div>
              <div class="wrap reveal">
                <p>“Dua jiwa, satu cerita — dan hari ini kami memulai babak terindahnya.”</p>
              </div>
            </section>
          )}

          {/* ================= EVENTS ================= */}
          {first && (
            <section class="section pattern" id="events">
              <Floaters t={t} count={5} seed={4} />
              <div class="wrap">
                <h2 class="section-title reveal">Save The Date</h2>
                <p class="section-sub reveal">Menuju hari bahagia kami</p>
                <div class="countdown reveal" data-countdown={eventIso(first.date, first.startTime, first.timezone)}>
                  {(["Hari", "Jam", "Menit", "Detik"] as const).map((l, i) => (
                    <div class="cd-box">
                      <span class="cd-num" data-cd={i}>00</span>
                      <span class="cd-label">{l}</span>
                    </div>
                  ))}
                </div>
                <div class="events reveal-group">
                  {inv.events.map((ev) => <EventCard ev={ev} couple={couple} />)}
                </div>
              </div>
            </section>
          )}

          {/* ================= LOVE STORY ================= */}
          {inv.stories.length > 0 && (
            <section class="section alt" id="story">
              <div class="wrap">
                <h2 class="section-title reveal">Love Story</h2>
                <Divider t={t} />
                <div class="timeline reveal-group" style="margin-top:28px">
                  {inv.stories.map((s) => (
                    <div class="story">
                      <p class="year">{s.year}</p>
                      <h3>{s.title}</h3>
                      <p class="muted" style="font-size:14px">{s.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* ================= GALLERY ================= */}
          {inv.gallery.length > 0 && (
            <section class="section" id="gallery">
              <div class="wrap">
                <h2 class="section-title reveal">Our Moments</h2>
                <p class="section-sub reveal">Sepenggal kisah yang kami abadikan</p>
                <div class="gallery reveal-group">
                  {inv.gallery.map((url, i) => (
                    <button type="button" class={galleryFill(i, inv.gallery.length)} data-lb={i} aria-label={`Foto ${i + 1}`}>
                      <img src={url} alt="" loading="lazy" decoding="async" />
                    </button>
                  ))}
                </div>
              </div>
            </section>
          )}

          {breakImg2 && (
            <section class="plx photo-break">
              <div class="plx-bg" data-speed="0.6" style={`background-image:url('${cssUrl(breakImg2)}')`}></div>
              <div class="wrap reveal">
                <p class="font-script" style="font-size:52px;font-style:normal">{couple}</p>
              </div>
            </section>
          )}

          {/* ================= RSVP ================= */}
          <section class="section pattern" id="rsvp">
            <Floaters t={t} count={4} seed={5} />
            <div class="wrap">
              <h2 class="section-title reveal">RSVP</h2>
              <p class="section-sub reveal">Mohon konfirmasi kehadiran Anda untuk membantu kami mempersiapkan acara.</p>
              <form class="card form reveal" method="post" action={`/u/${inv.slug}/rsvp`} data-ajax="rsvp">
                <input class="hp" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true" />
                <div>
                  <label for="rsvp-name">Nama</label>
                  <input class="input" id="rsvp-name" name="guest_name" required maxlength="100" value={guest ?? ""} placeholder="Nama Anda" />
                </div>
                <div>
                  <label>Konfirmasi Kehadiran</label>
                  <div class="radios">
                    {([["hadir", "Hadir"], ["tidak_hadir", "Tidak Hadir"], ["ragu", "Masih Ragu"]] as const).map(([v, l], i) => (
                      <label><input type="radio" name="attendance" value={v} required checked={i === 0} /><span>{l}</span></label>
                    ))}
                  </div>
                </div>
                <div>
                  <label for="rsvp-count">Jumlah Tamu</label>
                  <select id="rsvp-count" name="guest_count">
                    {[1, 2, 3, 4, 5].map((n) => <option value={n}>{n} orang</option>)}
                  </select>
                </div>
                <button class="btn" type="submit">Kirim Konfirmasi</button>
                <p class="form-msg" role="status"></p>
              </form>
            </div>
          </section>

          {/* ================= GIFT ================= */}
          {(inv.gifts.length > 0 || inv.giftAddress) && (
            <section class="section alt" id="gift">
              <div class="wrap">
                <h2 class="section-title reveal">Wedding Gift</h2>
                <p class="section-sub reveal">
                  Doa restu Anda merupakan karunia yang sangat berarti bagi kami. Namun jika memberi adalah ungkapan tanda kasih, Anda dapat memberi kado secara cashless.
                </p>
                <div class="gifts reveal-group">
                  {inv.gifts.map((g) => (
                    <div class="card gift">
                      <div>
                        <p class="prov">{g.provider.toUpperCase()}</p>
                        <p class="num">{g.accountNumber}</p>
                        <p class="name">a.n. {g.accountName}</p>
                      </div>
                      <button type="button" class="btn small" data-copy={g.accountNumber}>Salin</button>
                    </div>
                  ))}
                  {inv.giftAddress && (
                    <div class="card gift">
                      <div>
                        <p class="prov">🎁 KIRIM KADO</p>
                        <p class="name" style="color:var(--text);font-size:14px;margin-top:4px">{inv.giftAddress}</p>
                      </div>
                      <button type="button" class="btn small" data-copy={inv.giftAddress}>Salin</button>
                    </div>
                  )}
                </div>
              </div>
            </section>
          )}

          {/* ================= WISHES ================= */}
          <section class="section pattern" id="wishes">
            <div class="wrap">
              <h2 class="section-title reveal">Ucapan &amp; Doa</h2>
              <p class="section-sub reveal">Kirimkan doa dan ucapan terbaik untuk kedua mempelai</p>
              <div class="card reveal">
                <form class="form" method="post" action={`/u/${inv.slug}/wishes`} data-ajax="wish">
                  <input class="hp" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true" />
                  <input class="input" name="guest_name" required maxlength="100" value={guest ?? ""} placeholder="Nama" aria-label="Nama" />
                  <textarea name="message" required maxlength="1000" rows="4" placeholder="Tulis ucapan & doa…" aria-label="Ucapan"></textarea>
                  <button class="btn" type="submit">Kirim Ucapan</button>
                  <p class="form-msg" role="status"></p>
                </form>
                <p class="muted center" style="font-size:13px;margin-top:18px"><span id="wish-count">{wishes.length}</span> ucapan</p>
                <div class="wish-list" id="wish-list" data-lenis-prevent>
                  {wishes.map((w) => (
                    <div class="wish">
                      <b>{w.guestName}</b>
                      <p>{w.message}</p>
                      <small>{timeAgo(w.createdAt)}</small>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* ================= CLOSING ================= */}
          <section class="section alt center plx" id="closing">
            <Corner t={t} pos="tl" size={100} speed={0.4} />
            <Corner t={t} pos="tr" size={100} speed={0.4} />
            <Floaters t={t} count={5} seed={6} />
            <div class="wrap reveal-group">
              <p class="section-sub" style="margin-bottom:18px">
                Merupakan suatu kebahagiaan dan kehormatan bagi kami, apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu kepada kami.
              </p>
              <p class="upper">Wassalamu'alaikum Wr. Wb.</p>
              <p class="muted" style="margin-top:24px">Kami yang berbahagia,</p>
              <p class="closing-names">{couple}</p>
              <span class="divider" aria-hidden="true">{svg(t.ornaments.divider)}</span>
            </div>
          </section>
        </main>

        <footer class="footer">
          Dibuat dengan ♡ oleh <a href="/" target="_blank">{env.BRAND_NAME}</a>
        </footer>

        {/* ================= FLOATING UI ================= */}
        {inv.musicUrl && <audio id="bg-music" src={inv.musicUrl} loop preload="none"></audio>}
        <button id="music-btn" type="button" aria-label="Putar/jeda musik">
          {raw(`<svg class="disc" viewBox="0 0 40 40"><circle cx="20" cy="20" r="18" fill="currentColor" opacity=".15"/><circle cx="20" cy="20" r="18" fill="none" stroke="currentColor"/><circle cx="20" cy="20" r="11" fill="none" stroke="currentColor" opacity=".5"/><circle cx="20" cy="20" r="3.5" fill="currentColor"/></svg>`)}
        </button>
        {mode === "demo" && (
          <div class="demo-bar">
            <span>Contoh tema <b>{t.name}</b></span>
            <a class="btn small" href={waOrder} target="_blank" rel="noopener">Pesan Tema Ini</a>
          </div>
        )}
        <div id="toast" role="status" aria-live="polite"></div>
        <div id="lightbox" aria-modal="true" role="dialog">
          <img alt="" />
          <button class="lb-close" type="button" aria-label="Tutup">×</button>
          <button class="lb-prev" type="button" aria-label="Sebelumnya">‹</button>
          <button class="lb-next" type="button" aria-label="Berikutnya">›</button>
        </div>

        <script dangerouslySetInnerHTML={{
          __html: `window.__INV__=${jsonScript({ motion: t.motion, fake: isFake, gallery: inv.gallery }).value};`,
        }} />
        {MOTION_SCRIPTS.map((src) => <script src={src} defer></script>)}
        <script src="/static/js/invitation.js" defer></script>
      </body>
    </html>
  );
}
