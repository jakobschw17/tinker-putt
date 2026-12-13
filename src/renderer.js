// ============================================================================
// TINKER PUTT — Extraordinary 2.5D Illustrated Nintendo Diorama Renderer
// Procedural felt/wood/stone textures, 11 Living Worlds (incl. Blossom Teahouse,
// Copper Foundry, Cloudtop Carousel & Glowshroom Grotto), Circular Decks,
// Underside Gears & Timber Waterwheels, Live Koi, 2-Layer Overpasses & Ramps,
// Bounce Drums/Lilypads/Glowshrooms, Push-Pucks, Turntables, Windmill Spinners,
// Musical Chime Locks, Expressive Hatted Balls & Off-Fairway Interactive Props!
// ============================================================================

import { BOARD_W, BOARD_H, THEMES } from './levels.js';
import * as Physics from './physics.js';
import {
  BALL_RADIUS,
  CUP_RADIUS,
  isChannelActive,
  getVaneSegment,
  getMoverPose,
  getCannonAngle,
  clamp,
  hypot,
} from './physics.js';

const EXTRUDE_TALL = 21;
const EXTRUDE_LOW = 9;
const SKIRT_DEPTH = 28;

export const HATS = [
  { id: 'none', label: 'Classic', icon: '⚪' },
  { id: 'crown', label: 'Crown', icon: '👑' },
  { id: 'sprout', label: 'Sprout', icon: '🌱' },
  { id: 'wizard', label: 'Wizard', icon: '🧙' },
  { id: 'propeller', label: 'Propeller', icon: '🧢' },
  { id: 'cat', label: 'Cat Ears', icon: '🐱' },
  { id: 'viking', label: 'Viking', icon: '🪖' },
  { id: 'chef', label: 'Chef', icon: '👨‍🍳' },
  { id: 'crane', label: 'Crane', icon: '🦢' },
  { id: 'tophat', label: 'Top Hat', icon: '🎩' },
  { id: 'sakura', label: 'Sakura', icon: '🌸' },
  { id: 'astro', label: 'Astro', icon: '🫧' },
  { id: 'bee', label: 'Bee', icon: '🐝' },
  { id: 'trophy', label: 'Trophy', icon: '🏆', unlockStars: 30 },
];

export const BALL_COLORS = [
  { id: 'ivory', name: 'Ivory', color: '#fffdf7', accent: '#ff5a5f' },
  { id: 'coral', name: 'Coral', color: '#ff7b82', accent: '#fff0b8' },
  { id: 'sky', name: 'Sky', color: '#63c5ff', accent: '#ffffff' },
  { id: 'mint', name: 'Mint', color: '#6be39a', accent: '#206b42' },
  { id: 'butter', name: 'Butter', color: '#ffe066', accent: '#d96b27' },
  { id: 'lavender', name: 'Lavender', color: '#c49bff', accent: '#fff0a8' },
  { id: 'peach', name: 'Peach', color: '#ffae78', accent: '#80341a' },
  { id: 'berry', name: 'Berry', color: '#ff70c8', accent: '#ffe66d' },
];

export const TRAILS = [
  { id: 'classic', label: 'Classic' },
  { id: 'sparkle', label: 'Sparkle' },
  { id: 'rainbow', label: 'Rainbow' },
  { id: 'flame', label: 'Flame' },
  { id: 'bubbles', label: 'Bubbles' },
  { id: 'petals', label: 'Petals' },
  { id: 'sparks', label: 'Sparks' },
  { id: 'notes', label: 'Notes' },
  { id: 'ribbon', label: 'Starlight', unlockStars: 50 },
];

// Fallback palettes in case a theme key is queried before/outside levels.js
const FALLBACK_THEMES = {
  sakura: {
    name: 'Blossom Teahouse',
    skyTop: '#ffd6e2', skyMid: '#ffe9ec', skyBottom: '#fff8ec',
    waterDeep: '#247f99', waterLight: '#6ad2e0',
    turfA: '#5fb469', turfB: '#6fc377',
    woodTop: '#e88b76', woodFront: '#b84b44', woodDark: '#692424',
    skirtTop: '#b9694f', skirtMid: '#8a4836', skirtBottom: '#572c22',
    backdrop: 'sakura',
  },
  forge: {
    name: 'Copper Foundry',
    skyTop: '#4a312c', skyMid: '#8c553b', skyBottom: '#d99862',
    waterDeep: '#c25e18', waterLight: '#ffb347',
    turfA: '#3d8f8c', turfB: '#4aa19e',
    woodTop: '#e09a5c', woodFront: '#a65e30', woodDark: '#592e15',
    skirtTop: '#8f5234', skirtMid: '#633725', skirtBottom: '#3e2218',
    backdrop: 'forge',
  },
  cloudtop: {
    name: 'Cloudtop Carousel',
    skyTop: '#6ec4ff', skyMid: '#bce7ff', skyBottom: '#fff5e0',
    waterDeep: '#489bd4', waterLight: '#9be0ff',
    turfA: '#54c48f', turfB: '#66d4a0',
    woodTop: '#fff3d6', woodFront: '#d9b578', woodDark: '#7a5c2c',
    skirtTop: '#e6c58a', skirtMid: '#bd9254', skirtBottom: '#7d5b2d',
    backdrop: 'cloudtop',
  },
  grotto: {
    name: 'Glowshroom Grotto',
    skyTop: '#112536', skyMid: '#1b3e52', skyBottom: '#285e6b',
    waterDeep: '#0d6f82', waterLight: '#3ee3d8',
    turfA: '#2f967f', turfB: '#3ba890',
    woodTop: '#8ab8b0', woodFront: '#4e7d7d', woodDark: '#26474d',
    skirtTop: '#365666', skirtMid: '#243c4a', skirtBottom: '#162630',
    backdrop: 'grotto',
  },
};

function resolveTheme(themeKey) {
  return THEMES[themeKey] || FALLBACK_THEMES[themeKey] || THEMES.meadow;
}

function worldChannelActive(channel, world) {
  if (typeof Physics.isWorldChannelActive === 'function') {
    return Physics.isWorldChannelActive(channel, world);
  }
  return isChannelActive(channel, world.toggle, world.holdActive, world.unlockedChimes);
}

function chimeProgress(level, world, channel = 'gold') {
  if (typeof Physics.getChimeProgress === 'function') {
    return Physics.getChimeProgress(level, world, channel);
  }
  const chimes = level.chimes || [];
  let total = 0;
  let rung = 0;
  for (let i = 0; i < chimes.length; i++) {
    if (chimes[i].channel === channel) {
      total++;
      if (world.rungChimes && world.rungChimes[i]) rung++;
    }
  }
  return { rung, total, unlocked: total > 0 && rung >= total };
}

function spinnerSegments(mv, idx, world) {
  if (typeof Physics.getSpinnerSegments === 'function') {
    return Physics.getSpinnerSegments(mv, idx, world);
  }
  const baseA = (world?.spinnerAngles && idx in world.spinnerAngles)
    ? world.spinnerAngles[idx]
    : (mv.phase ?? 0) + (world?.simTime || 0) * (mv.omega ?? 1.4);
  const barCount = mv.blades === 4 ? 2 : 1;
  const segs = [];
  for (let k = 0; k < barCount; k++) {
    const a = baseA + (k * Math.PI) / barCount;
    const dx = Math.cos(a) * mv.halfLen;
    const dy = Math.sin(a) * mv.halfLen;
    segs.push({ x1: mv.cx - dx, y1: mv.cy - dy, x2: mv.cx + dx, y2: mv.cy + dy, angle: a });
  }
  return segs;
}

function pointInsideFloor(x, y, s, pad = 0) {
  if (!s) return false;
  if (s.shape === 'circle') {
    const dx = x - s.cx;
    const dy = y - s.cy;
    const rr = s.r + pad;
    return dx * dx + dy * dy <= rr * rr;
  }
  return x >= s.x - pad && x <= s.x + s.w + pad && y >= s.y - pad && y <= s.y + s.h + pad;
}

function isOnLayerRamp(level, x, y, pad = 8) {
  const ramps = level?.layerTransitions;
  if (!ramps || !ramps.length) return false;
  for (const tr of ramps) {
    if (pointInsideFloor(x, y, tr, pad)) return true;
  }
  return false;
}

export function roundRectPath(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function octagonPath(ctx, cx, cy, r, rot = Math.PI / 8) {
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = rot + (i / 8) * Math.PI * 2;
    const px = cx + Math.cos(a) * r;
    const py = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

function starPath(ctx, cx, cy, outerR, innerR, points = 5, rot = -Math.PI / 2) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const a = rot + (i * Math.PI) / points;
    const r = i % 2 === 0 ? outerR : innerR;
    const px = cx + Math.cos(a) * r;
    const py = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

function drawAnchorIcon(ctx, cx, cy, r, color = '#ffffff') {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = Math.max(1.8, r * 0.24);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  // Top ring
  ctx.beginPath();
  ctx.arc(0, -r * 0.56, r * 0.24, 0, Math.PI * 2);
  ctx.stroke();
  // Vertical shank & crossbar
  ctx.beginPath();
  ctx.moveTo(0, -r * 0.32);
  ctx.lineTo(0, r * 0.72);
  ctx.moveTo(-r * 0.48, -r * 0.14);
  ctx.lineTo(r * 0.48, -r * 0.14);
  ctx.stroke();
  // Curved flukes
  ctx.beginPath();
  ctx.arc(0, r * 0.12, r * 0.62, 0.18 * Math.PI, 0.82 * Math.PI);
  ctx.stroke();
  ctx.restore();
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function lerpAngle(a, b, t) {
  const diff = ((b - a + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
  return a + diff * t;
}

/**
 * Draw an adorable character golf ball (reusable on main canvas and in Lobby preview!).
 */
export function drawCharacterBall(ctx, {
  x, y, z = 0, radius = BALL_RADIUS,
  color = '#fffdf7', accent = '#ff5a5f', hat = 'none',
  activePower = 'putt', expression = 'happy', lookAngle = 0,
  spinAngle = 0, cupProgress = 0, inCup = false,
  squash = 0, squashAngle = 0, time = 0,
  drawShadow = true, showEyes = true,
  hatTilt = 0, sweatDrop = false,
}) {
  const scaleCup = inCup ? Math.max(0.24, 1 - cupProgress * 0.74) : 1;
  const zLift = z * 1.18;

  ctx.save();

  // 1. Dynamic soft shadow
  if (drawShadow && !inCup) {
    const shScale = clamp(1 - z / 95, 0.4, 1);
    const shAlpha = clamp(0.34 - z / 170, 0.08, 0.34);
    ctx.fillStyle = `rgba(18, 26, 22, ${shAlpha})`;
    ctx.beginPath();
    ctx.ellipse(
      x + 2.5 + z * 0.14,
      y + 4.5 + z * 0.1,
      radius * 1.06 * shScale,
      radius * 0.78 * shScale,
      0, 0, Math.PI * 2
    );
    ctx.fill();
  }

  ctx.translate(x, y - zLift);
  const visualScale = scaleCup * (1 + z * 0.0042);
  if (squash > 0.01) {
    ctx.rotate(squashAngle);
    ctx.scale(visualScale * (1 - squash), visualScale * (1 + squash));
    ctx.rotate(-squashAngle);
  } else {
    ctx.scale(visualScale, visualScale);
  }

  // 2. Power aura glow (Honey Sticky / Forged Iron Heavy!)
  if (activePower === 'sticky') {
    ctx.fillStyle = 'rgba(255, 196, 46, 0.34)';
    ctx.beginPath();
    ctx.arc(0, 0, radius + 4.5 + Math.sin(time * 8) * 1.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (activePower === 'heavy') {
    ctx.fillStyle = 'rgba(120, 145, 175, 0.32)';
    ctx.beginPath();
    ctx.arc(0, 0, radius + 4, 0, Math.PI * 2);
    ctx.fill();
  }

  // 3. Ball body shading
  const bodyColor = activePower === 'heavy' ? '#677487' : activePower === 'sticky' ? '#ffd452' : color;
  const grad = ctx.createRadialGradient(-radius * 0.32, -radius * 0.35, radius * 0.12, 0, 0, radius * 1.08);
  grad.addColorStop(0, activePower === 'heavy' ? '#b8c5d6' : '#ffffff');
  grad.addColorStop(0.55, bodyColor);
  grad.addColorStop(1, activePower === 'heavy' ? '#333d4b' : 'rgba(130, 118, 108, 0.85)');

  ctx.fillStyle = bodyColor;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = grad;
  ctx.globalAlpha = 0.52;
  ctx.fill();
  ctx.globalAlpha = 1;

  // Honey drips on sticky ball
  if (activePower === 'sticky') {
    ctx.fillStyle = '#f59e0b';
    for (let d = -1; d <= 1; d++) {
      ctx.beginPath();
      ctx.arc(d * radius * 0.45, radius * 0.72 + Math.sin(time * 6 + d) * 1.2, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Rivets on heavy iron ball
  if (activePower === 'heavy') {
    ctx.fillStyle = '#dbe4f0';
    for (let k = 0; k < 4; k++) {
      const a = spinAngle * 0.4 + (k * Math.PI) / 2;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * radius * 0.65, Math.sin(a) * radius * 0.65, 1.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Crisp Nintendo toy outline
  ctx.strokeStyle = activePower === 'heavy' ? '#1f2630' : '#3a2d25';
  ctx.lineWidth = Math.max(1.8, radius * 0.17);
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.stroke();

  // Glossy specular dot
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.beginPath();
  ctx.ellipse(-radius * 0.36, -radius * 0.38, radius * 0.22, radius * 0.14, -0.6, 0, Math.PI * 2);
  ctx.fill();

  // 4. Expressive Nintendo Eyes!
  if (showEyes && radius >= 8) {
    const lx = clamp(Math.cos(lookAngle) * radius * 0.18, -radius * 0.2, radius * 0.2);
    const ly = clamp(Math.sin(lookAngle) * radius * 0.14, -radius * 0.16, radius * 0.16);
    const ex = radius * 0.29;
    const ey = radius * 0.04;
    const blinking = (time % 3.8) > 3.66 && expression === 'happy';

    ctx.save();
    ctx.translate(lx, ly);
    ctx.strokeStyle = '#2d221c';
    ctx.fillStyle = '#2d221c';
    ctx.lineWidth = Math.max(1.4, radius * 0.13);
    ctx.lineCap = 'round';

    if (expression === 'win') {
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.arc(s * ex, ey + 1, radius * 0.17, Math.PI * 1.15, Math.PI * 1.85);
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(255, 110, 130, 0.55)';
      ctx.beginPath();
      ctx.arc(-ex * 1.45, ey + radius * 0.22, radius * 0.14, 0, Math.PI * 2);
      ctx.arc(ex * 1.45, ey + radius * 0.22, radius * 0.14, 0, Math.PI * 2);
      ctx.fill();
    } else if (expression === 'starry') {
      // Sparkling star-struck eyes after grabbing a Star Coin or ringing Chimes!
      for (const s of [-1, 1]) {
        ctx.fillStyle = '#ffbf24';
        ctx.strokeStyle = '#6b3a06';
        ctx.lineWidth = Math.max(1.1, radius * 0.09);
        starPath(ctx, s * ex, ey, radius * 0.23, radius * 0.1, 4, time * 1.5);
        ctx.fill();
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(255, 110, 130, 0.55)';
      ctx.beginPath();
      ctx.arc(-ex * 1.45, ey + radius * 0.24, radius * 0.13, 0, Math.PI * 2);
      ctx.arc(ex * 1.45, ey + radius * 0.24, radius * 0.13, 0, Math.PI * 2);
      ctx.fill();
    } else if (expression === 'effort') {
      ctx.beginPath();
      ctx.moveTo(-ex - 2.2, ey - 2);
      ctx.lineTo(-ex + 1.5, ey);
      ctx.lineTo(-ex - 2.2, ey + 2);
      ctx.moveTo(ex + 2.2, ey - 2);
      ctx.lineTo(ex - 1.5, ey);
      ctx.lineTo(ex + 2.2, ey + 2);
      ctx.stroke();
    } else if (expression === 'shock' || expression === 'phew') {
      for (const s of [-1, 1]) {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(s * ex, ey, radius * 0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#2d221c';
        ctx.beginPath();
        ctx.arc(s * ex, ey, radius * 0.08, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (expression === 'dizzy') {
      const d = radius * 0.14;
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(s * ex - d, ey - d);
        ctx.lineTo(s * ex + d, ey + d);
        ctx.moveTo(s * ex + d, ey - d);
        ctx.lineTo(s * ex - d, ey + d);
        ctx.stroke();
      }
    } else if (blinking) {
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(s * ex - 2, ey);
        ctx.lineTo(s * ex + 2, ey);
        ctx.stroke();
      }
    } else {
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(s * ex, ey, radius * 0.13, radius * 0.18, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(s * ex - radius * 0.04, ey - radius * 0.06, radius * 0.055, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#2d221c';
      }
    }
    ctx.restore();
  }

  // Cute cartoon sweat drop at max aim tension or "phew" near-water escape!
  if (sweatDrop || expression === 'phew') {
    const sy = -radius * 0.55 + Math.sin(time * 12) * 1.4;
    ctx.save();
    ctx.translate(radius * 0.88, sy);
    ctx.fillStyle = '#6ce0ff';
    ctx.strokeStyle = '#1b5f85';
    ctx.lineWidth = Math.max(1.2, radius * 0.11);
    ctx.beginPath();
    ctx.moveTo(0, -radius * 0.36);
    ctx.quadraticCurveTo(radius * 0.26, 0, 0, radius * 0.2);
    ctx.quadraticCurveTo(-radius * 0.26, 0, 0, -radius * 0.36);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // 5. Adorable Toy Hats with velocity-reactive secondary sway!
  if (hat && hat !== 'none') {
    drawBallHat(ctx, hat, radius, accent, time, hatTilt);
  }

  ctx.restore();
}

function drawBallHat(ctx, hat, r, accent, time, hatTilt = 0) {
  ctx.save();
  ctx.translate(0, -r * 0.85);
  ctx.rotate(clamp(hatTilt, -0.35, 0.35));
  ctx.strokeStyle = '#3a2d25';
  ctx.lineWidth = Math.max(1.5, r * 0.14);
  ctx.lineJoin = 'round';

  if (hat === 'crown') {
    ctx.fillStyle = '#ffd147';
    ctx.beginPath();
    ctx.moveTo(-r * 0.65, r * 0.12);
    ctx.lineTo(-r * 0.72, -r * 0.55);
    ctx.lineTo(-r * 0.28, -r * 0.18);
    ctx.lineTo(0, -r * 0.72);
    ctx.lineTo(r * 0.28, -r * 0.18);
    ctx.lineTo(r * 0.72, -r * 0.55);
    ctx.lineTo(r * 0.65, r * 0.12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ff4b55';
    ctx.beginPath();
    ctx.arc(0, -r * 0.18, r * 0.14, 0, Math.PI * 2);
    ctx.fill();
  } else if (hat === 'sprout') {
    const sway = Math.sin(time * 4) * 0.12 + hatTilt * 0.6;
    ctx.rotate(sway);
    ctx.strokeStyle = '#2c7a42';
    ctx.lineWidth = Math.max(2, r * 0.18);
    ctx.beginPath();
    ctx.moveTo(0, r * 0.15);
    ctx.quadraticCurveTo(0, -r * 0.45, 0, -r * 0.6);
    ctx.stroke();
    ctx.fillStyle = '#56d374';
    ctx.strokeStyle = '#245e34';
    ctx.lineWidth = Math.max(1.3, r * 0.12);
    ctx.beginPath();
    ctx.ellipse(-r * 0.36, -r * 0.62, r * 0.38, r * 0.18, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(r * 0.36, -r * 0.62, r * 0.38, r * 0.18, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (hat === 'wizard') {
    ctx.fillStyle = '#4e3da8';
    ctx.beginPath();
    ctx.ellipse(0, r * 0.06, r * 0.98, r * 0.24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-r * 0.58, r * 0.02);
    ctx.quadraticCurveTo(r * 0.1, -r * 0.6, r * 0.32 + hatTilt * r * 0.8, -r * 1.15);
    ctx.quadraticCurveTo(r * 0.55, -r * 0.4, r * 0.58, r * 0.02);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffe066';
    ctx.beginPath();
    ctx.arc(0, -r * 0.42, r * 0.15, 0, Math.PI * 2);
    ctx.fill();
  } else if (hat === 'propeller') {
    ctx.fillStyle = '#35a7ff';
    ctx.beginPath();
    ctx.arc(0, r * 0.15, r * 0.68, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    const spinW = Math.max(0.18, Math.abs(Math.cos(time * 14)));
    ctx.fillStyle = '#ff5a5f';
    ctx.beginPath();
    ctx.ellipse(0, -r * 0.62, r * 0.72 * spinW, r * 0.16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffe066';
    ctx.beginPath();
    ctx.arc(0, -r * 0.62, r * 0.16, 0, Math.PI * 2);
    ctx.fill();
  } else if (hat === 'cat') {
    for (const s of [-1, 1]) {
      ctx.fillStyle = '#fff5ea';
      ctx.beginPath();
      ctx.moveTo(s * r * 0.22, r * 0.24);
      ctx.lineTo(s * r * 0.66, -r * 0.52);
      ctx.lineTo(s * r * 0.85, r * 0.34);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ff9bb3';
      ctx.beginPath();
      ctx.moveTo(s * r * 0.36, r * 0.18);
      ctx.lineTo(s * r * 0.62, -r * 0.28);
      ctx.lineTo(s * r * 0.72, r * 0.22);
      ctx.closePath();
      ctx.fill();
    }
  } else if (hat === 'viking') {
    ctx.fillStyle = '#9aa8ba';
    ctx.beginPath();
    ctx.arc(0, r * 0.18, r * 0.72, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    for (const s of [-1, 1]) {
      ctx.fillStyle = '#fff7e0';
      ctx.beginPath();
      ctx.moveTo(s * r * 0.6, -r * 0.05);
      ctx.quadraticCurveTo(s * r * 1.05, -r * 0.35, s * r * 0.82, -r * 0.78);
      ctx.quadraticCurveTo(s * r * 0.72, -r * 0.3, s * r * 0.45, -r * 0.28);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  } else if (hat === 'chef') {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-r * 0.36, -r * 0.35, r * 0.34, 0, Math.PI * 2);
    ctx.arc(r * 0.36, -r * 0.35, r * 0.34, 0, Math.PI * 2);
    ctx.arc(0, -r * 0.52, r * 0.42, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillRect(-r * 0.52, -r * 0.16, r * 1.04, r * 0.32);
    ctx.strokeRect(-r * 0.52, -r * 0.16, r * 1.04, r * 0.32);
  } else if (hat === 'crane') {
    // Crisp folded Origami Paper Crane perched atop the ball!
    const flap = Math.sin(time * 5.2) * r * 0.14;
    ctx.fillStyle = '#fff9f2';
    // Back wing
    ctx.beginPath();
    ctx.moveTo(-r * 0.1, -r * 0.15);
    ctx.lineTo(-r * 0.88, -r * 0.62 - flap);
    ctx.lineTo(-r * 0.38, r * 0.02);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    // Body diamond & tail
    ctx.fillStyle = '#ffefef';
    ctx.beginPath();
    ctx.moveTo(-r * 0.55, r * 0.12);
    ctx.lineTo(-r * 0.72, -r * 0.28);
    ctx.lineTo(0, -r * 0.36);
    ctx.lineTo(r * 0.58, -r * 0.08);
    ctx.lineTo(r * 0.15, r * 0.14);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    // Neck & head
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(r * 0.32, -r * 0.06);
    ctx.lineTo(r * 0.58, -r * 0.68);
    ctx.lineTo(r * 0.85, -r * 0.52);
    ctx.lineTo(r * 0.54, -r * 0.34);
    ctx.lineTo(r * 0.48, r * 0.05);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    // Front wing
    ctx.beginPath();
    ctx.moveTo(-r * 0.05, -r * 0.08);
    ctx.lineTo(r * 0.12, -r * 0.72 + flap);
    ctx.lineTo(-r * 0.46, -r * 0.2);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
  } else if (hat === 'tophat') {
    // Clockwork Top Hat with miniature turning brass gear!
    ctx.fillStyle = '#3b302a';
    ctx.beginPath();
    ctx.ellipse(0, r * 0.08, r * 0.92, r * 0.22, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    roundRectPath(ctx, -r * 0.54, -r * 0.92, r * 1.08, r * 0.98, r * 0.14);
    ctx.fill(); ctx.stroke();
    // Crimson/brass hatband
    ctx.fillStyle = '#d9534f';
    ctx.fillRect(-r * 0.52, -r * 0.22, r * 1.04, r * 0.24);
    // Tiny turning brass cog on front!
    ctx.save();
    ctx.translate(r * 0.18, -r * 0.18);
    ctx.rotate(time * 2.5);
    ctx.fillStyle = '#ffd15c';
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      const rr = i % 2 === 0 ? r * 0.26 : r * 0.17;
      if (i === 0) ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
      else ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
    }
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.restore();
  } else if (hat === 'sakura') {
    // Delicate Sakura Blossom Wreath Crown!
    const blossoms = [[-r * 0.52, r * 0.02, 0.85], [0, -r * 0.14, 1.08], [r * 0.52, r * 0.02, 0.85]];
    for (const [bx, by, sc] of blossoms) {
      ctx.save();
      ctx.translate(bx, by);
      ctx.fillStyle = '#ffb8d1';
      ctx.strokeStyle = '#7d344f';
      ctx.lineWidth = Math.max(1.1, r * 0.1);
      for (let p = 0; p < 5; p++) {
        const a = (p / 5) * Math.PI * 2 + Math.sin(time * 2 + bx) * 0.08;
        ctx.beginPath();
        ctx.ellipse(Math.cos(a) * r * 0.2 * sc, Math.sin(a) * r * 0.2 * sc, r * 0.17 * sc, r * 0.12 * sc, a, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
      }
      ctx.fillStyle = '#ffe066';
      ctx.beginPath(); ctx.arc(0, 0, r * 0.11 * sc, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  } else if (hat === 'astro') {
    // Translucent Glass Astro Bubble Helmet!
    ctx.save();
    ctx.translate(0, r * 0.85); // Center bubble around the whole ball!
    ctx.fillStyle = 'rgba(186, 240, 255, 0.24)';
    ctx.strokeStyle = '#477694';
    ctx.lineWidth = Math.max(1.6, r * 0.14);
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.28, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    // Crisp curved glass reflection
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.82)';
    ctx.lineWidth = Math.max(1.6, r * 0.15);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.05, -Math.PI * 0.82, -Math.PI * 0.42);
    ctx.stroke();
    // Cute glowing antenna on top
    ctx.strokeStyle = '#3a2d25';
    ctx.lineWidth = Math.max(1.5, r * 0.12);
    ctx.beginPath(); ctx.moveTo(0, -r * 1.28); ctx.lineTo(0, -r * 1.62); ctx.stroke();
    ctx.fillStyle = '#ffe066';
    ctx.beginPath(); ctx.arc(0, -r * 1.68, r * 0.18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();
  } else if (hat === 'bee') {
    // Adorable Bouncing Bumblebee Antennae & Mini Wings!
    const bob = Math.sin(time * 8) * 0.14;
    for (const s of [-1, 1]) {
      ctx.strokeStyle = '#3a2d25';
      ctx.lineWidth = Math.max(1.6, r * 0.14);
      ctx.beginPath();
      ctx.moveTo(s * r * 0.22, r * 0.12);
      ctx.quadraticCurveTo(s * r * 0.5, -r * 0.45, s * r * 0.56, -r * 0.68 + bob * r);
      ctx.stroke();
      ctx.fillStyle = '#ffd43b';
      ctx.beginPath();
      ctx.arc(s * r * 0.56, -r * 0.68 + bob * r, r * 0.18, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
    }
    // Cute golden stripe cap
    ctx.fillStyle = '#ffd43b';
    ctx.beginPath();
    ctx.arc(0, r * 0.18, r * 0.56, Math.PI, 0);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
  } else if (hat === 'trophy') {
    // Prestige 30★ Golden Master Trophy Crown!
    const gleam = 0.78 + 0.22 * Math.sin(time * 5);
    ctx.fillStyle = '#ffd43b';
    ctx.strokeStyle = '#5c3406';
    // Pedestal base
    ctx.fillRect(-r * 0.36, -r * 0.08, r * 0.72, r * 0.22);
    ctx.strokeRect(-r * 0.36, -r * 0.08, r * 0.72, r * 0.22);
    // Chalice cup
    ctx.beginPath();
    ctx.moveTo(-r * 0.52, -r * 0.82);
    ctx.lineTo(r * 0.52, -r * 0.82);
    ctx.quadraticCurveTo(r * 0.44, -r * 0.12, 0, -r * 0.1);
    ctx.quadraticCurveTo(-r * 0.44, -r * 0.12, -r * 0.52, -r * 0.82);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    // Trophy handles
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(s * r * 0.52, -r * 0.54, r * 0.22, s > 0 ? -Math.PI * 0.5 : Math.PI * 0.5, s > 0 ? Math.PI * 0.5 : -Math.PI * 0.5);
      ctx.stroke();
    }
    // Twinkling star emblem on cup
    ctx.fillStyle = `rgba(255, 255, 240, ${gleam})`;
    starPath(ctx, 0, -r * 0.5, r * 0.22, r * 0.09, 5);
    ctx.fill();
  }
  ctx.restore();
}

export class DioramaRenderer {
  constructor() {
    this.time = 0;
    this.toggleAnim = 0;
    this.holdAnim = { emerald: 0, amber: 0 };
    this.chimeChannelAnim = { gold: 0 };
    this.slowMoVisual = 0;
    this.vaneAngles = {};
    this.turntableAngles = {};
    this.bumperPulse = {};
    this.drumPulse = {};
    this.chimeRingAnim = {};
    this.decorAnim = {};
    this.circuitFlash = { toggle: 0, gear: 0, emerald: 0, amber: 0, gold: 0 };
    this.flagLift = 0;
    this.shakeX = 0;
    this.shakeY = 0;
    this.shakeMag = 0;
    this.ballSquash = {};
    this.ballStarryTimer = {};
    this.ballPhewTimer = {};
    this.idleTime = 0;
    this.particles = [];
    this.callouts = [];
    this.ripples = [];
    this.emotes = [];
    this.hoverInfo = null;
    this.koiScare = 0;

    // Cinematic Dynamic Camera!
    this.cam = {
      zoom: 1,
      targetZoom: 1,
      panX: 0,
      panY: 0,
      targetPanX: 0,
      targetPanY: 0,
      userZoom: 1,
      userPanX: 0,
      userPanY: 0,
      introT: 0,
      introFromX: 0,
      introFromY: 0,
    };

    // Atmospheric world sprites
    this.stars = Array.from({ length: 68 }, (_, i) => ({
      x: ((i * 197.3) % 1000) / 1000,
      y: ((i * 353.7) % 1000) / 1000,
      r: 1.5 + (i % 4) * 1.15,
      phase: i * 0.9,
    }));
    this.motes = Array.from({ length: 28 }, (_, i) => ({
      x: ((i * 271.1) % 1000) / 1000,
      y: ((i * 419.7) % 1000) / 1000,
      r: 2 + (i % 4) * 1.2,
      spd: 14 + (i % 5) * 9,
      phase: i * 1.3,
    }));

    this.patterns = this.buildProceduralPatterns();
  }

  buildProceduralPatterns() {
    if (typeof document === 'undefined') return {};
    const mk = (w, h, fn) => {
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      const g = c.getContext('2d');
      fn(g, w, h);
      return c;
    };

    const felt = mk(64, 64, (g, w, h) => {
      for (let i = 0; i < 160; i++) {
        const x = (i * 37) % w;
        const y = (i * 53) % h;
        g.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(20,60,28,0.06)';
        g.fillRect(x, y, 2, 2);
      }
    });

    const wood = mk(64, 32, (g, w, h) => {
      g.strokeStyle = 'rgba(110, 62, 20, 0.11)';
      g.lineWidth = 1.2;
      for (let y = 3; y < h; y += 6) {
        g.beginPath();
        g.moveTo(0, y);
        g.quadraticCurveTo(w * 0.5, y + (y % 12 === 3 ? 2 : -2), w, y);
        g.stroke();
      }
    });

    return { felt, wood };
  }

  ensurePatterns(ctx) {
    if (this._feltPat || !this.patterns.felt) return;
    this._feltPat = ctx.createPattern(this.patterns.felt, 'repeat');
    this._woodPat = ctx.createPattern(this.patterns.wood, 'repeat');
  }

  resetForLevel(level, world, runIntro = true) {
    this.toggleAnim = world.toggle === 'blue' ? 1 : 0;
    this.holdAnim = {
      emerald: world.holdActive?.emerald ? 1 : 0,
      amber: world.holdActive?.amber ? 1 : 0,
    };
    this.chimeChannelAnim = {
      gold: world.unlockedChimes?.gold ? 1 : 0,
    };
    this.vaneAngles = {};
    for (let i = 0; i < (level.vanes || []).length; i++) {
      const v = level.vanes[i];
      const g = String(v.group ?? 0);
      this.vaneAngles[i] = world.gearStates[g] ? v.angle1 : v.angle0;
    }
    this.turntableAngles = {};
    for (let i = 0; i < (level.turntables || []).length; i++) {
      this.turntableAngles[i] = 0;
    }
    this.bumperPulse = {};
    this.drumPulse = {};
    this.chimeRingAnim = {};
    this.decorAnim = {};
    this.circuitFlash = { toggle: 0, gear: 0, emerald: 0, amber: 0, gold: 0 };
    this.flagLift = 0;
    this.shakeMag = 0;
    this.ballSquash = {};
    this.ballStarryTimer = {};
    this.ballPhewTimer = {};
    this.idleTime = 0;
    this.koiScare = 0;
    this.particles = [];
    this.callouts = [];
    this.ripples = [];
    this.cam.userZoom = 1;
    this.cam.userPanX = 0;
    this.cam.userPanY = 0;
    if (runIntro) {
      this.cam.introT = 1.0;
      this.cam.introFromX = clamp((BOARD_W / 2 - level.cup.x) * 0.25, -120, 120);
      this.cam.introFromY = clamp((BOARD_H / 2 - level.cup.y) * 0.25, -90, 90);
      this.cam.panX = this.cam.introFromX;
      this.cam.panY = this.cam.introFromY;
      this.cam.zoom = 1.07;
    } else {
      this.cam.introT = 0;
      this.cam.zoom = 1;
      this.cam.panX = 0;
      this.cam.panY = 0;
    }
  }

  skipIntro() {
    this.cam.introT = 0;
  }

  addShake(amount) {
    this.shakeMag = Math.min(12, Math.max(this.shakeMag, amount));
  }

  addEmote(ballId, emoji) {
    this.emotes.push({ ballId, emoji, life: 0, maxLife: 2.2 });
  }

  addCallout(x, y, text, color = '#fff7e0', stroke = '#3b2b20', scale = 1.0) {
    const cx = clamp(x, 86, BOARD_W - 86);
    const cy = clamp(y, 54, BOARD_H - 44);
    // Avoid duplicate identical popups in the same burst
    for (const c of this.callouts) {
      if (c.text === text && c.life < 0.25 && Math.abs(c.x - cx) < 90) return;
    }
    // Stack any overlapping nearby callouts upward cleanly so two texts never collide!
    const minGap = 28;
    for (let pass = 0; pass < 3; pass++) {
      let moved = false;
      for (const c of this.callouts) {
        const cCurY = c.y - (c.life / c.maxLife) * 38;
        if (Math.abs(c.x - cx) < 155 && Math.abs(cCurY - cy) < minGap) {
          c.y -= (minGap - (cy - cCurY) + 4);
          moved = true;
        }
      }
      if (!moved) break;
    }
    this.callouts.push({ x: cx, y: cy, text, color, stroke, scale, life: 0, maxLife: 1.02 });
  }

  spawnParticles(x, y, count, color, speedMin = 40, speedMax = 165, size = 4.5, gravity = 140, shape = 'circle') {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = speedMin + Math.random() * (speedMax - speedMin);
      this.particles.push({
        x, y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 40,
        size: size * (0.65 + Math.random() * 0.75),
        color,
        life: 0,
        maxLife: 0.38 + Math.random() * 0.42,
        gravity,
        shape,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 12,
      });
    }
  }

  spawnConfetti(x, y) {
    const colors = ['#ff5a5f', '#35a7ff', '#ffd166', '#56d37c', '#ffffff', '#c77dff'];
    for (let i = 0; i < 72; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 90 + Math.random() * 290;
      this.particles.push({
        x, y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 135,
        size: 5 + Math.random() * 5.5,
        color: colors[i % colors.length],
        life: 0,
        maxLife: 1.0 + Math.random() * 0.9,
        gravity: 340,
        shape: 'confetti',
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 15,
      });
    }
  }

  spawnRipple(x, y, color = '#ffffff', maxR = 44) {
    this.ripples.push({ x, y, color, maxR, life: 0, maxLife: 0.55 });
  }

  // Gently rustle/wiggle nearby off-fairway diorama props on impacts!
  pokeNearbyDecor(level, x, y, radius = 145) {
    const decor = level?.decor || [];
    for (let i = 0; i < decor.length; i++) {
      const d = decor[i];
      if (hypot(d.x - x, d.y - y) <= radius) {
        this.decorAnim[i] = { wiggle: 1.0, glow: 0.9 };
        if (d.type === 'tree' || d.type === 'sakura_tree' || d.type === 'bush') {
          const leafCol = d.type === 'sakura_tree' || level.theme === 'sakura' ? '#ffb7d0' : '#74db88';
          this.spawnParticles(d.x, d.y - 14, 3, leafCol, 22, 65, 3.6, 55, 'petal');
        }
      }
    }
  }

  // Tap-to-play interactive off-fairway props (strictly outside playable floors!)
  tapPropAt(level, bx, by) {
    if (!level) return null;
    for (const f of level.floors || []) {
      if (pointInsideFloor(bx, by, f, 4)) return null;
    }
    for (const ov of level.overpasses || []) {
      if (pointInsideFloor(bx, by, ov, 4)) return null;
    }
    const decor = level.decor || [];
    for (let i = 0; i < decor.length; i++) {
      const d = decor[i];
      const hitR = 26 * (d.scale ?? 1);
      if (hypot(bx - d.x, by - (d.y - 8)) <= hitR) {
        this.decorAnim[i] = { wiggle: 1.25, glow: 1.0 };
        if (d.type === 'sakura_tree' || (d.type === 'tree' && level.theme === 'sakura')) {
          this.spawnParticles(d.x, d.y - 18, 7, '#ffb8d1', 28, 85, 4.2, 48, 'petal');
        } else if (d.type === 'tree' || d.type === 'bush') {
          this.spawnParticles(d.x, d.y - 16, 6, '#75db89', 26, 80, 3.8, 55, 'petal');
        } else if (d.type === 'lantern' || d.type === 'chime_post' || d.type === 'torii') {
          this.spawnParticles(d.x, d.y - 16, 5, '#ffe066', 24, 72, 4.2, -18, 'note');
          this.spawnRipple(d.x, d.y - 10, '#ffe066', 30);
        } else if (d.type === 'mushroom') {
          this.spawnParticles(d.x, d.y - 12, 7, '#5eead4', 25, 78, 3.6, -24, 'circle');
          this.spawnRipple(d.x, d.y - 4, '#5eead4', 28);
        } else {
          this.spawnParticles(d.x, d.y - 8, 5, d.color || '#ffe066', 25, 75, 3.5, 40, 'circle');
        }
        return { type: d.type, idx: i, x: d.x, y: d.y };
      }
    }
    return null;
  }

  handlePhysicsEvents(events, world, level = null) {
    for (const ev of events) {
      const ball = world.balls.find(b => b.id === ev.ballId) || world.balls[0];
      if (ev.type === 'wall') {
        if (ball) {
          this.ballSquash[ball.id] = { amt: Math.min(0.3, 0.08 + ev.speed / 2100), ang: Math.atan2(ball.vy, ball.vx) };
        }
        if (ev.speed > 120) {
          this.spawnParticles(ev.x, ev.y, 4, ev.material === 'brass' ? '#ffe082' : '#f7e4c6', 35, 115, 3.3, 60);
          if (level && ev.speed > 260) this.pokeNearbyDecor(level, ev.x, ev.y, 130);
        }
      } else if (ev.type === 'land') {
        if (ball) this.ballSquash[ball.id] = { amt: 0.24, ang: 0 };
        const col = ev.surface === 'sand' ? '#f2c572' : ev.surface === 'ice' ? '#c8f5ff' : '#ffffff';
        this.spawnParticles(ev.x, ev.y, 7, col, 28, 95, 3.8, 55);
        this.spawnRipple(ev.x, ev.y, col, 26);
      } else if (ev.type === 'stick') {
        this.addShake(2.6);
        this.spawnParticles(ev.x, ev.y, 12, '#ffca3a', 35, 130, 4.8, 90);
        this.spawnRipple(ev.x, ev.y, '#ffd166', 38);
        this.addCallout(ev.x, ev.y - 24, 'STUCK! 🍯', '#fff3b0', '#7a4908', 0.9);
      } else if (ev.type === 'crate_smash' || ev.type === 'puck_crate_smash') {
        if (ev.type === 'crate_smash' && ev.byPuck) continue;
        this.addShake(6.5);
        this.spawnParticles(ev.x, ev.y, 16, '#d9954c', 80, 260, 6.5, 240, 'confetti');
        this.spawnParticles(ev.x, ev.y, 8, '#f5d298', 50, 180, 4.5, 180, 'confetti');
        this.spawnRipple(ev.x, ev.y, '#ffe099', 54);
        if (level) this.pokeNearbyDecor(level, ev.x, ev.y, 180);
        this.addCallout(
          ev.x, ev.y - 26,
          ev.type === 'puck_crate_smash' ? 'PUCK SMASH!! 💥' : 'SMASH!! 💥',
          '#fff2b2', '#6b2a14'
        );
      } else if (ev.type === 'drum_bounce') {
        if (ev.id !== undefined) this.drumPulse[ev.id] = 1.0;
        if (ball) {
          this.ballSquash[ball.id] = { amt: 0.28, ang: Math.PI / 2 };
          if ((ev.skipCount || 1) >= 2) this.ballStarryTimer[ball.id] = 0.65;
        }
        this.addShake(3.2);
        const isLily = ev.kind === 'lily';
        const isGrotto = level?.theme === 'grotto';
        const col = isLily ? '#8cf0d8' : isGrotto ? '#5eead4' : '#ffe082';
        this.spawnParticles(ev.x, ev.y, 12, col, 48, 165, 4.4, 60, isLily ? 'circle' : 'petal');
        this.spawnRipple(ev.x, ev.y, col, 48);
        if (isLily) this.koiScare = 1.0;
        if (ev.targetLayer === 1) {
          this.addCallout(ev.x, ev.y - 26, 'VAULT UP! ⇑', '#fff4b8', '#6b3e06', 0.92);
        } else if ((ev.skipCount || 1) >= 2) {
          this.addCallout(ev.x, ev.y - 26, `SKIP ×${ev.skipCount}!`, '#d5fff3', '#0e5e4f', 0.92);
        } else {
          this.addCallout(ev.x, ev.y - 24, isLily ? 'HOP!' : 'BOING!', '#fff4c4', '#6b3610', 0.88);
        }
      } else if (ev.type === 'drum_thud') {
        if (ev.id !== undefined) this.drumPulse[ev.id] = 0.55;
        this.addShake(2.4);
        this.spawnParticles(ev.x, ev.y, 7, '#cbd5e1', 25, 85, 3.8, 90);
        this.addCallout(ev.x, ev.y - 24, 'GROUNDED! ⚓', '#e2e8f0', '#1e293b', 0.85);
      } else if (ev.type === 'puck_hit') {
        this.addShake(ev.heavy ? 5.2 : 2.8);
        this.spawnParticles(ev.x, ev.y, ev.heavy ? 12 : 8, ev.heavy || ev.blocked ? '#cbd5e1' : '#ffd166', 45, 165, 4.0, 50);
        this.spawnRipple(ev.x, ev.y, ev.heavy || ev.blocked ? '#e2e8f0' : '#ffe082', 36);
        if (ev.blocked) {
          this.addCallout(ev.x, ev.y - 24, 'NEEDS HEAVY! ⚓', '#e2e8f0', '#1e293b', 0.84);
        }
      } else if (ev.type === 'puck_respawn') {
        const isRecall = ev.reason === 'recall';
        const col = isRecall ? '#ffd166' : '#80e5ff';
        const rx = ev.toX ?? ev.x ?? 0;
        const ry = ev.toY ?? ev.y ?? 0;
        if (ev.fromX !== undefined && ev.fromY !== undefined) {
          this.spawnRipple(ev.fromX, ev.fromY, col, 38);
          this.spawnParticles(ev.fromX, ev.fromY, 8, col, 30, 110, 3.6, 80);
        }
        this.spawnParticles(rx, ry, 12, col, 40, 145, 4.2, 40);
        this.spawnRipple(rx, ry, col, 44);
        this.addCallout(rx, ry - 24, isRecall ? 'RECALLED! ↺' : 'PUCK RESET', '#fff5cc', '#6b4208', 0.85);
      } else if (ev.type === 'chime_ring') {
        if (ev.id !== undefined) this.chimeRingAnim[ev.id] = 1.0;
        this.circuitFlash.gold = 1.0;
        this.addShake(ev.complete ? 4.4 : 2.2);
        this.spawnParticles(ev.x, ev.y - 10, ev.complete ? 16 : 8, '#ffe066', 45, 175, 5.2, -30, 'note');
        this.spawnRipple(ev.x, ev.y, '#ffe066', ev.complete ? 62 : 42);
        if (ev.complete && ball) this.ballStarryTimer[ball.id] = 0.85;
        if (ev.complete && ev.total > 0) {
          this.addCallout(ev.x, ev.y - 30, 'GOLD UNLOCKED! ★', '#fff6b0', '#6b4206', 0.98);
        } else if (ev.total > 0) {
          this.addCallout(ev.x, ev.y - 26, `♪ ${ev.rung}/${ev.total}`, '#fff6b0', '#6b4206', 0.88);
        } else {
          this.addCallout(ev.x, ev.y - 24, '♪', '#fff6b0', '#6b4206', 0.9);
        }
      } else if (ev.type === 'phew' || ev.type === 'near_water') {
        if (ball) this.ballPhewTimer[ball.id] = 0.9;
        this.addCallout(ev.x, ev.y - 26, 'PHEW!', '#d6f5ff', '#1b5f85', 0.82);
      } else if (ev.type === 'cannon_enter') {
        this.addShake(2.5);
        this.spawnRipple(ev.x, ev.y, '#ffd166', 44);
      } else if (ev.type === 'cannon_fire') {
        this.addShake(7.5);
        this.spawnParticles(ev.x + Math.cos(ev.angle) * 28, ev.y + Math.sin(ev.angle) * 28, 18, '#ffffff', 70, 220, 6.5, 40);
        this.spawnParticles(ev.x + Math.cos(ev.angle) * 26, ev.y + Math.sin(ev.angle) * 26, 12, '#ffb703', 90, 250, 4.5, 70);
        this.spawnRipple(ev.x, ev.y, '#ffe066', 64);
        if (level) this.pokeNearbyDecor(level, ev.x, ev.y, 200);
        this.addCallout(ev.x, ev.y - 34, 'BOOM!!', '#fff0a6', '#7a2510');
      } else if (ev.type === 'coin') {
        if (ball) this.ballStarryTimer[ball.id] = 0.7;
        this.spawnParticles(ev.x, ev.y, 14, '#ffe066', 50, 180, 4.5, 60, 'star');
        this.spawnRipple(ev.x, ev.y, '#ffe066', 42);
        this.addCallout(ev.x, ev.y - 24, '+1 ★', '#fff6b0', '#7a4e08');
      } else if (ev.type === 'pickup') {
        const isSticky = ev.kind === 'sticky';
        this.spawnParticles(ev.x, ev.y, 14, isSticky ? '#ffd166' : '#94a3b8', 55, 175, 4.8, 50);
        this.spawnRipple(ev.x, ev.y, '#ffffff', 44);
        this.addCallout(ev.x, ev.y - 26, isSticky ? '+1 STICKY!' : '+1 HEAVY!', '#ffffff', '#2d3748', 0.9);
      } else if (ev.type === 'ball_bump') {
        this.addShake(2.8);
        this.spawnParticles(ev.x, ev.y, 8, '#ffffff', 45, 140, 3.6, 50);
        this.addCallout(ev.x, ev.y - 22, 'BONK!', '#fff4cc', '#4a2e1b', 0.9);
      } else if (ev.type === 'bumper') {
        this.bumperPulse[ev.id] = 1.0;
        this.addShake(ev.kind === 'spring' ? 4.8 : 3.2);
        const col = ev.kind === 'spring' ? '#ff6b6b' : ev.kind === 'gear' ? '#ffd166' : '#ffffff';
        this.spawnParticles(ev.x, ev.y, 10, col, 60, 195, 4.6, 40);
        this.spawnRipple(ev.x, ev.y, col, 50);
        if (ev.kind === 'spring') {
          if (ball && (ev.combo || 1) >= 3) this.ballStarryTimer[ball.id] = 0.6;
          this.addCallout(ev.x, ev.y - 26, ev.combo > 2 ? `BOING ×${ev.combo}!` : 'BOING!', '#fff3b0', '#7a2525', 0.92);
        }
      } else if (ev.type === 'toggle') {
        this.circuitFlash.toggle = 1.0;
        this.addShake(3.2);
        const isBlue = ev.to === 'blue';
        this.addCallout(ev.x, ev.y - 26, isBlue ? 'BLUE ON △' : 'RED ON ○', isBlue ? '#bfe8ff' : '#ffd0d2', isBlue ? '#174e78' : '#7a1f24', 0.9);
      } else if (ev.type === 'gear') {
        this.circuitFlash.gear = 1.0;
        this.addShake(3.6);
        this.spawnParticles(ev.x, ev.y, 10, '#ffd166', 50, 165, 4.2, 40);
        this.addCallout(ev.x, ev.y - 26, 'GEAR SHIFT!', '#fff0a8', '#5e3c0e', 0.9);
      } else if (ev.type === 'vane') {
        this.spawnParticles(ev.x, ev.y, 6, '#ffe082', 45, 130, 3.5, 40);
      } else if (ev.type === 'pipe') {
        this.addShake(4.4);
        this.spawnParticles(ev.fromX, ev.fromY, 12, ev.color, 40, 145, 4.6, 20);
        this.spawnParticles(ev.toX, ev.toY, 18, ev.color, 75, 220, 5.2, 30);
        this.spawnRipple(ev.fromX, ev.fromY, ev.color, 46);
        this.spawnRipple(ev.toX, ev.toY, ev.color, 54);
        this.addCallout(ev.toX, ev.toY - 26, 'WARP!', '#fff4b8', '#66430a', 0.92);
      } else if (ev.type === 'lipout') {
        this.addShake(2.4);
        this.addCallout(ev.x, ev.y - 26, 'LIP OUT!', '#ffe0b2', '#6b2c1a', 0.9);
      } else if (ev.type === 'water') {
        this.addShake(3.6);
        this.koiScare = 1.0;
        const isForge = level?.theme === 'forge';
        this.spawnParticles(ev.x, ev.y, 20, isForge ? '#ffbe55' : '#b5f3ff', 50, 180, 5, 220);
        this.spawnRipple(ev.x, ev.y, isForge ? '#ffe082' : '#ffffff', 58);
        this.spawnRipple(ev.x, ev.y, isForge ? '#ff8c38' : '#80e5ff', 38);
        this.addCallout(ev.x, ev.y - 22, isForge ? 'SIZZLE!' : 'SPLASH!', isForge ? '#ffe4a8' : '#d2f8ff', isForge ? '#7a2c0c' : '#165b78', 0.92);
      } else if (ev.type === 'prism_split') {
        this.addShake(4.2);
        this.spawnParticles(ev.x, ev.y, 18, '#5eead4', 60, 210, 4.8, 30);
        this.spawnParticles(ev.x, ev.y, 12, '#f0abfc', 50, 175, 4.2, 20);
        this.spawnRipple(ev.x, ev.y, '#67e8f9', 56);
        this.addCallout(ev.x, ev.y - 28, 'TWIN SPLIT! 💎', '#ccfbf1', '#115e59', 0.95);
      } else if (ev.type === 'hold_change') {
        const ch = ev.channel || 'emerald';
        this.circuitFlash[ch] = 1.0;
        this.addShake(ev.active ? 2.6 : 1.4);
        const col = ch === 'amber' ? '#f59e0b' : '#34d399';
        this.spawnRipple(ev.x, ev.y, col, 48);
        if (ev.active) {
          this.addCallout(
            ev.x, ev.y - 26,
            ch === 'amber' ? 'AMBER HELD! ■' : 'HELD OPEN! ◆',
            ch === 'amber' ? '#fef3c7' : '#a7f3d0',
            ch === 'amber' ? '#78350f' : '#065f46',
            0.9
          );
        }
      } else if (ev.type === 'cup') {
        this.addShake(3.8);
        this.spawnConfetti(ev.x, ev.y);
        this.spawnRipple(ev.x, ev.y, '#ffe066', 74);
        const banks = ev.banks || 0;
        const txt = ev.dunk
          ? 'SWISH!!'
          : banks >= 2
            ? `${banks}-BANK IN!!`
            : 'NICE IN!';
        this.addCallout(ev.x, ev.y - 36, txt, '#fff6a9', '#2b5e2e', 1.08);
      }
    }
  }

  update(dt, level, world, focusBall = null, aimState = null) {
    this.time += dt;
    const fb = focusBall || world.balls[0];

    // Smooth channel animations (Red/Blue, Emerald/Amber Hold Pads, Gold Chimes!)
    const targetToggle = world.toggle === 'blue' ? 1 : 0;
    this.toggleAnim += (targetToggle - this.toggleAnim) * Math.min(1, dt * 15);
    const tEm = world.holdActive?.emerald ? 1 : 0;
    const tAm = world.holdActive?.amber ? 1 : 0;
    const tGo = world.unlockedChimes?.gold ? 1 : 0;
    this.holdAnim.emerald += (tEm - this.holdAnim.emerald) * Math.min(1, dt * 14);
    this.holdAnim.amber += (tAm - this.holdAnim.amber) * Math.min(1, dt * 14);
    this.chimeChannelAnim.gold += (tGo - this.chimeChannelAnim.gold) * Math.min(1, dt * 12);

    // Smooth turntable visual rotation!
    const tts = level.turntables || [];
    for (let i = 0; i < tts.length; i++) {
      const tt = tts[i];
      if (!worldChannelActive(tt.channel, world)) continue;
      const inv = tt.invertChannel && worldChannelActive(tt.invertChannel, world) ? -1 : 1;
      const cur = this.turntableAngles[i] || 0;
      this.turntableAngles[i] = cur + (tt.omega ?? 1.4) * inv * dt;
    }

    // Smooth brass vanes
    for (let i = 0; i < (level.vanes || []).length; i++) {
      const v = level.vanes[i];
      const g = String(v.group ?? 0);
      const targetA = world.gearStates[g] ? v.angle1 : v.angle0;
      const curA = this.vaneAngles[i] ?? targetA;
      this.vaneAngles[i] = lerpAngle(curA, targetA, Math.min(1, dt * 16));
    }

    // Pulse & micro-reaction decays
    for (const map of [this.bumperPulse, this.drumPulse, this.chimeRingAnim]) {
      for (const k of Object.keys(map)) {
        map[k] = Math.max(0, map[k] - dt * 3.8);
        if (map[k] === 0) delete map[k];
      }
    }
    for (const k of Object.keys(this.decorAnim)) {
      this.decorAnim[k].wiggle = Math.max(0, this.decorAnim[k].wiggle - dt * 2.4);
      this.decorAnim[k].glow = Math.max(0, this.decorAnim[k].glow - dt * 1.6);
      if (this.decorAnim[k].wiggle === 0 && this.decorAnim[k].glow === 0) delete this.decorAnim[k];
    }
    for (const k of Object.keys(this.ballStarryTimer)) {
      this.ballStarryTimer[k] = Math.max(0, this.ballStarryTimer[k] - dt);
      if (this.ballStarryTimer[k] === 0) delete this.ballStarryTimer[k];
    }
    for (const k of Object.keys(this.ballPhewTimer)) {
      this.ballPhewTimer[k] = Math.max(0, this.ballPhewTimer[k] - dt);
      if (this.ballPhewTimer[k] === 0) delete this.ballPhewTimer[k];
    }
    for (const k of Object.keys(this.circuitFlash)) {
      this.circuitFlash[k] = Math.max(0, this.circuitFlash[k] - dt * 1.8);
    }
    this.koiScare = Math.max(0, this.koiScare - dt * 0.8);

    // Idle ball curiosity timer (looks toward cup & bobs lightly after 5s stationary)
    if (fb && !fb.moving && !fb.inCup && !(aimState && aimState.active)) {
      this.idleTime += dt;
    } else {
      this.idleTime = 0;
    }

    // Flag lift if ANY ball nears cup
    let minCupDist = 9999;
    let anyInCup = false;
    for (const b of world.balls) {
      if ((b.layer || 0) === (level.cup.layer || 0)) {
        const d = hypot(b.x - level.cup.x, b.y - level.cup.y);
        if (d < minCupDist) minCupDist = d;
        if (b.inCup) anyInCup = true;
      }
    }
    this.flagLift += (((minCupDist < 80 || anyInCup) ? 1 : 0) - this.flagLift) * Math.min(1, dt * 10);

    // Cinematic Dynamic Camera!
    if (this.cam.introT > 0) {
      this.cam.introT = Math.max(0, this.cam.introT - dt * 1.25);
      const e = this.cam.introT * this.cam.introT * (3 - 2 * this.cam.introT);
      this.cam.targetPanX = this.cam.introFromX * e;
      this.cam.targetPanY = this.cam.introFromY * e;
      this.cam.targetZoom = 1 + 0.06 * e;
    } else {
      let tz = this.cam.userZoom;
      let tpx = this.cam.userPanX;
      let tpy = this.cam.userPanY;

      if (aimState && aimState.active && aimState.power01 > 0.08) {
        tpx -= Math.cos(aimState.angle) * aimState.power01 * 22;
        tpy -= Math.sin(aimState.angle) * aimState.power01 * 18;
      } else if (fb && fb.moving && !fb.inCup && (fb.layer || 0) === (level.cup.layer || 0)) {
        const d = hypot(fb.x - level.cup.x, fb.y - level.cup.y);
        const spd = hypot(fb.vx, fb.vy);
        if (d < 92 && spd < 240) {
          const factor = 1 - d / 92;
          tz = Math.max(tz, 1 + factor * (0.14 + this.slowMoVisual * 0.08));
          tpx += (BOARD_W / 2 - level.cup.x) * factor * 0.24;
          tpy += (BOARD_H / 2 - level.cup.y) * factor * 0.24;
        }
      }
      this.cam.targetZoom = tz;
      this.cam.targetPanX = tpx;
      this.cam.targetPanY = tpy;
    }
    const camEase = Math.min(1, dt * 7);
    this.cam.zoom += (this.cam.targetZoom - this.cam.zoom) * camEase;
    this.cam.panX += (this.cam.targetPanX - this.cam.panX) * camEase;
    this.cam.panY += (this.cam.targetPanY - this.cam.panY) * camEase;

    // Camera shake decay
    if (this.shakeMag > 0.05) {
      this.shakeMag *= Math.exp(-16 * dt);
      this.shakeX = (Math.random() - 0.5) * 2 * this.shakeMag;
      this.shakeY = (Math.random() - 0.5) * 2 * this.shakeMag;
    } else {
      this.shakeMag = 0;
      this.shakeX = 0;
      this.shakeY = 0;
    }

    // Squash decay + custom ball trails (including 4 brand-new trails!)
    for (const b of world.balls) {
      if (this.ballSquash[b.id]) {
        this.ballSquash[b.id].amt *= Math.exp(-16 * dt);
        if (this.ballSquash[b.id].amt < 0.01) delete this.ballSquash[b.id];
      }
      if (b.moving && !b.inWater && b.trail && b.trail !== 'classic' && Math.random() < 0.55) {
        const zLift = (b.z || 0) * 1.18;
        let col = '#fff5b8';
        let shape = 'circle';
        let grav = 15;
        let sz = 3.6;
        if (b.trail === 'rainbow') col = `hsl(${(this.time * 260) % 360}, 92%, 66%)`;
        else if (b.trail === 'flame') col = Math.random() < 0.5 ? '#ff6b35' : '#ffd166';
        else if (b.trail === 'bubbles') { col = '#a5f3fc'; sz = 4.2; grav = -40; }
        else if (b.trail === 'petals') { col = Math.random() < 0.5 ? '#ffb8d1' : '#ffe3ee'; shape = 'petal'; sz = 4.4; grav = 28; }
        else if (b.trail === 'sparks') { col = Math.random() < 0.5 ? '#ffd166' : '#ff9f43'; shape = 'star'; sz = 3.6; grav = 45; }
        else if (b.trail === 'notes') { col = Math.random() < 0.5 ? '#ffe066' : '#7dd3fc'; shape = 'note'; sz = 5.4; grav = -26; }
        else if (b.trail === 'ribbon') { col = `hsl(${(215 + Math.sin(this.time * 4) * 55) % 360}, 96%, 78%)`; shape = 'star'; sz = 4.8; grav = -8; }
        this.particles.push({
          x: b.x + (Math.random() - 0.5) * 6,
          y: b.y - zLift + (Math.random() - 0.5) * 6,
          vx: (Math.random() - 0.5) * 20,
          vy: (Math.random() - 0.5) * 18 - (grav < 0 ? 18 : 0),
          size: sz,
          color: col,
          life: 0,
          maxLife: 0.42,
          gravity: grav,
          shape,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 9,
        });
      }
    }

    // Particles, Ripples, Callouts, Emotes
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) { this.particles.splice(i, 1); continue; }
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.shape === 'confetti' || p.shape === 'petal') {
        p.vx *= Math.exp(-1.5 * dt);
        p.rot += p.vrot * dt;
      }
    }
    for (let i = this.ripples.length - 1; i >= 0; i--) {
      this.ripples[i].life += dt;
      if (this.ripples[i].life >= this.ripples[i].maxLife) this.ripples.splice(i, 1);
    }
    for (let i = this.callouts.length - 1; i >= 0; i--) {
      this.callouts[i].life += dt;
      if (this.callouts[i].life >= this.callouts[i].maxLife) this.callouts.splice(i, 1);
    }
    for (let i = this.emotes.length - 1; i >= 0; i--) {
      this.emotes[i].life += dt;
      if (this.emotes[i].life >= this.emotes[i].maxLife) this.emotes.splice(i, 1);
    }
  }

  getEffectiveTransform(base) {
    const s = base.scale * this.cam.zoom;
    const cx = base.ox + (BOARD_W * base.scale) / 2;
    const cy = base.oy + (BOARD_H * base.scale) / 2;
    return {
      scale: s,
      ox: cx - (BOARD_W * s) / 2 + this.cam.panX * base.scale,
      oy: cy - (BOARD_H * s) / 2 + this.cam.panY * base.scale,
    };
  }

  inspectAt(level, world, bx, by) {
    for (const ch of level.chimes || []) {
      if (hypot(bx - ch.x, by - ch.y) <= (ch.r ?? 16) + 12) {
        return {
          kind: ch.channel || 'gold',
          label: ch.channel
            ? 'Musical Chime Bell — ring every bell on the hole to open Gold ★ gates!'
            : 'Musical Bell Toy — hit it for a playful chime!',
          x: ch.x, y: ch.y,
        };
      }
    }
    for (const d of level.drums || []) {
      if (hypot(bx - d.x, by - d.y) <= (d.r ?? 24) + 10) {
        if (d.kind === 'lily') {
          return { kind: 'drum', label: 'Floating Lotus Lilypad — skip across water (CHIP chains, STICKY parks safe!)', x: d.x, y: d.y };
        }
        return {
          kind: 'drum',
          label: d.targetLayer === 1
            ? 'Vault Bounce Drum — launches you UP to the upper deck! (HEAVY stays grounded)'
            : 'Bounce Drum — hops walls keeping speed! (STICKY parks, HEAVY stays grounded)',
          x: d.x, y: d.y,
        };
      }
    }
    for (const wp of world.pucks || []) {
      if (hypot(bx - wp.x, by - wp.y) <= (wp.r ?? 16) + 10) {
        return {
          kind: 'puck',
          label: wp.heavyOnly
            ? 'Heavy Iron Puck — needs HEAVY (4) to shove onto Hold Pads or smash crates!'
            : 'Tinker Push-Puck — knock it onto Hold Pads, switches, or smash crates at speed!',
          x: wp.x, y: wp.y,
        };
      }
    }
    for (const wp of world.pucks || []) {
      if (hypot(wp.x - wp.originX, wp.y - wp.originY) > 22 && hypot(bx - wp.originX, by - wp.originY) <= (wp.r ?? 16) + 8) {
        return { kind: 'puck', label: 'Puck Recall Coaster — roll over to snap a stuck Push-Puck back home!', x: wp.originX, y: wp.originY };
      }
    }
    for (const pr of level.prisms || []) {
      if (hypot(bx - pr.x, by - pr.y) <= (pr.r ?? 22) + 12) {
        return { kind: 'prism', label: 'Crystal Split Prism — splits your ball into Twin A & B! (Tab to switch)', x: pr.x, y: pr.y };
      }
    }
    for (const hp of level.holdPlates || []) {
      if (bx >= hp.x && bx <= hp.x + hp.w && by >= hp.y && by <= hp.y + hp.h) {
        const isAmber = hp.channel === 'amber';
        return {
          kind: isAmber ? 'amber' : 'emerald',
          label: isAmber
            ? 'Amber Hold-Down Pad ■ — park a Push-Puck or ball here to keep Amber gates open!'
            : 'Emerald Hold-Down Pad ◆ — park a ball or Push-Puck here to keep Emerald gates open!',
          x: hp.x + hp.w / 2, y: hp.y,
        };
      }
    }
    for (const c of level.cannons || []) {
      if (hypot(bx - c.x, by - c.y) <= (c.r ?? 24) + 12) {
        return { kind: 'cannon', label: 'Sweeping Brass Cannon — roll in, wait for aim, Click/Space to FIRE!', x: c.x, y: c.y };
      }
    }
    for (const tr of level.layerTransitions || []) {
      if (bx >= tr.x && bx <= tr.x + tr.w && by >= tr.y && by <= tr.y + tr.h) {
        return { kind: 'ramp', label: 'Wooden Overpass Ramp — roll smoothly between lower & upper decks!', x: tr.x + tr.w / 2, y: tr.y };
      }
    }
    for (const tt of level.turntables || []) {
      if (hypot(bx - tt.x, by - tt.y) <= tt.r) {
        return {
          kind: tt.invertChannel ? 'toggle' : 'turntable',
          label: tt.invertChannel
            ? 'Reversible Turntable — curves moving shots (Red/Blue flips spin; HEAVY resists!)'
            : 'Clockwork Turntable — swirls moving shots in a curve (HEAVY resists, CHIP hops!)',
          x: tt.x, y: tt.y - tt.r * 0.4,
        };
      }
    }
    for (let i = 0; i < (level.crates || []).length; i++) {
      if (world.brokenCrates[i]) continue;
      const cr = level.crates[i];
      if (bx >= cr.x && bx <= cr.x + cr.w && by >= cr.y - 16 && by <= cr.y + cr.h) {
        return { kind: 'crate', label: 'Cracked Crate — smash using HEAVY (4), Cannon, or a fast Push-Puck!', x: cr.x + cr.w / 2, y: cr.y };
      }
    }
    for (const cv of level.conveyors || []) {
      if (bx >= cv.x && bx <= cv.x + cv.w && by >= cv.y && by <= cv.y + cv.h) {
        return {
          kind: cv.invertChannel ? 'toggle' : 'conveyor',
          label: cv.invertChannel ? 'Reversible Conveyor — flips direction when Red/Blue toggles!' : 'Conveyor Belt — carries balls & Push-Pucks along arrows',
          x: cv.x + cv.w / 2, y: cv.y + 12,
        };
      }
    }
    for (const mv of level.movers || []) {
      if (mv.kind === 'spinner') {
        if (hypot(bx - mv.cx, by - mv.cy) <= (mv.halfLen || 60)) {
          return {
            kind: mv.invertChannel ? 'toggle' : 'spinner',
            label: mv.height === 'low'
              ? 'Low Striped Windmill — time your shot or CHIP right over the spinning blades!'
              : 'Spinning Windmill Sail — time the gap or bank off the turning sail!',
            x: mv.cx, y: mv.cy - 20,
          };
        }
        continue;
      }
      const pose = getMoverPose(mv, world.simTime);
      if (bx >= pose.x && bx <= pose.x + pose.w && by >= pose.y && by <= pose.y + pose.h) {
        return {
          kind: 'mover',
          label: mv.kind === 'wall' ? 'Moving Clockwork Gate — time your shot or STICKY grab!' : 'Clockwork Ferry — roll on (or STICKY) to ride across!',
          x: pose.x + pose.w / 2, y: pose.y,
        };
      }
    }
    for (const b of level.bumpers || []) {
      if (hypot(bx - b.x, by - b.y) <= b.r + 12) {
        if (b.kind === 'toggle') return { kind: 'toggle', label: 'Toggle Switch — flips Red ○ / Blue △ contraptions!', x: b.x, y: b.y };
        if (b.kind === 'gear') return { kind: 'gear', label: 'Brass Gear Switch — rotates linked Vanes 90°', x: b.x, y: b.y };
        return { kind: 'spring', label: 'Pinball Spring — bouncy combo bumper!', x: b.x, y: b.y };
      }
    }
    for (const pl of level.plates || []) {
      if (bx >= pl.x && bx <= pl.x + pl.w && by >= pl.y && by <= pl.y + pl.h) {
        return {
          kind: pl.kind,
          label: pl.heavyOnly
            ? 'Heavy Floor Plate ⚓ — only HEAVY (4) or an Iron Puck can press this switch!'
            : 'Floor Switch Plate — rolling flips switches (CHIP hops right over!)',
          x: pl.x + pl.w / 2, y: pl.y,
        };
      }
    }
    for (const p of level.pipes || []) {
      if (hypot(bx - p.x, by - p.y) <= p.r + 10) {
        return {
          kind: 'pipe', pipeId: p.id, targetId: p.targetId,
          label: p.mode === 'both'
            ? 'Two-Way Warp Pipe — enter from either end preserving momentum!'
            : p.mode === 'in'
              ? 'Warp Pipe IN — preserves momentum & can jump layers!'
              : 'Warp Pipe OUT — launches along painted arrow!',
          x: p.x, y: p.y,
        };
      }
    }
    for (const m of level.magnets || []) {
      if (hypot(bx - m.x, by - m.y) <= m.coreR + 24) {
        return {
          kind: 'magnet',
          label: (m.polarity ?? 1) > 0
            ? 'Attract Magnet — curves normal balls inward (HEAVY ignores!)'
            : 'Repulsor Magnet — pushes normal balls away (HEAVY ignores!)',
          x: m.x, y: m.y,
        };
      }
    }
    for (const v of level.vanes || []) {
      if (hypot(bx - v.cx, by - v.cy) <= v.halfLen) {
        return {
          kind: 'gear',
          label: v.rotatesOnHit ? 'Trigger Brass Vane — bouncing rotates ALL gears 90°!' : 'Brass Vane — rotates 90° when gears shift',
          x: v.cx, y: v.cy,
        };
      }
    }
    for (const f of level.fans || []) {
      if (bx >= f.x && bx <= f.x + f.w && by >= f.y && by <= f.y + f.h) {
        return {
          kind: f.channel ? 'toggle' : 'fan',
          label: f.channel ? `Pinwheel Fan (${f.channel.toUpperCase()} active) — HEAVY ignores wind!` : 'Pinwheel Fan — strong crosswind (HEAVY ignores!)',
          x: f.x + f.w / 2, y: f.y + 14,
        };
      }
    }
    return null;
  }

  // --------------------------------------------------------------------------
  // MAIN RENDER PIPELINE (Layer 0 -> Ramps -> Layer 1 -> Juice)
  // --------------------------------------------------------------------------
  render(ctx, viewW, viewH, baseTransform, level, world, aimState, focusBall = null, editorOverlay = null, extras = null) {
    this.ensurePatterns(ctx);
    const themeKey = level.theme || 'meadow';
    const theme = resolveTheme(themeKey);
    const eff = this.getEffectiveTransform(baseTransform);

    // 1. Living Atmospheric World Backdrop
    this.drawBackdrop(ctx, viewW, viewH, theme, themeKey);

    ctx.save();
    ctx.translate(eff.ox + this.shakeX, eff.oy + this.shakeY);
    ctx.scale(eff.scale, eff.scale);

    const hasLayer1 =
      (level.overpasses && level.overpasses.length > 0) ||
      (level.floors || []).some(f => f.layer === 1);

    // === LAYER 0 (Base Floating Diorama) ===
    this.drawDioramaBase(ctx, level, theme, themeKey, 0);
    this.drawWaterfalls(ctx, level, theme);
    this.drawSurfacesAndBridges(ctx, level, world, theme, themeKey, 0);
    this.drawTurntables(ctx, level, world, 0);
    this.drawMovingTrackAndPlatforms(ctx, level, world, theme);
    this.drawConveyors(ctx, level, world, 0);
    this.drawCircuits(ctx, level, world);
    if (!hasLayer1) this.drawLayerTransitions(ctx, level, world, theme);
    this.drawPlates(ctx, level, world, 0);
    this.drawHoldPlates(ctx, level, world, 0);
    this.drawPuckPedestals(ctx, level, world, 0);
    this.drawDrums(ctx, level, world, themeKey, 0);
    this.drawPrisms(ctx, level, 0);
    this.drawFans(ctx, level, world, 0);
    this.drawMagnetFields(ctx, level, world, 0);
    if ((level.tee.layer || 0) === 0) this.drawTee(ctx, level.tee);
    if ((level.cup.layer || 0) === 0) this.drawCup(ctx, level.cup);
    this.drawPickupsAndCoins(ctx, level, world, 0);
    this.drawPipes(ctx, level, 0);
    this.drawCannons(ctx, level, world, 0);
    this.drawOneWays(ctx, level, 0);
    this.drawWallsAndGates(ctx, level, world, theme, 0);
    this.drawCrates(ctx, level, world, 0);
    this.drawMovingWalls(ctx, level, world, theme);
    this.drawSegments(ctx, level, world, theme, 0);
    this.drawVanes(ctx, level, world, 0);
    this.drawSpinners(ctx, level, world, theme, 0);
    this.drawChimes(ctx, level, world, 0);
    this.drawBumpers(ctx, level, world, 0);
    this.drawMagnetCores(ctx, level, 0);
    this.drawPucks(ctx, level, world, 0, hasLayer1);

    // Layer 0 Trails & Balls (rendered BEFORE Overpasses so they roll cleanly UNDER!)
    this.drawBallsAndTrails(ctx, level, world, aimState, focusBall, 0, hasLayer1);

    // === LAYER 1 (Elevated Overpass Bridges, Slatted Ramps & Upper Terraces!) ===
    if (hasLayer1) {
      this.drawOverpassShadows(ctx, level);
      this.drawDioramaBase(ctx, level, theme, themeKey, 1);
      this.drawSurfacesAndBridges(ctx, level, world, theme, themeKey, 1);
      this.drawDropCliffMarkers(ctx, level);
      this.drawOverpasses(ctx, level, theme);
      this.drawLayerTransitions(ctx, level, world, theme);
      this.drawTurntables(ctx, level, world, 1);
      this.drawConveyors(ctx, level, world, 1);
      this.drawPlates(ctx, level, world, 1);
      this.drawHoldPlates(ctx, level, world, 1);
      this.drawPuckPedestals(ctx, level, world, 1);
      this.drawDrums(ctx, level, world, themeKey, 1);
      this.drawPrisms(ctx, level, 1);
      this.drawFans(ctx, level, world, 1);
      this.drawMagnetFields(ctx, level, world, 1);
      if ((level.tee.layer || 0) === 1) this.drawTee(ctx, level.tee);
      if ((level.cup.layer || 0) === 1) this.drawCup(ctx, level.cup);
      this.drawPickupsAndCoins(ctx, level, world, 1);
      this.drawPipes(ctx, level, 1);
      this.drawCannons(ctx, level, world, 1);
      this.drawOneWays(ctx, level, 1);
      this.drawWallsAndGates(ctx, level, world, theme, 1);
      this.drawCrates(ctx, level, world, 1);
      this.drawSegments(ctx, level, world, theme, 1);
      this.drawVanes(ctx, level, world, 1);
      this.drawSpinners(ctx, level, world, theme, 1);
      this.drawChimes(ctx, level, world, 1);
      this.drawBumpers(ctx, level, world, 1);
      this.drawMagnetCores(ctx, level, 1);
      this.drawPucks(ctx, level, world, 1, hasLayer1);
      this.drawBallsAndTrails(ctx, level, world, aimState, focusBall, 1, hasLayer1);
    }

    // Perimeter Diorama Props, Ripples, Cup Flag, Aim Preview, Particles, Callouts & Emotes!
    this.drawDecor(ctx, level, theme, themeKey);
    this.drawRipples(ctx);
    if (aimState && aimState.active && aimState.preview) {
      this.drawAimPreview(ctx, focusBall || world.balls[0], aimState);
    }
    this.drawFlag(ctx, level.cup, level);
    this.drawParticles(ctx);
    this.drawCallouts(ctx);
    this.drawEmotes(ctx, world);
    this.drawCannonPrompts(ctx, level, world);

    if (editorOverlay) editorOverlay(ctx);
    if (this.hoverInfo && (!aimState || !aimState.active)) {
      this.drawHoverTooltip(ctx, this.hoverInfo);
    }

    if (extras && extras.pbGhost) {
      this.drawPbGhost(ctx, extras.pbGhost);
    }

    ctx.restore();

    // Dramatic Slow-Mo Cinematic Vignette!
    if (this.slowMoVisual > 0.02) {
      ctx.save();
      const vg = ctx.createRadialGradient(viewW / 2, viewH / 2, Math.min(viewW, viewH) * 0.3, viewW / 2, viewH / 2, Math.max(viewW, viewH) * 0.72);
      vg.addColorStop(0, 'rgba(0,0,0,0)');
      vg.addColorStop(1, `rgba(28, 18, 42, ${this.slowMoVisual * 0.36})`);
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, viewW, viewH);
      ctx.restore();
    }
  }

  // --------------------------------------------------------------------------
  // Living Atmospheric World Backdrops (11 Themes!)
  // --------------------------------------------------------------------------
  drawBackdrop(ctx, w, h, theme, themeKey) {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, theme.skyTop);
    grad.addColorStop(0.55, theme.skyMid || theme.skyBottom);
    grad.addColorStop(1, theme.skyBottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    const t = this.time;
    const bg = theme.backdrop || themeKey;

    if (bg === 'clouds') {
      ctx.save();
      const sun = ctx.createRadialGradient(w * 0.14, h * 0.12, 10, w * 0.14, h * 0.12, w * 0.42);
      sun.addColorStop(0, 'rgba(255, 252, 214, 0.55)');
      sun.addColorStop(1, 'rgba(255, 252, 214, 0)');
      ctx.fillStyle = sun;
      ctx.fillRect(0, 0, w, h);

      for (let i = 0; i < 7; i++) {
        const cx = (((i * 270 + t * (9 + (i % 3) * 4)) % (w + 340)) - 170);
        const cy = 62 + (i % 4) * (h * 0.22);
        const sc = 0.8 + (i % 3) * 0.34;
        ctx.fillStyle = 'rgba(255,255,255,0.6)';
        ctx.beginPath();
        ctx.arc(cx, cy, 34 * sc, 0, Math.PI * 2);
        ctx.arc(cx + 28 * sc, cy - 11 * sc, 29 * sc, 0, Math.PI * 2);
        ctx.arc(cx + 58 * sc, cy, 25 * sc, 0, Math.PI * 2);
        ctx.arc(cx - 28 * sc, cy + 5 * sc, 23 * sc, 0, Math.PI * 2);
        ctx.fill();
      }
      for (let i = 0; i < 10; i++) {
        const m = this.motes[i];
        const bx = ((m.x * w + t * 18 + Math.sin(t * 2 + m.phase) * 20) % w);
        const by = (m.y * h + Math.cos(t * 2.3 + m.phase) * 14);
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 236, 130, 0.5)' : 'rgba(255, 255, 255, 0.55)';
        ctx.beginPath(); ctx.arc(bx, by, 2.4, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    } else if (bg === 'blueprint') {
      ctx.save();
      ctx.strokeStyle = 'rgba(182, 126, 62, 0.11)';
      ctx.lineWidth = 1;
      for (let x = 0; x < w; x += 44) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
      for (let y = 0; y < h; y += 44) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
      ctx.strokeStyle = 'rgba(182, 126, 62, 0.12)';
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 8]);
      ctx.beginPath(); ctx.arc(w * 0.15, h * 0.8, 120, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(w * 0.88, h * 0.18, 95, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    } else if (bg === 'waves') {
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.32)';
      ctx.lineWidth = 3;
      for (let row = 0; row < 11; row++) {
        const baseY = (row + 0.4) * (h / 11);
        ctx.beginPath();
        for (let x = -20; x <= w + 20; x += 26) {
          const y = baseY + Math.sin(x * 0.017 + t * 1.45 + row * 1.1) * 7;
          if (x === -20) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      const sx = ((t * 14 + 140) % (w + 160)) - 80;
      const sy = h * 0.88 + Math.sin(t * 2) * 3;
      ctx.fillStyle = '#fff5e6';
      ctx.beginPath();
      ctx.moveTo(sx, sy - 20); ctx.lineTo(sx + 16, sy - 4); ctx.lineTo(sx, sy - 4); ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ff6b6b';
      ctx.beginPath();
      ctx.moveTo(sx - 12, sy - 2); ctx.lineTo(sx + 18, sy - 2); ctx.lineTo(sx + 12, sy + 6); ctx.lineTo(sx - 6, sy + 6); ctx.closePath();
      ctx.fill();
      ctx.restore();
    } else if (bg === 'gears') {
      ctx.save();
      const gears = [
        { x: w * 0.11, y: h * 0.22, r: 108, teeth: 12, spd: 0.18 },
        { x: w * 0.89, y: h * 0.78, r: 138, teeth: 14, spd: -0.14 },
        { x: w * 0.84, y: h * 0.16, r: 78, teeth: 10, spd: 0.24 },
        { x: w * 0.18, y: h * 0.84, r: 82, teeth: 10, spd: -0.2 },
      ];
      ctx.fillStyle = 'rgba(176, 86, 48, 0.13)';
      for (const g of gears) {
        ctx.save();
        ctx.translate(g.x, g.y); ctx.rotate(t * g.spd);
        ctx.beginPath();
        for (let i = 0; i < g.teeth * 2; i++) {
          const a = (i / (g.teeth * 2)) * Math.PI * 2;
          const rr = i % 2 === 0 ? g.r : g.r - 16;
          if (i === 0) ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
          else ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
        }
        ctx.closePath(); ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    } else if (bg === 'snow') {
      ctx.save();
      for (const m of this.motes) {
        const sx = (m.x * w + Math.sin(t * 0.9 + m.phase) * 32 + w) % w;
        const sy = (m.y * h + t * m.spd) % h;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.62)';
        ctx.beginPath(); ctx.arc(sx, sy, m.r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    } else if (bg === 'stars') {
      ctx.save();
      const ag = ctx.createLinearGradient(0, h * 0.05, w, h * 0.45);
      ag.addColorStop(0, 'rgba(84, 240, 200, 0.14)');
      ag.addColorStop(0.5, 'rgba(145, 115, 255, 0.16)');
      ag.addColorStop(1, 'rgba(255, 130, 210, 0.12)');
      ctx.fillStyle = ag;
      ctx.beginPath();
      ctx.moveTo(0, h * 0.22);
      for (let x = 0; x <= w; x += 60) ctx.lineTo(x, h * 0.18 + Math.sin(x * 0.006 + t * 0.7) * 32);
      ctx.lineTo(w, h * 0.44);
      for (let x = w; x >= 0; x -= 60) ctx.lineTo(x, h * 0.36 + Math.cos(x * 0.005 + t * 0.55) * 28);
      ctx.closePath(); ctx.fill();

      for (const s of this.stars) {
        const tw = 0.45 + 0.55 * Math.sin(t * 2.4 + s.phase);
        ctx.fillStyle = `rgba(255, 248, 198, ${0.3 + tw * 0.55})`;
        const sx = s.x * w, sy = s.y * h;
        const r = s.r * (0.72 + tw * 0.48);
        ctx.beginPath();
        ctx.moveTo(sx, sy - r * 1.9);
        ctx.quadraticCurveTo(sx, sy, sx + r * 1.9, sy);
        ctx.quadraticCurveTo(sx, sy, sx, sy + r * 1.9);
        ctx.quadraticCurveTo(sx, sy, sx - r * 1.9, sy);
        ctx.quadraticCurveTo(sx, sy, sx, sy - r * 1.9);
        ctx.fill();
      }
      ctx.fillStyle = 'rgba(255, 246, 192, 0.92)';
      ctx.beginPath(); ctx.arc(w - 92, 86, 35, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = theme.skyTop;
      ctx.beginPath(); ctx.arc(w - 78, 78, 30, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    } else if (bg === 'crystals') {
      ctx.save();
      const beam = ctx.createLinearGradient(0, 0, w, h);
      beam.addColorStop(0, 'rgba(103, 232, 249, 0.14)');
      beam.addColorStop(0.5, 'rgba(240, 171, 252, 0.14)');
      beam.addColorStop(1, 'rgba(254, 240, 138, 0.12)');
      ctx.fillStyle = beam;
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 12; i++) {
        const m = this.motes[i];
        const cx = m.x * w, cy = m.y * h + Math.sin(t * 1.1 + m.phase) * 16;
        const sz = 14 + (i % 4) * 9;
        ctx.save();
        ctx.translate(cx, cy); ctx.rotate(Math.sin(t * 0.5 + m.phase) * 0.3);
        ctx.fillStyle = i % 2 === 0 ? 'rgba(165, 243, 252, 0.3)' : 'rgba(245, 208, 254, 0.32)';
        ctx.beginPath();
        ctx.moveTo(0, -sz * 1.4); ctx.lineTo(sz * 0.72, 0); ctx.lineTo(0, sz * 1.4); ctx.lineTo(-sz * 0.72, 0);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.42)'; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    } else if (bg === 'sakura' || bg === 'petals') {
      // World 6: Blossom Teahouse — pale warm sun, misty pagoda silhouette & low-alpha sky petals!
      ctx.save();
      const sun = ctx.createRadialGradient(w * 0.82, h * 0.18, 12, w * 0.82, h * 0.18, w * 0.34);
      sun.addColorStop(0, 'rgba(255, 248, 224, 0.65)');
      sun.addColorStop(1, 'rgba(255, 248, 224, 0)');
      ctx.fillStyle = sun;
      ctx.fillRect(0, 0, w, h);

      // Soft misty distant hills + miniature pagoda silhouette in lower corners
      ctx.fillStyle = 'rgba(218, 146, 165, 0.2)';
      ctx.beginPath();
      ctx.arc(w * 0.14, h + 40, h * 0.34, Math.PI, 0);
      ctx.arc(w * 0.86, h + 50, h * 0.38, Math.PI, 0);
      ctx.fill();

      // Subtle low-alpha drifting cherry blossom petals in sky backdrop only
      for (let i = 0; i < 20; i++) {
        const m = this.motes[i];
        const px = (m.x * w + t * (16 + (i % 4) * 5) + Math.sin(t * 1.4 + m.phase) * 26) % (w + 40) - 20;
        const py = (m.y * h + t * (10 + (i % 3) * 4)) % (h + 40) - 20;
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(t * 1.2 + m.phase);
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 178, 206, 0.45)' : 'rgba(255, 224, 236, 0.5)';
        ctx.beginPath();
        ctx.ellipse(0, 0, 5.2, 2.8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    } else if (bg === 'forge' || bg === 'embers') {
      // World 7: Copper Foundry — warm twilight hearth glow, huge foundry flywheels & gentle low-alpha rising embers!
      ctx.save();
      const hearth = ctx.createRadialGradient(w * 0.5, h * 0.96, 30, w * 0.5, h * 0.96, h * 0.72);
      hearth.addColorStop(0, 'rgba(255, 164, 72, 0.36)');
      hearth.addColorStop(1, 'rgba(255, 164, 72, 0)');
      ctx.fillStyle = hearth;
      ctx.fillRect(0, 0, w, h);

      const wheels = [
        { x: w * 0.08, y: h * 0.3, r: 120, spd: 0.14 },
        { x: w * 0.92, y: h * 0.72, r: 145, spd: -0.11 },
      ];
      ctx.strokeStyle = 'rgba(255, 184, 108, 0.12)';
      ctx.lineWidth = 10;
      for (const wh of wheels) {
        ctx.save();
        ctx.translate(wh.x, wh.y); ctx.rotate(t * wh.spd);
        ctx.beginPath(); ctx.arc(0, 0, wh.r, 0, Math.PI * 2); ctx.stroke();
        for (let sp = 0; sp < 6; sp++) {
          const a = (sp / 6) * Math.PI * 2;
          ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * wh.r, Math.sin(a) * wh.r); ctx.stroke();
        }
        ctx.restore();
      }
      // Subtle low-alpha rising hearth embers in sky
      for (let i = 0; i < 18; i++) {
        const m = this.motes[i];
        const ex = (m.x * w + Math.sin(t * 1.3 + m.phase) * 24 + w) % w;
        const ey = (h - ((m.y * h + t * (18 + (i % 4) * 6)) % (h + 30)));
        ctx.fillStyle = `rgba(255, 198, 102, ${0.22 + 0.18 * Math.sin(t * 4 + m.phase)})`;
        ctx.beginPath(); ctx.arc(ex, ey, 2.2 + (i % 2) * 1.1, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    } else if (bg === 'cloudtop' || bg === 'balloons') {
      // World 8: Cloudtop Carousel — sunlit cumulus cloud sea + slow-drifting striped miniature hot-air balloons!
      ctx.save();
      for (let i = 0; i < 6; i++) {
        const cx = (((i * 290 + t * (8 + (i % 3) * 3)) % (w + 320)) - 160);
        const cy = h * 0.14 + (i % 3) * (h * 0.34);
        const sc = 1.0 + (i % 3) * 0.35;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.56)';
        ctx.beginPath();
        ctx.arc(cx, cy, 38 * sc, 0, Math.PI * 2);
        ctx.arc(cx + 34 * sc, cy - 10 * sc, 30 * sc, 0, Math.PI * 2);
        ctx.arc(cx - 32 * sc, cy + 4 * sc, 28 * sc, 0, Math.PI * 2);
        ctx.fill();
      }
      // 3 Charming distant striped hot-air balloons drifting gently!
      const balloons = [
        { ox: 0.12, oy: 0.24, sc: 0.95, spd: 7, colA: '#ff6b6b', colB: '#fff6d6' },
        { ox: 0.84, oy: 0.2, sc: 0.78, spd: 5.5, colA: '#35a7ff', colB: '#fff6d6' },
        { ox: 0.16, oy: 0.78, sc: 0.72, spd: 6.2, colA: '#ffb703', colB: '#fff6d6' },
      ];
      for (let i = 0; i < balloons.length; i++) {
        const bl = balloons[i];
        const bx = ((bl.ox * w + t * bl.spd) % (w + 140)) - 70;
        const by = bl.oy * h + Math.sin(t * 1.1 + i * 2) * 10;
        const r = 24 * bl.sc;
        ctx.save();
        ctx.globalAlpha = 0.72;
        ctx.translate(bx, by);
        // Basket
        ctx.fillStyle = '#9c622c';
        ctx.fillRect(-r * 0.22, r * 1.08, r * 0.44, r * 0.34);
        ctx.strokeStyle = '#73451c'; ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(-r * 0.18, r * 0.85); ctx.lineTo(-r * 0.16, r * 1.08);
        ctx.moveTo(r * 0.18, r * 0.85); ctx.lineTo(r * 0.16, r * 1.08);
        ctx.stroke();
        // Envelope
        ctx.fillStyle = bl.colA;
        ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = bl.colB;
        ctx.beginPath(); ctx.ellipse(0, 0, r * 0.44, r, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    } else if (bg === 'grotto' || bg === 'fireflies') {
      // World 9: Glowshroom Grotto — cavern light shafts, hanging stalactites & low-alpha drifting fireflies!
      ctx.save();
      const ray = ctx.createLinearGradient(w * 0.25, 0, w * 0.65, h);
      ray.addColorStop(0, 'rgba(94, 234, 212, 0.14)');
      ray.addColorStop(0.5, 'rgba(56, 189, 248, 0.08)');
      ray.addColorStop(1, 'rgba(94, 234, 212, 0)');
      ctx.fillStyle = ray;
      ctx.fillRect(0, 0, w, h);

      // Subtle hanging cavern stalactites along top edge
      ctx.fillStyle = 'rgba(10, 26, 38, 0.42)';
      for (let x = 0; x < w + 60; x += 72) {
        const sh = 24 + ((x * 19) % 44);
        ctx.beginPath();
        ctx.moveTo(x - 24, 0); ctx.lineTo(x + 24, 0); ctx.lineTo(x + 2, sh);
        ctx.closePath(); ctx.fill();
      }
      // Subtle low-alpha bioluminescent fireflies strictly in outer cavern sky
      for (let i = 0; i < 20; i++) {
        const m = this.motes[i];
        const fx = (m.x * w + Math.sin(t * 0.85 + m.phase) * 34 + w) % w;
        const fy = (m.y * h + Math.cos(t * 0.7 + m.phase * 1.3) * 26 + h) % h;
        const pulse = 0.25 + 0.3 * Math.sin(t * 2.8 + m.phase);
        ctx.fillStyle = i % 3 === 0
          ? `rgba(255, 165, 180, ${pulse})`
          : `rgba(110, 247, 224, ${pulse})`;
        ctx.beginPath(); ctx.arc(fx, fy, 3.0, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }
  }

  // --------------------------------------------------------------------------
  // Multi-Layer Floating Diorama Hull (Supports Rect AND shape:'circle'!)
  // --------------------------------------------------------------------------
  drawDioramaBase(ctx, level, theme, themeKey, layer = 0) {
    const floors = (level.floors || []).filter(f => (f.layer || 0) === layer);
    if (!floors.length) return;
    const depth = layer === 1 ? 18 : SKIRT_DEPTH;
    const bg = theme.backdrop || themeKey;

    // 1. Soft floating ground shadow
    ctx.save();
    ctx.fillStyle = layer === 1 ? 'rgba(18, 24, 38, 0.24)' : 'rgba(24, 32, 48, 0.2)';
    for (const f of floors) {
      if (f.shape === 'circle') {
        ctx.beginPath();
        ctx.arc(f.cx, f.cy + depth + 18, f.r + 14, 0, Math.PI * 2);
        ctx.fill();
      } else {
        roundRectPath(ctx, f.x - 10, f.y + depth + 16, f.w + 20, f.h + 12, 24);
        ctx.fill();
      }
    }
    ctx.restore();

    // 2. Signature World Underside Mechanisms peeking beneath Layer 0!
    if (layer === 0) {
      ctx.save();
      for (let i = 0; i < floors.length; i++) {
        const f = floors[i];
        const baseX = f.shape === 'circle' ? f.cx - f.r * 0.35 : f.x + f.w * 0.28;
        const baseY = f.shape === 'circle' ? f.cy + f.r + depth : f.y + f.h + depth + 2;

        if (bg === 'sakura' || bg === 'petals') {
          // Turning wooden timber waterwheels on Blossom Teahouse!
          this.drawWaterwheel(ctx, baseX, baseY + 2, 22, this.time * (i % 2 === 0 ? 0.9 : -0.9));
        } else if (bg === 'forge' || bg === 'embers') {
          // Copper-riveted exhaust vents + gentle steam puffs on Copper Foundry!
          this.drawGearIcon(ctx, baseX, baseY, 17, '#c46a34', this.time * (i % 2 === 0 ? 0.8 : -0.8));
          const puffT = (this.time * 0.7 + i * 0.4) % 1;
          ctx.fillStyle = `rgba(255, 244, 232, ${(1 - puffT) * 0.45})`;
          ctx.beginPath();
          ctx.arc(baseX + 36 + Math.sin(this.time * 2 + i) * 5, baseY + 6 + puffT * 20, 6 + puffT * 9, 0, Math.PI * 2);
          ctx.fill();
        } else if (bg === 'grotto' || bg === 'fireflies') {
          // Glowing bioluminescent underside shelf mushrooms on Glowshroom Grotto!
          ctx.fillStyle = '#38d9c0';
          ctx.beginPath(); ctx.ellipse(baseX, baseY + 2, 16, 7, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#ff8fab';
          ctx.beginPath(); ctx.ellipse(baseX + 26, baseY + 5, 11, 5, 0.1, 0, Math.PI * 2); ctx.fill();
        } else {
          // Iconic turning miniature brass gears!
          this.drawGearIcon(ctx, baseX, baseY, 18, '#c78c32', this.time * (i % 2 === 0 ? 0.7 : -0.7));
          this.drawGearIcon(ctx, baseX + 31, baseY + 3, 13, '#e2ad4e', -this.time * (i % 2 === 0 ? 1.0 : -1.0));
        }
      }
      ctx.restore();
    }

    // 3. Multi-layered handcrafted wooden hull & cliff skirt
    for (const f of floors) {
      if (f.shape === 'circle') {
        const grad = ctx.createLinearGradient(0, f.cy + f.r - 12, 0, f.cy + f.r + depth + 12);
        grad.addColorStop(0, theme.skirtTop);
        grad.addColorStop(0.55, theme.skirtMid || theme.skirtBottom);
        grad.addColorStop(1, theme.skirtBottom);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(f.cx, f.cy + depth, f.r + 10, 0, Math.PI);
        ctx.lineTo(f.cx - f.r - 10, f.cy);
        ctx.arc(f.cx, f.cy, f.r + 10, Math.PI, 0, false);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = 'rgba(42, 20, 8, 0.28)';
        ctx.lineWidth = 1.6;
        for (let k = -3; k <= 3; k++) {
          const sx = f.cx + k * (f.r * 0.26);
          const dy = Math.sqrt(Math.max(0, (f.r + 10) ** 2 - (sx - f.cx) ** 2));
          ctx.beginPath();
          ctx.moveTo(sx, f.cy + dy - 4);
          ctx.lineTo(sx, f.cy + dy + depth - 1);
          ctx.stroke();
        }
        // Carousel bunting scallops on Cloudtop circular decks!
        if (layer === 0 && (bg === 'cloudtop' || bg === 'balloons')) {
          for (let k = -4; k <= 4; k++) {
            const a = Math.PI * 0.5 + k * 0.24;
            const bx = f.cx + Math.cos(a) * (f.r + 7);
            const by = f.cy + Math.sin(a) * (f.r + 7) + 8;
            ctx.fillStyle = k % 2 === 0 ? '#ff6b6b' : '#fff8e0';
            ctx.beginPath(); ctx.arc(bx, by, 10, 0, Math.PI); ctx.fill();
          }
        }
        continue;
      }

      const grad = ctx.createLinearGradient(0, f.y + f.h - 4, 0, f.y + f.h + depth + 10);
      grad.addColorStop(0, theme.skirtTop);
      grad.addColorStop(0.55, theme.skirtMid || theme.skirtBottom);
      grad.addColorStop(1, theme.skirtBottom);
      ctx.fillStyle = grad;
      roundRectPath(ctx, f.x - 12, f.y + 8, f.w + 24, f.h + depth, 16);
      ctx.fill();

      ctx.strokeStyle = 'rgba(42, 20, 8, 0.26)';
      ctx.lineWidth = 1.6;
      for (let px = f.x + 36; px < f.x + f.w - 16; px += 52) {
        ctx.beginPath();
        ctx.moveTo(px, f.y + f.h + 4);
        ctx.lineTo(px, f.y + f.h + depth + 6);
        ctx.stroke();
      }

      if (layer === 0 && (bg === 'clouds' || bg === 'waves' || bg === 'stars')) {
        ctx.fillStyle = '#389e60';
        for (let vx = f.x + 28; vx < f.x + f.w - 30; vx += 145) {
          const sway = Math.sin(this.time * 2 + vx * 0.05) * 2.5;
          ctx.beginPath();
          ctx.ellipse(vx, f.y + f.h + 9, 7, 10, 0.2, 0, Math.PI * 2);
          ctx.ellipse(vx + 4 + sway, f.y + f.h + 20, 5, 8, -0.2, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (layer === 0 && (bg === 'cloudtop' || bg === 'balloons')) {
        // Scalloped red-and-cream carousel bunting on Cloudtop hulls!
        for (let bx = f.x + 14, k = 0; bx < f.x + f.w - 14; bx += 26, k++) {
          ctx.fillStyle = k % 2 === 0 ? '#ff6b6b' : '#fff8e0';
          ctx.beginPath(); ctx.arc(bx, f.y + f.h + 8, 12, 0, Math.PI); ctx.fill();
        }
      } else if (layer === 0 && (bg === 'forge' || bg === 'embers')) {
        // Gleaming copper rivets across Foundry hulls!
        ctx.fillStyle = '#f5a962';
        for (let rx = f.x + 22; rx < f.x + f.w - 16; rx += 46) {
          ctx.beginPath(); ctx.arc(rx, f.y + f.h + 15, 3, 0, Math.PI * 2); ctx.fill();
        }
      }
    }
  }

  drawWaterwheel(ctx, cx, cy, r, rot) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    ctx.strokeStyle = '#6e3d1c';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.strokeStyle = '#a86432';
      ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); ctx.stroke();
      ctx.fillStyle = '#d9985b';
      ctx.save();
      ctx.translate(Math.cos(a) * r, Math.sin(a) * r);
      ctx.rotate(a);
      ctx.fillRect(-3, -6, 6, 12);
      ctx.restore();
    }
    ctx.fillStyle = '#f5c451';
    ctx.beginPath(); ctx.arc(0, 0, 5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // Sparkling Waterfalls pouring off pond edges into floating mist!
  drawWaterfalls(ctx, level, theme) {
    for (const wf of level.waterfalls || []) {
      ctx.save();
      const wg = ctx.createLinearGradient(0, wf.y, 0, wf.y + 52);
      wg.addColorStop(0, theme.waterLight);
      wg.addColorStop(0.7, theme.waterDeep);
      wg.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = wg;
      ctx.fillRect(wf.x, wf.y - 4, wf.w, 54);

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      for (let x = wf.x + 10; x < wf.x + wf.w - 6; x += 14) {
        const y0 = wf.y + ((this.time * 55 + x * 3) % 30);
        ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y0 + 16); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
      for (let m = 0; m < 4; m++) {
        const mx = wf.x + 8 + (m / 3) * (wf.w - 16);
        const r = 10 + Math.sin(this.time * 3 + m * 1.4) * 3.5;
        ctx.beginPath(); ctx.arc(mx, wf.y + 42, r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }
  }

  // --------------------------------------------------------------------------
  // True 2-Layer Overpass Shadows, Ramps, Drop-Cliffs & Elevated Wooden Decks!
  // --------------------------------------------------------------------------
  drawOverpassShadows(ctx, level) {
    ctx.save();
    ctx.fillStyle = 'rgba(18, 28, 38, 0.28)';
    for (const ov of level.overpasses || []) {
      roundRectPath(ctx, ov.x + 10, ov.y + 18, ov.w, ov.h, 10);
      ctx.fill();
    }
    ctx.restore();
  }

  // Slatted Wooden Overpass Ramps (layerTransitions) — unmistakable vs green slopes!
  drawLayerTransitions(ctx, level, world, theme) {
    for (const tr of level.layerTransitions || []) {
      const active = worldChannelActive(tr.channel, world);
      if (!active) {
        ctx.save();
        ctx.setLineDash([7, 6]);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
        ctx.lineWidth = 2.4;
        roundRectPath(ctx, tr.x + 2, tr.y + 2, tr.w - 4, tr.h - 4, 7);
        ctx.stroke();
        ctx.setLineDash([]);
        if (tr.channel) this.drawChannelBadge(ctx, tr.x + tr.w / 2, tr.y + tr.h / 2, tr.channel, 9);
        ctx.restore();
        continue;
      }
      ctx.save();
      const horiz = tr.w >= tr.h;
      const toUpper = (tr.toLayer ?? 1) === 1;
      // Soft drop shadow
      ctx.fillStyle = 'rgba(20, 26, 22, 0.24)';
      roundRectPath(ctx, tr.x + 4, tr.y + 5, tr.w, tr.h, 7);
      ctx.fill();

      roundRectPath(ctx, tr.x, tr.y, tr.w, tr.h, 7);
      ctx.clip();

      // Elevation shading along ramp axis (reads physics.js toUpperDirX / toUpperDirY!)
      const dirX = tr.toUpperDirX ?? tr.dirX ?? (horiz ? (toUpper ? 1 : -1) : 0);
      const dirY = tr.toUpperDirY ?? tr.dirY ?? (horiz ? 0 : (toUpper ? -1 : 1));
      const g = horiz
        ? ctx.createLinearGradient(dirX >= 0 ? tr.x : tr.x + tr.w, tr.y, dirX >= 0 ? tr.x + tr.w : tr.x, tr.y)
        : ctx.createLinearGradient(tr.x, dirY >= 0 ? tr.y : tr.y + tr.h, tr.x, dirY >= 0 ? tr.y + tr.h : tr.y);
      g.addColorStop(0, '#c89253');
      g.addColorStop(1, '#f7dbb0');
      ctx.fillStyle = g;
      ctx.fillRect(tr.x, tr.y, tr.w, tr.h);

      // Slatted wooden ramp planks
      ctx.strokeStyle = 'rgba(105, 58, 22, 0.36)';
      ctx.lineWidth = 2;
      if (horiz) {
        for (let px = tr.x + 12; px < tr.x + tr.w - 4; px += 14) {
          ctx.beginPath(); ctx.moveTo(px, tr.y); ctx.lineTo(px, tr.y + tr.h); ctx.stroke();
        }
      } else {
        for (let py = tr.y + 12; py < tr.y + tr.h - 4; py += 14) {
          ctx.beginPath(); ctx.moveTo(tr.x, py); ctx.lineTo(tr.x + tr.w, py); ctx.stroke();
        }
      }

      // Crisp painted white/gold ascent chevrons
      const cx = tr.x + tr.w / 2, cy = tr.y + tr.h / 2;
      const ang = Math.atan2(dirY, dirX);
      ctx.save();
      ctx.translate(cx, cy); ctx.rotate(ang);
      ctx.strokeStyle = 'rgba(255, 252, 232, 0.85)';
      ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      for (const ox of [-14, 2, 18]) {
        ctx.beginPath();
        ctx.moveTo(ox - 5, -9); ctx.lineTo(ox + 5, 0); ctx.lineTo(ox - 5, 9);
        ctx.stroke();
      }
      ctx.restore();
      ctx.restore();

      // Side wooden handrail frame
      ctx.save();
      ctx.strokeStyle = theme.woodDark;
      ctx.lineWidth = 3;
      roundRectPath(ctx, tr.x + 1, tr.y + 1, tr.w - 2, tr.h - 2, 7);
      ctx.stroke();
      ctx.restore();
    }
  }

  // Subtle drop-off lip signifiers on unwalled Layer 1 edges hovering over Layer 0 turf!
  drawDropCliffMarkers(ctx, level) {
    const l1Floors = (level.floors || []).filter(f => f.layer === 1 && f.shape !== 'circle');
    const l0Floors = (level.floors || []).filter(f => (f.layer || 0) === 0);
    const l1Walls = (level.walls || []).filter(w => w.layer === 1);
    if (!l1Floors.length || !l0Floors.length) return;

    const hasWallNear = (px, py) => l1Walls.some(w => px >= w.x - 10 && px <= w.x + w.w + 10 && py >= w.y - 10 && py <= w.y + w.h + 10);
    const hasL0Below = (px, py) => l0Floors.some(f => pointInsideFloor(px, py, f, -4));

    ctx.save();
    ctx.strokeStyle = 'rgba(255, 250, 224, 0.72)';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const f of l1Floors) {
      // Check bottom, left, right open balcony edges
      const edges = [
        { x1: f.x + 22, y1: f.y + f.h - 4, x2: f.x + f.w - 22, y2: f.y + f.h - 4, dx: 0, dy: 1, nx: 0, ny: 24 },
        { x1: f.x + 22, y1: f.y + 4, x2: f.x + f.w - 22, y2: f.y + 4, dx: 0, dy: -1, nx: 0, ny: -24 },
        { x1: f.x + f.w - 4, y1: f.y + 22, x2: f.x + f.w - 4, y2: f.y + f.h - 22, dx: 1, dy: 0, nx: 24, ny: 0 },
        { x1: f.x + 4, y1: f.y + 22, x2: f.x + 4, y2: f.y + f.h - 22, dx: -1, dy: 0, nx: -24, ny: 0 },
      ];
      for (const e of edges) {
        const len = hypot(e.x2 - e.x1, e.y2 - e.y1);
        const steps = Math.max(1, Math.floor(len / 44));
        for (let s = 0; s <= steps; s++) {
          const t = steps === 0 ? 0.5 : s / steps;
          const px = lerp(e.x1, e.x2, t);
          const py = lerp(e.y1, e.y2, t);
          if (!hasWallNear(px, py) && hasL0Below(px + e.nx, py + e.ny)) {
            const ang = Math.atan2(e.dy, e.dx);
            ctx.save();
            ctx.translate(px, py); ctx.rotate(ang);
            ctx.beginPath();
            ctx.moveTo(-4, -5); ctx.lineTo(2, 0); ctx.lineTo(-4, 5);
            ctx.stroke();
            ctx.restore();
          }
        }
      }
    }
    ctx.restore();
  }

  drawOverpasses(ctx, level, theme) {
    for (const ov of level.overpasses || []) {
      ctx.save();
      ctx.fillStyle = theme.woodDark;
      roundRectPath(ctx, ov.x, ov.y + 12, ov.w, ov.h, 8);
      ctx.fill();

      ctx.fillStyle = '#e7c38d';
      roundRectPath(ctx, ov.x, ov.y, ov.w, ov.h, 8);
      ctx.fill();
      if (this._woodPat) { ctx.fillStyle = this._woodPat; ctx.fill(); }

      ctx.strokeStyle = 'rgba(110, 68, 28, 0.32)';
      ctx.lineWidth = 2;
      for (let px = ov.x + 18; px < ov.x + ov.w - 10; px += 22) {
        ctx.beginPath(); ctx.moveTo(px, ov.y + 3); ctx.lineTo(px, ov.y + ov.h - 3); ctx.stroke();
      }

      ctx.fillStyle = theme.turfB;
      roundRectPath(ctx, ov.x + 6, ov.y + 16, ov.w - 12, ov.h - 32, 6);
      ctx.fill();
      if (this._feltPat) { ctx.fillStyle = this._feltPat; ctx.fill(); }

      ctx.strokeStyle = theme.woodDark;
      ctx.lineWidth = 2.2;
      roundRectPath(ctx, ov.x, ov.y, ov.w, ov.h, 8);
      ctx.stroke();
      ctx.restore();
    }
  }

  // --------------------------------------------------------------------------
  // Turf (Rect & Circle!), Water (+ Koi / Forge Vats!), Zones & Bridges
  // --------------------------------------------------------------------------
  drawSurfacesAndBridges(ctx, level, world, theme, themeKey, layer = 0) {
    const bg = theme.backdrop || themeKey;

    for (const f of (level.floors || []).filter(fl => (fl.layer || 0) === layer)) {
      ctx.save();
      if (f.shape === 'circle') {
        ctx.beginPath();
        ctx.arc(f.cx, f.cy, f.r, 0, Math.PI * 2);
        ctx.clip();

        ctx.fillStyle = theme.turfA;
        ctx.fillRect(f.cx - f.r, f.cy - f.r, f.r * 2, f.r * 2);

        // Gorgeous radial carousel mown wedges!
        ctx.fillStyle = theme.turfB;
        const wedges = 12;
        for (let i = 0; i < wedges; i += 2) {
          const a0 = (i / wedges) * Math.PI * 2;
          const a1 = ((i + 1) / wedges) * Math.PI * 2;
          ctx.beginPath();
          ctx.moveTo(f.cx, f.cy);
          ctx.arc(f.cx, f.cy, f.r + 2, a0, a1);
          ctx.closePath();
          ctx.fill();
        }
        if (this._feltPat) {
          ctx.fillStyle = this._feltPat;
          ctx.fillRect(f.cx - f.r, f.cy - f.r, f.r * 2, f.r * 2);
        }
        // Subtle crimson-and-cream open-cliff carnival warning curb along circular rim!
        ctx.strokeStyle = 'rgba(255, 250, 232, 0.72)';
        ctx.lineWidth = 6;
        ctx.beginPath(); ctx.arc(f.cx, f.cy, f.r - 3, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = 'rgba(255, 96, 102, 0.65)';
        ctx.lineWidth = 4;
        ctx.setLineDash([14, 14]);
        ctx.beginPath(); ctx.arc(f.cx, f.cy, f.r - 3, 0, Math.PI * 2); ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
        continue;
      }

      roundRectPath(ctx, f.x, f.y, f.w, f.h, 10);
      ctx.clip();
      ctx.fillStyle = theme.turfA;
      ctx.fillRect(f.x, f.y, f.w, f.h);

      ctx.fillStyle = theme.turfB;
      const stripeW = 38;
      for (let sx = f.x - f.h; sx < f.x + f.w + f.h; sx += stripeW * 2) {
        ctx.beginPath();
        ctx.moveTo(sx, f.y);
        ctx.lineTo(sx + stripeW, f.y);
        ctx.lineTo(sx + stripeW - f.h * 0.45, f.y + f.h);
        ctx.lineTo(sx - f.h * 0.45, f.y + f.h);
        ctx.closePath();
        ctx.fill();
      }

      if (this._feltPat) {
        ctx.fillStyle = this._feltPat;
        ctx.fillRect(f.x, f.y, f.w, f.h);
      }

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.26)';
      ctx.lineWidth = 4;
      roundRectPath(ctx, f.x + 2, f.y + 2, f.w - 4, f.h - 4, 9);
      ctx.stroke();
      ctx.restore();
    }

    if (layer === 0) {
      const isSakura = bg === 'sakura' || bg === 'petals';
      const isForge = bg === 'forge' || bg === 'embers';
      for (let wi = 0; wi < (level.water || []).length; wi++) {
        const w = level.water[wi];
        ctx.save();
        if (w.shape === 'circle') {
          ctx.beginPath(); ctx.arc(w.cx, w.cy, w.r, 0, Math.PI * 2); ctx.clip();
          const wg = ctx.createRadialGradient(w.cx, w.cy - w.r * 0.2, 8, w.cx, w.cy, w.r);
          wg.addColorStop(0, theme.waterLight);
          wg.addColorStop(1, theme.waterDeep);
          ctx.fillStyle = wg;
          ctx.fillRect(w.cx - w.r, w.cy - w.r, w.r * 2, w.r * 2);
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.52)';
          ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(w.cx, w.cy, w.r - 2, 0, Math.PI * 2); ctx.stroke();
          ctx.restore();
          continue;
        }

        roundRectPath(ctx, w.x, w.y, w.w, w.h, 10);
        ctx.clip();
        const wg = ctx.createLinearGradient(w.x, w.y, w.x, w.y + w.h);
        wg.addColorStop(0, theme.waterDeep);
        wg.addColorStop(1, theme.waterLight);
        ctx.fillStyle = wg;
        ctx.fillRect(w.x, w.y, w.w, w.h);

        ctx.fillStyle = isForge ? 'rgba(84, 28, 10, 0.36)' : 'rgba(18, 48, 66, 0.36)';
        ctx.fillRect(w.x, w.y, w.w, 11);

        // Live swimming Koi fish beneath pond caustics in Blossom Teahouse!
        if (isSakura && w.w >= 85 && w.h >= 70) {
          const koiCount = Math.min(3, Math.max(1, Math.floor((w.w * w.h) / 14000)));
          const spd = 0.55 + this.koiScare * 1.1;
          for (let k = 0; k < koiCount; k++) {
            const ph = this.time * spd + wi * 2.1 + k * 2.4;
            const kx = w.x + w.w * (0.5 + 0.3 * Math.cos(ph));
            const ky = w.y + w.h * (0.5 + 0.26 * Math.sin(ph * 1.4 + k));
            const vx = -w.w * 0.3 * Math.sin(ph);
            const vy = w.h * 0.26 * 1.4 * Math.cos(ph * 1.4 + k);
            const kang = Math.atan2(vy, vx);
            ctx.save();
            ctx.translate(kx, ky);
            ctx.rotate(kang);
            const wag = Math.sin(this.time * (7 + this.koiScare * 8) + k) * 3;
            ctx.fillStyle = k % 2 === 0 ? 'rgba(255, 118, 72, 0.72)' : 'rgba(255, 245, 228, 0.72)';
            ctx.beginPath(); ctx.ellipse(0, 0, 10, 4.2, 0, 0, Math.PI * 2); ctx.fill();
            // Tail fin
            ctx.beginPath();
            ctx.moveTo(-8, 0); ctx.lineTo(-16, -4 + wag); ctx.lineTo(-16, 4 + wag);
            ctx.closePath(); ctx.fill();
            // Calico spot
            ctx.fillStyle = k % 2 === 0 ? 'rgba(255, 250, 240, 0.75)' : 'rgba(255, 92, 66, 0.75)';
            ctx.beginPath(); ctx.arc(2, 0, 2.8, 0, Math.PI * 2); ctx.fill();
            ctx.restore();
          }
        }

        if (isForge) {
          // Bubbling warm molten amber/caramel rings in Copper Foundry!
          const bCount = Math.max(2, Math.floor((w.w * w.h) / 9500));
          for (let b = 0; b < bCount; b++) {
            const prog = (this.time * 0.55 + b * 0.37 + wi * 0.2) % 1;
            const bx = w.x + 20 + (((b * 73 + wi * 41) % Math.max(20, Math.floor(w.w - 40))));
            const by = w.y + 20 + (((b * 59 + wi * 29) % Math.max(20, Math.floor(w.h - 40))));
            ctx.strokeStyle = `rgba(255, 242, 186, ${(1 - prog) * 0.7})`;
            ctx.lineWidth = 2.2;
            ctx.beginPath(); ctx.arc(bx, by, 3 + prog * 11, 0, Math.PI * 2); ctx.stroke();
          }
        } else {
          // Shimmering water caustics
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.42)';
          ctx.lineWidth = 2.5; ctx.lineCap = 'round';
          for (let wy = w.y + 22; wy < w.y + w.h - 10; wy += 24) {
            for (let wx = w.x + 14; wx < w.x + w.w - 28; wx += 58) {
              const drift = Math.sin(this.time * 2.2 + wy * 0.1 + wx * 0.05) * 8;
              ctx.beginPath(); ctx.moveTo(wx + drift, wy); ctx.lineTo(wx + 24 + drift, wy); ctx.stroke();
            }
          }
        }

        ctx.strokeStyle = isForge ? 'rgba(255, 224, 150, 0.55)' : 'rgba(255, 255, 255, 0.56)';
        ctx.lineWidth = 3;
        roundRectPath(ctx, w.x + 2, w.y + 2, w.w - 4, w.h - 4, 9);
        ctx.stroke();
        ctx.restore();
      }
    }

    for (const z of (level.zones || []).filter(zn => (zn.layer || 0) === layer)) {
      if (z.type === 'slope') this.drawSlopeZone(ctx, z);
    }
    for (const z of (level.zones || []).filter(zn => (zn.layer || 0) === layer)) {
      if (z.type === 'ice') this.drawIceZone(ctx, z);
    }
    for (const z of (level.zones || []).filter(zn => (zn.layer || 0) === layer)) {
      if (z.type === 'sand') this.drawSandZone(ctx, z);
    }

    if (layer === 0) {
      for (const br of level.bridges || []) this.drawBridge(ctx, br, level, world);
    }
  }

  // --------------------------------------------------------------------------
  // Clockwork Turntables (Solid Inlaid Wooden Lazy-Susan Discs!)
  // --------------------------------------------------------------------------
  drawTurntables(ctx, level, world, layer = 0) {
    const tts = level.turntables || [];
    for (let i = 0; i < tts.length; i++) {
      const tt = tts[i];
      if ((tt.layer || 0) !== layer) continue;
      const active = worldChannelActive(tt.channel, world);
      const inv = tt.invertChannel && worldChannelActive(tt.invertChannel, world) ? -1 : 1;
      const dir = Math.sign((tt.omega ?? 1.4) * inv) || 1;
      const ang = this.turntableAngles[i] || 0;
      const r = tt.r ?? 90;
      const arrowCol = tt.invertChannel
        ? (world.toggle === 'blue' ? '#35a7ff' : '#ff5a5f')
        : '#f5b83d';

      ctx.save();
      ctx.translate(tt.x, tt.y);

      // Outer recessed brass gear socket
      ctx.fillStyle = '#5c3c1b';
      ctx.beginPath(); ctx.arc(0, 0, r + 5, 0, Math.PI * 2); ctx.fill();

      // Meshing brass gear teeth around outer perimeter
      ctx.save();
      ctx.rotate(ang);
      ctx.fillStyle = active ? '#e5b04a' : '#8a7e6e';
      const teeth = Math.max(16, Math.round(r * 0.28));
      for (let k = 0; k < teeth; k++) {
        const a = (k / teeth) * Math.PI * 2;
        ctx.save();
        ctx.rotate(a);
        ctx.fillRect(r - 3, -3.5, 7, 7);
        ctx.restore();
      }

      // Solid inlaid wooden carousel turntable surface (100% distinct from translucent magnets!)
      ctx.fillStyle = active ? '#e9c893' : '#b8ad9c';
      ctx.beginPath(); ctx.arc(0, 0, r - 2, 0, Math.PI * 2); ctx.fill();

      // Radial wooden plank wedges
      ctx.strokeStyle = 'rgba(110, 66, 26, 0.34)';
      ctx.lineWidth = 2;
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 16, Math.sin(a) * 16);
        ctx.lineTo(Math.cos(a) * (r - 3), Math.sin(a) * (r - 3));
        ctx.stroke();
      }
      // Subtle inlaid wood grain ring
      ctx.strokeStyle = 'rgba(110, 66, 26, 0.22)';
      ctx.beginPath(); ctx.arc(0, 0, r * 0.56, 0, Math.PI * 2); ctx.stroke();

      // Bold painted directional curved arrows on the wood deck!
      ctx.strokeStyle = active ? arrowCol : 'rgba(100,116,139,0.5)';
      ctx.fillStyle = active ? arrowCol : 'rgba(100,116,139,0.5)';
      ctx.lineWidth = 3.5;
      ctx.lineCap = 'round';
      const arcR = r * 0.68;
      for (let k = 0; k < 4; k++) {
        const a0 = (k / 4) * Math.PI * 2 + 0.2;
        const a1 = a0 + 0.85 * dir;
        ctx.beginPath();
        ctx.arc(0, 0, arcR, dir > 0 ? a0 : a1, dir > 0 ? a1 : a0);
        ctx.stroke();
        // Arrowhead at leading end
        const tipA = a1;
        const tx = Math.cos(tipA) * arcR;
        const ty = Math.sin(tipA) * arcR;
        const tang = tipA + (dir > 0 ? Math.PI / 2 : -Math.PI / 2);
        ctx.save();
        ctx.translate(tx, ty); ctx.rotate(tang);
        ctx.beginPath();
        ctx.moveTo(7, 0); ctx.lineTo(-4, -5.5); ctx.lineTo(-4, 5.5);
        ctx.closePath(); ctx.fill();
        ctx.restore();
      }
      ctx.restore();

      // Crisp outer brass bezel ring
      ctx.strokeStyle = '#754614';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, 0, r - 2, 0, Math.PI * 2); ctx.stroke();

      // Central brass hub pivot cap
      ctx.fillStyle = '#754614';
      ctx.beginPath(); ctx.arc(0, 0, 14, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = active ? '#ffd15c' : '#94a3b8';
      ctx.beginPath(); ctx.arc(0, -2, 10.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff5cc';
      ctx.beginPath(); ctx.arc(-2, -4, 3.5, 0, Math.PI * 2); ctx.fill();

      ctx.restore();
    }
  }

  // --------------------------------------------------------------------------
  // Bounce Drums, Floating Lotus Lilypads & Bioluminescent Glowshroom Caps!
  // --------------------------------------------------------------------------
  drawDrums(ctx, level, world, themeKey, layer = 0) {
    const drums = level.drums || [];
    for (let i = 0; i < drums.length; i++) {
      const d = drums[i];
      if ((d.layer || 0) !== layer) continue;
      const active = worldChannelActive(d.channel, world);
      const pulse = this.drumPulse[i] || 0;
      const r = (d.r ?? 24) * (1 + pulse * 0.2);

      ctx.save();
      ctx.translate(d.x, d.y);

      if (!active) {
        // Inactive channel-gated drum ghost outline
        ctx.setLineDash([6, 5]);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
        ctx.lineWidth = 2.4;
        octagonPath(ctx, 0, 0, d.r ?? 24);
        ctx.stroke();
        ctx.setLineDash([]);
        if (d.channel) this.drawChannelBadge(ctx, 0, 0, d.channel, 9);
        ctx.restore();
        continue;
      }

      if (d.kind === 'lily') {
        // Notched organic Lotus Lilypad floating on water!
        const bob = Math.sin(this.time * 2.8 + i * 1.7) * 1.6;
        ctx.translate(0, bob);
        // Water shadow ring
        ctx.fillStyle = 'rgba(10, 46, 62, 0.3)';
        ctx.beginPath(); ctx.arc(2, 5, r + 2, 0, Math.PI * 2); ctx.fill();
        // Notched pad body
        const notch = 0.25 + (i % 4) * 1.5;
        ctx.fillStyle = '#3cb86e';
        ctx.strokeStyle = '#1b6b3e';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, r, notch + 0.24, notch + Math.PI * 2 - 0.24);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        // Lighter radial veins
        ctx.strokeStyle = 'rgba(195, 255, 208, 0.5)';
        ctx.lineWidth = 1.6;
        for (let v = 0; v < 5; v++) {
          const a = notch + 0.65 + v * 1.02;
          ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * r * 0.78, Math.sin(a) * r * 0.78); ctx.stroke();
        }
        // Cute pink-white lotus blossom bud perched near rim!
        const bx = Math.cos(notch + Math.PI) * r * 0.52;
        const by = Math.sin(notch + Math.PI) * r * 0.52;
        ctx.fillStyle = '#ff9ec4';
        ctx.strokeStyle = '#8a2b52';
        ctx.lineWidth = 1.4;
        for (let p = 0; p < 5; p++) {
          const pa = (p / 5) * Math.PI * 2;
          ctx.beginPath();
          ctx.ellipse(bx + Math.cos(pa) * 4, by + Math.sin(pa) * 4, 4.4, 2.5, pa, 0, Math.PI * 2);
          ctx.fill(); ctx.stroke();
        }
        ctx.fillStyle = '#ffe066';
        ctx.beginPath(); ctx.arc(bx, by, 2.5, 0, Math.PI * 2); ctx.fill();
      } else if (themeKey === 'grotto') {
        // Bioluminescent Glowshroom Bounce Cap!
        const glow = ctx.createRadialGradient(0, -4, 4, 0, -4, r * 1.65);
        glow.addColorStop(0, 'rgba(94, 234, 212, 0.36)');
        glow.addColorStop(1, 'rgba(94, 234, 212, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath(); ctx.arc(0, -4, r * 1.65, 0, Math.PI * 2); ctx.fill();

        // Shadow & mushroom stem base
        ctx.fillStyle = 'rgba(10, 20, 28, 0.32)';
        ctx.beginPath(); ctx.ellipse(2, 6, r * 0.96, r * 0.78, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#d9f2e6';
        ctx.beginPath(); ctx.arc(0, 2, r * 0.78, 0, Math.PI * 2); ctx.fill();

        // Glowing spotted dome cap
        ctx.fillStyle = d.targetLayer === 1 ? '#ff7aa2' : '#2dd4bf';
        ctx.strokeStyle = '#114b4a';
        ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.arc(0, -6, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // Luminous polka spots
        ctx.fillStyle = 'rgba(255, 255, 240, 0.8)';
        for (const [sx, sy, sr] of [[-r * 0.44, -r * 0.32 - 6, 4.2], [r * 0.42, -r * 0.2 - 6, 3.6], [r * 0.1, r * 0.42 - 6, 3.4]]) {
          ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); ctx.fill();
        }
      } else {
        // Scalloped Octagonal Stitched-Leather Taiko Bounce Drum!
        ctx.fillStyle = 'rgba(20, 26, 32, 0.28)';
        octagonPath(ctx, 3, 6, r + 2); ctx.fill();
        // Crimson lacquered drum barrel side
        ctx.fillStyle = '#a82c2c';
        octagonPath(ctx, 0, 2, r); ctx.fill();
        // Drum rim
        ctx.fillStyle = d.targetLayer === 1 ? '#f5b83d' : '#d94848';
        ctx.strokeStyle = '#4a1b16';
        ctx.lineWidth = 2.4;
        octagonPath(ctx, 0, -6, r); ctx.fill(); ctx.stroke();
        // Taut cream leather drumhead
        ctx.fillStyle = '#fff3d6';
        ctx.beginPath(); ctx.arc(0, -6, r * 0.74, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#b57b3c'; ctx.lineWidth = 2; ctx.stroke();
        // Stitched leather X-cord ticks around rim
        ctx.strokeStyle = '#6b3a16'; ctx.lineWidth = 1.8;
        for (let k = 0; k < 8; k++) {
          const a = (k / 8) * Math.PI * 2;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * r * 0.76, -6 + Math.sin(a) * r * 0.76);
          ctx.lineTo(Math.cos(a) * r * 0.96, -6 + Math.sin(a) * r * 0.96);
          ctx.stroke();
        }
      }

      // Bold Upward Bounce Emblem (▲ normal, ⇑ golden vault-to-Layer-1!)
      if (d.kind !== 'lily') {
        ctx.strokeStyle = d.targetLayer === 1 ? '#b45309' : '#7a3415';
        ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        if (d.targetLayer === 1) {
          ctx.beginPath();
          ctx.moveTo(-7, -7); ctx.lineTo(0, -14); ctx.lineTo(7, -7);
          ctx.moveTo(-7, 0); ctx.lineTo(0, -7); ctx.lineTo(7, 0);
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.moveTo(-7, -3); ctx.lineTo(0, -11); ctx.lineTo(7, -3);
          ctx.stroke();
        }
      }

      if (d.channel) {
        this.drawChannelBadge(ctx, r * 0.65, -r * 0.65, d.channel, 7.5);
      }
      ctx.restore();
    }
  }

  // --------------------------------------------------------------------------
  // Tinker Push-Pucks & Brass Recall Coaster Pedestals!
  // --------------------------------------------------------------------------
  drawPuckPedestals(ctx, level, world, layer = 0) {
    const pucks = world.pucks || [];
    for (let i = 0; i < pucks.length; i++) {
      const wp = pucks[i];
      if ((wp.originLayer || 0) !== layer) continue;
      const displaced = hypot(wp.x - wp.originX, wp.y - wp.originY) > 20 || (wp.layer || 0) !== (wp.originLayer || 0);
      const r = (wp.r ?? 16) + 4;

      ctx.save();
      ctx.translate(wp.originX, wp.originY);
      ctx.fillStyle = displaced ? 'rgba(245, 184, 61, 0.16)' : 'rgba(92, 60, 26, 0.14)';
      octagonPath(ctx, 0, 0, r); ctx.fill();
      ctx.strokeStyle = displaced ? 'rgba(245, 184, 61, 0.85)' : 'rgba(180, 128, 48, 0.5)';
      ctx.lineWidth = 2.4;
      ctx.setLineDash([5, 5]);
      octagonPath(ctx, 0, 0, r); ctx.stroke();
      ctx.setLineDash([]);

      // Subtle curved recall icon ↺ visible when puck is away!
      if (displaced) {
        ctx.strokeStyle = 'rgba(255, 240, 186, 0.9)';
        ctx.lineWidth = 2.2; ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(0, 0, 7, 0.4, Math.PI * 1.75);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(4, -7); ctx.lineTo(8, -4); ctx.lineTo(3, -2);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  drawPucks(ctx, level, world, layer = 0, hasLayer1 = false) {
    const pucks = (world.pucks || []).filter(p => {
      const eff = (hasLayer1 && isOnLayerRamp(level, p.x, p.y, 10)) ? 1 : (p.layer || 0);
      return eff === layer;
    });
    for (const wp of pucks) {
      const r = wp.r ?? 16;
      const zLift = (wp.z || 0) * 1.18;
      const isIron = wp.heavyOnly || wp.color === 'iron';

      ctx.save();
      // Heavy grounded shadow
      const shScale = clamp(1 - (wp.z || 0) / 95, 0.45, 1);
      ctx.fillStyle = 'rgba(18, 22, 28, 0.34)';
      ctx.beginPath();
      ctx.ellipse(wp.x + 3, wp.y + 6, r * 1.05 * shScale, r * 0.8 * shScale, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.translate(wp.x, wp.y - zLift);

      // 3D Extruded octagonal metallic puck rim (ZERO eyes/hat -> impossible to confuse with player balls!)
      ctx.fillStyle = isIron ? '#2d3748' : '#8a5512';
      octagonPath(ctx, 0, 0, r, Math.PI / 8 + (wp.spinAngle || 0) * 0.25);
      ctx.fill();

      // Flat metallic top deck
      ctx.fillStyle = isIron ? '#64748b' : '#f2bc49';
      ctx.strokeStyle = isIron ? '#1a202c' : '#5e3609';
      ctx.lineWidth = 2.4;
      octagonPath(ctx, 0, -7, r, Math.PI / 8 + (wp.spinAngle || 0) * 0.25);
      ctx.fill(); ctx.stroke();

      // Inner stamped bevel weight ring
      ctx.strokeStyle = isIron ? 'rgba(226, 232, 240, 0.55)' : 'rgba(255, 248, 210, 0.65)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, -7, r * 0.66, 0, Math.PI * 2); ctx.stroke();

      if (wp.heavyOnly) {
        // Bold Anchor icon matching the HEAVY power button!
        drawAnchorIcon(ctx, 0, -7, r * 0.46, '#f8fafc');
      } else {
        // Tactile raised brass tabletop pull-knob
        ctx.fillStyle = '#9c6014';
        ctx.beginPath(); ctx.arc(0, -7, r * 0.34, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffe58f';
        ctx.beginPath(); ctx.arc(0, -9, r * 0.28, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#6b3e0a'; ctx.lineWidth = 1.6; ctx.stroke();
      }
      ctx.restore();
    }
  }

  // --------------------------------------------------------------------------
  // Spinning Windmill Turnstiles (movers kind:'spinner', 2 or 4 blades!)
  // --------------------------------------------------------------------------
  drawSpinners(ctx, level, world, theme, layer = 0) {
    const movers = level.movers || [];
    for (let i = 0; i < movers.length; i++) {
      const mv = movers[i];
      if (mv.kind !== 'spinner' || (mv.layer || 0) !== layer) continue;
      const active = worldChannelActive(mv.channel, world);
      const isLow = mv.height === 'low';
      const ext = isLow ? EXTRUDE_LOW : EXTRUDE_TALL;
      const thick = mv.thickness ?? 14;
      const segs = spinnerSegments(mv, i, world);

      ctx.save();
      if (!active) {
        // Retracted dashed slot
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
        ctx.lineWidth = 3; ctx.setLineDash([6, 6]);
        ctx.beginPath(); ctx.arc(mv.cx, mv.cy, mv.halfLen, 0, Math.PI * 2); ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
        continue;
      }

      // Faint sweep guide ring
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
      ctx.lineWidth = 2; ctx.setLineDash([6, 8]);
      ctx.beginPath(); ctx.arc(mv.cx, mv.cy, mv.halfLen, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);

      for (const s of segs) {
        const dx = s.x2 - s.x1, dy = s.y2 - s.y1;
        const len = hypot(dx, dy);
        const ang = Math.atan2(dy, dx);

        // Ground shadow
        ctx.save();
        ctx.translate(mv.cx + 4, mv.cy + 6); ctx.rotate(ang);
        ctx.fillStyle = 'rgba(18, 24, 28, 0.24)';
        roundRectPath(ctx, -len / 2, -thick / 2, len, thick, 4); ctx.fill();
        ctx.restore();

        // Extruded underside
        ctx.save();
        ctx.translate(mv.cx, mv.cy); ctx.rotate(ang);
        ctx.fillStyle = isLow ? '#c9b8a8' : theme.woodDark;
        roundRectPath(ctx, -len / 2, -thick / 2, len, thick, 4); ctx.fill();
        ctx.restore();

        // Elevated blade top — red/cream candy stripes if LOW (CHIP-able!), framed canvas windmill sail if TALL!
        ctx.save();
        ctx.translate(mv.cx, mv.cy - ext * 0.72); ctx.rotate(ang);
        if (isLow) {
          ctx.fillStyle = '#fff9ee';
          roundRectPath(ctx, -len / 2, -thick / 2, len, thick, 4);
          ctx.fill();
          ctx.save();
          ctx.clip();
          ctx.fillStyle = '#ff6b6b';
          for (let sx = -len / 2 + 8; sx < len / 2; sx += 22) {
            ctx.fillRect(sx, -thick / 2, 10, thick);
          }
          ctx.restore();
          ctx.strokeStyle = '#8c4c3a'; ctx.lineWidth = 1.8;
          roundRectPath(ctx, -len / 2, -thick / 2, len, thick, 4); ctx.stroke();
        } else {
          // Framed timber & cream-canvas windmill sail!
          ctx.fillStyle = '#f2cfa0';
          roundRectPath(ctx, -len / 2, -thick / 2, len, thick, 4);
          ctx.fill();
          // Cream sail lattice panels
          ctx.fillStyle = '#fff8ea';
          ctx.fillRect(-len / 2 + 6, -thick / 2 + 3, len / 2 - 22, thick - 6);
          ctx.fillRect(16, -thick / 2 + 3, len / 2 - 22, thick - 6);
          ctx.strokeStyle = theme.woodDark; ctx.lineWidth = 2;
          roundRectPath(ctx, -len / 2, -thick / 2, len, thick, 4); ctx.stroke();
        }
        ctx.restore();
      }

      // Central windmill wooden/brass hub cap
      ctx.fillStyle = '#5c3314';
      ctx.beginPath(); ctx.arc(mv.cx, mv.cy - ext * 0.72 + 3, 15, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = mv.invertChannel ? (world.toggle === 'blue' ? '#35a7ff' : '#ff5a5f') : '#f5c451';
      ctx.beginPath(); ctx.arc(mv.cx, mv.cy - ext * 0.72, 12.5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#3a2d25'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = '#fff7d6';
      ctx.beginPath(); ctx.arc(mv.cx, mv.cy - ext * 0.72, 4.2, 0, Math.PI * 2); ctx.fill();

      ctx.restore();
    }
  }

  // --------------------------------------------------------------------------
  // Musical Chime Locks (Sculpted Upright Bronze-Gold Pagoda Bell Posts!)
  // --------------------------------------------------------------------------
  drawChimes(ctx, level, world, layer = 0) {
    const chimes = level.chimes || [];
    for (let i = 0; i < chimes.length; i++) {
      const ch = chimes[i];
      if ((ch.layer || 0) !== layer) continue;
      const rung = !!(world.rungChimes && world.rungChimes[i]);
      const anim = this.chimeRingAnim[i] || 0;
      const r = ch.r ?? 16;
      const sway = Math.sin(this.time * 32) * anim * 0.28;

      ctx.save();
      ctx.translate(ch.x, ch.y);

      // Radiant warm halo once rung!
      if (rung || anim > 0.05) {
        const hr = r * (1.75 + anim * 0.5);
        const hg = ctx.createRadialGradient(0, -10, 4, 0, -10, hr);
        hg.addColorStop(0, `rgba(255, 224, 102, ${rung ? 0.45 : anim * 0.45})`);
        hg.addColorStop(1, 'rgba(255, 224, 102, 0)');
        ctx.fillStyle = hg;
        ctx.beginPath(); ctx.arc(0, -10, hr, 0, Math.PI * 2); ctx.fill();
      }

      // Shadow & dark wooden stand base
      ctx.fillStyle = 'rgba(20, 24, 30, 0.28)';
      ctx.beginPath(); ctx.ellipse(3, 6, r * 0.95, r * 0.65, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#4d2c19';
      ctx.beginPath(); ctx.ellipse(0, 2, r * 0.85, r * 0.56, 0, 0, Math.PI * 2); ctx.fill();

      // Upright sculpted bell silhouette (clearly distinct from flat round bumpers!)
      ctx.save();
      ctx.translate(0, -4);
      ctx.rotate(sway);

      const bellTop = -r * 1.45;
      ctx.fillStyle = rung ? '#ffe066' : '#c9973e';
      ctx.strokeStyle = '#52300b';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-r * 0.82, 2);
      ctx.quadraticCurveTo(-r * 0.64, -r * 0.45, -r * 0.46, bellTop + 4);
      ctx.arc(0, bellTop + 6, r * 0.46, Math.PI, 0);
      ctx.quadraticCurveTo(r * 0.64, -r * 0.45, r * 0.82, 2);
      ctx.closePath();
      ctx.fill(); ctx.stroke();

      // Flared bell lip specular highlight
      ctx.strokeStyle = rung ? '#ffffff' : 'rgba(255, 248, 210, 0.72)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-r * 0.58, -2); ctx.lineTo(r * 0.58, -2);
      ctx.stroke();

      // Swinging brass clapper bead
      ctx.fillStyle = '#73440d';
      ctx.beginPath(); ctx.arc(sway * 10, 4, 3.8, 0, Math.PI * 2); ctx.fill();

      // Crisp ♪ emblem on bell crown!
      ctx.font = '900 13px "Fredoka", system-ui, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = rung ? '#5c3406' : '#fff8dc';
      ctx.fillText('♪', 0, -r * 0.75);
      ctx.restore();

      ctx.restore();
    }
  }

  // --------------------------------------------------------------------------
  // Moving Clockwork Ferries & Sliding Walls
  // --------------------------------------------------------------------------
  drawMovingTrackAndPlatforms(ctx, level, world, theme) {
    for (const mv of level.movers || []) {
      if (mv.kind === 'wall' || mv.kind === 'spinner') continue;
      const active = worldChannelActive(mv.channel, world);
      const cx1 = mv.x + mv.w / 2, cy1 = mv.y + mv.h / 2;
      const cx2 = (mv.x2 ?? mv.x) + mv.w / 2, cy2 = (mv.y2 ?? mv.y) + mv.h / 2;
      ctx.save();
      ctx.strokeStyle = 'rgba(92, 60, 26, 0.45)';
      ctx.lineWidth = 10; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(cx1, cy1); ctx.lineTo(cx2, cy2); ctx.stroke();
      ctx.strokeStyle = active ? '#f3ca6b' : 'rgba(148, 163, 184, 0.5)';
      ctx.lineWidth = 4; ctx.setLineDash([12, 10]);
      ctx.beginPath(); ctx.moveTo(cx1, cy1); ctx.lineTo(cx2, cy2); ctx.stroke();
      ctx.setLineDash([]);

      if (!active) { ctx.restore(); continue; }

      const pose = getMoverPose(mv, world.simTime);
      const isDocked = !!(mv.dwell && mv.dwell > 0 && hypot(pose.vx, pose.vy) < 4);
      ctx.fillStyle = 'rgba(20, 48, 66, 0.26)';
      roundRectPath(ctx, pose.x + 4, pose.y + 16, pose.w, pose.h, 12); ctx.fill();
      ctx.fillStyle = theme.woodDark;
      roundRectPath(ctx, pose.x, pose.y + 9, pose.w, pose.h, 10); ctx.fill();
      ctx.fillStyle = '#f2cfa0';
      roundRectPath(ctx, pose.x, pose.y, pose.w, pose.h, 10); ctx.fill();
      if (this._woodPat) { ctx.fillStyle = this._woodPat; ctx.fill(); }
      ctx.fillStyle = theme.turfB;
      roundRectPath(ctx, pose.x + 12, pose.y + 12, pose.w - 24, pose.h - 24, 7); ctx.fill();
      ctx.fillStyle = isDocked ? '#fff2a6' : '#f5b83d';
      for (const [rx, ry] of [[8, 8], [pose.w - 8, 8], [8, pose.h - 8], [pose.w - 8, pose.h - 8]]) {
        ctx.beginPath(); ctx.arc(pose.x + rx, pose.y + ry, isDocked ? 4.4 : 3.8, 0, Math.PI * 2); ctx.fill();
      }
      ctx.strokeStyle = isDocked ? '#f7c948' : theme.woodDark;
      ctx.lineWidth = isDocked ? 2.8 : 2.2;
      roundRectPath(ctx, pose.x, pose.y, pose.w, pose.h, 10); ctx.stroke();
      if (mv.channel) this.drawChannelBadge(ctx, pose.x + pose.w / 2, pose.y + pose.h / 2, mv.channel, 9);
      ctx.restore();
    }
  }

  drawMovingWalls(ctx, level, world, theme) {
    for (const mv of level.movers || []) {
      if (mv.kind !== 'wall') continue;
      if (!worldChannelActive(mv.channel, world)) continue;
      const cx1 = mv.x + mv.w / 2, cy1 = mv.y + mv.h / 2;
      const cx2 = (mv.x2 ?? mv.x) + mv.w / 2, cy2 = (mv.y2 ?? mv.y) + mv.h / 2;
      ctx.save();
      ctx.strokeStyle = 'rgba(56, 44, 36, 0.35)';
      ctx.lineWidth = 6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(cx1, cy1); ctx.lineTo(cx2, cy2); ctx.stroke();

      const p = getMoverPose(mv, world.simTime);
      ctx.fillStyle = 'rgba(20, 28, 22, 0.25)';
      roundRectPath(ctx, p.x + 5, p.y + 6, p.w, p.h, 4); ctx.fill();
      ctx.fillStyle = '#b65b33';
      roundRectPath(ctx, p.x, p.y - EXTRUDE_TALL + 4, p.w, p.h + EXTRUDE_TALL - 4, 4); ctx.fill();
      ctx.fillStyle = '#f29559';
      roundRectPath(ctx, p.x, p.y - EXTRUDE_TALL, p.w, p.h, 4); ctx.fill();
      ctx.strokeStyle = '#5c2c16'; ctx.lineWidth = 2; ctx.stroke();
      ctx.restore();
    }
  }

  // --------------------------------------------------------------------------
  // Reversible Conveyor Belts
  // --------------------------------------------------------------------------
  drawConveyors(ctx, level, world, layer = 0) {
    for (const cv of (level.conveyors || []).filter(c => (c.layer || 0) === layer)) {
      const inverted = cv.invertChannel && worldChannelActive(cv.invertChannel, world);
      const dir = inverted ? -1 : 1;
      const dx = cv.dirX * dir, dy = cv.dirY * dir;
      const ang = Math.atan2(dy, dx);
      const accent = cv.invertChannel
        ? (world.toggle === 'blue' ? '#35a7ff' : '#ff5a5f')
        : '#f5b83d';

      ctx.save();
      roundRectPath(ctx, cv.x, cv.y, cv.w, cv.h, 8);
      ctx.clip();
      ctx.fillStyle = '#485466';
      ctx.fillRect(cv.x, cv.y, cv.w, cv.h);

      const cx = cv.x + cv.w / 2, cy = cv.y + cv.h / 2;
      ctx.translate(cx, cy); ctx.rotate(ang);
      const span = Math.max(cv.w, cv.h) * 0.72;
      const cross = Math.min(cv.w, cv.h) * 0.44;
      const shift = (this.time * (cv.speed ?? 175) * 0.55) % 30;

      for (let ox = -span; ox <= span; ox += 30) {
        const px = ox + shift;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(px, -cross); ctx.lineTo(px, cross); ctx.stroke();

        ctx.strokeStyle = accent; ctx.lineWidth = 3.2; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(px - 7, -12); ctx.lineTo(px + 6, 0); ctx.lineTo(px - 7, 12);
        ctx.stroke();
      }
      ctx.restore();

      ctx.strokeStyle = accent; ctx.lineWidth = 3;
      roundRectPath(ctx, cv.x + 1, cv.y + 1, cv.w - 2, cv.h - 2, 8); ctx.stroke();
    }
  }

  // --------------------------------------------------------------------------
  // Cracked Smashable Wooden Crates!
  // --------------------------------------------------------------------------
  drawCrates(ctx, level, world, layer = 0) {
    const crates = level.crates || [];
    for (let i = 0; i < crates.length; i++) {
      if (world.brokenCrates[i]) continue;
      const cr = crates[i];
      if ((cr.layer || 0) !== layer) continue;

      ctx.save();
      ctx.fillStyle = 'rgba(20, 26, 20, 0.25)';
      roundRectPath(ctx, cr.x + 5, cr.y + 6, cr.w, cr.h, 5); ctx.fill();
      ctx.fillStyle = '#9c622c';
      roundRectPath(ctx, cr.x, cr.y - EXTRUDE_TALL + 5, cr.w, cr.h + EXTRUDE_TALL - 5, 5); ctx.fill();
      ctx.fillStyle = '#dba05e';
      roundRectPath(ctx, cr.x, cr.y - EXTRUDE_TALL, cr.w, cr.h, 5); ctx.fill();

      ctx.strokeStyle = '#734217'; ctx.lineWidth = 2.5;
      roundRectPath(ctx, cr.x + 4, cr.y - EXTRUDE_TALL + 4, cr.w - 8, cr.h - 8, 3); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cr.x + 5, cr.y - EXTRUDE_TALL + 5);
      ctx.lineTo(cr.x + cr.w - 5, cr.y - EXTRUDE_TALL + cr.h - 5);
      ctx.stroke();

      ctx.strokeStyle = '#2d1c10'; ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(cr.x + cr.w * 0.28, cr.y - EXTRUDE_TALL + cr.h * 0.22);
      ctx.lineTo(cr.x + cr.w * 0.5, cr.y - EXTRUDE_TALL + cr.h * 0.52);
      ctx.lineTo(cr.x + cr.w * 0.72, cr.y - EXTRUDE_TALL + cr.h * 0.42);
      ctx.moveTo(cr.x + cr.w * 0.5, cr.y - EXTRUDE_TALL + cr.h * 0.52);
      ctx.lineTo(cr.x + cr.w * 0.42, cr.y - EXTRUDE_TALL + cr.h * 0.78);
      ctx.stroke();

      ctx.strokeStyle = '#5c3310'; ctx.lineWidth = 2;
      roundRectPath(ctx, cr.x, cr.y - EXTRUDE_TALL, cr.w, cr.h, 5); ctx.stroke();
      ctx.restore();
    }
  }

  // --------------------------------------------------------------------------
  // Sweeping Brass Toy Cannons!
  // --------------------------------------------------------------------------
  drawCannons(ctx, level, world, layer = 0) {
    const cannons = level.cannons || [];
    for (let i = 0; i < cannons.length; i++) {
      const c = cannons[i];
      if ((c.layer || 0) !== layer) continue;
      const ang = getCannonAngle(c, world.simTime);
      const r = c.r ?? 24;
      const loaded = world.balls.some(b => b.inCannon === i);

      ctx.save();
      ctx.strokeStyle = loaded ? 'rgba(255, 224, 102, 0.85)' : 'rgba(255, 255, 255, 0.35)';
      ctx.lineWidth = 2.5; ctx.setLineDash([6, 6]);
      ctx.beginPath(); ctx.arc(c.x, c.y, r + 26, c.minAngle, c.maxAngle); ctx.stroke();

      ctx.strokeStyle = loaded ? '#ffe066' : 'rgba(255, 240, 180, 0.55)';
      ctx.lineWidth = loaded ? 3.5 : 2;
      ctx.beginPath();
      ctx.moveTo(c.x + Math.cos(ang) * (r + 12), c.y + Math.sin(ang) * (r + 12));
      ctx.lineTo(c.x + Math.cos(ang) * (r + 95), c.y + Math.sin(ang) * (r + 95));
      ctx.stroke(); ctx.setLineDash([]);

      ctx.fillStyle = 'rgba(18, 22, 32, 0.32)';
      ctx.beginPath(); ctx.arc(c.x + 4, c.y + 6, r + 3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#754614';
      ctx.beginPath(); ctx.arc(c.x, c.y, r + 2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#e5ae49';
      ctx.beginPath(); ctx.arc(c.x, c.y - 4, r, 0, Math.PI * 2); ctx.fill();

      ctx.translate(c.x, c.y - 8); ctx.rotate(ang);
      ctx.fillStyle = '#333b48';
      roundRectPath(ctx, -r * 0.72, -13, r * 1.95, 26, 9);
      ctx.fill();
      ctx.strokeStyle = '#1b2029'; ctx.lineWidth = 2.2; ctx.stroke();

      ctx.fillStyle = '#f5c451';
      ctx.fillRect(r * 0.92, -14.5, 8, 29);
      ctx.fillRect(-r * 0.15, -13, 6, 26);
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.fillRect(-r * 0.5, -9, r * 1.35, 4);
      ctx.restore();
    }
  }

  drawCannonPrompts(ctx, level, world) {
    for (const b of world.balls) {
      if (b.inCannon === null || b.inCannon === undefined) continue;
      const c = (level.cannons || [])[b.inCannon];
      if (!c) continue;
      const pulse = 1 + Math.sin(this.time * 9) * 0.08;
      ctx.save();
      ctx.translate(c.x, c.y - 52); ctx.scale(pulse, pulse);
      ctx.font = '900 15px "Fredoka", "Nunito", system-ui, sans-serif';
      const txt = '🔥 CLICK OR SPACE TO FIRE!';
      const tw = ctx.measureText(txt).width + 24;
      ctx.fillStyle = '#ff5e63';
      roundRectPath(ctx, -tw / 2, -16, tw, 32, 16); ctx.fill();
      ctx.strokeStyle = '#382c24'; ctx.lineWidth = 2.8; ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(txt, 0, 1);
      ctx.restore();
    }
  }

  // --------------------------------------------------------------------------
  // One-Way Saloon Gates
  // --------------------------------------------------------------------------
  drawOneWays(ctx, level, layer = 0) {
    for (const ow of (level.oneways || []).filter(o => (o.layer || 0) === layer)) {
      const mx = (ow.x1 + ow.x2) / 2, my = (ow.y1 + ow.y2) / 2;
      const ang = Math.atan2(ow.dirY, ow.dirX);
      ctx.save();
      ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 8; ctx.lineCap = 'round';
      ctx.setLineDash([12, 10]);
      ctx.beginPath(); ctx.moveTo(ow.x1, ow.y1); ctx.lineTo(ow.x2, ow.y2); ctx.stroke();
      ctx.setLineDash([]);

      ctx.translate(mx, my); ctx.rotate(ang);
      ctx.fillStyle = '#fff5cc'; ctx.strokeStyle = '#7a450a'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(14, 0); ctx.lineTo(-4, -10); ctx.lineTo(-4, 10); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.restore();
    }
  }

  // --------------------------------------------------------------------------
  // Spinning Power Pickups & Golden Star Coins!
  // --------------------------------------------------------------------------
  drawPickupsAndCoins(ctx, level, world, layer = 0) {
    const coins = level.coins || [];
    for (let i = 0; i < coins.length; i++) {
      if (world.collectedCoins[i]) continue;
      const c = coins[i];
      if ((c.layer || 0) !== layer) continue;
      const bob = Math.sin(this.time * 4 + i) * 3.5;
      const spinW = Math.max(0.28, Math.abs(Math.cos(this.time * 3.2 + i)));

      ctx.save();
      ctx.fillStyle = 'rgba(20, 28, 22, 0.22)';
      ctx.beginPath(); ctx.ellipse(c.x, c.y + 9, 10 * spinW, 4.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.translate(c.x, c.y - 6 + bob); ctx.scale(spinW, 1);
      ctx.fillStyle = '#ffd147'; ctx.strokeStyle = '#8c5808'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff6b8';
      ctx.beginPath(); ctx.arc(-2, -2, 6, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    const pickups = level.pickups || [];
    for (let i = 0; i < pickups.length; i++) {
      if (world.collectedPickups[i]) continue;
      const pk = pickups[i];
      if ((pk.layer || 0) !== layer) continue;
      const bob = Math.sin(this.time * 3.5 + i * 2) * 3.5;
      const isSticky = pk.kind === 'sticky';

      ctx.save();
      ctx.fillStyle = 'rgba(20, 28, 22, 0.22)';
      ctx.beginPath(); ctx.ellipse(pk.x, pk.y + 10, 12, 5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.translate(pk.x, pk.y - 6 + bob);
      ctx.fillStyle = isSticky ? '#ffca3a' : '#8596ad';
      ctx.strokeStyle = '#382c24'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(0, 0, 14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.font = '700 13px system-ui, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(isSticky ? '🍯' : '⚓', 0, 1);
      ctx.restore();
    }
  }

  // --------------------------------------------------------------------------
  // Balls, Trails, Nameplates & Emotes per Layer (with Living Soul!)
  // --------------------------------------------------------------------------
  drawBallsAndTrails(ctx, level, world, aimState, focusBall, layer = 0, hasLayer1 = false) {
    const balls = world.balls.filter(b => {
      const eff = (hasLayer1 && isOnLayerRamp(level, b.x, b.y, 10)) ? 1 : (b.layer || 0);
      return eff === layer;
    });
    for (const b of balls) {
      if (b === focusBall) this.drawTrail(ctx, b.lastTrail, 'rgba(255, 255, 255, 0.34)', 3.2, true);
      if (b.moving) this.drawTrail(ctx, b.currentTrail, 'rgba(255, 250, 210, 0.5)', 3.6, false);
    }

    const sorted = [...balls].sort((a, b) => a.y - b.y);
    for (const b of sorted) {
      if (b.inWater || b.inCannon !== null) continue;
      const sq = this.ballSquash[b.id];
      let squashAmt = sq ? sq.amt : 0;
      let squashAng = sq ? sq.ang : 0;
      let expr = b.expression;
      let look = b.lookAngle;
      let sweatDrop = false;
      let idleBobZ = 0;

      if (this.ballStarryTimer[b.id] > 0 && !b.inCup) {
        expr = 'starry';
      } else if (this.ballPhewTimer[b.id] > 0 && !b.inCup) {
        expr = 'phew';
        sweatDrop = true;
      }

      if (b === focusBall && aimState && aimState.active && aimState.power01 > 0.05) {
        look = aimState.angle;
        expr = aimState.power01 > 0.76 ? 'effort' : 'happy';
        // Tactile pull-back anticipation squash along aim axis!
        squashAmt = Math.max(squashAmt, aimState.power01 * 0.15);
        squashAng = aimState.angle;
        if (aimState.power01 >= 0.92) sweatDrop = true;
      } else if (b === focusBall && !b.moving && !b.inCup && this.idleTime > 4.8) {
        // Curious idle cup-glance & gentle bob when thinking!
        look = Math.atan2(level.cup.y - b.y, level.cup.x - b.x);
        idleBobZ = Math.max(0, Math.sin((this.idleTime - 4.8) * 3.2)) * 2.4;
      }

      const hatTilt = b.moving ? clamp(-(b.vx || 0) / 1400, -0.28, 0.28) : 0;

      ctx.save();
      if (b.ghost) ctx.globalAlpha = 0.68;
      drawCharacterBall(ctx, {
        x: b.x, y: b.y, z: (b.z || 0) + idleBobZ,
        radius: BALL_RADIUS,
        color: b.color, accent: b.accent, hat: b.hat,
        activePower: b.activePower, expression: expr, lookAngle: look,
        spinAngle: b.spinAngle, cupProgress: b.cupProgress, inCup: b.inCup,
        squash: squashAmt, squashAngle: squashAng, time: this.time,
        hatTilt, sweatDrop,
      });
      ctx.restore();

      if (b.twinLabel && !b.inCup) {
        const isSel = b === focusBall;
        ctx.save();
        if (isSel) {
          ctx.strokeStyle = '#5eead4'; ctx.lineWidth = 3; ctx.setLineDash([5, 4]);
          ctx.beginPath();
          ctx.arc(b.x, b.y - (b.z || 0) * 1.18, BALL_RADIUS + 7 + Math.sin(this.time * 7) * 1.5, 0, Math.PI * 2);
          ctx.stroke(); ctx.setLineDash([]);
        }
        ctx.fillStyle = isSel ? '#0f766e' : 'rgba(56, 44, 36, 0.78)';
        roundRectPath(ctx, b.x - 10, b.y + BALL_RADIUS + 4, 20, 15, 7); ctx.fill();
        ctx.font = '900 10px "Nunito", system-ui, sans-serif';
        ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(b.twinLabel, b.x, b.y + BALL_RADIUS + 12);
        ctx.restore();
      }

      const multiPlayers = new Set(world.balls.map(x => x.ownerId || x.id)).size > 1;
      if (multiPlayers && !b.inCup) {
        const yName = b.y - (b.z || 0) * 1.18 - (b.hat && b.hat !== 'none' ? 28 : 20);
        ctx.save();
        ctx.font = '800 11px "Nunito", system-ui, sans-serif';
        const tw = ctx.measureText(b.name).width + 12;
        ctx.fillStyle = b === focusBall ? 'rgba(56, 44, 36, 0.88)' : 'rgba(56, 44, 36, 0.65)';
        roundRectPath(ctx, b.x - tw / 2, yName - 9, tw, 17, 8); ctx.fill();
        ctx.fillStyle = '#fff9eb'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(b.name, b.x, yName);
        ctx.restore();
      }
    }
  }

  drawEmotes(ctx, world) {
    for (const em of this.emotes) {
      const b = world.balls.find(ball => ball.id === em.ballId);
      if (!b) continue;
      const t = em.life / em.maxLife;
      const pop = t < 0.14 ? lerp(0.3, 1.18, t / 0.14) : lerp(1.18, 1.0, Math.min(1, (t - 0.14) / 0.18));
      const alpha = t > 0.78 ? 1 - (t - 0.78) / 0.22 : 1;
      const bx = b.x + 18, by = b.y - (b.z || 0) * 1.18 - 42 - t * 14;

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(bx, by); ctx.scale(pop, pop);
      ctx.fillStyle = '#fffaf0'; ctx.strokeStyle = '#382c24'; ctx.lineWidth = 2.4;
      roundRectPath(ctx, -19, -19, 38, 34, 14); ctx.fill(); ctx.stroke();
      ctx.font = '700 20px system-ui, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(em.emoji, 0, -1);
      ctx.restore();
    }
  }

  // --------------------------------------------------------------------------
  // Zones, Bridges, 5-Family Color+Shape Channel Badges, Circuits & Plates
  // --------------------------------------------------------------------------
  drawSlopeZone(ctx, z) {
    ctx.save();
    if (z.shape === 'circle') {
      ctx.beginPath(); ctx.arc(z.cx, z.cy, z.r, 0, Math.PI * 2); ctx.clip();
    } else {
      roundRectPath(ctx, z.x, z.y, z.w, z.h, 8); ctx.clip();
    }
    const cx = z.shape === 'circle' ? z.cx : z.x + z.w / 2;
    const cy = z.shape === 'circle' ? z.cy : z.y + z.h / 2;
    const w = z.shape === 'circle' ? z.r * 2 : z.w;
    const h = z.shape === 'circle' ? z.r * 2 : z.h;
    const ang = Math.atan2(z.fy || 0, z.fx || 0);
    const dx = Math.cos(ang), dy = Math.sin(ang);
    const span = Math.max(w, h) * 0.6;
    const g = ctx.createLinearGradient(cx - dx * span, cy - dy * span, cx + dx * span, cy + dy * span);
    g.addColorStop(0, '#96e47e'); g.addColorStop(1, '#399754');
    ctx.fillStyle = g;
    ctx.fillRect(cx - w / 2, cy - h / 2, w, h);

    ctx.strokeStyle = 'rgba(255, 255, 235, 0.65)';
    ctx.lineWidth = 3.2; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const shift = (this.time * 44) % 34;
    ctx.translate(cx, cy); ctx.rotate(ang);
    const halfSpan = Math.max(w, h) * 0.7;
    const halfCross = Math.min(w, h) * 0.34;
    for (let ox = -halfSpan; ox <= halfSpan; ox += 34) {
      const px = ox + shift;
      for (const oy of [-halfCross * 0.55, halfCross * 0.55]) {
        ctx.beginPath();
        ctx.moveTo(px - 8, oy - 10); ctx.lineTo(px + 5, oy); ctx.lineTo(px - 8, oy + 10);
        ctx.stroke();
      }
    }
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,0.36)'; ctx.lineWidth = 2;
    if (z.shape === 'circle') { ctx.beginPath(); ctx.arc(z.cx, z.cy, z.r, 0, Math.PI * 2); ctx.stroke(); }
    else { roundRectPath(ctx, z.x, z.y, z.w, z.h, 8); ctx.stroke(); }
  }

  drawIceZone(ctx, z) {
    ctx.save();
    if (z.shape === 'circle') {
      ctx.beginPath(); ctx.arc(z.cx, z.cy, z.r, 0, Math.PI * 2); ctx.clip();
      ctx.fillStyle = '#a8efff'; ctx.fillRect(z.cx - z.r, z.cy - z.r, z.r * 2, z.r * 2);
      ctx.restore();
      ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(z.cx, z.cy, z.r - 1, 0, Math.PI * 2); ctx.stroke();
      return;
    }
    roundRectPath(ctx, z.x, z.y, z.w, z.h, 10); ctx.clip();
    const g = ctx.createLinearGradient(z.x, z.y, z.x + z.w, z.y + z.h);
    g.addColorStop(0, '#caf7ff'); g.addColorStop(0.5, '#9cecff'); g.addColorStop(1, '#baf3ff');
    ctx.fillStyle = g; ctx.fillRect(z.x, z.y, z.w, z.h);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.44)';
    for (let sx = z.x - z.h; sx < z.x + z.w + 80; sx += 76) {
      ctx.beginPath();
      ctx.moveTo(sx, z.y); ctx.lineTo(sx + 22, z.y);
      ctx.lineTo(sx + 22 - z.h * 0.5, z.y + z.h); ctx.lineTo(sx - z.h * 0.5, z.y + z.h);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)'; ctx.lineWidth = 2.5;
    roundRectPath(ctx, z.x + 1, z.y + 1, z.w - 2, z.h - 2, 10); ctx.stroke();
  }

  drawSandZone(ctx, z) {
    ctx.save();
    if (z.shape === 'circle') {
      ctx.beginPath(); ctx.arc(z.cx, z.cy, z.r, 0, Math.PI * 2); ctx.clip();
      ctx.fillStyle = '#f5cc7a'; ctx.fillRect(z.cx - z.r, z.cy - z.r, z.r * 2, z.r * 2);
      ctx.restore();
      ctx.strokeStyle = '#d9a452'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(z.cx, z.cy, z.r - 1, 0, Math.PI * 2); ctx.stroke();
      return;
    }
    roundRectPath(ctx, z.x, z.y, z.w, z.h, 12); ctx.clip();
    ctx.fillStyle = '#f5cc7a'; ctx.fillRect(z.x, z.y, z.w, z.h);
    ctx.fillStyle = 'rgba(181, 126, 46, 0.28)'; ctx.fillRect(z.x, z.y, z.w, 6);
    ctx.strokeStyle = 'rgba(204, 149, 62, 0.48)'; ctx.lineWidth = 2;
    for (let y = z.y + 12; y < z.y + z.h - 6; y += 11) {
      ctx.beginPath();
      for (let x = z.x + 4; x <= z.x + z.w - 4; x += 12) {
        const wy = y + Math.sin(x * 0.14) * 2.2;
        if (x === z.x + 4) ctx.moveTo(x, wy); else ctx.lineTo(x, wy);
      }
      ctx.stroke();
    }
    ctx.restore();
    ctx.strokeStyle = '#d9a452'; ctx.lineWidth = 2.5;
    roundRectPath(ctx, z.x + 1, z.y + 1, z.w - 2, z.h - 2, 12); ctx.stroke();
  }

  getChannelVisual(channel) {
    const raw = String(channel || '');
    const inv = raw.startsWith('!');
    const base = inv ? raw.slice(1) : raw;
    let act = 1;
    let mainCol = '#ff5a5f';
    let darkCol = '#b83238';
    let softCol = 'rgba(255, 90, 95, 0.65)';
    let bgCol = 'rgba(255, 90, 95, 0.16)';

    if (base === 'blue') {
      act = this.toggleAnim;
      mainCol = '#35a7ff'; darkCol = '#1b6db2'; softCol = 'rgba(53, 167, 255, 0.65)'; bgCol = 'rgba(53, 167, 255, 0.16)';
    } else if (base === 'red') {
      act = 1 - this.toggleAnim;
    } else if (base === 'emerald') {
      act = this.holdAnim.emerald || 0;
      mainCol = '#10b981'; darkCol = '#047857'; softCol = 'rgba(16, 185, 129, 0.72)'; bgCol = 'rgba(16, 185, 129, 0.18)';
    } else if (base === 'amber') {
      act = this.holdAnim.amber || 0;
      mainCol = '#f59e0b'; darkCol = '#b45309'; softCol = 'rgba(245, 158, 11, 0.74)'; bgCol = 'rgba(245, 158, 11, 0.18)';
    } else if (base === 'gold') {
      act = this.chimeChannelAnim.gold || 0;
      mainCol = '#fbbf24'; darkCol = '#a16207'; softCol = 'rgba(251, 191, 36, 0.8)'; bgCol = 'rgba(251, 191, 36, 0.2)';
    }
    if (inv) act = 1 - act;
    return { base, inv, act, mainCol, darkCol, softCol, bgCol };
  }

  drawChimePips(ctx, cx, cy, level, world, channel) {
    const prog = chimeProgress(level, world, channel);
    if (prog.total <= 0) return;
    const gap = 8;
    const startX = cx - ((prog.total - 1) * gap) / 2;
    ctx.save();
    for (let i = 0; i < prog.total; i++) {
      ctx.fillStyle = i < prog.rung ? '#fff7c2' : 'rgba(56, 36, 12, 0.45)';
      ctx.strokeStyle = '#5c3406';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(startX + i * gap, cy, 3, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  }

  drawBridge(ctx, br, level, world) {
    const ch = this.getChannelVisual(br.channel);
    ctx.save();
    ctx.setLineDash([7, 6]);
    ctx.strokeStyle = ch.softCol; ctx.lineWidth = 2.5;
    roundRectPath(ctx, br.x + 3, br.y + 3, br.w - 6, br.h - 6, 8); ctx.stroke();
    ctx.setLineDash([]);

    const cx = br.x + br.w / 2, cy = br.y + br.h / 2;
    if (ch.act > 0.04) {
      const scaleY = 0.2 + 0.8 * ch.act;
      const deckY = cy - (br.h * scaleY) / 2;
      const deckH = br.h * scaleY;
      ctx.globalAlpha = clamp(ch.act * 1.25, 0, 1);

      ctx.fillStyle = ch.darkCol;
      roundRectPath(ctx, br.x, deckY + 8, br.w, deckH, 7); ctx.fill();
      ctx.fillStyle = '#f5d9a6';
      roundRectPath(ctx, br.x, deckY, br.w, deckH, 7); ctx.fill();
      ctx.fillStyle = ch.mainCol;
      ctx.fillRect(br.x + 2, deckY, br.w - 4, 10);
      ctx.fillRect(br.x + 2, deckY + deckH - 10, br.w - 4, 10);
      ctx.strokeStyle = 'rgba(130, 82, 34, 0.35)'; ctx.lineWidth = 2;
      for (let px = br.x + 16; px < br.x + br.w - 8; px += 16) {
        ctx.beginPath(); ctx.moveTo(px, deckY + 10); ctx.lineTo(px, deckY + deckH - 10); ctx.stroke();
      }
      this.drawChannelBadge(ctx, cx, cy, br.channel, 11);
    } else if (ch.base === 'gold') {
      this.drawChannelBadge(ctx, cx, cy - 6, br.channel, 9);
      this.drawChimePips(ctx, cx, cy + 10, level, world, 'gold');
    }
    ctx.restore();
  }

  // Color-Blind Safe 5-Family Channel Badges:
  // Red ○ | Blue △ | Emerald ◆ | Amber ■ | Gold ★
  drawChannelBadge(ctx, cx, cy, channel, r = 9) {
    const base = String(channel || '').replace(/^!/, '');
    ctx.save();
    ctx.strokeStyle = '#ffffff';
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 2.4;
    if (base === 'emerald') {
      ctx.beginPath();
      ctx.moveTo(cx, cy - r * 0.85); ctx.lineTo(cx + r * 0.75, cy);
      ctx.lineTo(cx, cy + r * 0.85); ctx.lineTo(cx - r * 0.75, cy);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (base === 'amber') {
      roundRectPath(ctx, cx - r * 0.68, cy - r * 0.68, r * 1.36, r * 1.36, Math.max(2, r * 0.28));
      ctx.fill(); ctx.stroke();
    } else if (base === 'gold') {
      starPath(ctx, cx, cy, r * 0.92, r * 0.44, 5);
      ctx.fill(); ctx.stroke();
    } else if (base === 'red') {
      ctx.beginPath(); ctx.arc(cx, cy, r * 0.72, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(cx, cy - r * 0.8); ctx.lineTo(cx + r * 0.78, cy + r * 0.62); ctx.lineTo(cx - r * 0.78, cy + r * 0.62);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  }

  drawCircuits(ctx, level, world) {
    for (const c of level.circuits || []) {
      const hovered = this.hoverInfo && this.hoverInfo.kind === c.kind;
      const highlight = Math.max(hovered ? 0.9 : 0, this.circuitFlash[c.kind] || 0);
      ctx.save();
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath();
      c.points.forEach(([x, y], idx) => idx === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y));

      if (c.kind === 'emerald') {
        ctx.strokeStyle = `rgba(16, 215, 148, ${(world.holdActive?.emerald ? 0.85 : 0.35) + highlight * 0.25})`;
      } else if (c.kind === 'amber') {
        ctx.strokeStyle = `rgba(245, 158, 11, ${(world.holdActive?.amber ? 0.88 : 0.38) + highlight * 0.25})`;
      } else if (c.kind === 'gold') {
        ctx.strokeStyle = `rgba(251, 191, 36, ${(world.unlockedChimes?.gold ? 0.9 : 0.4) + highlight * 0.25})`;
      } else if (c.kind === 'toggle') {
        ctx.strokeStyle = `rgba(${world.toggle === 'blue' ? '53, 167, 255' : '255, 90, 95'}, ${0.32 + highlight * 0.58})`;
      } else {
        ctx.strokeStyle = `rgba(245, 194, 72, ${0.42 + highlight * 0.52})`;
      }
      ctx.lineWidth = 3 + highlight * 2.5;
      ctx.setLineDash([8, 8]);
      ctx.lineDashOffset = -this.time * (22 + highlight * 50);
      ctx.stroke();
      ctx.restore();
    }
  }

  drawHoldPlates(ctx, level, world, layer = 0) {
    for (const hp of (level.holdPlates || []).filter(p => (p.layer || 0) === layer)) {
      const chKey = hp.channel || 'emerald';
      const isAmber = chKey === 'amber';
      const active = !!(world.holdActive && world.holdActive[chKey]);
      const mainCol = isAmber ? '#f59e0b' : '#10b981';
      const softStroke = isAmber ? 'rgba(245, 158, 11, 0.8)' : 'rgba(16, 185, 129, 0.78)';
      const activeFill = isAmber ? 'rgba(251, 191, 36, 0.26)' : 'rgba(52, 211, 153, 0.25)';
      const ledOn = isAmber ? '#fde68a' : '#6ee7b7';
      const darkTrim = isAmber ? '#78350f' : '#064e3b';

      ctx.save();
      ctx.strokeStyle = active ? mainCol : softStroke;
      ctx.lineWidth = active ? 5 : 3.5;
      roundRectPath(ctx, hp.x, hp.y, hp.w, hp.h, 12); ctx.stroke();

      if (active) {
        ctx.fillStyle = activeFill;
        roundRectPath(ctx, hp.x + 2, hp.y + 2, hp.w - 4, hp.h - 4, 10); ctx.fill();
      }

      for (const [cx, cy] of [
        [hp.x + 10, hp.y + 10], [hp.x + hp.w - 10, hp.y + 10],
        [hp.x + 10, hp.y + hp.h - 10], [hp.x + hp.w - 10, hp.y + hp.h - 10],
      ]) {
        ctx.fillStyle = active ? ledOn : '#334155';
        ctx.beginPath(); ctx.arc(cx, cy, 4.5, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = darkTrim; ctx.lineWidth = 1.5; ctx.stroke();
      }

      const mx = hp.x + hp.w / 2, my = hp.y + hp.h / 2;
      ctx.fillStyle = active ? mainCol : (isAmber ? 'rgba(180, 83, 9, 0.7)' : 'rgba(15, 118, 110, 0.65)');
      ctx.beginPath(); ctx.arc(mx, my, 15, 0, Math.PI * 2); ctx.fill();
      if (hp.heavyOnly) {
        drawAnchorIcon(ctx, mx, my, 9, '#ffffff');
      } else {
        this.drawChannelBadge(ctx, mx, my, chKey, 10);
      }
      ctx.restore();
    }
  }

  drawPrisms(ctx, level, layer = 0) {
    for (const pr of (level.prisms || []).filter(p => (p.layer || 0) === layer)) {
      const r = pr.r ?? 22;
      const bob = Math.sin(this.time * 3.4 + pr.x) * 4;
      ctx.save();
      const rg = ctx.createRadialGradient(pr.x, pr.y, 4, pr.x, pr.y, r * 1.9);
      rg.addColorStop(0, 'rgba(94, 234, 212, 0.45)');
      rg.addColorStop(0.6, 'rgba(240, 171, 252, 0.2)');
      rg.addColorStop(1, 'rgba(240, 171, 252, 0)');
      ctx.fillStyle = rg;
      ctx.beginPath(); ctx.arc(pr.x, pr.y, r * 1.9, 0, Math.PI * 2); ctx.fill();

      ctx.translate(pr.x, pr.y - 10 + bob);
      ctx.rotate(Math.sin(this.time * 1.8) * 0.16);
      ctx.fillStyle = '#5eead4';
      ctx.beginPath(); ctx.moveTo(0, -r * 1.15); ctx.lineTo(-r * 0.82, 0); ctx.lineTo(0, r * 1.15); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#f0abfc';
      ctx.beginPath(); ctx.moveTo(0, -r * 1.15); ctx.lineTo(r * 0.82, 0); ctx.lineTo(0, r * 1.15); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.beginPath(); ctx.moveTo(0, -r * 0.65); ctx.lineTo(r * 0.34, 0); ctx.lineTo(0, r * 0.65); ctx.lineTo(-r * 0.34, 0); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#115e59'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(0, -r * 1.15); ctx.lineTo(r * 0.82, 0); ctx.lineTo(0, r * 1.15); ctx.lineTo(-r * 0.82, 0); ctx.closePath(); ctx.stroke();
      ctx.restore();
    }
  }

  drawPbGhost(ctx, ghost) {
    ctx.save();
    ctx.globalAlpha = 0.48;
    const zLift = (ghost.z || 0) * 1.18;
    ctx.fillStyle = '#ffe066'; ctx.strokeStyle = '#a16207'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.arc(ghost.x, ghost.y - zLift, BALL_RADIUS, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.globalAlpha = 0.85;
    ctx.font = '800 10px "Nunito", system-ui, sans-serif';
    ctx.fillStyle = '#fef08a'; ctx.strokeStyle = '#422006'; ctx.lineWidth = 3; ctx.textAlign = 'center';
    ctx.strokeText('👻 PB', ghost.x, ghost.y - zLift - 15);
    ctx.fillText('👻 PB', ghost.x, ghost.y - zLift - 15);
    ctx.restore();
  }

  drawPlates(ctx, level, world, layer = 0) {
    for (const pl of (level.plates || []).filter(p => (p.layer || 0) === layer)) {
      const isToggle = pl.kind === 'toggle';
      const activeCol = isToggle ? (world.toggle === 'blue' ? '#35a7ff' : '#ff5a5f') : '#f4b942';
      ctx.save();
      ctx.fillStyle = pl.heavyOnly ? '#334155' : '#475569';
      roundRectPath(ctx, pl.x, pl.y, pl.w, pl.h, 8); ctx.fill();
      ctx.fillStyle = pl.heavyOnly ? '#cbd5e1' : (isToggle ? '#fff4ea' : '#fff8dc');
      roundRectPath(ctx, pl.x + 5, pl.y + 5, pl.w - 10, pl.h - 10, 5); ctx.fill();
      ctx.strokeStyle = activeCol; ctx.lineWidth = 4; ctx.setLineDash([10, 8]);
      roundRectPath(ctx, pl.x + 9, pl.y + 9, pl.w - 18, pl.h - 18, 4); ctx.stroke();
      ctx.setLineDash([]);

      const cx = pl.x + pl.w / 2, cy = pl.y + pl.h / 2;
      ctx.fillStyle = pl.heavyOnly ? '#475569' : activeCol;
      ctx.beginPath(); ctx.arc(cx, cy, 17, 0, Math.PI * 2); ctx.fill();
      if (pl.heavyOnly) {
        ctx.strokeStyle = activeCol; ctx.lineWidth = 3; ctx.stroke();
        drawAnchorIcon(ctx, cx, cy, 10, '#ffffff');
      } else if (isToggle) {
        this.drawChannelBadge(ctx, cx, cy, world.toggle, 10);
      } else {
        this.drawGearIcon(ctx, cx, cy, 9, '#ffffff');
      }
      ctx.restore();
    }
  }

  drawFans(ctx, level, world, layer = 0) {
    for (const f of (level.fans || []).filter(fn => (fn.layer || 0) === layer)) {
      const active = worldChannelActive(f.channel, world);
      const accent = f.channel ? (f.channel === 'blue' ? '#35a7ff' : '#ff5a5f') : '#f59e0b';
      ctx.save();
      roundRectPath(ctx, f.x, f.y, f.w, f.h, 8);
      ctx.fillStyle = active ? 'rgba(255, 255, 255, 0.16)' : 'rgba(100, 116, 139, 0.08)'; ctx.fill();
      ctx.strokeStyle = active ? 'rgba(255, 255, 255, 0.42)' : 'rgba(148, 163, 184, 0.25)';
      ctx.setLineDash([6, 6]); ctx.lineWidth = 2; ctx.stroke(); ctx.setLineDash([]);

      if (active) {
        ctx.save();
        roundRectPath(ctx, f.x, f.y, f.w, f.h, 8); ctx.clip();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.68)'; ctx.lineWidth = 2.8; ctx.lineCap = 'round';
        const horiz = Math.abs(f.dirX) >= Math.abs(f.dirY);
        for (let i = 0; i < 4; i++) {
          const frac = (i + 0.5) / 4;
          const phase = ((this.time * 180 + i * 59) % (horiz ? f.w + 60 : f.h + 60)) - 30;
          ctx.beginPath();
          if (horiz) {
            const lx = f.dirX >= 0 ? f.x + phase : f.x + f.w - phase;
            const ly = f.y + frac * f.h;
            ctx.moveTo(lx - 26 * Math.sign(f.dirX || 1), ly);
            ctx.quadraticCurveTo(lx - 12 * Math.sign(f.dirX || 1), ly + Math.sin(this.time * 6 + i) * 6, lx + 12 * Math.sign(f.dirX || 1), ly);
          } else {
            const lx = f.x + frac * f.w;
            const ly = f.dirY >= 0 ? f.y + phase : f.y + f.h - phase;
            ctx.moveTo(lx, ly - 26 * Math.sign(f.dirY || 1));
            ctx.quadraticCurveTo(lx + Math.sin(this.time * 6 + i) * 6, ly - 12 * Math.sign(f.dirY || 1), lx, ly + 12 * Math.sign(f.dirY || 1));
          }
          ctx.stroke();
        }
        ctx.restore();
      }

      const horiz = Math.abs(f.dirX) >= Math.abs(f.dirY);
      const count = horiz ? Math.max(2, Math.floor(f.h / 52)) : Math.max(2, Math.floor(f.w / 72));
      for (let i = 0; i < count; i++) {
        const t = (i + 0.5) / count;
        const px = horiz ? (f.dirX >= 0 ? f.x + 8 : f.x + f.w - 8) : f.x + t * f.w;
        const py = horiz ? f.y + t * f.h : (f.dirY >= 0 ? f.y + 8 : f.y + f.h - 8);
        this.drawPinwheel(ctx, px, py, 14, active ? this.time * 7.5 + i : i * 0.7, accent, active);
      }
      ctx.restore();
    }
  }

  drawPinwheel(ctx, x, y, r, angle, accent, active) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = '#7c4e24';
    ctx.beginPath(); ctx.arc(0, 2, r * 0.65, 0, Math.PI * 2); ctx.fill();
    ctx.rotate(angle);
    for (let b = 0; b < 4; b++) {
      ctx.rotate(Math.PI / 2);
      ctx.fillStyle = b % 2 === 0 ? (active ? accent : '#94a3b8') : (active ? '#fff7e6' : '#cbd5e1');
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(r, -r * 0.32); ctx.lineTo(r * 0.78, r * 0.36); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = '#ffe082';
    ctx.beginPath(); ctx.arc(0, 0, 3.8, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  drawMagnetFields(ctx, level, world, layer = 0) {
    for (const m of (level.magnets || []).filter(mg => (mg.layer || 0) === layer)) {
      if (!worldChannelActive(m.channel, world)) continue;
      const attract = (m.polarity ?? 1) > 0;
      const rgb = attract ? '96, 195, 255' : '255, 132, 72';
      ctx.save();
      const rg = ctx.createRadialGradient(m.x, m.y, m.coreR, m.x, m.y, m.fieldR);
      rg.addColorStop(0, `rgba(${rgb}, 0.24)`);
      rg.addColorStop(0.7, `rgba(${rgb}, 0.09)`);
      rg.addColorStop(1, `rgba(${rgb}, 0)`);
      ctx.fillStyle = rg;
      ctx.beginPath(); ctx.arc(m.x, m.y, m.fieldR, 0, Math.PI * 2); ctx.fill();

      ctx.strokeStyle = `rgba(${rgb}, 0.64)`; ctx.lineWidth = 2.2; ctx.setLineDash([9, 8]);
      ctx.beginPath(); ctx.arc(m.x, m.y, m.fieldR, this.time * 0.5, this.time * 0.5 + Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);

      for (let w = 0; w < 3; w++) {
        let frac = ((this.time * 0.42 + w / 3) % 1);
        if (attract) frac = 1 - frac;
        const rr = m.coreR + 10 + frac * (m.fieldR - m.coreR - 12);
        ctx.strokeStyle = `rgba(255, 255, 255, ${Math.sin(frac * Math.PI) * 0.46})`;
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(m.x, m.y, rr, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.restore();
    }
  }

  drawMagnetCores(ctx, level, layer = 0) {
    for (const m of (level.magnets || []).filter(mg => (mg.layer || 0) === layer)) {
      const attract = (m.polarity ?? 1) > 0;
      ctx.save();
      ctx.fillStyle = 'rgba(20, 28, 44, 0.28)';
      ctx.beginPath(); ctx.arc(m.x + 4, m.y + 6, m.coreR + 2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#9c5221';
      ctx.beginPath(); ctx.arc(m.x, m.y, m.coreR, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#d97a38';
      ctx.beginPath(); ctx.arc(m.x, m.y - 8, m.coreR, 0, Math.PI * 2); ctx.fill();
      const pulse = 0.8 + 0.2 * Math.sin(this.time * 5);
      ctx.fillStyle = attract ? '#5eead4' : '#ff8547';
      ctx.beginPath(); ctx.arc(m.x, m.y - 8, m.coreR * 0.56 * pulse, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.78)';
      ctx.beginPath(); ctx.arc(m.x - 4, m.y - 12, m.coreR * 0.22, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  }

  drawTee(ctx, tee) {
    ctx.save();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
    roundRectPath(ctx, tee.x - 20, tee.y - 20, 40, 40, 10); ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.58)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#ff5a5f';
    ctx.beginPath();
    ctx.arc(tee.x - 12, tee.y + 12, 3.5, 0, Math.PI * 2);
    ctx.arc(tee.x + 12, tee.y + 12, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawCup(ctx, cup) {
    ctx.save();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(cup.x, cup.y, CUP_RADIUS + 2.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#182026';
    ctx.beginPath(); ctx.arc(cup.x, cup.y, CUP_RADIUS, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cup.x, cup.y + 2, CUP_RADIUS - 2, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
    ctx.restore();
  }

  drawFlag(ctx, cup, level = null) {
    const isRoyal = level && (level.id === 27 || level.royalCup || level.crownCup);
    const liftY = this.flagLift * 38;
    const baseY = cup.y - liftY;
    const poleH = isRoyal ? 58 : 64;
    ctx.save();
    ctx.globalAlpha = 1 - this.flagLift * 0.45;
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.18)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(cup.x, cup.y); ctx.lineTo(cup.x + 24, cup.y + 10); ctx.stroke();

    ctx.strokeStyle = isRoyal ? '#ffe066' : '#f5d078';
    ctx.lineWidth = isRoyal ? 4.2 : 3.6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cup.x, baseY); ctx.lineTo(cup.x, baseY - poleH); ctx.stroke();

    const wave = Math.sin(this.time * 5.2) * 3.5;
    ctx.fillStyle = isRoyal ? '#ffb703' : '#ff4b55';
    ctx.beginPath();
    ctx.moveTo(cup.x + 1, baseY - poleH + 2);
    ctx.quadraticCurveTo(cup.x + 18, baseY - poleH + 5 + wave, cup.x + (isRoyal ? 42 : 35), baseY - poleH + 12 + wave * 0.6);
    ctx.quadraticCurveTo(cup.x + 18, baseY - poleH + 19 + wave * 0.5, cup.x + 1, baseY - poleH + 25);
    ctx.closePath(); ctx.fill();

    if (isRoyal) {
      ctx.strokeStyle = '#6b3e06'; ctx.lineWidth = 1.6; ctx.stroke();
      ctx.fillStyle = '#fff9d6';
      starPath(ctx, cup.x + 15, baseY - poleH + 13 + wave * 0.35, 6.2, 2.8, 5);
      ctx.fill();
      // Miniature Royal Crown Finial atop Pole!
      ctx.fillStyle = '#ffd147'; ctx.strokeStyle = '#5c3406'; ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(cup.x - 8, baseY - poleH);
      ctx.lineTo(cup.x - 9, baseY - poleH - 9);
      ctx.lineTo(cup.x - 3, baseY - poleH - 4);
      ctx.lineTo(cup.x, baseY - poleH - 12);
      ctx.lineTo(cup.x + 3, baseY - poleH - 4);
      ctx.lineTo(cup.x + 9, baseY - poleH - 9);
      ctx.lineTo(cup.x + 8, baseY - poleH);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    } else {
      ctx.fillStyle = '#fff5cc';
      ctx.beginPath(); ctx.arc(cup.x + 12, baseY - poleH + 12 + wave * 0.3, 3.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffe082';
      ctx.beginPath(); ctx.arc(cup.x, baseY - poleH, 4.4, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  drawPipes(ctx, level, layer = 0) {
    const hoveredPipe = this.hoverInfo && this.hoverInfo.kind === 'pipe' ? this.hoverInfo : null;
    for (const p of (level.pipes || []).filter(pp => (pp.layer || 0) === layer)) {
      const col = p.color || '#f5b83d';
      const isHighlight = hoveredPipe && (hoveredPipe.pipeId === p.id || hoveredPipe.targetId === p.id);
      ctx.save();
      ctx.fillStyle = 'rgba(20, 24, 34, 0.28)';
      ctx.beginPath(); ctx.arc(p.x + 3, p.y + 5, p.r + 5, 0, Math.PI * 2); ctx.fill();

      if (isHighlight) {
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r + 9 + Math.sin(this.time * 8) * 2, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r + 4, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#6c4212'; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r + 1, -Math.PI * 0.85, -Math.PI * 0.25); ctx.stroke();

      ctx.fillStyle = '#1b1d26';
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r - 3, 0, Math.PI * 2); ctx.fill();

      if (p.mode === 'in' || p.mode === 'both') {
        ctx.strokeStyle = col; ctx.lineWidth = 2.5;
        for (let arm = 0; arm < 2; arm++) {
          ctx.beginPath();
          const a0 = this.time * 4.5 + arm * Math.PI;
          ctx.arc(p.x, p.y, p.r * 0.48, a0, a0 + Math.PI * 0.65);
          ctx.stroke();
        }
      }
      if (p.mode === 'out' || p.mode === 'both') {
        const ang = p.exitAngle ?? 0;
        ctx.save();
        ctx.translate(p.x, p.y); ctx.rotate(ang);
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.moveTo(p.r + 12, 0); ctx.lineTo(p.r - 1, -8); ctx.lineTo(p.r - 1, 8); ctx.closePath();
        ctx.fill(); ctx.strokeStyle = '#5c370c'; ctx.lineWidth = 2; ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    }
  }

  drawWallsAndGates(ctx, level, world, theme, layer = 0) {
    const sorted = (level.walls || [])
      .filter(w => (w.layer || 0) === layer)
      .sort((a, b) => (a.y + a.h) - (b.y + b.h));

    for (const w of sorted) {
      if (w.channel) { this.drawToggleWall(ctx, w, level, world); continue; }
      const isLow = w.height === 'low';
      const ext = isLow ? EXTRUDE_LOW : EXTRUDE_TALL;
      ctx.save();
      ctx.fillStyle = 'rgba(20, 32, 24, 0.22)';
      roundRectPath(ctx, w.x + 5, w.y + 6, w.w, w.h, 4); ctx.fill();

      if (w.material === 'fence' || isLow) {
        ctx.fillStyle = '#d4d0c5';
        roundRectPath(ctx, w.x, w.y, w.w, w.h, 3); ctx.fill();
        ctx.fillStyle = '#fff9ee';
        roundRectPath(ctx, w.x, w.y - ext, w.w, w.h, 3); ctx.fill();
        ctx.save();
        roundRectPath(ctx, w.x, w.y - ext, w.w, w.h, 3); ctx.clip();
        ctx.fillStyle = '#ff7b7b';
        if (w.w >= w.h) {
          for (let sx = w.x + 8; sx < w.x + w.w; sx += 22) ctx.fillRect(sx, w.y - ext, 9, w.h);
        } else {
          for (let sy = w.y - ext + 8; sy < w.y - ext + w.h; sy += 22) ctx.fillRect(w.x, sy, w.w, 9);
        }
        ctx.restore();
        ctx.strokeStyle = '#9c7d66'; ctx.lineWidth = 1.6;
        roundRectPath(ctx, w.x, w.y - ext, w.w, w.h, 3); ctx.stroke();
      } else if (w.material === 'stone') {
        ctx.fillStyle = '#5c697c';
        roundRectPath(ctx, w.x, w.y - ext + 6, w.w, w.h + ext - 6, 5); ctx.fill();
        ctx.fillStyle = '#9aa9be';
        roundRectPath(ctx, w.x, w.y - ext, w.w, w.h, 5); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 2;
        roundRectPath(ctx, w.x + 1.5, w.y - ext + 1.5, w.w - 3, w.h - 3, 4); ctx.stroke();
        ctx.strokeStyle = '#455061'; ctx.lineWidth = 1.8;
        roundRectPath(ctx, w.x, w.y - ext, w.w, w.h, 5); ctx.stroke();
      } else {
        ctx.fillStyle = theme.woodFront;
        roundRectPath(ctx, w.x, w.y - ext + 4, w.w, w.h + ext - 4, 4); ctx.fill();
        ctx.fillStyle = theme.woodTop;
        roundRectPath(ctx, w.x, w.y - ext, w.w, w.h, 4); ctx.fill();
        if (this._woodPat) { ctx.fillStyle = this._woodPat; ctx.fill(); }
        ctx.strokeStyle = 'rgba(255, 250, 232, 0.55)'; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.moveTo(w.x + 3, w.y - ext + 1.5); ctx.lineTo(w.x + w.w - 3, w.y - ext + 1.5); ctx.stroke();
        ctx.strokeStyle = theme.woodDark; ctx.lineWidth = 1.6;
        roundRectPath(ctx, w.x, w.y - ext, w.w, w.h, 4); ctx.stroke();
      }
      ctx.restore();
    }
  }

  drawToggleWall(ctx, w, level, world) {
    const ch = this.getChannelVisual(w.channel);
    const ext = (w.height === 'low' ? EXTRUDE_LOW : EXTRUDE_TALL) * ch.act;

    ctx.save();
    ctx.fillStyle = ch.bgCol;
    roundRectPath(ctx, w.x, w.y, w.w, w.h, 4); ctx.fill();
    ctx.strokeStyle = ch.softCol; ctx.setLineDash([5, 5]); ctx.lineWidth = 2; ctx.stroke(); ctx.setLineDash([]);

    if (ch.act > 0.04) {
      ctx.globalAlpha = clamp(ch.act * 1.25, 0, 1);
      ctx.fillStyle = 'rgba(20, 28, 44, 0.22)';
      roundRectPath(ctx, w.x + 5, w.y + 5, w.w, w.h, 4); ctx.fill();
      ctx.fillStyle = ch.darkCol;
      roundRectPath(ctx, w.x, w.y - ext + 3, w.w, w.h + ext - 3, 4); ctx.fill();
      ctx.fillStyle = ch.mainCol;
      roundRectPath(ctx, w.x, w.y - ext, w.w, w.h, 4); ctx.fill();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.6; ctx.stroke();

      const cx = w.x + w.w / 2;
      const cy = w.y - ext + w.h / 2;
      this.drawChannelBadge(ctx, cx, cy, w.channel, Math.min(9, Math.min(w.w, w.h) * 0.44));
      if (ch.base === 'gold') {
        this.drawChimePips(ctx, cx, cy + (w.h > w.w ? 14 : -13), level, world, 'gold');
      }
    }
    ctx.restore();
  }

  drawSegments(ctx, level, world, theme, layer = 0) {
    for (const s of (level.segments || []).filter(sg => (sg.layer || 0) === layer)) {
      if (!worldChannelActive(s.channel, world)) continue;
      const ext = s.height === 'low' ? EXTRUDE_LOW : EXTRUDE_TALL;
      const thick = s.thickness ?? 14;
      const isBrass = s.material === 'brass';
      ctx.save();
      ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(20, 28, 22, 0.24)'; ctx.lineWidth = thick + 2;
      ctx.beginPath(); ctx.moveTo(s.x1 + 4, s.y1 + 5); ctx.lineTo(s.x2 + 4, s.y2 + 5); ctx.stroke();
      ctx.strokeStyle = isBrass ? '#b57b1b' : theme.woodFront; ctx.lineWidth = thick;
      ctx.beginPath(); ctx.moveTo(s.x1, s.y1); ctx.lineTo(s.x2, s.y2); ctx.stroke();
      ctx.strokeStyle = isBrass ? '#ffd15c' : theme.woodTop; ctx.lineWidth = thick;
      ctx.beginPath(); ctx.moveTo(s.x1, s.y1 - ext * 0.65); ctx.lineTo(s.x2, s.y2 - ext * 0.65); ctx.stroke();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(s.x1, s.y1 - ext * 0.65 - 2); ctx.lineTo(s.x2, s.y2 - ext * 0.65 - 2); ctx.stroke();
      ctx.restore();
    }
  }

  drawVanes(ctx, level, world, layer = 0) {
    const vanes = level.vanes || [];
    for (let i = 0; i < vanes.length; i++) {
      const v = vanes[i];
      if ((v.layer || 0) !== layer) continue;
      const g = String(v.group ?? 0);
      const isAlt = !!world.gearStates[g];
      const altSeg = getVaneSegment(v, world.gearStates, isAlt ? v.angle0 : v.angle1);
      const curAngle = this.vaneAngles[i] ?? (isAlt ? v.angle1 : v.angle0);
      const seg = getVaneSegment(v, world.gearStates, curAngle);
      const thick = v.thickness ?? 14;

      ctx.save();
      ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(255, 224, 130, 0.45)'; ctx.lineWidth = 4; ctx.setLineDash([7, 7]);
      ctx.beginPath(); ctx.moveTo(altSeg.x1, altSeg.y1); ctx.lineTo(altSeg.x2, altSeg.y2); ctx.stroke();
      ctx.setLineDash([]);

      ctx.strokeStyle = 'rgba(25, 20, 10, 0.26)'; ctx.lineWidth = thick + 2;
      ctx.beginPath(); ctx.moveTo(seg.x1 + 3, seg.y1 + 5); ctx.lineTo(seg.x2 + 3, seg.y2 + 5); ctx.stroke();
      ctx.strokeStyle = '#996214'; ctx.lineWidth = thick;
      ctx.beginPath(); ctx.moveTo(seg.x1, seg.y1); ctx.lineTo(seg.x2, seg.y2); ctx.stroke();
      ctx.strokeStyle = '#f8c84e'; ctx.lineWidth = thick - 2;
      ctx.beginPath(); ctx.moveTo(seg.x1, seg.y1 - 10); ctx.lineTo(seg.x2, seg.y2 - 10); ctx.stroke();
      ctx.strokeStyle = '#fff3b8'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(seg.x1, seg.y1 - 12); ctx.lineTo(seg.x2, seg.y2 - 12); ctx.stroke();

      ctx.fillStyle = '#73450b';
      ctx.beginPath(); ctx.arc(v.cx, v.cy - 10, 14, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = v.rotatesOnHit ? '#ff6b57' : '#ffd15c';
      ctx.beginPath(); ctx.arc(v.cx, v.cy - 10, 10.5, 0, Math.PI * 2); ctx.fill();
      this.drawGearIcon(ctx, v.cx, v.cy - 10, 6.5, '#ffffff', v.rotatesOnHit ? this.time * 2.2 : curAngle);
      ctx.restore();
    }
  }

  drawGearIcon(ctx, cx, cy, r, color = '#fff', rot = 0) {
    ctx.save();
    ctx.translate(cx, cy); ctx.rotate(rot);
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const rr = i % 2 === 0 ? r : r * 0.66;
      if (i === 0) ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
      else ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
    }
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  drawBumpers(ctx, level, world, layer = 0) {
    const bumpers = level.bumpers || [];
    for (let i = 0; i < bumpers.length; i++) {
      const b = bumpers[i];
      if ((b.layer || 0) !== layer) continue;
      const pulse = this.bumperPulse[i] || 0;
      const r = b.r * (1 + pulse * 0.22);
      ctx.save();
      ctx.fillStyle = 'rgba(20, 26, 36, 0.26)';
      ctx.beginPath(); ctx.arc(b.x + 3, b.y + 6, r + 1, 0, Math.PI * 2); ctx.fill();

      if (b.kind === 'spring') {
        ctx.fillStyle = '#c42e38';
        ctx.beginPath(); ctx.arc(b.x, b.y, r, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ff5964';
        ctx.beginPath(); ctx.arc(b.x, b.y - 8, r, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#fff5d6'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(b.x, b.y - 8, r * 0.64, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = '#ffe066';
        ctx.beginPath(); ctx.arc(b.x, b.y - 8, r * 0.32, 0, Math.PI * 2); ctx.fill();
      } else if (b.kind === 'toggle') {
        const isBlue = world.toggle === 'blue';
        ctx.fillStyle = isBlue ? '#1c78c2' : '#b82e35';
        ctx.beginPath(); ctx.arc(b.x, b.y, r, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ff5a5f';
        ctx.beginPath(); ctx.arc(b.x, b.y - 9, r, Math.PI * 0.5, Math.PI * 1.5); ctx.fill();
        ctx.fillStyle = '#35a7ff';
        ctx.beginPath(); ctx.arc(b.x, b.y - 9, r, -Math.PI * 0.5, Math.PI * 0.5); ctx.fill();
        ctx.fillStyle = isBlue ? '#35a7ff' : '#ff5a5f';
        ctx.beginPath(); ctx.arc(b.x, b.y - 9, r * 0.72, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5; ctx.stroke();
        this.drawChannelBadge(ctx, b.x, b.y - 9, world.toggle, r * 0.45);
      } else if (b.kind === 'gear') {
        ctx.fillStyle = '#8a5512';
        ctx.beginPath(); ctx.arc(b.x, b.y, r, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#f8c546';
        ctx.beginPath(); ctx.arc(b.x, b.y - 9, r, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#fff5cc'; ctx.lineWidth = 2.5; ctx.stroke();
        const rot = (world.gearStates[String(b.gearGroup ?? 0)] ? Math.PI / 2 : 0) + pulse * 0.8;
        this.drawGearIcon(ctx, b.x, b.y - 9, r * 0.62, '#754308', rot);
        ctx.fillStyle = '#fff5cc';
        ctx.beginPath(); ctx.arc(b.x, b.y - 9, r * 0.2, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }
  }

  // --------------------------------------------------------------------------
  // Living Off-Fairway Diorama Decor Props (Reactive & Tap-to-Play!)
  // --------------------------------------------------------------------------
  drawDecor(ctx, level, theme, themeKey) {
    const decor = level.decor || [];
    for (let i = 0; i < decor.length; i++) {
      const d = decor[i];
      const sc = d.scale ?? 1;
      const anim = this.decorAnim[i];
      const wiggle = anim ? Math.sin(this.time * 28 + i) * anim.wiggle * 0.22 : 0;
      const popSc = anim ? 1 + anim.wiggle * 0.14 : 1;
      const sway = Math.sin(this.time * 1.9 + d.x * 0.05) * 2.2;

      ctx.save();
      ctx.translate(d.x, d.y);
      ctx.rotate(wiggle);
      ctx.scale(popSc, popSc);

      if (d.type === 'sakura_tree' || (d.type === 'tree' && themeKey === 'sakura')) {
        ctx.fillStyle = 'rgba(32, 22, 28, 0.18)';
        ctx.beginPath(); ctx.ellipse(5, 10, 20 * sc, 11 * sc, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#6e4234';
        ctx.fillRect(-5 * sc, -8 * sc, 10 * sc, 18 * sc);
        ctx.fillStyle = '#f28eb2';
        ctx.beginPath(); ctx.arc(sway * 0.4, -15 * sc, 22 * sc, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffb5cf';
        ctx.beginPath(); ctx.arc(-4 * sc + sway * 0.7, -21 * sc, 16 * sc, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffe3ee';
        ctx.beginPath(); ctx.arc(-7 * sc + sway, -25 * sc, 9 * sc, 0, Math.PI * 2); ctx.fill();
      } else if (d.type === 'tree' && themeKey === 'grotto') {
        // Giant Bioluminescent Glowshroom Tree in World 9!
        const gGlow = ctx.createRadialGradient(0, -18 * sc, 3, 0, -18 * sc, 36 * sc);
        gGlow.addColorStop(0, `rgba(76, 240, 226, ${0.3 + (anim ? anim.glow * 0.25 : 0)})`);
        gGlow.addColorStop(1, 'rgba(76, 240, 226, 0)');
        ctx.fillStyle = gGlow;
        ctx.beginPath(); ctx.arc(0, -18 * sc, 36 * sc, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(10, 20, 28, 0.24)';
        ctx.beginPath(); ctx.ellipse(4, 10, 16 * sc, 8 * sc, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#d7f2e8';
        ctx.fillRect(-5 * sc, -12 * sc, 10 * sc, 22 * sc);
        ctx.fillStyle = i % 2 === 0 ? '#2dd4bf' : '#ff7aa2';
        ctx.strokeStyle = '#114b4a'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(sway * 0.35, -13 * sc, 22 * sc, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'rgba(255, 255, 240, 0.85)';
        ctx.beginPath();
        ctx.arc(-8 * sc + sway * 0.4, -22 * sc, 3.8 * sc, 0, Math.PI * 2);
        ctx.arc(7 * sc + sway * 0.4, -20 * sc, 3.2 * sc, 0, Math.PI * 2);
        ctx.arc(0 + sway * 0.4, -27 * sc, 2.8 * sc, 0, Math.PI * 2);
        ctx.fill();
      } else if (d.type === 'tree') {
        ctx.fillStyle = 'rgba(25, 36, 48, 0.18)';
        ctx.beginPath(); ctx.ellipse(5, 10, 20 * sc, 11 * sc, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#8b572a';
        ctx.fillRect(-5 * sc, -8 * sc, 10 * sc, 18 * sc);
        const snow = theme.backdrop === 'snow';
        const isForge = themeKey === 'forge';
        const isCloud = themeKey === 'cloudtop';
        ctx.fillStyle = snow ? '#2a6f68' : isForge ? '#b85a2e' : isCloud ? '#38b594' : '#2d8f56';
        ctx.beginPath(); ctx.arc(sway * 0.4, -14 * sc, 22 * sc, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = snow ? '#499e8e' : isForge ? '#e08543' : isCloud ? '#66dbb6' : '#47b86e';
        ctx.beginPath(); ctx.arc(-4 * sc + sway * 0.7, -21 * sc, 16 * sc, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = snow ? '#eaf9ff' : isForge ? '#ffbe66' : isCloud ? '#b8f7e4' : '#75db89';
        ctx.beginPath(); ctx.arc(-7 * sc + sway, -25 * sc, 9 * sc, 0, Math.PI * 2); ctx.fill();
      } else if (d.type === 'torii') {
        // Miniature Lacquered Vermilion Torii Gate!
        ctx.fillStyle = 'rgba(20, 24, 30, 0.18)';
        ctx.beginPath(); ctx.ellipse(3, 8, 22 * sc, 8 * sc, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#d9383a';
        ctx.strokeStyle = '#5c191a'; ctx.lineWidth = 1.8;
        ctx.fillRect(-15 * sc, -24 * sc, 5 * sc, 30 * sc);
        ctx.fillRect(10 * sc, -24 * sc, 5 * sc, 30 * sc);
        ctx.fillRect(-19 * sc, -18 * sc, 38 * sc, 4 * sc);
        ctx.fillStyle = '#382c24';
        roundRectPath(ctx, -23 * sc, -29 * sc, 46 * sc, 6 * sc, 3); ctx.fill();
        ctx.fillStyle = '#e8484a';
        roundRectPath(ctx, -21 * sc, -25 * sc, 42 * sc, 4.5 * sc, 2); ctx.fill();
      } else if (d.type === 'mushroom') {
        // Glowing Decorative Cavern Mushroom Cluster!
        const glow = ctx.createRadialGradient(0, -10 * sc, 2, 0, -10 * sc, 28 * sc);
        glow.addColorStop(0, `rgba(94, 234, 212, ${0.32 + (anim ? anim.glow * 0.25 : 0)})`);
        glow.addColorStop(1, 'rgba(94, 234, 212, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath(); ctx.arc(0, -10 * sc, 28 * sc, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#e2f7f0';
        ctx.fillRect(-3.5 * sc, -10 * sc, 7 * sc, 16 * sc);
        ctx.fillStyle = d.color || '#2dd4bf';
        ctx.strokeStyle = '#114b4a'; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.arc(0, -10 * sc, 13 * sc, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(-4 * sc, -15 * sc, 2.4 * sc, 0, Math.PI * 2); ctx.arc(5 * sc, -13 * sc, 2 * sc, 0, Math.PI * 2); ctx.fill();
      } else if (d.type === 'anvil') {
        // Cozy Miniature Brass Foundry Anvil!
        ctx.fillStyle = 'rgba(20, 24, 30, 0.22)';
        ctx.beginPath(); ctx.ellipse(2, 8, 16 * sc, 7 * sc, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#475569'; ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-14 * sc, -6 * sc); ctx.lineTo(16 * sc, -6 * sc);
        ctx.lineTo(9 * sc, 2 * sc); ctx.lineTo(12 * sc, 7 * sc);
        ctx.lineTo(-10 * sc, 7 * sc); ctx.lineTo(-7 * sc, 2 * sc);
        ctx.closePath(); ctx.fill(); ctx.stroke();
      } else if (d.type === 'bush') {
        ctx.fillStyle = 'rgba(25, 36, 48, 0.16)';
        ctx.beginPath(); ctx.ellipse(3, 6, 18 * sc, 9 * sc, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = themeKey === 'grotto' ? '#1f7a72' : themeKey === 'forge' ? '#9e582c' : '#389e60';
        ctx.beginPath();
        ctx.arc(-7 * sc, 0, 12 * sc, 0, Math.PI * 2);
        ctx.arc(7 * sc, 1, 11 * sc, 0, Math.PI * 2);
        ctx.arc(0, -6 * sc, 13 * sc, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = themeKey === 'grotto' ? '#4cf0e2' : themeKey === 'forge' ? '#e69850' : '#62cf82';
        ctx.beginPath(); ctx.arc(-3 * sc, -9 * sc, 7 * sc, 0, Math.PI * 2); ctx.fill();
        if (themeKey === 'sakura') {
          ctx.fillStyle = '#ffb8d1';
          ctx.beginPath(); ctx.arc(5 * sc, -4 * sc, 3 * sc, 0, Math.PI * 2); ctx.arc(-6 * sc, -2 * sc, 2.5 * sc, 0, Math.PI * 2); ctx.fill();
        }
      } else if (d.type === 'flower') {
        ctx.fillStyle = d.color || (themeKey === 'grotto' ? '#5eead4' : '#ffe066');
        for (let p = 0; p < 5; p++) {
          const a = (p / 5) * Math.PI * 2 + this.time * 0.2;
          ctx.beginPath(); ctx.arc(Math.cos(a) * 4.2 * sc, Math.sin(a) * 4.2 * sc, 3 * sc, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = '#fff5b8';
        ctx.beginPath(); ctx.arc(0, 0, 2.5 * sc, 0, Math.PI * 2); ctx.fill();
      } else if (d.type === 'lantern' || d.type === 'chime_post') {
        const extraG = anim ? anim.glow * 18 : 0;
        const isGrotto = themeKey === 'grotto';
        const isSakura = themeKey === 'sakura';
        const isForge = themeKey === 'forge';
        const isCloud = themeKey === 'cloudtop';
        const glowR = (theme.backdrop === 'stars' || isGrotto || isForge ? 40 : 28) + extraG;
        const glowA = (theme.backdrop === 'stars' || isGrotto || isForge ? 0.46 : 0.26) + (anim ? anim.glow * 0.22 : 0);
        const glowRGB = isGrotto ? '94, 234, 212' : isForge ? '255, 178, 86' : '255, 224, 120';
        const lg = ctx.createRadialGradient(0, -10, 2, 0, -10, glowR);
        lg.addColorStop(0, `rgba(${glowRGB}, ${glowA})`);
        lg.addColorStop(1, `rgba(${glowRGB}, 0)`);
        ctx.fillStyle = lg;
        ctx.beginPath(); ctx.arc(0, -10, glowR, 0, Math.PI * 2); ctx.fill();

        if (isSakura) {
          // Warm Japanese Stone/Paper Tōrō Garden Lantern with vermilion roof!
          ctx.fillStyle = '#8f8782'; ctx.fillRect(-3.5, -5, 7, 12);
          ctx.fillStyle = '#fff3c4'; ctx.fillRect(-6, -15, 12, 10);
          ctx.strokeStyle = '#5c3b2e'; ctx.lineWidth = 1.6; ctx.strokeRect(-6, -15, 12, 10);
          ctx.fillStyle = '#d94848';
          ctx.beginPath(); ctx.moveTo(-10, -15); ctx.lineTo(10, -15); ctx.lineTo(6, -21); ctx.lineTo(-6, -21); ctx.closePath();
          ctx.fill(); ctx.stroke();
        } else if (isForge) {
          // Warm Copper Foundry Brazier Lamp!
          ctx.fillStyle = '#5c2d15'; ctx.fillRect(-4, -5, 8, 12);
          ctx.fillStyle = '#d97736';
          ctx.beginPath(); ctx.arc(0, -9, 9, 0, Math.PI); ctx.closePath(); ctx.fill();
          ctx.fillStyle = '#ffd166';
          ctx.beginPath(); ctx.arc(0, -12, 6, 0, Math.PI * 2); ctx.fill();
        } else if (isCloud) {
          // Festive Porcelain & Gold Carousel Globe Lamppost!
          ctx.fillStyle = '#c99b49'; ctx.fillRect(-2.5, -7, 5, 15);
          ctx.fillStyle = '#fff8dc';
          ctx.beginPath(); ctx.arc(0, -12, 8, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#7a5a26'; ctx.lineWidth = 1.8; ctx.stroke();
          // Tiny festive red pennant
          ctx.fillStyle = '#ff5a5f';
          ctx.beginPath(); ctx.moveTo(2.5, -4); ctx.lineTo(11, -1); ctx.lineTo(2.5, 2); ctx.closePath(); ctx.fill();
        } else {
          ctx.fillStyle = isGrotto ? '#264d46' : '#5c4028'; ctx.fillRect(-3, -6, 6, 12);
          ctx.fillStyle = isGrotto ? '#5eead4' : d.type === 'chime_post' ? '#ffd15c' : '#ffe58f';
          ctx.beginPath(); ctx.arc(0, -10, 7.5, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = isGrotto ? '#114b4a' : '#5c4028'; ctx.lineWidth = 2; ctx.stroke();
        }
      }
      ctx.restore();
    }
  }

  drawTrail(ctx, pts, color, radius, dashed) {
    if (!pts || pts.length < 2) return;
    ctx.save();
    ctx.fillStyle = color;
    const step = dashed ? 2 : 1;
    for (let i = 0; i < pts.length; i += step) {
      const p = pts[i];
      const frac = i / pts.length;
      ctx.globalAlpha = 0.24 + frac * 0.76;
      ctx.beginPath();
      ctx.arc(p.x, p.y - (p.z || 0) * 1.18, radius * (0.55 + frac * 0.45), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // --------------------------------------------------------------------------
  // Aim Preview (Includes Bounce Sparks, Drum Arcs/Landings & Puck Ghost Path!)
  // --------------------------------------------------------------------------
  drawAimPreview(ctx, ball, aimState) {
    if (!ball) return;
    const { angle, power01, mode, preview } = aimState;
    ctx.save();
    const pullLen = 28 + power01 * 92;
    const px = ball.x - Math.cos(angle) * pullLen;
    const py = ball.y - Math.sin(angle) * pullLen;

    const modeCol = mode === 'sticky' ? '#ffd147' : mode === 'heavy' ? '#94a3b8' : (power01 < 0.45 ? '#fff8d6' : power01 < 0.8 ? '#ffd166' : '#ff6b6b');

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
    ctx.lineWidth = 3; ctx.setLineDash([5, 5]);
    ctx.beginPath(); ctx.moveTo(ball.x, ball.y); ctx.lineTo(px, py); ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = modeCol;
    ctx.beginPath(); ctx.arc(px, py, 7.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#3b2b20'; ctx.lineWidth = 2; ctx.stroke();

    ctx.strokeStyle = modeCol; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, BALL_RADIUS + 11, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * power01);
    ctx.stroke();

    const pts = preview.points || [];
    const hasArc = mode === 'chip' || pts.some(pt => (pt.z || 0) > 4);

    if (hasArc) {
      ctx.strokeStyle = 'rgba(20, 30, 24, 0.24)'; ctx.lineWidth = 3; ctx.setLineDash([6, 6]);
      ctx.beginPath();
      pts.forEach((pt, idx) => idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y));
      ctx.stroke(); ctx.setLineDash([]);

      for (let i = 2; i < pts.length; i += 2) {
        const pt = pts[i];
        const z = pt.z || 0;
        const r = 3.2 + (z / 45) * 2.5;
        ctx.fillStyle = z > 3 ? '#ffe985' : '#ffffff';
        ctx.strokeStyle = 'rgba(65, 42, 14, 0.65)'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(pt.x, pt.y - z * 1.18, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
    } else {
      for (let i = 2; i < pts.length; i += 2) {
        const pt = pts[i];
        const frac = 1 - i / pts.length;
        ctx.fillStyle = mode === 'sticky'
          ? `rgba(255, 214, 82, ${0.25 + frac * 0.75})`
          : mode === 'heavy'
            ? `rgba(186, 206, 232, ${0.25 + frac * 0.75})`
            : `rgba(255, 255, 255, ${0.22 + frac * 0.78})`;
        ctx.strokeStyle = `rgba(38, 46, 36, ${0.2 + frac * 0.45})`; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.arc(pt.x, pt.y, 2.5 + frac * 2.6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
    }

    // Crisp golden bounce-contact diamond spark when preview deflects off a wall/bumper/drum/puck!
    if (preview.bouncePoint) {
      ctx.fillStyle = '#ffe066'; ctx.strokeStyle = '#6b4206'; ctx.lineWidth = 1.6;
      starPath(ctx, preview.bouncePoint.x, preview.bouncePoint.y, 6.5, 2.8, 4);
      ctx.fill(); ctx.stroke();
    } else {
      for (let i = 2; i < pts.length - 2; i++) {
        const a = pts[i - 1], b = pts[i], c = pts[i + 1];
        const v1x = b.x - a.x, v1y = b.y - a.y;
        const v2x = c.x - b.x, v2y = c.y - b.y;
        const m1 = hypot(v1x, v1y), m2 = hypot(v2x, v2y);
        if (m1 > 1.5 && m2 > 1.5 && (v1x * v2x + v1y * v2y) / (m1 * m2) < 0.72) {
          ctx.fillStyle = '#ffe066'; ctx.strokeStyle = '#6b4206'; ctx.lineWidth = 1.6;
          starPath(ctx, b.x, b.y - (b.z || 0) * 1.18, 6.5, 2.8, 4);
          ctx.fill(); ctx.stroke();
          break;
        }
      }
    }

    // Push-Puck deflected ghost trajectory preview (if returned by physics.js)!
    const puckPaths = preview.puckPaths || (preview.puckPoints ? [preview.puckPoints] : []);
    for (const pPts of puckPaths) {
      if (!pPts || pPts.length < 2) continue;
      ctx.strokeStyle = 'rgba(245, 184, 61, 0.85)';
      ctx.lineWidth = 3; ctx.setLineDash([5, 5]);
      ctx.beginPath();
      pPts.forEach((pt, idx) => idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y));
      ctx.stroke(); ctx.setLineDash([]);
      const end = pPts[pPts.length - 1];
      ctx.strokeStyle = '#ffe066'; ctx.lineWidth = 2;
      octagonPath(ctx, end.x, end.y, 13); ctx.stroke();
    }

    // Landing target ring (both for CHIP and Bounce Drum arcs!)
    if (preview.landing) {
      const { x, y, overWater } = preview.landing;
      const pulse = 1 + Math.sin(this.time * 8) * 0.1;
      ctx.strokeStyle = overWater ? '#ff5a5f' : '#ffffff';
      ctx.fillStyle = overWater ? 'rgba(255, 90, 95, 0.28)' : 'rgba(255, 255, 255, 0.25)';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(x, y, 13 * pulse, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      if (overWater) {
        ctx.beginPath(); ctx.moveTo(x - 5, y - 5); ctx.lineTo(x + 5, y + 5); ctx.moveTo(x + 5, y - 5); ctx.lineTo(x - 5, y + 5); ctx.stroke();
      }
    }

    const label = `${mode.toUpperCase()} ${Math.round(power01 * 100)}%`;
    ctx.font = '800 12px "Nunito", system-ui, sans-serif';
    const tw = ctx.measureText(label).width + 18;
    const bx = clamp(px - tw / 2, 16, BOARD_W - tw - 16);
    const by = clamp(py + 16, 16, BOARD_H - 36);
    ctx.fillStyle = 'rgba(42, 34, 28, 0.88)';
    roundRectPath(ctx, bx, by, tw, 23, 11); ctx.fill();
    ctx.fillStyle = modeCol;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(label, bx + tw / 2, by + 12);
    ctx.restore();
  }

  drawRipples(ctx) {
    for (const r of this.ripples) {
      const t = r.life / r.maxLife;
      ctx.save();
      ctx.strokeStyle = r.color;
      ctx.globalAlpha = (1 - t) * 0.78;
      ctx.lineWidth = 3.2 * (1 - t * 0.6);
      ctx.beginPath(); ctx.arc(r.x, r.y, 8 + t * r.maxR, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }
  }

  drawParticles(ctx) {
    for (const p of this.particles) {
      const t = p.life / p.maxLife;
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - t * t);
      ctx.fillStyle = p.color;
      if (p.shape === 'confetti') {
        ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        ctx.fillRect(-p.size / 2, -p.size * 0.3, p.size, p.size * 0.6);
      } else if (p.shape === 'petal') {
        ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        ctx.beginPath(); ctx.ellipse(0, 0, p.size * 0.95, p.size * 0.5, 0, 0, Math.PI * 2); ctx.fill();
      } else if (p.shape === 'star') {
        ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        starPath(ctx, 0, 0, p.size * 1.15, p.size * 0.45, 4); ctx.fill();
      } else if (p.shape === 'note') {
        ctx.font = `900 ${Math.round(p.size * 2.4)}px "Fredoka", system-ui, sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.strokeStyle = 'rgba(56, 44, 36, 0.7)'; ctx.lineWidth = 2.4;
        ctx.strokeText('♪', p.x, p.y);
        ctx.fillText('♪', p.x, p.y);
      } else {
        ctx.beginPath(); ctx.arc(p.x, p.y, p.size * (1 - t * 0.5), 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }
  }

  drawCallouts(ctx) {
    for (const c of this.callouts) {
      const t = c.life / c.maxLife;
      const sc = c.scale || 1.0;
      const pop = (t < 0.16 ? lerp(0.5, 1.14, t / 0.16) : lerp(1.14, 1.0, Math.min(1, (t - 0.16) / 0.18))) * sc;
      ctx.save();
      ctx.globalAlpha = t > 0.62 ? 1 - (t - 0.62) / 0.38 : 1;
      ctx.translate(c.x, c.y - t * 38);
      ctx.scale(pop, pop);
      ctx.font = '900 16px "Fredoka", "Nunito", system-ui, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.lineWidth = 4.6; ctx.strokeStyle = c.stroke; ctx.lineJoin = 'round';
      ctx.strokeText(c.text, 0, 0);
      ctx.fillStyle = c.color; ctx.fillText(c.text, 0, 0);
      ctx.restore();
    }
  }

  drawHoverTooltip(ctx, info) {
    ctx.save();
    ctx.font = '700 13px "Nunito", system-ui, sans-serif';
    const tw = ctx.measureText(info.label).width + 24;
    const th = 28;
    const bx = clamp(info.x - tw / 2, 16, BOARD_W - tw - 16);
    const by = clamp(info.y - 48, 12, BOARD_H - th - 12);
    ctx.fillStyle = 'rgba(38, 32, 29, 0.92)';
    roundRectPath(ctx, bx, by, tw, th, 14); ctx.fill();
    ctx.strokeStyle = 'rgba(255, 240, 200, 0.45)'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = '#fff9ea';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(info.label, bx + tw / 2, by + th / 2 + 0.5);
    ctx.restore();
  }
}
