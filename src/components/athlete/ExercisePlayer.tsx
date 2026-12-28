"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/format";
import { makeDemo, type Demo, type PatternId, type View } from "./patterns";
import { Athlete, loadBody, type BodyData } from "./body";
import { PropSet } from "./props";
import type { MuscleId } from "./rig";
import { CameraRig, StageFloor, StageLights, frameObjects, type CameraCommand, type Framing } from "./Stage";

export interface PlayerState {
  playing: boolean;
  speed: number;
  time: number;
  /** pending seek (cycle position 0..1) */
  seek: number | null;
  glow: boolean;
}

function DemoScene({
  demo,
  primary,
  secondary,
  ctrl,
  onTick,
  onFraming,
}: {
  demo: Demo;
  primary: MuscleId[];
  secondary: MuscleId[];
  ctrl: React.RefObject<PlayerState>;
  onTick: (t: number, u: number) => void;
  onFraming: (f: Framing) => void;
}) {
  const [data, setData] = useState<BodyData | null>(null);
  useEffect(() => {
    let live = true;
    loadBody().then((d) => live && setData(d), (e) => console.warn("[athlete] body failed to load", e));
    return () => {
      live = false;
    };
  }, []);
  const athlete = useMemo(() => (data ? new Athlete(data, { shadows: true }) : null), [data]);
  const props = useMemo(() => {
    const p = new PropSet();
    p.shadows = true;
    return p;
  }, []);
  useEffect(() => () => athlete?.dispose(), [athlete]);
  useEffect(() => () => props.dispose(), [props]);

  // Frame the camera on the whole movement (start and end positions).
  useEffect(() => {
    if (!athlete) return;
    const f0 = demo.frame(demo.start);
    athlete.setPose(f0.pose);
    props.sync(f0.props);
    const a = frameObjects([athlete.group, props.group]);
    const f1 = demo.frame(demo.end);
    athlete.setPose(f1.pose);
    props.sync(f1.props);
    const b = frameObjects([athlete.group, props.group]);
    const target = a.target.clone().add(b.target).multiplyScalar(0.5);
    const radius = Math.max(a.radius + a.target.distanceTo(target), b.radius + b.target.distanceTo(target)) * 0.86;
    // aim a little low so the feet stay clear of the controls
    target.y -= radius * 0.14;
    onFraming({ target, radius });
  }, [demo, athlete, props, onFraming]);

  const last = useRef(-1);
  useFrame((_, delta) => {
    if (!athlete) return;
    const c = ctrl.current;
    const dt = Math.min(delta, 0.05);
    if (c.seek !== null) {
      c.time = c.seek * demo.period;
      c.seek = null;
    } else if (c.playing) c.time += dt * c.speed;
    const t = (((c.time / demo.period) % 1) + 1) % 1;
    const fr = demo.frame(t);
    athlete.setPose(fr.pose);
    props.sync(fr.props);
    const pulse = 0.72 + 0.28 * fr.u;
    const levels: Partial<Record<MuscleId, number>> = {};
    if (c.glow) {
      for (const m of secondary) levels[m] = 0.32;
      for (const m of primary) levels[m] = pulse;
    }
    athlete.highlight(levels);
    if (Math.abs(t - last.current) > 0.004) {
      last.current = t;
      onTick(t, fr.u);
    }
  });

  return (
    <>
      {athlete && <primitive object={athlete.group} />}
      <primitive object={props.group} />
    </>
  );
}

const SPEEDS = [0.25, 0.5, 1, 1.5] as const;
const VIEWS: { v: View; label: string }[] = [
  { v: "three", label: "3D" },
  { v: "front", label: "Front" },
  { v: "side", label: "Side" },
  { v: "back", label: "Back" },
];

export interface ExercisePlayerProps {
  pattern: PatternId;
  params?: Record<string, unknown>;
  primary: MuscleId[];
  secondary?: MuscleId[];
  /** captions for the first and return phases, e.g. ["Lower the bar", "Press up"] */
  phases?: [string, string];
  className?: string;
}

export default function ExercisePlayer({ pattern, params, primary, secondary = [], phases, className }: ExercisePlayerProps) {
  const demo = useMemo(() => makeDemo(pattern, params), [pattern, params]);
  const ctrl = useRef<PlayerState>({ playing: true, speed: 1, time: 0, seek: null, glow: true });
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [glow, setGlow] = useState(true);
  const [framing, setFraming] = useState<Framing | null>(null);
  const [cam, setCam] = useState<CameraCommand>({ view: demo.view, nonce: 0, zoom: 1 });
  const bar = useRef<HTMLDivElement>(null);
  const caption = useRef<HTMLSpanElement>(null);
  const [reduced] = useState(() => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  useEffect(() => {
    if (reduced) {
      ctrl.current.speed = 0.5;
      setSpeed(0.5);
    }
  }, [reduced]);

  const phaseLabel = (t: number) => {
    const s = demo.start;
    const e = demo.end;
    if (Math.abs(t - s) < 0.05 || t > 0.95) return "Start position";
    if (Math.abs(t - e) < 0.035) return "End position";
    if (t < e) return phases?.[0] ?? "Movement";
    return phases?.[1] ?? "Return";
  };

  const onTick = (t: number) => {
    if (bar.current) bar.current.style.transform = `scaleX(${t})`;
    if (caption.current) {
      const l = phaseLabel(t);
      if (caption.current.textContent !== l) caption.current.textContent = l;
    }
  };

  const toggle = () => {
    ctrl.current.playing = !ctrl.current.playing;
    setPlaying(ctrl.current.playing);
  };
  const seek = (t: number, pause = true) => {
    ctrl.current.seek = t;
    if (pause) {
      ctrl.current.playing = false;
      setPlaying(false);
    }
  };
  const replay = () => {
    ctrl.current.seek = 0;
    ctrl.current.playing = true;
    setPlaying(true);
  };
  const changeSpeed = (s: number) => {
    ctrl.current.speed = s;
    setSpeed(s);
  };
  const zoom = (k: number) => setCam((c) => ({ ...c, zoom: Math.min(1.6, Math.max(0.55, (c.zoom ?? 1) * k)), nonce: c.nonce + 1 }));

  const btn = "grid h-9 min-w-9 place-items-center border border-white/12 bg-ink/70 px-2.5 text-[0.68rem] font-bold uppercase tracking-[0.14em] text-white/80 backdrop-blur-md transition-colors hover:border-ember/60 hover:text-white";

  return (
    <div className={cn("relative overflow-hidden border border-white/[0.08] bg-[radial-gradient(80%_70%_at_50%_40%,#1d1209_0%,#0b0b0b_60%,#080808_100%)]", className)}>
      <Canvas shadows dpr={[1, 2]} camera={{ fov: 32, near: 0.05, far: 40, position: [0, 1.2, 4] }} gl={{ antialias: true, alpha: true }} className="!absolute inset-0">
        <StageLights />
        <StageFloor />
        <DemoScene demo={demo} primary={primary} secondary={secondary} ctrl={ctrl} onTick={onTick} onFraming={setFraming} />
        <CameraRig cmd={cam} framing={framing} />
      </Canvas>

      {/* top bar */}
      <div className="pointer-events-none absolute inset-x-0 top-0 flex flex-wrap items-start justify-between gap-1.5 p-3 sm:p-4">
        <div className="pointer-events-auto flex gap-1.5" role="group" aria-label="Camera view">
          {VIEWS.map((v) => (
            <button key={v.v} type="button" onClick={() => setCam((c) => ({ ...c, view: v.v, nonce: c.nonce + 1 }))} className={cn(btn, cam.view === v.v && "border-ember bg-ember text-black hover:text-black")} aria-pressed={cam.view === v.v}>
              {v.label}
            </button>
          ))}
        </div>
        <div className="pointer-events-auto flex gap-1.5">
          <button type="button" className={btn} onClick={() => zoom(0.82)} aria-label="Zoom in">
            +
          </button>
          <button type="button" className={btn} onClick={() => zoom(1.22)} aria-label="Zoom out">
            −
          </button>
          <button type="button" className={btn} onClick={() => setCam((c) => ({ view: demo.view, zoom: 1, nonce: c.nonce + 1 }))} aria-label="Reset camera">
            Reset
          </button>
          <button
            type="button"
            className={cn(btn, glow && "border-ember/70 text-ember")}
            onClick={() => {
              ctrl.current.glow = !ctrl.current.glow;
              setGlow(ctrl.current.glow);
            }}
            aria-pressed={glow}
          >
            Muscles
          </button>
        </div>
      </div>

      {/* bottom controls */}
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink via-ink/80 to-transparent p-3 pt-10 sm:p-4 sm:pt-12">
        <div className="mb-3 flex items-center justify-between gap-3">
          <span className="flex items-center gap-2 text-[0.68rem] font-bold uppercase tracking-[0.18em] text-ember">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-ember" />
            <span ref={caption}>Start position</span>
          </span>
          <span className="hidden text-[0.65rem] uppercase tracking-[0.16em] text-mute sm:block">{demo.note ?? "Drag to rotate"}</span>
        </div>
        <div
          className="group relative h-1.5 cursor-pointer bg-white/10"
          role="slider"
          aria-label="Movement progress"
          aria-valuemin={0}
          aria-valuemax={100}
          tabIndex={0}
          onPointerDown={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            seek(Math.min(0.999, Math.max(0, (e.clientX - r.left) / r.width)));
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
              const cur = ((ctrl.current.time / demo.period) % 1 + 1) % 1;
              seek(Math.min(0.999, Math.max(0, cur + (e.key === "ArrowRight" ? 0.05 : -0.05))));
            }
          }}
        >
          <div ref={bar} className="absolute inset-0 origin-left scale-x-0 bg-ember" />
          <span className="absolute top-1/2 h-3 w-px -translate-y-1/2 bg-white/50" style={{ left: `${demo.end * 100}%` }} aria-hidden />
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <button type="button" className={cn(btn, "min-w-20 border-ember/60 text-white")} onClick={toggle} aria-label={playing ? "Pause" : "Play"}>
            {playing ? "❚❚ Pause" : "▶ Play"}
          </button>
          <button type="button" className={btn} onClick={replay}>
            ↺ Replay
          </button>
          <div className="flex gap-1.5" role="group" aria-label="Playback speed">
            {SPEEDS.map((s) => (
              <button key={s} type="button" className={cn(btn, speed === s && "border-ember text-ember")} onClick={() => changeSpeed(s)} aria-pressed={speed === s}>
                {s === 0.25 ? "Slow-mo" : `${s}×`}
              </button>
            ))}
          </div>
          <span className="mx-1 hidden h-5 w-px bg-white/10 sm:block" />
          <button type="button" className={btn} onClick={() => seek(demo.start)}>
            A · Start
          </button>
          <button type="button" className={btn} onClick={() => seek(demo.end)}>
            B · End
          </button>
        </div>
      </div>
    </div>
  );
}
