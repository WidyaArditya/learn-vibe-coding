/**
 * Shared animation layer.
 *
 * The runtime lives in `public/js/invitation.js` (GSAP + ScrollTrigger + Lenis,
 * loaded from CDN, no build step). Each theme only declares a MotionPreset; the
 * runtime reads it from `window.__INV__.motion`.
 *
 * Markup hooks the runtime understands (use them in any theme):
 *   .reveal                 fade/slide in when entering the viewport
 *   .reveal-group > *       children reveal with a stagger
 *   [data-speed="0.3"]      parallax layer; positive = slower than scroll, negative = faster
 *   .plx-bg                 full-bleed background inside a .plx container (photo "breaks")
 *   .cover-anim             elements animated on the opening cover (stagger)
 *   .sway / .sway-slow      CSS ornament float loop (pure CSS, cheap)
 *
 * Rules: animate only transform/opacity; everything is visible without JS;
 * `prefers-reduced-motion` disables parallax and uses plain fades.
 */

export interface MotionPreset {
  /** How the cover leaves after "Buka Undangan". */
  cover: "slide-up" | "curtain" | "zoom-fade";
  /** Scroll reveal style. */
  reveal: "fade-up" | "fade-scale" | "slide-side";
  /** Parallax strength multiplier (0 = off, 1 = normal). Halved on low-end devices. */
  parallax: number;
  /** Reveal duration in seconds (0.8–1.2 recommended). */
  duration: number;
}

export const MOTION_SCRIPTS = [
  "https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js",
  "https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js",
  "https://unpkg.com/lenis@1.1.13/dist/lenis.min.js",
];

/**
 * Runs in <head> before paint. Adds `js motion` classes (hides .reveal elements
 * until animated, turns the cover into an overlay). If the runtime has not
 * booted within 6s (CDN blocked, slow network) the classes are removed so the
 * content is never hidden forever.
 */
export const HEAD_BOOT = `document.documentElement.classList.add('js','motion');setTimeout(function(){if(!window.__invReady){document.documentElement.classList.remove('js','motion');document.body&&document.body.classList.remove('locked')}},6000);`;
