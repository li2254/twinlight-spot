# Twinlight: Spot the Difference

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/li2254/twinlight-spot/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/li2254/twinlight-spot/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

Built for [make.fun](https://make.fun).

Four little places, seen twice. Find the eight changes in each richly illustrated pair: a dawn harbor, a forest cabin, an old-town market, and a hilltop observatory at dusk. Every scene, texture, sound, and interface element is original and generated in code.

Open `game/index.html` in a desktop browser. The complete game is one static file and works offline, with no installation, network requests, external fonts, or downloaded assets.

## How to play

Click a difference in either picture. A gold ring and check mark appear in both, and the found counter advances. Find changes quickly to build a combo and earn more points. Wrong clicks cost time and score and reset your streak. You have three hints per level; each highlights one remaining change. Finish before the timer runs out to earn up to three stars, then continue to the next destination. Progress and level unlocks last for the current session.

| Input | Action |
| --- | --- |
| Mouse | Point and click a difference or interface button |
| Arrow keys / Shift + Arrow keys | Move the crosshair / move precisely |
| Tab | Switch the crosshair between pictures |
| Enter / Space | Click at the crosshair |
| H | Use a hint |
| P / Escape | Pause or resume |
| R | Restart the current level |
| M | Mute or unmute synthesized sound |

Audio starts after the first interaction. Pause stops the countdown. A failed level can be retried, and the final results screen offers another journey.

## Design notes

The two large pictures share a consistent scene coordinate system. Each difference has the same target in both panels, and found changes receive paired markers. Layered gradients establish the light, distant silhouettes create depth, and highlights, texture strokes, small props, and shadows give each place its own character. A seeded generator keeps the decorative scatter identical on every load and across both pictures.

The interface uses system typography, a readable countdown bar, visible progress dots, and a quiet palette around the artwork. The canvas scales with the window and uses the display pixel ratio for crisp rendering. Sound is synthesized with Web Audio: finding chimes rise with the combo, with separate hint, mistake, and completion cues.

Each discovery earns 100 points. Successive finds within seven seconds add 25 points per streak step, up to a 100-point bonus. A wrong guess costs five seconds and 40 points. A cleared chapter adds four points per remaining second and up to 200 careful-eye points. Three stars require at most one mistake, at most one hint, and at least 35% of the chapter time remaining.

## Layout and packaging

- `game/index.html` — the complete game, including all art, logic, styles, and sound.
- `screenshots/` — four deterministic PNG previews; `01-harbor.png` is the cover, followed by title, market, and results. Each is below 262,144 bytes.
- `main.ts` — Node 22 entry that stages the game and screenshots, then writes `dossier.json` through the official kit.
- `README.md` and `LICENSE` — documentation and MIT license.
- `vendor/makefun-game.ts` — official kit supplied separately by the reviewer; this submission does not create or modify it.

Run `node main.ts` after the reviewer supplies the official kit. Set `MAKEFUN_OUTPUT_DIR` to choose the staging directory; otherwise it uses `./dist`. The entry sorts file lists and writes deterministic output, with no generated timestamps or random values.

## Review and testing

Open the game with `#shot=title`, `#shot=play`, `#shot=play2`, or `#shot=win` for fixed screenshot compositions. Screenshot mode freezes the countdown and renders a deterministic frame. The normal URL starts the interactive game.

`window.__game` exposes `state()`, `differences()`, `panelRects()`, `clickAt(x,y)`, `startLevel(i)`, and `forceComplete()`. Difference positions and radii are normalized to the scene; panel rectangles and click coordinates use the logical canvas. Level indices start at zero. Additional test helpers support advancing the timer, continuing to the next level, and inspecting the keyboard crosshair.

The separate Node harness at `/tmp/twinlight-test-harness.mjs` stubs DOM, canvas, animation frames, and audio, executes the actual game script, and checks starting, finding all differences in both panels, penalties, hints, progression, timeout, final results, keyboard activation, and screenshot determinism. Run `node /tmp/twinlight-test-harness.mjs` from this directory. The extracted script is also checked with `node --check`.

Completed validation: **73 gameplay assertions passed**, including regression checks for the changed market-sign digit, the full chimney-smoke target, and pausing the streak window. The extracted game script and `main.ts` pass Node syntax checks. A temporary packaging fixture outside this directory substitutes only the unavailable official kit import; it verifies the exact caps, default and custom destinations, identical repeated dossier bytes, four staged screenshots, and the source-overwrite guard. The actual official-kit integration awaits the reviewer-supplied file.

All six visual states (title, four illustrated scenes, and results) were inspected through an offline replay of the actual Canvas drawing commands into SVG, rasterized using installed librsvg/Cairo. The four supplied PNGs are command-derived previews, rather than native browser captures; font substitution and shadow blur can differ slightly. Browser compositing and audible Web Audio remain unverified in this environment: Chromium was blocked by sandbox socket restrictions, and automatic approval review rejected the request to run it outside the sandbox with “approval request failed.” No downloads were used, no repository was initialized, and `vendor/` was neither created nor modified. Validation passed: JavaScript syntax and 73 gameplay assertions across all four levels and screenshot states.

MIT licensed. Copyright 2026 li2254.
