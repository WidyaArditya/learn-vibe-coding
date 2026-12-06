import { h } from "../../jsx";
import type { ThemeProps } from "../../lib/types";
import { InvitationShell, type ThemeConfig } from "./_shell";

// Sogan-brown batik with gold gunungan & kawung motif. Cover opens like gebyok doors.

const kawungTile = encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="44" height="44" viewBox="0 0 44 44"><g fill="none" stroke="#d4a64a" stroke-opacity=".22" stroke-width="1"><ellipse cx="22" cy="11" rx="6" ry="10"/><ellipse cx="22" cy="33" rx="6" ry="10"/><ellipse cx="11" cy="22" rx="10" ry="6"/><ellipse cx="33" cy="22" rx="10" ry="6"/></g><circle cx="22" cy="22" r="1.6" fill="#d4a64a" fill-opacity=".3"/></svg>`,
);

const corner = `<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="1.3">
<path d="M4 116V4h112"/>
<path d="M4 40c18 0 28-10 28-24 0-8-6-12-12-12-7 0-10 6-8 11 2 4 7 4 9 1"/>
<path d="M40 4c0 18 10 28 24 28 8 0 12-6 12-12 0-7-6-10-11-8-4 2-4 7-1 9"/>
<path d="M14 14c20 6 34 20 40 40" opacity=".7"/>
<path d="M54 54c4-8 12-10 18-6-4 6-12 9-18 6zM54 54c8-4 10-12 6-18-6 4-9 12-6 18z" fill="currentColor" fill-opacity=".35"/>
<circle cx="14" cy="14" r="3.5" fill="currentColor"/>
</svg>`;

const divider = `<svg viewBox="0 0 240 28" fill="none" stroke="currentColor" stroke-width="1">
<path d="M0 14h96M144 14h96"/>
<g fill="currentColor" fill-opacity=".3"><ellipse cx="120" cy="7" rx="4" ry="6"/><ellipse cx="120" cy="21" rx="4" ry="6"/><ellipse cx="113" cy="14" rx="6" ry="4"/><ellipse cx="127" cy="14" rx="6" ry="4"/></g>
<circle cx="120" cy="14" r="1.6" fill="currentColor"/>
<path d="M96 14c-4-4-10-4-12 0 2 4 8 4 12 0zM144 14c4-4 10-4 12 0-2 4-8 4-12 0z" fill="currentColor"/>
</svg>`;

const melati = `<svg viewBox="0 0 24 24"><g fill="#f6ecd8">${[0, 72, 144, 216, 288]
  .map((r) => `<ellipse cx="12" cy="6.5" rx="3.2" ry="5.5" transform="rotate(${r} 12 12)"/>`)
  .join("")}</g><circle cx="12" cy="12" r="2" fill="#d4a64a"/></svg>`;

const kawung = `<svg viewBox="0 0 24 24" fill="none" stroke="#d4a64a" stroke-width="1"><ellipse cx="12" cy="6" rx="3.5" ry="5.5"/><ellipse cx="12" cy="18" rx="3.5" ry="5.5"/><ellipse cx="6" cy="12" rx="5.5" ry="3.5"/><ellipse cx="18" cy="12" rx="5.5" ry="3.5"/></svg>`;

// Gunungan (kayon) silhouette with layered inner lines.
const crest = `<svg viewBox="0 0 120 150" fill="none" stroke="currentColor" stroke-width="1.3">
<path d="M60 4C74 30 100 58 110 96c4 18-6 34-20 40H30C16 130 6 114 10 96 20 58 46 30 60 4z" fill="currentColor" fill-opacity=".08"/>
<path d="M60 22C70 42 88 64 94 92c3 14-4 26-14 30H40c-10-4-17-16-14-30 6-28 24-50 34-70z" opacity=".7"/>
<path d="M60 40v84M60 60c-10 6-16 14-18 24M60 60c10 6 16 14 18 24M60 80c-8 4-12 10-13 18M60 80c8 4 12 10 13 18" opacity=".8"/>
<path d="M44 124h32v18H44z" fill="currentColor" fill-opacity=".2"/><path d="M52 124v18M68 124v18"/>
<circle cx="60" cy="40" r="3" fill="currentColor"/>
</svg>`;

export const config: ThemeConfig = {
  id: "javanese-adat",
  name: "Javanese Adat",
  tagline: "Adat Jawa: gunungan, batik kawung & warna sogan",
  fontsHref:
    "https://fonts.googleapis.com/css2?family=Pinyon+Script&family=Cinzel:wght@400;600&family=Lora:ital,wght@0,400;0,500;1,400&display=swap",
  vars: {
    "--bg": "#2a1b12",
    "--bg-alt": "#33221a",
    "--surface": "#3b281d",
    "--text": "#f4e8d2",
    "--muted": "#c7b293",
    "--accent": "#d4a64a",
    "--accent-ink": "#2a1b12",
    "--line": "rgba(212,166,74,.3)",
    "--overlay": "linear-gradient(180deg, rgba(42,27,18,.5), rgba(42,27,18,.92))",
    "--font-script": "'Pinyon Script', cursive",
    "--font-display": "'Cinzel', serif",
    "--font-body": "'Lora', serif",
    "--radius": "6px",
    "--pattern": `url("data:image/svg+xml,${kawungTile}")`,
  },
  ornaments: { corner, divider, float: [melati, kawung], crest },
  motion: { cover: "curtain", reveal: "slide-side", parallax: 0.9, duration: 1 },
  css: `.theme-javanese-adat .card{border-color:rgba(212,166,74,.45);box-shadow:inset 0 0 0 4px var(--surface),inset 0 0 0 5px rgba(212,166,74,.35)}
.theme-javanese-adat .crest{width:110px}
.theme-javanese-adat .person .full,.theme-javanese-adat .event .date{font-size:17px;letter-spacing:.04em}
.theme-javanese-adat .upper{letter-spacing:.3em}
.theme-javanese-adat #cover .curtain{background:#2a1b12}
.theme-javanese-adat .quote-text,.theme-javanese-adat .photo-break p:not(.font-script){font-family:'Lora',serif;font-size:18px;line-height:1.85}`,
  swatch: "linear-gradient(160deg,#2a1b12 0%,#4a2f1f 60%,#d4a64a 150%)",
};

export default function JavaneseAdat(p: ThemeProps) {
  return <InvitationShell {...p} theme={config} />;
}
