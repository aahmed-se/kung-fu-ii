# Kung Fu II — Shadow of the Tiger

**[Play in your browser](https://aahmed-se.github.io/kung-fu-ii/)**

Fight your way from Sunset Pier to Tiger Keep. Each gate has a different boss. Duck high throwing stars, sweep sliding attackers and save a full chi meter for when enemies close in from both sides.

[![Gameplay from Sunset Pier, Bamboo Pass and Tiger Keep](assets/gameplay.gif)](https://aahmed-se.github.io/kung-fu-ii/)

## Controls

Press **Enter** or tap **Start Game**. On touchscreens, use the direction pad and the Fist and Kick buttons. A connected gamepad also works.

| Action | Keyboard |
| --- | --- |
| Move | Left / Right or A / D |
| Jump / duck | Up / Down or W / S |
| Punch / kick | Z / X or J / K |
| Sweep | Down + X |
| Flying kick | Up + X |
| Chi burst | Z + X when the meter is full |
| Pause / resume | P |
| Sound / fullscreen | M / F |

Your high score and sound preference stay in your browser.

## Run and build

Open [docs/index.html](docs/index.html) locally to play offline. The file includes all game code and audio.

To edit the game, change the JavaScript files or HTML template in `src/`. The soundtrack is in `assets/theme.mp3`. Run these commands from the project root with Node.js installed.

```sh
node build.mjs
node build.mjs --check
node tests/campaign.mjs
```

The build uses only Node.js standard libraries. Commit the updated `docs/index.html` with any source changes. GitHub Pages serves `docs/` from the `main` branch.

This independent, unofficial arcade game uses original characters, pixel art and music.
