"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Athlete, loadBody, type BodyData } from "./body";
import { BODY, torsoFrame, type PoseSpec } from "./rig";
import { S, blendPose, both, ease, hangArms, lerp, toWorld } from "./kit";
import { makeDemo } from "./patterns";
import { PropSet } from "./props";
import { StageFloor, StageLights } from "./Stage";

const APPROACH = 2.4;
const SETTLE = 1.0;

/** Two strides up to the bar, arms relaxed. w: 0 → 1. */
function walkPose(w: number): PoseSpec {
  const ph = w * Math.PI * 4;
  const z = lerp(-0.75, -0.06, w);
  return {
    root: { p: [0, BODY.standY - 0.02 + Math.abs(Math.cos(ph)) * 0.015, z], r: [0.03, Math.sin(ph) * 0.05 * (1 - w), 0] },
    hands: hangArms(),
    feet: both((s) => {
      const p = ph + (s === "l" ? 0 : Math.PI);
      const lift = w < 0.97 ? Math.max(0, Math.cos(p)) * 0.07 : 0;
      return { at: [S(s) * 0.12, BODY.ankle + lift, z + Math.sin(p) * 0.16 * (1 - w)], pole: [S(s) * 0.1, 0, 1], fwd: [0, 0, 1], plant: lift < 0.005 };
    }),
  };
}

/** Walk up to the bar, set up, then continuous barbell deadlift for the hero: set up → pull → lockout → controlled lower. */
function Lifter({ reduced }: { reduced: boolean }) {
  const [data, setData] = useState<BodyData | null>(null);
  useEffect(() => {
    let live = true;
    loadBody().then((d) => live && setData(d), () => {});
    return () => {
      live = false;
    };
  }, []);
  const demo = useMemo(() => makeDemo("hinge"), []);
  const athlete = useMemo(() => (data ? new Athlete(data, { shadows: true }) : null), [data]);
  const props = useMemo(() => {
    const p = new PropSet();
    p.shadows = true;
    return p;
  }, []);
  useEffect(() => () => athlete?.dispose(), [athlete]);
  useEffect(() => () => props.dispose(), [props]);
  const t = useRef(0.02);
  const clock = useRef(0);
  const setup = useMemo(() => ({ walkEnd: toWorld(walkPose(1), torsoFrame), start: toWorld(demo.frame(demo.start).pose, torsoFrame), props: demo.frame(demo.start).props }), [demo]);
  const { camera, size } = useThree();
  const look = useMemo(() => new THREE.Vector3(0, 0.78, 0.05), []);
  useFrame((state, dt) => {
    if (!athlete) return;
    clock.current += reduced ? 0 : Math.min(dt, 0.05);
    const c = clock.current;
    let fr;
    if (!reduced && c < APPROACH) fr = { pose: walkPose(c / APPROACH), props: setup.props, u: 0 };
    else if (!reduced && c < APPROACH + SETTLE) fr = { pose: blendPose(setup.walkEnd, setup.start, ease((c - APPROACH) / SETTLE)), props: setup.props, u: 0 };
    else {
      if (!reduced) t.current += Math.min(dt, 0.05) / (demo.period * 1.15);
      fr = demo.frame(reduced ? demo.end : t.current % 1);
    }
    athlete.setPose(fr.pose);
    props.sync([...fr.props, { id: "platform", k: "box", c: [0, 0.015, 0.02], s: [2.4, 0.03, 1.6], m: "floor" }]);
    athlete.highlight({ glutes: 0.55 + 0.35 * fr.u, hamstrings: 0.45 + 0.3 * fr.u, back: 0.4 + 0.3 * fr.u });
    const sway = reduced ? 0 : Math.sin(state.clock.elapsedTime * 0.18) * 0.18;
    // fit a ~1.25 m radius around the lift into whichever canvas shape we have
    const aspect = size.width / Math.max(1, size.height);
    const half = Math.min(15, (Math.atan(Math.tan((15 * Math.PI) / 180) * aspect) * 180) / Math.PI) * (Math.PI / 180);
    const dist = Math.max(4.2, 1.25 / Math.sin(half));
    camera.position.set(Math.sin(-0.62 + sway) * dist, 0.78 + dist * 0.12, Math.cos(-0.62 + sway) * dist);
    camera.lookAt(look);
  });
  return (
    <>
      {athlete && <primitive object={athlete.group} />}
      <primitive object={props.group} />
    </>
  );
}

export default function HeroAthlete() {
  const wrap = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const [reduced] = useState(() => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.02 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={wrap} className="absolute inset-0">
      <Canvas
        shadows
        frameloop={visible ? "always" : "never"}
        dpr={[1, 1.75]}
        camera={{ fov: 30, near: 0.1, far: 30, position: [-2.7, 1.35, 3.7] }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        style={{ pointerEvents: "none" }}
      >
        <StageLights />
        <StageFloor radius={2.6} />
        <Lifter reduced={reduced} />
      </Canvas>
    </div>
  );
}
