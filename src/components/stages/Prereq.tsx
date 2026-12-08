"use client";
import { useSop } from "@/lib/store";
import { Field, ListEditor, StageTitle, useT } from "../ui";

export function Prereq() {
  const t = useT();
  const p = useSop((s) => s.sop.prereq);
  const update = useSop((s) => s.update);
  const groups = ["systems", "documents", "access", "materials"] as const;
  return (
    <>
      <StageTitle title={t("stage.prereq")} desc={t("stage.prereq.d")} />
      <div className="grid gap-x-6 md:grid-cols-2">
        {groups.map((g) => (
          <Field key={g} label={t(`pre.${g}` as const)} optional>
            <ListEditor
              items={p[g]}
              placeholder={t(`pre.${g}.ph` as const)}
              onChange={(v) => update((d) => void (d.prereq[g] = v))}
            />
          </Field>
        ))}
      </div>
    </>
  );
}
