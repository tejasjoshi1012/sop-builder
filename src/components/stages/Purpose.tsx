"use client";
import { Plus } from "lucide-react";
import { useSop } from "@/lib/store";
import { Btn, Card, Field, ListEditor, RowControls, StageTitle, SubHeading, TextArea, TextInput, move, useT } from "../ui";

export function Purpose() {
  const t = useT();
  const sop = useSop((s) => s.sop);
  const update = useSop((s) => s.update);

  return (
    <>
      <StageTitle title={t("stage.purpose")} desc={t("stage.purpose.d")} />
      <Field label={t("f.purpose")} hint={t("f.purpose.hint")}>
        <TextArea value={sop.purpose} placeholder={t("f.purpose.ph")} onChange={(v) => update((d) => void (d.purpose = v))} />
      </Field>

      <div className="grid gap-x-6 md:grid-cols-2">
        <Field label={t("f.scopeIn")}>
          <ListEditor items={sop.scopeIn} placeholder={t("f.scopeIn.ph")} onChange={(v) => update((d) => void (d.scopeIn = v))} />
        </Field>
        <Field label={t("f.scopeOut")} optional>
          <ListEditor items={sop.scopeOut} placeholder={t("f.scopeOut.ph")} onChange={(v) => update((d) => void (d.scopeOut = v))} />
        </Field>
      </div>

      <div className="grid gap-x-4 sm:grid-cols-2">
        <Field label={t("f.trigger")}>
          <TextArea minRows={2} value={sop.trigger} placeholder={t("f.trigger.ph")} onChange={(v) => update((d) => void (d.trigger = v))} />
        </Field>
        <Field label={t("f.outcome")}>
          <TextArea minRows={2} value={sop.outcome} placeholder={t("f.outcome.ph")} onChange={(v) => update((d) => void (d.outcome = v))} />
        </Field>
      </div>
      <Field label={t("f.frequency")} optional>
        <TextInput value={sop.frequency} placeholder={t("f.frequency.ph")} onChange={(v) => update((d) => void (d.frequency = v))} />
      </Field>

      <SubHeading hint={t("f.defs.hint")}>{t("f.defs")}</SubHeading>
      {sop.definitions.map((df, i) => (
        <div key={i} className="mb-2 flex items-start gap-2">
          <div className="grid flex-1 gap-2 sm:grid-cols-[180px_1fr]">
            <TextInput value={df.term} placeholder={t("f.term")} onChange={(v) => update((d) => void (d.definitions[i].term = v))} />
            <TextInput value={df.meaning} placeholder={t("f.meaning")} onChange={(v) => update((d) => void (d.definitions[i].meaning = v))} />
          </div>
          <RowControls
            index={i}
            count={sop.definitions.length}
            onMove={(dir) => update((d) => move(d.definitions, i, dir))}
            onRemove={() => update((d) => void d.definitions.splice(i, 1))}
          />
        </div>
      ))}
      <Btn variant="subtle" onClick={() => update((d) => void d.definitions.push({ term: "", meaning: "" }))}>
        <Plus size={15} /> {t("f.addDef")}
      </Btn>
    </>
  );
}

export { Card };
