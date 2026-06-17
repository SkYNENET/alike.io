export interface Vec2 { x: number; y: number }

export const vec = (x = 0, y = 0): Vec2 => ({ x, y });
export const add = (a: Vec2, b: Vec2): Vec2 => ({ x: a.x + b.x, y: a.y + b.y });
export const sub = (a: Vec2, b: Vec2): Vec2 => ({ x: a.x - b.x, y: a.y - b.y });
export const scale = (v: Vec2, s: number): Vec2 => ({ x: v.x * s, y: v.y * s });
export const length = (v: Vec2): number => Math.hypot(v.x, v.y);
export const normalize = (v: Vec2): Vec2 => {
  const len = length(v);
  return len === 0 ? vec(0, 0) : vec(v.x / len, v.y / len);
};
export const clamp = (v: number, min: number, max: number): number => Math.max(min, Math.min(max, v));
export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
export const lerpVec = (a: Vec2, b: Vec2, t: number): Vec2 => ({ x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t) });
export const darkenHex = (hex: string, amount = 0.2): string => {
  const clean = hex.replace('#', '');
  const n = parseInt(clean, 16);
  const r = Math.floor(((n >> 16) & 255) * (1 - amount));
  const g = Math.floor(((n >> 8) & 255) * (1 - amount));
  const b = Math.floor((n & 255) * (1 - amount));
  return `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
};
export const randomRange = (min: number, max: number): number => min + Math.random() * (max - min);
