export class GameLoop {
  private accumulator = 0;
  private last = performance.now();
  private running = false;
  private readonly fixedDt: number;
  private readonly maxFrameTime: number;
  private readonly update: (dt: number) => void;
  private readonly render: (alpha: number) => void;

  constructor(
    fixedDt: number,
    maxFrameTime: number,
    update: (dt: number) => void,
    render: (alpha: number) => void,
  ) {
    this.fixedDt = fixedDt;
    this.maxFrameTime = maxFrameTime;
    this.update = update;
    this.render = render;
  }

  start(): void {
    this.running = true;
    this.last = performance.now();
    requestAnimationFrame(this.tick);
  }

  stop(): void { this.running = false; }

  private tick = (now: number): void => {
    if (!this.running) return;
    let frame = (now - this.last) / 1000;
    this.last = now;
    if (frame > this.maxFrameTime) frame = this.maxFrameTime;
    this.accumulator += frame;

    while (this.accumulator >= this.fixedDt) {
      this.update(this.fixedDt);
      this.accumulator -= this.fixedDt;
    }

    this.render(this.accumulator / this.fixedDt);
    requestAnimationFrame(this.tick);
  };
}
