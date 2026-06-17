import type { Tank } from '../entities/Types';
import { ENEMY } from '../utils/constants';
import { length, normalize, sub } from '../utils/math';

export interface HitEvent {
  x: number;
  y: number;
  damage: number;
}

export class Collisions {
  resolveContact(player: Tank, bots: Tank[], dt: number): HitEvent[] {
    const events: HitEvent[] = [];
    for (const bot of bots) {
      if (bot.dead) continue;
      bot.contactCooldown = Math.max(0, bot.contactCooldown - dt);
      const dist = length(sub(player.position, bot.position));
      if (dist <= player.radius + bot.radius + 4) {
        const dir = normalize(sub(player.position, bot.position));
        player.velocity.x += dir.x * 180;
        player.velocity.y += dir.y * 180;
        bot.velocity.x -= dir.x * 100;
        bot.velocity.y -= dir.y * 100;

        if (bot.contactCooldown <= 0 && player.dashTimeLeft <= 0) {
          const damage = ENEMY.contactDamage + Math.floor(bot.stats.bodyDamage * 2);
          player.hp -= damage;
          player.hitFlash = 0.08;
          bot.contactCooldown = ENEMY.contactCooldown;
          events.push({ x: player.position.x, y: player.position.y - 15, damage });
        }
      }
    }
    return events;
  }
}
