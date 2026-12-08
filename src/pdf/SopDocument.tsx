import { Document, Page, View, Text, Image, Svg, Circle, Line, Polygon } from "@react-pdf/renderer";
import type { Sop, Step } from "@/lib/schema";
import { makeT, type TFn } from "@/lib/i18n";
import { brand } from "@/config/brand";
import { C, KIND_COLOR, ROLE_COLORS, fmtDate, tint } from "./theme";
import { FAMILY } from "./fonts";
import {
  Box,
  Bullet,
  Checkbox,
  Dot,
  KindBadge,
  Label,
  RoleChip,
  SectionTitle,
  T,
} from "./kit";
import { FlowMap, MapLegend, NODES_PER_PAGE, chunk, mapNodes } from "./FlowMap";

const M = 40; // page margin

type Ctx = {
  sop: Sop;
  t: TFn;
  accent: string;
  light: string;
  roleColor: (id: string) => string;
  roleName: (id: string) => string;
  d: (s: string) => string;
};

function makeCtx(sop: Sop): Ctx {
  const lang = sop.meta.language;
  const accent = /^#[0-9a-fA-F]{6}$/.test(sop.meta.accent) ? sop.meta.accent : brand.defaultAccent;
  return {
    sop,
    t: makeT(lang),
    accent,
    light: tint(accent, 0.92),
    roleColor: (id) => {
      const i = sop.roles.findIndex((r) => r.id === id);
      return i >= 0 ? ROLE_COLORS[i % ROLE_COLORS.length] : C.muted;
    },
    roleName: (id) => sop.roles.find((r) => r.id === id)?.name ?? "",
    d: (s) => fmtDate(s, lang),
  };
}

const filled = (a: string[]) => a.map((x) => x.trim()).filter(Boolean);

/* ------------------------------------------------------------------ */
/* running header / footer                                              */
/* ------------------------------------------------------------------ */

function Running({ x }: { x: Ctx }) {
  const { sop, t, accent } = x;
  const family = sop.meta.language === "hi" ? FAMILY.deva : sop.meta.language === "gu" ? FAMILY.guj : FAMILY.latin;
  return (
    <>
      <View fixed style={{ position: "absolute", top: 20, left: M, right: M }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", paddingBottom: 5, borderBottomWidth: 1.2, borderBottomColor: accent }}>
          <View style={{ flex: 1, paddingRight: 10 }}>
            <T style={{ fontSize: 7.5, color: C.muted, fontWeight: 700 }}>{sop.meta.orgName}</T>
          </View>
          <T style={{ fontSize: 7.5, color: C.muted }}>
            {[sop.meta.docNo, sop.meta.version && `v${sop.meta.version}`].filter(Boolean).join("  ·  ")}
          </T>
        </View>
      </View>
      <View fixed style={{ position: "absolute", bottom: 20, left: M, right: M, flexDirection: "row", justifyContent: "space-between" }}>
        <View style={{ flex: 1, paddingRight: 10 }}>
          <T style={{ fontSize: 7.5, color: C.muted }}>{sop.meta.title}</T>
        </View>
        <Text
          style={{ fontFamily: family, fontSize: 7.5, color: C.muted }}
          render={({ pageNumber, totalPages }) => `${t("pdf.page")} ${pageNumber} ${t("pdf.of")} ${totalPages}`}
        />
      </View>
    </>
  );
}

const pageStyle = { paddingTop: 50, paddingBottom: 46, paddingHorizontal: M, backgroundColor: C.white } as const;

/* ------------------------------------------------------------------ */
/* cover                                                                */
/* ------------------------------------------------------------------ */

function Cover({ x }: { x: Ctx }) {
  const { sop, t, accent, d } = x;
  const m = sop.meta;
  const cells: [string, string][] = [
    [t("pdf.docNo"), m.docNo],
    [t("pdf.version"), m.version],
    [t("pdf.dept"), m.department],
    [t("pdf.owner"), m.owner],
    [t("pdf.preparedBy"), m.preparedBy],
    [t("pdf.effective"), d(m.effectiveDate)],
    [t("pdf.review"), d(m.reviewDate)],
  ];
  const shown = cells.filter(([, v]) => v && v.trim());
  const nRoles = sop.roles.filter((r) => r.name.trim()).length;

  return (
    <Page size="A4" style={{ backgroundColor: C.white }}>
      <View style={{ height: 360, backgroundColor: accent, position: "relative" }}>
        <Svg width={595} height={360} viewBox="0 0 595 360" style={{ position: "absolute", left: 0, top: 0 }}>
          <Circle cx={520} cy={70} r={150} fill="#FFFFFF" fillOpacity={0.07} />
          <Circle cx={575} cy={250} r={90} fill="#FFFFFF" fillOpacity={0.07} />
          <Circle cx={470} cy={330} r={46} fill="#FFFFFF" fillOpacity={0.09} />
          <Line x1={44} y1={218} x2={104} y2={218} stroke="#FFFFFF" strokeWidth={3} />
        </Svg>
        <View style={{ position: "absolute", left: 44, top: 44, right: 44 }}>
          {m.logo ? (
            <View style={{ width: 92, height: 92, backgroundColor: C.white, borderRadius: 10, padding: 8, justifyContent: "center", alignItems: "center" }}>
              <Image src={m.logo} style={{ width: 76, height: 76, objectFit: "contain" }} />
            </View>
          ) : (
            <T style={{ color: C.white, fontSize: 13, fontWeight: 700, letterSpacing: 1.5, textTransform: "uppercase" }}>
              {m.orgName}
            </T>
          )}
        </View>
        <View style={{ position: "absolute", left: 44, top: 236, width: 440 }}>
          <T style={{ color: C.white, fontSize: 9, fontWeight: 700, letterSpacing: 2.4, opacity: 0.85, marginBottom: 8 }}>
            {t("pdf.sop")}
          </T>
          <T style={{ color: C.white, fontSize: 30, fontWeight: 700, lineHeight: 1.2 }}>{m.title || " "}</T>
          {m.logo && m.orgName ? (
            <T style={{ color: C.white, fontSize: 12, marginTop: 10, opacity: 0.95 }}>{m.orgName}</T>
          ) : null}
        </View>
      </View>

      <View style={{ paddingHorizontal: 44, paddingTop: 34 }}>
        <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
          {shown.map(([k, v]) => (
            <View key={k} style={{ width: "50%", marginBottom: 16, paddingRight: 14 }}>
              <Label>{k}</Label>
              <T style={{ fontSize: 11.5, fontWeight: 700, marginTop: 3 }}>{v}</T>
            </View>
          ))}
        </View>

        <View style={{ flexDirection: "row", marginTop: 10 }}>
          {[
            [String(sop.steps.length), t("pdf.stepsCount")],
            [String(nRoles), t("pdf.rolesCount")],
          ].map(([n, label]) => (
            <View
              key={label}
              style={{ backgroundColor: x.light, borderRadius: 8, paddingVertical: 12, paddingHorizontal: 18, marginRight: 12, minWidth: 100 }}
            >
              <Text style={{ fontFamily: FAMILY.latin, fontWeight: 700, fontSize: 24, color: accent }}>{n}</Text>
              <T style={{ fontSize: 8, color: C.muted, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.8 }}>{label}</T>
            </View>
          ))}
        </View>
      </View>
    </Page>
  );
}

/* ------------------------------------------------------------------ */
/* at a glance                                                          */
/* ------------------------------------------------------------------ */

function Glance({ x }: { x: Ctx }) {
  const { sop, t, accent, light } = x;
  const scopeIn = filled(sop.scopeIn);
  const scopeOut = filled(sop.scopeOut);
  const roles = sop.roles.filter((r) => r.name.trim());
  const defs = sop.definitions.filter((df) => df.term.trim());
  const prereq: [string, string[]][] = [
    [t("pdf.systems"), filled(sop.prereq.systems)],
    [t("pdf.documents"), filled(sop.prereq.documents)],
    [t("pdf.access"), filled(sop.prereq.access)],
    [t("pdf.materials"), filled(sop.prereq.materials)],
  ];
  const prereqShown = prereq.filter(([, l]) => l.length);
  const stepCount = (id: string) => sop.steps.filter((s) => s.roleId === id).length;

  return (
    <Page size="A4" style={pageStyle}>
      <Running x={x} />
      <SectionTitle accent={accent}>{t("pdf.glance")}</SectionTitle>

      {sop.purpose.trim() ? (
        <View style={{ backgroundColor: light, borderLeftWidth: 3, borderLeftColor: accent, borderRadius: 4, padding: 10, marginBottom: 10 }} wrap={false}>
          <Label color={accent}>{t("pdf.purpose")}</Label>
          <T style={{ fontSize: 10, marginTop: 3, lineHeight: 1.45 }}>{sop.purpose}</T>
        </View>
      ) : null}

      {sop.trigger.trim() || sop.outcome.trim() ? (
        <View style={{ flexDirection: "row", alignItems: "stretch", marginBottom: 10 }} wrap={false}>
          <Box style={{ flex: 1, padding: 9 }}>
            <Label>{t("pdf.trigger")}</Label>
            <T style={{ marginTop: 3, fontWeight: 700 }}>{sop.trigger || "—"}</T>
          </Box>
          <View style={{ width: 30, justifyContent: "center", alignItems: "center" }}>
            <Svg width={20} height={12} viewBox="0 0 20 12">
              <Line x1={0} y1={6} x2={13} y2={6} stroke={accent} strokeWidth={2} />
              <Polygon points="20,6 12,1 12,11" fill={accent} />
            </Svg>
          </View>
          <Box style={{ flex: 1, padding: 9 }}>
            <Label>{t("pdf.outcome")}</Label>
            <T style={{ marginTop: 3, fontWeight: 700 }}>{sop.outcome || "—"}</T>
          </Box>
        </View>
      ) : null}

      {sop.frequency.trim() ? (
        <View style={{ flexDirection: "row", marginBottom: 6 }}>
          <Label style={{ marginRight: 6, marginTop: 1 }}>{t("pdf.freq")}</Label>
          <T style={{ fontWeight: 700 }}>{sop.frequency}</T>
        </View>
      ) : null}

      {scopeIn.length || scopeOut.length ? (
        <>
          <SectionTitle accent={accent}>{t("pdf.scope")}</SectionTitle>
          <View style={{ flexDirection: "row" }} wrap={false}>
            <View style={{ flex: 1, paddingRight: 10 }}>
              {scopeIn.length ? <Label color={C.green} style={{ marginBottom: 4 }}>{t("pdf.in")}</Label> : null}
              {scopeIn.map((s, i) => <Bullet key={i} color={C.green}>{s}</Bullet>)}
            </View>
            <View style={{ flex: 1, paddingLeft: 10 }}>
              {scopeOut.length ? <Label color={C.red} style={{ marginBottom: 4 }}>{t("pdf.out")}</Label> : null}
              {scopeOut.map((s, i) => <Bullet key={i} color={C.red}>{s}</Bullet>)}
            </View>
          </View>
        </>
      ) : null}

      {roles.length ? (
        <>
          <SectionTitle accent={accent}>{t("pdf.roles")}</SectionTitle>
          {roles.map((r, i) => (
            <View key={r.id} style={{ flexDirection: "row", paddingVertical: 5, borderBottomWidth: 0.6, borderBottomColor: C.line }} wrap={false}>
              <Dot color={ROLE_COLORS[i % ROLE_COLORS.length]} size={8} mt={2} />
              <View style={{ flex: 1 }}>
                <T style={{ fontWeight: 700 }}>{r.name}</T>
                {r.duty.trim() ? <T style={{ fontSize: 8.5, color: C.muted }}>{r.duty}</T> : null}
              </View>
              <T style={{ fontSize: 8, color: C.muted }}>
                {`${t("pdf.stepsCount")}: ${stepCount(r.id)}`}
              </T>
            </View>
          ))}
        </>
      ) : null}

      {prereqShown.length ? (
        <>
          <SectionTitle accent={accent}>{t("pdf.prereq")}</SectionTitle>
          <View style={{ flexDirection: "row", flexWrap: "wrap", marginHorizontal: -4 }}>
            {prereqShown.map(([title, items]) => (
              <View key={title} style={{ width: "50%", padding: 4 }} wrap={false}>
                <Box style={{ padding: 9, backgroundColor: C.soft, borderColor: C.soft }}>
                  <Label color={accent} style={{ marginBottom: 4 }}>{title}</Label>
                  {items.map((it, i) => <Bullet key={i} color={accent}>{it}</Bullet>)}
                </Box>
              </View>
            ))}
          </View>
        </>
      ) : null}

      {defs.length ? (
        <>
          <SectionTitle accent={accent}>{t("pdf.defs")}</SectionTitle>
          {defs.map((df, i) => (
            <View key={i} style={{ flexDirection: "row", paddingVertical: 3 }} wrap={false}>
              <View style={{ width: 110, paddingRight: 8 }}>
                <T style={{ fontWeight: 700 }}>{df.term}</T>
              </View>
              <View style={{ flex: 1 }}>
                <T>{df.meaning}</T>
              </View>
            </View>
          ))}
        </>
      ) : null}
    </Page>
  );
}

/* ------------------------------------------------------------------ */
/* process map                                                          */
/* ------------------------------------------------------------------ */

function MapPages({ x }: { x: Ctx }) {
  const { sop, t, accent } = x;
  const pages = chunk(mapNodes(sop), NODES_PER_PAGE);
  return (
    <>
      {pages.map((nodes, i) => (
        <Page key={i} size="A4" style={pageStyle}>
          <Running x={x} />
          <SectionTitle accent={accent}>
            {i === 0 ? t("pdf.map") : `${t("pdf.map")} (${t("pdf.mapCont")})`}
          </SectionTitle>
          <T style={{ color: C.muted, marginBottom: 8, fontSize: 8.5 }}>{t("pdf.mapHint")}</T>
          <MapLegend sop={sop} t={t} />
          <FlowMap nodes={nodes} sop={sop} t={t} />
        </Page>
      ))}
    </>
  );
}

/* ------------------------------------------------------------------ */
/* procedure                                                            */
/* ------------------------------------------------------------------ */

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ width: "50%", paddingRight: 8, marginBottom: 4 }}>
      <Label>{label}</Label>
      <T style={{ fontSize: 8.5, marginTop: 1 }}>{value}</T>
    </View>
  );
}

function StepCard({ step, index, x }: { step: Step; index: number; x: Ctx }) {
  const { t, accent, light } = x;
  const condensed = x.sop.meta.detail === "condensed";
  const kc = KIND_COLOR(accent)[step.kind];
  const subs = step.subSteps.filter((s) => s.text.trim());
  const n = index + 1;
  const metaRows: [string, string][] = [
    [t("pdf.tools"), step.tools],
    [t("pdf.input"), step.input],
    [t("pdf.output"), step.output],
    [t("pdf.time"), step.duration],
  ];
  const meta = metaRows.filter(([, v]) => v.trim());
  const canSplit = subs.length > 6;
  const role = x.roleName(step.roleId);

  return (
    <View
      wrap={canSplit}
      minPresenceAhead={canSplit ? 90 : undefined}
      style={{ borderWidth: 0.8, borderColor: C.line, borderRadius: 7, marginBottom: 10, overflow: "hidden" }}
    >
      {/* header */}
      <View
        wrap={false}
        style={{ flexDirection: "row", alignItems: "center", backgroundColor: light, paddingVertical: 7, paddingHorizontal: 9, borderBottomWidth: 0.8, borderBottomColor: C.line }}
      >
        <KindBadge kind={step.kind} n={n} color={kc} size={22} />
        <View style={{ flex: 1, marginLeft: 8, paddingRight: 8 }}>
          <T style={{ fontSize: 7, fontWeight: 700, letterSpacing: 1, color: kc }}>{t(`pdf.k.${step.kind}` as const)}</T>
          <T style={{ fontSize: 11.5, fontWeight: 700, lineHeight: 1.25 }}>{step.title || `${t("pdf.step")} ${n}`}</T>
        </View>
        {role ? <RoleChip name={role} color={x.roleColor(step.roleId)} /> : null}
      </View>

      <View style={{ padding: 9 }}>
        {/* detailed actions */}
        {subs.map((s, i) => (
          <View key={s.id} wrap={false} style={{ marginBottom: 4 }}>
            <View style={{ flexDirection: "row" }}>
              <Checkbox />
              <View style={{ width: 24, marginLeft: 5 }}>
                <T style={{ fontSize: 8, color: C.muted, fontWeight: 700 }}>{`${n}.${i + 1}`}</T>
              </View>
              <View style={{ flex: 1 }}>
                <T style={{ fontSize: 9.2 }}>{s.text}</T>
              </View>
            </View>
            {s.note.trim() ? (
              <View
                style={{
                  marginLeft: 37,
                  marginTop: 2,
                  paddingVertical: 3,
                  paddingHorizontal: 7,
                  borderLeftWidth: 2.5,
                  borderLeftColor: s.noteKind === "warning" ? C.red : C.blue,
                  backgroundColor: s.noteKind === "warning" ? "#FEF2F2" : "#EFF6FF",
                  borderRadius: 2,
                }}
              >
                <T style={{ fontSize: 8.2 }}>
                  {`${s.noteKind === "warning" ? t("pdf.warning") : t("pdf.tip")}: ${s.note}`}
                </T>
              </View>
            ) : null}
          </View>
        ))}

        {/* decision outcomes */}
        {step.kind === "decision" && (step.yes.trim() || step.no.trim()) ? (
          <View style={{ flexDirection: "row", marginTop: 4 }} wrap={false}>
            <View style={{ flex: 1, marginRight: 4, backgroundColor: "#ECFDF5", borderRadius: 4, padding: 7 }}>
              <T style={{ fontSize: 7.5, fontWeight: 700, color: C.green, letterSpacing: 0.8 }}>{`${t("pdf.yes")}  →`}</T>
              <T style={{ fontSize: 8.8, marginTop: 1 }}>{step.yes || "—"}</T>
            </View>
            <View style={{ flex: 1, marginLeft: 4, backgroundColor: "#FEF2F2", borderRadius: 4, padding: 7 }}>
              <T style={{ fontSize: 7.5, fontWeight: 700, color: C.red, letterSpacing: 0.8 }}>{`${t("pdf.no")}  →`}</T>
              <T style={{ fontSize: 8.8, marginTop: 1 }}>{step.no || "—"}</T>
            </View>
          </View>
        ) : null}

        {/* extra detail */}
        {!condensed && meta.length ? (
          <View style={{ flexDirection: "row", flexWrap: "wrap", backgroundColor: C.soft, borderRadius: 4, padding: 7, marginTop: 5 }} wrap={false}>
            {meta.map(([k, v]) => <Meta key={k} label={k} value={v} />)}
          </View>
        ) : null}
        {condensed && (step.output.trim() || step.duration.trim()) ? (
          <T style={{ fontSize: 8, color: C.muted, marginTop: 4 }}>
            {[step.output && `${t("pdf.output")}: ${step.output}`, step.duration && `${t("pdf.time")}: ${step.duration}`]
              .filter(Boolean)
              .join("   ·   ")}
          </T>
        ) : null}
        {!condensed && step.qualityCheck.trim() ? (
          <View style={{ flexDirection: "row", marginTop: 5 }} wrap={false}>
            <Dot color={C.green} size={7} mt={2} />
            <View style={{ flex: 1 }}>
              <T style={{ fontSize: 8.5 }}>
                {`${t("pdf.check")}: ${step.qualityCheck}`}
              </T>
            </View>
          </View>
        ) : null}
        {!condensed && step.ifWrong.trim() ? (
          <View style={{ flexDirection: "row", marginTop: 4 }} wrap={false}>
            <Dot color={C.amber} size={7} mt={2} />
            <View style={{ flex: 1 }}>
              <T style={{ fontSize: 8.5 }}>
                {`${t("pdf.ifWrong")}: ${step.ifWrong}`}
              </T>
            </View>
          </View>
        ) : null}
      </View>
    </View>
  );
}

function Procedure({ x }: { x: Ctx }) {
  return (
    <Page size="A4" style={pageStyle}>
      <Running x={x} />
      <SectionTitle accent={x.accent}>{x.t("pdf.procedure")}</SectionTitle>
      {x.sop.steps.map((s, i) => (
        <StepCard key={s.id} step={s} index={i} x={x} />
      ))}
    </Page>
  );
}

/* ------------------------------------------------------------------ */
/* controls, records, sign-off                                          */
/* ------------------------------------------------------------------ */

function Table({
  cols,
  head,
  rows,
  x,
}: {
  cols: number[];
  head: string[];
  rows: string[][];
  x: Ctx;
}) {
  return (
    <View style={{ marginBottom: 6 }}>
      <View wrap={false} style={{ flexDirection: "row", backgroundColor: x.light, borderTopLeftRadius: 4, borderTopRightRadius: 4 }}>
        {head.map((h, i) => (
          <View key={i} style={{ flex: cols[i], padding: 5 }}>
            <Label color={x.accent}>{h}</Label>
          </View>
        ))}
      </View>
      {rows.map((r, ri) => (
        <View key={ri} wrap={false} style={{ flexDirection: "row", borderBottomWidth: 0.6, borderBottomColor: C.line }}>
          {r.map((c, i) => (
            <View key={i} style={{ flex: cols[i], padding: 5 }}>
              <T style={{ fontSize: 8.8, fontWeight: i === 0 ? 700 : 400 }}>{c || "—"}</T>
            </View>
          ))}
        </View>
      ))}
    </View>
  );
}

function BackMatter({ x }: { x: Ctx }) {
  const { sop, t, accent } = x;
  const c = sop.controls;
  const risks = c.risks.filter((r) => r.risk.trim());
  const kpis = c.kpis.filter((r) => r.name.trim());
  const records = c.records.filter((r) => r.name.trim());
  const related = filled(c.related);
  const revs = sop.revisions.filter((r) => r.version.trim() || r.change.trim());
  const approvals = sop.approvals.filter((a) => a.role.trim());
  const hasControls = risks.length || kpis.length || records.length || c.escalation.trim() || related.length;

  return (
    <Page size="A4" style={pageStyle}>
      <Running x={x} />
      {hasControls ? (
        <>
          <SectionTitle accent={accent}>{t("pdf.controls")}</SectionTitle>
          {risks.length ? (
            <>
              <Label style={{ marginBottom: 3 }}>{t("pdf.risks")}</Label>
              <Table x={x} cols={[1, 1]} head={[t("pdf.risk"), t("pdf.mitigation")]} rows={risks.map((r) => [r.risk, r.mitigation])} />
            </>
          ) : null}
          {kpis.length ? (
            <>
              <Label style={{ marginBottom: 3, marginTop: 6 }}>{t("pdf.kpis")}</Label>
              <Table x={x} cols={[2, 1]} head={[t("pdf.kpis"), t("pdf.target")]} rows={kpis.map((r) => [r.name, r.target])} />
            </>
          ) : null}
          {records.length ? (
            <>
              <Label style={{ marginBottom: 3, marginTop: 6 }}>{t("pdf.records")}</Label>
              <Table
                x={x}
                cols={[2, 2, 1]}
                head={[t("pdf.records"), t("pdf.location"), t("pdf.retention")]}
                rows={records.map((r) => [r.name, r.location, r.retention])}
              />
            </>
          ) : null}
          {c.escalation.trim() ? (
            <View wrap={false} style={{ backgroundColor: "#FFFBEB", borderLeftWidth: 3, borderLeftColor: C.amber, borderRadius: 4, padding: 9, marginTop: 8 }}>
              <Label color={C.amber}>{t("pdf.escalation")}</Label>
              <T style={{ fontSize: 10, fontWeight: 700, marginTop: 2 }}>{c.escalation}</T>
            </View>
          ) : null}
          {related.length ? (
            <View style={{ marginTop: 8 }}>
              <Label style={{ marginBottom: 3 }}>{t("pdf.related")}</Label>
              {related.map((r, i) => <Bullet key={i} color={accent}>{r}</Bullet>)}
            </View>
          ) : null}
        </>
      ) : null}

      {revs.length ? (
        <>
          <SectionTitle accent={accent}>{t("pdf.revisions")}</SectionTitle>
          <Table
            x={x}
            cols={[0.7, 1, 3, 1.3]}
            head={[t("pdf.version"), t("pdf.date"), t("pdf.change"), t("pdf.by")]}
            rows={revs.map((r) => [r.version, x.d(r.date), r.change, r.by])}
          />
        </>
      ) : null}

      {approvals.length ? (
        <View wrap={false}>
          <SectionTitle accent={accent}>{t("pdf.approvals")}</SectionTitle>
          <View style={{ flexDirection: "row", flexWrap: "wrap", marginHorizontal: -4 }}>
            {approvals.map((a, i) => (
              <View key={i} style={{ width: approvals.length === 2 ? "50%" : "33.33%", padding: 4 }}>
                <Box style={{ padding: 9, height: 108 }}>
                  <Label color={accent}>{a.role}</Label>
                  <T style={{ fontWeight: 700, fontSize: 10, marginTop: 3 }}>{a.name || " "}</T>
                  <View style={{ flex: 1 }} />
                  <View style={{ borderTopWidth: 0.8, borderTopColor: C.muted, paddingTop: 2 }}>
                    <T style={{ fontSize: 7, color: C.muted }}>{t("pdf.sign")}</T>
                  </View>
                  <View style={{ borderTopWidth: 0.8, borderTopColor: C.muted, paddingTop: 2, marginTop: 14 }}>
                    <T style={{ fontSize: 7, color: C.muted }}>{t("pdf.date")}</T>
                  </View>
                </Box>
              </View>
            ))}
          </View>
        </View>
      ) : null}

      {brand.footerCredit ? (
        <View style={{ marginTop: 18 }}>
          <T style={{ fontSize: 7.5, color: C.muted, textAlign: "center" }}>{brand.footerCredit}</T>
        </View>
      ) : null}
    </Page>
  );
}

/* ------------------------------------------------------------------ */
/* one-page quick checklist                                             */
/* ------------------------------------------------------------------ */

function QuickSheet({ x }: { x: Ctx }) {
  const { sop, t, accent } = x;
  const kc = KIND_COLOR(accent);
  return (
    <Page size="A4" style={pageStyle}>
      <Running x={x} />
      <SectionTitle accent={accent}>{t("pdf.quick")}</SectionTitle>
      <T style={{ color: C.muted, marginBottom: 8, fontSize: 8.5 }}>{t("pdf.quickHint")}</T>
      {sop.steps.map((s, i) => (
        <View key={s.id} wrap={false} style={{ flexDirection: "row", alignItems: "center", paddingVertical: 5, borderBottomWidth: 0.6, borderBottomColor: C.line }}>
          <Svg width={13} height={13} viewBox="0 0 13 13" style={{ marginRight: 8 }}>
            <Polygon points="0.8,0.8 12.2,0.8 12.2,12.2 0.8,12.2" stroke={C.muted} strokeWidth={1.1} fill="none" />
          </Svg>
          <KindBadge kind={s.kind} n={i + 1} color={kc[s.kind]} size={17} />
          <View style={{ flex: 1, marginLeft: 8, paddingRight: 8 }}>
            <T style={{ fontSize: 9.5, fontWeight: 700 }}>{s.title || `${t("pdf.step")} ${i + 1}`}</T>
          </View>
          {x.roleName(s.roleId) ? <RoleChip name={x.roleName(s.roleId)} color={x.roleColor(s.roleId)} /> : null}
        </View>
      ))}
    </Page>
  );
}

/* ------------------------------------------------------------------ */

export function SopDocument({ sop }: { sop: Sop }) {
  const x = makeCtx(sop);
  return (
    <Document
      title={sop.meta.title || "SOP"}
      author={sop.meta.orgName || brand.firmName}
      subject={sop.meta.docNo}
      creator="SOP Builder"
    >
      <Cover x={x} />
      <Glance x={x} />
      <MapPages x={x} />
      {sop.steps.length ? <Procedure x={x} /> : null}
      <BackMatter x={x} />
      {sop.meta.quickSheet && sop.steps.length ? <QuickSheet x={x} /> : null}
    </Document>
  );
}
