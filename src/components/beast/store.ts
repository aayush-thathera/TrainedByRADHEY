"use client";

import { useSyncExternalStore } from "react";
import type { AthleteKind } from "@/lib/types";

export type BeastPos = "hero" | "left" | "right" | "center";

export interface BeastState {
  athlete: AthleteKind;
  pos: BeastPos;
  intensity: number;
  /** Temporary override (e.g. hovering an athlete card). */
  hover: AthleteKind | null;
  ready: boolean;
}

const initial: BeastState = { athlete: "physique", pos: "hero", intensity: 1, hover: null, ready: false };
let state: BeastState = initial;
const listeners = new Set<() => void>();

export const beastStore = {
  get: () => state,
  set(patch: Partial<BeastState>) {
    let changed = false;
    for (const k in patch) {
      const key = k as keyof BeastState;
      if (state[key] !== patch[key]) {
        changed = true;
        break;
      }
    }
    if (!changed) return;
    state = { ...state, ...patch };
    listeners.forEach((l) => l());
  },
  subscribe(l: () => void) {
    listeners.add(l);
    return () => {
      listeners.delete(l);
    };
  },
};

export function useBeast<T>(selector: (s: BeastState) => T): T {
  return useSyncExternalStore(
    beastStore.subscribe,
    () => selector(state),
    () => selector(initial),
  );
}
