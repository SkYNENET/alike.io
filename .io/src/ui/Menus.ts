export class Menus {
  private readonly app = document.querySelector<HTMLDivElement>('#app')!;
  private readonly start = document.createElement('div');
  private readonly death = document.createElement('div');
  nickname = 'Player';

  constructor() {
    this.start.className = 'menu-screen';
    this.start.innerHTML = `
      <div class="panel">
        <h1>Diep-like Survival</h1>
        <input id="nickname" maxlength="16" value="Player" />
        <button id="play">JOUER</button>
      </div>`;
    this.death.className = 'menu-screen hidden';
    this.death.innerHTML = '<div class="panel"><h2>Vous ?tes mort</h2><p id="death-stats"></p><button id="replay">REJOUER</button></div>';
    this.app.append(this.start, this.death);
  }

  onPlay(cb: (name: string) => void): void {
    this.start.querySelector<HTMLButtonElement>('#play')?.addEventListener('click', () => {
      const n = this.start.querySelector<HTMLInputElement>('#nickname')?.value.trim();
      this.nickname = n && n.length > 0 ? n : 'Player';
      this.hideStart();
      cb(this.nickname);
    });
  }

  onReplay(cb: () => void): void {
    this.death.querySelector<HTMLButtonElement>('#replay')?.addEventListener('click', () => {
      this.hideDeath();
      cb();
    });
  }

  showStart(): void { this.start.classList.remove('hidden'); }
  hideStart(): void { this.start.classList.add('hidden'); }

  showDeath(text: string): void {
    const p = this.death.querySelector<HTMLParagraphElement>('#death-stats');
    if (p) p.textContent = text;
    this.death.classList.remove('hidden');
  }
  hideDeath(): void { this.death.classList.add('hidden'); }
}
