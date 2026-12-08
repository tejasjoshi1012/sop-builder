import { Svg, Line, Polygon, View } from "@react-pdf/renderer";
import type { Sop, Step } from "@/lib/schema";
import type { TFn } from "@/lib/i18n";
import { C, KIND_COLOR, ROLE_COLORS } from "./theme";
import { KindBadge, T } from "./kit";

export const MAP_W = 515;
const COLS = 4;
const NODE_W = 108;
const NODE_H = 66;
const PITCH = 100;
const GAP = (MAP_W - COLS * NODE_W) / (COLS - 1);
const PILL_H = 26;
export const NODES_PER_PAGE = 20;

export type MapNode =
  | { type: "start" }
  | { type: "end" }
  | { type: "step"; step: Step; index: number };

export function mapNodes(sop: Sop): MapNode[] {
  return [
    { type: "start" },
    ...sop.steps.map<MapNode>((step, index) => ({ type: "step", step, index })),
    { type: "end" },
  ];
}

export function chunk<T>(arr: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
}

const trunc = (s: string, n: number) => (s.length > n ? s.slice(0, n - 1).trimEnd() + "…" : s);

type Pos = { x: number; y: number; row: number };
const place = (i: number): Pos => {
  const row = Math.floor(i / COLS);
  let col = i % COLS;
  if (row % 2 === 1) col = COLS - 1 - col;
  return { x: col * (NODE_W + GAP), y: row * PITCH, row };
};

function Arrow({ x1, y1, x2, y2 }: { x1: number; y1: number; x2: number; y2: number }) {
  // Straight line plus a small triangular head at (x2, y2).
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const head = 5;
  const bx = x2 - ux * head;
  const by = y2 - uy * head;
  const px = -uy * 3;
  const py = ux * 3;
  return (
    <>
      <Line x1={x1} y1={y1} x2={bx} y2={by} stroke="#9CA3AF" strokeWidth={1.4} />
      <Polygon points={`${x2},${y2} ${bx + px},${by + py} ${bx - px},${by - py}`} fill="#9CA3AF" />
    </>
  );
}

/** Snake-layout flow diagram for one page worth of nodes. */
export function FlowMap({ nodes, sop, t }: { nodes: MapNode[]; sop: Sop; t: TFn }) {
  const accent = sop.meta.accent;
  const kc = KIND_COLOR(accent);
  const rows = Math.ceil(nodes.length / COLS);
  const height = (rows - 1) * PITCH + NODE_H;
  const roleColor = (id: string) => {
    const i = sop.roles.findIndex((r) => r.id === id);
    return i >= 0 ? ROLE_COLORS[i % ROLE_COLORS.length] : C.muted;
  };
  const roleName = (id: string) => sop.roles.find((r) => r.id === id)?.name ?? "";

  const top = (n: MapNode, p: Pos) => p.y + (n.type === "step" ? 0 : (NODE_H - PILL_H) / 2);
  const bottom = (n: MapNode, p: Pos) => p.y + (n.type === "step" ? NODE_H : (NODE_H + PILL_H) / 2);

  return (
    <View style={{ width: MAP_W, height, position: "relative", marginTop: 6 }}>
      <Svg width={MAP_W} height={height} viewBox={`0 0 ${MAP_W} ${height}`} style={{ position: "absolute", left: 0, top: 0 }}>
        {nodes.slice(0, -1).map((n, i) => {
          const a = place(i);
          const b = place(i + 1);
          const next = nodes[i + 1];
          if (a.row === b.row) {
            const y = a.y + NODE_H / 2;
            const ltr = a.row % 2 === 0;
            return (
              <Arrow
                key={i}
                x1={ltr ? a.x + NODE_W : a.x}
                y1={y}
                x2={ltr ? b.x : b.x + NODE_W}
                y2={y}
              />
            );
          }
          const cx = a.x + NODE_W / 2;
          return <Arrow key={i} x1={cx} y1={bottom(n, a)} x2={cx} y2={top(next, b)} />;
        })}
      </Svg>

      {nodes.map((n, i) => {
        const p = place(i);
        if (n.type !== "step") {
          return (
            <View
              key={i}
              style={{
                position: "absolute",
                left: p.x,
                top: p.y + (NODE_H - PILL_H) / 2,
                width: NODE_W,
                height: PILL_H,
                borderRadius: PILL_H / 2,
                backgroundColor: accent,
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <T style={{ color: C.white, fontWeight: 700, fontSize: 9, letterSpacing: 1.2 }}>
                {n.type === "start" ? t("pdf.start") : t("pdf.end")}
              </T>
            </View>
          );
        }
        const s = n.step;
        const col = roleColor(s.roleId);
        return (
          <View
            key={i}
            style={{
              position: "absolute",
              left: p.x,
              top: p.y,
              width: NODE_W,
              height: NODE_H,
              backgroundColor: C.white,
              borderWidth: 0.8,
              borderColor: C.line,
              borderTopWidth: 3,
              borderTopColor: col,
              borderRadius: 5,
              paddingHorizontal: 6,
              paddingTop: 5,
              overflow: "hidden",
            }}
          >
            <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 3 }}>
              <KindBadge kind={s.kind} n={n.index + 1} color={kc[s.kind]} size={17} />
              <View style={{ flex: 1, marginLeft: 5 }}>
                <T style={{ fontSize: 6.5, color: col, fontWeight: 700 }}>{trunc(roleName(s.roleId), 22)}</T>
              </View>
            </View>
            <T style={{ fontSize: 7.8, fontWeight: 700, lineHeight: 1.25 }}>{trunc(s.title || "—", 58)}</T>
          </View>
        );
      })}
    </View>
  );
}

export function MapLegend({ sop, t }: { sop: Sop; t: TFn }) {
  const kc = KIND_COLOR(sop.meta.accent);
  const kinds = ["action", "decision", "check", "handoff"] as const;
  return (
    <View style={{ marginBottom: 6 }}>
      <View style={{ flexDirection: "row", flexWrap: "wrap", marginBottom: 6 }}>
        {kinds.map((k) => (
          <View key={k} style={{ flexDirection: "row", alignItems: "center", marginRight: 14, marginBottom: 3 }}>
            <KindBadge kind={k} n="" color={kc[k]} size={13} />
            <View style={{ marginLeft: 4 }}>
              <T style={{ fontSize: 7.5, fontWeight: 700 }}>{t(`pdf.k.${k}` as const)}</T>
            </View>
          </View>
        ))}
      </View>
      <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
        {sop.roles
          .filter((r) => r.name.trim())
          .map((r, i) => (
            <View key={r.id} style={{ flexDirection: "row", alignItems: "center", marginRight: 12, marginBottom: 3 }}>
              <View style={{ width: 8, height: 4, borderRadius: 1, backgroundColor: ROLE_COLORS[i % ROLE_COLORS.length], marginRight: 4 }} />
              <T style={{ fontSize: 7.5 }}>{r.name}</T>
            </View>
          ))}
      </View>
    </View>
  );
}
