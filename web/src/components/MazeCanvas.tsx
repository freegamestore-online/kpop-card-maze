import { useEffect, useRef } from "react";
import { drawMaze } from "../lib/draw";
import type { Engine } from "../lib/engine";
import type { Dir } from "../lib/maze";

const SWIPE = 22;

/** Fills its parent with the largest square that fits, and runs the game loop. */
export function MazeCanvas({ engine, paused }: { engine: Engine; paused: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const swipe = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const box = canvas?.parentElement;
    const g = canvas?.getContext("2d");
    if (!canvas || !box || !g) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let size = 0;
    const fit = () => {
      const ratio = Math.min(devicePixelRatio || 1, 2);
      size = Math.floor(Math.min(box.clientWidth, box.clientHeight));
      canvas.style.width = canvas.style.height = `${size}px`;
      canvas.width = canvas.height = Math.round(size * ratio);
      g.setTransform(ratio, 0, 0, ratio, 0, 0);
    };
    const observer = new ResizeObserver(fit);
    observer.observe(box);
    fit();
    let last = performance.now();
    let frame = 0;
    const loop = (now: number) => {
      const ms = Math.min(50, Math.max(0, now - last));
      last = now;
      if (!paused) engine.tick(ms);
      if (size > 40) drawMaze(g, engine, size, now, still);
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [engine, paused]);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label="Maze. Guide the light stick to the stage with the arrow keys or the arrow buttons."
      className="block touch-none rounded-2xl bg-maze shadow-[0_0_0_6px_#35102a]"
      onPointerDown={(e) => {
        swipe.current = { x: e.clientX, y: e.clientY };
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        if (!swipe.current) return;
        const x = e.clientX - swipe.current.x;
        const y = e.clientY - swipe.current.y;
        if (Math.hypot(x, y) < SWIPE) return;
        const dir: Dir = Math.abs(x) > Math.abs(y) ? (x > 0 ? 1 : 3) : y > 0 ? 2 : 0;
        engine.go(dir);
        swipe.current = { x: e.clientX, y: e.clientY };
      }}
      onPointerUp={() => {
        swipe.current = null;
      }}
      onPointerCancel={() => {
        swipe.current = null;
      }}
    />
  );
}
