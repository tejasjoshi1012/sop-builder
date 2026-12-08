"use client";
import { useEffect, useRef, useState } from "react";
import {
  Plus,
  Copy,
  Trash2,
  ChevronDown,
  ChevronUp,
  GitBranch,
  ClipboardCheck,
  Send,
  Play,
  Lightbulb,
  TriangleAlert,
  X,
} from "lucide-react";
import { STEP_KINDS, newStep, newSubStep, uid, type Step, type StepKind } from "@/lib/schema";
import { useSop } from "@/lib/store";
import { ROLE_COLORS } from "@/pdf/theme";
import { Btn, Field, IconBtn, StageTitle, TextArea, TextInput, cx, move, useT } from "../ui";

const KIND_ICON: Record<StepKind, typeof Play> = {
  action: Play,
  decision: GitBranch,
  check: ClipboardCheck,
  handoff: Send,
};
const KIND_STYLE: Record<StepKind, string> = {
  action: "bg-brand-700 text-white",
  decision: "bg-amber-600 text-white",
  check: "bg-emerald-600 text-white",
  handoff: "bg-violet-600 text-white",
};

export function Steps() {
  const t = useT();
  const steps = useSop((s) => s.sop.steps);
  const update = useSop((s) => s.update);
  const focusStep = useSop((s) => s.focusStep);
  const setFocusStep = useSop((s) => s.setFocusStep);
  const [open, setOpen] = useState<string | null>(steps[0]?.id ?? null);
  const titleRefs = useRef<Record<string, HTMLInputElement | null>>({});
  const pendingFocus = useRef<string | null>(null);

  // The completeness coach can send the user straight to a step.
  useEffect(() => {
    if (focusStep) {
      setOpen(focusStep);
      pendingFocus.current = focusStep;
      setFocusStep(null);
    }
  }, [focusStep, setFocusStep]);

  useEffect(() => {
    const id = pendingFocus.current;
    if (id && open === id) {
      pendingFocus.current = null;
      const el = titleRefs.current[id];
      el?.scrollIntoView({ block: "center", behavior: "smooth" });
      el?.focus({ preventScroll: true });
    }
  });

  const add = (kind: StepKind) => {
    const s = newStep(kind);
    const prev = steps[steps.length - 1];
    if (prev) s.roleId = prev.roleId; // usually the same person continues
    update((d) => void d.steps.push(s));
    setOpen(s.id);
    pendingFocus.current = s.id;
  };

  return (
    <>
      <StageTitle title={t("stage.steps")} desc={t("steps.intro")} />

      {steps.length === 0 ? <p className="mb-4 rounded-lg bg-slate-100 p-4 text-sm text-slate-600">{t("steps.empty")}</p> : null}

      {steps.map((s, i) => (
        <StepCard
          key={s.id}
          step={s}
          index={i}
          count={steps.length}
          isOpen={open === s.id}
          toggle={() => setOpen(open === s.id ? null : s.id)}
          titleRef={(el) => {
            titleRefs.current[s.id] = el;
          }}
          onMove={(dir) => update((d) => move(d.steps, i, dir))}
          onDuplicate={() => {
            const copy: Step = structuredClone(s);
            copy.id = uid();
            copy.subSteps.forEach((x) => (x.id = uid()));
            update((d) => void d.steps.splice(i + 1, 0, copy));
            setOpen(copy.id);
          }}
          onRemove={() => update((d) => void d.steps.splice(i, 1))}
        />
      ))}

      <div className="mt-5 rounded-xl border-2 border-dashed border-slate-300 bg-white p-4">
        <div className="mb-2 text-sm font-semibold text-slate-700">{t("steps.addKind")}</div>
        <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
          {STEP_KINDS.map((k) => {
            const Icon = KIND_ICON[k];
            return (
              <button
                key={k}
                type="button"
                onClick={() => add(k)}
                className="flex items-start gap-2 rounded-lg border border-slate-200 p-2.5 text-left transition hover:border-brand-600 hover:bg-brand-50"
              >
                <span className={cx("mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md", KIND_STYLE[k])}>
                  <Icon size={14} />
                </span>
                <span>
                  <span className="block text-sm font-semibold text-slate-900">{t(`kind.${k}` as const)}</span>
                  <span className="block text-xs leading-snug text-slate-500">{t(`kind.${k}.d` as const)}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
}

function StepCard({
  step,
  index,
  count,
  isOpen,
  toggle,
  titleRef,
  onMove,
  onDuplicate,
  onRemove,
}: {
  step: Step;
  index: number;
  count: number;
  isOpen: boolean;
  toggle: () => void;
  titleRef: (el: HTMLInputElement | null) => void;
  onMove: (dir: -1 | 1) => void;
  onDuplicate: () => void;
  onRemove: () => void;
}) {
  const t = useT();
  const roles = useSop((s) => s.sop.roles);
  const update = useSop((s) => s.update);
  const [more, setMore] = useState(
    () => !!(step.tools || step.input || step.output || step.duration || step.qualityCheck || step.ifWrong),
  );
  const [newRole, setNewRole] = useState<string | null>(null);
  const Icon = KIND_ICON[step.kind];
  const roleIdx = roles.findIndex((r) => r.id === step.roleId);
  const set = <K extends keyof Step>(k: K, v: Step[K]) => update((d) => void (d.steps[index][k] = v));
  const nActions = step.subSteps.filter((x) => x.text.trim()).length;

  return (
    <div className="mb-3 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center gap-3 p-3">
        <button type="button" onClick={toggle} className="flex min-w-0 flex-1 items-center gap-3 text-left" aria-expanded={isOpen}>
          <span className={cx("flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-sm font-bold", KIND_STYLE[step.kind])}>
            {index + 1}
          </span>
          <span className="min-w-0 flex-1">
            <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-slate-400">
              <Icon size={12} /> {t(`kind.${step.kind}` as const)}
            </span>
            <span className={cx("block truncate font-semibold", step.title ? "text-slate-900" : "text-slate-400")}>
              {step.title || t("steps.untitled")}
            </span>
            <span className="flex items-center gap-2 text-xs text-slate-500">
              {roleIdx >= 0 ? (
                <span className="flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full" style={{ background: ROLE_COLORS[roleIdx % ROLE_COLORS.length] }} />
                  {roles[roleIdx].name}
                </span>
              ) : null}
              <span>
                {nActions} {t("steps.actions")}
              </span>
            </span>
          </span>
          {isOpen ? <ChevronUp size={18} className="text-slate-400" /> : <ChevronDown size={18} className="text-slate-400" />}
        </button>
        <div className="hidden shrink-0 sm:flex">
          <IconBtn title={t("common.up")} disabled={index === 0} onClick={() => onMove(-1)}>
            <ChevronUp size={16} />
          </IconBtn>
          <IconBtn title={t("common.down")} disabled={index === count - 1} onClick={() => onMove(1)}>
            <ChevronDown size={16} />
          </IconBtn>
          <IconBtn title={t("common.duplicate")} onClick={onDuplicate}>
            <Copy size={15} />
          </IconBtn>
          <IconBtn title={t("common.remove")} danger onClick={onRemove}>
            <Trash2 size={16} />
          </IconBtn>
        </div>
      </div>

      {isOpen ? (
        <div className="border-t border-slate-100 bg-slate-50/50 p-4">
          <div className="grid gap-x-4 sm:grid-cols-[1fr_240px]">
            <Field label={t("steps.title")}>
              <TextInput ref={titleRef} value={step.title} placeholder={t("steps.title.ph")} onChange={(v) => set("title", v)} />
            </Field>
            <Field label={t("steps.who")}>
              {newRole === null ? (
                <select
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-[15px] shadow-sm focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20"
                  value={step.roleId}
                  onChange={(e) => {
                    if (e.target.value === "__new") setNewRole("");
                    else set("roleId", e.target.value);
                  }}
                >
                  <option value="">{t("steps.noRole")}</option>
                  {roles
                    .filter((r) => r.name.trim())
                    .map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name}
                      </option>
                    ))}
                  <option value="__new">{t("steps.newRole")}</option>
                </select>
              ) : (
                <div className="flex gap-1.5">
                  <TextInput
                    autoFocus
                    value={newRole}
                    placeholder={t("f.roleName.ph")}
                    onChange={setNewRole}
                    onKeyDown={(e) => {
                      if (e.key === "Escape") setNewRole(null);
                      if (e.key === "Enter" && newRole.trim()) {
                        const id = uid();
                        const name = newRole.trim();
                        update((d) => {
                          d.roles.push({ id, name, duty: "" });
                          d.steps[index].roleId = id;
                        });
                        setNewRole(null);
                      }
                    }}
                  />
                  <IconBtn title="Cancel" onClick={() => setNewRole(null)}>
                    <X size={16} />
                  </IconBtn>
                </div>
              )}
            </Field>
          </div>

          {/* kind switcher */}
          <div className="mb-5 flex flex-wrap gap-1.5">
            {STEP_KINDS.map((k) => {
              const KI = KIND_ICON[k];
              return (
                <button
                  key={k}
                  type="button"
                  onClick={() => set("kind", k)}
                  className={cx(
                    "flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition",
                    step.kind === k ? "border-slate-900 bg-slate-900 text-white" : "border-slate-300 bg-white text-slate-600 hover:bg-slate-100",
                  )}
                >
                  <KI size={12} /> {t(`kind.${k}` as const)}
                </button>
              );
            })}
          </div>

          <SubStepList step={step} index={index} />

          {step.kind === "decision" ? (
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <Field label={t("steps.yes")}>
                <TextArea minRows={2} value={step.yes} placeholder={t("steps.yes.ph")} onChange={(v) => set("yes", v)} />
              </Field>
              <Field label={t("steps.no")}>
                <TextArea minRows={2} value={step.no} placeholder={t("steps.no.ph")} onChange={(v) => set("no", v)} />
              </Field>
            </div>
          ) : null}

          <button
            type="button"
            onClick={() => setMore(!more)}
            className="mb-3 mt-2 flex items-center gap-1 text-sm font-semibold text-brand-700 hover:underline"
          >
            {more ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            {more ? t("steps.less") : t("steps.more")}
          </button>

          {more ? (
            <div className="grid gap-x-4 sm:grid-cols-2">
              <Field label={t("steps.tools")} optional>
                <TextInput value={step.tools} placeholder={t("steps.tools.ph")} onChange={(v) => set("tools", v)} />
              </Field>
              <Field label={t("steps.duration")} optional>
                <TextInput value={step.duration} placeholder={t("steps.duration.ph")} onChange={(v) => set("duration", v)} />
              </Field>
              <Field label={t("steps.input")} optional>
                <TextInput value={step.input} placeholder={t("steps.input.ph")} onChange={(v) => set("input", v)} />
              </Field>
              <Field label={t("steps.output")} optional>
                <TextInput value={step.output} placeholder={t("steps.output.ph")} onChange={(v) => set("output", v)} />
              </Field>
              <Field label={t("steps.check")} optional>
                <TextInput value={step.qualityCheck} placeholder={t("steps.check.ph")} onChange={(v) => set("qualityCheck", v)} />
              </Field>
              <Field label={t("steps.ifWrong")} optional>
                <TextInput value={step.ifWrong} placeholder={t("steps.ifWrong.ph")} onChange={(v) => set("ifWrong", v)} />
              </Field>
            </div>
          ) : null}

          <div className="flex gap-1 sm:hidden">
            <IconBtn title={t("common.up")} disabled={index === 0} onClick={() => onMove(-1)}>
              <ChevronUp size={16} />
            </IconBtn>
            <IconBtn title={t("common.down")} disabled={index === count - 1} onClick={() => onMove(1)}>
              <ChevronDown size={16} />
            </IconBtn>
            <IconBtn title={t("common.duplicate")} onClick={onDuplicate}>
              <Copy size={15} />
            </IconBtn>
            <IconBtn title={t("common.remove")} danger onClick={onRemove}>
              <Trash2 size={16} />
            </IconBtn>
          </div>
        </div>
      ) : null}
    </div>
  );
}

/** The heart of the builder: every click/check/entry as its own row. */
function SubStepList({ step, index }: { step: Step; index: number }) {
  const t = useT();
  const update = useSop((s) => s.update);
  const focusId = useRef<string | null>(null);
  const n = index + 1;
  const subs = step.subSteps;

  useEffect(() => {
    if (focusId.current) {
      document.getElementById(`sub-${focusId.current}`)?.focus();
      focusId.current = null;
    }
  });

  const insertAfter = (i: number, texts: string[] = [""]) => {
    const rows = texts.map((text) => ({ ...newSubStep(), text }));
    focusId.current = rows[rows.length - 1].id;
    update((d) => void d.steps[index].subSteps.splice(i + 1, 0, ...rows));
  };

  return (
    <div>
      <div className="mb-1 text-sm font-semibold text-slate-800">{t("steps.sub")}</div>
      <p className="mb-2 text-[13px] text-slate-500">{t("steps.sub.hint")}</p>

      {subs.map((s, i) => (
        <div key={s.id} className="mb-1.5">
          <div className="flex items-start gap-2">
            <span className="mt-2.5 w-9 shrink-0 text-right text-xs font-bold tabular-nums text-slate-400">{`${n}.${i + 1}`}</span>
            <TextArea
              id={`sub-${s.id}`}
              minRows={1}
              value={s.text}
              placeholder={t("steps.sub.ph")}
              onChange={(v) => update((d) => void (d.steps[index].subSteps[i].text = v))}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  insertAfter(i);
                } else if (e.key === "Backspace" && s.text === "" && subs.length > 1) {
                  e.preventDefault();
                  focusId.current = subs[Math.max(0, i - 1)].id;
                  update((d) => void d.steps[index].subSteps.splice(i, 1));
                }
              }}
              onPaste={(e) => {
                const text = e.clipboardData.getData("text");
                if (!/\r?\n/.test(text.trim())) return;
                e.preventDefault();
                const lines = text
                  .split(/\r?\n/)
                  .map((l) => l.replace(/^[\s•\-*\d.)]+/, "").trim())
                  .filter(Boolean);
                update((d) => {
                  const arr = d.steps[index].subSteps;
                  const rows = lines.map((x) => ({ ...newSubStep(), text: x }));
                  // replace the current row if it is empty, else insert after it
                  arr.splice(arr[i].text.trim() ? i + 1 : i, arr[i].text.trim() ? 0 : 1, ...rows);
                  focusId.current = rows[rows.length - 1].id;
                });
              }}
            />
            <IconBtn
              title={t("steps.addNote")}
              onClick={() => update((d) => void (d.steps[index].subSteps[i].note = s.note ? "" : " "))}
              className={s.note ? "!bg-brand-50 !text-brand-700" : ""}
            >
              <Lightbulb size={16} />
            </IconBtn>
            <IconBtn
              title={t("common.remove")}
              danger
              onClick={() => update((d) => void (d.steps[index].subSteps.length > 1 ? d.steps[index].subSteps.splice(i, 1) : (d.steps[index].subSteps[0].text = "")))}
            >
              <Trash2 size={16} />
            </IconBtn>
          </div>

          {s.note ? (
            <div className="ml-11 mt-1 flex items-start gap-2">
              <button
                type="button"
                onClick={() => update((d) => void (d.steps[index].subSteps[i].noteKind = s.noteKind === "tip" ? "warning" : "tip"))}
                className={cx(
                  "mt-1 flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold",
                  s.noteKind === "warning" ? "bg-red-100 text-red-700" : "bg-blue-100 text-blue-700",
                )}
              >
                {s.noteKind === "warning" ? <TriangleAlert size={12} /> : <Lightbulb size={12} />}
                {s.noteKind === "warning" ? t("steps.warning") : t("steps.tip")}
              </button>
              <TextArea
                minRows={1}
                value={s.note.trimStart()}
                placeholder={t("steps.note.ph")}
                onChange={(v) => update((d) => void (d.steps[index].subSteps[i].note = v || " "))}
              />
            </div>
          ) : null}
        </div>
      ))}

      <Btn variant="subtle" className="mt-1 !px-2 !py-1" onClick={() => insertAfter(subs.length - 1)}>
        <Plus size={15} /> {t("common.addItem")}
      </Btn>
    </div>
  );
}
