# TUMBLE — project guide for Claude

## Who I'm working with
- A designer learning 3D game dev.
- Explain each new concept in ONE plain sentence the first time it appears.

## Stack
- **TypeScript** + **Vite** (dev server + bundler).
- **Three.js** for rendering (scene, camera, lights, shadows).
- **cannon-es** for physics — pure JS/TS, tiny, readable API, no WASM setup; plenty for one ball + ~100 tiles.
- Deploy: **GitHub Pages** via **GitHub Actions** (`.github/workflows/deploy.yml`).
- Vite `base` is `'/project-01-tumble/'` (required for Pages subpath).

## Rules
1. One system per file in `src/`: `player`, `camera`, `physics`, `world`, `input`, `audio`, `ui` (+ `main.ts` to wire them).
2. Keep every file under ~300 lines; split if it grows.
3. Commit after each working milestone.
4. End every milestone report with **"Try this now"** + the next tiny step.
5. Park new ideas in `IDEAS.md` instead of building them mid-milestone.

## Game brief
- Roll a ball across a floating platform.
- Tiles crack and drop 1s after you leave them.
- Collect glowing orbs before the 60s timer ends.
- Tilted top-down camera that smoothly follows.
- Look: Bauhaus primaries (red, yellow, blue) on off-white, soft real-time shadows.
- Controls: arrow keys AND touch-drag (must work on phone).
- Instant restart.
- Later: jsfxr-style sound effects + Tone.js electronic loop that speeds up in the last 10s.

## Milestones
- [x] M1: platform + rolling physics ball, camera follow, shadows, keyboard + touch, deployed to Pages.
- [ ] M2: tiles crack + drop 1s after leaving; fall = game over; instant restart.
- [ ] M3: orbs + 60s timer + score UI.
- [ ] M4: sound effects + Tone.js loop.

## Commands
- `npm run dev` — local dev server.
- `npm run build` — type-check + production build into `dist/`.
- `npm run preview` — serve the built `dist/` locally.
