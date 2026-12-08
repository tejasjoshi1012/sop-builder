"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { emptySop, parseSop, type Sop } from "./schema";

type State = {
  sop: Sop;
  stage: number;
  /** Step to open/scroll to in the Steps stage (set by the completeness coach). Not persisted. */
  focusStep: string | null;
  setFocusStep: (id: string | null) => void;
  /** Mutate a deep-cloned draft of the SOP, then save it. */
  update: (fn: (draft: Sop) => void) => void;
  replace: (sop: Sop) => void;
  setStage: (n: number) => void;
  reset: () => void;
};

export const useSop = create<State>()(
  persist(
    (set, get) => ({
      sop: emptySop(),
      stage: 0,
      focusStep: null,
      setFocusStep: (focusStep) => set({ focusStep }),
      update: (fn) => {
        const draft = structuredClone(get().sop);
        fn(draft);
        set({ sop: draft });
      },
      replace: (sop) => set({ sop }),
      setStage: (stage) => set({ stage }),
      reset: () => set({ sop: emptySop(), stage: 0 }),
    }),
    {
      name: "sop-builder:v1",
      skipHydration: true, // we rehydrate in an effect to avoid SSR mismatches
      partialize: (s) => ({ sop: s.sop, stage: s.stage }),
      merge: (persisted, current) => {
        const p = persisted as { sop?: unknown; stage?: number } | undefined;
        const sop = parseSop(p?.sop) ?? current.sop;
        return { ...current, sop, stage: p?.stage ?? 0 };
      },
    },
  ),
);
