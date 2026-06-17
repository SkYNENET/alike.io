import type { Vec2 } from '../utils/math';
import type { UpgradeName, PerkId } from '../utils/constants';

export type Team = 'player' | 'red' | 'green' | 'purple' | 'neutral';
export type TankClass = 'basic' | 'twin' | 'gunner' | 'sniper' | 'trapper';

export interface StatLine {
  regenHp: number;
  maxHp: number;
  bodyDamage: number;
  bodyPen: number;
  bulletDamage: number;
  bulletPen: number;
  bulletSpeed: number;
  fireRate: number;
  moveSpeed: number;
}

export interface Tank {
  id: number;
  active: boolean;
  isPlayer: boolean;
  isBoss: boolean;
  name: string;
  team: Team;
  classType: TankClass;
  position: Vec2;
  prevPosition: Vec2;
  velocity: Vec2;
  radius: number;
  facing: number;
  hp: number;
  maxHp: number;
  score: number;
  xp: number;
  level: number;
  availableStatPoints: number;
  stats: StatLine;
  fireCooldown: number;
  dashCooldown: number;
  dashTimeLeft: number;
  recoil: Vec2;
  dead: boolean;
  hitFlash: number;
  survivalTime: number;
  kills: number;
  aiState: 'FARM' | 'FLEE' | 'HUNT';
  aiThinkTimer: number;
  aiTargetId: number;
  attackCooldown: number;
  swingWindup: number;
  swingActive: number;
  swingDidHit: boolean;
  contactCooldown: number;
  bossPattern: 'chase' | 'charge' | 'spin';
  bossStateTimer: number;
  bossCooldown: number;
}

export interface Bullet {
  id: number;
  active: boolean;
  ownerId: number;
  team: Team;
  position: Vec2;
  velocity: Vec2;
  radius: number;
  damage: number;
  penetration: number;
  life: number;
}

export interface Polygon {
  id: number;
  active: boolean;
  type: 'square' | 'triangle' | 'pentagon' | 'elite';
  position: Vec2;
  velocity: Vec2;
  radius: number;
  hp: number;
  maxHp: number;
  valueXp: number;
  valueScore: number;
  hitFlash: number;
  rareTimer: number;
}

export interface Particle {
  id: number;
  active: boolean;
  position: Vec2;
  velocity: Vec2;
  life: number;
  maxLife: number;
  size: number;
  shape: 'circle' | 'square' | 'triangle';
  color: string;
}

export interface DamageText {
  id: number;
  active: boolean;
  position: Vec2;
  value: number;
  life: number;
}

export interface ActivePerk {
  id: PerkId;
  expiresWave: number;
}

export type UpgradeRequest = UpgradeName;
