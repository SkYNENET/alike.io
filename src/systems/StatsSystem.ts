import { PLAYER, STATS_CAP, type UpgradeName } from '../utils/constants';
import { clamp } from '../utils/math';
import type { Tank } from '../entities/Types';

export class StatsSystem {
  static xpNeeded(level: number): number {
    return 45 + level * level * 16;
  }

  addXp(tank: Tank, amount: number): boolean {
    let leveled = false;
    tank.xp += amount;
    while (tank.xp >= StatsSystem.xpNeeded(tank.level)) {
      tank.xp -= StatsSystem.xpNeeded(tank.level);
      tank.level += 1;
      tank.availableStatPoints += 1;
      leveled = true;
    }
    return leveled;
  }

  applyUpgrade(tank: Tank, key: UpgradeName): void {
    if (tank.availableStatPoints <= 0) return;
    if (tank.stats[key] >= STATS_CAP) return;
    tank.stats[key] += 1;
    tank.availableStatPoints -= 1;
    tank.maxHp = PLAYER.maxHp + tank.stats.maxHp * 24;
    tank.hp = clamp(tank.hp + 8, 0, tank.maxHp);
  }
}
