# Issue: Build a Wedding Invitation Web App (Undangan Digital) to Sell on Indonesian Marketplaces

## 1. Goal

Build a web app that creates **digital wedding invitations** (*undangan pernikahan digital*). We sell them as a product on Indonesian marketplaces (Shopee, Tokopedia, Lazada, TikTok Shop) and on Instagram/WhatsApp.

How a sale works:

1. A customer buys a package on the marketplace.
2. The seller (admin) creates an invitation in the admin panel and fills in the couple's data, or sends the customer an edit link.
3. The customer receives a public link, e.g. `https://domain.com/u/budi-ani`, and shares it with guests on WhatsApp.
4. Each guest gets a personalised link, e.g. `https://domain.com/u/budi-ani?to=Pak+Joko`.

The priority is a product that **works reliably and can be sold quickly**. Polish comes later.

## 2. Tech Stack (required)

| Concern        | Choice                                                     |
| -------------- | ---------------------------------------------------------- |
| Runtime / PM   | **Bun** (`bun install`, `bun run`, `bun test`)             |
| Web framework  | **ElysiaJS**                                               |
| ORM            | **Drizzle ORM** (`drizzle-orm/mysql2`) + **drizzle-kit**   |
| Database       | **MySQL 8**                                                |
| Views          | Server-rendered HTML via `@elysiajs/html` (JSX); a little Alpine.js/htmx for interactivity |
| Styling        | Tailwind CSS (CDN is fine for v1)                          |
| Auth (admin)   | `@elysiajs/jwt` + httpOnly cookie, passwords hashed with `Bun.password` |
| Static/uploads | `@elysiajs/static`, uploads stored in `./uploads` (S3/R2 later) |
| Validation     | Elysia's built-in `t` schemas                              |

Do not add a separate frontend framework (React/Next/Vue) in v1. Keep it a single Bun app.

## 3. Project Setup (create in this directory)

```
bun init -y
bun add elysia @elysiajs/html @elysiajs/static @elysiajs/jwt @elysiajs/cookie drizzle-orm mysql2
bun add -d drizzle-kit @types/bun
```

Suggested structure:

```
src/
  index.ts              # Elysia app entry
  db/
    client.ts           # mysql2 pool + drizzle instance
    schema.ts           # all tables
  routes/
    public.tsx          # invitation pages, RSVP, wishes
    admin.tsx           # dashboard, CRUD invitations
    auth.ts             # login/logout
  views/
    layouts/
    themes/             # one folder/component per theme
    admin/
  lib/                  # helpers (slug, date format id-ID, upload)
drizzle/                # generated migrations
uploads/                # user images & music (gitignored)
drizzle.config.ts
.env.example
```

Environment variables (`.env.example`):

```
DATABASE_URL=mysql://user:pass@localhost:3306/undangan
JWT_SECRET=change-me
BASE_URL=http://localhost:3000
PORT=3000
```

Scripts in `package.json`: `dev` (`bun --watch src/index.ts`), `start`, `db:generate`, `db:migrate`, `db:seed`.

## 4. Features (v1 / MVP)

### Public invitation page (`/u/:slug`)
- **Cover / opening screen** with "Kepada Yth. {guest name}", taken from the `?to=` query param, and a "Buka Undangan" button that starts the background music.
- **Couple section**: names, parents' names ("Putra/Putri dari Bapak … & Ibu …"), photos, Instagram handles.
- **Events**: one or more events (Akad Nikah / Pemberkatan, Resepsi), each with date, time, WIB/WITA/WIT time zone, venue, address and Google Maps link/embed. Include an "Add to Google Calendar" link.
- **Countdown timer** to the first event.
- **Quote / ayat** section (free text).
- **Love story** timeline (optional).
- **Photo gallery** with a lightbox.
- **RSVP form**: name, attendance (Hadir / Tidak Hadir / Ragu), number of guests.
- **Ucapan & Doa (wishes)**: public guestbook list, newest first.
- **Amplop Digital (digital gift)**: bank accounts and e-wallets (BCA, Mandiri, BRI, DANA, OVO, GoPay) with a copy-to-clipboard button, plus an optional gift delivery address.
- **Background music** with a play/pause toggle.
- Mobile-first: most guests open it from WhatsApp on a phone.
- Correct Open Graph meta tags (title, couple photo, date) so the WhatsApp link preview looks good.
- All public text in **Bahasa Indonesia**. Format dates with `id-ID` locale.

### Themes
- At least **3 themes** at launch (e.g. *Elegant Gold*, *Floral Pastel*, *Javanese/Adat*).
- A theme is a view component that receives the same invitation data object. Adding a theme should only mean adding one file plus registering it.
- Each theme has a public **demo page** (`/demo/:theme`) filled with dummy data, used in marketplace listings.

### Animation & Parallax (modern, elegant look)
Motion is a main selling point in marketplace screenshots and videos, so every theme must feel smooth and premium. It should not feel flashy.

- **Libraries** (loaded from CDN, no build step): **GSAP + ScrollTrigger** for scroll animations and parallax, and **Lenis** for smooth scrolling. Keep everything else CSS where possible.
- **Opening/cover**: soft fade + scale-in of the couple names. Clicking "Buka Undangan" slides the cover up (or opens like an envelope/curtain) to reveal the content.
- **Parallax**:
  - Hero/cover background image moves slower than the content (layered depth).
  - Decorative layers (flowers, leaves, ornaments, batik/gold frames) as separate transparent PNG/SVG layers drifting at different speeds.
  - Full-width photo "breaks" between sections with subtle parallax.
- **Scroll reveal**: sections and cards fade-up / slide-in with a small stagger as they enter the viewport. Use the same easing everywhere (e.g. `power2.out`, 0.8–1.2s).
- **Micro-interactions**: gentle floating/sway loop on ornaments, a ticking animation on countdown digits, a hover lift on gallery photos, a "copied!" toast on the gift copy button, and a rotating vinyl/disc music button while music plays.
- **Typography**: elegant script font for names (e.g. *Great Vibes*, *Parisienne*) plus a clean serif or sans font for body text (e.g. *Cormorant Garamond*, *Poppins*) via Google Fonts. Names may use a subtle text-reveal or handwriting (SVG stroke) animation.
- **Each theme defines its own motion preset** (ornament assets, reveal style, parallax intensity) on top of a shared animation helper in `src/views/themes/_motion.ts`, so new themes reuse it.
- **Performance and accessibility rules**:
  - Animate only `transform` and `opacity`. Never animate layout properties.
  - Reduce or disable parallax on low-end/mobile devices if it stutters; it must stay at 60fps on a mid-range Android phone.
  - Respect `prefers-reduced-motion`: turn off parallax and use simple fades.
  - Content must stay readable and usable if the JS fails to load (no hidden-forever elements).

### Admin panel (`/admin`)
- Login for the seller (single admin role is enough for v1; seed one admin user).
- List / search invitations, with status (draft, active, expired).
- Create / edit an invitation through a form covering every section above, including image and music upload.
- Choose theme and slug, and preview before publishing.
- **Guest list generator**: paste names (one per line) to get personalised WhatsApp share text/links per guest, with a copy button and a `wa.me` link.
- View RSVP summary (counts) and the wishes list; delete spam wishes.
- Set an expiry date per invitation (packages are often sold as "active for 6/12 months").

### Customer self-edit (nice to have, v1.1)
- Each invitation has a secret edit token link (`/edit/:token`) so customers can fill in their own data without admin access.

## 5. Data Model (Drizzle, MySQL)

High level; refine as needed.

- `admins`: id, email, password_hash, created_at
- `invitations`: id, slug (unique), theme, status, groom_name, groom_nickname, groom_parents, bride_name, bride_nickname, bride_parents, groom_photo, bride_photo, cover_photo, quote, music_url, edit_token, order_ref (marketplace order no.), expires_at, created_at, updated_at
- `events`: id, invitation_id, title, date, start_time, end_time, timezone, venue, address, maps_url, sort_order
- `gallery_photos`: id, invitation_id, url, sort_order
- `love_stories`: id, invitation_id, year, title, description, sort_order
- `gift_accounts`: id, invitation_id, type (bank/ewallet), provider, account_number, account_name
- `rsvps`: id, invitation_id, guest_name, attendance, guest_count, created_at
- `wishes`: id, invitation_id, guest_name, message, created_at

Use foreign keys with `ON DELETE CASCADE` from child tables to `invitations`.

## 6. Routes (overview)

| Method | Path                         | Purpose                        |
| ------ | ---------------------------- | ------------------------------ |
| GET    | `/`                          | Landing page / theme catalogue |
| GET    | `/demo/:theme`               | Theme demo                     |
| GET    | `/u/:slug`                   | Public invitation              |
| POST   | `/u/:slug/rsvp`              | Submit RSVP                    |
| POST   | `/u/:slug/wishes`            | Submit wish                    |
| GET    | `/admin/login`, POST same    | Admin login                    |
| GET    | `/admin`                     | Dashboard / list               |
| GET/POST | `/admin/invitations/new`   | Create                         |
| GET/POST | `/admin/invitations/:id`   | Edit                           |
| POST   | `/admin/invitations/:id/delete` | Delete                      |
| GET    | `/admin/invitations/:id/guests` | Guest link generator        |
| POST   | `/admin/upload`              | Image/music upload             |

Expired or draft invitations should return a friendly "Undangan tidak tersedia" page, not a 404 stack trace.

## 7. Non-functional Requirements

- Public page loads fast on 4G: compress images on upload (or limit size to about 1 MB), lazy-load the gallery.
- Basic rate limiting / honeypot field on RSVP and wishes to block spam.
- Escape all user content; JSX escaping by default, so never inject raw HTML from users.
- Never commit `.env` or `uploads/`.
- Runs with `bun run start` behind Nginx/Caddy on a small VPS (1 GB RAM is enough). A `Dockerfile` plus `docker-compose.yml` (app + MySQL) is a plus.

## 8. Milestones

1. **Setup**: Bun project, Elysia hello world, Drizzle config, MySQL connection, first migration, seed script.
2. **Data model**: all tables plus seed data for one demo invitation.
3. **Public page**: one theme fully working (all sections, RSVP, wishes, music, OG tags), including the animation & parallax layer.
4. **Admin**: login, invitation CRUD, uploads, guest link generator, RSVP/wishes view.
5. **More themes**: 2+ additional themes and demo pages.
6. **Landing page**: theme catalogue with prices/packages and a WhatsApp order button.
7. **Deploy**: VPS setup, domain, HTTPS, backups of MySQL and `uploads/`.

## 9. Definition of Done (v1)

- [ ] `bun install && bun run db:migrate && bun run db:seed && bun run dev` works on a fresh machine.
- [ ] Admin can create an invitation from scratch and publish it in under 10 minutes.
- [ ] Public link works on mobile and shows the guest name from `?to=`.
- [ ] RSVP and wishes are saved and visible in admin.
- [ ] Digital gift copy button works.
- [ ] 3 themes with demo pages ready to screenshot for marketplace listings.
- [ ] Every theme has an opening animation, scroll reveals and parallax that run smoothly on a mid-range Android phone and respect `prefers-reduced-motion`.
- [ ] Deployed on a public domain with HTTPS.

## 10. Out of Scope for v1

- Online payment / automatic marketplace order sync (orders are handled manually).
- Multi-tenant reseller accounts.
- Drag-and-drop theme builder.
- Live streaming or QR-code check-in at the venue (possible paid add-ons later).
