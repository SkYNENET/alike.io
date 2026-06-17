export class AudioManager {
  private readonly ctx = new AudioContext();
  enabled = true;

  private beep(freq: number, duration: number, type: OscillatorType, gain = 0.02): void {
    if (!this.enabled) return;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    g.gain.value = gain;
    osc.connect(g);
    g.connect(this.ctx.destination);
    osc.start();
    g.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + duration);
    osc.stop(this.ctx.currentTime + duration);
  }

  shot(): void { this.beep(180, 0.05, 'triangle', 0.018); }
  hit(): void { this.beep(110, 0.03, 'square', 0.014); }
  levelUp(): void { this.beep(440, 0.08, 'sine', 0.03); }
  death(): void { this.beep(70, 0.12, 'sawtooth', 0.02); }
}
