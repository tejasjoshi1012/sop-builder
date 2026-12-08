"use client";
import { Plus } from "lucide-react";
import { uid } from "@/lib/schema";
import { useSop } from "@/lib/store";
import { ROLE_COLORS } from "@/pdf/theme";
import { Btn, Card, Field, RowControls, StageTitle, TextInput, move, useT } from "../ui";

export function Roles() {
  const t = useT();
  const roles = useSop((s) => s.sop.roles);
  const update = useSop((s) => s.update);

  return (
    <>
      <StageTitle title={t("stage.roles")} desc={t("roles.hint")} />
      {roles.length === 0 ? <p className="mb-4 rounded-lg bg-slate-100 p-4 text-sm text-slate-600">{t("roles.empty")}</p> : null}
      {roles.map((r, i) => (
        <Card key={r.id} className="mb-3">
          <div className="flex items-start gap-3">
            <span className="mt-2 h-4 w-4 shrink-0 rounded-full" style={{ background: ROLE_COLORS[i % ROLE_COLORS.length] }} />
            <div className="grid flex-1 gap-3 sm:grid-cols-2">
              <Field label={t("f.roleName")}>
                <TextInput value={r.name} placeholder={t("f.roleName.ph")} onChange={(v) => update((d) => void (d.roles[i].name = v))} />
              </Field>
              <Field label={t("f.roleDuty")} optional>
                <TextInput value={r.duty} placeholder={t("f.roleDuty.ph")} onChange={(v) => update((d) => void (d.roles[i].duty = v))} />
              </Field>
            </div>
            <RowControls
              index={i}
              count={roles.length}
              onMove={(dir) => update((d) => move(d.roles, i, dir))}
              onRemove={() =>
                update((d) => {
                  const id = d.roles[i].id;
                  d.roles.splice(i, 1);
                  d.steps.forEach((s) => {
                    if (s.roleId === id) s.roleId = "";
                  });
                })
              }
            />
          </div>
        </Card>
      ))}
      <Btn variant="primary" onClick={() => update((d) => void d.roles.push({ id: uid(), name: "", duty: "" }))}>
        <Plus size={15} /> {t("roles.add")}
      </Btn>
    </>
  );
}
