/**
 * Theme registry. To add a theme:
 *   1. Create `src/views/themes/<id>.tsx` exporting `config` (ThemeConfig) and a default component.
 *   2. Register it below. It immediately gets /demo/<id>, appears in the admin
 *      theme picker and on the landing page catalogue.
 */
import type { Html } from "../../jsx";
import type { ThemeProps } from "../../lib/types";
import type { ThemeConfig } from "./_shell";
import ElegantGold, { config as elegantGold } from "./elegant-gold";
import FloralPastel, { config as floralPastel } from "./floral-pastel";
import JavaneseAdat, { config as javaneseAdat } from "./javanese-adat";

export interface ThemeEntry {
  config: ThemeConfig;
  render: (p: ThemeProps) => Html;
}

export const themes: Record<string, ThemeEntry> = {
  [elegantGold.id]: { config: elegantGold, render: ElegantGold },
  [floralPastel.id]: { config: floralPastel, render: FloralPastel },
  [javaneseAdat.id]: { config: javaneseAdat, render: JavaneseAdat },
};

export const themeIds = Object.keys(themes);
export const defaultTheme = elegantGold.id;

export function getTheme(id: string): ThemeEntry {
  return themes[id] ?? themes[defaultTheme]!;
}
