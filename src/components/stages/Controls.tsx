"use client";
import { Plus } from "lucide-react";
import { useSop } from "@/lib/store";
import { Btn, Field, ListEditor, RowControls, StageTitle, SubHeading, TextArea, TextInput, move, useT } from "../ui";

export function Controls() {
  const t = useT();
  const c = useSop((s) => s.sop.controls);
  const update = useSop((s) => s.update);

  return (
    <>
      <StageTitle title={t("stage.controls")} desc={t("stage.controls.d")} />

      <SubHeading>{t("ctl.risks")}</SubHeading>
      {c.risks.map((r, i) => (
        <div key={i} className="mb-2 flex items-start gap-2">
          <div className="grid flex-1 gap-2 sm:grid-cols-2">
            <TextInput value={r.risk} placeholder={t("ctl.risk.ph")} onChange={(v) => update((d) => void (d.controls.risks[i].risk = v))} />
            <TextInput value={r.mitigation} placeholder={t("ctl.mitigation.ph")} onChange={(v) => update((d) => void (d.controls.risks[i].mitigation = v))} />
          </div>
          <RowControls index={i} count={c.risks.length} onMove={(dir) => update((d) => move(d.controls.risks, i, dir))} onRemove={() => update((d) => void d.controls.risks.splice(i, 1))} />
        </div>
      ))}
      <Btn variant="subtle" onClick={() => update((d) => void d.controls.risks.push({ risk: "", mitigation: "" }))}>
        <Plus size={15} /> {t("common.add")}
      </Btn>

      <SubHeading>{t("ctl.kpis")}</SubHeading>
      {c.kpis.map((r, i) => (
        <div key={i} className="mb-2 flex items-start gap-2">
          <div className="grid flex-1 gap-2 sm:grid-cols-[2fr_1fr]">
            <TextInput value={r.name} placeholder={t("ctl.kpi.ph")} onChange={(v) => update((d) => void (d.controls.kpis[i].name = v))} />
            <TextInput value={r.target} placeholder={t("ctl.target.ph")} onChange={(v) => update((d) => void (d.controls.kpis[i].target = v))} />
          </div>
          <RowControls index={i} count={c.kpis.length} onMove={(dir) => update((d) => move(d.controls.kpis, i, dir))} onRemove={() => update((d) => void d.controls.kpis.splice(i, 1))} />
        </div>
      ))}
      <Btn variant="subtle" onClick={() => update((d) => void d.controls.kpis.push({ name: "", target: "" }))}>
        <Plus size={15} /> {t("common.add")}
      </Btn>

      <SubHeading>{t("ctl.records")}</SubHeading>
      {c.records.map((r, i) => (
        <div key={i} className="mb-2 flex items-start gap-2">
          <div className="grid flex-1 gap-2 sm:grid-cols-[2fr_2fr_1fr]">
            <TextInput value={r.name} placeholder={t("ctl.record.ph")} onChange={(v) => update((d) => void (d.controls.records[i].name = v))} />
            <TextInput value={r.location} placeholder={t("ctl.location.ph")} onChange={(v) => update((d) => void (d.controls.records[i].location = v))} />
            <TextInput value={r.retention} placeholder={t("ctl.retention.ph")} onChange={(v) => update((d) => void (d.controls.records[i].retention = v))} />
          </div>
          <RowControls index={i} count={c.records.length} onMove={(dir) => update((d) => move(d.controls.records, i, dir))} onRemove={() => update((d) => void d.controls.records.splice(i, 1))} />
        </div>
      ))}
      <Btn variant="subtle" onClick={() => update((d) => void d.controls.records.push({ name: "", location: "", retention: "" }))}>
        <Plus size={15} /> {t("common.add")}
      </Btn>

      <div className="mt-8">
        <Field label={t("ctl.escalation")} optional>
          <TextArea minRows={2} value={c.escalation} placeholder={t("ctl.escalation.ph")} onChange={(v) => update((d) => void (d.controls.escalation = v))} />
        </Field>
        <Field label={t("ctl.related")} optional>
          <ListEditor items={c.related} placeholder={t("ctl.related.ph")} onChange={(v) => update((d) => void (d.controls.related = v))} />
        </Field>
      </div>
    </>
  );
}
