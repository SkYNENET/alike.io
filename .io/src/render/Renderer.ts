import { AXE, GAME, PALETTE, STATS_CAP, UPGRADE_NAMES, VISUAL, type UpgradeName } from '../utils/constants';
import { darkenHex, lerpVec } from '../utils/math';
import type { Bullet, DamageText, Particle, Polygon, Tank } from '../entities/Types';
import type { Camera } from '../core/Camera';
import type { ZoneManager } from '../systems/ZoneManager';

interface RenderState {
  player: Tank;
  tanks: Tank[];
  polygons: Polygon[];
  bullets: Bullet[];
  particles: Particle[];
  damageTexts: DamageText[];
  camera: Camera;
  zone: ZoneManager;
  width: number;
  height: number;
  survivors: number;
  wave: number;
  time: number;
  perkLabel: string;
}

export class Renderer {
  private readonly ctx: CanvasRenderingContext2D;

  constructor(ctx: CanvasRenderingContext2D) {
    this.ctx = ctx;
  }

  render(state: RenderState, alpha: number): void {
    this.drawArena(state.width, state.height, state.zone);

    for (const poly of state.polygons) if (poly.active) this.drawPolygon(poly, state, alpha);
    for (const bullet of state.bullets) if (bullet.active) this.drawBullet(bullet, state);
    for (const tank of state.tanks) if (!tank.dead) this.drawTank(tank, state, alpha);
    for (const p of state.particles) if (p.active) this.drawParticle(p, state);
    for (const t of state.damageTexts) if (t.active) this.drawDamage(t, state);

    this.drawHud(state.player, state.zone, state.survivors, state.width, state.height, state.tanks, state.wave, state.time, state.perkLabel);
  }

  private drawArena(width: number, height: number, zone: ZoneManager): void {
    this.ctx.fillStyle = PALETTE.arenaBg;
    this.ctx.fillRect(0, 0, width, height);

    this.ctx.strokeStyle = PALETTE.arenaGrid;
    this.ctx.lineWidth = 1;
    this.ctx.beginPath();
    const spacing = 40;
    for (let x = 0; x < width; x += spacing) { this.ctx.moveTo(x, 0); this.ctx.lineTo(x, height); }
    for (let y = 0; y < height; y += spacing) { this.ctx.moveTo(0, y); this.ctx.lineTo(width, y); }
    this.ctx.stroke();

    this.ctx.save();
    this.ctx.translate(width / 2, height / 2);
    this.ctx.strokeStyle = '#8e8e8e';
    this.ctx.setLineDash([9, 7]);
    this.ctx.lineWidth = 2;
    this.ctx.beginPath();
    this.ctx.arc(0, 0, zone.nextRadius, 0, Math.PI * 2);
    this.ctx.stroke();
    this.ctx.setLineDash([]);
    this.ctx.lineWidth = 3;
    this.ctx.beginPath();
    this.ctx.arc(0, 0, zone.radius, 0, Math.PI * 2);
    this.ctx.stroke();

    this.ctx.beginPath();
    this.ctx.rect(-GAME.worldRadius, -GAME.worldRadius, GAME.worldRadius * 2, GAME.worldRadius * 2);
    this.ctx.arc(0, 0, zone.radius, 0, Math.PI * 2, true);
    this.ctx.fillStyle = PALETTE.voidTint;
    this.ctx.fill('evenodd');
    this.ctx.restore();
  }

  private teamColor(team: Tank['team']): string {
    if (team === 'player') return PALETTE.playerBlue;
    if (team === 'red') return PALETTE.teamRed;
    if (team === 'green') return PALETTE.teamGreen;
    if (team === 'purple') return PALETTE.teamPurple;
    return '#bbbbbb';
  }

  private drawTank(tank: Tank, state: RenderState, alpha: number): void {
    const pos = lerpVec(tank.prevPosition, tank.position, alpha);
    const screen = state.camera.worldToScreen(pos, state.width, state.height);
    const color = this.teamColor(tank.team);
    const border = darkenHex(color, 0.2);
    const pulse = 1 + Math.sin(state.time * 4 + tank.id * 0.3) * VISUAL.microPulse;

    if (tank.swingActive > 0 || tank.swingWindup > 0) {
      const spread = ((AXE.arcDegrees * (tank.classType === 'gunner' ? 1.85 : tank.classType === 'twin' ? 1.25 : 1)) * Math.PI) / 180;
      const reach = (tank.radius + AXE.range + tank.stats.bodyPen * 3) * state.camera.zoom;
      this.ctx.fillStyle = `${color}3d`;
      this.ctx.strokeStyle = border;
      this.ctx.lineWidth = 2;
      this.ctx.beginPath();
      this.ctx.moveTo(screen.x, screen.y);
      this.ctx.arc(screen.x, screen.y, reach, tank.facing - spread / 2, tank.facing + spread / 2);
      this.ctx.closePath();
      this.ctx.fill();
      this.ctx.stroke();
    }

    this.ctx.save();
    this.ctx.translate(screen.x + tank.recoil.x * state.camera.zoom, screen.y + tank.recoil.y * state.camera.zoom);
    this.ctx.rotate(tank.facing);
    this.ctx.fillStyle = PALETTE.cannonGray;
    this.ctx.strokeStyle = darkenHex(PALETTE.cannonGray, 0.2);
    this.ctx.lineWidth = VISUAL.cannonOutline;
    this.ctx.beginPath();
    this.ctx.rect(15, -6, tank.isBoss ? 40 : 34, 12);
    this.ctx.fill();
    this.ctx.stroke();
    this.ctx.fillStyle = '#8b6a43';
    this.ctx.strokeStyle = '#6d5436';
    this.ctx.beginPath();
    this.ctx.rect(tank.isBoss ? 46 : 42, -5, tank.isBoss ? 20 : 16, 10);
    this.ctx.fill();
    this.ctx.stroke();
    this.ctx.restore();

    this.ctx.fillStyle = tank.hitFlash > 0 ? '#ffffff' : color;
    this.ctx.strokeStyle = border;
    this.ctx.lineWidth = tank.isBoss ? VISUAL.outline + 1.2 : VISUAL.outline;
    this.ctx.beginPath();
    this.ctx.arc(screen.x, screen.y, tank.radius * state.camera.zoom * pulse, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.stroke();

    if (tank.isBoss) {
      this.ctx.fillStyle = '#f0d37b';
      this.ctx.strokeStyle = '#c1aa5f';
      this.ctx.lineWidth = 2;
      this.ctx.beginPath();
      this.ctx.moveTo(screen.x - 10, screen.y - tank.radius - 7);
      this.ctx.lineTo(screen.x - 3, screen.y - tank.radius - 16);
      this.ctx.lineTo(screen.x + 4, screen.y - tank.radius - 8);
      this.ctx.lineTo(screen.x + 10, screen.y - tank.radius - 16);
      this.ctx.lineTo(screen.x + 13, screen.y - tank.radius - 7);
      this.ctx.closePath();
      this.ctx.fill();
      this.ctx.stroke();
    }

    this.ctx.fillStyle = PALETTE.textDark;
    this.ctx.textAlign = 'center';
    this.ctx.font = '14px Arial';
    this.ctx.fillText(tank.name, screen.x, screen.y - 42);
    this.ctx.font = '12px Arial';
    this.ctx.fillText(`${tank.score}`, screen.x, screen.y + 42);

    if (tank.hp < tank.maxHp) {
      const w = 56 * state.camera.zoom;
      const ratio = Math.max(0, tank.hp / tank.maxHp);
      this.ctx.fillStyle = '#7f7f7f';
      this.ctx.fillRect(screen.x - w / 2, screen.y + 32, w, VISUAL.healthBarHeight);
      this.ctx.fillStyle = PALETTE.hpGreen;
      this.ctx.fillRect(screen.x - w / 2, screen.y + 32, w * ratio, VISUAL.healthBarHeight);
    }
  }

  private drawPolygon(poly: Polygon, state: RenderState, alpha: number): void {
    const pos = state.camera.worldToScreen(poly.position, state.width, state.height);
    const map = {
      square: { sides: 4, color: PALETTE.squareYellow },
      triangle: { sides: 3, color: PALETTE.triangleRed },
      pentagon: { sides: 5, color: PALETTE.pentagonBlue },
      elite: { sides: 6, color: PALETTE.eliteGreen },
    } as const;
    const style = map[poly.type];
    const elitePulse = poly.type === 'elite' ? 1 + Math.sin(state.time * 2.3 + poly.id) * 0.04 : 1;
    const r = poly.radius * state.camera.zoom * elitePulse;

    this.ctx.fillStyle = poly.hitFlash > 0 ? '#ffffff' : style.color;
    this.ctx.strokeStyle = darkenHex(style.color, 0.2);
    this.ctx.lineWidth = VISUAL.outline;
    this.ctx.beginPath();
    for (let i = 0; i < style.sides; i += 1) {
      const angle = ((Math.PI * 2) / style.sides) * i + alpha * 0.02 + state.time * 0.08;
      const x = pos.x + Math.cos(angle) * r;
      const y = pos.y + Math.sin(angle) * r;
      if (i === 0) this.ctx.moveTo(x, y);
      else this.ctx.lineTo(x, y);
    }
    this.ctx.closePath();
    this.ctx.fill();
    this.ctx.stroke();

    if (poly.hp < poly.maxHp) {
      const w = 46 * state.camera.zoom;
      this.ctx.fillStyle = '#7f7f7f';
      this.ctx.fillRect(pos.x - w / 2, pos.y + r + 8, w, 4);
      this.ctx.fillStyle = PALETTE.hpGreen;
      this.ctx.fillRect(pos.x - w / 2, pos.y + r + 8, w * (poly.hp / poly.maxHp), 4);
    }
  }

  private drawBullet(b: Bullet, state: RenderState): void {
    const pos = state.camera.worldToScreen(b.position, state.width, state.height);
    const color = b.team === 'player' ? PALETTE.playerBlue : b.team === 'red' ? PALETTE.teamRed : b.team === 'green' ? PALETTE.teamGreen : PALETTE.teamPurple;
    this.ctx.fillStyle = `${color}cc`;
    this.ctx.strokeStyle = darkenHex(color, 0.2);
    this.ctx.lineWidth = 3;
    this.ctx.beginPath();
    this.ctx.arc(pos.x, pos.y, b.radius * state.camera.zoom, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.stroke();
  }

  private drawParticle(p: Particle, state: RenderState): void {
    const pos = state.camera.worldToScreen(p.position, state.width, state.height);
    const ratio = p.life / p.maxLife;
    this.ctx.globalAlpha = ratio;
    this.ctx.fillStyle = p.color;
    if (p.shape === 'circle') {
      this.ctx.beginPath();
      this.ctx.arc(pos.x, pos.y, p.size * state.camera.zoom, 0, Math.PI * 2);
      this.ctx.fill();
    } else if (p.shape === 'square') {
      this.ctx.fillRect(pos.x - p.size, pos.y - p.size, p.size * 2, p.size * 2);
    } else {
      this.ctx.beginPath();
      this.ctx.moveTo(pos.x, pos.y - p.size);
      this.ctx.lineTo(pos.x + p.size, pos.y + p.size);
      this.ctx.lineTo(pos.x - p.size, pos.y + p.size);
      this.ctx.closePath();
      this.ctx.fill();
    }
    this.ctx.globalAlpha = 1;
  }

  private drawDamage(d: DamageText, state: RenderState): void {
    const pos = state.camera.worldToScreen(d.position, state.width, state.height);
    this.ctx.globalAlpha = Math.max(0, d.life / 0.6);
    this.ctx.fillStyle = '#444444';
    this.ctx.textAlign = 'center';
    this.ctx.font = '13px Arial';
    this.ctx.fillText(String(d.value), pos.x, pos.y);
    this.ctx.globalAlpha = 1;
  }

  private drawHud(player: Tank, zone: ZoneManager, survivors: number, width: number, height: number, tanks: Tank[], wave: number, time: number, perkLabel: string): void {
    this.ctx.fillStyle = PALETTE.uiPanel;
    this.ctx.strokeStyle = PALETTE.uiBorder;
    this.ctx.lineWidth = 2;
    this.ctx.fillRect(18, height - 104, 470, 84);
    this.ctx.strokeRect(18, height - 104, 470, 84);

    this.bar(34, height - 84, 300, 12, player.hp / player.maxHp, '#5cc66a');
    this.bar(34, height - 62, 300, 12, player.xp / Math.max(1, 45 + player.level * player.level * 16), '#7aa7f0');
    this.ctx.fillStyle = PALETTE.textDark;
    this.ctx.font = '14px Arial';
    this.ctx.fillText(`LVL ${player.level}  SCORE ${player.score}  Survivants ${survivors}`, 34, height - 38);
    this.ctx.fillText(`Vague ${wave}  Temps ${Math.floor(time)}s`, 268, height - 38);
    this.ctx.fillText(`Perk: ${perkLabel}`, 34, height - 20);

    this.ctx.fillStyle = PALETTE.uiPanel;
    this.ctx.fillRect(width - 250, 20, 228, 158);
    this.ctx.strokeRect(width - 250, 20, 228, 158);
    this.ctx.fillStyle = PALETTE.textDark;
    this.ctx.font = '13px Arial';
    this.ctx.fillText(`Faille: ${Math.ceil(zone.timeToShrink)}s`, width - 236, 43);
    this.ctx.fillText('Stats (1-9)', width - 236, 64);

    let y = 82;
    for (let i = 0; i < UPGRADE_NAMES.length; i += 1) {
      const stat = UPGRADE_NAMES[i];
      const key = i + 1;
      const value = player.stats[stat as UpgradeName];
      this.ctx.fillText(`${key}. ${stat}`, width - 236, y);
      this.bar(width - 140, y - 10, 108, 8, value / STATS_CAP, '#6d9be7');
      y += 14;
    }

    const top = [...tanks].filter((t) => !t.dead).sort((a, b) => b.score - a.score).slice(0, 5);
    this.ctx.fillStyle = PALETTE.uiPanel;
    this.ctx.fillRect(width - 250, 190, 228, 140);
    this.ctx.strokeRect(width - 250, 190, 228, 140);
    this.ctx.fillStyle = PALETTE.textDark;
    this.ctx.fillText('Leaderboard', width - 236, 212);
    top.forEach((t, i) => this.ctx.fillText(`${i + 1}. ${t.name} ${t.score}`, width - 236, 232 + i * 18));
  }

  private bar(x: number, y: number, w: number, h: number, ratio: number, color: string): void {
    this.ctx.fillStyle = '#808080';
    this.ctx.fillRect(x, y, w, h);
    this.ctx.fillStyle = color;
    this.ctx.fillRect(x, y, w * Math.max(0, Math.min(1, ratio)), h);
  }
}
