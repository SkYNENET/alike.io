import { vec, sub, normalize } from '../utils/math';

export class Input {
  private readonly keys = new Set<string>();
  mouse = vec();
  fireHeld = false;

  constructor(canvas: HTMLCanvasElement) {
    window.addEventListener('keydown', (e) => this.keys.add(e.key.toLowerCase()));
    window.addEventListener('keyup', (e) => this.keys.delete(e.key.toLowerCase()));
    canvas.addEventListener('mousemove', (e) => {
      const rect = canvas.getBoundingClientRect();
      this.mouse.x = e.clientX - rect.left;
      this.mouse.y = e.clientY - rect.top;
    });
    canvas.addEventListener('mousedown', (e) => { if (e.button === 0) this.fireHeld = true; });
    window.addEventListener('mouseup', (e) => { if (e.button === 0) this.fireHeld = false; });
  }

  movement(): { x: number; y: number } {
    const up = this.keys.has('w') || this.keys.has('z') ? -1 : 0;
    const down = this.keys.has('s') ? 1 : 0;
    const left = this.keys.has('a') || this.keys.has('q') ? -1 : 0;
    const right = this.keys.has('d') ? 1 : 0;
    const dir = normalize(vec(left + right, up + down));
    return dir;
  }

  wantsDash(): boolean {
    return this.consume(' ');
  }

  consumeStatKey(): number {
    for (let i = 1; i <= 9; i += 1) {
      if (this.consume(String(i))) return i;
    }
    return 0;
  }

  aimAngle(screenCenter: { x: number; y: number }): number {
    const d = sub(this.mouse, screenCenter);
    return Math.atan2(d.y, d.x);
  }

  private consume(key: string): boolean {
    if (!this.keys.has(key)) return false;
    this.keys.delete(key);
    return true;
  }
}
