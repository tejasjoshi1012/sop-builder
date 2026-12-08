export const C = {
  ink: "#1F2937",
  muted: "#6B7280",
  line: "#E5E7EB",
  soft: "#F3F4F6",
  white: "#FFFFFF",
  green: "#059669",
  red: "#DC2626",
  amber: "#D97706",
  blue: "#2563EB",
  violet: "#7C3AED",
};

/** Distinct, print-safe colours used to tell roles apart. */
export const ROLE_COLORS = [
  "#2563EB",
  "#059669",
  "#D97706",
  "#DC2626",
  "#7C3AED",
  "#0891B2",
  "#DB2777",
  "#65A30D",
];

export function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  const v = h.length === 3 ? h.split("").map((c) => c + c).join("") : h.padEnd(6, "0");
  return [
    parseInt(v.slice(0, 2), 16) || 0,
    parseInt(v.slice(2, 4), 16) || 0,
    parseInt(v.slice(4, 6), 16) || 0,
  ];
}

/** Mix `hex` with white. amount 0 = hex, 1 = white. */
export function tint(hex: string, amount: number): string {
  const [r, g, b] = hexToRgb(hex);
  const m = (c: number) => Math.round(c + (255 - c) * amount);
  return `#${[m(r), m(g), m(b)].map((x) => x.toString(16).padStart(2, "0")).join("")}`;
}

export function fmtDate(value: string, lang: "en" | "hi" | "gu"): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  const d = new Date(`${value}T00:00:00`);
  if (isNaN(d.getTime())) return value;
  const locale = lang === "en" ? "en-IN" : `${lang}-IN`;
  try {
    return new Intl.DateTimeFormat(locale, {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(d);
  } catch {
    return value;
  }
}

export const KIND_COLOR = (accent: string) => ({
  action: accent,
  decision: C.amber,
  check: C.green,
  handoff: C.violet,
});
