import type { Engine } from "./engine";
import { isOpen } from "./maze";

export const STAR = "M12 2l3 6.6 7 .8-5.2 4.9 1.4 7L12 17.8 5.8 21.3l1.4-7L2 9.4l7-.8z";
const INK = "#35102a";
const HOT = "#e3175f";
const M = 8;

export function drawMaze(g: CanvasRenderingContext2D, e: Engine, w: number, now: number, still: boolean) {
  const { maze } = e;
  const n = maze.size;
  const u = (w - M * 2) / n;
  const col = (c: number) => (c % n) * u;
  const row = (c: number) => Math.floor(c / n) * u;
  g.clearRect(0, 0, w, w);
  g.save();
  g.translate(M, M);
  g.lineCap = g.lineJoin = "round";
  g.fillStyle = "#ffe4ef";
  for (let i = 0; i < n * n; i++) if ((i % n) + Math.floor(i / n) & 1) g.fillRect(col(i), row(i), u, u);

  if (e.hint) {
    g.strokeStyle = HOT;
    g.lineWidth = u * 0.13;
    g.setLineDash([u * 0.02, u * 0.33]);
    g.beginPath();
    for (const c of e.hint) g.lineTo(col(c) + u / 2, row(c) + u / 2);
    g.stroke();
    g.setLineDash([]);
  }

  // the stage: curtains, spotlight, floor
  const ex = col(maze.exit);
  const ey = row(maze.exit);
  g.fillStyle = HOT;
  g.fillRect(ex + u * 0.1, ey + u * 0.1, u * 0.8, u * 0.8);
  g.fillStyle = "#ffe94a";
  g.beginPath();
  g.moveTo(ex + u * 0.5, ey + u * 0.1);
  g.lineTo(ex + u * 0.82, ey + u * 0.72);
  g.lineTo(ex + u * 0.18, ey + u * 0.72);
  g.fill();
  g.fillStyle = "#a60d42";
  g.fillRect(ex + u * 0.1, ey + u * 0.1, u * 0.13, u * 0.62);
  g.fillRect(ex + u * 0.77, ey + u * 0.1, u * 0.13, u * 0.62);
  g.fillStyle = INK;
  g.fillRect(ex + u * 0.1, ey + u * 0.72, u * 0.8, u * 0.18);

  const star = new Path2D(STAR);
  for (const c of maze.stars) {
    if (e.got.includes(c)) continue;
    g.save();
    g.translate(col(c) + u * 0.18, row(c) + u * 0.18);
    g.scale((u * 0.64) / 24, (u * 0.64) / 24);
    g.fillStyle = "#ffd400";
    g.strokeStyle = INK;
    g.lineWidth = 2;
    g.fill(star);
    g.stroke(star);
    g.restore();
  }

  g.strokeStyle = INK;
  g.lineWidth = Math.max(2.5, u * 0.13);
  g.beginPath();
  for (let i = 0; i < n * n; i++) {
    const x = col(i);
    const y = row(i);
    if (!isOpen(maze, i, 0)) {
      g.moveTo(x, y);
      g.lineTo(x + u, y);
    }
    if (!isOpen(maze, i, 3)) {
      g.moveTo(x, y);
      g.lineTo(x, y + u);
    }
  }
  g.moveTo(n * u, 0);
  g.lineTo(n * u, n * u);
  g.lineTo(0, n * u);
  g.stroke();

  // the light stick
  const dx = [0, 1, 0, -1][e.dir] ?? 0;
  const dy = [-1, 0, 1, 0][e.dir] ?? 0;
  const x = col(e.from) + (col(e.cell) - col(e.from)) * e.t + u / 2;
  const y = row(e.from) + (row(e.cell) - row(e.from)) * e.t + u / 2;
  const dot = (cx: number, cy: number, r: number, fill: string) => {
    g.fillStyle = fill;
    g.beginPath();
    g.arc(cx * u, cy * u, r * u, 0, Math.PI * 2);
    g.fill();
  };
  g.translate(x, y + (still ? 0 : Math.sin(now / (e.running ? 55 : 260)) * u * 0.03));
  if (e.running && !still) g.rotate(Math.sin(now / 70) * 0.13);
  g.fillStyle = INK;
  g.beginPath();
  g.roundRect(-u * 0.1, u * 0.08, u * 0.2, u * 0.34, u * 0.07);
  g.fill();
  dot(0, -0.08, 0.28, "#1b6ef3");
  dot(-0.09, -0.18, 0.1, "#7fb2ff");
  for (const s of [-1, 1]) {
    dot(s * 0.1 + dx * 0.05, -0.07, 0.07, "#fff");
    dot(s * 0.1 + dx * 0.075, -0.07 + dy * 0.02, 0.035, INK);
  }
  g.restore();
}
