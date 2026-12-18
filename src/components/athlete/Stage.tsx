"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import type { View } from "./kit";

/* ─────────────────────────── lights ─────────────────────────── */

export function StageLights({ shadows = true }: { shadows?: boolean }) {
  const key = useRef<THREE.DirectionalLight>(null);
  useEffect(() => {
    const l = key.current;
    if (!l) return;
    const c = l.shadow.camera as THREE.OrthographicCamera;
    c.left = -2.4;
    c.right = 2.4;
    c.top = 2.6;
    c.bottom = -1.2;
    c.near = 0.5;
    c.far = 12;
    c.updateProjectionMatrix();
    l.shadow.bias = -0.0004;
    l.shadow.normalBias = 0.02;
    l.shadow.radius = 4;
  }, []);
  return (
    <>
      <hemisphereLight args={["#fff4ea", "#0c0c0e", 0.85]} />
      <directionalLight ref={key} position={[2.2, 4.2, 3.2]} intensity={2.3} color="#fff1e4" castShadow={shadows} shadow-mapSize={[1536, 1536]} />
      <directionalLight position={[-3.2, 2.4, -2.6]} intensity={3.2} color="#ff6a14" />
      <directionalLight position={[3.4, 1.6, -3]} intensity={1.3} color="#9fb6ff" />
      <directionalLight position={[-2.5, 0.6, 2.5]} intensity={0.45} color="#ffffff" />
    </>
  );
}

/* ─────────────────────────── floor ─────────────────────────── */

function radialTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  grad.addColorStop(0, "#ffffff");
  grad.addColorStop(0.55, "#9a9a9a");
  grad.addColorStop(1, "#000000");
  g.fillStyle = grad;
  g.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c);
  return t;
}

export function StageFloor({ radius = 3.2 }: { radius?: number }) {
  const { floorMat, ringMat } = useMemo(() => {
    const alpha = radialTexture();
    return {
      floorMat: new THREE.MeshStandardMaterial({ color: "#151517", roughness: 0.82, metalness: 0.05, transparent: true, alphaMap: alpha, depthWrite: false }),
      ringMat: new THREE.MeshBasicMaterial({ color: "#ff6b00", transparent: true, opacity: 0.35 }),
    };
  }, []);
  useEffect(
    () => () => {
      floorMat.alphaMap?.dispose();
      floorMat.dispose();
      ringMat.dispose();
    },
    [floorMat, ringMat],
  );
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} receiveShadow material={floorMat}>
        <circleGeometry args={[radius, 64]} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={0.002} material={ringMat}>
        <ringGeometry args={[1.18, 1.19, 96]} />
      </mesh>
    </group>
  );
}

/* ─────────────────────────── camera ─────────────────────────── */

export interface Framing {
  target: THREE.Vector3;
  radius: number;
}

export const VIEW_ANGLES: Record<View, { az: number; el: number }> = {
  front: { az: 0, el: 0.1 },
  three: { az: 0.72, el: 0.2 },
  side: { az: Math.PI / 2, el: 0.1 },
  back: { az: Math.PI, el: 0.14 },
  rear: { az: 2.35, el: 0.22 },
  top: { az: 0.55, el: 1.05 },
  high: { az: 1.05, el: 0.42 },
};

export interface CameraCommand {
  view: View;
  /** change to re-run the same view */
  nonce: number;
  /** multiply distance */
  zoom?: number;
}

/**
 * Orbit camera with animated transitions to preset views.
 * Wheel zoom is off (it would hijack page scrolling); zoom is driven by `cmd.zoom` buttons.
 * On touch screens a horizontal drag rotates and a vertical drag scrolls the page.
 */
export function CameraRig({ cmd, framing, autoRotate = false }: { cmd: CameraCommand; framing: Framing | null; autoRotate?: boolean }) {
  const { camera, gl } = useThree();
  const controls = useMemo(() => {
    const c = new OrbitControls(camera, gl.domElement);
    c.enableDamping = true;
    c.dampingFactor = 0.08;
    c.enablePan = false;
    c.enableZoom = false;
    c.rotateSpeed = 0.75;
    c.minPolarAngle = 0.15;
    c.maxPolarAngle = Math.PI / 2 - 0.02;
    return c;
  }, [camera, gl]);
  const tween = useRef<{ fromT: THREE.Vector3; toT: THREE.Vector3; from: THREE.Spherical; to: THREE.Spherical; k: number } | null>(null);

  useEffect(() => {
    if (window.matchMedia("(pointer: coarse)").matches) gl.domElement.style.touchAction = "pan-y";
    const stop = () => (tween.current = null);
    controls.addEventListener("start", stop);
    return () => {
      controls.removeEventListener("start", stop);
      controls.dispose();
    };
  }, [controls, gl]);

  useEffect(() => {
    controls.autoRotate = autoRotate;
    controls.autoRotateSpeed = 0.8;
  }, [controls, autoRotate]);

  useEffect(() => {
    if (!framing) return;
    const persp = camera as THREE.PerspectiveCamera;
    const vfov = (persp.fov * Math.PI) / 180;
    const hfov = 2 * Math.atan(Math.tan(vfov / 2) * persp.aspect);
    const fit = Math.min(vfov, hfov);
    const dist = (framing.radius / Math.sin(fit / 2)) * 1.02 * (cmd.zoom ?? 1);
    const a = VIEW_ANGLES[cmd.view];
    const to = new THREE.Spherical(dist, Math.PI / 2 - a.el, a.az);
    const offset = new THREE.Vector3().subVectors(camera.position, controls.target);
    const from = new THREE.Spherical().setFromVector3(offset);
    if (from.radius < 1e-3) {
      // first placement: jump straight there
      camera.position.copy(framing.target).add(new THREE.Vector3().setFromSpherical(to));
      controls.target.copy(framing.target);
      controls.update();
      return;
    }
    // shortest way round
    let dTheta = to.theta - from.theta;
    while (dTheta > Math.PI) dTheta -= Math.PI * 2;
    while (dTheta < -Math.PI) dTheta += Math.PI * 2;
    to.theta = from.theta + dTheta;
    tween.current = { fromT: controls.target.clone(), toT: framing.target.clone(), from, to, k: 0 };
  }, [cmd.view, cmd.nonce, cmd.zoom, framing, camera, controls]);

  useFrame((_, dt) => {
    const tw = tween.current;
    if (tw) {
      tw.k = Math.min(1, tw.k + dt / 0.9);
      const e = tw.k < 0.5 ? 4 * tw.k ** 3 : 1 - Math.pow(-2 * tw.k + 2, 3) / 2;
      const s = new THREE.Spherical(
        THREE.MathUtils.lerp(tw.from.radius, tw.to.radius, e),
        THREE.MathUtils.lerp(tw.from.phi, tw.to.phi, e),
        THREE.MathUtils.lerp(tw.from.theta, tw.to.theta, e),
      );
      controls.target.lerpVectors(tw.fromT, tw.toT, e);
      camera.position.copy(controls.target).add(new THREE.Vector3().setFromSpherical(s));
      camera.lookAt(controls.target);
      if (tw.k >= 1) tween.current = null;
    }
    controls.update();
  });
  return null;
}

/** Bounding sphere of a set of objects, for camera framing (skinned meshes measured in their current pose). */
export function frameObjects(objs: THREE.Object3D[], pad = 1.08): Framing {
  const box = new THREE.Box3();
  for (const o of objs) {
    o.updateMatrixWorld(true);
    o.traverseVisible((c) => {
      const m = c as THREE.Mesh;
      if (!m.isMesh) return;
      if ((m as THREE.SkinnedMesh).isSkinnedMesh) {
        const sk = m as THREE.SkinnedMesh;
        sk.skeleton.update();
        sk.computeBoundingBox();
        box.union(sk.boundingBox!.clone().applyMatrix4(sk.matrixWorld));
      } else box.expandByObject(m);
    });
  }
  const sphere = box.getBoundingSphere(new THREE.Sphere());
  return { target: sphere.center, radius: sphere.radius * pad };
}
