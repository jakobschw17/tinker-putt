// ============================================================================
// TINKER PUTT — Upgraded "Tinker Lab" Mario-Maker Course Builder
// Supports all contraptions + Theme switching + Shareable ?custom=... URLs!
// ============================================================================

import { THEMES } from './levels.js';
import { hypot, clamp } from './physics.js';

export const GRID = 20;

export const EDITOR_TOOLS = [
  { id: 'tee', label: 'Tee', icon: '⛳', hint: 'Move Tee position' },
  { id: 'cup', label: 'Cup', icon: '🏁', hint: 'Move Cup position' },
  { id: 'wall', label: 'Wall', icon: '🪵', hint: 'Tall Wood Wall (Q rotates)' },
  { id: 'fence', label: 'Fence', icon: '🚧', hint: 'Low Fence (CHIP hops over!)' },
  { id: 'crate', label: 'Crate', icon: '📦', hint: 'Cracked Crate (HEAVY smashes!)' },
  { id: 'water', label: 'Pond', icon: '💧', hint: 'Sunken Water Pond' },
  { id: 'ice', label: 'Ice', icon: '❄️', hint: 'Zero-friction Ice pad' },
  { id: 'sand', label: 'Sand', icon: '🏖️', hint: 'Caramel Sand brake pad' },
  { id: 'spring', label: 'Spring', icon: '🔴', hint: 'Pinball Spring Bumper' },
  { id: 'toggle', label: 'Switch', icon: '🔁', hint: 'Red/Blue Toggle Switch' },
  { id: 'plate', label: 'Plate', icon: '🟥', hint: 'Floor Toggle Plate (CHIP hops over!)' },
  { id: 'redGate', label: 'Red Gate', icon: '⭕', hint: 'Tall Red Toggle Gate (Q rotates)' },
  { id: 'blueGate', label: 'Blue Gate', icon: '🔺', hint: 'Tall Blue Toggle Gate (Q rotates)' },
  { id: 'conveyor', label: 'Belt', icon: '➡️', hint: 'Reversible Belt (Q rotates)' },
  { id: 'magnet', label: 'Magnet', icon: '🧲', hint: 'Orbital Attract Magnet' },
  { id: 'fan', label: 'Wind', icon: '🌀', hint: 'Pinwheel Fan (Q rotates)' },
  { id: 'cannon', label: 'Cannon', icon: '💣', hint: 'Sweeping Brass Cannon (Q rotates)' },
  { id: 'ferry', label: 'Ferry', icon: '⛴️', hint: 'Moving Clockwork Platform (Q rotates)' },
  { id: 'vane', label: 'Vane', icon: '⚙️', hint: 'Trigger Brass Vane (rotates 90° on hit!)' },
  { id: 'drum', label: 'Drum', icon: '🥁', hint: 'Bounce Drum (arcs over tall walls! HEAVY stays grounded)' },
  { id: 'lily', label: 'Lilypad', icon: '🪷', hint: 'Floating Lilypad (CHIP skips over ponds, STICKY clamps!)' },
  { id: 'puck', label: 'Puck', icon: '🥌', hint: 'Pushable Brass Puck (Q toggles Iron Heavy-Only)' },
  { id: 'turntable', label: 'Turn', icon: '💿', hint: 'Clockwork Turntable (Q flips CW / CCW swirl)' },
  { id: 'spinner', label: 'Windmill', icon: '🎡', hint: 'Spinning Windmill Arm (Q cycles 2/4 blades & Low)' },
  { id: 'chime', label: 'Chime', icon: '🔔', hint: 'Musical Gold Chime Bell (ring all to drop Gold Gates!)' },
  { id: 'holdPad', label: 'Hold Pad', icon: '🟩', hint: 'Emerald Hold-Down Plate (for Pucks & Twins)' },
  { id: 'emeraldGate', label: 'Gem Gate', icon: '◆', hint: 'Emerald Hold-Pad Gate (drops while Hold Pad pressed; Q rotates)' },
  { id: 'goldGate', label: 'Gold Gate', icon: '⭐', hint: 'Chime-Locked Gold Gate (Q rotates)' },
  { id: 'prism', label: 'Prism', icon: '💎', hint: 'Crystal Split Prism (Twin Balls!)' },
  { id: 'pipe', label: 'Pipe', icon: '🟡', hint: 'Click Pipe IN then Pipe OUT' },
  { id: 'coin', label: 'Coin', icon: '⭐', hint: 'Golden Star Coin (-1 bonus in party!)' },
  { id: 'erase', label: 'Erase', icon: '🧹', hint: 'Click any placed gadget to erase' },
];

export function createBlankSandboxLevel(theme = 'workshop') {
  return {
    id: 99,
    name: 'Tinker Lab',
    subtitle: 'Custom Tinker Lab contraption — press Q to rotate pieces, Share URL, or Play Online!',
    hint: 'Use PUTT (1), CHIP (2), STICKY (3), and HEAVY (4) to conquer this custom hole!',
    par: 3,
    theme,
    initialToggle: 'red',
    isCustom: true,
    stickyCharges: 2,
    heavyCharges: 2,
    tee: { x: 280, y: 340 },
    cup: { x: 840, y: 340 },
    floors: [
      { x: 190, y: 160, w: 740, h: 360 },
    ],
    overpasses: [],
    layerTransitions: [],
    water: [],
    zones: [],
    bridges: [],
    plates: [],
    holdPlates: [],
    crates: [],
    conveyors: [],
    movers: [],
    cannons: [],
    drums: [],
    pucks: [],
    turntables: [],
    chimes: [],
    prisms: [],
    coins: [],
    pickups: [],
    walls: [
      { x: 176, y: 146, w: 768, h: 14, height: 'tall', material: 'wood', locked: true },
      { x: 176, y: 520, w: 768, h: 14, height: 'tall', material: 'wood', locked: true },
      { x: 176, y: 160, w: 14, h: 360, height: 'tall', material: 'wood', locked: true },
      { x: 930, y: 160, w: 14, h: 360, height: 'tall', material: 'wood', locked: true },
    ],
    segments: [],
    vanes: [],
    bumpers: [],
    magnets: [],
    fans: [],
    pipes: [],
    circuits: [],
    decor: [
      { type: 'tree', x: 136, y: 195, scale: 0.95 },
      { type: 'tree', x: 984, y: 480, scale: 0.95 },
    ],
  };
}

/**
 * Compact URL-safe Base64 encoding for sharing custom Tinker Lab holes via ?custom=...
 */
export function encodeCustomHole(lvl) {
  const compact = {
    n: String(lvl.name || 'Custom Hole').slice(0, 24),
    th: THEMES[lvl.theme] ? lvl.theme : 'workshop',
    t: [lvl.tee.x, lvl.tee.y],
    c: [lvl.cup.x, lvl.cup.y],
    w: (lvl.walls || []).filter(x => !x.locked),
    wt: lvl.water || [],
    z: lvl.zones || [],
    cr: lvl.crates || [],
    cv: lvl.conveyors || [],
    mv: lvl.movers || [],
    cn: lvl.cannons || [],
    pr: lvl.prisms || [],
    pl: lvl.plates || [],
    vn: lvl.vanes || [],
    bm: lvl.bumpers || [],
    mg: lvl.magnets || [],
    fn: lvl.fans || [],
    pp: lvl.pipes || [],
    co: lvl.coins || [],
  };
  if (lvl.drums?.length) compact.dm = lvl.drums;
  if (lvl.pucks?.length) compact.pk = lvl.pucks;
  if (lvl.turntables?.length) compact.tt = lvl.turntables;
  if (lvl.chimes?.length) compact.ch = lvl.chimes;
  if (lvl.holdPlates?.length) compact.hp = lvl.holdPlates;
  const json = JSON.stringify(compact);
  const bytes = new TextEncoder().encode(json);
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/**
 * Safely decode a ?custom=... string back into a complete playable level object.
 */
export function decodeCustomHole(code) {
  try {
    const b64 = String(code).replace(/-/g, '+').replace(/_/g, '/');
    const pad = b64 + '==='.slice((b64.length + 3) % 4);
    const bin = atob(pad);
    const bytes = Uint8Array.from(bin, c => c.charCodeAt(0));
    const d = JSON.parse(new TextDecoder().decode(bytes));
    const lvl = createBlankSandboxLevel(THEMES[d.th] ? d.th : 'workshop');
    lvl.name = String(d.n || 'Shared Hole').slice(0, 24);
    if (Array.isArray(d.t) && d.t.length === 2) lvl.tee = { x: clamp(+d.t[0] || 280, 200, 920), y: clamp(+d.t[1] || 340, 170, 510) };
    if (Array.isArray(d.c) && d.c.length === 2) lvl.cup = { x: clamp(+d.c[0] || 840, 200, 920), y: clamp(+d.c[1] || 340, 170, 510) };
    const arr = (x) => Array.isArray(x) ? x.slice(0, 60) : [];
    lvl.walls.push(...arr(d.w));
    lvl.water = arr(d.wt);
    lvl.zones = arr(d.z);
    lvl.crates = arr(d.cr);
    lvl.conveyors = arr(d.cv);
    lvl.movers = arr(d.mv);
    lvl.cannons = arr(d.cn);
    lvl.prisms = arr(d.pr);
    lvl.plates = arr(d.pl);
    lvl.holdPlates = arr(d.hp);
    lvl.drums = arr(d.dm);
    lvl.pucks = arr(d.pk);
    lvl.turntables = arr(d.tt);
    lvl.chimes = arr(d.ch);
    lvl.vanes = arr(d.vn);
    lvl.bumpers = arr(d.bm);
    lvl.magnets = arr(d.mg);
    lvl.fans = arr(d.fn);
    lvl.pipes = arr(d.pp);
    lvl.coins = arr(d.co);
    return lvl;
  } catch {
    return null;
  }
}

export class TinkerEditor {
  constructor() {
    this.level = createBlankSandboxLevel();
    this.tool = 'wall';
    this.rotation = 0; // 0=E, 1=S, 2=W, 3=N
    this.hoverBoard = null;
    this.pendingPipeIn = null;
  }

  snap(v) { return Math.round(v / GRID) * GRID; }

  rotateTool() { this.rotation = (this.rotation + 1) % 4; }

  cycleTheme() {
    const keys = Object.keys(THEMES);
    const idx = (keys.indexOf(this.level.theme) + 1) % keys.length;
    this.level.theme = keys[idx];
    return this.level.theme;
  }

  resetBoard() {
    this.level = createBlankSandboxLevel(this.level.theme);
    this.pendingPipeIn = null;
  }

  loadLevel(lvl) {
    this.level = lvl;
    this.pendingPipeIn = null;
  }

  placeAt(bx, by) {
    const x = clamp(this.snap(bx), 210, 910);
    const y = clamp(this.snap(by), 180, 500);
    const lvl = this.level;
    const vert = this.rotation % 2 === 1;

    if (this.tool === 'tee') { lvl.tee = { x, y }; return true; }
    if (this.tool === 'cup') { lvl.cup = { x, y }; return true; }
    if (this.tool === 'wall') {
      lvl.walls.push(vert
        ? { x: x - 10, y: y - 40, w: 20, h: 80, height: 'tall', material: 'wood' }
        : { x: x - 40, y: y - 10, w: 80, h: 20, height: 'tall', material: 'wood' });
      return true;
    }
    if (this.tool === 'fence') {
      lvl.walls.push(vert
        ? { x: x - 6, y: y - 40, w: 12, h: 80, height: 'low', material: 'fence' }
        : { x: x - 40, y: y - 6, w: 80, h: 12, height: 'low', material: 'fence' });
      return true;
    }
    if (this.tool === 'crate') { lvl.crates.push({ x: x - 20, y: y - 20, w: 40, h: 40 }); return true; }
    if (this.tool === 'redGate' || this.tool === 'blueGate' || this.tool === 'emeraldGate' || this.tool === 'goldGate') {
      const chMap = { redGate: 'red', blueGate: 'blue', emeraldGate: '!emerald', goldGate: '!gold' };
      const ch = chMap[this.tool];
      lvl.walls.push(vert
        ? { x: x - 9, y: y - 45, w: 18, h: 90, height: 'tall', channel: ch }
        : { x: x - 45, y: y - 9, w: 90, h: 18, height: 'tall', channel: ch });
      return true;
    }
    if (this.tool === 'drum' || this.tool === 'lily') {
      lvl.drums = lvl.drums || [];
      const isLily = this.tool === 'lily';
      lvl.drums.push({ x, y, r: 24, vz: isLily ? 350 : 370, boost: 1.05, kind: isLily ? 'lily' : 'drum' });
      return true;
    }
    if (this.tool === 'puck') {
      lvl.pucks = lvl.pucks || [];
      const heavyOnly = vert;
      lvl.pucks.push({ x, y, r: 16, mass: heavyOnly ? 2.2 : 1.3, heavyOnly, color: heavyOnly ? 'iron' : 'brass' });
      return true;
    }
    if (this.tool === 'turntable') {
      lvl.turntables = lvl.turntables || [];
      lvl.turntables.push({ x, y, r: 90, omega: vert ? -1.5 : 1.5, strength: 1.0 });
      return true;
    }
    if (this.tool === 'spinner') {
      lvl.movers = lvl.movers || [];
      const blades = this.rotation % 2 === 1 ? 4 : 2;
      const height = this.rotation >= 2 ? 'low' : 'tall';
      lvl.movers.push({ kind: 'spinner', cx: x, cy: y, halfLen: 68, thickness: 14, omega: 1.4, phase: 0, blades, height });
      return true;
    }
    if (this.tool === 'chime') {
      lvl.chimes = lvl.chimes || [];
      lvl.chimes.push({ x, y, r: 16, channel: 'gold', note: lvl.chimes.length % 5, height: 'tall' });
      return true;
    }
    if (this.tool === 'holdPad') {
      lvl.holdPlates = lvl.holdPlates || [];
      lvl.holdPlates.push({ x: x - 35, y: y - 35, w: 70, h: 70, channel: 'emerald' });
      return true;
    }
    if (this.tool === 'water') { lvl.water.push({ x: x - 40, y: y - 40, w: 80, h: 80 }); return true; }
    if (this.tool === 'ice') { lvl.zones.push({ type: 'ice', x: x - 50, y: y - 40, w: 100, h: 80 }); return true; }
    if (this.tool === 'sand') { lvl.zones.push({ type: 'sand', x: x - 40, y: y - 40, w: 80, h: 80 }); return true; }
    if (this.tool === 'spring') { lvl.bumpers.push({ x, y, r: 22, kind: 'spring', strength: 420 }); return true; }
    if (this.tool === 'toggle') { lvl.bumpers.push({ x, y, r: 22, kind: 'toggle' }); return true; }
    if (this.tool === 'plate') { lvl.plates.push({ x: x - 30, y: y - 30, w: 60, h: 60, kind: 'toggle' }); return true; }
    if (this.tool === 'magnet') { lvl.magnets.push({ x, y, coreR: 18, fieldR: 145, strength: 680, polarity: 1 }); return true; }
    if (this.tool === 'prism') { lvl.prisms.push({ x, y, r: 22, spreadAngle: 0.42 }); return true; }
    if (this.tool === 'coin') { lvl.coins.push({ x, y }); return true; }
    if (this.tool === 'vane') {
      lvl.vanes.push({
        id: `cv_${Date.now()}`, cx: x, cy: y, halfLen: 50, thickness: 14,
        angle0: vert ? Math.PI / 4 : -Math.PI / 4,
        angle1: vert ? -Math.PI / 4 : Math.PI / 4,
        group: 0, rotatesOnHit: true, height: 'tall',
      });
      return true;
    }
    if (this.tool === 'cannon') {
      const base = [0, Math.PI / 2, Math.PI, -Math.PI / 2][this.rotation];
      lvl.cannons.push({ x, y, r: 24, minAngle: base - 0.5, maxAngle: base + 0.5, sweepSpeed: 1.7, power: 540, vz: 375 });
      return true;
    }
    if (this.tool === 'ferry') {
      lvl.movers.push(vert
        ? { x: x - 45, y: y - 80, x2: x - 45, y2: y + 40, w: 90, h: 90, period: 4.5, phase: 0, kind: 'platform' }
        : { x: x - 80, y: y - 45, x2: x + 40, y2: y - 45, w: 90, h: 90, period: 4.5, phase: 0, kind: 'platform' });
      return true;
    }
    if (this.tool === 'conveyor') {
      const dirs = [[1, 0], [0, 1], [-1, 0], [0, -1]];
      const [dx, dy] = dirs[this.rotation];
      const horiz = dx !== 0;
      lvl.conveyors.push({
        x: x - (horiz ? 70 : 40), y: y - (horiz ? 40 : 70),
        w: horiz ? 140 : 80, h: horiz ? 80 : 140,
        dirX: dx, dirY: dy, speed: 205, invertChannel: 'blue',
      });
      return true;
    }
    if (this.tool === 'fan') {
      const dirs = [
        { dirX: 1, dirY: 0, w: 140, h: 80 },
        { dirX: 0, dirY: 1, w: 80, h: 140 },
        { dirX: -1, dirY: 0, w: 140, h: 80 },
        { dirX: 0, dirY: -1, w: 80, h: 140 },
      ];
      const d = dirs[this.rotation];
      lvl.fans.push({ x: x - d.w / 2, y: y - d.h / 2, w: d.w, h: d.h, dirX: d.dirX, dirY: d.dirY, strength: 260 });
      return true;
    }
    if (this.tool === 'pipe') {
      if (!this.pendingPipeIn) {
        this.pendingPipeIn = { id: `cp_${Date.now()}`, x, y };
      } else {
        const colors = ['#f5b83d', '#34d399', '#a78bfa'];
        const col = colors[(lvl.pipes.length / 2) % colors.length | 0];
        const inId = this.pendingPipeIn.id + '_in';
        const outId = this.pendingPipeIn.id + '_out';
        const angs = [0, Math.PI / 2, Math.PI, -Math.PI / 2];
        lvl.pipes.push({ id: inId, x: this.pendingPipeIn.x, y: this.pendingPipeIn.y, r: 18, targetId: outId, mode: 'in', color: col });
        lvl.pipes.push({ id: outId, x, y, r: 18, targetId: inId, mode: 'out', exitAngle: angs[this.rotation], exitBoost: 1.05, minExitSpeed: 180, color: col });
        this.pendingPipeIn = null;
      }
      return true;
    }
    if (this.tool === 'erase') return this.eraseAt(bx, by);
    return false;
  }

  eraseAt(bx, by) {
    const lvl = this.level;
    const rmCircle = (arr, radFn) => {
      if (!arr) return false;
      const i = arr.findIndex(o => hypot(bx - (o.x ?? o.cx), by - (o.y ?? o.cy)) <= radFn(o));
      if (i >= 0) { arr.splice(i, 1); return true; }
      return false;
    };
    if (rmCircle(lvl.coins, () => 22)) return true;
    if (rmCircle(lvl.chimes, c => (c.r ?? 16) + 12)) return true;
    if (rmCircle(lvl.pucks, p => (p.r ?? 16) + 12)) return true;
    if (rmCircle(lvl.drums, d => (d.r ?? 24) + 10)) return true;
    if (rmCircle(lvl.prisms, p => (p.r ?? 22) + 12)) return true;
    if (rmCircle(lvl.cannons, c => (c.r ?? 24) + 12)) return true;
    if (rmCircle(lvl.vanes, () => 46)) return true;
    if (rmCircle(lvl.bumpers, b => b.r + 10)) return true;
    if (rmCircle(lvl.magnets, m => m.coreR + 16)) return true;

    // Erase spinning windmill movers by center/hub proximity
    const spIdx = (lvl.movers || []).findIndex(
      m => m.kind === 'spinner' && hypot(bx - m.cx, by - m.cy) <= Math.min(54, (m.halfLen ?? 68) * 0.78)
    );
    if (spIdx >= 0) {
      lvl.movers.splice(spIdx, 1);
      return true;
    }

    const pi = lvl.pipes.findIndex(p => hypot(bx - p.x, by - p.y) <= p.r + 10);
    if (pi >= 0) {
      const pairId = lvl.pipes[pi].targetId;
      lvl.pipes = lvl.pipes.filter(p => p.id !== lvl.pipes[pi].id && p.id !== pairId);
      return true;
    }
    const rmRect = (arr, allowLocked = true) => {
      if (!arr) return false;
      for (let i = arr.length - 1; i >= 0; i--) {
        const r = arr[i];
        if (!allowLocked && r.locked) continue;
        if (r.x === undefined || r.w === undefined) continue;
        if (bx >= r.x - 6 && bx <= r.x + r.w + 6 && by >= r.y - 20 && by <= r.y + r.h + 6) {
          arr.splice(i, 1);
          return true;
        }
      }
      return false;
    };
    return (
      rmRect(lvl.crates) ||
      rmRect(lvl.walls, false) ||
      rmRect(lvl.movers) ||
      rmRect(lvl.holdPlates) ||
      rmRect(lvl.plates) ||
      rmRect(lvl.conveyors) ||
      rmRect(lvl.fans) ||
      rmCircle(lvl.turntables, t => (t.r ?? 90)) ||
      rmRect(lvl.water) ||
      rmRect(lvl.zones)
    );
  }

  renderOverlay(ctx) {
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.lineWidth = 1;
    for (let gx = 200; gx <= 920; gx += GRID) {
      ctx.beginPath(); ctx.moveTo(gx, 160); ctx.lineTo(gx, 520); ctx.stroke();
    }
    for (let gy = 160; gy <= 520; gy += GRID) {
      ctx.beginPath(); ctx.moveTo(190, gy); ctx.lineTo(930, gy); ctx.stroke();
    }
    if (this.pendingPipeIn) {
      ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3; ctx.setLineDash([6, 4]);
      ctx.beginPath(); ctx.arc(this.pendingPipeIn.x, this.pendingPipeIn.y, 22, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
      ctx.font = '800 12px "Nunito", system-ui, sans-serif';
      ctx.fillStyle = '#fff5cc'; ctx.textAlign = 'center';
      ctx.fillText('Now click Pipe OUT!', this.pendingPipeIn.x, this.pendingPipeIn.y - 28);
    }
    if (this.hoverBoard) {
      const x = clamp(this.snap(this.hoverBoard.x), 210, 910);
      const y = clamp(this.snap(this.hoverBoard.y), 180, 500);
      ctx.strokeStyle = this.tool === 'erase' ? '#ff5a5f' : '#ffffff';
      ctx.fillStyle = this.tool === 'erase' ? 'rgba(255, 90, 95, 0.25)' : 'rgba(255, 255, 255, 0.28)';
      ctx.lineWidth = 2.5; ctx.setLineDash([5, 4]);
      const vert = this.rotation % 2 === 1;
      if (['wall', 'fence', 'redGate', 'blueGate', 'emeraldGate', 'goldGate'].includes(this.tool)) {
        const w = vert ? 18 : 80, h = vert ? 80 : 18;
        ctx.fillRect(x - w / 2, y - h / 2, w, h); ctx.strokeRect(x - w / 2, y - h / 2, w, h);
      } else if (['water', 'ice', 'sand'].includes(this.tool)) {
        const w = this.tool === 'ice' ? 100 : 80;
        ctx.fillRect(x - w / 2, y - 40, w, 80); ctx.strokeRect(x - w / 2, y - 40, w, 80);
      } else if (this.tool === 'fan' || this.tool === 'conveyor') {
        const w = vert ? 80 : 140, h = vert ? 140 : 80;
        ctx.fillRect(x - w / 2, y - h / 2, w, h); ctx.strokeRect(x - w / 2, y - h / 2, w, h);
      } else if (this.tool === 'crate') {
        ctx.fillRect(x - 20, y - 20, 40, 40); ctx.strokeRect(x - 20, y - 20, 40, 40);
      } else if (this.tool === 'plate') {
        ctx.fillRect(x - 30, y - 30, 60, 60); ctx.strokeRect(x - 30, y - 30, 60, 60);
      } else if (this.tool === 'holdPad') {
        ctx.fillRect(x - 35, y - 35, 70, 70); ctx.strokeRect(x - 35, y - 35, 70, 70);
      } else if (this.tool === 'ferry') {
        ctx.fillRect(x - 45, y - 45, 90, 90); ctx.strokeRect(x - 45, y - 45, 90, 90);
      } else if (this.tool === 'turntable') {
        ctx.beginPath(); ctx.arc(x, y, 90, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.setLineDash([]);
        ctx.font = '800 12px "Nunito", system-ui, sans-serif';
        ctx.fillStyle = '#fff5cc'; ctx.textAlign = 'center';
        ctx.fillText(vert ? '↺ CCW' : '↻ CW', x, y + 4);
      } else if (this.tool === 'spinner') {
        const four = this.rotation % 2 === 1;
        const low = this.rotation >= 2;
        ctx.fillRect(x - 68, y - 7, 136, 14); ctx.strokeRect(x - 68, y - 7, 136, 14);
        if (four) {
          ctx.fillRect(x - 7, y - 68, 14, 136); ctx.strokeRect(x - 7, y - 68, 14, 136);
        }
        ctx.setLineDash([]);
        ctx.font = '800 11px "Nunito", system-ui, sans-serif';
        ctx.fillStyle = low ? '#ffb4a2' : '#fff5cc'; ctx.textAlign = 'center';
        ctx.fillText(`${four ? '4-Blade' : '2-Blade'} ${low ? 'LOW' : 'TALL'}`, x, y - 16);
      } else if (this.tool === 'drum' || this.tool === 'lily') {
        ctx.beginPath(); ctx.arc(x, y, 24, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      } else if (this.tool === 'puck') {
        ctx.beginPath(); ctx.arc(x, y, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.setLineDash([]);
        ctx.font = '800 11px "Nunito", system-ui, sans-serif';
        ctx.fillStyle = vert ? '#cbd5e1' : '#ffe082'; ctx.textAlign = 'center';
        ctx.fillText(vert ? '⚓ IRON' : 'BRASS', x, y - 22);
      } else if (this.tool === 'chime') {
        ctx.beginPath(); ctx.arc(x, y, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      } else {
        ctx.beginPath(); ctx.arc(x, y, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      ctx.setLineDash([]);
    }
    ctx.restore();
  }
}
