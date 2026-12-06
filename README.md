# Undangan Digital

Digital wedding invitation web app for selling on Indonesian marketplaces. Built with Bun, ElysiaJS, Drizzle ORM and MySQL. The full spec is in [issue.md](issue.md).

## Quick start

```bash
bun install
cp .env.example .env              # set DATABASE_URL, JWT_SECRET (e.g. `openssl rand -hex 32`), BASE_URL
bun run db:migrate
bun run db:seed                   # admin@example.com / admin123 + demo invitation /u/budi-ani
bun run dev                       # http://localhost:3000
```

| URL | What |
| --- | --- |
| `/` | Landing page: theme catalogue, prices, WhatsApp order |
| `/demo/:theme` | Theme demo with dummy data (for marketplace screenshots) |
| `/u/:slug?to=Nama+Tamu` | Public invitation with the guest's name |
| `/admin` | Admin panel (create/edit, guest links, RSVP & wishes) |
| `/edit/:token` | Customer self-edit link (shown on the admin edit page) |

Scripts: `dev`, `start`, `db:generate` (after changing `src/db/schema.ts`), `db:migrate`, `db:seed`, `typecheck`, `test`.

## How it is organised

```
src/
  index.ts              app entry, static files, /uploads, error pages
  jsx.ts                tiny JSX runtime that ESCAPES BY DEFAULT (use raw() only for trusted SVG/scripts)
  db/                   schema.ts, client.ts, migrate.ts, seed.ts
  lib/                  invitations.ts (DB + form parsing), format.ts (id-ID dates, gcal, maps),
                        types.ts (InvitationData, shared by form/DB/themes), upload, ratelimit, demo-data
  routes/               public.tsx, admin.tsx, edit.tsx, auth.ts
  views/
    themes/             _shell.tsx (shared page), _motion.ts (motion contract), one file per theme, index.ts registry
    admin/              admin pages and the invitation form
public/
  css/invitation.css    invitation styles (CSS variables per theme)
  js/invitation.js      GSAP + ScrollTrigger + Lenis runtime, music, countdown, lightbox, forms
  js/admin.js           client-side image compression, uploads, repeaters, guest link generator
```

### Adding a theme
1. Copy `src/views/themes/elegant-gold.tsx` to `<new-id>.tsx` and change its `config`: colors (`vars`), fonts, SVG ornaments, motion preset (`cover`: slide-up / curtain / zoom-fade, `reveal`: fade-up / fade-scale / slide-side, `parallax`).
2. Register it in `src/views/themes/index.ts`.

The new theme then shows up in the admin picker, on the landing page and at `/demo/<new-id>`.

### Changing prices or packages
Edit `PACKAGES` and `FAQ` in `src/views/landing.tsx`. The brand name and seller WhatsApp number come from `.env`.

## Notes and decisions
- **Escaping:** `@kitajs/html` (behind `@elysiajs/html`) does not escape children by default, so the app uses its own small runtime in `src/jsx.ts` that does.
- **Public pages don't use Tailwind.** They use plain CSS (`public/css/invitation.css`) so guests' phones skip the Tailwind CDN runtime. Admin and landing pages use the Tailwind CDN.
- **Images are resized in the browser** (max 1600px, JPEG) before upload. The server accepts images up to 2 MB and MP3 up to 10 MB.
- **Motion:** only `transform` and `opacity` are animated. Parallax is halved and ornament layers are skipped on low-end devices. Reduced motion falls back to plain fades. If the CDN fails, all content becomes visible after 6 seconds.
- **Spam protection:** honeypot field plus in-memory rate limits (5 RSVPs or wishes per 10 minutes per IP per invitation, 10 logins per 10 minutes). Rate limits reset when the process restarts.
- **Greeting text** ("Assalamu'alaikum", QS quote) is in `src/views/themes/_shell.tsx`. A per-invitation religion option is a good v1.1 item.

## Deploy (small VPS)

```bash
cp .env.example .env    # BASE_URL=https://yourdomain.com, strong JWT_SECRET, DB_PASSWORD
docker compose up -d --build
docker compose exec app bun run db:seed
```

To try the Docker setup on a Mac without Docker Desktop: `brew install colima docker docker-compose docker-buildx && colima start`. The local `bun run dev` and the Docker app both use port 3000, so run one at a time.

Caddy for HTTPS (`/etc/caddy/Caddyfile`):
```
yourdomain.com {
  encode gzip zstd
  reverse_proxy 127.0.0.1:3000
}
```

Backups (daily cron):
```bash
docker compose exec -T db mysqldump -uroot -p"$DB_ROOT_PASSWORD" undangan | gzip > backup/db-$(date +%F).sql.gz
tar czf backup/uploads-$(date +%F).tgz uploads/
```

Without Docker: install MySQL 8, run `bun run db:migrate && bun run start` under systemd or pm2, and put Caddy in front.
