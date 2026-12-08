"use client";
import { useEffect, useRef, type ReactNode, type TextareaHTMLAttributes } from "react";
import { Plus, Trash2, ChevronUp, ChevronDown } from "lucide-react";
import { useSop } from "@/lib/store";
import { makeT, type TFn } from "@/lib/i18n";

// The builder UI is always English. The chosen language (sop.meta.language)
// applies to the generated PDF only and is picked on the Preview stage.
const uiT = makeT("en");
export const useT = (): TFn => uiT;

export const cx = (...a: (string | false | null | undefined)[]) => a.filter(Boolean).join(" ");

const inputCls =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-[15px] text-slate-900 placeholder:text-slate-400 shadow-sm focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20";

export function Field({
  label,
  hint,
  optional,
  children,
}: {
  label?: string;
  hint?: string;
  optional?: boolean;
  children: ReactNode;
}) {
  const t = useT();
  return (
    <div className="mb-5">
      {label ? (
        <label className="mb-1.5 flex items-baseline gap-2 text-sm font-semibold text-slate-800">
          {label}
          {optional ? <span className="text-xs font-normal text-slate-400">{t("common.optional")}</span> : null}
        </label>
      ) : null}
      {hint ? <p className="-mt-0.5 mb-1.5 text-[13px] leading-snug text-slate-500">{hint}</p> : null}
      {children}
    </div>
  );
}

export function TextInput(
  props: Omit<React.ComponentProps<"input">, "onChange"> & { onChange: (v: string) => void },
) {
  const { onChange, className, ...rest } = props;
  return <input {...rest} className={cx(inputCls, className)} onChange={(e) => onChange(e.target.value)} />;
}

/** Textarea that grows with its content. */
export function TextArea(
  props: Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "onChange"> & {
    onChange: (v: string) => void;
    minRows?: number;
  },
) {
  const { onChange, className, minRows = 2, ...rest } = props;
  const ref = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight + 2}px`;
  }, [props.value]);
  return (
    <textarea
      {...rest}
      ref={ref}
      rows={minRows}
      className={cx(inputCls, "leading-relaxed", className)}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}

export type BtnVariant = "primary" | "ghost" | "danger" | "subtle";
export function Btn({
  variant = "ghost",
  className,
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: BtnVariant }) {
  const v: Record<BtnVariant, string> = {
    primary: "bg-brand-700 text-white hover:bg-brand-800 shadow-sm",
    ghost: "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50",
    subtle: "text-brand-700 hover:bg-brand-50",
    danger: "text-red-600 hover:bg-red-50",
  };
  return (
    <button
      type="button"
      {...rest}
      className={cx(
        "inline-flex items-center justify-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50",
        v[variant],
        className,
      )}
    />
  );
}

export function IconBtn({
  title,
  children,
  danger,
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { title: string; danger?: boolean }) {
  return (
    <button
      type="button"
      aria-label={title}
      title={title}
      {...rest}
      className={cx(
        "inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-500 transition hover:bg-slate-100 disabled:opacity-30 disabled:hover:bg-transparent",
        danger && "hover:bg-red-50 hover:text-red-600",
      )}
    >
      {children}
    </button>
  );
}

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx("rounded-xl border border-slate-200 bg-white p-4 shadow-sm", className)}>{children}</div>;
}

export function StageTitle({ title, desc }: { title: string; desc?: string }) {
  return (
    <div className="mb-6">
      <h2 className="text-2xl font-bold tracking-tight text-slate-900">{title}</h2>
      {desc ? <p className="mt-1 text-[15px] text-slate-500">{desc}</p> : null}
    </div>
  );
}

export function SubHeading({ children, hint }: { children: ReactNode; hint?: string }) {
  return (
    <div className="mb-2 mt-8 border-b border-slate-200 pb-1.5">
      <h3 className="text-base font-bold text-slate-900">{children}</h3>
      {hint ? <p className="text-[13px] text-slate-500">{hint}</p> : null}
    </div>
  );
}

/**
 * A list of single-line text items.
 * Enter adds the next row, Backspace on an empty row removes it,
 * and pasting several lines creates one row per line.
 */
export function ListEditor({
  items,
  onChange,
  placeholder,
}: {
  items: string[];
  onChange: (items: string[]) => void;
  placeholder?: string;
}) {
  const t = useT();
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const focusIdx = useRef<number | null>(null);
  const rows = items.length ? items : [""];

  useEffect(() => {
    if (focusIdx.current != null) {
      refs.current[focusIdx.current]?.focus();
      focusIdx.current = null;
    }
  });

  const set = (i: number, v: string) => {
    const n = [...rows];
    n[i] = v;
    onChange(n);
  };

  return (
    <div>
      {rows.map((v, i) => (
        <div key={i} className="mb-1.5 flex items-center gap-1.5">
          <input
            ref={(el) => {
              refs.current[i] = el;
            }}
            value={v}
            placeholder={placeholder}
            className={inputCls}
            onChange={(e) => set(i, e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                const n = [...rows];
                n.splice(i + 1, 0, "");
                focusIdx.current = i + 1;
                onChange(n);
              } else if (e.key === "Backspace" && v === "" && rows.length > 1) {
                e.preventDefault();
                const n = rows.filter((_, k) => k !== i);
                focusIdx.current = Math.max(0, i - 1);
                onChange(n);
              }
            }}
            onPaste={(e) => {
              const text = e.clipboardData.getData("text");
              if (!/\r?\n/.test(text.trim())) return;
              e.preventDefault();
              const lines = text.split(/\r?\n/).map((l) => l.replace(/^[\s•\-*\d.)]+/, "").trim()).filter(Boolean);
              const n = [...rows];
              n.splice(i, 1, ...lines);
              focusIdx.current = i + lines.length - 1;
              onChange(n);
            }}
          />
          <IconBtn
            title={t("common.remove")}
            danger
            onClick={() => onChange(rows.length > 1 ? rows.filter((_, k) => k !== i) : [])}
          >
            <Trash2 size={16} />
          </IconBtn>
        </div>
      ))}
      <div className="mt-1 flex flex-wrap items-center gap-3">
        <Btn
          variant="subtle"
          className="!px-2 !py-1"
          onClick={() => {
            focusIdx.current = rows.length;
            onChange([...rows.filter((r) => r !== "" || rows.length === 1), ""]);
          }}
        >
          <Plus size={15} /> {t("common.addItem")}
        </Btn>
        <span className="text-xs text-slate-400">{t("common.paste")}</span>
      </div>
    </div>
  );
}

/** Row of reorder/delete controls used by repeaters. */
export function RowControls({
  index,
  count,
  onMove,
  onRemove,
}: {
  index: number;
  count: number;
  onMove: (dir: -1 | 1) => void;
  onRemove: () => void;
}) {
  const t = useT();
  return (
    <div className="flex shrink-0 items-center">
      <IconBtn title={t("common.up")} disabled={index === 0} onClick={() => onMove(-1)}>
        <ChevronUp size={16} />
      </IconBtn>
      <IconBtn title={t("common.down")} disabled={index === count - 1} onClick={() => onMove(1)}>
        <ChevronDown size={16} />
      </IconBtn>
      <IconBtn title={t("common.remove")} danger onClick={onRemove}>
        <Trash2 size={16} />
      </IconBtn>
    </div>
  );
}

export function move<T>(arr: T[], i: number, dir: -1 | 1) {
  const j = i + dir;
  if (j < 0 || j >= arr.length) return;
  [arr[i], arr[j]] = [arr[j], arr[i]];
}

export type DialogState = { message: string; onOk?: () => void } | null;

/** In-page replacement for confirm()/alert() (those are blocked inside many embedded frames). */
export function Dialog({ state, onClose }: { state: DialogState; onClose: () => void }) {
  const t = useT();
  if (!state) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4" role="dialog" aria-modal="true">
      <div className="w-full max-w-sm rounded-xl bg-white p-5 shadow-xl">
        <p className="mb-5 text-[15px] leading-relaxed text-slate-800">{state.message}</p>
        <div className="flex justify-end gap-2">
          {state.onOk ? <Btn onClick={onClose}>{t("common.cancel")}</Btn> : null}
          <Btn
            variant="primary"
            autoFocus
            onClick={() => {
              onClose();
              state.onOk?.();
            }}
          >
            {t("common.ok")}
          </Btn>
        </div>
      </div>
    </div>
  );
}
