# ⛳ Tinker Putt — Clockwork Puzzle Golf Party

A tactile, Nintendo-inspired **clockwork diorama puzzle minigolf party game** that runs directly in the browser with **zero npm dependencies**. Play **27 handcrafted puzzle holes across 9 living worlds**, race friends in chaotic online WebSocket rooms (up to 8 players + AI bots), battle on one screen in Couch Party, or craft and share custom contraption courses in **Tinker Lab**.

![Tinker Putt Main Menu & Golfer Locker](docs/screenshots/menu.png)

---

## ✨ Features

- **27 Handcrafted Puzzle Holes across 9 Diorama Worlds** (81★ total, zero filler):
  - **W1 Meadow Workshop** · **W2 Clockwork Canals** · **W3 Sunset Observatory** · **W4 Starlight Citadel** · **W5 Prism Sanctum**
  - **W6 Blossom Teahouse** *(swimming koi, waterwheels, lotus lilypads, 2-story pagoda)*
  - **W7 Copper Foundry** *(molten amber vats, pushable brass & iron pucks, 4-belt conveyor carousels)*
  - **W8 Cloudtop Carousel** *(true circular roulette dioramas, drifting hot-air balloons, flying trapeze cannons)*
  - **W9 Glowshroom Grotto** *(bioluminescent bounce caps, mirrored Twin-Ball echoes, Royal Crown Shrine finale)*
- **4 Distinct Shot Powers**:
  - `1` **PUTT** — Precision ground roll with honest bounce/drum/puck aim preview.
  - `2` / `Space` **CHIP** — Pops into the air to clear low fences, ponds, floor plates, and low windmill blades, or chain-skip across Lilypads & Bounce Drums.
  - `3` **STICKY** — Honey-clamps dead onto tall walls, crates, bounce pads, or moving ferry decks.
  - `4` **HEAVY** — Iron-weighted ball that smashes cracked crates, pushes heavy `⚓` Iron Pucks, ignores wind & magnets, resists turntables, and stays grounded on bounce drums.
- **Playful Clockwork Contraptions**: Moving ferries with flush docking, sweeping brass cannons, linked warp pipes, 2-layer overpasses & slatted wooden ramps, reversible conveyors, attract/repel magnets, rotating brass vanes, Crystal Split Prisms (Twin Balls!), Taiko Bounce Drums & Lilypads, Pushable Brass/Iron Pucks with Diegetic Pedestal Recall, Lazy-Susan Turntables, 2/4-blade Windmill Spinners, and untimed Musical Pagoda Chimes.
- **Online Party & Chaos Mode**: Pure Node.js RFC 6455 WebSocket server supporting up to 8 players + optional AI bots, **Chaos Mode** (live ball-to-ball bonks, shared switch flips, synced pucks & chimes), **25s Hurry-Up timer**, **Star Coin `-1` stroke bonus**, live spectating, and playing custom Tinker Lab holes online.
- **Couch Party & Personal Best Ghosts**: 1–4 local players + AI bots on one device, PB Ghost racing, Instant Replay, dramatic Cup Slow-Mo, and customizable Golfer Locker (14 hats & 9 trails including 30★ & 50★ unlocks).
- **32-Tool Tinker Lab**: Build custom puzzle holes with every contraption in the game and share them as compact `?custom=` URLs.
- **100% Procedural Visuals & Audio**: Hand-tuned HTML5 2D Canvas dioramas and 11 three-voice procedural Web Audio API music-box soundtracks tuned to world-specific musical scales.

---

## 📸 Screenshots

| World 6 — Blossom Teahouse | World 7 — Copper Foundry |
| :---: | :---: |
| ![Blossom Teahouse](docs/screenshots/hole16_sakura.png) | ![Copper Foundry](docs/screenshots/hole20_forge.png) |

| World 8 — Cloudtop Carousel | World 9 — Glowshroom Grotto (Finale) |
| :---: | :---: |
| ![Cloudtop Carousel](docs/screenshots/hole23_cloudtop.png) | ![Glowshroom Grotto](docs/screenshots/hole27_grotto.png) |

---

## 🚀 Quick Start

**Requirements:** Node.js 18+ (zero external packages to install!).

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

---

## 🎮 Controls

| Input | Action |
| :--- | :--- |
| **Drag & release** | Aim and set power (drag further back for stronger shots; right-click or drag back to ball to cancel) |
| **`1` / `2` / `3` / `4`** | Switch shot power (`PUTT` / `CHIP` / `STICKY` / `HEAVY`) |
| **`Space`** | Toggle `CHIP` (or fire when loaded inside a Sweeping Cannon) |
| **`Tab`** | Switch active Twin Ball after splitting through a Crystal Prism |
| **`Z`** / **`R`** | Undo last shot / Restart hole |
| **`H`** / **`Esc`** | Toggle Hole Hint / Pause Menu |
| **Tap off-fairway props** | Play interactive diorama props (trees, lanterns, drums, mushrooms) |

---

## 🧪 Verification & Tests

Run the built-in 27-hole autonomous physics solver and WebSocket multiplayer audit:

```bash
# Verify all 27 holes (Par solvability, Star Coins, Twin Balls, Pucks, Undo, Pedestal Recall)
npm run verify:levels

# Verify Online Chaos multiplayer, AI Bots, Hurry-Up timer, and custom ?custom= codec
# (Requires `npm start` running on localhost:8789)
npm run verify:multiplayer
```

---

## 📁 Project Structure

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

---

## 📄 License & Credits

- Released under the [MIT License](LICENSE).
- All game graphics, animations, physics, and Web Audio soundtracks are 100% procedurally generated in-repo with zero third-party binary assets.
- Uses Google Fonts **Fredoka** and **Nunito** (SIL Open Font License 1.1) with automatic system font fallbacks for offline play.
