import type { ShimmerMode, Theme } from "@tarot-learn/domain";
import { useEffect, useRef } from "react";

/* The 2027 photographic atmosphere layer (DS-01, DS-18, TS-08).
 * Carries zero informational text; card artwork stays sharp and color-true (`X-01`). */

export type DeskAttentionState = "rest" | "look" | "write" | "read" | "empty";

const GLINT =
  "M12 0C12.5 9 15 11.5 24 12C15 12.5 12.5 15 12 24C11.5 15 9 12.5 0 12C9 11.5 11.5 9 12 0Z";

export function Glint({ size, className = "" }: { size: number; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      aria-hidden="true"
      className={className}
      fill="currentColor"
    >
      <path d={GLINT} />
    </svg>
  );
}

/** Requests iOS 13+ DeviceOrientation permission on an explicit user gesture (FR-06.12). */
export async function requestDeviceDepthPermission(): Promise<boolean> {
  if (typeof window === "undefined" || !window.isSecureContext) return false;
  const ctor = window.DeviceOrientationEvent as unknown as
    | { requestPermission?: () => Promise<"granted" | "denied"> }
    | undefined;
  if (!ctor || typeof ctor.requestPermission !== "function") return true;
  try {
    return (await ctor.requestPermission()) === "granted";
  } catch {
    return false;
  }
}

/** Deterministic 32-bit LCG for outer-margin optical pinpoints (`TS-08`, seed `20271`). */
function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 0x1_0000_0000;
  };
}

const SHIMMER_PALETTE = ["#fff8eb", "#e8c78a", "#c9e4ff", "#e8dcff"] as const;
const SHIMMER_ZONES = [
  [44, 380, 48, 95],
  [342, 180, 40, 85],
  [336, 330, 42, 75],
] as const;
const FOCAL_PINPOINTS = [
  [54, 392, 6.2, "#fff5dc"],
  [338, 164, 5.5, "#cfe8ff"],
  [348, 304, 4.8, "#e8c78a"],
] as const;

interface Speck {
  x: number;
  y: number;
  r: number;
  phase: number;
  speed: number;
  color: string;
}

function buildSpecks(mode: Exclude<ShimmerMode, "off">): Speck[] {
  const rand = createRng(20271);
  const perZone = mode === "together" ? 8 : 3;
  const specks: Speck[] = [];
  for (const [cx, cy, rx, ry] of SHIMMER_ZONES) {
    for (let i = 0; i < perZone; i += 1) {
      const angle = rand() * Math.PI * 2;
      const dist = Math.sqrt(rand());
      const x = cx + Math.cos(angle) * rx * dist;
      const y = cy + Math.sin(angle) * ry * dist;
      const r = 0.65 + rand() * 0.95;
      const phase = rand() * Math.PI * 2;
      const speed = 0.35 + rand() * 0.55;
      const color = SHIMMER_PALETTE[Math.floor(rand() * SHIMMER_PALETTE.length)]!;
      // Card exclusion zone: never draw over the central artwork (`X-01`).
      if (x > 88 && x < 302) continue;
      specks.push({ x, y, r, phase, speed, color });
    }
  }
  return specks;
}

function OpticalShimmer({ mode }: { mode: Exclude<ShimmerMode, "off"> }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const width = 390;
    const height = 800;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const specks = buildSpecks(mode);
    const pinpoints = mode === "together" ? FOCAL_PINPOINTS : FOCAL_PINPOINTS.slice(0, 2);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let rafId = 0;
    let lastDraw = 0;

    function drawFrame(now: number) {
      if (!ctx) return;
      ctx.clearRect(0, 0, width, height);
      const t = now * 0.001;

      for (const s of specks) {
        const pulse = reduced ? 0.55 : 0.28 + 0.52 * (0.5 + 0.5 * Math.sin(t * s.speed + s.phase));
        ctx.globalAlpha = pulse * 0.62;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      for (let i = 0; i < pinpoints.length; i += 1) {
        const [x, y, radius, color] = pinpoints[i]!;
        const pulse = reduced ? 0.65 : 0.42 + 0.45 * (0.5 + 0.5 * Math.sin(t * 0.72 + i * 2.1));
        ctx.save();
        ctx.translate(x, y);
        ctx.globalAlpha = pulse * 0.78;
        ctx.fillStyle = color;
        // 4-point optical lens glint
        ctx.beginPath();
        ctx.moveTo(0, -radius);
        ctx.quadraticCurveTo(radius * 0.12, -radius * 0.12, radius, 0);
        ctx.quadraticCurveTo(radius * 0.12, radius * 0.12, 0, radius);
        ctx.quadraticCurveTo(-radius * 0.12, radius * 0.12, -radius, 0);
        ctx.quadraticCurveTo(-radius * 0.12, -radius * 0.12, 0, -radius);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    }

    drawFrame(0);
    if (reduced) return;

    function loop(now: number) {
      if (!document.hidden && now - lastDraw >= 30) {
        lastDraw = now;
        drawFrame(now);
      }
      rafId = window.requestAnimationFrame(loop);
    }

    rafId = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(rafId);
  }, [mode]);

  return <canvas ref={canvasRef} className="shimmer-canvas" aria-hidden="true" />;
}

export function Sky({
  page,
  isDetail = false,
  isPortrait = false,
  anchored = false,
  guestAway = false,
  theme,
  backgroundDepth,
  shimmerMode,
}: {
  page: "desk" | "comic" | "echo" | "atlas";
  isDetail?: boolean;
  isPortrait?: boolean;
  anchored?: boolean;
  guestAway?: boolean;
  theme: Theme;
  backgroundDepth: boolean;
  shimmerMode: ShimmerMode;
}) {
  const sceneRef = useRef<HTMLDivElement>(null);
  const isCosmos = theme === "cosmos";
  const isDesk = page === "desk";

  // Calibrated Living Light micro-shift (±3.5 px, FR-06.12, TS-08).
  useEffect(() => {
    const el = sceneRef.current;
    if (!el) return;

    const reset = () => {
      el.style.setProperty("--lx", "0px");
      el.style.setProperty("--ly", "0px");
    };

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!isCosmos || !isDesk || !backgroundDepth || reduced) {
      reset();
      return;
    }

    let g0: number | null = null;
    let b0: number | null = null;
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let rafId = 0;
    let active = true;

    const clamp = (value: number) => Math.max(-1, Math.min(1, value));
    const maxShift = 3.5;

    function tick() {
      if (!active) return;
      currentX += (targetX - currentX) * 0.14;
      currentY += (targetY - currentY) * 0.14;
      el?.style.setProperty("--lx", `${(currentX * maxShift).toFixed(2)}px`);
      el?.style.setProperty("--ly", `${(currentY * maxShift).toFixed(2)}px`);
      if (Math.abs(targetX - currentX) > 0.005 || Math.abs(targetY - currentY) > 0.005) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    }

    function nudge(tx: number, ty: number) {
      if (document.hidden) return;
      targetX = clamp(tx);
      targetY = clamp(ty);
      if (!rafId) rafId = window.requestAnimationFrame(tick);
    }

    function onPointerMove(event: PointerEvent) {
      if (event.pointerType === "touch") return;
      nudge(
        (2 * event.clientX) / window.innerWidth - 1,
        (2 * event.clientY) / window.innerHeight - 1,
      );
    }

    function onOrientation(event: DeviceOrientationEvent) {
      if (event.gamma === null || event.beta === null) return;
      if (g0 === null || b0 === null) {
        g0 = event.gamma;
        b0 = event.beta;
      }
      nudge((event.gamma - g0) / 22, (event.beta - b0) / 22);
    }

    function onVisibilityChange() {
      if (document.hidden) {
        g0 = null;
        b0 = null;
        targetX = 0;
        targetY = 0;
        reset();
      }
    }

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    if (window.isSecureContext) {
      window.addEventListener("deviceorientation", onOrientation, { passive: true });
    }
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      active = false;
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("deviceorientation", onOrientation);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      g0 = null;
      b0 = null;
      reset();
    };
  }, [isCosmos, isDesk, backgroundDepth]);

  return (
    <>
      <div ref={sceneRef} aria-hidden="true" className="scene">
        <div className="paper-sky" />

        {isCosmos && isDesk && (
          <>
            <div className="opal-layer is-sharp">
              <div className="opal-frame">
                <img src="/backgrounds/desk-moth-indigo.webp" alt="" className="opal-img" />
                <img
                  src="/backgrounds/desk-moth-guest.webp"
                  alt=""
                  className={`opal-tiny ${guestAway ? "is-away" : ""}`}
                />
              </div>
            </div>
            <div className="opal-layer is-soft">
              <div className="opal-frame">
                <img src="/backgrounds/desk-moth-indigo-soft.webp" alt="" className="opal-img" />
              </div>
            </div>
            <div className={`opal-layer is-glint ${anchored ? "is-anchored" : ""}`} />
            <div className="opal-layer is-dim" />
            <div className="opal-layer is-grain" />
          </>
        )}

        {isCosmos && page === "comic" && <div className="bg-comic" />}
        {isCosmos && page === "echo" && <div className="bg-echo" />}
        {isCosmos && page === "atlas" && !isPortrait && (
          <div className={`bg-fern ${isDetail ? "is-detail" : ""}`} />
        )}
      </div>

      {isCosmos && isDesk && shimmerMode !== "off" && <OpticalShimmer mode={shimmerMode} />}
    </>
  );
}
