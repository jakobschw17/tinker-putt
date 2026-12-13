// ============================================================================
// TINKER PUTT — Ship-Grade Main Controller (All 4 Pillars Complete!)
// • 15 Holes / 5 Worlds (incl. World 5 Twin-Ball Crystal Split Prisms!)
// • Online Party: Chaos Mode (shared switches/crates + live ball bumping!),
//   25s Hurry-Up Countdown, Live Spectate, Star Coin -1 Bonus, Online AI Bots,
//   and Play Custom Tinker Lab Holes Online!
// • Couch Party (1-4P + Bots), Shareable ?custom=... URLs, Personal Best
//   Ghost Racing, Instant Replay, Dramatic Cup Slow-Mo & 7 World Soundtracks!
// ============================================================================

import { LEVELS, WORLDS, BOARD_W, BOARD_H, THEMES } from './levels.js';
import {
  createLevelState,
  createBall,
  launchBall,
  fireCannon,
  stepPhysics,
  simulateAimPreview,
  restoreBallSnapshot,
  computeBotShot,
  getCannonAngle,
  getCupDramaFactor,
  checkOnlineChaosBumps,
  getChimeProgress,
  recomputeUnlockedChimes,
  isWorldBusy,
  BALL_RADIUS,
  MIN_DRAG_PX,
  MAX_DRAG_PX,
  FIXED_DT,
  clamp,
  hypot,
} from './physics.js';
import { DioramaRenderer, drawCharacterBall, HATS, BALL_COLORS, TRAILS } from './renderer.js';
import { SoundEngine } from './audio.js';
import { TinkerEditor, EDITOR_TOOLS, encodeCustomHole, decodeCustomHole } from './editor.js';
import { NetClient } from './net.js';

const SAVE_KEY = 'tinker_putt_save_v2';
const PROFILE_KEY = 'tinker_putt_profile_v2';
const PB_TAPE_KEY = 'tinker_putt_pb_tapes_v1';

const COURSE_PRESETS = [
  { id: 'quick', label: '⚡ Quick Party (6 Holes)', holes: [0, 2, 7, 15, 18, 24] },
  { id: 'expansion', label: '🌟 Grand Expansion Mix (W6–W9 · 12)', holes: [15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26] },
  { id: 'w1', label: '🌿 World 1: Meadow Workshop (3)', holes: [0, 1, 2] },
  { id: 'w2', label: '🌊 World 2: Clockwork Canals (3)', holes: [3, 4, 5] },
  { id: 'w3', label: '🌅 World 3: Sunset Observatory (3)', holes: [6, 7, 8] },
  { id: 'w4', label: '✨ World 4: Starlight Citadel (3)', holes: [9, 10, 11] },
  { id: 'w5', label: '💎 World 5: Prism Sanctum (3)', holes: [12, 13, 14] },
  { id: 'w6', label: '🌸 World 6: Blossom Teahouse (3)', holes: [15, 16, 17] },
  { id: 'w7', label: '⚙️ World 7: Copper Foundry (3)', holes: [18, 19, 20] },
  { id: 'w8', label: '🎈 World 8: Cloudtop Carousel (3)', holes: [21, 22, 23] },
  { id: 'w9', label: '🍄 World 9: Glowshroom Grotto (3)', holes: [24, 25, 26] },
  { id: 'full', label: '🏆 Grand 27-Hole Tour', holes: Array.from({ length: 27 }, (_, i) => i) },
  { id: 'custom', label: '🛠️ My Tinker Lab Hole (1)', holes: ['custom'] },
];

// ----------------------------------------------------------------------------
// DOM References
// ----------------------------------------------------------------------------
const $ = (id) => document.getElementById(id);
const canvas = $('game-canvas');
const ctx = canvas.getContext('2d');
const lockerCanvas = $('locker-preview');
const lockerCtx = lockerCanvas.getContext('2d');

const hudTop = $('hud-top');
const playDock = $('play-dock');
const editorDock = $('editor-dock');
const editorToolsEl = $('editor-tools');
const labBanner = $('lab-test-banner');
const partyStrip = $('party-strip');
const emoteBar = $('emote-bar');
const hintToast = $('hint-toast');
const hintText = $('hint-text');
const toastEl = $('toast');
const turnBanner = $('turn-banner');
const waitBanner = $('wait-banner');
const hurryBanner = $('hurry-banner');
const hurrySecEl = $('hurry-sec');
const replayBanner = $('replay-banner');

const screenMenu = $('screen-menu');
const modalPause = $('modal-pause');
const modalHowto = $('modal-howto');
const modalMap = $('modal-map');
const modalClear = $('modal-clear');
const modalLocal = $('modal-local');
const modalOnline = $('modal-online');
const modalScores = $('modal-scores');

const powerButtons = [...document.querySelectorAll('.power-opt')];

// Subsystems
const renderer = new DioramaRenderer();
const sound = new SoundEngine();
const editor = new TinkerEditor();
const net = new NetClient();

// ----------------------------------------------------------------------------
// Persistent Storage (Profile, Stars, Personal-Best Ghost Tapes!)
// ----------------------------------------------------------------------------
function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveJSON(key, val) {
  try { localStorage.setItem(key, JSON.stringify(val)); } catch { /* noop */ }
}

const profile = Object.assign(
  { name: 'Golfer', color: BALL_COLORS[0].color, accent: BALL_COLORS[0].accent, hat: 'crown', trail: 'sparkle' },
  loadJSON(PROFILE_KEY, {})
);
const progress = loadJSON(SAVE_KEY, {});
const pbTapes = loadJSON(PB_TAPE_KEY, {}); // { [holeId]: [[x,y,z], ...] }

// ----------------------------------------------------------------------------
// Core Game State
// ----------------------------------------------------------------------------
let appMode = 'menu'; // 'menu' | 'solo' | 'local' | 'online' | 'lab-edit' | 'lab-play'
let currentLevelIdx = 0;
let activeLevel = LEVELS[0];
let world = createLevelState(activeLevel, [makePlayerFromProfile('p1')]);
let shotPower = 'putt';
let selectedTwinIdx = 0; // Index among our own balls (0 = Twin A, 1 = Twin B)
let clearTimer = 0;
let clearTriggered = false;
let toastTimer = 0;
let turnBannerTimer = 0;
let timeScale = 1.0;

// Visual-only Hit-Stop (0ms online; <=35ms with 0.25s cooldown in Solo/Couch!)
let hitStopTimer = 0;
let hitStopCooldown = 0;
let lastAimTickStep = 0;

// Interactive Locker Golfer state
let lockerHop = 0;
let lockerSparkles = [];

function getTotalStars() {
  return Object.values(progress).reduce((sum, p) => sum + ((p && p.stars) || 0), 0);
}

function isCosmeticUnlocked(item) {
  return !item || !item.unlockStars || getTotalStars() >= item.unlockStars;
}

function triggerHitStop(dur = 0.032) {
  if (appMode === 'online' || hitStopCooldown > 0) return;
  hitStopTimer = Math.max(hitStopTimer, Math.min(0.035, dur));
  hitStopCooldown = 0.25;
}

// Solo Recording, PB Ghost Racing & Instant Replay!
let showPbGhost = true;
let runTape = []; // Current run's recorded frames for Replay + PB save!
let runTapeAcc = 0;
let pbPlayIdx = 0;
let pbPlayAcc = 0;
let replayState = { active: false, frames: [], idx: 0, acc: 0 };

// Local Couch Party state
let localSlots = [
  { name: profile.name, color: profile.color, accent: profile.accent, hat: profile.hat, trail: profile.trail, isBot: false },
  { name: 'Robo-Putt', color: BALL_COLORS[2].color, accent: BALL_COLORS[2].accent, hat: 'propeller', trail: 'bubbles', isBot: true },
];
let localMatch = {
  holes: [0, 2, 7, 12],
  holePos: 0,
  turnIdx: 0,
  scores: [],
  collide: true,
  botThinkTimer: 0,
  waitingForStop: false,
};

// Online Party state (Chaos Mode, Hurry-Up, Live Spectate, Online Bots, Custom Holes!)
let online = {
  code: null,
  hostId: null,
  players: [],
  holes: [],
  customLevel: null,
  holePos: 0,
  course: 'quick',
  chaos: false,
  ghosts: new Map(), // id -> { ball, tx, ty, tz }
  botSims: new Map(), // botId -> { world, thinkTimer, finished, posAcc }
  bumpCooldowns: {},
  sentFinish: false,
  posSendAcc: 0,
  nextHoleTimer: 0,
  pendingNextHole: null,
  hurryLeft: 0,
  lastHurryTick: 99,
  spectateId: null,
};

// Viewport transform & Pointer state
const view = { w: window.innerWidth, h: window.innerHeight, dpr: 1, scale: 1, ox: 0, oy: 0 };
const aim = {
  active: false, pointerId: null, startX: 0, startY: 0, curX: 0, curY: 0,
  angle: 0, power01: 0, mode: 'putt', preview: null, didTwinSwitch: false,
};
const panDrag = { active: false, pointerId: null, lastX: 0, lastY: 0 };

function makePlayerFromProfile(id = 'p1') {
  return {
    id, name: profile.name || 'Golfer',
    color: profile.color, accent: profile.accent,
    hat: profile.hat, trail: profile.trail, isBot: false,
  };
}

function getOwnBalls() {
  if (appMode === 'local') {
    const owner = `lp${localMatch.turnIdx}`;
    return world.balls.filter(b => (b.ownerId || b.id) === owner);
  }
  const myOwner = appMode === 'online' ? (net.id || 'me') : 'p1';
  return world.balls.filter(b => !b.ghost && (b.ownerId || b.id) === myOwner);
}

function getFocusBall() {
  if (appMode === 'online' && online.spectateId) {
    const g = online.ghosts.get(online.spectateId);
    if (g) return g.ball;
  }
  const mine = getOwnBalls();
  if (!mine.length) return world.balls[0];
  return mine[clamp(selectedTwinIdx, 0, mine.length - 1)] || mine[0];
}

function switchTwinBall(explicitIdx = null) {
  const mine = getOwnBalls();
  if (mine.length < 2) return false;
  selectedTwinIdx = explicitIdx !== null ? clamp(explicitIdx, 0, mine.length - 1) : (selectedTwinIdx + 1) % mine.length;
  sound.playModeSwitch('chip');
  const b = mine[selectedTwinIdx];
  renderer.spawnRipple(b.x, b.y, '#5eead4', 32);
  updateHUD();
  return true;
}

function clearRoomUrlParam() {
  const url = new URL(location.href);
  if (url.searchParams.has('room') || url.searchParams.has('custom')) {
    url.searchParams.delete('room');
    url.searchParams.delete('custom');
    history.replaceState(null, '', url.toString());
  }
}

function showToast(msg, dur = 2.4) {
  toastEl.textContent = msg;
  toastEl.classList.remove('hidden');
  toastTimer = dur;
}

function showTurnBanner(msg, dur = 1.6) {
  turnBanner.textContent = msg;
  turnBanner.classList.remove('hidden');
  turnBannerTimer = dur;
}

function hideAllModals() {
  for (const m of [screenMenu, modalPause, modalHowto, modalMap, modalClear, modalLocal, modalOnline, modalScores]) {
    m.classList.add('hidden');
  }
}

function isAnyModalOpen() {
  return [screenMenu, modalPause, modalHowto, modalMap, modalClear, modalLocal, modalOnline, modalScores]
    .some(m => !m.classList.contains('hidden'));
}

// ----------------------------------------------------------------------------
// Canvas Sizing & Coordinate Conversion
// ----------------------------------------------------------------------------
function resizeCanvas() {
  view.w = window.innerWidth;
  view.h = window.innerHeight;
  view.dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(view.w * view.dpr);
  canvas.height = Math.floor(view.h * view.dpr);
  ctx.setTransform(view.dpr, 0, 0, view.dpr, 0, 0);

  const padX = 28, padTop = 76, padBottom = 86;
  const availW = Math.max(300, view.w - padX * 2);
  const availH = Math.max(220, view.h - padTop - padBottom);
  view.scale = Math.min(availW / BOARD_W, availH / BOARD_H);
  view.ox = (view.w - BOARD_W * view.scale) / 2;
  view.oy = padTop + (availH - BOARD_H * view.scale) / 2;
}

function screenToBoard(sx, sy) {
  const eff = renderer.getEffectiveTransform(view);
  return { x: (sx - eff.ox) / eff.scale, y: (sy - eff.oy) / eff.scale };
}

// ----------------------------------------------------------------------------
// Golfer Locker Customizer UI (with Prestige Unlocks & Interactive Golfer!)
// ----------------------------------------------------------------------------
function refreshLockerCosmeticChips() {
  const hatBox = $('pick-hat');
  hatBox.innerHTML = '';
  for (const h of HATS) {
    const unlocked = isCosmeticUnlocked(h);
    const btn = document.createElement('button');
    btn.className = 'chip-btn'
      + (profile.hat === h.id ? ' active' : '')
      + (h.unlockStars && unlocked ? ' prestige' : '')
      + (!unlocked ? ' locked' : '');
    btn.textContent = unlocked ? `${h.icon} ${h.label}` : `🔒 ${h.unlockStars}★`;
    btn.title = unlocked
      ? h.label
      : `Earn ${h.unlockStars} Adventure Stars to unlock ${h.label} Hat! (Currently ${getTotalStars()}★)`;
    btn.addEventListener('click', () => {
      if (!isCosmeticUnlocked(h)) {
        sound.playLipOut();
        showToast(`🔒 Earn ${h.unlockStars}★ in Adventure to unlock ${h.icon} ${h.label}!`, 2.4);
        return;
      }
      profile.hat = h.id; localSlots[0].hat = h.id;
      saveJSON(PROFILE_KEY, profile);
      hatBox.querySelectorAll('.chip-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      sound.playModeSwitch('chip');
      lockerHop = 0.7;
      syncOnlineLook();
    });
    hatBox.appendChild(btn);
  }

  const trailBox = $('pick-trail');
  trailBox.innerHTML = '';
  for (const tr of TRAILS) {
    const unlocked = isCosmeticUnlocked(tr);
    const btn = document.createElement('button');
    btn.className = 'chip-btn'
      + (profile.trail === tr.id ? ' active' : '')
      + (tr.unlockStars && unlocked ? ' prestige' : '')
      + (!unlocked ? ' locked' : '');
    btn.textContent = unlocked ? tr.label : `🔒 ${tr.unlockStars}★`;
    btn.title = unlocked
      ? tr.label
      : `Earn ${tr.unlockStars} Adventure Stars to unlock ${tr.label} Trail! (Currently ${getTotalStars()}★)`;
    btn.addEventListener('click', () => {
      if (!isCosmeticUnlocked(tr)) {
        sound.playLipOut();
        showToast(`🔒 Earn ${tr.unlockStars}★ in Adventure to unlock ✨ ${tr.label} Trail!`, 2.4);
        return;
      }
      profile.trail = tr.id; localSlots[0].trail = tr.id;
      saveJSON(PROFILE_KEY, profile);
      trailBox.querySelectorAll('.chip-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      sound.playModeSwitch('sticky');
      syncOnlineLook();
    });
    trailBox.appendChild(btn);
  }
}

function initLockerUI() {
  const nameIn = $('input-name');
  nameIn.value = profile.name;
  nameIn.addEventListener('input', () => {
    profile.name = nameIn.value.trim() || 'Golfer';
    localSlots[0].name = profile.name;
    saveJSON(PROFILE_KEY, profile);
    syncOnlineLook();
  });

  const colorBox = $('pick-color');
  colorBox.innerHTML = '';
  for (const c of BALL_COLORS) {
    const sw = document.createElement('button');
    sw.className = 'swatch' + (profile.color === c.color ? ' active' : '');
    sw.style.background = c.color;
    sw.title = c.name;
    sw.addEventListener('click', () => {
      profile.color = c.color; profile.accent = c.accent;
      localSlots[0].color = c.color; localSlots[0].accent = c.accent;
      saveJSON(PROFILE_KEY, profile);
      colorBox.querySelectorAll('.swatch').forEach(b => b.classList.remove('active'));
      sw.classList.add('active');
      sound.playModeSwitch('putt');
      syncOnlineLook();
    });
    colorBox.appendChild(sw);
  }

  refreshLockerCosmeticChips();

  // Interactive poke-able Golfer Preview!
  lockerCanvas.addEventListener('click', () => {
    sound.ensureContext();
    sound.playPropTap('locker');
    lockerHop = 1.0;
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      lockerSparkles.push({
        x: lockerCanvas.width / 2,
        y: lockerCanvas.height * 0.56,
        vx: Math.cos(a) * (48 + Math.random() * 45),
        vy: Math.sin(a) * (45 + Math.random() * 40) - 35,
        life: 0,
        col: i % 2 === 0 ? '#ffe066' : '#ff9bb3',
      });
    }
  });
}

function renderLockerPreview(t, dt = 0.016) {
  if (screenMenu.classList.contains('hidden')) return;
  const w = lockerCanvas.width, h = lockerCanvas.height;
  lockerCtx.clearRect(0, 0, w, h);

  if (lockerHop > 0) lockerHop = Math.max(0, lockerHop - dt * 2.2);

  if (profile.trail !== 'classic') {
    for (let i = 0; i < 6; i++) {
      const a = t * 1.8 + i * 1.05;
      const sx = w / 2 - 42 + Math.cos(a) * 44;
      const sy = h * 0.56 + Math.sin(a * 1.3) * 16;
      lockerCtx.fillStyle = profile.trail === 'rainbow'
        ? `hsl(${(t * 140 + i * 60) % 360}, 92%, 66%)`
        : profile.trail === 'flame' ? '#ff7b35'
          : profile.trail === 'bubbles' ? '#9be8ff'
            : profile.trail === 'petals' ? '#ffb8d1'
              : profile.trail === 'sparks' ? '#ffd166'
                : profile.trail === 'notes' ? '#7dd3fc'
                  : profile.trail === 'ribbon' ? `hsl(${(210 + Math.sin(t * 3 + i) * 50) % 360}, 96%, 76%)`
                    : '#ffe878';
      if (profile.trail === 'notes') {
        lockerCtx.font = '900 13px "Fredoka", system-ui, sans-serif';
        lockerCtx.textAlign = 'center';
        lockerCtx.fillText('♪', sx, sy + 4);
      } else {
        lockerCtx.beginPath(); lockerCtx.arc(sx, sy, 4.5, 0, Math.PI * 2); lockerCtx.fill();
      }
    }
  }
  const extraHop = Math.sin(lockerHop * Math.PI) * 28;
  const bob = Math.abs(Math.sin(t * 2.6)) * 12 + extraHop;
  drawCharacterBall(lockerCtx, {
    x: w / 2, y: h * 0.64, z: bob, radius: 30,
    color: profile.color, accent: profile.accent, hat: profile.hat,
    expression: lockerHop > 0.2 ? 'starry' : (bob > 9 ? 'win' : 'happy'),
    lookAngle: Math.sin(t * 1.2) * 0.4, time: t,
    hatTilt: Math.sin(lockerHop * Math.PI * 2) * 0.22,
  });

  // Render poke sparkles
  for (let i = lockerSparkles.length - 1; i >= 0; i--) {
    const sp = lockerSparkles[i];
    sp.life += dt;
    if (sp.life > 0.55) { lockerSparkles.splice(i, 1); continue; }
    sp.x += sp.vx * dt; sp.y += sp.vy * dt; sp.vy += 120 * dt;
    lockerCtx.save();
    lockerCtx.globalAlpha = 1 - sp.life / 0.55;
    lockerCtx.fillStyle = sp.col;
    lockerCtx.beginPath(); lockerCtx.arc(sp.x, sp.y, 4, 0, Math.PI * 2); lockerCtx.fill();
    lockerCtx.restore();
  }
}

function populateCourseSelects() {
  for (const selId of ['local-course', 'online-course']) {
    const sel = $(selId);
    sel.innerHTML = '';
    for (const c of COURSE_PRESETS) {
      const opt = document.createElement('option');
      opt.value = c.id;
      opt.textContent = c.label;
      sel.appendChild(opt);
    }
  }
}

// ----------------------------------------------------------------------------
// HUD & Power Bar Updates
// ----------------------------------------------------------------------------
function setShotPower(p, silent = false) {
  const fb = getFocusBall();
  if (p === 'sticky' && (!fb || fb.charges.sticky <= 0)) return;
  if (p === 'heavy' && (!fb || fb.charges.heavy <= 0)) return;
  shotPower = p;
  for (const btn of powerButtons) btn.classList.toggle('active', btn.dataset.power === p);
  if (!silent) sound.playModeSwitch(p);
  if (aim.active) { aim.mode = shotPower; refreshAimPreview(); }
}

function updateHUD() {
  const inPlay = appMode !== 'menu';
  hudTop.classList.toggle('hidden', !inPlay);
  playDock.classList.toggle('hidden', !inPlay || appMode === 'lab-edit' || replayState.active);
  editorDock.classList.toggle('hidden', appMode !== 'lab-edit');
  labBanner.classList.toggle('hidden', appMode !== 'lab-play');
  replayBanner.classList.toggle('hidden', !replayState.active);
  if (!inPlay) return;

  const theme = THEMES[activeLevel.theme || 'meadow'] || THEMES.meadow;
  sound.setWorldTheme(activeLevel.theme || 'meadow');
  const fb = getFocusBall();

  $('btn-hole-pill').title = appMode === 'solo' ? 'Open Adventure Map' : '';
  $('btn-hole-pill').style.cursor = appMode === 'solo' ? 'pointer' : 'default';

  if (appMode === 'solo') {
    $('hud-hole-num').textContent = `HOLE ${activeLevel.id}/${LEVELS.length}`;
    $('hud-hole-name').textContent = activeLevel.name;
    $('hud-theme-name').textContent = theme.name;
    $('hud-par').textContent = `PAR ${activeLevel.par}`;
  } else if (appMode === 'local') {
    $('hud-hole-num').textContent = `HOLE ${localMatch.holePos + 1}/${localMatch.holes.length}`;
    $('hud-hole-name').textContent = activeLevel.name;
    $('hud-theme-name').textContent = `Couch Party · ${fb.name}`;
    $('hud-par').textContent = `PAR ${activeLevel.par}`;
  } else if (appMode === 'online') {
    $('hud-hole-num').textContent = `HOLE ${online.holePos + 1}/${online.holes.length}`;
    $('hud-hole-name').textContent = activeLevel.name;
    $('hud-theme-name').textContent = `Room ${online.code}${online.chaos ? ' · 💥 CHAOS' : ''}`;
    $('hud-par').textContent = `PAR ${activeLevel.par}`;
  } else {
    $('hud-hole-num').textContent = appMode === 'lab-edit' ? 'EDIT' : 'TEST';
    $('hud-hole-name').textContent = activeLevel.name || 'Tinker Lab';
    $('hud-theme-name').textContent = appMode === 'lab-edit' ? `${theme.name} · Click to place` : theme.name;
    $('hud-par').textContent = 'SANDBOX';
  }

  $('hud-strokes').textContent = String(fb ? fb.strokes : 0);
  $('hud-strokes-label').textContent = appMode === 'local' ? `${fb.name.toUpperCase()}` : 'STROKES';
  $('hud-subtitle').textContent = activeLevel.subtitle || 'Drag anywhere to aim — release to shoot!';

  // Toggle Red/Blue pill
  const hasToggle =
    (activeLevel.bridges || []).some(b => b.channel === 'red' || b.channel === 'blue') ||
    (activeLevel.walls || []).some(w => w.channel === 'red' || w.channel === 'blue') ||
    (activeLevel.fans || []).some(f => f.channel) ||
    (activeLevel.conveyors || []).some(c => c.invertChannel) ||
    (activeLevel.turntables || []).some(t => t.invertChannel) ||
    (activeLevel.movers || []).some(m => m.invertChannel) ||
    (activeLevel.bumpers || []).some(b => b.kind === 'toggle') ||
    (activeLevel.plates || []).some(p => p.kind === 'toggle');
  const tPill = $('hud-toggle-pill');
  tPill.classList.toggle('hidden', !hasToggle);
  if (hasToggle) {
    const isBlue = world.toggle === 'blue';
    tPill.classList.toggle('is-blue', isBlue);
    tPill.classList.toggle('is-red', !isBlue);
    $('hud-toggle-text').textContent = isBlue ? 'BLUE △' : 'RED ○';
  }

  // Musical Chime Lock pill (appears automatically on holes with Gold Chime Bells!)
  const chimeProg = getChimeProgress(activeLevel, world, 'gold');
  const chPill = $('hud-chime-pill');
  if (chPill) {
    chPill.classList.toggle('hidden', chimeProg.total === 0 || appMode === 'lab-edit');
    if (chimeProg.total > 0) {
      $('hud-chimes').textContent = `${chimeProg.rung}/${chimeProg.total}`;
      chPill.classList.toggle('unlocked', chimeProg.unlocked);
    }
  }

  // Twin-Ball switcher pill (appears automatically after splitting at a Crystal Prism!)
  const mine = getOwnBalls();
  const twinPill = $('hud-twin-pill');
  twinPill.classList.toggle('hidden', mine.length < 2);
  if (mine.length >= 2) {
    const curTwin = mine[clamp(selectedTwinIdx, 0, mine.length - 1)];
    $('hud-twin-text').textContent = `Twin ${curTwin.twinLabel || 'A'}`;
  }

  // Star Coin pill
  const totalCoins = (activeLevel.coins || []).length;
  const cPill = $('hud-coin-pill');
  cPill.classList.toggle('hidden', totalCoins === 0 || appMode === 'lab-edit');
  if (totalCoins > 0) {
    const got = Object.keys(world.collectedCoins).length;
    $('hud-coins').textContent = `${got}/${totalCoins}`;
  }

  // PB Ghost toggle (only in Solo when a PB tape exists for this hole!)
  const hasPb = appMode === 'solo' && Array.isArray(pbTapes[activeLevel.id]) && pbTapes[activeLevel.id].length > 5;
  const pbBtn = $('btn-pb-ghost');
  pbBtn.classList.toggle('hidden', !hasPb);
  pbBtn.classList.toggle('pb-active', hasPb && showPbGhost);

  // Power bar charges
  const stickyC = fb ? fb.charges.sticky : 0;
  const heavyC = fb ? fb.charges.heavy : 0;
  $('charge-sticky').textContent = String(stickyC);
  $('charge-heavy').textContent = String(heavyC);
  for (const btn of powerButtons) {
    if (btn.dataset.power === 'sticky') btn.disabled = stickyC <= 0;
    if (btn.dataset.power === 'heavy') btn.disabled = heavyC <= 0;
  }
  if ((shotPower === 'sticky' && stickyC <= 0) || (shotPower === 'heavy' && heavyC <= 0)) {
    setShotPower('putt', true);
  }

  const isParty = appMode === 'local' || appMode === 'online';
  $('btn-undo').classList.toggle('hidden', isParty);
  $('btn-reset').classList.toggle('hidden', isParty);
  $('btn-giveup').classList.toggle('hidden', appMode !== 'online');
  emoteBar.classList.toggle('hidden', !isParty);
  partyStrip.classList.toggle('hidden', !isParty);
  if (isParty) updatePartyStrip();
}

function updatePartyStrip() {
  partyStrip.innerHTML = '';
  if (appMode === 'local') {
    const seen = new Set();
    world.balls.forEach((b) => {
      const owner = b.ownerId || b.id;
      if (seen.has(owner)) return;
      seen.add(owner);
      const idx = Number(owner.replace('lp', '')) || 0;
      const row = document.createElement('div');
      row.className = 'party-row' + (idx === localMatch.turnIdx ? ' active-turn' : '') + (b.inCup ? ' done' : '');
      const coinTag = b.coinsCollected > 0 ? ` ⭐-${b.coinsCollected}` : '';
      row.innerHTML = `
        <span class="party-dot" style="background:${b.color}"></span>
        <span class="party-name">${b.isBot ? '🤖 ' : ''}${escapeHtml(b.name)}</span>
        <span class="party-score">${b.inCup ? `✓ ${b.strokes}` : b.strokes}${coinTag}</span>
      `;
      partyStrip.appendChild(row);
    });
  } else if (appMode === 'online') {
    for (const p of online.players) {
      const isMe = p.id === net.id;
      const g = online.ghosts.get(p.id);
      const strokes = isMe ? world.balls[0].strokes : (g ? g.ball.strokes : 0);
      const coins = isMe ? world.balls[0].coinsCollected : (g ? (g.ball.coinsCollected || 0) : 0);
      const done = isMe ? online.sentFinish : p.finished;
      const canSpectate = online.sentFinish && !isMe && !done && g;
      const isSpec = online.spectateId === p.id;
      const row = document.createElement('div');
      row.className = 'party-row'
        + (isMe ? ' active-turn' : '')
        + (done ? ' done' : '')
        + (canSpectate ? ' clickable' : '')
        + (isSpec ? ' spectating' : '');
      if (canSpectate) {
        row.title = `Click to spectate ${p.name}!`;
        row.addEventListener('click', () => {
          online.spectateId = isSpec ? null : p.id;
          waitBanner.textContent = online.spectateId
            ? `👀 Spectating ${p.name} — click another player or drop emotes!`
            : `⛳ Finished! Click any golfer on the left to spectate them!`;
          updatePartyStrip();
        });
      }
      const coinTag = coins > 0 ? ` ⭐-${coins}` : '';
      row.innerHTML = `
        <span class="party-dot" style="background:${p.look.color}"></span>
        <span class="party-name">${p.isBot ? '🤖 ' : ''}${isSpec ? '👀 ' : ''}${escapeHtml(p.name)}${isMe ? ' (You)' : ''}</span>
        <span class="party-score">${done ? '✓' : strokes}${coinTag}</span>
      `;
      partyStrip.appendChild(row);
    }
  }
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// ----------------------------------------------------------------------------
// Game Mode Launchers & Instant Replay
// ----------------------------------------------------------------------------
function goToMainMenu() {
  if (appMode === 'online' || online.code) {
    net.leave();
    online.code = null;
    online.botSims.clear();
    clearRoomUrlParam();
  }
  stopInstantReplay(true);
  appMode = 'menu';
  activeLevel = LEVELS[0];
  world = createLevelState(activeLevel, [makePlayerFromProfile('p1')]);
  renderer.resetForLevel(activeLevel, world, false);
  sound.setWorldTheme('meadow');
  aim.active = false;
  clearTimer = 0;
  clearTriggered = false;
  timeScale = 1;
  online.hurryLeft = 0;
  hurryBanner.classList.add('hidden');
  hintToast.classList.add('hidden');
  waitBanner.classList.add('hidden');
  turnBanner.classList.add('hidden');
  hideAllModals();
  refreshLockerCosmeticChips();
  screenMenu.classList.remove('hidden');
  updateHUD();
}

function startSoloHole(idx) {
  stopInstantReplay(true);
  appMode = 'solo';
  currentLevelIdx = clamp(idx, 0, LEVELS.length - 1);
  activeLevel = LEVELS[currentLevelIdx];
  world = createLevelState(activeLevel, [makePlayerFromProfile('p1')]);
  selectedTwinIdx = 0;
  runTape = [];
  runTapeAcc = 0;
  pbPlayIdx = 0;
  pbPlayAcc = 0;
  timeScale = 1;
  renderer.resetForLevel(activeLevel, world, true);
  aim.active = false;
  clearTimer = 0;
  clearTriggered = false;
  setShotPower('putt', true);
  hideAllModals();
  hintToast.classList.add('hidden');
  waitBanner.classList.add('hidden');
  hurryBanner.classList.add('hidden');
  canvas.style.cursor = 'crosshair';
  updateHUD();
}

function resetSoloHole() {
  if (appMode !== 'solo' && appMode !== 'lab-play') return;
  stopInstantReplay(true);
  world = createLevelState(activeLevel, [makePlayerFromProfile('p1')]);
  selectedTwinIdx = 0;
  runTape = [];
  runTapeAcc = 0;
  pbPlayIdx = 0;
  pbPlayAcc = 0;
  timeScale = 1;
  renderer.resetForLevel(activeLevel, world, false);
  aim.active = false;
  clearTimer = 0;
  clearTriggered = false;
  setShotPower('putt', true);
  modalClear.classList.add('hidden');
  updateHUD();
}

function undoSoloShot() {
  if (appMode !== 'solo' && appMode !== 'lab-play') return;
  const mine = getOwnBalls();
  if (mine.some(b => b.inCup) || world.history.length === 0) return;
  const snap = world.history.pop();
  const target = world.balls.find(b => b.id === snap.ballId) || world.balls[0];
  restoreBallSnapshot(world, target, snap, true);
  for (const b of getOwnBalls()) b.strokes = Math.max(0, b.strokes - 1);
  selectedTwinIdx = 0;
  target.currentTrail = [];
  aim.active = false;
  updateHUD();
}

function startInstantReplay() {
  if (runTape.length < 4) { showToast('No shot recorded yet!'); return; }
  modalClear.classList.add('hidden');
  replayState.active = true;
  replayState.frames = runTape.slice();
  replayState.idx = 0;
  replayState.acc = 0;
  renderer.resetForLevel(activeLevel, world, false);
  updateHUD();
}

function stopInstantReplay(silent = false) {
  if (!replayState.active) return;
  replayState.active = false;
  renderer.slowMoVisual = 0;
  if (!silent) {
    modalClear.classList.remove('hidden');
    updateHUD();
  }
}

// ----------------------------------------------------------------------------
// Adventure Map (9 Worlds / 27 Holes!) & Solo Clear Card + Prestige Unlocks
// ----------------------------------------------------------------------------
function openAdventureMap() {
  const container = $('world-list');
  container.innerHTML = '';

  let totalStars = 0;
  const maxStars = LEVELS.length * 3;

  for (const w of WORLDS) {
    const block = document.createElement('div');
    block.className = 'world-block';
    block.style.setProperty('--world-color', w.color || '#46b966');
    const wMax = w.holes.length * 3;
    const wStars = w.holes.reduce((sum, hid) => sum + ((progress[hid] && progress[hid].stars) || 0), 0);
    totalStars += wStars;
    const pct = wMax > 0 ? Math.round((wStars / wMax) * 100) : 0;

    block.innerHTML = `
      <div class="world-title">
        <span>${w.icon} World ${w.id} — ${w.name}</span>
        <span>⭐ ${wStars}/${wMax}</span>
      </div>
      <div class="world-bar"><div class="world-bar-fill" style="width:${pct}%"></div></div>
      <div class="hole-grid"></div>
    `;
    const grid = block.querySelector('.hole-grid');
    for (const hid of w.holes) {
      const idx = LEVELS.findIndex(l => l.id === hid);
      const lvl = LEVELS[idx];
      if (!lvl) continue;
      const p = progress[hid];
      const starsStr = p ? ('★'.repeat(p.stars) + '☆'.repeat(3 - p.stars)) : '☆☆☆';
      const totalC = (lvl.coins || []).length;
      const gotC = (p && p.coins) || 0;
      const coinBadge = totalC > 0
        ? `<span class="hole-coin-badge${gotC >= totalC ? ' got' : ''}">🪙 ${Math.min(gotC, totalC)}/${totalC}</span>`
        : '';
      const tile = document.createElement('button');
      tile.className = 'hole-tile' + (appMode === 'solo' && idx === currentLevelIdx ? ' current' : '');
      tile.innerHTML = `
        <div class="hole-tile-top"><span>HOLE ${lvl.id}</span><span>${starsStr}</span></div>
        <div class="hole-tile-name">${lvl.name}</div>
        <div class="hole-tile-meta"><span>Par ${lvl.par}</span>${coinBadge}<span>${p ? `Best ${p.best}` : 'Play'}</span></div>
      `;
      tile.addEventListener('click', () => startSoloHole(idx));
      grid.appendChild(tile);
    }
    container.appendChild(block);
  }

  $('map-total-summary').textContent = `Total Stars: ⭐ ${totalStars} / ${maxStars} across ${WORLDS.length} Worlds — jump into any hole!`;
  hideAllModals();
  modalMap.classList.remove('hidden');
}

function showSoloClearCard() {
  hintToast.classList.add('hidden');
  turnBanner.classList.add('hidden');
  const b = getOwnBalls()[0] || world.balls[0];
  const strokes = b.strokes;
  const par = activeLevel.par || 3;
  const totalCoins = (activeLevel.coins || []).length;
  const gotCoins = Object.keys(world.collectedCoins).length;

  let stars = 1;
  if (strokes <= par) stars = 2;
  if (strokes <= par && (totalCoins === 0 || gotCoins >= totalCoins)) stars = 3;

  if (appMode === 'solo') {
    const starsBefore = getTotalStars();
    const prev = progress[activeLevel.id];
    const isNewBest = !prev || strokes < prev.best;
    progress[activeLevel.id] = {
      best: prev ? Math.min(prev.best, strokes) : strokes,
      stars: prev ? Math.max(prev.stars, stars) : stars,
      coins: prev ? Math.max(prev.coins, gotCoins) : gotCoins,
    };
    saveJSON(SAVE_KEY, progress);
    const starsAfter = getTotalStars();
    // Celebratory Prestige Cosmetic Unlocks at 30★ & 50★!
    if (starsBefore < 30 && starsAfter >= 30) {
      sound.playUnlockFanfare();
      showToast('🏆 UNLOCKED! Master Trophy Hat in Golfer Locker (30★)!', 4.2);
      refreshLockerCosmeticChips();
    } else if (starsBefore < 50 && starsAfter >= 50) {
      sound.playUnlockFanfare();
      showToast('✨ UNLOCKED! Starlight Ribbon Trail in Golfer Locker (50★)!', 4.2);
      refreshLockerCosmeticChips();
    }
    // Save compact PB Ghost Tape on new personal best!
    if (isNewBest && runTape.length > 4) {
      pbTapes[activeLevel.id] = runTape.slice(0, 420).map(f => [Math.round(f.x), Math.round(f.y), Math.round(f.z || 0)]);
      saveJSON(PB_TAPE_KEY, pbTapes);
    }
  }

  const diff = strokes - par;
  const rank = strokes === 1 ? 'HOLE IN ONE!!' : diff <= -2 ? 'EAGLE!' : diff === -1 ? 'BIRDIE!' : diff === 0 ? 'PAR!' : diff === 1 ? 'BOGEY' : 'CLEARED!';
  const note = stars === 3
    ? 'Perfect 3-star mastery!'
    : stars === 2 && totalCoins > 0
      ? 'Great Par! Grab the Star Coin for ★★★!'
      : strokes > par
        ? 'Hole cleared — try a sharper bank or power line for Par!'
        : 'Awesome finish!';

  $('clear-stars').textContent = '⭐'.repeat(stars) + '☆'.repeat(3 - stars);
  $('clear-rank').textContent = rank;
  $('clear-hole-title').textContent = appMode === 'solo'
    ? `Hole ${activeLevel.id} — ${activeLevel.name}`
    : (activeLevel.name || 'Tinker Lab Creation');
  $('clear-strokes').textContent = String(strokes);
  $('clear-par').textContent = appMode === 'solo' ? String(par) : '—';
  $('clear-coins').textContent = totalCoins ? `${gotCoins}/${totalCoins}` : '—';
  $('clear-note').textContent = note;
  $('btn-clear-watch').classList.toggle('hidden', runTape.length < 4);

  const btnNext = $('btn-clear-next');
  if (appMode === 'lab-play') btnNext.textContent = '✎ Back to Edit';
  else if (currentLevelIdx === LEVELS.length - 1) btnNext.textContent = '🗺️ Adventure Map';
  else btnNext.textContent = `Hole ${currentLevelIdx + 2} →`;

  modalClear.classList.remove('hidden');
}

// ----------------------------------------------------------------------------
// COUCH PARTY (Local 1–4P + Bots + Star Coin -1 Bonus + Shared Board!)
// ----------------------------------------------------------------------------
function ensureDistinctLocalColors() {
  const used = new Set();
  for (const s of localSlots) {
    if (used.has(s.color)) {
      const free = BALL_COLORS.find(c => !used.has(c.color));
      if (free) { s.color = free.color; s.accent = free.accent; }
    }
    used.add(s.color);
  }
}

function renderLocalSlots() {
  ensureDistinctLocalColors();
  const box = $('local-slots');
  box.innerHTML = '';
  localSlots.forEach((slot, idx) => {
    const row = document.createElement('div');
    row.className = 'slot-row';
    row.innerHTML = `
      <span class="party-dot" style="background:${slot.color};width:18px;height:18px;cursor:pointer" title="Cycle color"></span>
      <input value="${escapeHtml(slot.name)}" maxlength="14" />
      <span class="slot-badge" style="cursor:pointer" title="Cycle hat">${HATS.find(h => h.id === slot.hat)?.icon || '⚪'}</span>
      <span class="slot-badge">${slot.isBot ? '🤖 BOT' : '👤 P' + (idx + 1)}</span>
      ${localSlots.length > 1 ? '<button class="toy-btn btn-coral btn-sm">✕</button>' : ''}
    `;
    row.querySelector('.party-dot').addEventListener('click', () => {
      const ci = (BALL_COLORS.findIndex(c => c.color === slot.color) + 1) % BALL_COLORS.length;
      slot.color = BALL_COLORS[ci].color; slot.accent = BALL_COLORS[ci].accent;
      renderLocalSlots();
    });
    row.querySelector('input').addEventListener('input', (e) => { slot.name = e.target.value.trim() || `Player ${idx + 1}`; });
    row.querySelectorAll('.slot-badge')[0].addEventListener('click', () => {
      const hi = (HATS.findIndex(h => h.id === slot.hat) + 1) % HATS.length;
      slot.hat = HATS[hi].id;
      renderLocalSlots();
    });
    const del = row.querySelector('button');
    if (del) del.addEventListener('click', () => { localSlots.splice(idx, 1); renderLocalSlots(); });
    box.appendChild(row);
  });
  $('btn-local-add').disabled = localSlots.length >= 4;
  $('btn-local-bot').disabled = localSlots.length >= 4;
}

function startLocalParty() {
  const preset = COURSE_PRESETS.find(c => c.id === $('local-course').value) || COURSE_PRESETS[0];
  localMatch.holes = [...preset.holes];
  localMatch.holePos = 0;
  localMatch.scores = localSlots.map(() => []);
  localMatch.collide = $('local-collide').checked;
  appMode = 'local';
  hideAllModals();
  loadLocalHole(0);
}

function loadLocalHole(pos) {
  localMatch.holePos = pos;
  localMatch.turnIdx = 0;
  localMatch.waitingForStop = false;
  localMatch.botThinkTimer = 0;
  selectedTwinIdx = 0;
  const hRef = localMatch.holes[pos];
  activeLevel = hRef === 'custom' ? editor.level : LEVELS[hRef];
  const players = localSlots.map((s, i) => ({ id: `lp${i}`, ownerId: `lp${i}`, ...s }));
  world = createLevelState(activeLevel, players);
  world.ballCollisions = localMatch.collide;
  renderer.resetForLevel(activeLevel, world, true);
  aim.active = false;
  setShotPower('putt', true);
  hintToast.classList.add('hidden');
  waitBanner.classList.add('hidden');
  hurryBanner.classList.add('hidden');
  announceLocalTurn();
  updateHUD();
}

function isLocalPlayerFinished(idx) {
  const owner = `lp${idx}`;
  return world.balls.some(b => (b.ownerId || b.id) === owner && b.inCup);
}

function announceLocalTurn() {
  selectedTwinIdx = 0;
  const b = getFocusBall();
  if (!b) return;
  setShotPower('putt', true);
  showTurnBanner(`${b.isBot ? '🤖' : '⛳'} ${b.name}'s Turn!`, 1.4);
  if (b.isBot) localMatch.botThinkTimer = 0.7;
}

function advanceLocalTurn() {
  const maxStrokes = (activeLevel.par || 3) + 5;
  for (let idx = 0; idx < localSlots.length; idx++) {
    const owner = `lp${idx}`;
    const pBalls = world.balls.filter(b => (b.ownerId || b.id) === owner);
    if (!pBalls.some(b => b.inCup) && pBalls[0] && pBalls[0].strokes >= maxStrokes) {
      pBalls[0].inCup = true;
      pBalls[0].cupProgress = 1;
    }
  }
  if (localSlots.every((_, i) => isLocalPlayerFinished(i))) {
    localSlots.forEach((_, idx) => {
      const owner = `lp${idx}`;
      const pBalls = world.balls.filter(b => (b.ownerId || b.id) === owner);
      const raw = pBalls[0] ? pBalls[0].strokes : maxStrokes;
      const coins = pBalls.reduce((s, b) => s + (b.coinsCollected || 0), 0);
      localMatch.scores[idx][localMatch.holePos] = Math.max(1, raw - coins);
    });
    const isFinal = localMatch.holePos >= localMatch.holes.length - 1;
    showPartyScoreboard(
      isFinal ? '🏆 Couch Party Final!' : `Hole ${localMatch.holePos + 1} Complete!`,
      localSlots.map((s, i) => ({ id: `lp${i}`, name: s.name, color: s.color, scores: localMatch.scores[i] })),
      localMatch.holes,
      isFinal,
      () => { hideAllModals(); loadLocalHole(localMatch.holePos + 1); },
      () => { hideAllModals(); modalLocal.classList.remove('hidden'); renderLocalSlots(); }
    );
    return;
  }

  const n = localSlots.length;
  for (let step = 1; step <= n; step++) {
    const cand = (localMatch.turnIdx + step) % n;
    if (!isLocalPlayerFinished(cand)) { localMatch.turnIdx = cand; break; }
  }
  announceLocalTurn();
  updateHUD();
}

// ----------------------------------------------------------------------------
// ONLINE PARTY (Chaos Mode, Hurry-Up Timer, Live Spectate, Bots, Custom Holes!)
// ----------------------------------------------------------------------------
function syncOnlineLook() {
  if (net.connected && online.code) {
    net.send({
      t: 'look',
      name: profile.name,
      look: { color: profile.color, accent: profile.accent, hat: profile.hat, trail: profile.trail },
    });
  }
}

function showOnlineError(msg) {
  const err = $('online-error');
  err.textContent = msg;
  err.classList.remove('hidden');
}

function openOnlineModal(prefillCode = '') {
  hideAllModals();
  modalOnline.classList.remove('hidden');
  $('online-error').classList.add('hidden');
  $('online-entry').classList.toggle('hidden', !!online.code);
  $('online-lobby').classList.toggle('hidden', !online.code);
  if (prefillCode) $('input-room').value = prefillCode.toUpperCase();
}

async function connectAndSend(payload) {
  $('online-error').classList.add('hidden');
  try {
    await net.connect();
    net.send(payload);
  } catch {
    showOnlineError('Could not reach the party server. Start it with "node server.mjs"!');
  }
}

function renderOnlineLobby() {
  $('online-entry').classList.add('hidden');
  $('online-lobby').classList.remove('hidden');
  $('room-code').textContent = online.code || '----';
  const isHost = online.hostId === net.id;
  $('online-course').value = online.course || 'quick';
  $('online-course').disabled = !isHost;
  $('online-chaos').checked = !!online.chaos;
  $('online-chaos').disabled = !isHost;
  $('btn-online-start').classList.toggle('hidden', !isHost);
  $('btn-online-addbot').classList.toggle('hidden', !isHost);
  $('btn-online-addbot').disabled = online.players.length >= 8;
  $('online-host-note').textContent = isHost
    ? (online.chaos ? '💥 Chaos ON: switches, crates & ball bumps sync live!' : 'You are host — add bots, pick a course, and tee off!')
    : (online.chaos ? '💥 Chaos Mode enabled by host! Waiting to tee off...' : 'Waiting for host to tee off...');

  const box = $('online-slots');
  box.innerHTML = '';
  for (const p of online.players) {
    const row = document.createElement('div');
    row.className = 'slot-row';
    const hatIco = HATS.find(h => h.id === p.look.hat)?.icon || '⚪';
    row.innerHTML = `
      <span class="party-dot" style="background:${p.look.color};width:18px;height:18px"></span>
      <span style="flex:1">${p.isBot ? '🤖 ' : ''}${escapeHtml(p.name)}${p.id === net.id ? ' (You)' : ''}</span>
      <span class="slot-badge">${hatIco}</span>
      ${p.host ? '<span class="slot-badge">👑 HOST</span>' : ''}
      ${p.isBot && isHost ? '<button class="toy-btn btn-coral btn-sm">✕</button>' : ''}
    `;
    const del = row.querySelector('button');
    if (del) del.addEventListener('click', () => net.send({ t: 'removeBot', botId: p.id }));
    box.appendChild(row);
  }
}

function loadOnlineHole(pos) {
  online.holePos = pos;
  online.sentFinish = false;
  online.posSendAcc = 0;
  online.nextHoleTimer = 0;
  online.pendingNextHole = null;
  online.hurryLeft = 0;
  online.lastHurryTick = 99;
  online.spectateId = null;
  online.bumpCooldowns = {};
  selectedTwinIdx = 0;
  for (const p of online.players) p.finished = false;

  const hRef = online.holes[pos];
  activeLevel = hRef === 'custom' && online.customLevel ? online.customLevel : LEVELS[hRef];
  const myPlayer = makePlayerFromProfile(net.id || 'me');
  world = createLevelState(activeLevel, [myPlayer]);
  world.ballCollisions = false;

  // Rebuild remote ghost balls (both humans & bots!)
  online.ghosts.clear();
  online.botSims.clear();
  const isHost = online.hostId === net.id;

  for (const p of online.players) {
    if (p.id === net.id) continue;
    const gb = createBall(activeLevel, p.id, {
      ownerId: p.id, name: p.name, color: p.look.color, accent: p.look.accent,
      hat: p.look.hat, trail: p.look.trail, isBot: !!p.isBot,
    });
    gb.ghost = true;
    world.balls.push(gb);
    online.ghosts.set(p.id, { ball: gb, tx: gb.x, ty: gb.y, tz: 0 });

    // Host simulates every Online AI Bot locally and relays its live state to everyone!
    if (p.isBot && isHost) {
      const bw = createLevelState(activeLevel, [{
        id: p.id, ownerId: p.id, name: p.name, color: p.look.color,
        accent: p.look.accent, hat: p.look.hat, trail: p.look.trail, isBot: true,
      }]);
      online.botSims.set(p.id, { world: bw, thinkTimer: 1.0 + Math.random() * 0.9, finished: false, posAcc: 0 });
    }
  }

  renderer.resetForLevel(activeLevel, world, true);
  aim.active = false;
  setShotPower('putt', true);
  hideAllModals();
  hintToast.classList.add('hidden');
  waitBanner.classList.add('hidden');
  hurryBanner.classList.add('hidden');
  showTurnBanner(`⛳ Hole ${pos + 1}: ${activeLevel.name}${online.chaos ? ' 💥' : ''}!`, 1.6);
  updateHUD();
}

function finishMyOnlineHole(capped = false) {
  if (appMode !== 'online' || online.sentFinish) return;
  online.sentFinish = true;
  const mine = getOwnBalls();
  const me = mine[0] || world.balls[0];
  const strokes = capped ? (activeLevel.par || 3) + 5 : Math.max(1, me.strokes);
  const coins = mine.reduce((s, b) => s + (b.coinsCollected || 0), 0);
  me.strokes = strokes;
  me.inCup = true;
  me.cupProgress = 1;
  net.send({ t: 'holed', hole: online.holePos, strokes, coins, capped });

  const waiting = online.players.filter(p => p.id !== net.id && !p.finished).length;
  if (waiting > 0) {
    waitBanner.textContent = `⛳ Holed in ${strokes}${coins ? ` (⭐ -${coins} bonus!)` : ''}! Click any golfer on the left to spectate!`;
    waitBanner.classList.remove('hidden');
  }
  updatePartyStrip();
}

function stepOnlineHostBots(dt) {
  if (online.hostId !== net.id || online.botSims.size === 0) return;
  for (const [botId, sim] of online.botSims.entries()) {
    const bw = sim.world;
    const bb = bw.balls[0];
    const g = online.ghosts.get(botId);

    // Sync Chaos Mode shared toggle/gears/crates/pucks/chimes into bot's world too!
    if (online.chaos) {
      bw.toggle = world.toggle;
      bw.gearStates = { ...world.gearStates };
      bw.brokenCrates = { ...world.brokenCrates };
      bw.rungChimes = { ...(world.rungChimes || {}) };
      bw.unlockedChimes = { ...(world.unlockedChimes || {}) };
    }

    const evs = stepPhysics(activeLevel, bw, false);

    // Bot inside sweeping cannon: fire when lined up!
    if (bb.inCannon !== null) {
      const c = activeLevel.cannons[bb.inCannon];
      const targetA = clamp(Math.atan2(activeLevel.cup.y - c.y, activeLevel.cup.x - c.x), c.minAngle, c.maxAngle);
      if (Math.abs(getCannonAngle(c, bw.simTime) - targetA) < 0.09) {
        fireCannon(activeLevel, bw, bb, targetA);
      }
    }

    // Update host's own ghost display for this bot
    if (g) {
      g.tx = bb.x; g.ty = bb.y; g.tz = bb.z;
      g.ball.layer = bb.layer; g.ball.moving = bb.moving;
      g.ball.inCup = bb.inCup; g.ball.inWater = bb.inWater;
      g.ball.strokes = bb.strokes; g.ball.coinsCollected = bb.coinsCollected;
      g.ball.lookAngle = bb.lookAngle; g.ball.activePower = bb.activePower;
    }

    // Relay bot pos at 15Hz to other human clients
    sim.posAcc += dt;
    if (sim.posAcc >= 0.066) {
      sim.posAcc = 0;
      net.send({
        t: 'pos', botId, h: online.holePos,
        x: Math.round(bb.x * 10) / 10, y: Math.round(bb.y * 10) / 10, z: Math.round(bb.z * 10) / 10,
        l: bb.layer, mv: bb.moving, c: bb.inCup, w: bb.inWater, p: bb.activePower,
        a: Math.round(bb.lookAngle * 100) / 100, s: bb.strokes, cn: bb.coinsCollected,
      });
    }

    // Bot finishes hole
    if (!sim.finished && (bb.inCup || (!bb.moving && !bb.inWater && bb.strokes >= (activeLevel.par || 3) + 5))) {
      sim.finished = true;
      const capped = !bb.inCup;
      net.send({ t: 'holed', botId, hole: online.holePos, strokes: Math.max(1, bb.strokes), coins: bb.coinsCollected || 0, capped });
      if (!capped) net.send({ t: 'emote', botId, e: bb.strokes <= activeLevel.par ? '🎉' : '👍' });
    }

    // Bot thinks & takes next shot!
    if (!sim.finished && !bb.moving && !bb.inWater && !bb.inCup && bb.inCannon === null) {
      sim.thinkTimer -= dt;
      if (sim.thinkTimer <= 0) {
        const shot = computeBotShot(activeLevel, bw, bb);
        launchBall(activeLevel, bw, shot.angle, shot.power, shot.mode, true, bb);
        sim.thinkTimer = 1.1 + Math.random() * 0.7;
      }
    }

    if (evs.some(e => e.type === 'water')) {
      net.send({ t: 'emote', botId, e: '😱' });
    }
  }
}

net.on((m) => {
  if (m.t === 'error') {
    showOnlineError(m.reason);
    sound.playLipOut();
  } else if (m.t === 'welcome') {
    online.code = m.code;
    const url = new URL(location.href);
    url.searchParams.set('room', m.code);
    url.searchParams.delete('custom');
    history.replaceState(null, '', url.toString());
  } else if (m.t === 'lobby') {
    online.code = m.code;
    online.hostId = m.hostId;
    online.players = m.players;
    online.course = m.settings?.course || 'quick';
    online.chaos = !!m.settings?.chaos;
    if (m.state === 'lobby') {
      if (appMode !== 'online') openOnlineModal();
      renderOnlineLobby();
    } else if (appMode === 'online') {
      updatePartyStrip();
    }
  } else if (m.t === 'start') {
    online.holes = m.holes;
    online.customLevel = m.customLevel || null;
    online.chaos = !!m.settings?.chaos;
    online.players = m.players;
    appMode = 'online';
    loadOnlineHole(0);
  } else if (m.t === 'pos') {
    if (appMode !== 'online' || m.h !== online.holePos) return;
    const g = online.ghosts.get(m.id);
    if (!g) return;
    g.tx = m.x; g.ty = m.y; g.tz = m.z;
    g.ball.layer = m.l ? 1 : 0;
    g.ball.moving = !!m.mv;
    g.ball.inCup = !!m.c;
    g.ball.inWater = !!m.w;
    g.ball.activePower = m.p || 'putt';
    g.ball.lookAngle = m.a || 0;
    g.ball.coinsCollected = m.cn || 0;
    if (g.ball.strokes !== m.s) {
      g.ball.strokes = m.s;
      updatePartyStrip();
    }
    // Optional Remote Twin B Ghost Ball on Split Prism holes!
    if (m.tw && typeof m.tw === 'object') {
      if (!g.twinBall) {
        const tb = createBall(activeLevel, `${m.id}_twinB`, {
          ownerId: m.id, twinOf: m.id, twinLabel: 'B',
          name: g.ball.name, color: g.ball.color, accent: g.ball.accent,
          hat: g.ball.hat, trail: g.ball.trail, isBot: g.ball.isBot,
        });
        tb.ghost = true;
        tb.x = m.tw.x; tb.y = m.tw.y; tb.z = m.tw.z || 0;
        world.balls.push(tb);
        g.twinBall = tb;
      }
      g.twTx = m.tw.x; g.twTy = m.tw.y; g.twTz = m.tw.z || 0;
      g.twinBall.layer = m.tw.l ? 1 : 0;
      g.twinBall.moving = !!m.tw.mv;
      g.twinBall.inCup = !!m.tw.c;
      g.twinBall.inWater = !!m.tw.w;
      g.twinBall.activePower = m.tw.p || 'putt';
      g.twinBall.lookAngle = m.tw.a || 0;
    } else if (g.twinBall) {
      world.balls = world.balls.filter(b => b !== g.twinBall);
      g.twinBall = null;
    }
  } else if (m.t === 'world') {
    // Chaos Mode live shared contraption update from another player!
    if (appMode !== 'online' || m.hole !== online.holePos) return;
    if (m.kind === 'toggle' && (m.to === 'red' || m.to === 'blue')) {
      world.toggle = m.to;
      sound.playToggle(m.to);
      renderer.circuitFlash.toggle = 1.0;
      renderer.addShake(2.8);
      renderer.addCallout(m.x || BOARD_W / 2, (m.y || 240) - 24, `${m.fromName} FLIPPED ${m.to.toUpperCase()}!`, '#ffe082', '#382c24');
      updateHUD();
    } else if (m.kind === 'gear' && m.group !== undefined) {
      world.gearStates[String(m.group)] = m.value ? 1 : 0;
      sound.playGear();
      renderer.circuitFlash.gear = 1.0;
      renderer.addCallout(m.x || BOARD_W / 2, (m.y || 240) - 24, `${m.fromName} SHIFTED GEARS!`, '#fff0a8', '#5e3c0e');
    } else if (m.kind === 'crate' && m.crateId !== undefined && !world.brokenCrates[m.crateId]) {
      world.brokenCrates[m.crateId] = true;
      sound.playCrateSmash();
      renderer.handlePhysicsEvents([{ type: 'crate_smash', id: m.crateId, x: m.x, y: m.y }], world, activeLevel);
    } else if (m.kind === 'puck' && world.pucks && world.pucks[m.puckId]) {
      const pk = world.pucks[m.puckId];
      pk.x = m.x; pk.y = m.y; pk.layer = m.layer ? 1 : 0; pk.z = 0; pk.vz = 0;
      if (m.phase === 'hit') {
        pk.vx = m.vx || 0; pk.vy = m.vy || 0; pk.moving = true; pk.shotTime = 0;
        sound.playPuckHit(hypot(pk.vx, pk.vy), false);
        renderer.spawnRipple(pk.x, pk.y, '#ffe082', 32);
      } else if (m.phase === 'respawn') {
        pk.vx = 0; pk.vy = 0; pk.moving = false;
        sound.playPuckRespawn(m.reason || 'recall');
        renderer.handlePhysicsEvents([{ type: 'puck_respawn', id: m.puckId, x: pk.x, y: pk.y, reason: m.reason || 'recall' }], world, activeLevel);
      } else {
        // Authoritative resting settle position — zero drift!
        pk.vx = 0; pk.vy = 0; pk.moving = false;
      }
    } else if (m.kind === 'chime' && m.chimeId !== undefined) {
      if (!world.rungChimes) world.rungChimes = {};
      const wasRung = !!world.rungChimes[m.chimeId];
      world.rungChimes[m.chimeId] = true;
      recomputeUnlockedChimes(activeLevel, world);
      const prog = m.channel ? getChimeProgress(activeLevel, world, m.channel) : { rung: 0, total: 0, unlocked: false };
      if (!wasRung) {
        sound.playChimeRing(m.note || 0, prog.rung, prog.total, prog.unlocked);
        renderer.handlePhysicsEvents([{
          type: 'chime_ring', id: m.chimeId, channel: m.channel, note: m.note || 0,
          rung: prog.rung, total: prog.total, complete: prog.unlocked, x: m.x, y: m.y,
        }], world, activeLevel);
        updateHUD();
      }
    }
  } else if (m.t === 'bump') {
    // Chaos Mode incoming knockback impulse from a rival player!
    if (appMode !== 'online') return;
    if (m.targetId === net.id) {
      const me = world.balls[0];
      if (me && !me.inCup && !me.inWater) {
        me.vx = m.vx;
        me.vy = m.vy;
        me.moving = true;
        me.stuckToMover = null;
        me.expression = 'dizzy';
        me.exprTimer = 0.7;
        sound.playBallBump(hypot(m.vx, m.vy));
        renderer.addShake(m.heavy ? 7 : 4);
        renderer.spawnParticles(me.x, me.y, 12, '#ffe066', 60, 200, 4.5, 50);
        renderer.addCallout(me.x, me.y - 30, `BONKED BY ${m.fromName}! 💥`, '#ffd0d2', '#7a1f24');
      }
    } else if (online.botSims.has(m.targetId)) {
      const bb = online.botSims.get(m.targetId).world.balls[0];
      if (bb && !bb.inCup) { bb.vx = m.vx; bb.vy = m.vy; bb.moving = true; }
    }
  } else if (m.t === 'hurry') {
    if (appMode !== 'online') return;
    online.hurryLeft = m.seconds || 25;
    online.lastHurryTick = Math.ceil(online.hurryLeft);
    hurrySecEl.textContent = String(online.lastHurryTick);
    hurryBanner.classList.remove('hidden', 'urgent');
    showToast(`⏱️ ${m.firstName} holed out — ${online.lastHurryTick}s Hurry-Up!`, 2.5);
    sound.playHurryTick(false);
  } else if (m.t === 'finished') {
    const p = online.players.find(pl => pl.id === m.id);
    if (p) {
      p.finished = true;
      const bonus = m.coins > 0 ? ` (⭐-${m.coins})` : '';
      showToast(`⛳ ${p.name} finished in ${m.strokes}${bonus}!`);
    }
    if (online.spectateId === m.id) online.spectateId = null;
    updatePartyStrip();
  } else if (m.t === 'emote') {
    const bid = m.id === net.id ? world.balls[0]?.id : m.id;
    renderer.addEmote(bid, m.e);
    sound.playEmote();
  } else if (m.t === 'holeDone') {
    online.players = m.players;
    online.hurryLeft = 0;
    online.spectateId = null;
    hurryBanner.classList.add('hidden');
    waitBanner.classList.add('hidden');
    const isFinal = !!m.final;
    showPartyScoreboard(
      isFinal ? '🏆 Online Party Final!' : `Hole ${m.hole + 1} Complete!`,
      online.players.map(p => ({ id: p.id, name: p.name, color: p.look.color, scores: p.scores, isMe: p.id === net.id })),
      online.holes,
      isFinal,
      null,
      () => { if (online.hostId === net.id) net.send({ t: 'rematch' }); },
      isFinal ? (online.hostId === net.id ? '🔄 Rematch' : 'Waiting for host...') : 'Next hole starting...'
    );
    if (!isFinal && m.nextHole !== null) {
      online.pendingNextHole = m.nextHole;
      online.nextHoleTimer = 3.6;
    }
  } else if (m.t === 'rematch') {
    appMode = 'menu';
    openOnlineModal();
    renderOnlineLobby();
  } else if (m.t === 'left') {
    online.ghosts.delete(m.id);
    world.balls = world.balls.filter(b => b.id !== m.id && b.ownerId !== m.id);
    updatePartyStrip();
  } else if (m.t === 'disconnected') {
    online.code = null;
    online.botSims.clear();
    showToast('Disconnected from party server', 3);
    if (appMode === 'online') goToMainMenu();
  }
});

// ----------------------------------------------------------------------------
// Shared Party Scoreboard & Podium Modal
// ----------------------------------------------------------------------------
function showPartyScoreboard(title, players, holes, isFinal, onNext, onRematch, customBtnLabel = null) {
  $('scores-title').textContent = title;
  const ranked = [...players].map(p => ({
    ...p,
    total: p.scores.reduce((a, b) => a + (b || 0), 0),
  })).sort((a, b) => a.total - b.total);

  const pod = $('podium');
  pod.classList.toggle('hidden', !isFinal);
  if (isFinal) {
    const medals = ['🥇', '🥈', '🥉'];
    pod.innerHTML = ranked.slice(0, 3).map((p, idx) => `
      <div class="podium-col rank-${idx + 1}">
        <div class="podium-medal">${medals[idx]}</div>
        <div class="podium-name">${escapeHtml(p.name)}</div>
        <div class="podium-pts">${p.total} strokes</div>
      </div>
    `).join('');
  }

  const tbl = $('score-table');
  const parOf = (hRef) => (hRef === 'custom' ? (activeLevel.par || 3) : LEVELS[hRef].par);
  const headCols = holes.map((hi, idx) => `<th>H${idx + 1}<br><small>P${parOf(hi)}</small></th>`).join('');
  const rows = ranked.map((p, idx) => `
    <tr class="${p.isMe ? 'is-me' : ''}">
      <td>${idx + 1}. <span class="party-dot" style="display:inline-block;vertical-align:middle;background:${p.color};margin-right:5px"></span>${escapeHtml(p.name)}</td>
      ${holes.map((_, i) => `<td>${p.scores[i] ?? '·'}</td>`).join('')}
      <td><strong>${p.total}</strong></td>
    </tr>
  `).join('');
  tbl.innerHTML = `<thead><tr><th>Golfer</th>${headCols}<th>Total</th></tr></thead><tbody>${rows}</tbody>`;

  const totalPar = holes.reduce((s, hi) => s + parOf(hi), 0);
  const nextIdx = appMode === 'online' ? online.holePos + 1 : localMatch.holePos + 1;
  const nextH = holes[nextIdx];
  const nextName = nextH === 'custom' ? (activeLevel.name || 'Custom Hole') : (nextH !== undefined ? LEVELS[nextH]?.name : '');
  $('scores-note').textContent = isFinal
    ? `Course Par: ${totalPar} • Winner: ${ranked[0]?.name}! (Star Coins applied -1 bonus!)`
    : (nextName ? `Next up: ${nextName}` : '');

  const acts = $('scores-actions');
  acts.innerHTML = '';
  if (!isFinal && onNext) {
    const b = document.createElement('button');
    b.className = 'toy-btn btn-green btn-lg'; b.textContent = 'Next Hole →';
    b.addEventListener('click', onNext); acts.appendChild(b);
  } else if (!isFinal && customBtnLabel) {
    const sp = document.createElement('span'); sp.className = 'host-note'; sp.textContent = customBtnLabel; acts.appendChild(sp);
  } else if (isFinal) {
    if (onRematch && (!customBtnLabel || customBtnLabel !== 'Waiting for host...')) {
      const b = document.createElement('button');
      b.className = 'toy-btn btn-green btn-lg'; b.textContent = customBtnLabel || '🔄 Play Again';
      b.addEventListener('click', onRematch); acts.appendChild(b);
    } else if (customBtnLabel) {
      const sp = document.createElement('span'); sp.className = 'host-note'; sp.textContent = customBtnLabel; acts.appendChild(sp);
    }
    const home = document.createElement('button');
    home.className = 'toy-btn btn-cream btn-lg'; home.textContent = '🏠 Main Menu';
    home.addEventListener('click', goToMainMenu); acts.appendChild(home);
  }

  hideAllModals();
  modalScores.classList.remove('hidden');
}

// ----------------------------------------------------------------------------
// Tinker Lab Editor Wiring + Shareable URLs!
// ----------------------------------------------------------------------------
function buildEditorPalette() {
  editorToolsEl.innerHTML = '';
  for (const t of EDITOR_TOOLS) {
    const btn = document.createElement('button');
    btn.className = 'ed-tool-btn' + (editor.tool === t.id ? ' active' : '');
    btn.title = t.hint;
    btn.innerHTML = `<span class="ico">${t.icon}</span><span>${t.label}</span>`;
    btn.addEventListener('click', () => {
      editor.tool = t.id;
      editor.pendingPipeIn = null;
      editorToolsEl.querySelectorAll('.ed-tool-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    });
    editorToolsEl.appendChild(btn);
  }
}

function enterLabEdit() {
  stopInstantReplay(true);
  appMode = 'lab-edit';
  activeLevel = editor.level;
  world = createLevelState(activeLevel, [makePlayerFromProfile('p1')]);
  renderer.resetForLevel(activeLevel, world, false);
  aim.active = false;
  hideAllModals();
  hintToast.classList.add('hidden');
  waitBanner.classList.add('hidden');
  hurryBanner.classList.add('hidden');
  canvas.style.cursor = 'cell';
  updateHUD();
}

function enterLabPlay() {
  stopInstantReplay(true);
  appMode = 'lab-play';
  activeLevel = editor.level;
  world = createLevelState(activeLevel, [makePlayerFromProfile('p1')]);
  selectedTwinIdx = 0;
  runTape = [];
  runTapeAcc = 0;
  renderer.resetForLevel(activeLevel, world, false);
  aim.active = false;
  clearTimer = 0;
  clearTriggered = false;
  setShotPower('putt', true);
  hideAllModals();
  canvas.style.cursor = 'crosshair';
  updateHUD();
}

async function copyCustomHoleUrl() {
  const code = encodeCustomHole(editor.level);
  const url = `${location.origin}${location.pathname}?custom=${code}`;
  try {
    await navigator.clipboard.writeText(url);
    showToast('🔗 Copied shareable Tinker Lab hole link!', 2.8);
  } catch {
    showToast('Share URL ready in address bar!', 2.8);
    history.replaceState(null, '', `?custom=${code}`);
  }
}

// ----------------------------------------------------------------------------
// Aiming, Twin-Ball Click Select, Cannon Fire & Camera Pan/Zoom
// ----------------------------------------------------------------------------
function canLocalPlayerShoot() {
  if (isAnyModalOpen() || replayState.active || appMode === 'menu' || appMode === 'lab-edit') return false;
  const mine = getOwnBalls();
  if (mine.some(b => b.moving || b.inWater || b.inCup || b.inCannon !== null)) return false;
  if (world.pucks && world.pucks.some(p => p.moving && !p.onConveyor)) return false;
  const b = getFocusBall();
  if (!b || b.isBot) return false;
  if (appMode === 'local' && localMatch.waitingForStop) return false;
  if (appMode === 'online' && online.sentFinish) return false;
  return true;
}

function tryFireActiveCannon() {
  const mine = getOwnBalls();
  const loaded = mine.find(b => !b.isBot && b.inCannon !== null && b.inCannon !== undefined);
  if (!loaded) return false;
  const ev = fireCannon(activeLevel, world, loaded);
  if (ev) {
    renderer.handlePhysicsEvents([ev], world, activeLevel);
    sound.playCannonFire();
    triggerHitStop(0.032);
    return true;
  }
  return false;
}

function refreshAimPreview() {
  const dx = aim.startX - aim.curX;
  const dy = aim.startY - aim.curY;
  const dist = hypot(dx, dy);
  if (dist < MIN_DRAG_PX) { aim.power01 = 0; aim.preview = null; lastAimTickStep = 0; return; }
  aim.angle = Math.atan2(dy, dx);
  aim.power01 = clamp((dist - MIN_DRAG_PX) / (MAX_DRAG_PX - MIN_DRAG_PX), 0.04, 1);
  aim.mode = shotPower;
  const step = aim.power01 >= 0.96 ? 4 : aim.power01 >= 0.72 ? 3 : aim.power01 >= 0.48 ? 2 : aim.power01 >= 0.24 ? 1 : 0;
  if (step !== lastAimTickStep && step > 0) {
    lastAimTickStep = step;
    sound.playAimTick(step);
  }
  aim.preview = simulateAimPreview(activeLevel, world, aim.angle, aim.power01, shotPower, getFocusBall());
}

canvas.addEventListener('pointerdown', (e) => {
  if (isAnyModalOpen() || replayState.active || appMode === 'menu') return;
  sound.ensureContext();
  renderer.skipIntro();

  if (e.button === 1 || e.button === 2) {
    if (aim.active) { aim.active = false; return; }
    panDrag.active = true; panDrag.pointerId = e.pointerId;
    panDrag.lastX = e.clientX; panDrag.lastY = e.clientY;
    canvas.setPointerCapture(e.pointerId);
    return;
  }

  const pt = screenToBoard(e.clientX, e.clientY);
  if (appMode === 'lab-edit') {
    if (editor.placeAt(pt.x, pt.y)) {
      world = createLevelState(editor.level, [makePlayerFromProfile('p1')]);
      sound.playPutt(0.25);
    }
    return;
  }

  if (tryFireActiveCannon()) return;

  // Clicking directly on the OTHER Twin Ball switches selection immediately!
  let didTwinSwitch = false;
  const mine = getOwnBalls();
  if (mine.length >= 2 && canLocalPlayerShoot()) {
    for (let i = 0; i < mine.length; i++) {
      if (i !== selectedTwinIdx && hypot(pt.x - mine[i].x, pt.y - mine[i].y) <= BALL_RADIUS + 14) {
        switchTwinBall(i);
        didTwinSwitch = true;
        break;
      }
    }
  }

  if (!canLocalPlayerShoot()) {
    // Allow quick off-fairway diorama prop poke tracking without hijacking anything
    aim.active = false;
    aim.startX = e.clientX; aim.startY = e.clientY;
    aim.didTwinSwitch = didTwinSwitch;
    return;
  }

  aim.active = true; aim.pointerId = e.pointerId;
  aim.startX = e.clientX; aim.startY = e.clientY;
  aim.curX = e.clientX; aim.curY = e.clientY;
  aim.power01 = 0; aim.preview = null; aim.didTwinSwitch = didTwinSwitch;
  lastAimTickStep = 0;
  canvas.setPointerCapture(e.pointerId);
});

canvas.addEventListener('pointermove', (e) => {
  if (panDrag.active && e.pointerId === panDrag.pointerId) {
    renderer.cam.userPanX = clamp(renderer.cam.userPanX + (e.clientX - panDrag.lastX) / view.scale, -260, 260);
    renderer.cam.userPanY = clamp(renderer.cam.userPanY + (e.clientY - panDrag.lastY) / view.scale, -200, 200);
    panDrag.lastX = e.clientX; panDrag.lastY = e.clientY;
    return;
  }
  const pt = screenToBoard(e.clientX, e.clientY);
  if (appMode === 'lab-edit') { editor.hoverBoard = pt; return; }
  if (aim.active && e.pointerId === aim.pointerId) {
    aim.curX = e.clientX; aim.curY = e.clientY;
    refreshAimPreview();
  } else if (!isAnyModalOpen() && appMode !== 'menu') {
    renderer.hoverInfo = renderer.inspectAt(activeLevel, world, pt.x, pt.y);
  }
});

canvas.addEventListener('pointerup', (e) => {
  if (panDrag.active && e.pointerId === panDrag.pointerId) {
    panDrag.active = false;
    if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId);
    return;
  }
  const wasAim = aim.active && e.pointerId === aim.pointerId;
  const dragDist = hypot(e.clientX - aim.startX, e.clientY - aim.startY);
  const didTwin = aim.didTwinSwitch;
  if (wasAim) {
    aim.active = false;
    if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId);
  }

  // Tap-to-Play Off-Fairway Diorama Props! Strictly pointerup-only, < MIN_DRAG_PX,
  // never in cannon, no twin switch, strictly outside playable floors!
  if (e.button === 0 && dragDist < MIN_DRAG_PX && !didTwin && appMode !== 'lab-edit' && appMode !== 'menu' && !isAnyModalOpen()) {
    const mine = getOwnBalls();
    if (!mine.some(b => b.inCannon !== null && b.inCannon !== undefined)) {
      const pt = screenToBoard(e.clientX, e.clientY);
      const tapped = renderer.tapPropAt(activeLevel, pt.x, pt.y);
      if (tapped) {
        sound.playPropTap(tapped.type, tapped.idx);
        return;
      }
    }
  }

  if (!wasAim) return;

  if (aim.power01 > 0.03) {
    const b = getFocusBall();
    const launched = launchBall(activeLevel, world, aim.angle, aim.power01, shotPower, true, b);
    if (launched) {
      sound.playPutt(aim.power01, shotPower);
      if (shotPower === 'chip') renderer.addCallout(b.x, b.y - 24, 'CHIP!', '#fff5b8', '#6b470c', 0.9);
      else if (shotPower === 'sticky') renderer.addCallout(b.x, b.y - 24, 'HONEY!', '#ffe484', '#754608', 0.9);
      else if (shotPower === 'heavy') renderer.addCallout(b.x, b.y - 24, 'IRON!', '#dbe6f5', '#222d3b', 0.9);
      renderer.cam.userZoom = 1; renderer.cam.userPanX = 0; renderer.cam.userPanY = 0;
      if (appMode === 'local') localMatch.waitingForStop = true;
      if (shotPower === 'sticky' || shotPower === 'heavy') setShotPower('putt', true);
      updateHUD();
    }
  }
});

canvas.addEventListener('wheel', (e) => {
  if (isAnyModalOpen() || appMode === 'menu') return;
  e.preventDefault();
  renderer.cam.userZoom = clamp(renderer.cam.userZoom + (e.deltaY < 0 ? 0.1 : -0.1), 0.85, 1.85);
  if (renderer.cam.userZoom <= 1.02) { renderer.cam.userPanX = 0; renderer.cam.userPanY = 0; }
}, { passive: false });

canvas.addEventListener('contextmenu', (e) => { e.preventDefault(); aim.active = false; });

// ----------------------------------------------------------------------------
// UI Button & Keyboard Wiring
// ----------------------------------------------------------------------------
for (const btn of powerButtons) btn.addEventListener('click', () => setShotPower(btn.dataset.power));

for (const btn of document.querySelectorAll('.emote-btn')) {
  btn.addEventListener('click', () => {
    const emoji = btn.dataset.emote;
    const fb = appMode === 'online' ? world.balls[0] : getFocusBall();
    if (!fb) return;
    renderer.addEmote(fb.id, emoji);
    sound.playEmote();
    if (appMode === 'online') net.send({ t: 'emote', e: emoji });
  });
}

$('btn-mode-solo').addEventListener('click', () => { sound.ensureContext(); openAdventureMap(); });
$('btn-mode-online').addEventListener('click', () => { sound.ensureContext(); openOnlineModal(); });
$('btn-mode-local').addEventListener('click', () => { sound.ensureContext(); hideAllModals(); renderLocalSlots(); modalLocal.classList.remove('hidden'); });
$('btn-mode-lab').addEventListener('click', () => { sound.ensureContext(); enterLabEdit(); });

$('btn-hole-pill').addEventListener('click', () => { if (appMode === 'solo') openAdventureMap(); });
$('hud-twin-pill').addEventListener('click', () => switchTwinBall());
$('btn-pb-ghost').addEventListener('click', () => {
  showPbGhost = !showPbGhost;
  updateHUD();
  showToast(showPbGhost ? '👻 Personal Best Ghost ON' : '👻 Personal Best Ghost OFF', 1.6);
});
$('btn-hint').addEventListener('click', () => { hintText.textContent = activeLevel.hint || activeLevel.subtitle; hintToast.classList.toggle('hidden'); });
$('btn-hint-close').addEventListener('click', () => hintToast.classList.add('hidden'));
$('btn-sfx').addEventListener('click', () => {
  const next = !sound.sfxEnabled; sound.setSfxEnabled(next);
  $('btn-sfx').textContent = next ? '🔊' : '🔇'; $('btn-sfx').classList.toggle('muted', !next);
  if (next) sound.playModeSwitch('chip');
});
$('btn-music').addEventListener('click', () => {
  const next = !sound.musicEnabled; sound.setMusicEnabled(next);
  $('btn-music').classList.toggle('muted', !next);
});
$('btn-fullscreen').addEventListener('click', () => {
  if (!document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => {});
  else document.exitFullscreen?.().catch(() => {});
});
$('btn-pause').addEventListener('click', () => {
  $('btn-pause-map').classList.toggle('hidden', appMode !== 'solo');
  modalPause.classList.remove('hidden');
});
$('btn-pause-resume').addEventListener('click', () => modalPause.classList.add('hidden'));
$('btn-pause-map').addEventListener('click', openAdventureMap);
$('btn-pause-howto').addEventListener('click', () => { modalPause.classList.add('hidden'); modalHowto.classList.remove('hidden'); });
$('btn-pause-quit').addEventListener('click', goToMainMenu);
$('btn-howto-close').addEventListener('click', () => modalHowto.classList.add('hidden'));
$('btn-map-close').addEventListener('click', () => { modalMap.classList.add('hidden'); if (appMode === 'menu') screenMenu.classList.remove('hidden'); });

$('btn-undo').addEventListener('click', undoSoloShot);
$('btn-reset').addEventListener('click', resetSoloHole);
$('btn-giveup').addEventListener('click', () => finishMyOnlineHole(true));
$('btn-clear-watch').addEventListener('click', startInstantReplay);
$('btn-replay-stop').addEventListener('click', () => stopInstantReplay(false));
$('btn-clear-replay').addEventListener('click', resetSoloHole);
$('btn-clear-next').addEventListener('click', () => {
  if (appMode === 'lab-play') enterLabEdit();
  else if (currentLevelIdx === LEVELS.length - 1) openAdventureMap();
  else startSoloHole(currentLevelIdx + 1);
});

// Couch party modal
$('btn-local-close').addEventListener('click', () => { modalLocal.classList.add('hidden'); screenMenu.classList.remove('hidden'); });
$('btn-local-add').addEventListener('click', () => {
  if (localSlots.length >= 4) return;
  const ci = localSlots.length % BALL_COLORS.length;
  localSlots.push({
    name: `Player ${localSlots.length + 1}`, color: BALL_COLORS[ci].color, accent: BALL_COLORS[ci].accent,
    hat: HATS[(localSlots.length + 1) % HATS.length].id, trail: TRAILS[localSlots.length % TRAILS.length].id, isBot: false,
  });
  renderLocalSlots();
});
$('btn-local-bot').addEventListener('click', () => {
  if (localSlots.length >= 4) return;
  const botNames = ['Robo-Putt', 'Gear-Bot', 'Tinker-AI', 'Chip-9000'];
  const ci = (localSlots.length + 2) % BALL_COLORS.length;
  localSlots.push({
    name: botNames[localSlots.length % botNames.length], color: BALL_COLORS[ci].color, accent: BALL_COLORS[ci].accent,
    hat: 'propeller', trail: 'bubbles', isBot: true,
  });
  renderLocalSlots();
});
$('btn-local-start').addEventListener('click', startLocalParty);

// Online party modal
$('btn-online-close').addEventListener('click', () => { modalOnline.classList.add('hidden'); if (appMode === 'menu') screenMenu.classList.remove('hidden'); });
$('btn-online-create').addEventListener('click', () => {
  connectAndSend({ t: 'create', name: profile.name, look: { color: profile.color, accent: profile.accent, hat: profile.hat, trail: profile.trail } });
});
$('btn-online-join').addEventListener('click', () => {
  const code = $('input-room').value.trim().toUpperCase();
  if (code.length < 4) { showOnlineError('Enter a 4-letter room code!'); return; }
  connectAndSend({ t: 'join', code, name: profile.name, look: { color: profile.color, accent: profile.accent, hat: profile.hat, trail: profile.trail } });
});
$('online-course').addEventListener('change', () => {
  online.course = $('online-course').value;
  net.send({ t: 'settings', course: online.course, chaos: online.chaos });
});
$('online-chaos').addEventListener('change', () => {
  online.chaos = $('online-chaos').checked;
  net.send({ t: 'settings', course: online.course, chaos: online.chaos });
});
$('btn-online-addbot').addEventListener('click', () => net.send({ t: 'addBot' }));
$('btn-copy-link').addEventListener('click', async () => {
  const url = `${location.origin}${location.pathname}?room=${online.code}`;
  try { await navigator.clipboard.writeText(url); showToast(`Copied invite link for room ${online.code}!`); }
  catch { showToast(`Share code: ${online.code}`); }
});
$('btn-online-leave').addEventListener('click', () => {
  net.leave(); online.code = null; clearRoomUrlParam();
  $('online-lobby').classList.add('hidden'); $('online-entry').classList.remove('hidden');
});
$('btn-online-start').addEventListener('click', () => {
  const val = $('online-course').value;
  if (val === 'custom') {
    net.send({ t: 'start', holes: ['custom'], customLevel: editor.level });
  } else {
    const preset = COURSE_PRESETS.find(c => c.id === val) || COURSE_PRESETS[0];
    net.send({ t: 'start', holes: preset.holes });
  }
});

// Tinker Lab dock
$('btn-ed-theme').addEventListener('click', () => {
  const th = editor.cycleTheme();
  sound.playModeSwitch('chip');
  showToast(`Theme: ${THEMES[th].name}`, 1.5);
  updateHUD();
});
$('btn-ed-rotate').addEventListener('click', () => { editor.rotateTool(); sound.playModeSwitch('putt'); });
$('btn-ed-share').addEventListener('click', copyCustomHoleUrl);
$('btn-test-share').addEventListener('click', copyCustomHoleUrl);
$('btn-ed-clear').addEventListener('click', () => {
  editor.resetBoard(); activeLevel = editor.level;
  world = createLevelState(activeLevel, [makePlayerFromProfile('p1')]);
  renderer.resetForLevel(activeLevel, world, false);
});
$('btn-ed-play').addEventListener('click', enterLabPlay);
$('btn-ed-exit').addEventListener('click', goToMainMenu);
$('btn-back-to-edit').addEventListener('click', enterLabEdit);

// Keyboard shortcuts
window.addEventListener('keydown', (e) => {
  if (document.activeElement && ['INPUT', 'SELECT'].includes(document.activeElement.tagName)) return;

  if (e.code === 'Escape') {
    if (replayState.active) { stopInstantReplay(false); return; }
    if (aim.active) { aim.active = false; return; }
    if (!modalHowto.classList.contains('hidden')) { modalHowto.classList.add('hidden'); return; }
    if (!modalPause.classList.contains('hidden')) { modalPause.classList.add('hidden'); return; }
    if (!hintToast.classList.contains('hidden')) { hintToast.classList.add('hidden'); return; }
    if (!isAnyModalOpen() && appMode !== 'menu') { $('btn-pause').click(); return; }
  }
  if (isAnyModalOpen()) {
    if ((e.code === 'Enter' || e.code === 'Space') && !modalClear.classList.contains('hidden')) {
      e.preventDefault(); $('btn-clear-next').click();
    }
    return;
  }
  if (appMode === 'lab-edit') {
    if (e.code === 'KeyQ') { editor.rotateTool(); sound.playModeSwitch('putt'); }
    return;
  }
  if ((e.code === 'Space' || e.code === 'Enter') && tryFireActiveCannon()) {
    e.preventDefault(); return;
  }
  if (e.code === 'Tab') {
    e.preventDefault();
    if (!switchTwinBall()) setShotPower(shotPower === 'chip' ? 'putt' : 'chip');
    return;
  }
  if (e.code === 'Digit1') setShotPower('putt');
  else if (e.code === 'Digit2') setShotPower('chip');
  else if (e.code === 'Digit3') setShotPower('sticky');
  else if (e.code === 'Digit4') setShotPower('heavy');
  else if (e.code === 'Space') { e.preventDefault(); setShotPower(shotPower === 'chip' ? 'putt' : 'chip'); }
  else if (e.code === 'KeyZ') undoSoloShot();
  else if (e.code === 'KeyR') resetSoloHole();
  else if (e.code === 'KeyH') $('btn-hint').click();
  else if (e.code === 'KeyM' && appMode === 'solo') openAdventureMap();
  else if (e.code === 'BracketRight' && appMode === 'solo') startSoloHole((currentLevelIdx + 1) % LEVELS.length);
  else if (e.code === 'BracketLeft' && appMode === 'solo') startSoloHole((currentLevelIdx - 1 + LEVELS.length) % LEVELS.length);
});

// ----------------------------------------------------------------------------
// Audio Dispatch & Main Simulation Loop
// ----------------------------------------------------------------------------
function dispatchAudio(events) {
  for (const ev of events) {
    if (ev.type === 'wall') sound.playWall(ev.speed, ev.material);
    else if (ev.type === 'land') sound.playLand(ev.strength, ev.surface);
    else if (ev.type === 'stick') sound.playStick();
    else if (ev.type === 'crate_smash') {
      if (!ev.byPuck) { sound.playCrateSmash(); triggerHitStop(0.032); }
    } else if (ev.type === 'puck_crate_smash') { sound.playCrateSmash(); triggerHitStop(0.032); }
    else if (ev.type === 'drum_bounce') sound.playDrumBounce(ev.skipCount, ev.kind, ev.targetLayer);
    else if (ev.type === 'drum_thud') sound.playDrumThud();
    else if (ev.type === 'puck_hit') sound.playPuckHit(ev.speed, ev.heavy || ev.blocked);
    else if (ev.type === 'puck_respawn') sound.playPuckRespawn(ev.reason);
    else if (ev.type === 'chime_ring') {
      sound.playChimeRing(ev.note, ev.rung, ev.total, ev.complete);
      if (ev.complete) triggerHitStop(0.028);
    } else if (ev.type === 'near_water') sound.playPhew();
    else if (ev.type === 'prism_split') { sound.playPrismSplit(); triggerHitStop(0.03); }
    else if (ev.type === 'hold_change') sound.playHoldPlate(ev.active);
    else if (ev.type === 'cannon_enter') sound.playCannonEnter();
    else if (ev.type === 'cannon_fire') { sound.playCannonFire(); triggerHitStop(0.032); }
    else if (ev.type === 'coin') sound.playCoin();
    else if (ev.type === 'pickup') sound.playPickup();
    else if (ev.type === 'ball_bump') sound.playBallBump(ev.speed);
    else if (ev.type === 'bumper') {
      if (ev.kind === 'spring') sound.playBumper(ev.combo);
      else if (ev.kind === 'gear') sound.playGear();
    } else if (ev.type === 'toggle') sound.playToggle(ev.to);
    else if (ev.type === 'gear') sound.playGear();
    else if (ev.type === 'vane' || ev.type === 'magnet_bump') sound.playWall(ev.speed, 'brass');
    else if (ev.type === 'pipe') sound.playPipe();
    else if (ev.type === 'lipout') sound.playLipOut();
    else if (ev.type === 'water') sound.playWater();
    else if (ev.type === 'cup') {
      const b = world.balls.find(bl => bl.id === ev.ballId) || world.balls[0];
      if (b.strokes === 1) triggerHitStop(0.035);
      sound.playCupWin(b.strokes, activeLevel.par || 3);
    }
  }
}

let lastTime = performance.now();
let accumulator = 0;

function tick(now) {
  const rawDt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;

  if (toastTimer > 0) { toastTimer -= rawDt; if (toastTimer <= 0) toastEl.classList.add('hidden'); }
  if (turnBannerTimer > 0) { turnBannerTimer -= rawDt; if (turnBannerTimer <= 0) turnBanner.classList.add('hidden'); }

  if (online.nextHoleTimer > 0) {
    online.nextHoleTimer -= rawDt;
    if (online.nextHoleTimer <= 0 && online.pendingNextHole !== null) {
      const nh = online.pendingNextHole; online.pendingNextHole = null;
      loadOnlineHole(nh);
    }
  }

  // Online Hurry-Up countdown ticking!
  if (appMode === 'online' && online.hurryLeft > 0) {
    online.hurryLeft = Math.max(0, online.hurryLeft - rawDt);
    const sec = Math.ceil(online.hurryLeft);
    if (sec !== online.lastHurryTick) {
      online.lastHurryTick = sec;
      hurrySecEl.textContent = String(sec);
      hurryBanner.classList.toggle('urgent', sec <= 5);
      if (sec <= 10 && sec > 0) sound.playHurryTick(sec <= 5);
    }
  }

  renderLockerPreview(now * 0.001, rawDt);
  if (hitStopCooldown > 0) hitStopCooldown = Math.max(0, hitStopCooldown - rawDt);
  if (hitStopTimer > 0 && appMode !== 'online') {
    hitStopTimer = Math.max(0, hitStopTimer - rawDt);
    const fbFreeze = getFocusBall();
    renderer.render(
      ctx, view.w, view.h, view, activeLevel, world, aim, fbFreeze,
      appMode === 'lab-edit' ? (c) => editor.renderOverlay(c) : null,
      { pbGhost: null }
    );
    requestAnimationFrame(tick);
    return;
  }

  // Instant Replay Playback Mode!
  if (replayState.active) {
    const fCur = replayState.frames[Math.min(replayState.frames.length - 1, replayState.idx)];
    const nearEnd = replayState.idx >= replayState.frames.length - 14;
    const rate = nearEnd ? 14 : 30;
    renderer.slowMoVisual += ((nearEnd ? 0.9 : 0) - renderer.slowMoVisual) * Math.min(1, rawDt * 8);
    replayState.acc += rawDt * rate;
    while (replayState.acc >= 1) {
      replayState.acc -= 1;
      replayState.idx++;
      if (replayState.idx >= replayState.frames.length) {
        renderer.spawnConfetti(activeLevel.cup.x, activeLevel.cup.y);
        sound.playCupWin(world.balls[0]?.strokes || 2, activeLevel.par || 3);
        replayState.idx = 0; // loop smoothly until Done clicked!
        break;
      }
    }
    if (fCur && world.balls[0]) {
      world.balls[0].x = fCur.x; world.balls[0].y = fCur.y; world.balls[0].z = fCur.z || 0;
      world.balls[0].layer = fCur.layer || 0;
      world.balls[0].inCup = false;
      world.balls[0].inWater = false;
    }
    renderer.update(rawDt, activeLevel, world, world.balls[0], null);
    renderer.render(ctx, view.w, view.h, view, activeLevel, world, null, world.balls[0], null);
    requestAnimationFrame(tick);
    return;
  }

  // Normal Gameplay Simulation
  let pbGhostPos = null;
  if (appMode !== 'lab-edit' && appMode !== 'menu' && !isAnyModalOpen()) {
    // Dramatic Cup Slow-Mo (Solo & Couch Party — crisp 1.0x kept in Online Party!)
    let targetScale = 1.0;
    if (appMode !== 'online') {
      let maxDrama = 0;
      for (const b of getOwnBalls()) {
        const d = getCupDramaFactor(activeLevel, b);
        if (d > maxDrama) maxDrama = d;
      }
      if (maxDrama > 0.28) {
        targetScale = 1 - maxDrama * 0.6; // smooth down to ~0.40x!
        sound.playSlowMoSwell();
      }
      renderer.slowMoVisual += ((maxDrama > 0.28 ? maxDrama : 0) - renderer.slowMoVisual) * Math.min(1, rawDt * 9);
    } else {
      renderer.slowMoVisual = 0;
    }
    sound.setSlowMoDuck(renderer.slowMoVisual);
    timeScale += (targetScale - timeScale) * Math.min(1, rawDt * 12);

    const simDt = rawDt * timeScale;
    accumulator += simDt;
    while (accumulator >= FIXED_DT) {
      const savedGhosts = appMode === 'online' ? world.balls.filter(b => b.ghost) : null;
      if (savedGhosts) world.balls = world.balls.filter(b => !b.ghost);

      const events = stepPhysics(activeLevel, world, false);

      if (savedGhosts) world.balls.push(...savedGhosts);

      if (events.length > 0) {
        renderer.handlePhysicsEvents(events, world, activeLevel);
        dispatchAudio(events);

        // Online Chaos Mode: broadcast contraption changes (switches, gears, crates, pucks, chimes) to room!
        if (appMode === 'online' && online.chaos) {
          for (const ev of events) {
            if (ev.type === 'toggle') {
              net.send({ t: 'world', hole: online.holePos, kind: 'toggle', to: ev.to, x: ev.x, y: ev.y });
            } else if (ev.type === 'gear') {
              net.send({ t: 'world', hole: online.holePos, kind: 'gear', group: ev.group, value: ev.value, x: ev.x, y: ev.y });
            } else if (ev.type === 'crate_smash') {
              net.send({ t: 'world', hole: online.holePos, kind: 'crate', crateId: ev.id, x: ev.x, y: ev.y });
            } else if (ev.type === 'puck_hit' && !ev.blocked) {
              net.send({
                t: 'world', hole: online.holePos, kind: 'puck', phase: 'hit',
                puckId: ev.id, x: ev.px ?? ev.x, y: ev.py ?? ev.y,
                vx: ev.vx || 0, vy: ev.vy || 0, layer: ev.layer || 0,
              });
            } else if (ev.type === 'puck_settle') {
              net.send({
                t: 'world', hole: online.holePos, kind: 'puck', phase: 'settle',
                puckId: ev.id, x: ev.x, y: ev.y, vx: 0, vy: 0, layer: ev.layer || 0,
              });
            } else if (ev.type === 'puck_respawn') {
              net.send({
                t: 'world', hole: online.holePos, kind: 'puck', phase: 'respawn',
                puckId: ev.id, x: ev.toX ?? ev.x, y: ev.toY ?? ev.y, vx: 0, vy: 0, layer: ev.layer || 0, reason: ev.reason || 'recall',
              });
            } else if (ev.type === 'chime_ring' && ev.newlyRung) {
              net.send({
                t: 'world', hole: online.holePos, kind: 'chime',
                chimeId: ev.id, channel: ev.channel || null, note: ev.note || 0, x: ev.x, y: ev.y,
              });
            }
          }
        }

        if (events.some(e => ['toggle', 'respawn', 'pickup', 'coin', 'prism_split', 'hold_change', 'chime_ring', 'puck_respawn'].includes(e.type))) {
          updateHUD();
        }
        if (events.some(e => e.type === 'cup')) {
          timeScale = 1.0;
          renderer.slowMoVisual = 0;
          if ((appMode === 'solo' || appMode === 'lab-play') && !clearTriggered) {
            clearTriggered = true;
            clearTimer = 0.9;
          } else if (appMode === 'online' && !online.sentFinish) {
            finishMyOnlineHole(false);
          }
        }
      }
      accumulator -= FIXED_DT;
    }

    // Record Replay & PB Ghost tape while moving in Solo / Lab Play!
    if (appMode === 'solo' || appMode === 'lab-play') {
      const fb = getFocusBall();
      if (fb && (fb.moving || fb.inCup)) {
        runTapeAcc += rawDt;
        if (runTapeAcc >= 1 / 30 && runTape.length < 600) {
          runTapeAcc = 0;
          runTape.push({ x: fb.x, y: fb.y, z: fb.z, layer: fb.layer });
        }
      }
      // Advance Personal Best Ghost Ball when player has taken >= 1 shot!
      const pb = appMode === 'solo' ? pbTapes[activeLevel.id] : null;
      if (showPbGhost && pb && pb.length > 5 && fb && fb.strokes > 0) {
        pbPlayAcc += rawDt * 30;
        while (pbPlayAcc >= 1) { pbPlayAcc -= 1; pbPlayIdx = Math.min(pb.length - 1, pbPlayIdx + 1); }
        const f = pb[pbPlayIdx];
        if (f) pbGhostPos = { x: f[0], y: f[1], z: f[2] };
      }
    }

    if (clearTimer > 0) { clearTimer -= rawDt; if (clearTimer <= 0) showSoloClearCard(); }

    // Couch Party turn & AI Bot logic
    if (appMode === 'local') {
      const mine = getOwnBalls();
      const activeBall = getFocusBall();
      const loadedBot = mine.find(b => b.isBot && b.inCannon !== null);
      if (loadedBot) {
        const c = activeLevel.cannons[loadedBot.inCannon];
        const targetA = clamp(Math.atan2(activeLevel.cup.y - c.y, activeLevel.cup.x - c.x), c.minAngle, c.maxAngle);
        if (Math.abs(getCannonAngle(c, world.simTime) - targetA) < 0.08) {
          const ev = fireCannon(activeLevel, world, loadedBot, targetA);
          if (ev) { renderer.handlePhysicsEvents([ev], world, activeLevel); sound.playCannonFire(); }
        }
      }
      if (localMatch.waitingForStop) {
        if (!isWorldBusy(world) && !world.balls.some(b => b.inCannon !== null)) {
          localMatch.waitingForStop = false;
          advanceLocalTurn();
        }
      } else if (activeBall && activeBall.isBot && !isLocalPlayerFinished(localMatch.turnIdx)) {
        localMatch.botThinkTimer -= rawDt;
        if (localMatch.botThinkTimer <= 0) {
          const shot = computeBotShot(activeLevel, world, activeBall);
          if (launchBall(activeLevel, world, shot.angle, shot.power, shot.mode, true, activeBall)) {
            sound.playPutt(shot.power, shot.mode);
            localMatch.waitingForStop = true;
            updateHUD();
          }
        }
      }
    }

    // Online Party: Chaos Ball Bumping + Host AI Bots + 20Hz Position Relay + Ghost Interpolation!
    if (appMode === 'online') {
      const me = getOwnBalls()[0] || world.balls[0];
      if (!online.sentFinish && !me.moving && !me.inWater && !me.inCup && me.strokes >= (activeLevel.par || 3) + 5) {
        finishMyOnlineHole(true);
      }

      // Chaos Mode online ball-to-ball collision detection!
      if (online.chaos && !online.sentFinish) {
        const bumps = checkOnlineChaosBumps(me, online.ghosts.entries(), online.bumpCooldowns, rawDt);
        for (const bp of bumps) {
          sound.playBallBump(hypot(bp.vx, bp.vy));
          renderer.addShake(bp.heavy ? 5.5 : 3.2);
          renderer.spawnParticles(bp.x, bp.y, 10, '#ffe066', 50, 175, 4.2, 50);
          renderer.addCallout(bp.x, bp.y - 24, bp.heavy ? 'CRUSH BONK! 💥' : 'BONK!', '#fff4cc', '#4a2e1b');
          net.send({ t: 'bump', ...bp });
        }
      }

      // Host simulates Online AI Bots!
      stepOnlineHostBots(rawDt);

      online.posSendAcc += rawDt;
      if (online.posSendAcc >= 0.05) {
        online.posSendAcc = 0;
        const own = getOwnBalls();
        const coins = own.reduce((s, b) => s + (b.coinsCollected || 0), 0);
        const posPayload = {
          t: 'pos', h: online.holePos,
          x: Math.round(me.x * 10) / 10, y: Math.round(me.y * 10) / 10, z: Math.round(me.z * 10) / 10,
          l: me.layer, mv: me.moving, c: me.inCup, w: me.inWater, p: me.activePower,
          a: Math.round(me.lookAngle * 100) / 100, s: me.strokes, cn: coins,
        };
        if (own.length >= 2) {
          const tb = own[1];
          posPayload.tw = {
            x: Math.round(tb.x * 10) / 10, y: Math.round(tb.y * 10) / 10, z: Math.round(tb.z * 10) / 10,
            l: tb.layer, mv: tb.moving, c: tb.inCup, w: tb.inWater, p: tb.activePower,
            a: Math.round(tb.lookAngle * 100) / 100,
          };
        }
        net.send(posPayload);
      }

      const ease = Math.min(1, rawDt * 14);
      for (const g of online.ghosts.values()) {
        g.ball.x += (g.tx - g.ball.x) * ease;
        g.ball.y += (g.ty - g.ball.y) * ease;
        g.ball.z += (g.tz - g.ball.z) * ease;
        if (g.twinBall) {
          g.twinBall.x += (g.twTx - g.twinBall.x) * ease;
          g.twinBall.y += (g.twTy - g.twinBall.y) * ease;
          g.twinBall.z += (g.twTz - g.twinBall.z) * ease;
        }
      }

      // Smooth Spectate camera tracking when watching a rival!
      if (online.spectateId) {
        const sg = online.ghosts.get(online.spectateId);
        if (sg) {
          renderer.cam.userZoom = 1.18;
          renderer.cam.userPanX = clamp((BOARD_W / 2 - sg.ball.x) * 0.45, -220, 220);
          renderer.cam.userPanY = clamp((BOARD_H / 2 - sg.ball.y) * 0.45, -160, 160);
        }
      }
    }
  } else {
    world.simTime += rawDt;
  }

  const fb = getFocusBall();
  renderer.update(rawDt, activeLevel, world, fb, aim);
  renderer.render(
    ctx, view.w, view.h, view, activeLevel, world, aim, fb,
    appMode === 'lab-edit' ? (c) => editor.renderOverlay(c) : null,
    { pbGhost: pbGhostPos }
  );

  requestAnimationFrame(tick);
}

// ----------------------------------------------------------------------------
// Bootstrap (Supports ?room=XXXX Invite Links & ?custom=... Shared Holes!)
// ----------------------------------------------------------------------------
window.addEventListener('resize', resizeCanvas);
resizeCanvas();
initLockerUI();
populateCourseSelects();
buildEditorPalette();
renderer.resetForLevel(activeLevel, world, false);
updateHUD();

const params = new URLSearchParams(location.search);
const inviteRoom = params.get('room');
const sharedCustom = params.get('custom');
if (inviteRoom && inviteRoom.length === 4) {
  openOnlineModal(inviteRoom);
} else if (sharedCustom) {
  const decoded = decodeCustomHole(sharedCustom);
  if (decoded) {
    editor.loadLevel(decoded);
    enterLabPlay();
    showToast(`🛠️ Loaded shared Tinker Lab hole: ${decoded.name}!`, 3.2);
  }
}

requestAnimationFrame(tick);
