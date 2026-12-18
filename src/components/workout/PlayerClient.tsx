"use client";

import dynamic from "next/dynamic";
import type { ExercisePlayerProps } from "@/components/athlete/ExercisePlayer";

const Player = dynamic(() => import("@/components/athlete/ExercisePlayer"), {
  ssr: false,
  loading: () => <div className="grid h-full place-items-center text-xs uppercase tracking-[0.2em] text-mute">Loading 3D demo…</div>,
});

export function PlayerClient(p: ExercisePlayerProps) {
  return <Player {...p} />;
}
