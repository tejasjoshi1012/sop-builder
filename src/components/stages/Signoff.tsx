"use client";
import { useEffect } from "react";
import { Plus } from "lucide-react";
import { useSop } from "@/lib/store";
import { Btn, RowControls, StageTitle, SubHeading, TextInput, move, useT } from "../ui";

export function Signoff() {
  const t = useT();
  const sop = useSop((s) => s.sop);
  const update = useSop((s) => s.update);

  // First visit: pre-fill the first revision row so the user only has to confirm it.
  useEffect(() => {
    if (useSop.getState().sop.revisions.length === 0) {
      update((d) =>
        void d.revisions.push({
          version: d.meta.version || "1.0",
          date: d.meta.effectiveDate || new Date().toISOString().slice(0, 10),
          change: "",
          by: d.meta.preparedBy,
        }),
      );
    }
  }, [update]);

  return (
    <>
      <StageTitle title={t("stage.signoff")} desc={t("stage.signoff.d")} />

      <SubHeading>{t("sig.revisions")}</SubHeading>
      {sop.revisions.map((r, i) => (
        <div key={i} className="mb-2 flex items-start gap-2">
          <div className="grid flex-1 gap-2 sm:grid-cols-[80px_150px_1fr_150px]">
            <TextInput value={r.version} placeholder={t("sig.version")} onChange={(v) => update((d) => void (d.revisions[i].version = v))} />
            <TextInput type="date" value={r.date} onChange={(v) => update((d) => void (d.revisions[i].date = v))} />
            <TextInput value={r.change} placeholder={t("sig.change.ph")} onChange={(v) => update((d) => void (d.revisions[i].change = v))} />
            <TextInput value={r.by} placeholder={t("sig.by")} onChange={(v) => update((d) => void (d.revisions[i].by = v))} />
          </div>
          <RowControls index={i} count={sop.revisions.length} onMove={(dir) => update((d) => move(d.revisions, i, dir))} onRemove={() => update((d) => void d.revisions.splice(i, 1))} />
        </div>
      ))}
      <Btn variant="subtle" onClick={() => update((d) => void d.revisions.push({ version: "", date: "", change: "", by: "" }))}>
        <Plus size={15} /> {t("sig.addRev")}
      </Btn>

      <SubHeading>{t("sig.approvals")}</SubHeading>
      {sop.approvals.map((a, i) => (
        <div key={i} className="mb-2 flex items-start gap-2">
          <div className="grid flex-1 gap-2 sm:grid-cols-2">
            <TextInput value={a.role} placeholder={t("sig.role")} onChange={(v) => update((d) => void (d.approvals[i].role = v))} />
            <TextInput value={a.name} placeholder={t("sig.name")} onChange={(v) => update((d) => void (d.approvals[i].name = v))} />
          </div>
          <RowControls index={i} count={sop.approvals.length} onMove={(dir) => update((d) => move(d.approvals, i, dir))} onRemove={() => update((d) => void d.approvals.splice(i, 1))} />
        </div>
      ))}
      <Btn variant="subtle" onClick={() => update((d) => void d.approvals.push({ role: "", name: "" }))}>
        <Plus size={15} /> {t("sig.addApproval")}
      </Btn>
    </>
  );
}
