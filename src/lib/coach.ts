import type { Key } from "./i18n";
import type { Sop } from "./schema";

export type Issue = {
  key: Key;
  vars?: Record<string, string | number>;
  stage: number; // index in STAGES
  stepId?: string;
};

export const STAGES = [
  "basics",
  "purpose",
  "roles",
  "prereq",
  "steps",
  "controls",
  "signoff",
  "preview",
] as const;
export type StageId = (typeof STAGES)[number];
export const stageIndex = (id: StageId) => STAGES.indexOf(id);

const MAX_ACTIONS = 10;

/** Finds gaps that would make the SOP hard to follow. */
export function analyse(sop: Sop): Issue[] {
  const out: Issue[] = [];
  const m = sop.meta;
  if (!m.title.trim()) out.push({ key: "coach.noTitle", stage: 0 });
  if (!m.orgName.trim()) out.push({ key: "coach.noOrg", stage: 0 });
  if (!sop.purpose.trim()) out.push({ key: "coach.noPurpose", stage: 1 });
  if (sop.scopeIn.filter(Boolean).length === 0)
    out.push({ key: "coach.noScope", stage: 1 });
  if (sop.roles.filter((r) => r.name.trim()).length === 0)
    out.push({ key: "coach.noRoles", stage: 2 });
  if (sop.steps.length < 3) out.push({ key: "coach.fewSteps", stage: 4 });

  sop.steps.forEach((s, i) => {
    const n = i + 1;
    const base = { stage: 4, stepId: s.id, vars: { n } };
    if (!s.title.trim()) out.push({ key: "coach.stepNoTitle", ...base });
    if (!s.roleId) out.push({ key: "coach.stepNoRole", ...base });
    const subs = s.subSteps.filter((x) => x.text.trim());
    if (subs.length === 0) out.push({ key: "coach.stepNoSub", ...base });
    if (subs.length > MAX_ACTIONS)
      out.push({
        key: "coach.stepLong",
        ...base,
        vars: { n, m: subs.length },
      });
    if (s.kind === "action" && !s.output.trim())
      out.push({ key: "coach.stepNoOutput", ...base });
    if (s.kind === "decision" && (!s.yes.trim() || !s.no.trim()))
      out.push({ key: "coach.stepDecision", ...base });
  });

  if (!sop.approvals.some((a) => a.name.trim()))
    out.push({ key: "coach.noApprover", stage: 6 });
  return out;
}

/** Rough page estimate so the user can see the length before generating. */
export function estimatePages(sop: Sop): number {
  let units = 0;
  const condensed = sop.meta.detail === "condensed";
  for (const s of sop.steps) {
    const subs = s.subSteps.filter((x) => x.text.trim()).length;
    units += 2.2 + subs * 1.0;
    if (!condensed) {
      const meta = [s.tools, s.input, s.output, s.duration].filter(Boolean).length;
      units += meta ? 1.6 : 0;
      units += s.qualityCheck ? 0.6 : 0;
      units += s.ifWrong ? 0.6 : 0;
    }
    if (s.kind === "decision") units += 1.4;
  }
  const procPages = units / 40;
  const mapPages = Math.max(1, Math.ceil((sop.steps.length + 2) / 20));
  const fixed = 1 + 1 + mapPages + 1 + 1; // cover, glance, map, controls, sign-off
  return Math.max(fixed, Math.round(fixed + procPages + (sop.meta.quickSheet ? 1 : 0)));
}
