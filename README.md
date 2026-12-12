# Candi Labyrinth — 5 Depths · 9 Bronze Keys · 5 Golden Gates

A stone-temple maze game built for the Make.fun bounty
[best-maze-game-20261212-1200](https://make.fun/c/best-maze-game-20261212-1200).

![make.fun](https://make.fun/badge/best-maze-game-20261212-1200.svg)
![rank](https://make.fun/badge/best-maze-game-20261212-1200/AfrizalSek/best-maze-game-20261212-1200/rank.svg)
![reward](https://make.fun/badge/best-maze-game-20261212-1200/AfrizalSek/best-maze-game-20261212-1200/reward.svg)

Explore five seeded temple depths in first person. Gather bronze keys to open
the locked gates, watch the stone prasasti map fill in as your torch reveals
the maze, and escape through the golden gate. Every run is timed and
step-counted against a BFS-computed par.

Systems: seeded recursive-backtracker maze generation with braiding, keys and
locked gates placed by reachability layers, fog-of-war with a filling minimap,
five growing depths (15×11 → 31×21), a DDA raycast renderer with procedural
carved-stone textures, floor casting, distance fog and torch light, plus
keyboard + mouse drag-look + touch controls (portrait and landscape).

Run locally: `node serve.ts`, then open http://localhost:8080.
Hand in: `MAKEFUN_OUTPUT_DIR=out node main.ts` writes `game/`, `screenshots/`
and `dossier.json` deterministically.
