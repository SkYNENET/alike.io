export interface ChoiceOption {
  id: string;
  title: string;
  desc: string;
}

export class ChoiceOverlay {
  private readonly root = document.createElement('div');
  private readonly title = document.createElement('h3');
  private readonly subtitle = document.createElement('p');
  private readonly list = document.createElement('div');
  private onPick: ((id: string) => void) | null = null;

  constructor() {
    this.root.className = 'choice-overlay hidden';
    this.list.className = 'choice-list';
    this.root.append(this.title, this.subtitle, this.list);
    document.body.append(this.root);
  }

  get isOpen(): boolean {
    return !this.root.classList.contains('hidden');
  }

  open(title: string, subtitle: string, options: ChoiceOption[], onPick: (id: string) => void): void {
    this.onPick = onPick;
    this.title.textContent = title;
    this.subtitle.textContent = subtitle;
    this.list.innerHTML = '';

    options.forEach((opt, idx) => {
      const button = document.createElement('button');
      button.className = 'choice-item';
      button.innerHTML = `<strong>${idx + 1}. ${opt.title}</strong><span>${opt.desc}</span>`;
      button.addEventListener('click', () => this.pick(opt.id));
      this.list.append(button);
    });

    const onKey = (e: KeyboardEvent): void => {
      const n = Number(e.key);
      if (Number.isInteger(n) && n >= 1 && n <= options.length) {
        this.pick(options[n - 1].id);
      }
    };
    window.addEventListener('keydown', onKey, { once: true });

    this.root.classList.remove('hidden');
  }

  close(): void {
    this.root.classList.add('hidden');
    this.onPick = null;
  }

  private pick(id: string): void {
    if (!this.onPick) return;
    const cb = this.onPick;
    this.close();
    cb(id);
  }
}
