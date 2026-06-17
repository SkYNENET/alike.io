import { ZONE } from '../utils/constants';
import type { Tank } from '../entities/Types';
import { length } from '../utils/math';

export class ZoneManager {
  radius: number;
  nextRadius: number;
  timeToShrink = ZONE.shrinkEverySeconds;

  constructor(initialRadius: number) {
    this.radius = initialRadius;
    this.nextRadius = this.computeNext();
  }

  update(dt: number): void {
    this.timeToShrink -= dt;
    if (this.timeToShrink <= 0) {
      this.radius = this.nextRadius;
      this.nextRadius = this.computeNext();
      this.timeToShrink = ZONE.shrinkEverySeconds;
    }
  }

  applyOutsideDamage(tank: Tank, dt: number): void {
    if (length(tank.position) > this.radius) {
      tank.hp -= ZONE.outsideDamagePerSecond * dt;
    }
  }

  private computeNext(): number {
    return Math.max(ZONE.minRadius, this.radius * ZONE.shrinkRatio);
  }
}
