"use client";
import { useRef } from "react";
import { Upload, X } from "lucide-react";
import { brand } from "@/config/brand";
import { useSop } from "@/lib/store";
import { Btn, Field, StageTitle, TextInput, cx, useT } from "../ui";

/** Shrinks the uploaded logo so it fits comfortably in browser storage and the PDF. */
async function shrinkLogo(file: File, max = 480): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((res, rej) => {
      const i = new Image();
      i.onload = () => res(i);
      i.onerror = rej;
      i.src = url;
    });
    const k = Math.min(1, max / Math.max(img.width, img.height));
    const c = document.createElement("canvas");
    c.width = Math.round(img.width * k);
    c.height = Math.round(img.height * k);
    c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL("image/png");
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function Basics() {
  const t = useT();
  const { meta } = useSop((s) => s.sop);
  const update = useSop((s) => s.update);
  const file = useRef<HTMLInputElement>(null);
  const set = <K extends keyof typeof meta>(k: K, v: (typeof meta)[K]) => update((d) => void (d.meta[k] = v));

  return (
    <>
      <StageTitle title={t("stage.basics")} desc={t("stage.basics.d")} />

      <Field label={t("f.title")}>
        <TextInput value={meta.title} placeholder={t("f.title.ph")} onChange={(v) => set("title", v)} />
      </Field>
      <div className="grid gap-x-4 sm:grid-cols-2">
        <Field label={t("f.org")}>
          <TextInput value={meta.orgName} placeholder={t("f.org.ph")} onChange={(v) => set("orgName", v)} />
        </Field>
        <Field label={t("f.dept")} optional>
          <TextInput value={meta.department} placeholder={t("f.dept.ph")} onChange={(v) => set("department", v)} />
        </Field>
        <Field label={t("f.docNo")} optional>
          <TextInput value={meta.docNo} placeholder={t("f.docNo.ph")} onChange={(v) => set("docNo", v)} />
        </Field>
        <Field label={t("f.version")}>
          <TextInput value={meta.version} onChange={(v) => set("version", v)} />
        </Field>
        <Field label={t("f.owner")} optional>
          <TextInput value={meta.owner} placeholder={t("f.owner.ph")} onChange={(v) => set("owner", v)} />
        </Field>
        <Field label={t("f.preparedBy")} optional>
          <TextInput value={meta.preparedBy} onChange={(v) => set("preparedBy", v)} />
        </Field>
        <Field label={t("f.effective")} optional>
          <TextInput type="date" value={meta.effectiveDate} onChange={(v) => set("effectiveDate", v)} />
        </Field>
        <Field label={t("f.review")} optional>
          <TextInput type="date" value={meta.reviewDate} onChange={(v) => set("reviewDate", v)} />
        </Field>
      </div>

      <Field label={t("f.logo")} hint={t("f.logo.hint")} optional>
        <div className="flex items-center gap-3">
          {meta.logo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={meta.logo} alt="" className="h-16 w-16 rounded-lg border border-slate-200 bg-white object-contain p-1" />
          ) : null}
          <input
            ref={file}
            type="file"
            accept="image/png,image/jpeg"
            className="hidden"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (f) set("logo", await shrinkLogo(f));
              e.target.value = "";
            }}
          />
          <Btn onClick={() => file.current?.click()}>
            <Upload size={15} /> {t("f.logo.upload")}
          </Btn>
          {meta.logo ? (
            <Btn variant="danger" onClick={() => set("logo", null)}>
              <X size={15} /> {t("f.logo.remove")}
            </Btn>
          ) : null}
        </div>
      </Field>

      <Field label={t("f.accent")}>
        <div className="flex flex-wrap items-center gap-2">
          {brand.accentChoices.map((c) => (
            <button
              key={c}
              type="button"
              aria-label={c}
              onClick={() => set("accent", c)}
              className={cx(
                "h-9 w-9 rounded-full border-2 transition",
                meta.accent.toLowerCase() === c.toLowerCase() ? "border-slate-900 scale-110" : "border-white shadow ring-1 ring-slate-200",
              )}
              style={{ background: c }}
            />
          ))}
          <label className="ml-1 flex items-center gap-2 text-sm text-slate-500">
            <input
              type="color"
              value={/^#[0-9a-fA-F]{6}$/.test(meta.accent) ? meta.accent : brand.defaultAccent}
              onChange={(e) => set("accent", e.target.value)}
              className="h-9 w-12 cursor-pointer rounded border border-slate-300 bg-white p-0.5"
            />
            #
            <span className="font-mono">{meta.accent.replace("#", "").toUpperCase()}</span>
          </label>
        </div>
      </Field>

      <Field label={t("f.detail")}>
        <div className="grid gap-3 sm:grid-cols-2">
          {(["standard", "condensed"] as const).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => set("detail", k)}
              className={cx(
                "rounded-xl border-2 p-3 text-left transition",
                meta.detail === k ? "border-brand-600 bg-brand-50" : "border-slate-200 bg-white hover:border-slate-300",
              )}
            >
              <div className="font-semibold text-slate-900">{t(`f.detail.${k}` as const)}</div>
              <div className="mt-0.5 text-[13px] text-slate-500">{t(`f.detail.${k}.d` as const)}</div>
            </button>
          ))}
        </div>
      </Field>

      <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 bg-white p-3">
        <input
          type="checkbox"
          className="mt-1 h-4 w-4 accent-brand-700"
          checked={meta.quickSheet}
          onChange={(e) => set("quickSheet", e.target.checked)}
        />
        <span>
          <span className="block font-semibold text-slate-900">{t("f.quick")}</span>
          <span className="text-[13px] text-slate-500">{t("f.quick.d")}</span>
        </span>
      </label>
    </>
  );
}
