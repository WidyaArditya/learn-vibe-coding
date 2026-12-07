import { h } from "../../jsx";
import type { ThemeProps } from "../../lib/types";
import { InvitationShell, type ThemeConfig } from "./_shell";

// Soft cream, blush roses & sage leaves. Cover zooms out; reveals scale in.

/** A 5-petal flower as SVG elements. */
function flower(cx: number, cy: number, r: number, petal: string, center: string): string {
  let s = "";
  for (let i = 0; i < 5; i++) {
    s += `<ellipse cx="${cx}" cy="${cy - r * 0.55}" rx="${r * 0.42}" ry="${r * 0.6}" fill="${petal}" transform="rotate(${i * 72} ${cx} ${cy})"/>`;
  }
  return s + `<circle cx="${cx}" cy="${cy}" r="${r * 0.26}" fill="${center}"/>`;
}
const leaf = (x: number, y: number, rot: number, len = 22) =>
  `<path d="M${x} ${y}c${len * 0.3} ${-len * 0.45} ${len * 0.85} ${-len * 0.5} ${len} ${-len * 0.2}c${-len * 0.25} ${len * 0.45} ${-len * 0.7} ${len * 0.5} ${-len} ${len * 0.2}z" fill="#a9bfa5" transform="rotate(${rot} ${x} ${y})"/>`;

const corner = `<svg viewBox="0 0 140 140">
<path d="M4 136C20 80 60 30 136 6" fill="none" stroke="#9bb39a" stroke-width="1.6"/>
${leaf(30, 92, -30)}${leaf(46, 70, 10)}${leaf(62, 52, -50, 18)}${leaf(86, 34, 0, 18)}${leaf(20, 114, 40, 18)}
${flower(28, 28, 22, "#f2c4ca", "#d98b96")}${flower(62, 18, 12, "#f8dfe2", "#e9a3ad")}${flower(14, 62, 13, "#f8dfe2", "#e9a3ad")}
<circle cx="100" cy="22" r="3" fill="#e9a3ad"/><circle cx="110" cy="14" r="2" fill="#f2c4ca"/>
</svg>`;

const divider = `<svg viewBox="0 0 240 30">
<path d="M10 15h80M150 15h80" stroke="#c9a3a7" stroke-width="1"/>
${leaf(98, 16, -160, 16)}${leaf(142, 14, -20, 16)}
${flower(120, 15, 13, "#f2c4ca", "#d98b96")}
</svg>`;

const petal = `<svg viewBox="0 0 20 30"><path d="M10 0C19 8 19 22 10 30 1 22 1 8 10 0z" fill="#f2c4ca"/></svg>`;
const petal2 = `<svg viewBox="0 0 20 30"><path d="M10 0C19 8 19 22 10 30 1 22 1 8 10 0z" fill="#f8dfe2"/></svg>`;
const leafFloat = `<svg viewBox="0 0 30 30">${leaf(4, 24, -40, 26)}</svg>`;

const crest = `<svg viewBox="0 0 200 70">
${leaf(70, 40, -170, 26)}${leaf(130, 36, -10, 26)}${leaf(80, 52, 160, 20)}${leaf(120, 50, 20, 20)}
${flower(100, 36, 26, "#f2c4ca", "#d98b96")}${flower(68, 30, 11, "#f8dfe2", "#e9a3ad")}${flower(132, 28, 11, "#f8dfe2", "#e9a3ad")}
</svg>`;

export const config: ThemeConfig = {
  id: "floral-pastel",
  name: "Floral Pastel",
  tagline: "Lembut & romantis dengan bunga pastel",
  fontsHref:
    "https://fonts.googleapis.com/css2?family=Parisienne&family=Playfair+Display:ital,wght@0,400;0,600;1,400&family=Poppins:wght@300;400;500&display=swap",
  vars: {
    "--bg": "#fbf6f1",
    "--bg-alt": "#f6ece6",
    "--surface": "#fffdfb",
    "--text": "#5b4746",
    "--muted": "#765f5c",
    "--accent": "#c97a86",
    "--accent-ink": "#fff",
    "--line": "rgba(201,122,134,.22)",
    "--overlay": "linear-gradient(180deg, rgba(91,71,70,.25), rgba(91,71,70,.7))",
    "--font-script": "'Parisienne', cursive",
    "--font-display": "'Playfair Display', serif",
    "--font-body": "'Poppins', sans-serif",
    "--radius": "26px",
    "--pattern":
      "radial-gradient(circle at 12% 18%, rgba(242,196,202,.35), transparent 32%), radial-gradient(circle at 88% 80%, rgba(169,191,165,.3), transparent 30%)",
  },
  ornaments: { corner, divider, float: [petal, petal2, leafFloat], crest },
  motion: { cover: "zoom-fade", reveal: "fade-scale", parallax: 0.8, duration: 1.2 },
  css: `.theme-floral-pastel .orn{color:#c97a86}
.theme-floral-pastel .person .frame{border-radius:50%;width:220px;height:220px}
.theme-floral-pastel .person .frame img{border-radius:50%}
.theme-floral-pastel .section-title{font-size:48px}
.theme-floral-pastel .btn.ghost,.theme-floral-pastel .person .ig,.theme-floral-pastel .quote-src,.theme-floral-pastel .story .year,.theme-floral-pastel .gift .prov,.theme-floral-pastel .footer a{color:#9e4d61;border-color:#9e4d61}
.theme-floral-pastel .btn:not(.ghost){background:#a8566a}`,
  swatch: "linear-gradient(160deg,#fbf6f1 0%,#f6dfe2 55%,#a9bfa5 140%)",
};

export default function FloralPastel(p: ThemeProps) {
  return <InvitationShell {...p} theme={config} />;
}
