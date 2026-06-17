import type { Polygon, Tank } from '../entities/Types';
import { AXE } from '../utils/constants';
import { length, normalize, scale, sub } from '../utils/math';

export interface MeleeHit {
  x: number;
  y: number;
  damage: number;
  targetKind: 'bot' | 'polygon';
  targetId: number;
}

const normalizeAngle = (a: number): number => {
  let angle = a;
  while (angle > Math.PI) angle -= Math.PI * 2;
  while (angle < -Math.PI) angle += Math.PI * 2;
  return angle;
};

export class MeleeSystem {
  performSwing(attacker: Tank, bots: Tank[], polygons: Polygon[], knockMultiplier = 1): MeleeHit[] {
    const hits: MeleeHit[] = [];
    const baseArc = (AXE.arcDegrees * Math.PI) / 180;
    const arcBoost = attacker.classType === 'gunner' ? 1.9 : attacker.classType === 'twin' ? 1.25 : 1;
    const arc = baseArc * arcBoost;
    const range = attacker.radius + AXE.range + attacker.stats.bodyPen * 3;
    const damage = AXE.damage + attacker.stats.bodyDamage * 6 + (attacker.classType === 'sniper' ? 18 : 0);
    const knock = (AXE.knockback + attacker.stats.bodyPen * 18) * knockMultiplier;

    for (const bot of bots) {
      if (bot.dead) continue;
      const toTarget = sub(bot.position, attacker.position);
      const d = length(toTarget);
      if (d > range + bot.radius) continue;
      const ang = Math.atan2(toTarget.y, toTarget.x);
      const diff = Math.abs(normalizeAngle(ang - attacker.facing));
      if (diff > arc / 2) continue;

      bot.hp -= damage;
      bot.hitFlash = 0.07;
      const dir = normalize(toTarget);
      bot.velocity = scale(dir, knock);
      hits.push({ x: bot.position.x, y: bot.position.y, damage: Math.floor(damage), targetKind: 'bot', targetId: bot.id });
    }

    for (const poly of polygons) {
      if (!poly.active) continue;
      const toTarget = sub(poly.position, attacker.position);
      const d = length(toTarget);
      if (d > range + poly.radius) continue;
      const ang = Math.atan2(toTarget.y, toTarget.x);
      const diff = Math.abs(normalizeAngle(ang - attacker.facing));
      if (diff > arc / 2) continue;

      poly.hp -= damage;
      poly.hitFlash = 0.07;
      const dir = normalize(toTarget);
      poly.velocity = scale(dir, knock * 0.45);
      hits.push({ x: poly.position.x, y: poly.position.y, damage: Math.floor(damage), targetKind: 'polygon', targetId: poly.id });
    }

    return hits;
  }
}
