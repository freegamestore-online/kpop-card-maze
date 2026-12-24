/** Directions: 0 up, 1 right, 2 down, 3 left. */
export type Dir = 0 | 1 | 2 | 3;
export const DIRS: readonly Dir[] = [0, 1, 2, 3];
const DX = [0, 1, 0, -1] as const;
const DY = [-1, 0, 1, 0] as const;

export const opposite = (d: Dir) => ((d + 2) % 4) as Dir;
export const move = (cell: number, d: Dir, size: number) => cell + DX[d] + DY[d] * size;

export interface Maze {
  size: number;
  /** Per cell, a bit for each open direction (1 << dir). */
  open: number[];
  exit: number;
  stars: number[];
}

export const sizeForLevel = (level: number) => Math.min(17, 7 + level);
export const isOpen = (m: Maze, cell: number, d: Dir) => ((m.open[cell] ?? 0) & (1 << d)) !== 0;
export const exits = (m: Maze, cell: number) => DIRS.filter((d) => isOpen(m, cell, d));

export function distances(m: Maze, from: number): number[] {
  const dist = Array<number>(m.size * m.size).fill(-1);
  dist[from] = 0;
  const queue = [from];
  for (const cell of queue) {
    for (const d of exits(m, cell)) {
      const next = move(cell, d, m.size);
      if (dist[next] !== -1) continue;
      dist[next] = (dist[cell] ?? 0) + 1;
      queue.push(next);
    }
  }
  return dist;
}

export function routeToExit(m: Maze, from: number): number[] {
  const dist = distances(m, m.exit);
  const path = [from];
  let cell = from;
  while (cell !== m.exit) {
    const d = exits(m, cell).find((e) => dist[move(cell, e, m.size)] === (dist[cell] ?? 0) - 1);
    if (d === undefined) break;
    cell = move(cell, d, m.size);
    path.push(cell);
  }
  return path;
}

export function shuffle<T>(items: readonly T[], random: () => number): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j] as T, out[i] as T];
  }
  return out;
}

/** Depth-first maze from the top-left cell. The exit is the farthest cell; stars favour dead ends. */
export function createMaze(size: number, random: () => number = Math.random): Maze {
  const m: Maze = { size, open: Array<number>(size * size).fill(0), exit: 0, stars: [] };
  const seen = new Set([0]);
  const stack = [0];
  while (stack.length) {
    const cell = stack[stack.length - 1] as number;
    const x = cell % size;
    const y = Math.floor(cell / size);
    const free = DIRS.filter((d) => {
      const nx = x + DX[d];
      const ny = y + DY[d];
      return nx >= 0 && ny >= 0 && nx < size && ny < size && !seen.has(ny * size + nx);
    });
    const d = free[Math.floor(random() * free.length)];
    if (d === undefined) {
      stack.pop();
      continue;
    }
    const next = move(cell, d, size);
    m.open[cell] = (m.open[cell] ?? 0) | (1 << d);
    m.open[next] = (m.open[next] ?? 0) | (1 << opposite(d));
    seen.add(next);
    stack.push(next);
  }
  const dist = distances(m, 0);
  m.exit = dist.indexOf(Math.max(...dist));
  const spots = shuffle([...dist.keys()].filter((c) => (dist[c] ?? 0) > 3 && c !== m.exit), random);
  const deadEnds = spots.filter((c) => exits(m, c).length === 1);
  m.stars = [...new Set([...deadEnds, ...spots])].slice(0, 3);
  return m;
}
