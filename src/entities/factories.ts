import { ENEMY, PLAYER } from '../utils/constants';
import { vec, randomRange } from '../utils/math';
import type { Bullet, DamageText, Particle, Polygon, Tank, Team } from './Types';

let nextId = 1;
const makeId = (): number => nextId++;

export const createTank = (isPlayer: boolean, team: Team, name: string): Tank => ({
  id: makeId(),
  active: true,
  isPlayer,
  isBoss: false,
  name,
  team,
  classType: 'basic',
  position: vec(randomRange(-600, 600), randomRange(-600, 600)),
  prevPosition: vec(),
  velocity: vec(),
  radius: PLAYER.radius,
  facing: 0,
  hp: isPlayer ? PLAYER.maxHp : ENEMY.maxHp,
  maxHp: isPlayer ? PLAYER.maxHp : ENEMY.maxHp,
  score: 0,
  xp: 0,
  level: 1,
  availableStatPoints: 0,
  stats: {
    regenHp: 0, maxHp: 0, bodyDamage: 0, bodyPen: 0, bulletDamage: 0, bulletPen: 0, bulletSpeed: 0, fireRate: 0, moveSpeed: 0,
  },
  fireCooldown: 0,
  dashCooldown: 0,
  dashTimeLeft: 0,
  recoil: vec(),
  dead: false,
  hitFlash: 0,
  survivalTime: 0,
  kills: 0,
  aiState: 'HUNT',
  aiThinkTimer: 0,
  aiTargetId: -1,
  attackCooldown: 0,
  swingWindup: 0,
  swingActive: 0,
  swingDidHit: false,
  contactCooldown: 0,
  bossPattern: 'chase',
  bossStateTimer: randomRange(1.2, 2.2),
  bossCooldown: randomRange(2.0, 3.0),
});

export const createBullet = (): Bullet => ({
  id: makeId(), active: false, ownerId: -1, team: 'neutral', position: vec(), velocity: vec(), radius: 6, damage: 1, penetration: 1, life: 0,
});

export const createPolygon = (): Polygon => ({
  id: makeId(), active: false, type: 'square', position: vec(), velocity: vec(), radius: 20, hp: 40, maxHp: 40, valueXp: 10, valueScore: 10, hitFlash: 0, rareTimer: randomRange(1.6, 3.2),
});

export const createParticle = (): Particle => ({
  id: makeId(), active: false, position: vec(), velocity: vec(), life: 0, maxLife: 1, size: 4, shape: 'circle', color: '#555555',
});

export const createDamageText = (): DamageText => ({
  id: makeId(), active: false, position: vec(), value: 0, life: 0,
});
