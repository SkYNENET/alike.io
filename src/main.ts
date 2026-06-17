import './style.css';
import { Camera } from './core/Camera';
import { GameLoop } from './core/GameLoop';
import { Input } from './core/Input';
import { AudioManager } from './core/AudioManager';
import { Renderer } from './render/Renderer';
import { AXE, EVOLUTION_MILESTONES, GAME, PERKS, PLAYER, UPGRADE_NAMES, type PerkId } from './utils/constants';
import { add, clamp, length, normalize, randomRange, scale, vec } from './utils/math';
import { Pool } from './utils/pooling';
import { Collisions } from './systems/Collisions';
import { EvolutionSystem } from './systems/EvolutionSystem';
import { StatsSystem } from './systems/StatsSystem';
import { ZoneManager } from './systems/ZoneManager';
import { AISystem } from './systems/AISystem';
import { Spawner } from './systems/Spawner';
import { MeleeSystem } from './systems/MeleeSystem';
import { createDamageText, createParticle, createPolygon, createTank } from './entities/factories';
import type { ActivePerk, Bullet, DamageText, Particle, Polygon, Tank } from './entities/Types';
import { Menus } from './ui/Menus';
import { ChoiceOverlay } from './ui/ChoiceOverlay';

const app = document.querySelector<HTMLDivElement>('#app');
if (!app) throw new Error('App root missing');

app.innerHTML = '<canvas id="game"></canvas>';
const canvasEl = document.querySelector<HTMLCanvasElement>('#game');
if (!canvasEl) throw new Error('Canvas missing');
const canvas: HTMLCanvasElement = canvasEl;
const ctx = canvas.getContext('2d');
if (!ctx) throw new Error('2D context missing');

const menus = new Menus();
const choices = new ChoiceOverlay();
const input = new Input(canvas);
const camera = new Camera();
const renderer = new Renderer(ctx);
const audio = new AudioManager();
const collisions = new Collisions();
const melee = new MeleeSystem();
const evolutions = new EvolutionSystem();
const stats = new StatsSystem();
const ai = new AISystem();
const spawner = new Spawner();

let player: Tank = createTank(true, 'player', 'Player');
let bots: Tank[] = [];
let polygons: Polygon[] = [];
let allTanks: Tank[] = [];
let gameTime = 0;
let running = false;
let rank = 1;
let wave = 0;
let hitstop = 0;
let choiceLock = false;
let activePerk: ActivePerk | null = null;
let pendingEvolution: number[] = [];
const evolutionChosen = new Set<number>();

const zone = new ZoneManager(GAME.worldRadius);

const particlesPool = new Pool<Particle>(createParticle, 700);
const damageTextPool = new Pool<DamageText>(createDamageText, 300);
const particles = (): Particle[] => particlesPool.all() as Particle[];
const damageTexts = (): DamageText[] => damageTextPool.all() as DamageText[];

function resize(): void {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener('resize', resize);
resize();

window.addEventListener('blur', () => loop.stop());
window.addEventListener('focus', () => { if (running) loop.start(); });

function perkDamageMultiplier(): number {
  return activePerk?.id === 'berserk' ? 1.3 : 1;
}
function perkCooldownMultiplier(): number {
  return activePerk?.id === 'haste' ? 0.78 : 1;
}
function perkMoveMultiplier(): number {
  return activePerk?.id === 'momentum' ? 1.2 : 1;
}
function perkXpMultiplier(): number {
  return activePerk?.id === 'scholar' ? 1.35 : 1;
}
function perkKnockMultiplier(): number {
  return activePerk?.id === 'breaker' ? 1.35 : 1;
}
function perkRegenBonus(): number {
  return activePerk?.id === 'fortify' ? 4 : 0;
}
function perkLabel(): string {
  if (!activePerk) return 'None';
  const perkId = activePerk.id;
  return PERKS.find((p) => p.id === perkId)?.title ?? 'None';
}

function spawnWave(): void {
  wave += 1;
  if (activePerk && wave > activePerk.expiresWave) {
    activePerk = null;
  }
  const incoming = spawner.spawnWave(wave, player.position);
  bots.push(...incoming);
  allTanks = [player, ...bots];
}

function openPerkChoice(): void {
  if (choiceLock || choices.isOpen || !running) return;
  choiceLock = true;
  const shuffled = [...PERKS].sort(() => Math.random() - 0.5).slice(0, 3);
  choices.open(
    `Vague ${wave + 1} - Choix de perk`,
    'Perk temporaire pour la prochaine vague (1-3 ou clic)',
    shuffled.map((p) => ({ id: p.id, title: p.title, desc: p.desc })),
    (id) => {
      activePerk = { id: id as PerkId, expiresWave: wave + 1 };
      if (id === 'fortify') {
        player.maxHp += 25;
        player.hp = Math.min(player.maxHp, player.hp + 25);
      }
      spawnWave();
      choiceLock = false;
    },
  );
}

function openEvolutionChoice(milestone: number): void {
  if (choiceLock || choices.isOpen || !running) return;
  choiceLock = true;
  const options = evolutions.choicesFor();
  choices.open(
    `Evolution niveau ${milestone}`,
    'Choisis ton style de combat (1-4 ou clic)',
    options.map((o) => ({ id: o.id, title: o.label, desc: o.desc })),
    (id) => {
      evolutions.applyEvolution(player, id as Tank['classType']);
      evolutionChosen.add(milestone);
      pendingEvolution = pendingEvolution.filter((m) => m !== milestone);
      choiceLock = false;
      audio.levelUp();
    },
  );
}

function reset(name: string): void {
  gameTime = 0;
  rank = 1;
  wave = 0;
  hitstop = 0;
  choiceLock = false;
  activePerk = null;
  pendingEvolution = [];
  evolutionChosen.clear();

  player = createTank(true, 'player', name);
  player.position = vec(0, 0);
  bots = [];
  polygons = [];

  for (let i = 0; i < GAME.initialPolygons; i += 1) polygons.push(createPolygon());
  spawner.seedPolygons(polygons);

  for (const p of particles()) p.active = false;
  for (const d of damageTexts()) d.active = false;

  zone.radius = GAME.worldRadius;
  zone.nextRadius = GAME.worldRadius * 0.9;
  zone.timeToShrink = 28;

  allTanks = [player];
  spawnWave();
  running = true;
}

function applyTankMovement(tank: Tank, dt: number): void {
  tank.prevPosition = { ...tank.position };
  tank.position = add(tank.position, scale(tank.velocity, dt));
  tank.recoil = scale(tank.recoil, 0.82);
  tank.hitFlash = Math.max(0, tank.hitFlash - dt);
  tank.dashCooldown = Math.max(0, tank.dashCooldown - dt);
  tank.attackCooldown = Math.max(0, tank.attackCooldown - dt);
  tank.swingWindup = Math.max(0, tank.swingWindup - dt);
  tank.swingActive = Math.max(0, tank.swingActive - dt);
  if (tank.dashTimeLeft > 0) tank.dashTimeLeft -= dt;
  tank.hp = clamp(tank.hp + (PLAYER.regenPerSecond + tank.stats.regenHp * 1.6 + perkRegenBonus()) * dt, 0, tank.maxHp);
  tank.survivalTime += dt;
}

function spawnFragments(x: number, y: number, color: string): void {
  for (let i = 0; i < 9; i += 1) {
    const p = particlesPool.acquire();
    p.active = true;
    p.position = vec(x, y);
    const angle = randomRange(0, Math.PI * 2);
    const speed = randomRange(70, 240);
    p.velocity = vec(Math.cos(angle) * speed, Math.sin(angle) * speed);
    p.life = 0.55;
    p.maxLife = 0.55;
    p.size = randomRange(2, 5);
    p.shape = i % 3 === 0 ? 'triangle' : i % 2 === 0 ? 'square' : 'circle';
    p.color = color;
  }
}

function addDamageText(x: number, y: number, value: number): void {
  const d = damageTextPool.acquire();
  d.active = true;
  d.position = vec(x, y);
  d.value = value;
  d.life = 0.6;
}

function applyUpgradeByIndex(index: number): void {
  const stat = UPGRADE_NAMES[index - 1];
  if (!stat) return;
  stats.applyUpgrade(player, stat);
}

function tryStartSwing(tank: Tank, wantsAttack: boolean): void {
  if (!wantsAttack || tank.attackCooldown > 0 || tank.swingActive > 0 || tank.swingWindup > 0) return;

  const fireBonus = tank.stats.fireRate * 0.018;
  let totalCd = (AXE.windup + AXE.activeTime + AXE.recovery - fireBonus) * (tank.isPlayer ? perkCooldownMultiplier() : 1);
  if (tank.classType === 'twin') totalCd -= 0.05;
  if (tank.classType === 'sniper') totalCd += 0.08;
  totalCd = Math.max(0.2, totalCd);

  tank.attackCooldown = totalCd;
  tank.swingWindup = AXE.windup;
  tank.swingDidHit = false;
  tank.recoil.x -= Math.cos(tank.facing) * AXE.recoil * 0.02;
  tank.recoil.y -= Math.sin(tank.facing) * AXE.recoil * 0.02;
}

function applySwingHit(tank: Tank): void {
  if (tank.swingDidHit || tank.swingWindup > 0 || tank.swingActive > 0 || tank.attackCooldown <= AXE.recovery + 0.01) return;
  tank.swingActive = AXE.activeTime;
  tank.swingDidHit = true;

  const hits = tank.isPlayer
    ? melee.performSwing(player, bots, polygons, perkKnockMultiplier())
    : melee.performSwing(tank, [player], []);

  if (hits.length === 0) return;

  camera.bumpShake(tank.isPlayer ? 3 : 2.2);
  hitstop = AXE.hitstop * (tank.isPlayer ? 1 : 0.8);

  for (const hit of hits) {
    const finalDamage = Math.floor(hit.damage * (tank.isPlayer ? perkDamageMultiplier() : 1));
    if (!tank.isPlayer && hit.targetId === player.id) {
      player.hp -= finalDamage;
      player.hitFlash = 0.08;
    }
    if (hit.targetKind === 'bot') {
      const bot = bots.find((b) => b.id === hit.targetId);
      if (bot && !bot.dead) {
        bot.hp -= hit.damage;
        bot.hp -= finalDamage - hit.damage;
      }
    }
    if (hit.targetKind === 'polygon') {
      const poly = polygons.find((p) => p.id === hit.targetId);
      if (poly && poly.active) {
        poly.hp -= hit.damage;
        poly.hp -= finalDamage - hit.damage;
      }
    }

    addDamageText(hit.x, hit.y - 18, finalDamage);
  }

  if (tank.isPlayer) {
    player.velocity.x -= Math.cos(player.facing) * AXE.recoil;
    player.velocity.y -= Math.sin(player.facing) * AXE.recoil;
  }

  audio.shot();
  audio.hit();
}

function update(dt: number): void {
  if (!running) return;

  if (choiceLock) {
    camera.update(player.position, clamp(1 - (player.level - 1) * 0.007, 0.72, 1), dt);
    return;
  }

  if (hitstop > 0) {
    hitstop = Math.max(0, hitstop - dt);
    camera.update(player.position, clamp(1 - (player.level - 1) * 0.007, 0.72, 1), dt);
    return;
  }

  gameTime += dt;

  const movement = input.movement();
  const moveBoost = (1 + player.stats.moveSpeed * 0.08) * perkMoveMultiplier();
  player.velocity = scale(movement, PLAYER.moveSpeed * moveBoost);
  player.facing = input.aimAngle({ x: canvas.width / 2, y: canvas.height / 2 });

  if (input.wantsDash() && player.dashCooldown <= 0) {
    const dir = normalize(player.velocity);
    player.velocity.x += dir.x * PLAYER.dashSpeed;
    player.velocity.y += dir.y * PLAYER.dashSpeed;
    player.dashCooldown = PLAYER.dashCooldown;
    player.dashTimeLeft = PLAYER.dashDuration;
  }

  const statHotkey = input.consumeStatKey();
  if (statHotkey > 0) applyUpgradeByIndex(statHotkey);

  ai.update(bots, player, dt);

  tryStartSwing(player, input.fireHeld);

  for (const tank of allTanks) {
    if (tank.dead) continue;
    applyTankMovement(tank, dt);
    zone.applyOutsideDamage(tank, dt);

    if (!tank.isPlayer) {
      tryStartSwing(tank, tank.isBoss ? Math.random() < 0.72 : Math.random() < 0.32);
      applySwingHit(tank);
    }

    if (tank.hp <= 0) {
      tank.dead = true;
      spawnFragments(tank.position.x, tank.position.y, '#909090');
      if (!tank.isPlayer) {
        player.kills += 1;
        player.score += tank.isBoss ? 480 : 90 + Math.floor(gameTime * 0.4);
        const gainedXp = (tank.isBoss ? 220 : 34 + wave * 2) * perkXpMultiplier();
        const levelUp = stats.addXp(player, gainedXp);
        if (levelUp) {
          for (const milestone of EVOLUTION_MILESTONES) {
            if (player.level >= milestone && !evolutionChosen.has(milestone) && !pendingEvolution.includes(milestone)) {
              pendingEvolution.push(milestone);
            }
          }
          audio.levelUp();
        }
      }
      if (tank.isPlayer) {
        audio.death();
        running = false;
        rank = 1 + allTanks.filter((t) => !t.dead).length;
        menus.showDeath(`Score ${Math.floor(player.score)} | Niveau ${player.level} | Temps ${Math.floor(player.survivalTime)}s | Kills ${player.kills} | Rang #${rank}`);
      }
    }
  }

  applySwingHit(player);

  const contactHits = collisions.resolveContact(player, bots, dt);
  for (const hit of contactHits) {
    addDamageText(hit.x, hit.y, hit.damage);
    audio.hit();
  }

  for (const poly of polygons) {
    if (!poly.active) continue;
    poly.position = add(poly.position, scale(poly.velocity, dt));
    poly.hitFlash = Math.max(0, poly.hitFlash - dt);

    if (poly.type === 'elite') {
      poly.rareTimer -= dt;
      if (poly.rareTimer <= 0) {
        const toward = normalize(vec(player.position.x - poly.position.x, player.position.y - poly.position.y));
        poly.velocity.x += toward.x * 210;
        poly.velocity.y += toward.y * 210;
        poly.rareTimer = randomRange(1.4, 2.6);
      }
    }

    if (length(poly.position) > GAME.worldRadius) {
      poly.velocity = scale(poly.velocity, -0.75);
    }

    if (poly.hp <= 0) {
      poly.active = false;
      player.score += poly.valueScore;
      const gainedXp = poly.valueXp * perkXpMultiplier();
      const levelUp = stats.addXp(player, gainedXp);
      if (levelUp) {
        for (const milestone of EVOLUTION_MILESTONES) {
          if (player.level >= milestone && !evolutionChosen.has(milestone) && !pendingEvolution.includes(milestone)) {
            pendingEvolution.push(milestone);
          }
        }
        audio.levelUp();
      }
      spawnFragments(poly.position.x, poly.position.y, '#8f8f8f');
      poly.position = vec(randomRange(-1800, 1800), randomRange(-1800, 1800));
      poly.velocity = vec(randomRange(-24, 24), randomRange(-24, 24));
      poly.active = true;
      poly.hp = poly.maxHp;
      poly.rareTimer = randomRange(1.8, 3.2);
    }
  }

  for (const p of particles()) {
    if (!p.active) continue;
    p.position = add(p.position, scale(p.velocity, dt));
    p.velocity = scale(p.velocity, 0.96);
    p.life -= dt;
    if (p.life <= 0) p.active = false;
  }

  for (const d of damageTexts()) {
    if (!d.active) continue;
    d.position.y -= 24 * dt;
    d.life -= dt;
    if (d.life <= 0) d.active = false;
  }

  bots = bots.filter((b) => !b.dead || b.survivalTime < 0.05);
  allTanks = [player, ...bots];

  if (pendingEvolution.length > 0) {
    openEvolutionChoice(pendingEvolution[0]);
  } else if (bots.filter((b) => !b.dead).length === 0) {
    openPerkChoice();
  }

  zone.update(dt);

  const desiredZoom = clamp(1 - (player.level - 1) * 0.007, 0.72, 1);
  camera.update(player.position, desiredZoom, dt);
}

function render(alpha: number): void {
  const emptyBullets: Bullet[] = [];
  renderer.render({
    player,
    tanks: allTanks,
    polygons,
    bullets: emptyBullets,
    particles: particles(),
    damageTexts: damageTexts(),
    camera,
    zone,
    width: canvas.width,
    height: canvas.height,
    survivors: allTanks.filter((t) => !t.dead).length,
    wave,
    time: gameTime,
    perkLabel: perkLabel(),
  }, alpha);
}

const loop = new GameLoop(GAME.fixedDt, GAME.maxFrameTime, update, render);

menus.onPlay((name) => {
  choices.close();
  reset(name);
  loop.start();
});
menus.onReplay(() => {
  choices.close();
  reset(menus.nickname);
  loop.start();
});

menus.showStart();
