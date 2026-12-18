"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { ATHLETE_ORDER, ATHLETE_MODELS } from "@/config/athletes";
import type { AthleteKind } from "@/lib/types";
import { beastStore } from "./store";
import { orbShape, scatterShape, shapeFromModel, type BeastShape } from "./shapes";
import { athleteShape } from "@/components/athlete/heroes";

const MORPH_SECONDS = 2.1;

const beastVertex = /* glsl */ `
  uniform float uTime;
  uniform float uProgress;
  uniform float uSize;
  uniform float uPixelRatio;
  uniform vec2 uMouse;
  uniform float uAspect;
  uniform float uScatter;
  uniform float uMouseForce;
  uniform float uScale;
  attribute vec3 aFrom;
  attribute vec2 aFromTone;
  attribute vec2 aTone;
  attribute float aRand;
  attribute vec3 aDir;
  varying float vLum;
  varying float vRim;
  varying float vAlpha;

  float easeInOut(float t) { return t < 0.5 ? 4.0 * t * t * t : 1.0 - pow(-2.0 * t + 2.0, 3.0) / 2.0; }

  void main() {
    float t = clamp((uProgress - aRand * 0.35) / 0.65, 0.0, 1.0);
    float e = easeInOut(t);
    vec3 p = mix(aFrom, position, e);
    float burst = sin(t * 3.14159265);
    p += aDir * burst * uScatter * (0.35 + aRand * 0.95);

    float tt = uTime * 0.9;
    p += vec3(
      sin(tt + aRand * 40.0 + p.y * 3.0),
      cos(tt * 0.8 + aRand * 25.0 + p.x * 3.0),
      sin(tt * 0.7 + aRand * 13.0)
    ) * 0.0065;

    vec2 tone = mix(aFromTone, aTone, e);
    vLum = tone.x;
    vRim = tone.y;

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vec4 clip = projectionMatrix * mv;
    vec2 ndc = clip.xy / clip.w;
    vec2 d = ndc - uMouse;
    d.x *= uAspect;
    float f = smoothstep(0.3, 0.0, length(d)) * uMouseForce;
    mv.xy += normalize(d + 1e-5) * f * 0.32;

    float centerZ = (modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0)).z;
    float depthN = (mv.z - centerZ) / max(uScale, 0.001);

    gl_Position = projectionMatrix * mv;
    float size = uSize * (0.5 + aRand * 0.95) * (1.0 + burst * 0.7);
    gl_PointSize = max(1.0, size * uPixelRatio * uScale / -mv.z);
    vAlpha = (0.42 + 0.58 * vLum) * (0.32 + 0.68 * smoothstep(-0.5, 0.35, depthN)) * (1.0 - burst * 0.35);
  }
`;

const beastFragment = /* glsl */ `
  uniform vec3 uDeep;
  uniform vec3 uEmber;
  uniform vec3 uLight;
  uniform float uOpacity;
  uniform float uGain;
  varying float vLum;
  varying float vRim;
  varying float vAlpha;

  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    float a = smoothstep(0.5, 0.05, d);
    vec3 col = mix(uDeep, uEmber, smoothstep(0.0, 0.5, vLum));
    col = mix(col, uLight, smoothstep(0.62, 1.0, vLum) * 0.85);
    col = mix(col, uEmber * 1.35, vRim * 0.5);
    gl_FragColor = vec4(col, a * vAlpha * uOpacity * uGain);
  }
`;

const dustVertex = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  attribute float aRand;
  varying float vRand;
  void main() {
    vec3 p = position;
    p.y = mod(p.y + uTime * (0.06 + aRand * 0.16) + 8.0, 16.0) - 8.0;
    p.x += sin(uTime * 0.2 + aRand * 12.0) * 0.25;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = (5.0 + aRand * 12.0) * uPixelRatio / -mv.z;
    vRand = aRand;
  }
`;

const dustFragment = /* glsl */ `
  uniform float uOpacity;
  varying float vRand;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    float a = smoothstep(0.5, 0.0, d);
    vec3 col = mix(vec3(1.0, 0.42, 0.0), vec3(0.9), step(0.7, vRand));
    gl_FragColor = vec4(col, a * uOpacity * (0.25 + vRand * 0.45));
  }
`;

const glowVertex = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`;
const glowFragment = /* glsl */ `
  uniform float uOpacity;
  uniform vec3 uColor;
  varying vec2 vUv;
  void main() {
    float d = length(vUv - 0.5) * 2.0;
    float a = pow(1.0 - clamp(d, 0.0, 1.0), 2.4);
    gl_FragColor = vec4(uColor, a * uOpacity);
  }
`;

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

type PointerState = { x: number; y: number; tx: number; ty: number; active: number; fine: boolean };

function usePointer() {
  const ref = useRef<PointerState>({ x: 0, y: 0, tx: 0, ty: 0, active: 0, fine: true });
  useEffect(() => {
    ref.current.fine = window.matchMedia("(pointer: fine)").matches;
    const onMove = (e: PointerEvent) => {
      ref.current.tx = (e.clientX / window.innerWidth) * 2 - 1;
      ref.current.ty = -((e.clientY / window.innerHeight) * 2 - 1);
      ref.current.active = e.pointerType === "mouse" ? 1 : 0;
    };
    const onLeave = () => (ref.current.active = 0);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, []);
  return ref;
}

function Beast({ count, reduced, pointer }: { count: number; reduced: boolean; pointer: React.RefObject<PointerState> }) {
  const group = useRef<THREE.Group>(null);
  const glow = useRef<THREE.Mesh>(null);
  const { viewport, size, gl } = useThree();
  const cache = useRef(new Map<AthleteKind, BeastShape>());
  const modelRequested = useRef(new Set<AthleteKind>());
  const current = useRef<AthleteKind | null>(null);
  const progress = useRef(0);
  const opacity = useRef(0);
  const time = useRef(0);
  const announcedReady = useRef(false);
  const mouseForce = useRef(0);

  const { geometry, material, glowMaterial } = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const start = scatterShape(count);
    const rnd = new Float32Array(count);
    const dir = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      rnd[i] = Math.random();
      const u = Math.random() * 2 - 1;
      const th = Math.random() * Math.PI * 2;
      const s = Math.sqrt(1 - u * u);
      dir[i * 3] = s * Math.cos(th);
      dir[i * 3 + 1] = u;
      dir[i * 3 + 2] = s * Math.sin(th);
    }
    g.setAttribute("position", new THREE.BufferAttribute(start.positions.slice(), 3));
    g.setAttribute("aFrom", new THREE.BufferAttribute(start.positions, 3));
    g.setAttribute("aTone", new THREE.BufferAttribute(start.tone.slice(), 2));
    g.setAttribute("aFromTone", new THREE.BufferAttribute(start.tone, 2));
    g.setAttribute("aRand", new THREE.BufferAttribute(rnd, 1));
    g.setAttribute("aDir", new THREE.BufferAttribute(dir, 3));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 6);

    const m = new THREE.ShaderMaterial({
      vertexShader: beastVertex,
      fragmentShader: beastFragment,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uProgress: { value: 0 },
        uSize: { value: 30 },
        uPixelRatio: { value: 1 },
        uMouse: { value: new THREE.Vector2(9, 9) },
        uAspect: { value: 1 },
        uScatter: { value: 1.25 },
        uMouseForce: { value: 0 },
        uScale: { value: 1 },
        uOpacity: { value: 0 },
        uGain: { value: 0.62 },
        uDeep: { value: new THREE.Color("#5c1f00") },
        uEmber: { value: new THREE.Color("#ff6b00") },
        uLight: { value: new THREE.Color("#fff1e2") },
      },
    });
    const gm = new THREE.ShaderMaterial({
      vertexShader: glowVertex,
      fragmentShader: glowFragment,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { uOpacity: { value: 0 }, uColor: { value: new THREE.Color("#ff5a00") } },
    });
    return { geometry: g, material: m, glowMaterial: gm };
  }, [count]);

  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
      glowMaterial.dispose();
    },
    [geometry, material, glowMaterial],
  );

  const getShape = (a: AthleteKind): BeastShape => {
    const cached = cache.current.get(a);
    if (cached) return cached;
    const shape = orbShape(count, ATHLETE_ORDER.indexOf(a) + 3);
    cache.current.set(a, shape);
    const url = ATHLETE_MODELS[a];
    if (!modelRequested.current.has(a)) {
      modelRequested.current.add(a);
      (url ? shapeFromModel(url, count) : athleteShape(a, count, ATHLETE_ORDER.indexOf(a) + 3).catch(() => null)).then((model) => {
        if (!model) return;
        cache.current.set(a, model);
        if (current.current === a) current.current = null; // re-morph into the realistic model
      });
    }
    return shape;
  };

  // Pre-build the remaining sculptures while the browser is idle.
  useEffect(() => {
    let cancelled = false;
    const queue = [...ATHLETE_ORDER];
    const idle = (cb: () => void) =>
      typeof window.requestIdleCallback === "function" ? window.requestIdleCallback(cb, { timeout: 2000 }) : globalThis.setTimeout(cb, 120);
    const step = () => {
      if (cancelled) return;
      const next = queue.shift();
      if (!next) return;
      getShape(next);
      idle(step);
    };
    const t = window.setTimeout(() => idle(step), 1500);
    return () => {
      cancelled = true;
      window.clearTimeout(t);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count]);

  const morphTo = (a: AthleteKind) => {
    const shape = getShape(a);
    const pos = geometry.getAttribute("position") as THREE.BufferAttribute;
    const from = geometry.getAttribute("aFrom") as THREE.BufferAttribute;
    const tone = geometry.getAttribute("aTone") as THREE.BufferAttribute;
    const fromTone = geometry.getAttribute("aFromTone") as THREE.BufferAttribute;
    const rnd = (geometry.getAttribute("aRand") as THREE.BufferAttribute).array as Float32Array;
    const P = pos.array as Float32Array;
    const F = from.array as Float32Array;
    const T = tone.array as Float32Array;
    const FT = fromTone.array as Float32Array;
    const p = progress.current;
    for (let i = 0; i < count; i++) {
      const t = ease(clamp01((p - rnd[i] * 0.35) / 0.65));
      const i3 = i * 3;
      F[i3] += (P[i3] - F[i3]) * t;
      F[i3 + 1] += (P[i3 + 1] - F[i3 + 1]) * t;
      F[i3 + 2] += (P[i3 + 2] - F[i3 + 2]) * t;
      const i2 = i * 2;
      FT[i2] += (T[i2] - FT[i2]) * t;
      FT[i2 + 1] += (T[i2 + 1] - FT[i2 + 1]) * t;
    }
    P.set(shape.positions);
    T.set(shape.tone);
    pos.needsUpdate = from.needsUpdate = tone.needsUpdate = fromTone.needsUpdate = true;
    progress.current = 0;
    current.current = a;
  };

  useFrame((_, delta) => {
    const g = group.current;
    if (!g) return;
    const dt = Math.min(delta, 0.05);
    time.current += dt;
    const st = beastStore.get();
    const want = st.hover ?? st.athlete;
    if (want !== current.current) morphTo(want);
    progress.current = Math.min(1, progress.current + dt / (reduced ? 0.7 : MORPH_SECONDS));

    const mobile = size.width < 768;
    const tablet = !mobile && size.width < 1024;
    const vw = viewport.width;
    const vh = viewport.height;
    let tx = 0;
    let ty = 0;
    let ts: number;
    let dim = 1;
    if (mobile) {
      if (st.pos === "hero") {
        ts = Math.min(vw * 0.44, vh * 0.22);
        ty = vh * 0.19;
      } else {
        ts = Math.min(vw * 0.44, vh * 0.26);
        dim = 0.32;
      }
    } else if (tablet) {
      if (st.pos === "hero") {
        ts = Math.min(vw * 0.26, vh * 0.26);
        tx = vw * 0.2;
        ty = vh * 0.16;
        dim = 0.75;
      } else {
        ts = Math.min(vh * 0.3, vw * 0.24);
        tx = st.pos === "right" ? vw * 0.22 : st.pos === "left" ? -vw * 0.22 : 0;
        dim = 0.45;
      }
    } else if (st.pos === "hero") {
      ts = Math.min(vh * 0.42, vw * 0.22);
      tx = vw * 0.22;
      ty = -vh * 0.02;
    } else {
      ts = Math.min(vh * 0.34, vw * 0.19);
      if (st.pos === "right") tx = vw * 0.25;
      else if (st.pos === "left") tx = -vw * 0.25;
    }
    const targetOpacity = st.intensity * dim;

    const k = 1 - Math.exp(-dt * 2.4);
    g.position.x += (tx - g.position.x) * k;
    g.position.y += (ty - g.position.y) * k;
    const s = g.scale.x + (ts - g.scale.x) * k;
    g.scale.setScalar(s);
    opacity.current += (targetOpacity - opacity.current) * (1 - Math.exp(-dt * 2.2));

    const ptr = pointer.current;
    ptr.x += (ptr.tx - ptr.x) * (1 - Math.exp(-dt * 4));
    ptr.y += (ptr.ty - ptr.y) * (1 - Math.exp(-dt * 4));
    mouseForce.current += (ptr.active * (ptr.fine ? 1 : 0) - mouseForce.current) * (1 - Math.exp(-dt * 3));

    const spin = reduced ? 0 : ease(progress.current) * Math.PI * 2;
    const sway = reduced ? 0 : Math.sin(time.current * 0.33) * 0.34;
    g.rotation.y = spin + sway + ptr.x * 0.45;
    g.rotation.x = -ptr.y * 0.18 + (reduced ? 0 : Math.sin(time.current * 0.23) * 0.05);

    const u = material.uniforms;
    u.uTime.value = time.current;
    u.uProgress.value = progress.current;
    u.uPixelRatio.value = gl.getPixelRatio();
    u.uAspect.value = size.width / Math.max(1, size.height);
    u.uMouse.value.set(ptr.x, ptr.y);
    u.uMouseForce.value = reduced ? 0 : mouseForce.current;
    u.uScale.value = s;
    u.uOpacity.value = opacity.current;
    u.uScatter.value = reduced ? 0 : 1.25;
    u.uSize.value = mobile ? 15 : 17;
    u.uGain.value = mobile ? 0.95 : tablet ? 0.75 : 0.62;

    if (glow.current) {
      glow.current.position.set(g.position.x, g.position.y, -2.5);
      glow.current.scale.setScalar(s * 4.2);
      glowMaterial.uniforms.uOpacity.value = opacity.current * 0.32;
    }

    if (!announcedReady.current && time.current > 0.15) {
      announcedReady.current = true;
      beastStore.set({ ready: true });
    }
  });

  return (
    <>
      <mesh ref={glow} material={glowMaterial} renderOrder={-1}>
        <planeGeometry args={[1, 1]} />
      </mesh>
      <group ref={group} scale={0.001}>
        <points geometry={geometry} material={material} frustumCulled={false} />
      </group>
    </>
  );
}

function Dust({ count, pointer }: { count: number; pointer: React.RefObject<PointerState> }) {
  const { gl, camera } = useThree();
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: dustVertex,
        fragmentShader: dustFragment,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: { uTime: { value: 0 }, uPixelRatio: { value: 1 }, uOpacity: { value: 0.9 } },
      }),
    [],
  );
  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    const rnd = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 26;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 16;
      pos[i * 3 + 2] = -7 + Math.random() * 9;
      rnd[i] = Math.random();
    }
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aRand", new THREE.BufferAttribute(rnd, 1));
    return g;
  }, [count]);
  useEffect(() => () => (geometry.dispose(), material.dispose()), [geometry, material]);

  useFrame((_, delta) => {
    material.uniforms.uTime.value += Math.min(delta, 0.05);
    material.uniforms.uPixelRatio.value = gl.getPixelRatio();
    // Camera parallax
    const p = pointer.current;
    camera.position.x += (p.x * 0.35 - camera.position.x) * 0.04;
    camera.position.y += (p.y * 0.2 - camera.position.y) * 0.04;
    camera.lookAt(0, 0, 0);
  });
  return <points geometry={geometry} material={material} frustumCulled={false} />;
}

export default function BeastScene() {
  const [cfg] = useState(() => {
    const mobile = window.innerWidth < 768;
    const lowPower = (navigator.hardwareConcurrency ?? 8) <= 4;
    return {
      count: mobile ? 11000 : lowPower ? 9000 : 15000,
      dust: mobile ? 160 : 380,
      dpr: (mobile ? [1, 1.5] : [1, 1.75]) as [number, number],
      reduced: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    };
  });
  const pointer = usePointer();

  return (
    <Canvas
      dpr={cfg.dpr}
      camera={{ position: [0, 0, 8], fov: 32, near: 0.1, far: 60 }}
      gl={{ antialias: false, alpha: true, powerPreference: "high-performance", stencil: false, depth: false }}
      style={{ pointerEvents: "none" }}
      events={undefined}
    >
      <Dust count={cfg.dust} pointer={pointer} />
      <Beast count={cfg.count} reduced={cfg.reduced} pointer={pointer} />
    </Canvas>
  );
}
