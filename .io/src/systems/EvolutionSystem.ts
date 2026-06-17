import type { Tank, TankClass } from '../entities/Types';
import { EVOLUTION_MILESTONES } from '../utils/constants';

export interface EvolutionChoice {
  id: TankClass;
  label: string;
  desc: string;
}

export class EvolutionSystem {
  readonly milestones = [...EVOLUTION_MILESTONES];

  choicesFor(): EvolutionChoice[] {
    return [
      { id: 'twin', label: 'Jumeau', desc: 'arc plus large et rythme plus stable' },
      { id: 'gunner', label: 'Tourbillon', desc: 'grand arc, degats reduits, controle de foule' },
      { id: 'sniper', label: 'Lourde', desc: 'gros degats, arc serre, tempo plus lent' },
      { id: 'trapper', label: 'Saign?e', desc: 'frappes lourdes et pression continue' },
    ];
  }

  applyEvolution(tank: Tank, choice: TankClass): void {
    tank.classType = choice;
    if (choice === 'sniper') {
      tank.radius += 1;
    } else if (choice === 'gunner') {
      tank.radius += 2;
    }
  }
}
