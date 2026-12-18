"use client";

import { Canvas, useFrame, type ThreeEvent } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import { Athlete, loadBody, type BodyData } from "./body";
import { anatomyPose } from "./patterns";
import type { MuscleId } from "./rig";
import { CameraRig, StageFloor, StageLights, frameObjects, type CameraCommand, type Framing } from "./Stage";

function Body({ selected, onSelect, onHover, onFraming }: { selected: MuscleId[]; onSelect: (m: MuscleId) => void; onHover: (m: MuscleId | null) => void; onFraming: (f: Framing) => void }) {
  const [data, setData] = useState<BodyData | null>(null);
  useEffect(() => {
    let live = true;
    loadBody().then((d) => live && setData(d), (e) => console.warn("[athlete] body failed to load", e));
    return () => {
      live = false;
    };
  }, []);
  const athlete = useMemo(() => {
    if (!data) return null;
    const a = new Athlete(data, { shadows: true });
    a.setPose(anatomyPose());
    return a;
  }, [data]);
  useEffect(() => () => athlete?.dispose(), [athlete]);
  useEffect(() => {
    if (athlete) onFraming(frameObjects([athlete.group], 1.02));
  }, [athlete, onFraming]);
  const hover = useRef<MuscleId | null>(null);
  const t = useRef(0);
  useFrame((_, dt) => {
    if (!athlete) return;
    t.current += dt;
    const lv: Partial<Record<MuscleId, number>> = {};
    for (const m of selected) lv[m] = 0.78 + 0.22 * Math.sin(t.current * 2.4);
    athlete.highlight(lv, hover.current);
  });
  if (!athlete) return null;
  const pick = (e: ThreeEvent<PointerEvent | MouseEvent>) => (e.face ? athlete.muscleAt(e.face.a) : null);
  return (
    <primitive
      object={athlete.group}
      onPointerMove={(e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation();
        const m = pick(e);
        if (m !== hover.current) {
          hover.current = m;
          onHover(m);
          document.body.style.cursor = m ? "pointer" : "";
        }
      }}
      onPointerOut={() => {
        hover.current = null;
        onHover(null);
        document.body.style.cursor = "";
      }}
      onClick={(e: ThreeEvent<MouseEvent>) => {
        e.stopPropagation();
        const m = pick(e);
        if (m) onSelect(m);
      }}
    />
  );
}

/** Interactive anatomical model: click a muscle to select it; front/back via `side`. */
export default function AnatomyViewer({ selected, side, onSelect, onHover, className }: { selected: MuscleId[]; side: "front" | "back"; onSelect: (m: MuscleId) => void; onHover?: (m: MuscleId | null) => void; className?: string }) {
  const [framing, setFraming] = useState<Framing | null>(null);
  const [cmd, setCmd] = useState<CameraCommand>({ view: side, nonce: 0 });
  useEffect(() => setCmd((c) => ({ view: side, nonce: c.nonce + 1 })), [side]);
  return (
    <Canvas shadows dpr={[1, 2]} camera={{ fov: 30, near: 0.05, far: 40, position: [0, 1, 5] }} gl={{ antialias: true, alpha: true }} className={className}>
      <StageLights />
      <StageFloor radius={2.2} />
      <Body selected={selected} onSelect={onSelect} onHover={onHover ?? (() => {})} onFraming={setFraming} />
      <CameraRig cmd={cmd} framing={framing} />
    </Canvas>
  );
}
