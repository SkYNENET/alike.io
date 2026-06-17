import type { Vec2 } from '../utils/math';
import { lerp, vec, randomRange } from '../utils/math';

export class Camera {
  position: Vec2 = vec();
  zoom = 1;
  private shake = 0;

  bumpShake(intensity: number): void {
    this.shake = Math.max(this.shake, intensity);
  }

  update(target: Vec2, desiredZoom: number, dt: number): void {
    const smooth = 1 - Math.pow(0.001, dt);
    this.position.x = lerp(this.position.x, target.x, smooth);
    this.position.y = lerp(this.position.y, target.y, smooth);
    this.zoom = lerp(this.zoom, desiredZoom, smooth);
    this.shake = Math.max(0, this.shake - dt * 18);
  }

  worldToScreen(point: Vec2, width: number, height: number): Vec2 {
    const sx = (point.x - this.position.x) * this.zoom + width / 2;
    const sy = (point.y - this.position.y) * this.zoom + height / 2;
    if (this.shake <= 0) return { x: sx, y: sy };
    return {
      x: sx + randomRange(-this.shake, this.shake),
      y: sy + randomRange(-this.shake, this.shake),
    };
  }
}
