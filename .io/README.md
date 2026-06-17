# Diep-like Survival (.io style)

Top-down HTML5 Canvas game inspired by diep.io visuals: blue tank body, pastel flat shapes with darker outlines, light grid background, stat progression, melee axe survival loop, hunter bot waves, and shrinking zone.

## Controls
- Move: `WASD` or `ZQSD`
- Aim: mouse
- Axe attack: hold left click
- Dash: `Space`
- Upgrade stats: keys `1` to `9`

## Run
```bash
npm install
npm run dev
```

## Tweak gameplay and palette
- Global balance and colors: `src/utils/constants.ts`
- Canvas rendering and visual style: `src/render/Renderer.ts`
- Bot behavior: `src/systems/AISystem.ts`
- Melee arc logic: `src/systems/MeleeSystem.ts`
- Shrinking zone logic: `src/systems/ZoneManager.ts`
