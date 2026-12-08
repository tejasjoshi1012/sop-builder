"use client";
import { AlertCircle, CheckCircle2, ArrowRight } from "lucide-react";
import { analyse, STAGES } from "@/lib/coach";
import { useSop } from "@/lib/store";
import { Btn, cx, useT } from "./ui";

/** Lists what is missing so the SOP stays complete without becoming long. */
export function Coach({ className }: { className?: string }) {
  const t = useT();
  const sop = useSop((s) => s.sop);
  const setStage = useSop((s) => s.setStage);
  const setFocusStep = useSop((s) => s.setFocusStep);
  const issues = analyse(sop);

  return (
    <div className={cx("rounded-xl border bg-white p-4 shadow-sm", issues.length ? "border-amber-200" : "border-emerald-200", className)}>
      <div className="mb-2 flex items-center gap-2 text-sm font-bold text-slate-900">
        {issues.length ? <AlertCircle size={18} className="text-amber-600" /> : <CheckCircle2 size={18} className="text-emerald-600" />}
        {t("coach.title")}
      </div>
      {issues.length === 0 ? (
        <p className="text-sm text-emerald-700">{t("coach.good")}</p>
      ) : (
        <ul className="max-h-[50vh] space-y-1.5 overflow-auto pr-1">
          {issues.slice(0, 40).map((is, i) => (
            <li key={i} className="flex items-start justify-between gap-2 text-[13px] leading-snug text-slate-700">
              <span>{t(is.key, is.vars)}</span>
              <Btn
                variant="subtle"
                className="!px-1.5 !py-0.5 !text-xs"
                onClick={() => {
                  setStage(is.stage);
                  if (is.stepId) setFocusStep(is.stepId);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
              >
                {t("coach.fix")} <ArrowRight size={12} />
              </Btn>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export { STAGES };
