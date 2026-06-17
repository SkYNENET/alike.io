import type { Vec2 } from './math';

export interface GridObject {
  id: number;
  position: Vec2;
  radius: number;
}

export class SpatialGrid<T extends GridObject> {
  private readonly cellSize: number;
  private readonly buckets = new Map<string, T[]>();

  constructor(cellSize: number) {
    this.cellSize = cellSize;
  }

  clear(): void { this.buckets.clear(); }

  insert(item: T): void {
    const key = this.key(item.position.x, item.position.y);
    const bucket = this.buckets.get(key);
    if (bucket) bucket.push(item);
    else this.buckets.set(key, [item]);
  }

  query(pos: Vec2): T[] {
    const cx = Math.floor(pos.x / this.cellSize);
    const cy = Math.floor(pos.y / this.cellSize);
    const found: T[] = [];
    for (let y = -1; y <= 1; y += 1) {
      for (let x = -1; x <= 1; x += 1) {
        const key = `${cx + x}:${cy + y}`;
        const bucket = this.buckets.get(key);
        if (bucket) found.push(...bucket);
      }
    }
    return found;
  }

  private key(x: number, y: number): string {
    return `${Math.floor(x / this.cellSize)}:${Math.floor(y / this.cellSize)}`;
  }
}
