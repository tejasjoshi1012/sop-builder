import { Font } from "@react-pdf/renderer";

export const FAMILY = {
  latin: "Noto",
  deva: "NotoDeva",
  guj: "NotoGuj",
  sym: "NotoSym",
} as const;
export type Script = keyof typeof FAMILY;

let registeredBase: string | null = null;

/**
 * Registers the three font families used by the PDF.
 * `base` is where the .ttf files live: "/fonts" in the browser,
 * an absolute folder path in Node (see scripts/sample-pdf.tsx).
 * Fonts are only downloaded when text in that script is actually rendered.
 */
export function registerFonts(base: string) {
  if (registeredBase === base) return;
  const pair = (file: string) => [
    { src: `${base}/${file}-Regular.ttf`, fontWeight: 400 as const },
    { src: `${base}/${file}-Bold.ttf`, fontWeight: 700 as const },
  ];
  Font.register({ family: FAMILY.latin, fonts: pair("NotoSans") });
  Font.register({ family: FAMILY.deva, fonts: pair("NotoSansDevanagari") });
  Font.register({ family: FAMILY.guj, fonts: pair("NotoSansGujarati") });
  // Arrows and math symbols (→ ← ≥ ≤ ✓ ×) are missing from the text fonts.
  // Only a regular weight exists; bold text falls back to it.
  Font.register({
    family: FAMILY.sym,
    fonts: [
      { src: `${base}/NotoSansMath-Regular.ttf`, fontWeight: 400 as const },
      { src: `${base}/NotoSansMath-Regular.ttf`, fontWeight: 700 as const },
    ],
  });
  // Never hyphenate: it breaks words badly in Indic scripts and looks odd in English SOPs.
  Font.registerHyphenationCallback((word) => [word]);
  registeredBase = base;
}
