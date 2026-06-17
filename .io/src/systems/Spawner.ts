import { ENEMY, WAVE } from '../utils/constants';
import { randomRange, vec } from '../utils/math';
import type { Polygon, Tank } from '../entities/Types';
import { createTank } from '../entities/factories';

export class Spawner {
  spawnWave(wave: number, playerPos: { x: number; y: number }): Tank[] {
    const growth = Math.floor(wave / 2);
    const count = Math.min(WAVE.maxAlive, WAVE.baseSize + growth);
    const teams: Array<'red' | 'green' | 'purple'> = ['red', 'green', 'purple'];
    const bots: Tank[] = [];
    const ring = 920 + WAVE.spawnRingPadding;
    for (let i = 0; i < count; i += 1) {
      const team = teams[(wave + i) % teams.length];
      const tank = createTank(false, team, `Hunter_${wave}_${i + 1}`);
      const angle = randomRange(0, Math.PI * 2);
      tank.position = vec(playerPos.x + Math.cos(angle) * ring, playerPos.y + Math.sin(angle) * ring);
      tank.maxHp = ENEMY.maxHp + Math.floor(wave * 3.2);
      tank.hp = tank.maxHp;
      tank.stats.moveSpeed = Math.min(7, Math.floor(wave / 3));
      bots.push(tank);
    }

    if (wave % WAVE.bossEvery === 0) {
      const boss = createTank(false, 'purple', `Boss_${wave}`);
      const angle = randomRange(0, Math.PI * 2);
      boss.position = vec(playerPos.x + Math.cos(angle) * (ring + 120), playerPos.y + Math.sin(angle) * (ring + 120));
      boss.isBoss = true;
      boss.radius = 34;
      boss.maxHp = ENEMY.bossHp + wave * 16;
      boss.hp = boss.maxHp;
      boss.stats.bodyDamage = 2 + Math.floor(wave / 4);
      boss.stats.moveSpeed = 2 + Math.floor(wave / 5);
      bots.push(boss);
    }

    return bots;
  }

  seedPolygons(polys: Polygon[]): void {
    for (const poly of polys) {
      poly.active = true;
      poly.position.x = randomRange(-1800, 1800);
      poly.position.y = randomRange(-1800, 1800);
      poly.velocity.x = randomRange(-24, 24);
      poly.velocity.y = randomRange(-24, 24);
      const r = Math.random();
      if (r < 0.55) {
        poly.type = 'square'; poly.radius = 18; poly.maxHp = 50; poly.valueXp = 14; poly.valueScore = 15;
      } else if (r < 0.82) {
        poly.type = 'triangle'; poly.radius = 20; poly.maxHp = 75; poly.valueXp = 20; poly.valueScore = 24;
      } else if (r < 0.97) {
        poly.type = 'pentagon'; poly.radius = 26; poly.maxHp = 130; poly.valueXp = 36; poly.valueScore = 40;
      } else {
        poly.type = 'elite'; poly.radius = 36; poly.maxHp = 320; poly.valueXp = 110; poly.valueScore = 120;
      }
      poly.hp = poly.maxHp;
      poly.rareTimer = randomRange(1.8, 3.2);
    }
  }
}
