import { z } from "zod";
import { brand } from "@/config/brand";

export const LANGS = ["en", "hi", "gu"] as const;
export type Lang = (typeof LANGS)[number];
export const LANG_NAMES: Record<Lang, string> = {
  en: "English",
  hi: "हिन्दी",
  gu: "ગુજરાતી",
};

export const STEP_KINDS = ["action", "decision", "check", "handoff"] as const;
export type StepKind = (typeof STEP_KINDS)[number];

const str = z.string().default("");
const strList = z.array(z.string()).default([]);

export const SubStepSchema = z.object({
  id: z.string(),
  text: str,
  note: str,
  noteKind: z.enum(["tip", "warning"]).default("tip"),
});

export const StepSchema = z.object({
  id: z.string(),
  title: str,
  kind: z.enum(STEP_KINDS).default("action"),
  roleId: str,
  subSteps: z.array(SubStepSchema).default([]),
  tools: str,
  input: str,
  output: str,
  duration: str,
  qualityCheck: str,
  ifWrong: str,
  yes: str,
  no: str,
});

export const SopSchema = z.object({
  meta: z.object({
    title: str,
    orgName: str,
    department: str,
    docNo: str,
    version: z.string().default("1.0"),
    owner: str,
    preparedBy: str,
    effectiveDate: str,
    reviewDate: str,
    language: z.enum(LANGS).default("en"),
    accent: z.string().default(brand.defaultAccent),
    logo: z.string().nullable().default(null),
    detail: z.enum(["standard", "condensed"]).default("standard"),
    quickSheet: z.boolean().default(false),
  }),
  purpose: str,
  scopeIn: strList,
  scopeOut: strList,
  trigger: str,
  outcome: str,
  frequency: str,
  definitions: z.array(z.object({ term: str, meaning: str })).default([]),
  roles: z
    .array(z.object({ id: z.string(), name: str, duty: str }))
    .default([]),
  prereq: z
    .object({
      systems: strList,
      documents: strList,
      access: strList,
      materials: strList,
    })
    .default({ systems: [], documents: [], access: [], materials: [] }),
  steps: z.array(StepSchema).default([]),
  controls: z
    .object({
      risks: z.array(z.object({ risk: str, mitigation: str })).default([]),
      kpis: z.array(z.object({ name: str, target: str })).default([]),
      records: z
        .array(z.object({ name: str, location: str, retention: str }))
        .default([]),
      escalation: str,
      related: strList,
    })
    .default({ risks: [], kpis: [], records: [], escalation: "", related: [] }),
  revisions: z
    .array(z.object({ version: str, date: str, change: str, by: str }))
    .default([]),
  approvals: z
    .array(z.object({ role: str, name: str }))
    .default([]),
});

export type SubStep = z.infer<typeof SubStepSchema>;
export type Step = z.infer<typeof StepSchema>;
export type Sop = z.infer<typeof SopSchema>;

let counter = 0;
export const uid = () =>
  `${Date.now().toString(36)}${(counter++).toString(36)}${Math.random()
    .toString(36)
    .slice(2, 6)}`;

export const newSubStep = (): SubStep => ({
  id: uid(),
  text: "",
  note: "",
  noteKind: "tip",
});

export const newStep = (kind: StepKind = "action"): Step => ({
  id: uid(),
  title: "",
  kind,
  roleId: "",
  subSteps: [newSubStep()],
  tools: "",
  input: "",
  output: "",
  duration: "",
  qualityCheck: "",
  ifWrong: "",
  yes: "",
  no: "",
});

export const emptySop = (): Sop => ({
  meta: {
    title: "",
    orgName: "",
    department: "",
    docNo: "",
    version: "1.0",
    owner: "",
    preparedBy: "",
    effectiveDate: "",
    reviewDate: "",
    language: "en",
    accent: brand.defaultAccent,
    logo: null,
    detail: "standard",
    quickSheet: false,
  },
  purpose: "",
  scopeIn: [],
  scopeOut: [],
  trigger: "",
  outcome: "",
  frequency: "",
  definitions: [],
  roles: [],
  prereq: { systems: [], documents: [], access: [], materials: [] },
  steps: [],
  controls: { risks: [], kpis: [], records: [], escalation: "", related: [] },
  revisions: [],
  approvals: [
    { role: "Prepared by", name: "" },
    { role: "Reviewed by", name: "" },
    { role: "Approved by", name: "" },
  ],
});

/** Validate/repair arbitrary JSON (imported file or old localStorage) into a Sop. */
export function parseSop(input: unknown): Sop | null {
  const r = SopSchema.safeParse(input);
  return r.success ? r.data : null;
}
