import { ENEMY, GAME } from '../utils/constants';
import { length, normalize, randomRange, scale, sub, vec } from '../utils/math';
import type { Tank } from '../entities/Types';

export class AISystem {
  update(bots: Tank[], player: Tank, dt: number): void {
    for (const bot of bots) {
      if (bot.dead) continue;

      if (bot.isBoss) {
        this.updateBoss(bot, player, dt);
      } else {
        const toward = normalize(sub(player.position, bot.position));
        bot.velocity = scale(toward, ENEMY.moveSpeed * (1 + bot.stats.moveSpeed * 0.045));
        bot.facing = Math.atan2(toward.y, toward.x);
      }

      const fromCenter = length(bot.position);
      if (fromCenter > GAME.worldRadius * 0.95) {
        const inward = normalize(scale(bot.position, -1));
        bot.velocity = scale(inward, ENEMY.moveSpeed * (bot.isBoss ? 1.25 : 1));
        bot.facing = Math.atan2(inward.y, inward.x);
      }
    }
  }

  private updateBoss(bot: Tank, player: Tank, dt: number): void {
    bot.bossStateTimer -= dt;
    bot.bossCooldown -= dt;

    if (bot.bossStateTimer <= 0) {
      const states: Array<'chase' | 'charge' | 'spin'> = ['chase', 'charge', 'spin'];
      bot.bossPattern = states[Math.floor(randomRange(0, states.length))];
      bot.bossStateTimer = bot.bossPattern === 'spin' ? 1.3 : bot.bossPattern === 'charge' ? 0.55 : 1.8;
    }

    const toPlayer = sub(player.position, bot.position);
    const dir = normalize(toPlayer);

    if (bot.bossPattern === 'charge') {
      bot.velocity = scale(dir, ENEMY.moveSpeed * 2.6);
      bot.facing = Math.atan2(dir.y, dir.x);
    } else if (bot.bossPattern === 'spin') {
      const tangent = vec(-dir.y, dir.x);
      bot.velocity = scale(tangent, ENEMY.moveSpeed * 1.8);
      bot.facing += dt * 8;
    } else {
      bot.velocity = scale(dir, ENEMY.moveSpeed * 1.25);
      bot.facing = Math.atan2(dir.y, dir.x);
    }

    if (bot.bossCooldown <= 0) {
      bot.attackCooldown = 0;
      bot.bossCooldown = randomRange(1.2, 2.2);
    }
  }
}
