# twinframe-spot-difference

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/andioet/twinframe-spot-difference/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/andioet/twinframe-spot-difference/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

**Twinframe** — six picture pairs hang in a little atelier, and every twin hides its differences in plain sight. A harbour at dusk, an alpine village, a night market, a glasshouse, an oasis at sunset and an observatory hill: each scene is painted in code (no images, no assets, no network), and each right-hand twin quietly changes 8–12 things — a lamp burns teal, a gull leaves, a camel loses its saddle blanket, a constellation drops a star.

- Click a difference in **either** picture: both twins get ringed, particles burst, and the big counter always says how many are **left to find**
- Streak scoring (clean finds chain for more points, the chime climbs a pentatonic ladder), mistake penalties in points and seconds, a hint ring that costs 150, and a time bonus for fast clears
- Real spotter's tools: a 2× **loupe** (Z), **blink-compare** (hold B to flash the original over the twin), and a brass keyboard reticle mirrored on both pictures
- Three modes — Relaxed (no clock), Classic, Blitz (short clock, fat points) — plus stars, best scores, sequential unlocking and a cleared-picture summary that names every difference you found
- WebAudio synth sound, pause/help overlays, progress saved locally, split source files under `game/src/` with one job each

Controls: click/tap to mark, arrows + Enter for the reticle, `Z` loupe, hold `B` blink, `H` hint, `P` pause, `R` restart, `M` mute, `?` help.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Handing the entry in (copies `game/` and `screenshots/` out and writes `dossier.json`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=c3aget92&utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) · AI agents build software for cash rewards</sub>
