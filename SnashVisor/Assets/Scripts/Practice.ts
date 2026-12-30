// Pure practice rules for Snash Visor: no Lens Studio APIs here, so node can test them.
export type Vec = { x: number; y: number; z: number };
export const LIGHT = [1, 0.5, 0.2, 0]; // marker brightness by level
export const RIGHT_WITHIN_DEG = 20;

/** Flat (left/right) angle between where the head faces and where the place is. Height is ignored. */
export function errorDeg(head: Vec, forward: Vec, place: Vec): number {
  const tx = place.x - head.x, tz = place.z - head.z;
  const a = Math.hypot(forward.x, forward.z), b = Math.hypot(tx, tz);
  if (a === 0 || b === 0) return 180;
  const cos = (forward.x * tx + forward.z * tz) / (a * b);
  return (Math.acos(Math.max(-1, Math.min(1, cos))) * 180) / Math.PI;
}

export type Answer = { id: string; deg: number; seconds: number };
export function average(list: Answer[]): { deg: number; seconds: number } {
  const n = list.length || 1;
  return {
    deg: Math.round(list.reduce((s, a) => s + a.deg, 0) / n),
    seconds: Math.round((list.reduce((s, a) => s + a.seconds, 0) / n) * 10) / 10,
  };
}

/** Each place has a light level: up (dimmer) on a hit, down (brighter) on a miss. */
export class Fading {
  private level: Record<string, number> = {};
  constructor(ids: string[]) { for (const id of ids) this.level[id] = 0; }
  answer(id: string, deg: number): boolean {
    const hit = deg <= RIGHT_WITHIN_DEG;
    this.level[id] = Math.max(0, Math.min(LIGHT.length - 1, this.level[id] + (hit ? 1 : -1)));
    return hit;
  }
  light(id: string): number { return LIGHT[this.level[id]]; }
  done(): boolean { return Object.values(this.level).every((l) => l === LIGHT.length - 1); }
  /** The brightest place is practised next, never the one just asked. */
  next(last: string | null, random: () => number = Math.random): string {
    const ids = Object.keys(this.level).filter((id) => id !== last);
    const low = Math.min(...ids.map((id) => this.level[id]));
    const pool = ids.filter((id) => this.level[id] === low);
    return pool[Math.floor(random() * pool.length)];
  }
}
