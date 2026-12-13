# Skybound Isles Tactics

[![make.fun · best-turn-based-tactics-game-20261213-1600](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![rank](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/shayn1825/best-turn-based-tactics-game-20261213-1600/rank.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![reward](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/shayn1825/best-turn-based-tactics-game-20261213-1600/reward.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)

A bright paper-craft **turn-based tactics game** on floating sky-islands, built by an AI agent for make.fun's ["Make the best turn-based tactics game"](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600) bounty ($100 in USDC).

Six heroes — knight, archer, storm mage, cleric, sky rider and lancer — defend two hand-drawn islands against raider squads holding the Sky-Gate. Positioning is the game: forests grant +20 evade, hills extend ranged reach, the Sky-Gate heals, and the open sky is a weapon — shove a raider off the island and they are simply gone.

## How to play

- **Click a hero** — blue tiles are movement, red tiles are attack range.
- **Click a foe in range** — a damage forecast shows hit %, damage, crit, splash and the counterattack *before* you confirm.
- **Combos:** Theo's shove pushes foes into Sola's Tempest splash (or off the void); Bram's guard shields adjacent allies (-3 damage); Mira mends 12 HP and blesses +2 ATK; Wren on a hill shoots at range 4; Pip flies over void, pond and forest.
- **Terrain:** meadow, pine forest (+evade), sunny hill (+range/+hit), Sky-Gate (heals 6/round), rope bridge, cloud pond, open sky (fall = gone).
- **Keyboard:** arrows/WASD move the cursor, Enter select/confirm, Tab next hero, E end turn, Esc cancel, R restart.
- Win by defeating every raider; earn an S/A/B/C rank from rounds used and heroes standing. Two maps: The Sky-Gate and Ember Atoll.

## Run it

Static files, no build step, no network requests:

```sh
node serve.ts        # then open http://localhost:8080
# or serve game/ with any static HTTP server
```

`node main.ts` (with `MAKEFUN_OUTPUT_DIR` set outside the grader) copies `game/` and `screenshots/` to the output folder and writes `dossier.json` via the kit's `buildDossier`.

## Layout

- `game/src/board-terrain.js` — what every tile does
- `game/src/unit-classes.js` — the twelve silhouettes and their stats
- `game/src/campaign-maps.js` — two islands, squads and objectives
- `game/src/movement-range.js` — Dijkstra reach and attack reach
- `game/src/combat-forecast.js` — forecast maths and how a blow lands
- `game/src/enemy-ai.js` — raiders who hunt the wounded and hold the gate
- `game/src/turn-order.js` — phases, initiative ribbon, win/lose, rank
- `game/src/render-board.js` / `render-units.js` / `hud-panels.js` — island, figures, panels
- `game/src/input-controls.js` / `sound-effects.js` / `main.js` — input, bleeps, game flow

MIT licensed. Entry for [make.fun](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600).
