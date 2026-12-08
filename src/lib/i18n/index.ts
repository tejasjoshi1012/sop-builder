import { en, type Dict, type Key } from "./en";
import { hi } from "./hi";
import { gu } from "./gu";
import type { Lang } from "../schema";

export type { Key, Dict };

export const dictionaries: Record<Lang, Dict> = { en, hi, gu };

/** Translate a key; optional {placeholders} are replaced from `vars`. */
export function translate(
  lang: Lang,
  key: Key,
  vars?: Record<string, string | number>,
): string {
  let s = dictionaries[lang][key] ?? en[key];
  if (vars) for (const k in vars) s = s.replace(`{${k}}`, String(vars[k]));
  return s;
}

export type TFn = (key: Key, vars?: Record<string, string | number>) => string;
export const makeT =
  (lang: Lang): TFn =>
  (key, vars) =>
    translate(lang, key, vars);
