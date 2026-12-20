"use client";

import type { Marker } from "cobe";
import createGlobe from "cobe";
import { useTheme } from "next-themes";
import { useEffect, useRef } from "react";

interface GlobeProps {
  className?: string;
  readonly height: number;
  isPaused?: boolean;
  readonly markers: Marker[];
  readonly width: number;
}

const DRAG_LERP = 0.08;

export function Globe({
  width,
  height,
  markers,
  className,
  isPaused,
}: GlobeProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointerInteracting = useRef<number | null>(null);
  const pointerInteractionMovement = useRef(0);
  const phiRef = useRef(-4);
  const rRef = useRef(0);
  const rTargetRef = useRef(0);
  const isPausedRef = useRef(isPaused);
  isPausedRef.current = isPaused;

  const { resolvedTheme } = useTheme();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }

    let lastPhi = phiRef.current + rRef.current;
    const parent = canvas.parentElement;
    const globe = createGlobe(canvas, {
      devicePixelRatio: 2,
      width: canvas.offsetWidth || width,
      height,
      phi: lastPhi,
      theta: 0,
      dark: resolvedTheme === "light" ? 0 : 1,
      diffuse: 1.2,
      mapSamples: 16_000,
      mapBrightness: 6,
      opacity: 0.85,
      offset: [0, 37.5],
      baseColor:
        resolvedTheme === "light"
          ? [0.980_39, 0.980_39, 0.980_39]
          : [0.3, 0.3, 0.3],
      markerColor: [0.984_31, 0.337_25, 0.541_18],
      markerElevation: 0,
      // cobe 2.2 turns markers at elevation 0 into curved surface dots; keep the flat discs.
      markerSurface: 0,
      glowColor:
        resolvedTheme === "light"
          ? [0.831_37, 0.831_37, 0.831_37]
          : [0.960_78, 0.960_78, 0.960_78],
      markers,
    });
    // cobe wraps the canvas in its own div and leaves it there on destroy.
    const wrapper =
      canvas.parentElement === parent ? null : canvas.parentElement;

    const onResize = () => {
      globe.update({ width: canvas.offsetWidth, height });
    };
    window.addEventListener("resize", onResize);

    let frame = requestAnimationFrame(function render() {
      // Auto-rotate when not dragging and not paused
      if (!(pointerInteracting.current || isPausedRef.current)) {
        phiRef.current += 0.002;
      }

      // Ease current rotation offset toward drag target
      rRef.current += (rTargetRef.current - rRef.current) * DRAG_LERP;

      const phi = phiRef.current + rRef.current;
      if (phi !== lastPhi) {
        lastPhi = phi;
        globe.update({ phi });
      }
      frame = requestAnimationFrame(render);
    });

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", onResize);
      globe.destroy();
      wrapper?.replaceWith(canvas);
    };
  }, [width, height, resolvedTheme, markers]);

  return (
    <canvas
      aria-label="Globe"
      className={className}
      onMouseMove={(e) => {
        if (pointerInteracting.current !== null) {
          const delta = e.clientX - pointerInteracting.current;
          pointerInteractionMovement.current = delta;
          rTargetRef.current = delta / 200;
        }
      }}
      onPointerDown={(e) => {
        pointerInteracting.current =
          e.clientX - pointerInteractionMovement.current;
        if (canvasRef.current) {
          canvasRef.current.style.cursor = "grabbing";
        }
      }}
      onPointerOut={() => {
        pointerInteracting.current = null;
        if (canvasRef.current) {
          canvasRef.current.style.cursor = "grab";
        }
      }}
      onPointerUp={() => {
        pointerInteracting.current = null;
        if (canvasRef.current) {
          canvasRef.current.style.cursor = "grab";
        }
      }}
      onTouchMove={(e) => {
        if (pointerInteracting.current !== null && e.touches[0]) {
          const delta = e.touches[0].clientX - pointerInteracting.current;
          pointerInteractionMovement.current = delta;
          rTargetRef.current = delta / 100;
        }
      }}
      ref={canvasRef}
    />
  );
}
