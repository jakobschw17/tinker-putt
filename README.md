# Tinker Putt

A browser minigolf game with 27 holes across nine worlds. Ride a moving ferry, chip over a fence, or use a heavy ball to push a puck onto a switch.

![Tinker Putt Main Menu & Golfer Locker](docs/screenshots/menu.png)

Play solo, share a screen with up to four players, or host an online room for up to eight. The built-in Tinker Lab editor lets you share custom holes with a link.

## Quick Start

You’ll need Node.js 18 or later. No npm dependencies are required.

```bash
git clone https://github.com/jakobschw17/tinker-putt.git
cd tinker-putt
npm start
# or: node server.mjs
```

Open **http://localhost:8789/** in your browser.

### Environment Options
- `PORT` — Custom HTTP/WebSocket port (default: `8789`). Example: `PORT=3000 npm start`

### Playing Online with Friends
- **Same Wi-Fi / LAN**: The server prints your LAN URL on startup (e.g. `http://192.168.x.x:8789/`). Share it with anyone on your network and create an **Online Party** room.
- **Over the Internet**: Expose the local port with any reverse proxy or tunnel (e.g. Cloudflare Quick Tunnel `cloudflared tunnel --url http://localhost:8789`) or host `server.mjs` on any Node.js cloud platform with WebSocket support.

## Screenshots

| World 6 — Blossom Teahouse | World 7 — Copper Foundry |
| :---: | :---: |
| ![Blossom Teahouse](docs/screenshots/hole16_sakura.png) | ![Copper Foundry](docs/screenshots/hole20_forge.png) |

| World 8 — Cloudtop Carousel | World 9 — Glowshroom Grotto (Finale) |
| :---: | :---: |
| ![Cloudtop Carousel](docs/screenshots/hole23_cloudtop.png) | ![Glowshroom Grotto](docs/screenshots/hole27_grotto.png) |

## Controls

| Input | Action |
| :--- | :--- |
| **Drag & release** | Aim and set power (drag further back for stronger shots; right-click or drag back to ball to cancel) |
| **`1` / `2` / `3` / `4`** | Switch shot power (`PUTT` / `CHIP` / `STICKY` / `HEAVY`) |
| **`Space`** | Toggle `CHIP` (or fire when loaded inside a Sweeping Cannon) |
| **`Tab`** | Switch active Twin Ball after splitting through a Crystal Prism |
| **`Z`** / **`R`** | Undo last shot / Restart hole |
| **`H`** / **`Esc`** | Toggle Hole Hint / Pause Menu |
| **Tap off-fairway props** | Play interactive diorama props (trees, lanterns, drums, mushrooms) |

## Verification & Tests

Run the built-in 27-hole autonomous physics solver and WebSocket multiplayer audit:

```bash
# Verify all 27 holes (Par solvability, Star Coins, Twin Balls, Pucks, Undo, Pedestal Recall)
npm run verify:levels

# Verify Online Chaos multiplayer, AI Bots, Hurry-Up timer, and custom ?custom= codec
# (Requires `npm start` running on localhost:8789)
npm run verify:multiplayer
```

## Project Structure

```text
tinker_putt/
├── index.html              # Game shell, HUD, modals, Golfer Locker, Tinker Lab UI
├── style.css               # Tactile pastel tabletop UI styling
├── server.mjs              # Zero-dependency HTTP + RFC 6455 WebSocket multiplayer server
├── src/
│   ├── main.js             # App state, game loop, input, Online/Couch party orchestration
│   ├── physics.js          # Deterministic 480Hz sub-stepped 2.5D physics, aim preview & AI bots
│   ├── renderer.js         # Layered 2.5D Canvas diorama renderer, particles & living ball animation
│   ├── audio.js            # 11 procedural 3-voice Web Audio soundtracks & world-key SFX
│   ├── levels.js           # Worlds 1–5 (Holes 1–15) & diorama themes
│   ├── levels_expansion.js # Worlds 6–9 (Holes 16–27)
│   ├── editor.js           # 32-tool Tinker Lab editor & compact URL codec
│   └── net.js              # Browser WebSocket client helper
├── verify_levels.mjs       # Parallel 27-hole physics & anti-cheese verifier
├── verify_multiplayer.mjs  # End-to-end WebSocket Chaos/Bots/Custom room test
└── docs/screenshots/       # Showcase screenshots
```

## License and credits

An AI coding agent (likely Neon) developed this project.


- Released under the [MIT License](LICENSE).
- All game graphics, animations, physics, and Web Audio soundtracks are generated in code.
- Uses Google Fonts **Fredoka** and **Nunito** (SIL Open Font License 1.1) with automatic system font fallbacks for offline play.
