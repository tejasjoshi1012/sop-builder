import { Svg, Polygon, Rect, Circle, Text, View } from "@react-pdf/renderer";
import type { ReactNode } from "react";
import type { Style } from "@react-pdf/types";
import { FAMILY, type Script } from "./fonts";
import { C } from "./theme";
import type { StepKind } from "@/lib/schema";

/* ---------- multi-script text ---------- */

const scriptOf = (cp: number): Script | null => {
  if ((cp >= 0x0900 && cp <= 0x097f) || (cp >= 0xa8e0 && cp <= 0xa8ff)) return "deva";
  if (cp >= 0x0a80 && cp <= 0x0aff) return "guj";
  // arrows, math operators, check mark, star
  if ((cp >= 0x2190 && cp <= 0x21ff) || (cp >= 0x2200 && cp <= 0x22ff) || cp === 0x2713 || cp === 0x2605) return "sym";
  return null;
};

/** Splits text into runs so each run can use the font that has its glyphs. */
export function segments(text: string): { script: Script; text: string }[] {
  const out: { script: Script; text: string }[] = [];
  for (const ch of text) {
    const cp = ch.codePointAt(0)!;
    let s = scriptOf(cp);
    const prev = out[out.length - 1];
    // joiners stay with the surrounding Indic run
    if (s === null && prev && (prev.script === "deva" || prev.script === "guj") && (cp === 0x200c || cp === 0x200d)) {
      s = prev.script;
    }
    const script: Script = s ?? "latin";
    if (prev && prev.script === script) prev.text += ch;
    else out.push({ script, text: ch });
  }
  return out;
}

type TProps = { children?: string | number | null; style?: Style | Style[]; wrap?: boolean };

/** Text that renders English, Hindi and Gujarati correctly, even mixed in one line. */
export function T({ children, style, wrap }: TProps) {
  const s = children == null ? "" : String(children);
  const segs = segments(s);
  const base: Style = { fontFamily: FAMILY.latin, fontSize: 9, color: C.ink, lineHeight: 1.4 };
  let merged: Style = Object.assign({}, base, ...(Array.isArray(style) ? style : style ? [style] : []));
  const indic = segs.some((g) => g.script === "deva" || g.script === "guj");
  if (indic) {
    // Letter-spacing breaks conjunct shaping in Indic scripts; tiny sizes hurt legibility.
    const { letterSpacing: _ls, ...rest } = merged as Record<string, unknown>;
    merged = rest as Style;
    if (typeof merged.fontSize === "number" && merged.fontSize < 8) merged = { ...merged, fontSize: 8 };
  }
  if (segs.length <= 1 && (segs[0]?.script ?? "latin") === "latin") {
    return <Text style={merged} wrap={wrap}>{s}</Text>;
  }
  return (
    <Text style={merged} wrap={wrap}>
      {segs.map((g, i) => (
        <Text key={i} style={{ fontFamily: FAMILY[g.script] }}>
          {g.text}
        </Text>
      ))}
    </Text>
  );
}

/* ---------- small building blocks ---------- */

export function Dot({ color, size = 6, mt = 3 }: { color: string; size?: number; mt?: number }) {
  return (
    <View
      style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: color, marginTop: mt, marginRight: 6 }}
    />
  );
}

export function Bullet({ color, children }: { color: string; children: string }) {
  return (
    <View style={{ flexDirection: "row", marginBottom: 3 }} wrap={false}>
      <Dot color={color} />
      <View style={{ flex: 1 }}>
        <T style={{ fontSize: 9 }}>{children}</T>
      </View>
    </View>
  );
}

export function Label({ children, color = C.muted, style }: { children: string; color?: string; style?: Style }) {
  return (
    <T style={{ fontSize: 7, fontWeight: 700, letterSpacing: 0.9, textTransform: "uppercase", color, ...style }}>
      {children}
    </T>
  );
}

export function SectionTitle({ accent, children }: { accent: string; children: string }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", marginTop: 14, marginBottom: 8 }} wrap={false} minPresenceAhead={50}>
      <View style={{ width: 4, height: 16, backgroundColor: accent, borderRadius: 2, marginRight: 8 }} />
      <T style={{ fontSize: 14, fontWeight: 700, color: C.ink }}>{children}</T>
    </View>
  );
}

export function RoleChip({ name, color }: { name: string; color: string }) {
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        borderWidth: 0.8,
        borderColor: color,
        borderRadius: 9,
        paddingVertical: 2,
        paddingHorizontal: 7,
        maxWidth: 170,
      }}
    >
      <View style={{ width: 5, height: 5, borderRadius: 2.5, backgroundColor: color, marginRight: 4 }} />
      <T style={{ fontSize: 8, color, fontWeight: 700 }}>{name}</T>
    </View>
  );
}

/** Numbered marker whose shape shows the kind of step: circle, diamond, square. */
export function KindBadge({
  kind,
  n,
  color,
  size = 20,
}: {
  kind: StepKind;
  n: number | string;
  color: string;
  size?: number;
}) {
  const h = size / 2;
  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ position: "absolute", left: 0, top: 0 }}>
        {kind === "decision" ? (
          <Polygon points={`${h},0 ${size},${h} ${h},${size} 0,${h}`} fill={color} />
        ) : kind === "check" ? (
          <Rect x={1} y={1} width={size - 2} height={size - 2} rx={3} fill={color} />
        ) : (
          <Circle cx={h} cy={h} r={h} fill={color} />
        )}
      </Svg>
      <View style={{ position: "absolute", left: 0, top: 0, width: size, height: size, justifyContent: "center" }}>
        <Text
          style={{
            fontFamily: FAMILY.latin,
            fontWeight: 700,
            fontSize: size * 0.4,
            color: C.white,
            textAlign: "center",
          }}
        >
          {String(n)}
        </Text>
      </View>
    </View>
  );
}

export function Box({ children, style }: { children: ReactNode; style?: Style }) {
  return <View style={{ borderWidth: 0.8, borderColor: C.line, borderRadius: 6, ...style }}>{children}</View>;
}

export function Checkbox({ size = 8, color = C.muted }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ marginTop: 2 }}>
      <Rect x={0.5} y={0.5} width={size - 1} height={size - 1} rx={1.5} stroke={color} strokeWidth={0.9} fill="none" />
    </Svg>
  );
}
