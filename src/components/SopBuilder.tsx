"use client";
import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  FileDown,
  FileUp,
  FolderOpen,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { brand } from "@/config/brand";
import { analyse, STAGES } from "@/lib/coach";
import { examples } from "@/lib/examples";
import { LANGS, LANG_NAMES, parseSop } from "@/lib/schema";
import { useSop } from "@/lib/store";
import { Coach } from "./Coach";
import { Basics } from "./stages/Basics";
import { Controls } from "./stages/Controls";
import { Preview } from "./stages/Preview";
import { Prereq } from "./stages/Prereq";
import { Purpose } from "./stages/Purpose";
import { Roles } from "./stages/Roles";
import { Signoff } from "./stages/Signoff";
import { Steps } from "./stages/Steps";
import { saveBlob } from "@/lib/download";
import { Btn, Dialog, cx, useT, type DialogState } from "./ui";

const VIEWS = [Basics, Purpose, Roles, Prereq, Steps, Controls, Signoff, Preview];

export function SopBuilder({ embedded = false }: { embedded?: boolean }) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    useSop.persist.rehydrate();
    setReady(true);
  }, []);

  if (!ready) {
    return <div className="flex min-h-[60vh] items-center justify-center text-slate-400">…</div>;
  }
  return <Shell embedded={embedded} />;
}

function Shell({ embedded }: { embedded: boolean }) {
  const t = useT();
  const stage = useSop((s) => s.stage);
  const setStage = useSop((s) => s.setStage);
  const sop = useSop((s) => s.sop);
  const replace = useSop((s) => s.replace);
  const reset = useSop((s) => s.reset);
  const update = useSop((s) => s.update);
  const fileRef = useRef<HTMLInputElement>(null);
  const [exampleOpen, setExampleOpen] = useState(false);
  const [dialog, setDialog] = useState<DialogState>(null);

  const View = VIEWS[stage] ?? Basics;
  const issues = analyse(sop);
  const issueCount = (i: number) => issues.filter((x) => x.stage === i).length;
  const go = (i: number) => {
    setStage(i);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const exportFile = () => {
    const blob = new Blob([JSON.stringify(sop, null, 2)], { type: "application/json" });
    const name = (sop.meta.title || "SOP").replace(/[^\p{L}\p{N} _-]+/gu, "").trim() || "SOP";
    void saveBlob(blob, `${name}.sop.json`);
  };

  return (
    <div className="min-h-screen">
      <Dialog state={dialog} onClose={() => setDialog(null)} />
      {/* top bar */}
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center gap-x-4 gap-y-2 px-4 py-2.5">
          <div className="mr-auto">
            {embedded ? null : <div className="text-xs font-semibold text-brand-700">{brand.firmName}</div>}
            <div className="text-lg font-bold leading-tight text-slate-900">{t("app.name")}</div>
          </div>

          <div role="group" aria-label={t("common.language")} className="flex rounded-lg border border-slate-300 p-0.5">
            {LANGS.map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => update((d) => void (d.meta.language = l))}
                className={cx(
                  "rounded-md px-2.5 py-1 text-sm font-semibold transition",
                  sop.meta.language === l ? "bg-brand-700 text-white" : "text-slate-600 hover:bg-slate-100",
                )}
              >
                {LANG_NAMES[l]}
              </button>
            ))}
          </div>

          <div className="relative">
            <Btn onClick={() => setExampleOpen((o) => !o)}>
              <Sparkles size={15} /> {t("common.example")}
            </Btn>
            {exampleOpen ? (
              <div className="absolute right-0 z-30 mt-1 w-72 rounded-lg border border-slate-200 bg-white p-1 shadow-lg">
                {examples.map((ex) => (
                  <button
                    key={ex.id}
                    type="button"
                    className="block w-full rounded-md px-3 py-2 text-left text-sm hover:bg-brand-50"
                    onClick={() => {
                      setExampleOpen(false);
                      setDialog({
                        message: t("common.exampleConfirm"),
                        onOk: () => {
                          const s = ex.make();
                          s.meta.language = sop.meta.language;
                          replace(s);
                          go(4);
                        },
                      });
                    }}
                  >
                    {ex.name}
                  </button>
                ))}
              </div>
            ) : null}
          </div>
          <Btn onClick={exportFile} title={t("app.saved")}>
            <FileDown size={15} /> <span className="hidden md:inline">{t("common.exportFile")}</span>
          </Btn>
          <input
            ref={fileRef}
            type="file"
            accept=".json,application/json"
            className="hidden"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              e.target.value = "";
              if (!f) return;
              try {
                const parsed = parseSop(JSON.parse(await f.text()));
                if (!parsed) throw new Error("invalid");
                replace(parsed);
                go(0);
              } catch {
                setDialog({ message: t("common.importFail") });
              }
            }}
          />
          <Btn onClick={() => fileRef.current?.click()}>
            <FolderOpen size={15} /> <span className="hidden md:inline">{t("common.importFile")}</span>
          </Btn>
          <Btn
            variant="danger"
            onClick={() => setDialog({ message: t("common.resetConfirm"), onOk: reset })}
          >
            <RotateCcw size={15} /> <span className="hidden md:inline">{t("common.reset")}</span>
          </Btn>
        </div>
      </header>

      <div className="mx-auto grid max-w-[1280px] grid-cols-[minmax(0,1fr)] gap-6 px-4 py-6 lg:grid-cols-[230px_minmax(0,1fr)_290px]">
        {/* stage navigation */}
        <nav aria-label={t("common.stage")} className="min-w-0 lg:sticky lg:top-24 lg:self-start">
          <ol className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:gap-1 lg:overflow-visible">
            {STAGES.map((id, i) => {
              const n = i < STAGES.length - 1 ? issueCount(i) : 0;
              const active = i === stage;
              return (
                <li key={id} className="shrink-0">
                  <button
                    type="button"
                    onClick={() => go(i)}
                    aria-current={active ? "step" : undefined}
                    className={cx(
                      "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left transition",
                      active ? "bg-brand-700 text-white shadow" : "text-slate-700 hover:bg-white",
                    )}
                  >
                    <span
                      className={cx(
                        "flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold",
                        active ? "bg-white/20" : n === 0 && i < stage ? "bg-emerald-100 text-emerald-700" : "bg-slate-200 text-slate-600",
                      )}
                    >
                      {n === 0 && i < stage && !active ? <Check size={13} /> : i + 1}
                    </span>
                    <span className="min-w-0">
                      <span className="block whitespace-nowrap text-sm font-semibold lg:whitespace-normal">{t(`stage.${id}` as const)}</span>
                      <span className={cx("hidden text-xs lg:block", active ? "text-white/80" : "text-slate-400")}>
                        {t(`stage.${id}.d` as const)}
                      </span>
                    </span>
                    {n > 0 && !active ? <span className="ml-auto h-2 w-2 shrink-0 rounded-full bg-amber-500" title={String(n)} /> : null}
                  </button>
                </li>
              );
            })}
          </ol>
          <p className="mt-3 hidden text-xs text-slate-400 lg:block">{t("app.saved")}</p>
        </nav>

        {/* current stage */}
        <main className="min-w-0">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            {t("common.stage")} {stage + 1} {t("common.of")} {STAGES.length}
          </div>
          <div className="mt-1">
            <View />
          </div>
          <div className="mt-10 flex items-center justify-between border-t border-slate-200 pt-5">
            <Btn onClick={() => go(Math.max(0, stage - 1))} disabled={stage === 0}>
              <ArrowLeft size={16} /> {t("common.back")}
            </Btn>
            {stage < STAGES.length - 1 ? (
              <Btn variant="primary" onClick={() => go(stage + 1)}>
                {t("common.next")} <ArrowRight size={16} />
              </Btn>
            ) : (
              <span />
            )}
          </div>
        </main>

        {/* completeness coach */}
        <aside className="hidden lg:sticky lg:top-24 lg:block lg:self-start">
          <Coach />
        </aside>
      </div>

      {/* coach on small screens (not on preview — it renders its own) */}
      {stage < STAGES.length - 1 ? (
        <div className="mx-auto max-w-[1280px] px-4 pb-10 lg:hidden">
          <Coach />
        </div>
      ) : null}
    </div>
  );
}

export { FileUp };
