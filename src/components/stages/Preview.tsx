"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { Download, Loader2, RefreshCw } from "lucide-react";
import { estimatePages } from "@/lib/coach";
import { useSop } from "@/lib/store";
import { saveBlob } from "@/lib/download";
import { Coach } from "../Coach";
import { PdfPages } from "../PdfPages";
import { LANGS, LANG_NAMES } from "@/lib/schema";
import { Btn, StageTitle, cx, useT } from "../ui";

const safeName = (s: string) =>
  s
    .normalize("NFKD")
    .replace(/[^\p{L}\p{N} ._-]+/gu, "")
    .trim()
    .replace(/\s+/g, "-") || "SOP";

export function Preview() {
  const t = useT();
  const sop = useSop((s) => s.sop);
  const [url, setUrl] = useState<string | null>(null);
  const blobRef = useRef<Blob | null>(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const urlRef = useRef<string | null>(null);

  const build = useCallback(async () => {
    setBusy(true);
    setFailed(false);
    try {
      const { generatePdfBlob } = await import("@/pdf/generate");
      const blob = await generatePdfBlob(useSop.getState().sop);
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
      blobRef.current = blob;
      const next = URL.createObjectURL(blob);
      urlRef.current = next;
      setUrl(next);
    } catch (e) {
      console.error(e);
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }, []);

  const pdfLang = sop.meta.language;
  const update = useSop((s) => s.update);

  useEffect(() => {
    build();
  }, [build, pdfLang]);

  useEffect(
    () => () => {
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    },
    [],
  );

  const fileName = `${safeName([sop.meta.docNo, sop.meta.title].filter(Boolean).join(" "))}.pdf`;

  return (
    <>
      <StageTitle title={t("pv.title")} desc={t("pv.hint")} />
      <div className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-2">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-slate-700">{t("pv.pdfLanguage")}</span>
          <div role="group" aria-label={t("pv.pdfLanguage")} className="flex rounded-lg border border-slate-300 p-0.5">
            {LANGS.map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => update((d) => void (d.meta.language = l))}
                className={cx(
                  "rounded-md px-2.5 py-1 text-sm font-semibold transition",
                  pdfLang === l ? "bg-brand-700 text-white" : "text-slate-600 hover:bg-slate-100",
                )}
              >
                {LANG_NAMES[l]}
              </button>
            ))}
          </div>
        </div>
        <Btn variant="primary" disabled={!url} onClick={() => blobRef.current && saveBlob(blobRef.current, fileName)}>
          <Download size={16} /> {t("pv.download")}
        </Btn>
        <Btn onClick={build} disabled={busy}>
          {busy ? <Loader2 size={15} className="animate-spin" /> : <RefreshCw size={15} />} {t("pv.refresh")}
        </Btn>
        <span className="text-sm text-slate-500">{t("pv.pages", { n: estimatePages(sop) })}</span>
      </div>

      {failed ? <p className="mb-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">{t("pv.fail")}</p> : null}

      {busy && !url ? (
        <div className="mb-2 flex items-center gap-2 text-sm text-slate-600">
          <Loader2 className="animate-spin" size={16} /> {t("pv.generating")}
        </div>
      ) : null}
      <PdfPages blob={blobRef.current} key={url ?? "none"} />

      <Coach className="mt-4 lg:hidden" />
    </>
  );
}
