import { h } from "../../jsx";
import type { ThemeProps } from "../../lib/types";
import { InvitationShell, type ThemeConfig } from "./_shell";

// Art-deco navy & gold. Cover slides up; fade-up reveals.
const corner = `<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="1.1">
<path d="M3 117V3h114"/><path d="M11 117V11h106" opacity=".6"/>
<path d="M3 62c33 0 59-26 59-59"/><path d="M3 92c49 0 89-40 89-89" opacity=".7"/>
<path d="M19 19l26 26M19 31l14 14M31 19l14 14" opacity=".8"/>
<circle cx="11" cy="11" r="4" fill="currentColor"/><circle cx="62" cy="3" r="2.2" fill="currentColor"/><circle cx="3" cy="62" r="2.2" fill="currentColor"/>
</svg>`;

const divider = `<svg viewBox="0 0 240 24" fill="none" stroke="currentColor" stroke-width="1">
<path d="M0 12h92M148 12h92"/><path d="M120 1l11 11-11 11-11-11z" fill="currentColor" fill-opacity=".25"/>
<path d="M120 6l6 6-6 6-6-6z" fill="currentColor"/>
<circle cx="98" cy="12" r="2" fill="currentColor"/><circle cx="142" cy="12" r="2" fill="currentColor"/>
</svg>`;

const sparkle = `<svg viewBox="0 0 24 24" fill="#d9bd7c"><path d="M12 0l2.4 9.6L24 12l-9.6 2.4L12 24l-2.4-9.6L0 12l9.6-2.4z"/></svg>`;
const ring = `<svg viewBox="0 0 24 24" fill="none" stroke="#c9a961" stroke-width="1.2"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="3" r="1.6" fill="#c9a961"/></svg>`;

const crest = `<svg viewBox="0 0 200 70" fill="none" stroke="currentColor" stroke-width="1.1">
<path d="M14 68C14 32 52 6 100 6s86 26 86 62"/><path d="M30 68C30 40 62 20 100 20s70 20 70 48" opacity=".6"/>
<path d="M100 6v62M70 12l30 56 30-56" opacity=".45"/>
<path d="M100 0l4 6-4 6-4-6z" fill="currentColor"/>
</svg>`;

export const config: ThemeConfig = {
  id: "elegant-gold",
  name: "Elegant Gold",
  tagline: "Mewah, klasik, nuansa navy & emas art-deco",
  fontsHref:
    "https://fonts.googleapis.com/css2?family=Great+Vibes&family=Cormorant+Garamond:ital,wght@0,400;0,600;1,400&family=Jost:wght@300;400;500&display=swap",
  vars: {
    "--bg": "#0e1726",
    "--bg-alt": "#121d30",
    "--surface": "#16233a",
    "--text": "#efe7d6",
    "--muted": "#b3ab9a",
    "--accent": "#c9a961",
    "--accent-ink": "#0e1726",
    "--line": "rgba(201,169,97,.28)",
    "--overlay":
      "linear-gradient(180deg, rgba(14,23,38,.55), rgba(14,23,38,.9))",
    "--font-script": "'Great Vibes', cursive",
    "--font-display": "'Cormorant Garamond', serif",
    "--font-body": "'Jost', sans-serif",
    "--pattern":
      "repeating-linear-gradient(45deg, rgba(201,169,97,.05) 0 1px, transparent 1px 22px), repeating-linear-gradient(-45deg, rgba(201,169,97,.05) 0 1px, transparent 1px 22px)",
  },
  ornaments: { corner, divider, float: [sparkle, ring], crest },
  motion: { cover: "slide-up", reveal: "fade-up", parallax: 1, duration: 1.1 },
  css: `.theme-elegant-gold .card{background:linear-gradient(160deg,#18263f,#121d30)}
.theme-elegant-gold .hero-names,.theme-elegant-gold .cover-names{text-shadow:0 4px 30px rgba(0,0,0,.4)}
.theme-elegant-gold .cover-names .accent{color:#e6cf93}`,
  swatch: "linear-gradient(160deg,#0e1726 0%,#1d2c47 60%,#c9a961 160%)",
};

export default function ElegantGold(p: ThemeProps) {
  return <InvitationShell {...p} theme={config} />;
}
