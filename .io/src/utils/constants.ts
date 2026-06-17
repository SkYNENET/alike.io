export const PALETTE = {
  arenaBg: '#cdcdcd',
  arenaGrid: '#c0c0c0',
  voidTint: 'rgba(70, 70, 70, 0.10)',
  playerBlue: '#00b2e1',
  cannonGray: '#999999',
  teamRed: '#fc7677',
  teamGreen: '#65d17a',
  teamPurple: '#b58cff',
  squareYellow: '#ffe869',
  triangleRed: '#fc7677',
  pentagonBlue: '#768dfc',
  eliteGreen: '#6cc36f',
  uiPanel: '#e8e8e8',
  uiBorder: '#a9a9a9',
  textDark: '#333333',
  hpGreen: '#5cc66a',
};

export const VISUAL = {
  outline: 3.5,
  cannonOutline: 3,
  healthBarHeight: 5,
  microPulse: 0.022,
};

export const GAME = {
  worldRadius: 2600,
  targetFps: 60,
  fixedDt: 1 / 120,
  maxFrameTime: 0.2,
  initialPolygons: 95,
};

export const PLAYER = {
  radius: 24,
  moveSpeed: 220,
  dashSpeed: 570,
  dashDuration: 0.18,
  dashCooldown: 1.6,
  maxHp: 180,
  regenPerSecond: 5,
};

export const AXE = {
  arcDegrees: 108,
  range: 72,
  damage: 42,
  windup: 0.08,
  activeTime: 0.11,
  recovery: 0.2,
  knockback: 250,
  recoil: 30,
  hitstop: 0.045,
};

export const ENEMY = {
  moveSpeed: 142,
  maxHp: 72,
  contactDamage: 11,
  contactCooldown: 0.48,
  bossHp: 420,
};

export const WAVE = {
  baseSize: 4,
  sizePerStep: 1,
  stepSeconds: 28,
  maxAlive: 30,
  spawnRingPadding: 240,
  bossEvery: 4,
};

export const ZONE = {
  shrinkEverySeconds: 28,
  shrinkRatio: 0.9,
  minRadius: 420,
  outsideDamagePerSecond: 20,
};

export const EVOLUTION_MILESTONES = [15, 30, 45] as const;

export const STATS_CAP = 7;
export const UPGRADE_NAMES = [
  'regenHp', 'maxHp', 'bodyDamage', 'bodyPen', 'bulletDamage', 'bulletPen', 'bulletSpeed', 'fireRate', 'moveSpeed',
] as const;
export type UpgradeName = (typeof UPGRADE_NAMES)[number];

export const PERKS = [
  { id: 'berserk', title: 'Berserk', desc: '+30% degats hache pour la prochaine vague' },
  { id: 'haste', title: 'Haste', desc: '-22% cooldown attaque pour la prochaine vague' },
  { id: 'fortify', title: 'Fortify', desc: '+4 regen/s et +25 HP temporaire' },
  { id: 'momentum', title: 'Momentum', desc: '+20% vitesse de deplacement' },
  { id: 'breaker', title: 'Breaker', desc: '+35% knockback hache' },
  { id: 'scholar', title: 'Scholar', desc: '+35% XP sur cette vague' },
] as const;

export type PerkId = (typeof PERKS)[number]['id'];
