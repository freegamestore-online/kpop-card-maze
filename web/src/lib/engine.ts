import { createMaze, type Dir, exits, isOpen, type Maze, move, opposite, sizeForLevel } from "./maze";

/** Moves the light stick: it runs along a corridor and stops where the path splits. */
export class Engine {
  maze: Maze;
  from = 0;
  cell = 0;
  t = 1;
  dir: Dir = 1;
  running = false;
  won = false;
  got: number[] = [];
  hint: number[] | null = null;
  held: Dir | null = null;
  private queued: Dir | null = null;
  onStar: (count: number) => void = () => {};
  onWin: (count: number) => void = () => {};

  constructor(level: number) {
    this.maze = createMaze(sizeForLevel(level));
  }

  load(level: number) {
    this.maze = createMaze(sizeForLevel(level));
    this.restart();
  }

  restart() {
    this.from = this.cell = 0;
    this.t = 1;
    this.dir = 1;
    this.running = this.won = false;
    this.got = [];
    this.hint = this.held = this.queued = null;
  }

  go(d: Dir) {
    if (this.won) return;
    if (!this.running) {
      if (isOpen(this.maze, this.cell, d)) this.step(d);
    } else if (d === opposite(this.dir)) {
      [this.from, this.cell] = [this.cell, this.from];
      this.t = 1 - this.t;
      this.dir = d;
      this.queued = null;
    } else this.queued = d;
  }

  tick(ms: number) {
    if (!this.running || this.won) return;
    this.t += ms / (this.maze.size > 13 ? 75 : 95);
    if (this.t >= 1) {
      this.t = 1;
      this.arrive();
    }
  }

  private step(d: Dir) {
    this.dir = d;
    this.from = this.cell;
    this.cell = move(this.cell, d, this.maze.size);
    this.t = 0;
    this.running = true;
  }

  private arrive() {
    const { maze, cell } = this;
    const star = maze.stars.includes(cell) && !this.got.includes(cell);
    if (star) {
      this.got.push(cell);
      this.onStar(this.got.length);
    }
    if (cell === maze.exit) {
      this.won = true;
      this.running = false;
      this.onWin(this.got.length);
      return;
    }
    const queued = this.queued;
    if (queued !== null && isOpen(maze, cell, queued)) {
      this.queued = null;
      this.step(queued);
      return;
    }
    const ahead = exits(maze, cell).filter((d) => d !== opposite(this.dir));
    const only = ahead[0];
    if (star && this.held === null) this.running = false;
    else if (ahead.length === 1 && only !== undefined) this.step(only);
    else if (this.held !== null && ahead.includes(this.held)) this.step(this.held);
    else this.running = false;
  }
}
