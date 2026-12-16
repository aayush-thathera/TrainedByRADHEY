"use client";

import dynamic from "next/dynamic";
import { Component, useEffect, useState, type ReactNode } from "react";
import { useBeast } from "./store";

const Scene = dynamic(() => import("./BeastScene"), { ssr: false });

class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(err: unknown) {
    console.warn("[beast] 3D scene disabled:", err);
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function webglAvailable() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

/**
 * Fixed, full-viewport 3D layer that sits behind page content.
 * Mounted after first paint (idle) so it never blocks LCP.
 */
export function BeastCanvas() {
  const ready = useBeast((s) => s.ready);
  const [mount, setMount] = useState(false);

  useEffect(() => {
    if (!webglAvailable()) return;
    let idleId: number | undefined;
    let timeoutId: number | undefined;
    const go = () => setMount(true);
    if (typeof window.requestIdleCallback === "function") idleId = window.requestIdleCallback(go, { timeout: 1200 });
    else timeoutId = globalThis.setTimeout(go, 400) as unknown as number;
    return () => {
      if (idleId !== undefined) window.cancelIdleCallback(idleId);
      if (timeoutId !== undefined) window.clearTimeout(timeoutId);
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(60% 55% at 72% 46%, rgba(255,107,0,0.13) 0%, rgba(255,107,0,0.03) 45%, transparent 70%)",
        }}
      />
      <div className={`absolute inset-0 transition-opacity duration-[1800ms] ${ready ? "opacity-100" : "opacity-0"}`}>
        {mount && (
          <SceneBoundary>
            <Scene />
          </SceneBoundary>
        )}
      </div>
      <div
        className="absolute inset-0"
        style={{ background: "radial-gradient(120% 90% at 50% 45%, transparent 55%, rgba(0,0,0,0.65) 100%)" }}
      />
    </div>
  );
}
