// ============================================================================
// TINKER PUTT — Ship-Grade Multi-Ball 2.5D Puzzle Minigolf Physics Engine
// Supports: PUTT, CHIP, STICKY (Honey), HEAVY (Iron), Overpass Layers (0/1),
// Slatted Layer Ramps, Circular Decks, Bounce Drums & Floating Lilypads,
// Tinker Push-Pucks (+ Pedestal Recall), Clockwork Turntables, Windmill Spinners,
// Musical Chime Locks, Cracked Crates, Moving Platforms, Reversible Conveyors,
// One-Way Gates, Sweeping Cannons, Magnets, Wind Fans, Warp Pipes, Brass Vanes,
// Red/Blue Switches, Hold Pads, Split Prisms, Ball-to-Ball Collisions & AI!
// ============================================================================

export const BALL_RADIUS = 11;
export const CUP_RADIUS = 16.5;
export const TALL_HEIGHT = 44;
export const LOW_HEIGHT = 14;
export const GRAVITY = 1100;

export const MAX_PUTT_SPEED = 800;
export const MAX_CHIP_SPEED = 510;
export const MIN_DRAG_PX = 12;
export const MAX_DRAG_PX = 170;

export const FIXED_DT = 1 / 60;
const SUBSTEPS = 8;
const SUB_DT = FIXED_DT / SUBSTEPS;

export function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function hypot(x, y) {
  return Math.sqrt(x * x + y * y);
}

export function pointInRect(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

export function pointInShape(x, y, s) {
  if (!s) return false;
  if (s.shape === 'circle') {
    const dx = x - s.cx;
    const dy = y - s.cy;
    return dx * dx + dy * dy <= s.r * s.r;
  }
  return x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h;
}

export function pointInRectPad(x, y, r, pad) {
  return x >= r.x - pad && x <= r.x + r.w + pad && y >= r.y - pad && y <= r.y + r.h + pad;
}

export function isChannelActive(channel, toggle, holdActive = null, unlockedChimes = null) {
  if (!channel) return true;
  if (channel === 'red' || channel === 'blue') return channel === toggle;
  if (channel.startsWith('!')) {
    const key = channel.slice(1);
    if (key === 'red' || key === 'blue') return key !== toggle;
    return !((holdActive && holdActive[key]) || (unlockedChimes && unlockedChimes[key]));
  }
  return !!((holdActive && holdActive[channel]) || (unlockedChimes && unlockedChimes[channel]));
}

export function isWorldChannelActive(channel, world) {
  return isChannelActive(channel, world.toggle, world.holdActive, world.unlockedChimes);
}

export function getChimeProgress(level, world, channel) {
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

export function recomputeUnlockedChimes(level, world) {
  const totals = {};
  const counts = {};
  const chimes = level.chimes || [];
  for (let i = 0; i < chimes.length; i++) {
    const ch = chimes[i].channel;
    if (!ch) continue;
    totals[ch] = (totals[ch] || 0) + 1;
    if (world.rungChimes && world.rungChimes[i]) {
      counts[ch] = (counts[ch] || 0) + 1;
    }
  }
  const unlocked = {};
  for (const [ch, tot] of Object.entries(totals)) {
    if ((counts[ch] || 0) >= tot) unlocked[ch] = true;
  }
  world.unlockedChimes = unlocked;
  return unlocked;
}

/**
 * Compute deterministic spinning windmill angle from world state (smoothly supports CW<->CCW invert!).
 */
export function getSpinnerAngle(mover, idx, world) {
  if (world && world.spinnerAngles && idx in world.spinnerAngles) {
    return world.spinnerAngles[idx];
  }
  return (mover.phase ?? 0) + (world ? world.simTime : 0) * (mover.omega ?? 1.4);
}

/**
 * Compute blade line segments for a spinning windmill mover (2 blades = 1 bar, 4 blades = cross).
 */
export function getSpinnerSegments(mover, idx, world) {
  const baseAngle = getSpinnerAngle(mover, idx, world);
  const barCount = mover.blades === 4 ? 2 : 1;
  const segs = [];
  for (let k = 0; k < barCount; k++) {
    const a = baseAngle + (k * Math.PI) / barCount;
    const dx = Math.cos(a) * mover.halfLen;
    const dy = Math.sin(a) * mover.halfLen;
    segs.push({
      x1: mover.cx - dx,
      y1: mover.cy - dy,
      x2: mover.cx + dx,
      y2: mover.cy + dy,
      angle: a,
    });
  }
  return segs;
}

/**
 * Compute deterministic moving-platform position & instantaneous velocity at simTime.
 */
export function getMoverPose(mover, simTime) {
  const period = mover.period || 4.0;
  const phase = mover.phase || 0;
  const dx = (mover.x2 ?? mover.x) - mover.x;
  const dy = (mover.y2 ?? mover.y) - mover.y;
  let u = 0;
  let du = 0;
  if (mover.dwell && mover.dwell > 0) {
    const d = clamp(mover.dwell, 0.02, 0.4);
    const h = d * 0.5;
    const travel = 0.5 - d;
    const raw = simTime / period + phase / (Math.PI * 2);
    const t = ((raw % 1) + 1) % 1;
    if (t < h || t >= 1 - h) {
      u = 0; du = 0;
    } else if (t < 0.5 - h) {
      const s = (t - h) / travel;
      u = 0.5 - 0.5 * Math.cos(Math.PI * s);
      du = (0.5 * Math.PI * Math.sin(Math.PI * s)) / (travel * period);
    } else if (t < 0.5 + h) {
      u = 1; du = 0;
    } else {
      const s = (t - (0.5 + h)) / travel;
      u = 0.5 + 0.5 * Math.cos(Math.PI * s);
      du = (-0.5 * Math.PI * Math.sin(Math.PI * s)) / (travel * period);
    }
  } else {
    const omega = (Math.PI * 2) / period;
    const theta = simTime * omega + phase;
    // Smooth harmonic ease: u in [0, 1]
    u = 0.5 - 0.5 * Math.cos(theta);
    du = 0.5 * omega * Math.sin(theta);
  }
  return {
    x: mover.x + dx * u,
    y: mover.y + dy * u,
    w: mover.w,
    h: mover.h,
    vx: dx * du,
    vy: dy * du,
  };
}

/**
 * Compute deterministic sweeping brass cannon barrel angle at simTime.
 */
export function getCannonAngle(cannon, simTime) {
  const minA = cannon.minAngle ?? -0.6;
  const maxA = cannon.maxAngle ?? 0.6;
  const spd = cannon.sweepSpeed ?? 1.8;
  const phase = cannon.phase ?? 0;
  const u = 0.5 + 0.5 * Math.sin(simTime * spd + phase);
  return minA + (maxA - minA) * u;
}

/**
 * Compute segment endpoints for a rotatable brass vane given current gear state.
 */
export function getVaneSegment(vane, gearStates, visualAngle = null) {
  const g = String(vane.group ?? 0);
  const angle = visualAngle !== null
    ? visualAngle
    : (gearStates[g] ? vane.angle1 : vane.angle0);
  const dx = Math.cos(angle) * vane.halfLen;
  const dy = Math.sin(angle) * vane.halfLen;
  return {
    x1: vane.cx - dx,
    y1: vane.cy - dy,
    x2: vane.cx + dx,
    y2: vane.cy + dy,
    angle,
  };
}

/**
 * Compute initial velocity vector from drag parameters and shot power mode.
 * @param {number} angle Radians
 * @param {number} power01 0..1
 * @param {'putt'|'chip'|'sticky'|'heavy'} mode
 */
export function computeLaunchVelocity(angle, power01, mode) {
  const p = clamp(power01, 0, 1);
  if (mode === 'chip') {
    const spd = 75 + (MAX_CHIP_SPEED - 75) * Math.pow(p, 0.92);
    const vz = 208 + 94 * p;
    return { vx: Math.cos(angle) * spd, vy: Math.sin(angle) * spd, vz };
  }
  if (mode === 'heavy') {
    const spd = 50 + (MAX_PUTT_SPEED * 0.94 - 50) * Math.pow(p, 1.04);
    return { vx: Math.cos(angle) * spd, vy: Math.sin(angle) * spd, vz: 0 };
  }
  if (mode === 'sticky') {
    const spd = 48 + (MAX_PUTT_SPEED * 0.96 - 48) * Math.pow(p, 1.02);
    return { vx: Math.cos(angle) * spd, vy: Math.sin(angle) * spd, vz: 0 };
  }
  const spd = 46 + (MAX_PUTT_SPEED - 46) * Math.pow(p, 1.04);
  return { vx: Math.cos(angle) * spd, vy: Math.sin(angle) * spd, vz: 0 };
}

/**
 * Create a single ball entity with full character & power state.
 */
export function createBall(level, id = 'p1', meta = {}) {
  const offset = meta.teeOffset || { x: 0, y: 0 };
  return {
    id,
    name: meta.name || 'Player 1',
    color: meta.color || '#ffffff',
    accent: meta.accent || '#ff5a5f',
    hat: meta.hat || 'none',
    trail: meta.trail || 'classic',
    isBot: !!meta.isBot,
    x: level.tee.x + offset.x,
    y: level.tee.y + offset.y,
    z: 0,
    vx: 0,
    vy: 0,
    vz: 0,
    layer: level.tee.layer || 0,
    pendingLayer: null,
    spinAngle: 0,
    activePower: 'putt', // 'putt' | 'chip' | 'sticky' | 'heavy'
    charges: {
      sticky: level.stickyCharges ?? 0,
      heavy: level.heavyCharges ?? 0,
    },
    coinsCollected: 0,
    inCup: false,
    cupProgress: 0,
    inWater: false,
    waterTimer: 0,
    inCannon: null, // cannon index if currently loaded in a sweeping cannon!
    stuckToMover: null, // { idx, ox, oy } if resting/stuck on a moving platform!
    moving: false,
    strokes: 0,
    shotTime: 0,
    comboHits: 0,
    bankCount: 0,
    drumSkipCount: 0,
    drumBounces: 0,
    wasNearWater: false,
    nearWaterTriggered: false,
    pipeCooldown: 0,
    lipOutCooldown: 0,
    prismCooldown: 0,
    ownerId: meta.ownerId || id,
    twinOf: meta.twinOf || null,
    twinLabel: meta.twinLabel || null,
    plateInside: {},
    drumInside: {},
    drumCooldowns: {},
    bumperCooldowns: {},
    vaneCooldowns: {},
    chimeCooldowns: {},
    lastTrail: [],
    currentTrail: [],
    trailSampleAcc: 0,
    lastSafeSnap: null,
    // Expressive animation hints for renderer
    expression: 'happy', // 'happy' | 'aim' | 'effort' | 'shock' | 'dizzy' | 'win'
    exprTimer: 0,
    lookAngle: 0,
  };
}

function createPucks(level) {
  return (level.pucks || []).map((pk, idx) => ({
    id: idx,
    originX: pk.x,
    originY: pk.y,
    originLayer: pk.layer || 0,
    x: pk.x,
    y: pk.y,
    z: 0,
    vx: 0,
    vy: 0,
    vz: 0,
    layer: pk.layer || 0,
    pendingLayer: null,
    r: pk.r ?? 16,
    mass: pk.mass ?? (pk.heavyOnly ? 2.2 : 1.3),
    heavyOnly: !!pk.heavyOnly,
    color: pk.color || (pk.heavyOnly ? 'iron' : 'brass'),
    moving: false,
    onConveyor: false,
    shotTime: 0,
    pipeCooldown: 0,
    recallCooldown: 0,
    recallArmedBy: null,
    drumInside: {},
    drumCooldowns: {},
    drumBounces: 0,
    plateInside: {},
    bumperCooldowns: {},
    vaneCooldowns: {},
    chimeCooldowns: {},
    spinAngle: 0,
  }));
}

/**
 * Initialize a full simulation state for a level (supports 1..8 balls!).
 */
export function createLevelState(level, players = null) {
  const gearStates = {};
  if (level.gearInitial) {
    for (const [k, v] of Object.entries(level.gearInitial)) {
      gearStates[k] = v ? 1 : 0;
    }
  }
  for (const vane of level.vanes || []) {
    const g = String(vane.group ?? 0);
    if (!(g in gearStates)) gearStates[g] = 0;
  }
  for (const b of level.bumpers || []) {
    if (b.kind === 'gear') {
      const g = String(b.gearGroup ?? 0);
      if (!(g in gearStates)) gearStates[g] = 0;
    }
  }
  for (const p of level.plates || []) {
    if (p.kind === 'gear') {
      const g = String(p.gearGroup ?? 0);
      if (!(g in gearStates)) gearStates[g] = 0;
    }
  }

  const spinnerAngles = {};
  for (let i = 0; i < (level.movers || []).length; i++) {
    const mv = level.movers[i];
    if (mv.kind === 'spinner') {
      spinnerAngles[i] = mv.phase ?? 0;
    }
  }

  const pList = players && players.length
    ? players
    : [{ id: 'p1', name: 'Player 1', color: '#ffffff', accent: '#ff5a5f', hat: 'none', trail: 'classic' }];

  const balls = pList.map((p, idx) => {
    const ang = pList.length > 1 ? (idx / pList.length) * Math.PI * 2 : 0;
    const rad = 0;
    return createBall(level, p.id || `p${idx + 1}`, {
      ...p,
      teeOffset: { x: Math.cos(ang) * rad, y: Math.sin(ang) * rad },
    });
  });

  const world = {
    simTime: 0,
    toggle: level.initialToggle || 'red',
    holdActive: {}, // 'emerald' | 'amber' -> boolean (held down by any ball or puck!)
    gearStates,
    spinnerAngles, // moverIdx -> current rotation angle (radians)
    rungChimes: {}, // chimeIdx -> true
    unlockedChimes: {}, // chimeChannel (e.g. 'gold') -> true
    pucks: createPucks(level),
    brokenCrates: {}, // crateIndex -> true
    collectedPickups: {}, // pickupIndex -> true
    collectedCoins: {}, // coinIndex -> playerId
    balls,
    ballCollisions: false,
    history: [], // for solo undo
  };

  // Convenience alias for single-ball callers (backwards compatible & ergonomic!)
  Object.defineProperty(world, 'ball', {
    get() { return this.balls[0]; },
    enumerable: true,
    configurable: true,
  });

  for (const b of balls) {
    b.lastSafeSnap = captureBallSnapshot(world, b);
  }
  return world;
}

export function captureBallSnapshot(world, ball) {
  const owner = ball.ownerId || ball.id;
  const twin = world.balls.find(b => b.ownerId === owner && b.id !== ball.id);
  return {
    ballId: ball.id,
    x: ball.x,
    y: ball.y,
    layer: ball.layer,
    twinLabel: ball.twinLabel,
    charges: { ...ball.charges },
    coinsCollected: ball.coinsCollected,
    stuckToMover: ball.stuckToMover ? { ...ball.stuckToMover } : null,
    twinSnap: twin ? {
      id: twin.id,
      x: twin.x,
      y: twin.y,
      layer: twin.layer,
      twinLabel: twin.twinLabel,
      stuckToMover: twin.stuckToMover ? { ...twin.stuckToMover } : null,
    } : null,
    toggle: world.toggle,
    holdActive: { ...(world.holdActive || {}) },
    gearStates: { ...world.gearStates },
    spinnerAngles: { ...(world.spinnerAngles || {}) },
    rungChimes: { ...(world.rungChimes || {}) },
    unlockedChimes: { ...(world.unlockedChimes || {}) },
    pucks: (world.pucks || []).map(p => ({
      id: p.id, x: p.x, y: p.y, layer: p.layer, recallCooldown: p.recallCooldown,
    })),
    brokenCrates: { ...world.brokenCrates },
    collectedPickups: { ...world.collectedPickups },
    collectedCoins: { ...world.collectedCoins },
  };
}

export function restoreBallSnapshot(world, ball, snap, restoreWorld = true) {
  ball.x = snap.x;
  ball.y = snap.y;
  ball.z = 0;
  ball.vx = 0;
  ball.vy = 0;
  ball.vz = 0;
  ball.layer = snap.layer ?? 0;
  ball.pendingLayer = null;
  ball.twinLabel = snap.twinLabel ?? null;
  ball.charges = { ...snap.charges };
  ball.coinsCollected = snap.coinsCollected ?? ball.coinsCollected;
  ball.stuckToMover = snap.stuckToMover ? { ...snap.stuckToMover } : null;
  ball.inCup = false;
  ball.cupProgress = 0;
  ball.inWater = false;
  ball.waterTimer = 0;
  ball.inCannon = null;
  ball.moving = false;
  ball.activePower = 'putt';
  ball.plateInside = {};
  ball.drumInside = {};
  ball.drumCooldowns = {};
  ball.bumperCooldowns = {};
  ball.vaneCooldowns = {};
  ball.chimeCooldowns = {};
  ball.pipeCooldown = 0;
  ball.lipOutCooldown = 0;
  ball.prismCooldown = 0;
  ball.comboHits = 0;
  ball.bankCount = 0;
  ball.drumSkipCount = 0;
  ball.drumBounces = 0;
  ball.wasNearWater = false;
  ball.nearWaterTriggered = false;
  ball.shotTime = 0;
  ball.expression = 'happy';
  ball.exprTimer = 0;

  if (restoreWorld) {
    const owner = ball.ownerId || ball.id;
    const existingTwinIdx = world.balls.findIndex(b => b.ownerId === owner && b.id !== ball.id);
    if (!snap.twinSnap && existingTwinIdx >= 0) {
      // Undo/respawn cleanly collapses twin split if twin did not exist before shot!
      world.balls.splice(existingTwinIdx, 1);
    } else if (snap.twinSnap && existingTwinIdx >= 0) {
      const tw = world.balls[existingTwinIdx];
      tw.x = snap.twinSnap.x;
      tw.y = snap.twinSnap.y;
      tw.z = 0; tw.vx = 0; tw.vy = 0; tw.vz = 0;
      tw.layer = snap.twinSnap.layer ?? 0;
      tw.pendingLayer = null;
      tw.twinLabel = snap.twinSnap.twinLabel ?? 'B';
      tw.stuckToMover = snap.twinSnap.stuckToMover ? { ...snap.twinSnap.stuckToMover } : null;
      tw.moving = false;
      tw.inWater = false;
      tw.inCup = false;
      tw.drumInside = {};
      tw.drumCooldowns = {};
      tw.chimeCooldowns = {};
    }
    world.toggle = snap.toggle;
    world.holdActive = { ...(snap.holdActive || {}) };
    world.gearStates = { ...snap.gearStates };
    if (snap.spinnerAngles) world.spinnerAngles = { ...snap.spinnerAngles };
    world.rungChimes = { ...(snap.rungChimes || {}) };
    world.unlockedChimes = { ...(snap.unlockedChimes || {}) };
    if (snap.pucks && world.pucks) {
      for (const ps of snap.pucks) {
        const pk = world.pucks[ps.id];
        if (pk) {
          pk.x = ps.x;
          pk.y = ps.y;
          pk.z = 0;
          pk.vx = 0;
          pk.vy = 0;
          pk.vz = 0;
          pk.layer = ps.layer ?? pk.originLayer;
          pk.pendingLayer = null;
          pk.moving = false;
          pk.onConveyor = false;
          pk.shotTime = 0;
          pk.pipeCooldown = 0;
          pk.recallCooldown = ps.recallCooldown ?? 0;
          pk.recallArmedBy = null;
          pk.drumInside = {};
          pk.drumCooldowns = {};
          pk.drumBounces = 0;
          pk.plateInside = {};
          pk.bumperCooldowns = {};
          pk.vaneCooldowns = {};
          pk.chimeCooldowns = {};
        }
      }
    }
    world.brokenCrates = { ...snap.brokenCrates };
    world.collectedPickups = { ...snap.collectedPickups };
    world.collectedCoins = { ...snap.collectedCoins };
  }
}

/**
 * Determine active floor surface for a ball at (x, y, layer).
 * Supports Overpass Upper Deck (layer 1), Moving Platforms, Bridges, Conveyors,
 * Sand, Ice, Slopes, Water Cutouts, and Base Turf.
 */
export function getSurfaceAt(level, world, x, y, layer = 0) {
  // 0a. Active Bounce Drums & Floating Lilypads (solid surface even over water!)
  for (let i = 0; i < (level.drums || []).length; i++) {
    const dm = level.drums[i];
    if ((dm.layer || 0) !== layer) continue;
    if (!isWorldChannelActive(dm.channel, world)) continue;
    if (hypot(x - dm.x, y - dm.y) <= (dm.r ?? 24)) {
      return { type: 'drum', obj: dm, idx: i };
    }
  }

  // 0b. Slatted Layer Ramps (solid bridge connecting Layer 0 <-> Layer 1!)
  for (const tr of level.layerTransitions || []) {
    if (tr.channel && !isWorldChannelActive(tr.channel, world)) continue;
    if (pointInShape(x, y, tr)) {
      return { type: 'ramp', obj: tr };
    }
  }

  // 0c. If on Layer 1 (Elevated Overpass Deck), check upper-deck surfaces!
  if (layer === 1) {
    for (let i = 0; i < (level.movers || []).length; i++) {
      const mv = level.movers[i];
      if (mv.kind === 'wall' || mv.kind === 'spinner') continue;
      if ((mv.layer || 0) !== 1) continue;
      if (!isWorldChannelActive(mv.channel, world)) continue;
      const pose = getMoverPose(mv, world.simTime);
      if (pointInRect(x, y, pose)) return { type: 'mover', obj: mv, pose, idx: i };
    }
    for (const br of level.bridges || []) {
      if ((br.layer || 0) === 1 && isWorldChannelActive(br.channel, world) && pointInShape(x, y, br)) {
        return { type: 'bridge', obj: br };
      }
    }
    for (const cv of level.conveyors || []) {
      if ((cv.layer || 0) === 1 && pointInRect(x, y, cv)) return { type: 'conveyor', obj: cv };
    }
    for (const z of level.zones || []) {
      if (z.layer === 1 && pointInShape(x, y, z)) return { type: z.type, obj: z };
    }
    for (let i = 0; i < (level.overpasses || []).length; i++) {
      const ov = level.overpasses[i];
      if (pointInShape(x, y, ov)) return { type: 'overpass', obj: ov, idx: i };
    }
    for (const f of level.floors || []) {
      if (f.layer === 1 && pointInShape(x, y, f)) return { type: 'turf', obj: f };
    }
    return { type: 'water', obj: null };
  }

  // 1. Moving Clockwork Platforms (active ferries!)
  for (let i = 0; i < (level.movers || []).length; i++) {
    const mv = level.movers[i];
    if (mv.kind === 'wall' || mv.kind === 'spinner') continue;
    if ((mv.layer || 0) !== 0) continue;
    if (!isWorldChannelActive(mv.channel, world)) continue;
    const pose = getMoverPose(mv, world.simTime);
    if (pointInRect(x, y, pose)) return { type: 'mover', obj: mv, pose, idx: i };
  }

  // 2. Active Toggle / Hold / Chime Bridges (override water!)
  for (const br of level.bridges || []) {
    if ((br.layer || 0) === 0 && isWorldChannelActive(br.channel, world) && pointInShape(x, y, br)) {
      return { type: 'bridge', obj: br };
    }
  }

  // 3. Conveyor Belts
  for (const cv of level.conveyors || []) {
    if ((cv.layer || 0) === layer && pointInRect(x, y, cv)) {
      return { type: 'conveyor', obj: cv };
    }
  }

  // 4. Special floor zones (sand, ice, slope) on layer 0
  for (const z of level.zones || []) {
    if ((z.layer || 0) !== layer) continue;
    if (z.type === 'sand' && pointInShape(x, y, z)) return { type: 'sand', obj: z };
  }
  for (const z of level.zones || []) {
    if ((z.layer || 0) !== layer) continue;
    if (z.type === 'ice' && pointInShape(x, y, z)) return { type: 'ice', obj: z };
  }
  for (const z of level.zones || []) {
    if ((z.layer || 0) !== layer) continue;
    if (z.type === 'slope' && pointInShape(x, y, z)) return { type: 'slope', obj: z };
  }

  // 5. Explicit water cutouts
  for (const w of level.water || []) {
    if (pointInShape(x, y, w)) return { type: 'water', obj: w };
  }

  // 6. Base turf floors (layer 0)
  for (const f of level.floors || []) {
    if ((f.layer || 0) === 0 && pointInShape(x, y, f)) return { type: 'turf', obj: f };
  }

  return { type: 'water', obj: null };
}

// ----------------------------------------------------------------------------
// Analytical Collision Primitives
// ----------------------------------------------------------------------------
function collideCircleRect(bx, by, br, rect) {
  const cx = clamp(bx, rect.x, rect.x + rect.w);
  const cy = clamp(by, rect.y, rect.y + rect.h);
  const dx = bx - cx;
  const dy = by - cy;
  const d2 = dx * dx + dy * dy;
  if (d2 >= br * br) return null;

  if (d2 > 1e-8) {
    const d = Math.sqrt(d2);
    return { nx: dx / d, ny: dy / d, pen: br - d, cx, cy };
  }
  const dl = bx - rect.x;
  const dr = rect.x + rect.w - bx;
  const dt = by - rect.y;
  const db = rect.y + rect.h - by;
  const m = Math.min(dl, dr, dt, db);
  if (m === dl) return { nx: -1, ny: 0, pen: dl + br, cx: rect.x, cy: by };
  if (m === dr) return { nx: 1, ny: 0, pen: dr + br, cx: rect.x + rect.w, cy: by };
  if (m === dt) return { nx: 0, ny: -1, pen: dt + br, cx: bx, cy: rect.y };
  return { nx: 0, ny: 1, pen: db + br, cx: bx, cy: rect.y + rect.h };
}

function collideCircleCapsule(bx, by, br, x1, y1, x2, y2, halfThick) {
  const vx = x2 - x1;
  const vy = y2 - y1;
  const len2 = vx * vx + vy * vy;
  let t = 0;
  if (len2 > 1e-8) t = clamp(((bx - x1) * vx + (by - y1) * vy) / len2, 0, 1);
  const cx = x1 + vx * t;
  const cy = y1 + vy * t;
  const dx = bx - cx;
  const dy = by - cy;
  const minDist = br + halfThick;
  const d2 = dx * dx + dy * dy;
  if (d2 >= minDist * minDist) return null;

  if (d2 > 1e-8) {
    const d = Math.sqrt(d2);
    return { nx: dx / d, ny: dy / d, pen: minDist - d, cx, cy };
  }
  const len = Math.sqrt(len2) || 1;
  return { nx: -vy / len, ny: vx / len, pen: minDist, cx, cy };
}

function collideCircleCircle(bx, by, br, ox, oy, or) {
  const dx = bx - ox;
  const dy = by - oy;
  const minDist = br + or;
  const d2 = dx * dx + dy * dy;
  if (d2 >= minDist * minDist) return null;
  if (d2 > 1e-8) {
    const d = Math.sqrt(d2);
    return { nx: dx / d, ny: dy / d, pen: minDist - d, cx: ox + (dx / d) * or, cy: oy + (dy / d) * or };
  }
  return { nx: 1, ny: 0, pen: minDist, cx: ox + or, cy: oy };
}

function flipToggle(world, events, x, y, ballId) {
  world.toggle = world.toggle === 'red' ? 'blue' : 'red';
  events.push({ type: 'toggle', to: world.toggle, x, y, ballId });
}

function flipGear(world, group, events, x, y, ballId) {
  const g = String(group ?? 0);
  world.gearStates[g] = world.gearStates[g] ? 0 : 1;
  events.push({ type: 'gear', group: g, value: world.gearStates[g], x, y, ballId });
}

/**
 * Fire a ball currently sitting inside a sweeping Brass Cannon!
 */
export function fireCannon(level, world, ball, overrideAngle = null) {
  if (ball.inCannon === null || ball.inCannon === undefined) return false;
  const c = (level.cannons || [])[ball.inCannon];
  if (!c) return false;

  const ang = overrideAngle !== null ? overrideAngle : getCannonAngle(c, world.simTime);
  const spd = c.power ?? 560;
  const vz = c.vz ?? 420; // High dramatic cannonball arc (soars cleanly over tall walls!)
  const muzzle = (c.r ?? 22) + BALL_RADIUS + 6;

  ball.inCannon = null;
  ball.x = c.x + Math.cos(ang) * muzzle;
  ball.y = c.y + Math.sin(ang) * muzzle;
  ball.z = TALL_HEIGHT + 4; // Launch from above wall height so the muzzle never clips rails
  ball.vx = Math.cos(ang) * spd;
  ball.vy = Math.sin(ang) * spd;
  ball.vz = vz;
  ball.moving = true;
  ball.activePower = 'heavy'; // Cannonballs smash crates on impact!
  ball.expression = 'shock';
  ball.exprTimer = 0.7;
  ball.lookAngle = ang;
  return { type: 'cannon_fire', x: c.x, y: c.y, angle: ang, ballId: ball.id };
}

/**
 * Launch a specific ball with given angle, power01, and mode.
 */
export function launchBall(level, world, angle, power01, mode = 'putt', recordHistory = true, targetBall = null) {
  const ball = targetBall || world.balls[0];
  if (!ball || ball.moving || ball.inCup || ball.inWater || ball.inCannon !== null) return false;

  // Validate limited power charges
  let useMode = mode;
  if (useMode === 'sticky' && ball.charges.sticky <= 0) useMode = 'putt';
  if (useMode === 'heavy' && ball.charges.heavy <= 0) useMode = 'putt';

  if (recordHistory) {
    const snap = captureBallSnapshot(world, ball);
    ball.lastSafeSnap = snap;
    world.history.push(snap);
    const owner = ball.ownerId || ball.id;
    for (const b of world.balls) {
      if ((b.ownerId || b.id) === owner) b.strokes += 1;
    }
  }

  if (useMode === 'sticky') {
    const owner = ball.ownerId || ball.id;
    for (const b of world.balls) if ((b.ownerId || b.id) === owner) b.charges.sticky = Math.max(0, b.charges.sticky - 1);
  }
  if (useMode === 'heavy') {
    const owner = ball.ownerId || ball.id;
    for (const b of world.balls) if ((b.ownerId || b.id) === owner) b.charges.heavy = Math.max(0, b.charges.heavy - 1);
  }

  const vel = computeLaunchVelocity(angle, power01, useMode);
  ball.vx = vel.vx;
  ball.vy = vel.vy;
  ball.vz = vel.vz;
  ball.z = useMode === 'chip' ? 1.5 : 0;
  const startSurf = getSurfaceAt(level, world, ball.x, ball.y, ball.layer);
  ball.originMoverIdx = ball.stuckToMover ? ball.stuckToMover.idx : (startSurf.type === 'mover' ? startSurf.idx : null);
  ball.activePower = useMode;
  ball.stuckToMover = null;
  ball.pendingLayer = null;
  ball.moving = true;
  ball.comboHits = 0;
  ball.bankCount = 0;
  ball.drumSkipCount = 0;
  ball.drumBounces = 0;
  ball.wasNearWater = false;
  ball.nearWaterTriggered = false;
  ball.shotTime = 0;
  ball.pipeCooldown = 0;
  ball.lipOutCooldown = 0;
  ball.lookAngle = angle;
  ball.expression = useMode === 'chip' ? 'shock' : 'happy';
  ball.exprTimer = useMode === 'chip' ? 0.5 : 0;

  ball.lastTrail = ball.currentTrail.length > 2 ? ball.currentTrail : ball.lastTrail;
  ball.currentTrail = [{ x: ball.x, y: ball.y, z: ball.z, layer: ball.layer }];
  ball.trailSampleAcc = 0;

  // Mark plates & drums currently under ball so starting on one doesn't re-trigger!
  ball.plateInside = {};
  for (let i = 0; i < (level.plates || []).length; i++) {
    const pl = level.plates[i];
    if ((pl.layer || 0) === ball.layer && pointInRect(ball.x, ball.y, pl)) {
      ball.plateInside[i] = true;
    }
  }
  ball.drumInside = {};
  ball.drumCooldowns = {};
  ball.chimeCooldowns = {};
  for (let i = 0; i < (level.drums || []).length; i++) {
    const dm = level.drums[i];
    if ((dm.layer || 0) === ball.layer && hypot(ball.x - dm.x, ball.y - dm.y) <= (dm.r ?? 24) + BALL_RADIUS * 0.45) {
      ball.drumInside[i] = true;
    }
  }
  return true;
}

/**
 * Helper to apply STICKY freeze when a sticky-powered ball hits an obstacle.
 */
function applyStickyStop(ball, events, x, y, moverAttach = null) {
  ball.vx = 0;
  ball.vy = 0;
  ball.vz = 0;
  ball.z = 0;
  ball.moving = false;
  ball.activePower = 'putt';
  ball.stuckToMover = moverAttach;
  ball.expression = 'happy';
  events.push({ type: 'stick', x, y, ballId: ball.id });
}

/**
 * Helper: trigger a Musical Chime Bell (for either a ball or a puck!).
 */
function triggerChime(level, world, chimeIdx, ch, events, ballId, puckId) {
  const chName = ch.channel || null;
  let newlyRung = false;
  let rung = 0;
  let total = 0;
  let complete = false;
  if (chName) {
    if (!world.rungChimes[chimeIdx]) {
      world.rungChimes[chimeIdx] = true;
      newlyRung = true;
      recomputeUnlockedChimes(level, world);
    }
    const prog = getChimeProgress(level, world, chName);
    rung = prog.rung;
    total = prog.total;
    complete = newlyRung && prog.unlocked;
  } else {
    newlyRung = true;
  }
  events.push({
    type: 'chime_ring',
    id: chimeIdx,
    channel: chName,
    note: ch.note ?? (chName ? Math.max(0, rung - 1) : chimeIdx),
    rung,
    total,
    complete,
    newlyRung,
    x: ch.x,
    y: ch.y,
    ballId,
    puckId,
  });
}

/**
 * Helper: respawn a Tinker Push-Puck cleanly back to its home Brass Pedestal.
 */
function respawnPuck(p, events, reason) {
  const fromX = p.x;
  const fromY = p.y;
  p.x = p.originX;
  p.y = p.originY;
  p.z = 0;
  p.vx = 0;
  p.vy = 0;
  p.vz = 0;
  p.layer = p.originLayer;
  p.pendingLayer = null;
  p.moving = false;
  p.onConveyor = false;
  p.shotTime = 0;
  p.pipeCooldown = 0;
  p.recallCooldown = 1.5;
  p.recallArmedBy = null;
  p.drumInside = {};
  p.drumCooldowns = {};
  p.drumBounces = 0;
  p.plateInside = {};
  p.bumperCooldowns = {};
  p.vaneCooldowns = {};
  p.chimeCooldowns = {};
  events.push({
    type: 'puck_respawn',
    id: p.id,
    fromX,
    fromY,
    toX: p.originX,
    toY: p.originY,
    layer: p.originLayer,
    reason,
  });
}

/**
 * Step all Tinker Push-Pucks (billiard collisions, full contraption interaction, Pedestal Recall).
 */
function stepPucksSubstep(level, world, events, isPreview) {
  const pucks = world.pucks;
  if (!pucks || !pucks.length) return;

  // A. Ball <-> Puck collisions
  for (let bi = 0; bi < world.balls.length; bi++) {
    const ball = world.balls[bi];
    if (ball.inCup || ball.inWater || ball.inCannon !== null || ball.ghost) continue;

    for (let pi = 0; pi < pucks.length; pi++) {
      const p = pucks[pi];
      if ((ball.layer || 0) !== (p.layer || 0)) continue;
      // CHIP hops cleanly OVER low-profile pucks!
      if (ball.z - p.z >= LOW_HEIGHT + 2 || p.z - ball.z >= LOW_HEIGHT + 2) continue;

      const hit = collideCircleCircle(ball.x, ball.y, BALL_RADIUS, p.x, p.y, p.r);
      if (!hit) continue;

      const isHeavy = ball.activePower === 'heavy';
      const isSticky = ball.activePower === 'sticky';

      // heavyOnly Iron Puck refuses to budge for non-HEAVY balls!
      if (p.heavyOnly && !isHeavy) {
        ball.x += hit.nx * hit.pen;
        ball.y += hit.ny * hit.pen;
        if (isSticky && ball.moving && !p.moving) {
          applyStickyStop(ball, events, hit.cx, hit.cy);
          continue;
        }
        const vn = (ball.vx - p.vx) * hit.nx + (ball.vy - p.vy) * hit.ny;
        if (vn < 0) {
          ball.vx -= 1.8 * vn * hit.nx;
          ball.vy -= 1.8 * vn * hit.ny;
          if (!ball.moving && hypot(ball.vx, ball.vy) > 12) {
            ball.moving = true;
            ball.stuckToMover = null;
          }
          if (-vn > 45) ball.bankCount += 1;
          if (-vn > 30) {
            events.push({ type: 'puck_hit', id: p.id, x: hit.cx, y: hit.cy, speed: -vn, heavy: false, blocked: true, px: p.x, py: p.y, vx: p.vx, vy: p.vy, layer: p.layer, ballId: ball.id });
          }
        }
        continue;
      }

      // STICKY ball clamps cleanly onto a puck's flank (portable cliff backstop!)
      if (isSticky && ball.moving && !p.moving) {
        ball.x += hit.nx * hit.pen;
        ball.y += hit.ny * hit.pen;
        applyStickyStop(ball, events, hit.cx, hit.cy);
        continue;
      }

      const ma = isHeavy ? 2.6 : 1.0;
      const mb = p.mass;
      const invA = 1 / ma;
      const invB = 1 / mb;
      const invSum = invA + invB;

      ball.x += hit.nx * hit.pen * (invA / invSum);
      ball.y += hit.ny * hit.pen * (invA / invSum);
      p.x -= hit.nx * hit.pen * (invB / invSum);
      p.y -= hit.ny * hit.pen * (invB / invSum);

      const rvx = ball.vx - p.vx;
      const rvy = ball.vy - p.vy;
      const vn = rvx * hit.nx + rvy * hit.ny;
      if (vn < 0) {
        const rest = 0.92;
        const imp = -(1 + rest) * vn / invSum;
        ball.vx += imp * invA * hit.nx;
        ball.vy += imp * invA * hit.ny;
        const heavyKick = isHeavy ? 1.22 : 1.0;
        p.vx -= imp * invB * hit.nx * heavyKick;
        p.vy -= imp * invB * hit.ny * heavyKick;
        const pSpd = hypot(p.vx, p.vy);
        if (pSpd > 740) {
          p.vx = (p.vx / pSpd) * 740;
          p.vy = (p.vy / pSpd) * 740;
        }
        p.moving = true;
        p.shotTime = 0;
        p.recallCooldown = 1.5;
        p.recallArmedBy = null;
        if (!ball.moving && hypot(ball.vx, ball.vy) > 12) {
          ball.moving = true;
          ball.stuckToMover = null;
        }
        if (-vn > 45) ball.bankCount += 1;
        if (-vn > 22) {
          events.push({
            type: 'puck_hit',
            id: p.id,
            x: hit.cx,
            y: hit.cy,
            speed: -vn,
            heavy: isHeavy,
            blocked: false,
            px: p.x,
            py: p.y,
            vx: p.vx,
            vy: p.vy,
            layer: p.layer,
            ballId: ball.id,
          });
        }
      }
    }
  }

  // B. Puck <-> Puck elastic collisions (Newton's cradle combos!)
  for (let i = 0; i < pucks.length; i++) {
    const a = pucks[i];
    for (let j = i + 1; j < pucks.length; j++) {
      const b = pucks[j];
      if (a.layer !== b.layer || Math.abs(a.z - b.z) > LOW_HEIGHT) continue;
      const hit = collideCircleCircle(a.x, a.y, a.r, b.x, b.y, b.r);
      if (!hit) continue;
      const invA = 1 / a.mass;
      const invB = 1 / b.mass;
      const invSum = invA + invB;
      a.x += hit.nx * hit.pen * (invA / invSum);
      a.y += hit.ny * hit.pen * (invA / invSum);
      b.x -= hit.nx * hit.pen * (invB / invSum);
      b.y -= hit.ny * hit.pen * (invB / invSum);
      const vn = (a.vx - b.vx) * hit.nx + (a.vy - b.vy) * hit.ny;
      if (vn < 0) {
        const imp = -1.9 * vn / invSum;
        a.vx += imp * invA * hit.nx;
        a.vy += imp * invA * hit.ny;
        b.vx -= imp * invB * hit.nx;
        b.vy -= imp * invB * hit.ny;
        a.moving = true;
        b.moving = true;
        if (-vn > 25) {
          events.push({ type: 'puck_hit', id: b.id, x: hit.cx, y: hit.cy, speed: -vn, heavy: false, blocked: false, px: b.x, py: b.y, vx: b.vx, vy: b.vy, layer: b.layer, ballId: null });
        }
      }
    }
  }

  // C. Diegetic Pedestal Recall (rolling over an empty brass pedestal recalls a stationary displaced puck!)
  if (!isPreview) {
    for (const p of pucks) {
      if (p.recallCooldown > 0) p.recallCooldown = Math.max(0, p.recallCooldown - SUB_DT);
      if (p.moving || p.recallCooldown > 0) {
        p.recallArmedBy = null;
        continue;
      }
      if (hypot(p.x - p.originX, p.y - p.originY) <= 24) {
        p.recallArmedBy = null;
        continue;
      }
      if (!p.recallArmedBy) {
        for (const b of world.balls) {
          if (b.inCup || b.inWater || b.inCannon !== null || b.ghost || !b.moving) continue;
          if ((b.layer || 0) !== p.originLayer || b.z > 8) continue;
          if (hypot(b.x - p.originX, b.y - p.originY) < p.r + BALL_RADIUS * 0.55) {
            p.recallArmedBy = b.id;
            break;
          }
        }
      } else {
        // Snap puck back as soon as the triggering ball clears the pedestal so it never overlaps!
        const blocked = world.balls.some(
          b => !b.inCup && !b.inWater && !b.ghost && (b.layer || 0) === p.originLayer && hypot(b.x - p.originX, b.y - p.originY) < p.r + BALL_RADIUS + 4
        );
        if (!blocked) {
          respawnPuck(p, events, 'recall');
        }
      }
    }
  }

  // D. Simulate each puck as a full tabletop world citizen!
  for (let pi = 0; pi < pucks.length; pi++) {
    const p = pucks[pi];

    if (!p.moving) {
      const restSurf = getSurfaceAt(level, world, p.x, p.y, p.layer);
      if (restSurf.type === 'mover') {
        p.x += restSurf.pose.vx * SUB_DT;
        p.y += restSurf.pose.vy * SUB_DT;
      } else if (restSurf.type === 'conveyor' || restSurf.type === 'slope') {
        // Belts & slopes actively wake stationary pucks (e.g. reversing Conveyor Carousel!)
        p.moving = true;
        p.shotTime = 0;
      } else if (restSurf.type === 'water') {
        // Bridge retracted beneath resting puck!
        if (p.layer === 1 && getSurfaceAt(level, world, p.x, p.y, 0).type !== 'water') {
          p.layer = 0;
          p.z = 16;
          p.vz = -40;
          p.moving = true;
        } else {
          respawnPuck(p, events, 'water');
        }
      } else {
        // Check if an active spinner blade sweeps a stationary puck!
        for (let mi = 0; mi < (level.movers || []).length; mi++) {
          const mv = level.movers[mi];
          if (mv.kind !== 'spinner') continue;
          if ((mv.layer || 0) !== p.layer) continue;
          if (!isWorldChannelActive(mv.channel, world)) continue;
          const dir = mv.invertChannel && isWorldChannelActive(mv.invertChannel, world) ? -1 : 1;
          const omega = (mv.omega ?? 1.4) * dir;
          for (const seg of getSpinnerSegments(mv, mi, world)) {
            const hit = collideCircleCapsule(p.x, p.y, p.r, seg.x1, seg.y1, seg.x2, seg.y2, (mv.thickness ?? 14) * 0.5);
            if (hit) {
              const bvx = -omega * (hit.cy - mv.cy);
              const bvy = omega * (hit.cx - mv.cx);
              p.x += hit.nx * hit.pen;
              p.y += hit.ny * hit.pen;
              p.vx = clamp(bvx * 1.35 + hit.nx * 70, -480, 480);
              p.vy = clamp(bvy * 1.35 + hit.ny * 70, -480, 480);
              p.moving = true;
              p.shotTime = 0;
              break;
            }
          }
          if (p.moving) break;
        }
      }
      if (!p.moving) continue;
    }

    p.shotTime += SUB_DT;
    if (p.pipeCooldown > 0) p.pipeCooldown = Math.max(0, p.pipeCooldown - SUB_DT);
    for (const map of [p.bumperCooldowns, p.vaneCooldowns, p.drumCooldowns, p.chimeCooldowns]) {
      for (const k of Object.keys(map)) {
        map[k] -= SUB_DT;
        if (map[k] <= 0) delete map[k];
      }
    }

    const grounded = p.z <= 0.05 && Math.abs(p.vz) < 2;
    const surf = getSurfaceAt(level, world, p.x, p.y, p.layer);
    p.onConveyor = grounded && surf.type === 'conveyor';

    // Layer ramp transitions for pucks!
    if (grounded) {
      for (const tr of level.layerTransitions || []) {
        if (tr.channel && !isWorldChannelActive(tr.channel, world)) continue;
        if (pointInShape(p.x, p.y, tr)) {
          const dot = p.vx * tr.toUpperDirX + p.vy * tr.toUpperDirY;
          if (dot > 4 && p.layer === 0) p.layer = 1;
          else if (dot < -4 && p.layer === 1) p.layer = 0;
        }
      }
    }

    let ax = 0;
    let ay = 0;
    if (grounded && surf.type === 'slope') {
      const hb = p.heavyOnly ? 1.45 : 1.0;
      ax += (surf.obj.fx || 0) * hb;
      ay += (surf.obj.fy || 0) * hb;
    }
    if (grounded && surf.type === 'ramp' && (surf.obj.fx || surf.obj.fy)) {
      ax += surf.obj.fx || 0;
      ay += surf.obj.fy || 0;
    }
    if (grounded && surf.type === 'mover') {
      p.x += surf.pose.vx * SUB_DT;
      p.y += surf.pose.vy * SUB_DT;
    }
    if (grounded && surf.type === 'conveyor') {
      const cv = surf.obj;
      const flip = cv.invertChannel && isWorldChannelActive(cv.invertChannel, world) ? -1 : 1;
      const spd = cv.speed ?? 175;
      const pull = cv.pull ?? 380;
      ax += clamp((cv.dirX * flip * spd - p.vx) * 2.8, -pull, pull);
      ay += clamp((cv.dirY * flip * spd - p.vy) * 2.8, -pull, pull);
    }
    if (!p.heavyOnly) {
      for (const fan of level.fans || []) {
        if ((fan.layer || 0) !== p.layer || !isWorldChannelActive(fan.channel, world)) continue;
        if (pointInRect(p.x, p.y, fan)) {
          const s = grounded ? 0.9 : 0.5;
          ax += fan.dirX * fan.strength * s;
          ay += fan.dirY * fan.strength * s;
        }
      }
      for (const mag of level.magnets || []) {
        if ((mag.layer || 0) !== p.layer || !isWorldChannelActive(mag.channel, world)) continue;
        const dx = mag.x - p.x;
        const dy = mag.y - p.y;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d < mag.fieldR && d > 1) {
          const edgeT = clamp((mag.fieldR - d) / (mag.fieldR * 0.28), 0, 1);
          const fade = edgeT * edgeT * (3 - 2 * edgeT);
          const prox = 0.55 + 0.45 * (1 - d / mag.fieldR);
          const acc = mag.strength * prox * fade * (mag.polarity ?? 1) * (grounded ? 0.9 : 0.55);
          ax += (dx / d) * acc;
          ay += (dy / d) * acc;
        }
      }
    }
    if (grounded) {
      for (const tt of level.turntables || []) {
        if ((tt.layer || 0) !== p.layer || !isWorldChannelActive(tt.channel, world)) continue;
        const dx = p.x - tt.x;
        const dy = p.y - tt.y;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d < (tt.r ?? 95) && d > 1) {
          const dir = tt.invertChannel && isWorldChannelActive(tt.invertChannel, world) ? -1 : 1;
          const omega = (tt.omega ?? 1.5) * dir;
          const resist = p.heavyOnly ? 0.15 : 1.0;
          const pull = 360 * (tt.strength ?? 1.0) * resist;
          ax += clamp((-omega * dy - p.vx) * 2.6 * resist, -pull, pull);
          ay += clamp((omega * dx - p.vy) * 2.6 * resist, -pull, pull);
        }
      }
    }

    p.vx += ax * SUB_DT;
    p.vy += ay * SUB_DT;

    // Surface friction
    if (grounded) {
      let drag = 1.02;
      let coulomb = 34;
      if (surf.type === 'ice') { drag = 0.08; coulomb = 4; }
      else if (surf.type === 'sand') { drag = 6.0; coulomb = 260; }
      else if (surf.type === 'slope') { drag = 0.85; coulomb = 24; }
      else if (surf.type === 'conveyor') { drag = 0.42; coulomb = 10; }
      const spd = hypot(p.vx, p.vy);
      if (spd > 1e-4) {
        const ns = Math.max(0, spd * Math.exp(-drag * SUB_DT) - coulomb * SUB_DT);
        p.vx *= ns / spd;
        p.vy *= ns / spd;
      }
    } else {
      const af = Math.exp(-0.2 * SUB_DT);
      p.vx *= af;
      p.vy *= af;
    }

    p.x += p.vx * SUB_DT;
    p.y += p.vy * SUB_DT;
    p.spinAngle += (hypot(p.vx, p.vy) * SUB_DT) / p.r;

    // Z integration + safe targetLayer transition
    if (p.z > 0 || p.vz !== 0) {
      p.vz -= GRAVITY * SUB_DT;
      p.z += p.vz * SUB_DT;
      if (p.pendingLayer !== null && (p.z >= TALL_HEIGHT * 0.85 || p.vz <= 0)) {
        p.layer = p.pendingLayer;
        p.pendingLayer = null;
      }
      if (p.z <= 0) {
        p.z = 0;
        const ls = getSurfaceAt(level, world, p.x, p.y, p.layer);
        if (ls.type === 'water' || ls.type === 'drum') {
          p.vz = 0;
        } else {
          p.drumBounces = 0;
          if (Math.abs(p.vz) > 55) {
            p.vz = Math.abs(p.vz) * (ls.type === 'sand' ? 0.1 : 0.28);
            p.vx *= ls.type === 'sand' ? 0.35 : 0.72;
            p.vy *= ls.type === 'sand' ? 0.35 : 0.72;
            if (p.vz < 40) p.vz = 0;
          } else {
            p.vz = 0;
          }
        }
      }
    }

    // Cracked Crates — fast pucks (>300px/s, or heavyOnly iron >180px/s) SMASH crates!
    for (let ci = 0; ci < (level.crates || []).length; ci++) {
      if (world.brokenCrates[ci]) continue;
      const cr = level.crates[ci];
      if ((cr.layer || 0) !== p.layer || p.z >= TALL_HEIGHT) continue;
      const hit = collideCircleRect(p.x, p.y, p.r, cr);
      if (hit) {
        const pSpd = hypot(p.vx, p.vy);
        if (pSpd > 300 || (p.heavyOnly && pSpd > 180)) {
          world.brokenCrates[ci] = true;
          p.vx *= 0.82;
          p.vy *= 0.82;
          events.push({ type: 'crate_smash', id: ci, x: cr.x + cr.w / 2, y: cr.y + cr.h / 2, byPuck: true, puckId: p.id, ballId: null });
          events.push({ type: 'puck_crate_smash', id: ci, puckId: p.id, x: cr.x + cr.w / 2, y: cr.y + cr.h / 2 });
        } else {
          p.x += hit.nx * hit.pen;
          p.y += hit.ny * hit.pen;
          const vn = p.vx * hit.nx + p.vy * hit.ny;
          if (vn < 0) {
            p.vx -= 1.75 * vn * hit.nx;
            p.vy -= 1.75 * vn * hit.ny;
          }
        }
      }
    }

    // Walls
    for (const w of level.walls || []) {
      if ((w.layer || 0) !== p.layer && w.layer !== 'both') continue;
      if (!isWorldChannelActive(w.channel, world)) continue;
      if (p.z >= (w.height === 'low' ? LOW_HEIGHT : TALL_HEIGHT)) continue;
      const hit = collideCircleRect(p.x, p.y, p.r, w);
      if (hit) {
        p.x += hit.nx * hit.pen;
        p.y += hit.ny * hit.pen;
        const vn = p.vx * hit.nx + p.vy * hit.ny;
        if (vn < 0) {
          const rest = w.restitution ?? 0.78;
          p.vx -= (1 + rest) * vn * hit.nx;
          p.vy -= (1 + rest) * vn * hit.ny;
        }
      }
    }

    // Moving Walls & Spinners
    for (let mi = 0; mi < (level.movers || []).length; mi++) {
      const mv = level.movers[mi];
      if ((mv.layer || 0) !== p.layer || !isWorldChannelActive(mv.channel, world)) continue;
      if (mv.kind === 'wall' && p.z < TALL_HEIGHT) {
        const pose = getMoverPose(mv, world.simTime);
        const hit = collideCircleRect(p.x, p.y, p.r, pose);
        if (hit) {
          p.x += hit.nx * hit.pen;
          p.y += hit.ny * hit.pen;
          const vn = (p.vx - pose.vx) * hit.nx + (p.vy - pose.vy) * hit.ny;
          if (vn < 0) {
            p.vx -= 1.8 * vn * hit.nx;
            p.vy -= 1.8 * vn * hit.ny;
          }
        }
      } else if (mv.kind === 'spinner' && p.z < (mv.height === 'low' ? LOW_HEIGHT : TALL_HEIGHT)) {
        const dir = mv.invertChannel && isWorldChannelActive(mv.invertChannel, world) ? -1 : 1;
        const omega = (mv.omega ?? 1.4) * dir;
        for (const seg of getSpinnerSegments(mv, mi, world)) {
          const hit = collideCircleCapsule(p.x, p.y, p.r, seg.x1, seg.y1, seg.x2, seg.y2, (mv.thickness ?? 14) * 0.5);
          if (hit) {
            p.x += hit.nx * hit.pen;
            p.y += hit.ny * hit.pen;
            const bvx = -omega * (hit.cy - mv.cy);
            const bvy = omega * (hit.cx - mv.cx);
            const vn = (p.vx - bvx) * hit.nx + (p.vy - bvy) * hit.ny;
            if (vn < 0) {
              p.vx -= 1.82 * vn * hit.nx;
              p.vy -= 1.82 * vn * hit.ny;
            }
          }
        }
      }
    }

    // One-Way Gates
    for (const ow of level.oneways || []) {
      if ((ow.layer || 0) !== p.layer || p.z >= TALL_HEIGHT) continue;
      const hit = collideCircleCapsule(p.x, p.y, p.r, ow.x1, ow.y1, ow.x2, ow.y2, 6);
      if (hit && (p.vx * ow.dirX + p.vy * ow.dirY) < 0) {
        p.x += hit.nx * hit.pen;
        p.y += hit.ny * hit.pen;
        const vn = p.vx * hit.nx + p.vy * hit.ny;
        if (vn < 0) {
          p.vx -= 1.8 * vn * hit.nx;
          p.vy -= 1.8 * vn * hit.ny;
        }
      }
    }

    // Angled Segments
    for (const s of level.segments || []) {
      if ((s.layer || 0) !== p.layer || !isWorldChannelActive(s.channel, world)) continue;
      if (p.z >= (s.height === 'low' ? LOW_HEIGHT : TALL_HEIGHT)) continue;
      const hit = collideCircleCapsule(p.x, p.y, p.r, s.x1, s.y1, s.x2, s.y2, (s.thickness ?? 14) * 0.5);
      if (hit) {
        p.x += hit.nx * hit.pen;
        p.y += hit.ny * hit.pen;
        const vn = p.vx * hit.nx + p.vy * hit.ny;
        if (vn < 0) {
          const rest = s.restitution ?? 0.84;
          p.vx -= (1 + rest) * vn * hit.nx;
          p.vy -= (1 + rest) * vn * hit.ny;
        }
      }
    }

    // Rotatable Brass Vanes
    for (let vi = 0; vi < (level.vanes || []).length; vi++) {
      const v = level.vanes[vi];
      if ((v.layer || 0) !== p.layer || p.z >= (v.height === 'low' ? LOW_HEIGHT : TALL_HEIGHT)) continue;
      const seg = getVaneSegment(v, world.gearStates);
      const hit = collideCircleCapsule(p.x, p.y, p.r, seg.x1, seg.y1, seg.x2, seg.y2, (v.thickness ?? 14) * 0.5);
      if (hit) {
        p.x += hit.nx * hit.pen;
        p.y += hit.ny * hit.pen;
        const vn = p.vx * hit.nx + p.vy * hit.ny;
        if (vn < 0) {
          p.vx -= (1 + (v.restitution ?? 0.86)) * vn * hit.nx;
          p.vy -= (1 + (v.restitution ?? 0.86)) * vn * hit.ny;
          if (v.rotatesOnHit && !p.vaneCooldowns[vi]) {
            p.vaneCooldowns[vi] = 0.25;
            flipGear(world, v.group ?? 0, events, v.cx, v.cy, null);
          }
        }
      }
    }

    // Magnet Cores
    for (const mag of level.magnets || []) {
      if ((mag.layer || 0) !== p.layer || p.z >= TALL_HEIGHT) continue;
      const hit = collideCircleCircle(p.x, p.y, p.r, mag.x, mag.y, mag.coreR);
      if (hit) {
        p.x += hit.nx * hit.pen;
        p.y += hit.ny * hit.pen;
        const vn = p.vx * hit.nx + p.vy * hit.ny;
        if (vn < 0) {
          p.vx -= 1.8 * vn * hit.nx;
          p.vy -= 1.8 * vn * hit.ny;
        }
      }
    }

    // Bumpers (spring / toggle / gear)
    for (let bi = 0; bi < (level.bumpers || []).length; bi++) {
      const b = level.bumpers[bi];
      if ((b.layer || 0) !== p.layer || p.z >= (b.height === 'low' ? LOW_HEIGHT : TALL_HEIGHT)) continue;
      const hit = collideCircleCircle(p.x, p.y, p.r, b.x, b.y, b.r);
      if (hit) {
        p.x += hit.nx * hit.pen;
        p.y += hit.ny * hit.pen;
        const vn = p.vx * hit.nx + p.vy * hit.ny;
        if (vn < 0) {
          if (b.kind === 'spring') {
            const outVn = Math.min(620, Math.max(b.strength ?? 380, -vn * 1.2));
            const tx = -hit.ny, ty = hit.nx;
            const vt = p.vx * tx + p.vy * ty;
            p.vx = tx * vt + hit.nx * outVn;
            p.vy = ty * vt + hit.ny * outVn;
            if (!p.bumperCooldowns[bi]) {
              p.bumperCooldowns[bi] = 0.1;
              events.push({ type: 'bumper', id: bi, kind: 'spring', x: b.x, y: b.y, combo: 1, ballId: null });
            }
          } else {
            p.vx -= (1 + (b.restitution ?? 0.86)) * vn * hit.nx;
            p.vy -= (1 + (b.restitution ?? 0.86)) * vn * hit.ny;
            if (!p.bumperCooldowns[bi]) {
              p.bumperCooldowns[bi] = 0.18;
              events.push({ type: 'bumper', id: bi, kind: b.kind, x: b.x, y: b.y, combo: 1, ballId: null });
              if (b.kind === 'toggle') flipToggle(world, events, b.x, b.y, null);
              else if (b.kind === 'gear') flipGear(world, b.gearGroup ?? 0, events, b.x, b.y, null);
            }
          }
        }
      }
    }

    // Musical Chime Locks!
    for (let ci = 0; ci < (level.chimes || []).length; ci++) {
      const ch = level.chimes[ci];
      if ((ch.layer || 0) !== p.layer || p.z >= (ch.height === 'low' ? LOW_HEIGHT : TALL_HEIGHT)) continue;
      const hit = collideCircleCircle(p.x, p.y, p.r, ch.x, ch.y, ch.r ?? 16);
      if (hit) {
        p.x += hit.nx * hit.pen;
        p.y += hit.ny * hit.pen;
        const vn = p.vx * hit.nx + p.vy * hit.ny;
        if (vn < 0) {
          p.vx -= 1.84 * vn * hit.nx;
          p.vy -= 1.84 * vn * hit.ny;
          if (!p.chimeCooldowns[ci]) {
            p.chimeCooldowns[ci] = 0.22;
            triggerChime(level, world, ci, ch, events, null, p.id);
          }
        }
      }
    }

    // Floor Pressure Plates (heavyOnly plates triggered by heavyOnly iron pucks!)
    if (p.z < 6) {
      for (let pli = 0; pli < (level.plates || []).length; pli++) {
        const pl = level.plates[pli];
        if ((pl.layer || 0) !== p.layer) continue;
        const inside = pointInRect(p.x, p.y, pl);
        if (inside && !p.plateInside[pli]) {
          p.plateInside[pli] = true;
          if (!pl.heavyOnly || p.heavyOnly) {
            if (pl.kind === 'toggle') flipToggle(world, events, pl.x + pl.w / 2, pl.y + pl.h / 2, null);
            else if (pl.kind === 'gear') flipGear(world, pl.gearGroup ?? 0, events, pl.x + pl.w / 2, pl.y + pl.h / 2, null);
          }
        } else if (!inside && p.plateInside[pli]) {
          p.plateInside[pli] = false;
        }
      }
    }

    // Bounce Drums & Lilypads for Pucks! (heavyOnly iron pucks stay grounded!)
    for (let di = 0; di < (level.drums || []).length; di++) {
      const dm = level.drums[di];
      if ((dm.layer || 0) !== p.layer || !isWorldChannelActive(dm.channel, world)) continue;
      const inside = hypot(p.x - dm.x, p.y - dm.y) <= (dm.r ?? 24) + p.r * 0.2;
      if (!inside || p.z > 14) {
        p.drumInside[di] = false;
      } else if (p.z <= 12 && p.vz <= 15 && !p.drumInside[di] && !p.drumCooldowns[di]) {
        if (p.heavyOnly) {
          p.vz = 0;
          p.z = 0;
          p.drumInside[di] = true;
          p.drumCooldowns[di] = 0.2;
          events.push({ type: 'drum_thud', id: di, x: dm.x, y: dm.y, kind: dm.kind || 'drum', ballId: null, puckId: p.id });
        } else if (p.drumBounces >= 3 && hypot(p.vx, p.vy) < 65) {
          p.vz = 0;
          p.z = 0;
          p.vx *= 0.5;
          p.vy *= 0.5;
          p.drumInside[di] = true;
        } else {
          p.vz = (dm.vz ?? 370) * 0.96;
          p.z = Math.max(p.z, 2);
          const spd = hypot(p.vx, p.vy);
          if (spd > 1) {
            const ns = Math.min(720, spd * (dm.boost ?? 1.04));
            p.vx = (p.vx / spd) * ns;
            p.vy = (p.vy / spd) * ns;
          }
          if (dm.targetLayer !== undefined && dm.targetLayer !== p.layer) {
            p.pendingLayer = dm.targetLayer;
          }
          p.drumBounces += 1;
          p.drumCooldowns[di] = 0.14;
          events.push({ type: 'drum_bounce', id: di, x: dm.x, y: dm.y, kind: dm.kind || 'drum', skipCount: p.drumBounces, targetLayer: dm.targetLayer ?? null, ballId: null, puckId: p.id });
        }
      }
    }

    // Warp Pipes for Pucks! (Cannons stay strictly ball-only!)
    if (p.pipeCooldown <= 0 && p.z < 12) {
      const pipes = level.pipes || [];
      for (const pipe of pipes) {
        if (pipe.mode === 'out' || (pipe.layer || 0) !== p.layer) continue;
        if (hypot(p.x - pipe.x, p.y - pipe.y) < pipe.r + 4) {
          const target = pipes.find(tp => tp.id === pipe.targetId);
          if (target) {
            const inSpd = hypot(p.vx, p.vy);
            const outSpd = Math.min(720, Math.max(target.minExitSpeed ?? 145, inSpd * (target.exitBoost ?? pipe.exitBoost ?? 1.0)));
            const exitAng = target.exitAngle ?? 0;
            const outDist = target.r + p.r + 4;
            events.push({ type: 'pipe', fromX: pipe.x, fromY: pipe.y, toX: target.x, toY: target.y, color: pipe.color || '#f5b83d', ballId: null, puckId: p.id });
            p.x = target.x + Math.cos(exitAng) * outDist;
            p.y = target.y + Math.sin(exitAng) * outDist;
            p.layer = target.layer ?? 0;
            p.pendingLayer = null;
            p.z = 0;
            p.vz = 0;
            p.vx = Math.cos(exitAng) * outSpd;
            p.vy = Math.sin(exitAng) * outSpd;
            p.pipeCooldown = 0.28;
            break;
          }
        }
      }
    }

    // Water Check (Layer 1 drops onto Layer 0 ground if present, else respawns to home brass pedestal!)
    if (p.z <= 0.1) {
      const nowSurf = getSurfaceAt(level, world, p.x, p.y, p.layer);
      if (nowSurf.type === 'water') {
        if (p.layer === 1 && getSurfaceAt(level, world, p.x, p.y, 0).type !== 'water') {
          p.layer = 0;
          p.z = 16;
          p.vz = -40;
          continue;
        }
        respawnPuck(p, events, 'water');
        continue;
      }
    }

    // Clean Stop Detection
    const curSpd = hypot(p.vx, p.vy);
    const forceMag = hypot(ax, ay);
    if (p.z <= 0.05 && Math.abs(p.vz) < 1 && curSpd < 10 && forceMag < 48 && surf.type !== 'conveyor') {
      p.vx = 0;
      p.vy = 0;
      p.vz = 0;
      p.z = 0;
      p.moving = false;
      p.onConveyor = false;
      events.push({ type: 'puck_settle', id: p.id, x: p.x, y: p.y, layer: p.layer });
      continue;
    }

    if (p.shotTime > 16 && surf.type !== 'conveyor') {
      p.vx *= 0.9;
      p.vy *= 0.9;
      if (curSpd < 18) {
        p.vx = 0;
        p.vy = 0;
        p.moving = false;
        p.onConveyor = false;
        events.push({ type: 'puck_settle', id: p.id, x: p.x, y: p.y, layer: p.layer });
      }
    }
  }
}

/**
 * Step the full multi-ball physics world by one fixed frame (1/60s) at 480Hz sub-stepping.
 */
export function stepPhysics(level, world, isPreview = false) {
  const events = [];

  for (let sub = 0; sub < SUBSTEPS; sub++) {
    world.simTime += SUB_DT;

    // Advance continuously rotating Windmill Spinners (smoothly supports CW<->CCW invertChannel!)
    for (let i = 0; i < (level.movers || []).length; i++) {
      const mv = level.movers[i];
      if (mv.kind !== 'spinner') continue;
      if (!isWorldChannelActive(mv.channel, world)) continue;
      const dir = mv.invertChannel && isWorldChannelActive(mv.invertChannel, world) ? -1 : 1;
      world.spinnerAngles[i] = (world.spinnerAngles[i] ?? (mv.phase ?? 0)) + (mv.omega ?? 1.4) * dir * SUB_DT;
    }

    // Evaluate Hold-Down Weighted Plates (active while ANY grounded ball OR push-puck rests on them!)
    if (level.holdPlates && level.holdPlates.length) {
      const nextHold = {};
      for (const hp of level.holdPlates) {
        const ch = hp.channel || 'emerald';
        for (const b of world.balls) {
          if (b.inWater || b.inCup || b.ghost) continue;
          if ((b.layer || 0) !== (hp.layer || 0)) continue;
          if (hp.heavyOnly && b.activePower !== 'heavy') continue;
          if (b.z < 8 && pointInRect(b.x, b.y, hp)) {
            nextHold[ch] = true;
            break;
          }
        }
        if (!nextHold[ch] && world.pucks) {
          for (const p of world.pucks) {
            if ((p.layer || 0) !== (hp.layer || 0)) continue;
            if (hp.heavyOnly && !p.heavyOnly) continue;
            if (p.z < 8 && pointInRect(p.x, p.y, hp)) {
              nextHold[ch] = true;
              break;
            }
          }
        }
      }
      const checkedCh = new Set();
      for (const hp of level.holdPlates) {
        const ch = hp.channel || 'emerald';
        if (checkedCh.has(ch)) continue;
        checkedCh.add(ch);
        const prev = !!(world.holdActive && world.holdActive[ch]);
        const cur = !!nextHold[ch];
        if (prev !== cur && !isPreview) {
          events.push({ type: 'hold_change', channel: ch, active: cur, x: hp.x + hp.w / 2, y: hp.y + hp.h / 2 });
        }
      }
      world.holdActive = nextHold;
    }

    // Step each ball
    for (let bi = 0; bi < world.balls.length; bi++) {
      const ball = world.balls[bi];

      if (ball.exprTimer > 0) {
        ball.exprTimer = Math.max(0, ball.exprTimer - SUB_DT);
        if (ball.exprTimer === 0 && !ball.inCup) ball.expression = 'happy';
      }

      if (ball.inCup) {
        ball.cupProgress = Math.min(1, ball.cupProgress + SUB_DT * 3.4);
        ball.x += (level.cup.x - ball.x) * (1 - Math.exp(-16 * SUB_DT));
        ball.y += (level.cup.y - ball.y) * (1 - Math.exp(-16 * SUB_DT));
        ball.z = Math.max(0, ball.z * Math.exp(-18 * SUB_DT));
        ball.expression = 'win';
        continue;
      }

      if (ball.inWater) {
        ball.waterTimer -= SUB_DT;
        if (ball.waterTimer <= 0) {
          const snap = ball.lastSafeSnap;
          // In single-player, restore full world mechanisms too; in multiplayer, only restore ball!
          const owners = new Set(world.balls.filter(b => !b.ghost).map(b => b.ownerId || b.id));
          const restoreWorld = owners.size === 1;
          if (snap) {
            restoreBallSnapshot(world, ball, snap, restoreWorld);
          } else {
            ball.x = level.tee.x;
            ball.y = level.tee.y;
            ball.inWater = false;
            ball.moving = false;
          }
          events.push({ type: 'respawn', x: ball.x, y: ball.y, ballId: ball.id });
        }
        continue;
      }

      // Ball riding inside a sweeping cannon!
      if (ball.inCannon !== null && ball.inCannon !== undefined) {
        const c = (level.cannons || [])[ball.inCannon];
        if (c) {
          ball.x = c.x;
          ball.y = c.y;
          ball.z = 10;
          ball.lookAngle = getCannonAngle(c, world.simTime);
        }
        continue;
      }

      // Stationary ball resting or honey-stuck on a Moving Platform rides along smoothly!
      if (!ball.moving) {
        let ridingMover = false;
        if (ball.stuckToMover !== null && ball.stuckToMover !== undefined) {
          const mv = (level.movers || [])[ball.stuckToMover.idx];
          if (mv && mv.kind !== 'spinner' && isWorldChannelActive(mv.channel, world)) {
            const pose = getMoverPose(mv, world.simTime);
            ball.x = pose.x + ball.stuckToMover.ox;
            ball.y = pose.y + ball.stuckToMover.oy;
            ridingMover = true;
          }
        } else {
          // Check if resting on a moving ferry platform even without sticky!
          const restSurf = getSurfaceAt(level, world, ball.x, ball.y, ball.layer);
          if (restSurf.type === 'mover') {
            ball.x += restSurf.pose.vx * SUB_DT;
            ball.y += restSurf.pose.vy * SUB_DT;
            ridingMover = true;
          }
          // If an active spinning windmill blade sweeps a stationary in-play ball, bat it cleanly!
          if (!ball.ghost && ball.strokes > 0) {
            for (let mi = 0; mi < (level.movers || []).length; mi++) {
              const mv = level.movers[mi];
              if (mv.kind !== 'spinner') continue;
              if ((mv.layer || 0) !== ball.layer || !isWorldChannelActive(mv.channel, world)) continue;
              const dir = mv.invertChannel && isWorldChannelActive(mv.invertChannel, world) ? -1 : 1;
              const omega = (mv.omega ?? 1.4) * dir;
              for (const seg of getSpinnerSegments(mv, mi, world)) {
                const hit = collideCircleCapsule(ball.x, ball.y, BALL_RADIUS, seg.x1, seg.y1, seg.x2, seg.y2, (mv.thickness ?? 14) * 0.5);
                if (hit) {
                  const bvx = -omega * (hit.cy - mv.cy);
                  const bvy = omega * (hit.cx - mv.cx);
                  ball.x += hit.nx * hit.pen;
                  ball.y += hit.ny * hit.pen;
                  ball.vx = clamp(bvx * 1.4 + hit.nx * 70, -480, 480);
                  ball.vy = clamp(bvy * 1.4 + hit.ny * 70, -480, 480);
                  ball.moving = true;
                  ball.stuckToMover = null;
                  ball.shotTime = 0;
                  events.push({ type: 'wall', x: hit.cx, y: hit.cy, speed: hypot(ball.vx, ball.vy), material: 'wood', ballId: ball.id });
                  break;
                }
              }
              if (ball.moving) break;
            }
          }
        }
        // Riding a moving ferry through a Star Coin or Pickup collects it cleanly!
        if (ridingMover && !isPreview && !ball.ghost) {
          for (let i = 0; i < (level.pickups || []).length; i++) {
            if (world.collectedPickups[i]) continue;
            const pk = level.pickups[i];
            if ((pk.layer || 0) !== ball.layer) continue;
            if (hypot(ball.x - pk.x, ball.y - pk.y) < BALL_RADIUS + 14) {
              world.collectedPickups[i] = true;
              const owner = ball.ownerId || ball.id;
              for (const tb of world.balls) {
                if ((tb.ownerId || tb.id) === owner) {
                  if (pk.kind === 'sticky') tb.charges.sticky += 1;
                  else if (pk.kind === 'heavy') tb.charges.heavy += 1;
                }
              }
              events.push({ type: 'pickup', kind: pk.kind, x: pk.x, y: pk.y, ballId: ball.id });
            }
          }
          for (let i = 0; i < (level.coins || []).length; i++) {
            if (world.collectedCoins[i]) continue;
            const cn = level.coins[i];
            if ((cn.layer || 0) !== ball.layer) continue;
            if (hypot(ball.x - cn.x, ball.y - cn.y) < BALL_RADIUS + 14) {
              world.collectedCoins[i] = ball.id;
              ball.coinsCollected += 1;
              events.push({ type: 'coin', x: cn.x, y: cn.y, ballId: ball.id });
            }
          }
        }
        if (!ball.moving) continue;
      }

      // Ball is actively moving!
      ball.shotTime += SUB_DT;
      if (ball.pipeCooldown > 0) ball.pipeCooldown = Math.max(0, ball.pipeCooldown - SUB_DT);
      if (ball.lipOutCooldown > 0) ball.lipOutCooldown = Math.max(0, ball.lipOutCooldown - SUB_DT);
      if (ball.prismCooldown > 0) ball.prismCooldown = Math.max(0, ball.prismCooldown - SUB_DT);
      for (const map of [ball.bumperCooldowns, ball.vaneCooldowns, ball.drumCooldowns, ball.chimeCooldowns]) {
        if (!map) continue;
        for (const k of Object.keys(map)) {
          map[k] -= SUB_DT;
          if (map[k] <= 0) delete map[k];
        }
      }

      const grounded = ball.z <= 0.05 && Math.abs(ball.vz) < 2;
      const isHeavy = ball.activePower === 'heavy';
      const isSticky = ball.activePower === 'sticky';
      const surf = getSurfaceAt(level, world, ball.x, ball.y, ball.layer);

      // Overpass Elevation Layer Transitions (Ramps connecting Layer 0 <-> Layer 1!)
      if (grounded) {
        for (const tr of level.layerTransitions || []) {
          if (tr.channel && !isWorldChannelActive(tr.channel, world)) continue;
          if (pointInShape(ball.x, ball.y, tr)) {
            const dot = ball.vx * tr.toUpperDirX + ball.vy * tr.toUpperDirY;
            if (dot > 4 && ball.layer === 0) ball.layer = 1;
            else if (dot < -4 && ball.layer === 1) ball.layer = 0;
          }
        }
      }

      // 1. External Field Forces: Slopes, Ramps, Conveyors, Turntables, Wind Fans, Magnet Coils
      let ax = 0;
      let ay = 0;

      if (grounded && surf.type === 'slope') {
        const heavyBoost = isHeavy ? 1.55 : 1.0;
        ax += (surf.obj.fx || 0) * heavyBoost;
        ay += (surf.obj.fy || 0) * heavyBoost;
      }
      if (grounded && surf.type === 'ramp' && (surf.obj.fx || surf.obj.fy)) {
        const heavyBoost = isHeavy ? 1.4 : 1.0;
        ax += (surf.obj.fx || 0) * heavyBoost;
        ay += (surf.obj.fy || 0) * heavyBoost;
      }

      // Moving platform carries grounded ball smoothly (and STICKY clamps cleanly onto ferry decks!)
      if (grounded && surf.type === 'mover') {
        ball.x += surf.pose.vx * SUB_DT;
        ball.y += surf.pose.vy * SUB_DT;
        if (isSticky && ball.originMoverIdx !== surf.idx) {
          const pose = surf.pose;
          const inX = Math.min(ball.x - pose.x, pose.x + pose.w - ball.x);
          const inY = Math.min(ball.y - pose.y, pose.y + pose.h - ball.y);
          const sweetX = Math.min(36, pose.w * 0.3);
          const sweetY = Math.min(26, pose.h * 0.25);
          const onSweetSpot = inX >= sweetX && inY >= sweetY;
          const nextX = ball.x + (ball.vx - pose.vx) * SUB_DT * 4;
          const nextY = ball.y + (ball.vy - pose.vy) * SUB_DT * 4;
          const leavingFerry = !pointInRect(nextX, nextY, pose) && !level.floors.some(f => (f.layer || 0) === ball.layer && pointInShape(nextX, nextY, f));
          if (onSweetSpot || (leavingFerry && inX > 6 && inY > 6)) {
            ball.x = clamp(ball.x, pose.x + 14, pose.x + pose.w - 14);
            ball.y = clamp(ball.y, pose.y + 14, pose.y + pose.h - 14);
            applyStickyStop(ball, events, ball.x, ball.y, { idx: surf.idx, ox: ball.x - pose.x, oy: ball.y - pose.y });
            continue;
          }
        }
      }

      // Conveyor Belts (reversible via invertChannel!)
      if (grounded && surf.type === 'conveyor') {
        const cv = surf.obj;
        const flip = cv.invertChannel && isWorldChannelActive(cv.invertChannel, world) ? -1 : 1;
        const spd = cv.speed ?? 175;
        const pull = cv.pull ?? 380;
        const tx = cv.dirX * flip * spd;
        const ty = cv.dirY * flip * spd;
        // Gently accelerate velocity toward belt velocity!
        ax += clamp((tx - ball.vx) * 2.8, -pull, pull);
        ay += clamp((ty - ball.vy) * 2.8, -pull, pull);
      }

      // Clockwork Turntables (tangential swirl on moving balls; HEAVY resists, CHIP hops over!)
      if (grounded) {
        for (const tt of level.turntables || []) {
          if ((tt.layer || 0) !== ball.layer) continue;
          if (!isWorldChannelActive(tt.channel, world)) continue;
          const dx = ball.x - tt.x;
          const dy = ball.y - tt.y;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < (tt.r ?? 95) && d > 1) {
            const dir = tt.invertChannel && isWorldChannelActive(tt.invertChannel, world) ? -1 : 1;
            const omega = (tt.omega ?? 1.5) * dir;
            const tvx = -omega * dy;
            const tvy = omega * dx;
            const resist = isHeavy ? 0.15 : 1.0;
            const pull = 360 * (tt.strength ?? 1.0) * resist;
            ax += clamp((tvx - ball.vx) * 2.6 * resist, -pull, pull);
            ay += clamp((tvy - ball.vy) * 2.6 * resist, -pull, pull);
          }
        }
      }

      // Windmill Fans (HEAVY iron balls ignore wind!)
      if (!isHeavy) {
        for (const fan of level.fans || []) {
          if ((fan.layer || 0) !== ball.layer) continue;
          if (!isWorldChannelActive(fan.channel, world)) continue;
          if (pointInRect(ball.x, ball.y, fan)) {
            const airScale = grounded ? 1.0 : 0.55;
            ax += fan.dirX * fan.strength * airScale;
            ay += fan.dirY * fan.strength * airScale;
          }
        }
      }

      // Magnet Coils (HEAVY iron balls are immune to magnetic pull!)
      if (!isHeavy) {
        for (const mag of level.magnets || []) {
          if ((mag.layer || 0) !== ball.layer) continue;
          if (!isWorldChannelActive(mag.channel, world)) continue;
          const dx = mag.x - ball.x;
          const dy = mag.y - ball.y;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < mag.fieldR && d > 1) {
            const edgeT = clamp((mag.fieldR - d) / (mag.fieldR * 0.28), 0, 1);
            const fade = edgeT * edgeT * (3 - 2 * edgeT);
            const prox = 0.55 + 0.45 * (1 - d / mag.fieldR);
            const pol = mag.polarity ?? 1;
            const airScale = grounded ? 1.0 : 0.65;
            const magAccel = mag.strength * prox * fade * pol * airScale;
            ax += (dx / d) * magAccel;
            ay += (dy / d) * magAccel;
          }
        }
      }

      ball.vx += ax * SUB_DT;
      ball.vy += ay * SUB_DT;

      // 2. Surface Friction
      if (grounded) {
        let drag = 0.86;
        let coulomb = 29;
        if (surf.type === 'ice') {
          drag = 0.08;
          coulomb = 4;
        } else if (surf.type === 'sand') {
          drag = 5.4;
          coulomb = 240;
        } else if (surf.type === 'slope') {
          drag = 0.78;
          coulomb = 22;
        } else if (surf.type === 'bridge' || surf.type === 'overpass' || surf.type === 'mover' || surf.type === 'ramp' || surf.type === 'drum') {
          drag = 0.84;
          coulomb = 28;
        } else if (surf.type === 'conveyor') {
          drag = 0.45;
          coulomb = 12;
        }
        if (isHeavy) {
          drag *= 0.88;
          coulomb *= 0.9;
        }
        const spd = hypot(ball.vx, ball.vy);
        if (spd > 1e-4) {
          let newSpd = spd * Math.exp(-drag * SUB_DT) - coulomb * SUB_DT;
          if (newSpd < 0) newSpd = 0;
          const ratio = newSpd / spd;
          ball.vx *= ratio;
          ball.vy *= ratio;
        }
      } else {
        const airFactor = Math.exp(-0.2 * SUB_DT);
        ball.vx *= airFactor;
        ball.vy *= airFactor;
      }

      // 3. Integrate XY & Z
      ball.x += ball.vx * SUB_DT;
      ball.y += ball.vy * SUB_DT;
      const stepSpeed = hypot(ball.vx, ball.vy);
      if (stepSpeed > 15) ball.lookAngle = Math.atan2(ball.vy, ball.vx);
      ball.spinAngle += (stepSpeed * SUB_DT) / BALL_RADIUS;

      if (ball.z > 0 || ball.vz !== 0) {
        ball.vz -= GRAVITY * SUB_DT;
        ball.z += ball.vz * SUB_DT;
        // Safe Layer 0 -> Layer 1 elevation swap once airborne high enough to clear walls!
        if (ball.pendingLayer !== null && ball.pendingLayer !== undefined && (ball.z >= TALL_HEIGHT * 0.85 || ball.vz <= 0)) {
          ball.layer = ball.pendingLayer;
          ball.pendingLayer = null;
        }
        if (ball.z <= 0) {
          ball.z = 0;
          const landSurf = getSurfaceAt(level, world, ball.x, ball.y, ball.layer);
          if (landSurf.type === 'water' || landSurf.type === 'drum') {
            // Preserve full XY velocity on Bounce Drums so stone-skipping chains stay crisp!
            ball.vz = 0;
          } else {
            ball.drumSkipCount = 0;
            ball.drumBounces = 0;
            if (Math.abs(ball.vz) > 48) {
              const bounciness = landSurf.type === 'sand' ? 0.14 : landSurf.type === 'ice' ? 0.46 : 0.36;
              const horizDamp = landSurf.type === 'sand' ? 0.4 : landSurf.type === 'ice' ? 0.86 : 0.72;
              const impactVz = Math.abs(ball.vz);
              ball.vz = impactVz * bounciness;
              ball.vx *= horizDamp;
              ball.vy *= horizDamp;
              events.push({ type: 'land', x: ball.x, y: ball.y, strength: impactVz, surface: landSurf.type, ballId: ball.id });
              if (ball.vz < 40) ball.vz = 0;
            } else {
              ball.vz = 0;
            }
          }
        }
      }

      // 4. Breakable Cracked Crates! (HEAVY smashes them permanently!)
      let stuckNow = false;
      for (let i = 0; i < (level.crates || []).length; i++) {
        if (world.brokenCrates[i]) continue;
        const cr = level.crates[i];
        if ((cr.layer || 0) !== ball.layer) continue;
        if (ball.z >= TALL_HEIGHT) continue;

        const hit = collideCircleRect(ball.x, ball.y, BALL_RADIUS, cr);
        if (hit) {
          if (isHeavy) {
            // SMASH!! Ball keeps plowing through with slight heavy crunch!
            world.brokenCrates[i] = true;
            ball.vx *= 0.84;
            ball.vy *= 0.84;
            events.push({ type: 'crate_smash', id: i, x: cr.x + cr.w / 2, y: cr.y + cr.h / 2, ballId: ball.id });
          } else {
            ball.x += hit.nx * hit.pen;
            ball.y += hit.ny * hit.pen;
            if (isSticky) {
              applyStickyStop(ball, events, hit.cx, hit.cy);
              stuckNow = true;
              break;
            }
            const vn = ball.vx * hit.nx + ball.vy * hit.ny;
            if (vn < 0) {
              ball.vx -= 1.78 * vn * hit.nx;
              ball.vy -= 1.78 * vn * hit.ny;
              if (-vn > 45) ball.bankCount += 1;
              if (-vn > 30) events.push({ type: 'wall', x: hit.cx, y: hit.cy, speed: -vn, material: 'wood', ballId: ball.id });
            }
          }
        }
      }
      if (stuckNow) continue;

      // 5. Rect Walls (including Toggle / Hold / Chime Gates & Overpass Side Rails!)
      for (let i = 0; i < (level.walls || []).length; i++) {
        const w = level.walls[i];
        if ((w.layer || 0) !== ball.layer && w.layer !== 'both') continue;
        if (!isWorldChannelActive(w.channel, world)) continue;
        const obsH = w.height === 'low' ? LOW_HEIGHT : TALL_HEIGHT;
        if (ball.z >= obsH) continue;

        const hit = collideCircleRect(ball.x, ball.y, BALL_RADIUS, w);
        if (hit) {
          ball.x += hit.nx * hit.pen;
          ball.y += hit.ny * hit.pen;
          if (isSticky && w.height !== 'low') {
            applyStickyStop(ball, events, hit.cx, hit.cy);
            stuckNow = true;
            break;
          }
          const vn = ball.vx * hit.nx + ball.vy * hit.ny;
          if (vn < 0) {
            const rest = w.restitution ?? (w.material === 'stone' ? 0.78 : 0.82);
            ball.vx -= (1 + rest) * vn * hit.nx;
            ball.vy -= (1 + rest) * vn * hit.ny;
            if (-vn > 45) ball.bankCount += 1;
            if (-vn > 35) events.push({ type: 'wall', x: hit.cx, y: hit.cy, speed: -vn, material: w.material || 'wood', ballId: ball.id });
          }
        }
      }
      if (stuckNow) continue;

      // 6. Moving Sliding Walls (kind === 'wall') & Spinning Windmill Arms (kind === 'spinner')
      for (let i = 0; i < (level.movers || []).length; i++) {
        const mv = level.movers[i];
        if ((mv.layer || 0) !== ball.layer) continue;
        if (!isWorldChannelActive(mv.channel, world)) continue;
        if (mv.kind === 'wall') {
          if (ball.z >= TALL_HEIGHT) continue;
          const pose = getMoverPose(mv, world.simTime);
          const hit = collideCircleRect(ball.x, ball.y, BALL_RADIUS, pose);
          if (hit) {
            ball.x += hit.nx * hit.pen;
            ball.y += hit.ny * hit.pen;
            if (isSticky) {
              applyStickyStop(ball, events, hit.cx, hit.cy, { idx: i, ox: ball.x - pose.x, oy: ball.y - pose.y });
              stuckNow = true;
              break;
            }
            const relVx = ball.vx - pose.vx;
            const relVy = ball.vy - pose.vy;
            const vn = relVx * hit.nx + relVy * hit.ny;
            if (vn < 0) {
              ball.vx -= 1.82 * vn * hit.nx;
              ball.vy -= 1.82 * vn * hit.ny;
              if (-vn > 45) ball.bankCount += 1;
              if (-vn > 30) events.push({ type: 'wall', x: hit.cx, y: hit.cy, speed: -vn, material: 'wood', ballId: ball.id });
            }
          }
        } else if (mv.kind === 'spinner') {
          const obsH = mv.height === 'low' ? LOW_HEIGHT : TALL_HEIGHT;
          if (ball.z >= obsH) continue;
          const dir = mv.invertChannel && isWorldChannelActive(mv.invertChannel, world) ? -1 : 1;
          const omega = (mv.omega ?? 1.4) * dir;
          for (const seg of getSpinnerSegments(mv, i, world)) {
            const hit = collideCircleCapsule(ball.x, ball.y, BALL_RADIUS, seg.x1, seg.y1, seg.x2, seg.y2, (mv.thickness ?? 14) * 0.5);
            if (hit) {
              ball.x += hit.nx * hit.pen;
              ball.y += hit.ny * hit.pen;
              const bvx = -omega * (hit.cy - mv.cy);
              const bvy = omega * (hit.cx - mv.cx);
              const relVx = ball.vx - bvx;
              const relVy = ball.vy - bvy;
              const vn = relVx * hit.nx + relVy * hit.ny;
              if (vn < 0) {
                const rest = mv.restitution ?? 0.85;
                ball.vx -= (1 + rest) * vn * hit.nx;
                ball.vy -= (1 + rest) * vn * hit.ny;
                const spd = hypot(ball.vx, ball.vy);
                if (spd > 760) {
                  ball.vx = (ball.vx / spd) * 760;
                  ball.vy = (ball.vy / spd) * 760;
                }
                if (-vn > 45) ball.bankCount += 1;
                if (-vn > 30) events.push({ type: 'wall', x: hit.cx, y: hit.cy, speed: -vn, material: 'wood', ballId: ball.id });
              }
            }
          }
        }
      }
      if (stuckNow) continue;

      // 7. One-Way Saloon Gates!
      for (const ow of level.oneways || []) {
        if ((ow.layer || 0) !== ball.layer) continue;
        if (ball.z >= TALL_HEIGHT) continue;
        const hit = collideCircleCapsule(ball.x, ball.y, BALL_RADIUS, ow.x1, ow.y1, ow.x2, ow.y2, 6);
        if (hit) {
          // Allow passing if ball is moving in the allowed direction (dirX, dirY)
          const passDot = ball.vx * ow.dirX + ball.vy * ow.dirY;
          if (passDot < 0) {
            ball.x += hit.nx * hit.pen;
            ball.y += hit.ny * hit.pen;
            const vn = ball.vx * hit.nx + ball.vy * hit.ny;
            if (vn < 0) {
              ball.vx -= 1.82 * vn * hit.nx;
              ball.vy -= 1.82 * vn * hit.ny;
              if (-vn > 45) ball.bankCount += 1;
              if (-vn > 30) events.push({ type: 'wall', x: hit.cx, y: hit.cy, speed: -vn, material: 'wood', ballId: ball.id });
            }
          }
        }
      }

      // 8. Angled Segments (45° Cushions / Brass Deflectors)
      for (const s of level.segments || []) {
        if ((s.layer || 0) !== ball.layer) continue;
        if (!isWorldChannelActive(s.channel, world)) continue;
        const obsH = s.height === 'low' ? LOW_HEIGHT : TALL_HEIGHT;
        if (ball.z >= obsH) continue;

        const hit = collideCircleCapsule(ball.x, ball.y, BALL_RADIUS, s.x1, s.y1, s.x2, s.y2, (s.thickness ?? 14) * 0.5);
        if (hit) {
          ball.x += hit.nx * hit.pen;
          ball.y += hit.ny * hit.pen;
          if (isSticky && s.height !== 'low') {
            applyStickyStop(ball, events, hit.cx, hit.cy);
            stuckNow = true;
            break;
          }
          const vn = ball.vx * hit.nx + ball.vy * hit.ny;
          if (vn < 0) {
            const rest = s.restitution ?? 0.86;
            ball.vx -= (1 + rest) * vn * hit.nx;
            ball.vy -= (1 + rest) * vn * hit.ny;
            if (-vn > 45) ball.bankCount += 1;
            if (-vn > 35) events.push({ type: 'wall', x: hit.cx, y: hit.cy, speed: -vn, material: s.material || 'wood', ballId: ball.id });
          }
        }
      }
      if (stuckNow) continue;

      // 9. Rotatable Brass Vanes
      for (let i = 0; i < (level.vanes || []).length; i++) {
        const v = level.vanes[i];
        if ((v.layer || 0) !== ball.layer) continue;
        const obsH = v.height === 'low' ? LOW_HEIGHT : TALL_HEIGHT;
        if (ball.z >= obsH) continue;

        const seg = getVaneSegment(v, world.gearStates);
        const hit = collideCircleCapsule(ball.x, ball.y, BALL_RADIUS, seg.x1, seg.y1, seg.x2, seg.y2, (v.thickness ?? 14) * 0.5);
        if (hit) {
          ball.x += hit.nx * hit.pen;
          ball.y += hit.ny * hit.pen;
          const vn = ball.vx * hit.nx + ball.vy * hit.ny;
          if (vn < 0) {
            const rest = v.restitution ?? 0.88;
            ball.vx -= (1 + rest) * vn * hit.nx;
            ball.vy -= (1 + rest) * vn * hit.ny;
            if (-vn > 45) ball.bankCount += 1;
            if (-vn > 30) events.push({ type: 'vane', id: i, x: hit.cx, y: hit.cy, speed: -vn, ballId: ball.id });
            if (v.rotatesOnHit && !ball.vaneCooldowns[i]) {
              ball.vaneCooldowns[i] = 0.25;
              flipGear(world, v.group ?? 0, events, v.cx, v.cy, ball.id);
            }
          }
        }
      }

      // 10. Magnet Core Posts
      for (const mag of level.magnets || []) {
        if ((mag.layer || 0) !== ball.layer) continue;
        if (ball.z >= TALL_HEIGHT) continue;
        const hit = collideCircleCircle(ball.x, ball.y, BALL_RADIUS, mag.x, mag.y, mag.coreR);
        if (hit) {
          ball.x += hit.nx * hit.pen;
          ball.y += hit.ny * hit.pen;
          if (isSticky) {
            applyStickyStop(ball, events, hit.cx, hit.cy);
            stuckNow = true;
            break;
          }
          const vn = ball.vx * hit.nx + ball.vy * hit.ny;
          if (vn < 0) {
            ball.vx -= 1.82 * vn * hit.nx;
            ball.vy -= 1.82 * vn * hit.ny;
            if (-vn > 45) ball.bankCount += 1;
            if (-vn > 30) events.push({ type: 'magnet_bump', x: hit.cx, y: hit.cy, speed: -vn, ballId: ball.id });
          }
        }
      }
      if (stuckNow) continue;

      // 11. Bumpers (spring / toggle / gear)
      for (let i = 0; i < (level.bumpers || []).length; i++) {
        const b = level.bumpers[i];
        if ((b.layer || 0) !== ball.layer) continue;
        const obsH = b.height === 'low' ? LOW_HEIGHT : TALL_HEIGHT;
        if (ball.z >= obsH) continue;

        const hit = collideCircleCircle(ball.x, ball.y, BALL_RADIUS, b.x, b.y, b.r);
        if (hit) {
          ball.x += hit.nx * hit.pen;
          ball.y += hit.ny * hit.pen;
          const vn = ball.vx * hit.nx + ball.vy * hit.ny;
          if (vn < 0) {
            if (-vn > 45) ball.bankCount += 1;
            if (b.kind === 'spring') {
              const minOut = b.strength ?? 400;
              const outVn = Math.min(660, Math.max(minOut, -vn * 1.24));
              const tx = -hit.ny;
              const ty = hit.nx;
              const vt = ball.vx * tx + ball.vy * ty;
              ball.vx = tx * vt + hit.nx * outVn;
              ball.vy = ty * vt + hit.ny * outVn;
              ball.expression = 'dizzy';
              ball.exprTimer = 0.55;
              if (!ball.bumperCooldowns[i]) {
                ball.bumperCooldowns[i] = 0.08;
                ball.comboHits += 1;
                events.push({ type: 'bumper', id: i, kind: 'spring', x: b.x, y: b.y, combo: ball.comboHits, ballId: ball.id });
              }
            } else {
              const rest = b.restitution ?? 0.88;
              ball.vx -= (1 + rest) * vn * hit.nx;
              ball.vy -= (1 + rest) * vn * hit.ny;
              if (!ball.bumperCooldowns[i]) {
                ball.bumperCooldowns[i] = 0.18;
                ball.comboHits += 1;
                events.push({ type: 'bumper', id: i, kind: b.kind, x: b.x, y: b.y, combo: ball.comboHits, ballId: ball.id });
                if (b.kind === 'toggle') flipToggle(world, events, b.x, b.y, ball.id);
                else if (b.kind === 'gear') flipGear(world, b.gearGroup ?? 0, events, b.x, b.y, ball.id);
              }
            }
          }
        }
      }

      // 11b. Musical Chime Locks (Untimed N-of-N harmonic bells + decorative chimes!)
      for (let i = 0; i < (level.chimes || []).length; i++) {
        const ch = level.chimes[i];
        if ((ch.layer || 0) !== ball.layer) continue;
        const obsH = ch.height === 'low' ? LOW_HEIGHT : TALL_HEIGHT;
        if (ball.z >= obsH) continue;

        const hit = collideCircleCircle(ball.x, ball.y, BALL_RADIUS, ch.x, ch.y, ch.r ?? 16);
        if (hit) {
          ball.x += hit.nx * hit.pen;
          ball.y += hit.ny * hit.pen;
          const vn = ball.vx * hit.nx + ball.vy * hit.ny;
          if (vn < 0) {
            const rest = ch.restitution ?? 0.88;
            ball.vx -= (1 + rest) * vn * hit.nx;
            ball.vy -= (1 + rest) * vn * hit.ny;
            if (-vn > 45) ball.bankCount += 1;
            if (!ball.chimeCooldowns[i]) {
              ball.chimeCooldowns[i] = 0.22;
              ball.comboHits += 1;
              triggerChime(level, world, i, ch, events, ball.id, null);
            }
          }
        }
      }

      // 12. Floor Pressure Plates (support heavyOnly plates!)
      if (ball.z < 6) {
        for (let i = 0; i < (level.plates || []).length; i++) {
          const pl = level.plates[i];
          if ((pl.layer || 0) !== ball.layer) continue;
          const inside = pointInRect(ball.x, ball.y, pl);
          if (inside && !ball.plateInside[i]) {
            ball.plateInside[i] = true;
            if (!pl.heavyOnly || isHeavy) {
              if (pl.kind === 'toggle') flipToggle(world, events, pl.x + pl.w / 2, pl.y + pl.h / 2, ball.id);
              else if (pl.kind === 'gear') flipGear(world, pl.gearGroup ?? 0, events, pl.x + pl.w / 2, pl.y + pl.h / 2, ball.id);
            }
          } else if (!inside && ball.plateInside[i]) {
            ball.plateInside[i] = false;
          }
        }
      }

      // 12b. Bounce Drums & Floating Lilypads!
      // PUTT: high arc | CHIP: chain-skip | STICKY: dead-stop clamp | HEAVY: grounded thud!
      for (let i = 0; i < (level.drums || []).length; i++) {
        const dm = level.drums[i];
        if ((dm.layer || 0) !== ball.layer) continue;
        if (!isWorldChannelActive(dm.channel, world)) continue;
        const rad = dm.r ?? 24;
        const inside = hypot(ball.x - dm.x, ball.y - dm.y) <= rad + BALL_RADIUS * 0.25;
        if (!inside || ball.z > 14) {
          ball.drumInside[i] = false;
        } else if (ball.z <= 12 && ball.vz <= 15 && !ball.drumInside[i] && !ball.drumCooldowns[i]) {
          if (isSticky) {
            // Clamp gently inside the drum/lilypad (mid-pond safe resting island!)
            ball.x = ball.x + (dm.x - ball.x) * 0.55;
            ball.y = ball.y + (dm.y - ball.y) * 0.55;
            applyStickyStop(ball, events, ball.x, ball.y);
            ball.drumInside[i] = true;
            stuckNow = true;
            break;
          } else if (isHeavy) {
            // HEAVY stays grounded — rolls right across with a heavy brass thud!
            ball.z = 0;
            ball.vz = 0;
            ball.vx *= 0.94;
            ball.vy *= 0.94;
            ball.drumInside[i] = true;
            ball.drumCooldowns[i] = 0.2;
            events.push({ type: 'drum_thud', id: i, x: dm.x, y: dm.y, kind: dm.kind || 'drum', ballId: ball.id });
          } else if (ball.drumBounces >= 3 && hypot(ball.vx, ball.vy) < 65) {
            // Pogo-loop guard: settle cleanly after 3 low-speed vertical bounces!
            ball.z = 0;
            ball.vz = 0;
            ball.vx *= 0.55;
            ball.vy *= 0.55;
            ball.drumInside[i] = true;
          } else {
            const isSkip = ball.activePower === 'chip' || ball.drumSkipCount > 0;
            const baseVz = dm.vz ?? 370;
            const boost = dm.boost ?? 1.05;
            ball.vz = isSkip ? baseVz * 1.06 : baseVz;
            ball.z = Math.max(ball.z, 2);
            const spd = hypot(ball.vx, ball.vy);
            if (spd > 1) {
              const ns = Math.min(760, spd * boost);
              ball.vx = (ball.vx / spd) * ns;
              ball.vy = (ball.vy / spd) * ns;
            }
            if (dm.targetLayer !== undefined && dm.targetLayer !== ball.layer) {
              ball.pendingLayer = dm.targetLayer;
            }
            ball.drumSkipCount += 1;
            ball.drumBounces += 1;
            ball.drumCooldowns[i] = 0.14;
            ball.expression = 'shock';
            ball.exprTimer = 0.45;
            events.push({
              type: 'drum_bounce',
              id: i,
              x: dm.x,
              y: dm.y,
              kind: dm.kind || 'drum',
              skipCount: ball.drumSkipCount,
              targetLayer: dm.targetLayer ?? null,
              ballId: ball.id,
            });
          }
        }
      }
      if (stuckNow) continue;

      // 13. Power Pickups & Golden Star Coins!
      if (!isPreview) {
        for (let i = 0; i < (level.pickups || []).length; i++) {
          if (world.collectedPickups[i]) continue;
          const pk = level.pickups[i];
          if ((pk.layer || 0) !== ball.layer) continue;
          if (hypot(ball.x - pk.x, ball.y - pk.y) < BALL_RADIUS + 14 && ball.z < 24) {
            world.collectedPickups[i] = true;
            const owner = ball.ownerId || ball.id;
            for (const tb of world.balls) {
              if ((tb.ownerId || tb.id) === owner) {
                if (pk.kind === 'sticky') tb.charges.sticky += 1;
                else if (pk.kind === 'heavy') tb.charges.heavy += 1;
              }
            }
            events.push({ type: 'pickup', kind: pk.kind, x: pk.x, y: pk.y, ballId: ball.id });
          }
        }
        for (let i = 0; i < (level.coins || []).length; i++) {
          if (world.collectedCoins[i]) continue;
          const cn = level.coins[i];
          if ((cn.layer || 0) !== ball.layer) continue;
          if (hypot(ball.x - cn.x, ball.y - cn.y) < BALL_RADIUS + 14 && ball.z < 28) {
            world.collectedCoins[i] = ball.id;
            ball.coinsCollected += 1;
            events.push({ type: 'coin', x: cn.x, y: cn.y, ballId: ball.id });
          }
        }
      }

      // 13b. Crystal Split Prisms (Twin-Ball Mechanic!)
      if (!isPreview && ball.prismCooldown <= 0 && ball.z < 18 && (level.prisms || []).length) {
        const owner = ball.ownerId || ball.id;
        const alreadyTwin = world.balls.some(b => (b.ownerId || b.id) === owner && b.id !== ball.id);
        if (!alreadyTwin) {
          for (const pr of level.prisms) {
            if ((pr.layer || 0) !== ball.layer) continue;
            if (hypot(ball.x - pr.x, ball.y - pr.y) < (pr.r ?? 20) + BALL_RADIUS * 0.65) {
              const spd = Math.max(195, hypot(ball.vx, ball.vy) * 1.06);
              const baseAng = Math.atan2(ball.vy, ball.vx);
              const spread = pr.spreadAngle ?? 0.34;
              // Twin A curves left (-spread), Twin B curves right (+spread)
              ball.twinLabel = 'A';
              ball.prismCooldown = 0.65;
              ball.vx = Math.cos(baseAng - spread) * spd;
              ball.vy = Math.sin(baseAng - spread) * spd;

              const twin = createBall(level, `${owner}_B`, {
                ownerId: owner,
                twinOf: ball.id,
                twinLabel: 'B',
                name: ball.name,
                color: ball.color,
                accent: '#5eead4',
                hat: ball.hat,
                trail: ball.trail,
                isBot: ball.isBot,
              });
              twin.x = ball.x + Math.cos(baseAng + Math.PI / 2) * 8;
              twin.y = ball.y + Math.sin(baseAng + Math.PI / 2) * 8;
              twin.z = ball.z;
              twin.vz = ball.vz;
              twin.layer = ball.layer;
              twin.vx = Math.cos(baseAng + spread) * spd;
              twin.vy = Math.sin(baseAng + spread) * spd;
              twin.moving = true;
              twin.strokes = ball.strokes;
              twin.charges = { ...ball.charges };
              twin.prismCooldown = 0.65;
              twin.lastSafeSnap = captureBallSnapshot(world, twin);
              world.balls.push(twin);
              events.push({ type: 'prism_split', x: pr.x, y: pr.y, ballId: ball.id, twinId: twin.id });
              break;
            }
          }
        }
      }

      // 14. Sweeping Brass Cannons!
      if (!isPreview && ball.z < 12) {
        for (let i = 0; i < (level.cannons || []).length; i++) {
          const c = level.cannons[i];
          if ((c.layer || 0) !== ball.layer) continue;
          if (hypot(ball.x - c.x, ball.y - c.y) < (c.r ?? 22)) {
            ball.inCannon = i;
            ball.x = c.x;
            ball.y = c.y;
            ball.vx = 0;
            ball.vy = 0;
            ball.vz = 0;
            ball.z = 10;
            ball.moving = false;
            ball.expression = 'shock';
            events.push({ type: 'cannon_enter', id: i, x: c.x, y: c.y, ballId: ball.id });
            break;
          }
        }
        if (ball.inCannon !== null) continue;
      }

      // 15. Linked Warp Pipes (can even change elevation layers!)
      if (ball.pipeCooldown <= 0 && ball.z < 12) {
        const pipes = level.pipes || [];
        for (const pipe of pipes) {
          if (pipe.mode === 'out') continue;
          if ((pipe.layer || 0) !== ball.layer) continue;
          if (hypot(ball.x - pipe.x, ball.y - pipe.y) < pipe.r + 3) {
            const target = pipes.find(p => p.id === pipe.targetId);
            if (target) {
              const inSpeed = hypot(ball.vx, ball.vy);
              const boost = target.exitBoost ?? pipe.exitBoost ?? 1.0;
              const minOut = target.minExitSpeed ?? 145;
              const outSpeed = Math.min(780, Math.max(minOut, inSpeed * boost));
              const exitAng = target.exitAngle ?? 0;
              const outDist = target.r + BALL_RADIUS + 4;
              events.push({
                type: 'pipe',
                fromX: pipe.x, fromY: pipe.y,
                toX: target.x, toY: target.y,
                color: pipe.color || '#f5b83d',
                ballId: ball.id,
              });
              ball.x = target.x + Math.cos(exitAng) * outDist;
              ball.y = target.y + Math.sin(exitAng) * outDist;
              ball.layer = target.layer ?? 0;
              ball.z = 0;
              ball.vz = 0;
              ball.vx = Math.cos(exitAng) * outSpeed;
              ball.vy = Math.sin(exitAng) * outSpeed;
              ball.pipeCooldown = 0.28;
              break;
            }
          }
        }
      }

      // 16. Cup Capture & Lip-Out
      if (!isPreview && (level.cup.layer || 0) === ball.layer) {
        const cdx = level.cup.x - ball.x;
        const cdy = level.cup.y - ball.y;
        const cdist = hypot(cdx, cdy);
        const spd = hypot(ball.vx, ball.vy);

        if (cdist < CUP_RADIUS * 1.5 && cdist > 1 && ball.z < 5 && spd < 200) {
          const pull = 300 * (1 - cdist / (CUP_RADIUS * 1.5));
          ball.vx += (cdx / cdist) * pull * SUB_DT;
          ball.vy += (cdy / cdist) * pull * SUB_DT;
        }

        if (cdist < CUP_RADIUS * 0.94 && ball.z < 11) {
          const maxCap = ball.z > 1 ? 350 : 295;
          if (spd <= maxCap) {
            ball.inCup = true;
            ball.cupProgress = 0;
            ball.vx = 0;
            ball.vy = 0;
            ball.vz = 0;
            ball.moving = false;
            ball.activePower = 'putt';
            ball.expression = 'win';
            events.push({ type: 'cup', x: level.cup.x, y: level.cup.y, dunk: ball.z > 2, banks: ball.bankCount || 0, ballId: ball.id });
            continue;
          } else if (ball.lipOutCooldown <= 0 && cdist < CUP_RADIUS * 0.72) {
            ball.lipOutCooldown = 0.25;
            ball.vx *= 0.82;
            ball.vy *= 0.82;
            const cross = (ball.x - level.cup.x) * ball.vy - (ball.y - level.cup.y) * ball.vx;
            const sign = cross >= 0 ? 1 : -1;
            const ang = Math.atan2(ball.vy, ball.vx) + sign * 0.16;
            const ns = hypot(ball.vx, ball.vy);
            ball.vx = Math.cos(ang) * ns;
            ball.vy = Math.sin(ang) * ns;
            ball.expression = 'shock';
            ball.exprTimer = 0.45;
            events.push({ type: 'lipout', x: level.cup.x, y: level.cup.y, ballId: ball.id });
          }
        }
      }

      // 17. Water / Abyss Hazard Check (when grounded)
      if (ball.z <= 0.1) {
        const nowSurf = getSurfaceAt(level, world, ball.x, ball.y, ball.layer);
        if (nowSurf.type === 'water') {
          // Wait: if falling off a Layer 1 Overpass edge, check if Layer 0 has solid ground underneath!
          if (ball.layer === 1) {
            const below = getSurfaceAt(level, world, ball.x, ball.y, 0);
            if (below.type !== 'water') {
              ball.layer = 0;
              ball.z = 16; // Drop smoothly down onto lower deck!
              ball.vz = -40;
              continue;
            }
          }
          ball.inWater = true;
          ball.waterTimer = 0.55;
          ball.vx = 0;
          ball.vy = 0;
          ball.vz = 0;
          ball.moving = false;
          ball.activePower = 'putt';
          ball.expression = 'shock';
          events.push({ type: 'water', x: ball.x, y: ball.y, ballId: ball.id });
          continue;
        }
      }

      // 17b. Near-Water Skim ("PHEW!") — triggers only AFTER safely surviving an edge skim!
      if (!isPreview && ball.z <= 0.1 && !ball.nearWaterTriggered) {
        const spdNow = hypot(ball.vx, ball.vy);
        if (spdNow > 35) {
          if (!ball.wasNearWater) {
            if (
              getSurfaceAt(level, world, ball.x + 17, ball.y, ball.layer).type === 'water' ||
              getSurfaceAt(level, world, ball.x - 17, ball.y, ball.layer).type === 'water' ||
              getSurfaceAt(level, world, ball.x, ball.y + 17, ball.layer).type === 'water' ||
              getSurfaceAt(level, world, ball.x, ball.y - 17, ball.layer).type === 'water'
            ) {
              ball.wasNearWater = true;
            }
          } else if (
            getSurfaceAt(level, world, ball.x + 28, ball.y, ball.layer).type !== 'water' &&
            getSurfaceAt(level, world, ball.x - 28, ball.y, ball.layer).type !== 'water' &&
            getSurfaceAt(level, world, ball.x, ball.y + 28, ball.layer).type !== 'water' &&
            getSurfaceAt(level, world, ball.x, ball.y - 28, ball.layer).type !== 'water'
          ) {
            ball.nearWaterTriggered = true;
            ball.expression = 'shock';
            ball.exprTimer = 0.55;
            events.push({ type: 'near_water', x: ball.x, y: ball.y, ballId: ball.id });
          }
        }
      }

      // 18. Clean Stop Detection
      const curSpd = hypot(ball.vx, ball.vy);
      const forceMag = hypot(ax, ay);
      if (ball.z <= 0.05 && Math.abs(ball.vz) < 1 && curSpd < 9.5 && forceMag < 48 && surf.type !== 'conveyor') {
        ball.vx = 0;
        ball.vy = 0;
        ball.vz = 0;
        ball.z = 0;
        ball.moving = false;
        ball.activePower = 'putt';
        if (!isPreview && ball.wasNearWater && !ball.nearWaterTriggered) {
          ball.nearWaterTriggered = true;
          ball.expression = 'shock';
          ball.exprTimer = 0.55;
          events.push({ type: 'near_water', x: ball.x, y: ball.y, ballId: ball.id });
        }
        events.push({ type: 'stop', x: ball.x, y: ball.y, ballId: ball.id });
        continue;
      }

      // Safety cap against infinite ice/bumper oscillation
      if (ball.shotTime > 16) {
        ball.vx *= 0.92;
        ball.vy *= 0.92;
        if (curSpd < 20) {
          ball.vx = 0;
          ball.vy = 0;
          ball.moving = false;
          ball.activePower = 'putt';
          events.push({ type: 'stop', x: ball.x, y: ball.y, ballId: ball.id });
        }
      }
    }

    // 18b. Tinker Push-Pucks (Billiards, Contraption Interactions & Diegetic Pedestal Recall!)
    stepPucksSubstep(level, world, events, isPreview);

    // 19. Multiplayer Ball-to-Ball Elastic Collisions!
    if (world.ballCollisions && !isPreview && world.balls.length > 1) {
      for (let i = 0; i < world.balls.length; i++) {
        const a = world.balls[i];
        if (a.inCup || a.inWater || a.inCannon !== null || a.strokes === 0) continue;
        for (let j = i + 1; j < world.balls.length; j++) {
          const b = world.balls[j];
          if (b.inCup || b.inWater || b.inCannon !== null || b.strokes === 0) continue;
          if (a.layer !== b.layer || Math.abs(a.z - b.z) > BALL_RADIUS * 1.4) continue;

          const hit = collideCircleCircle(a.x, a.y, BALL_RADIUS, b.x, b.y, BALL_RADIUS);
          if (hit) {
            const ma = a.activePower === 'heavy' ? 2.4 : 1.0;
            const mb = b.activePower === 'heavy' ? 2.4 : 1.0;
            const invA = 1 / ma;
            const invB = 1 / mb;
            const invSum = invA + invB;

            a.x += hit.nx * hit.pen * (invA / invSum);
            a.y += hit.ny * hit.pen * (invA / invSum);
            b.x -= hit.nx * hit.pen * (invB / invSum);
            b.y -= hit.ny * hit.pen * (invB / invSum);

            const rvx = a.vx - b.vx;
            const rvy = a.vy - b.vy;
            const vn = rvx * hit.nx + rvy * hit.ny;
            if (vn < 0) {
              const imp = -(1 + 0.9) * vn / invSum;
              a.vx += imp * invA * hit.nx;
              a.vy += imp * invA * hit.ny;
              b.vx -= imp * invB * hit.nx;
              b.vy -= imp * invB * hit.ny;
              a.moving = true;
              b.moving = true;
              a.stuckToMover = null;
              b.stuckToMover = null;
              if (-vn > 30) {
                events.push({ type: 'ball_bump', x: hit.cx, y: hit.cy, speed: -vn });
              }
            }
          }
        }
      }
    }
  }

  // Record smooth trails for moving balls
  if (!isPreview) {
    for (const ball of world.balls) {
      if (!ball.moving) continue;
      ball.trailSampleAcc += FIXED_DT;
      if (ball.trailSampleAcc >= 0.028) {
        ball.trailSampleAcc = 0;
        const last = ball.currentTrail[ball.currentTrail.length - 1];
        if (!last || hypot(ball.x - last.x, ball.y - last.y) > 4) {
          ball.currentTrail.push({ x: ball.x, y: ball.y, z: ball.z, layer: ball.layer });
        }
      }
    }
  }

  return events;
}

function clonePucksForSim(pucks) {
  return (pucks || []).map(p => ({
    ...p,
    drumInside: { ...(p.drumInside || {}) },
    drumCooldowns: {},
    plateInside: {},
    bumperCooldowns: {},
    vaneCooldowns: {},
    chimeCooldowns: {},
  }));
}

/**
 * Predict crisp aim preview using exact physics engine!
 * Supports CHIP arcs, Bounce Drum arcs (+ landing target ring!),
 * billiard Push-Puck deflections (+ puckPoints!), and exact bank sparks!
 */
export function simulateAimPreview(level, world, angle, power01, mode, targetBall = null) {
  const srcBall = targetBall || world.balls[0];
  const simWorld = {
    simTime: world.simTime,
    toggle: world.toggle,
    holdActive: { ...(world.holdActive || {}) },
    gearStates: { ...world.gearStates },
    spinnerAngles: { ...(world.spinnerAngles || {}) },
    rungChimes: { ...(world.rungChimes || {}) },
    unlockedChimes: { ...(world.unlockedChimes || {}) },
    pucks: clonePucksForSim(world.pucks),
    brokenCrates: { ...world.brokenCrates },
    collectedPickups: { ...world.collectedPickups },
    collectedCoins: { ...world.collectedCoins },
    ballCollisions: false,
    history: [],
    balls: [
      ...world.balls
        .filter(b => b !== srcBall && !b.ghost && !b.inWater && !b.inCup)
        .map(b => ({ ...b, moving: false, vx: 0, vy: 0, vz: 0 })),
      {
        ...srcBall,
        charges: { ...srcBall.charges },
        stuckToMover: srcBall.stuckToMover ? { ...srcBall.stuckToMover } : null,
        plateInside: {},
        drumInside: {},
        drumCooldowns: {},
        bumperCooldowns: {},
        vaneCooldowns: {},
        chimeCooldowns: {},
        lastTrail: [],
        currentTrail: [],
      },
    ],
  };
  const simBall = simWorld.balls[simWorld.balls.length - 1];
  launchBall(level, simWorld, angle, power01, mode, false, simBall);

  const points = [{ x: simBall.x, y: simBall.y, z: simBall.z }];
  let landing = null;
  let bouncePoint = null;
  let hitDrum = false;
  let drumStartFrame = -1;
  let bounced = false;
  let framesAfterBounce = 0;
  let puckHitId = null;
  const puckPoints = [];
  let maxFrames = mode === 'chip' ? 75 : 34;

  for (let f = 0; f < maxFrames; f++) {
    const evs = stepPhysics(level, simWorld, true);
    points.push({ x: simBall.x, y: simBall.y, z: simBall.z });

    // Record first struck Push-Puck's billiard trajectory for clean visual feedback!
    if (puckHitId === null) {
      const ph = evs.find(e => e.type === 'puck_hit' && !e.blocked);
      if (ph) {
        puckHitId = ph.id;
        bounced = true;
        if (!bouncePoint) bouncePoint = { x: ph.x, y: ph.y };
        const sp = simWorld.pucks[puckHitId];
        if (sp) puckPoints.push({ x: sp.x, y: sp.y, z: sp.z });
      }
    } else if (puckPoints.length < 18) {
      const sp = simWorld.pucks[puckHitId];
      if (sp) puckPoints.push({ x: sp.x, y: sp.y, z: sp.z });
    }

    // Extend arc preview cleanly through the first Bounce Drum jump!
    const drumEv = evs.find(e => e.type === 'drum_bounce' && e.ballId === simBall.id);
    if (drumEv && !hitDrum) {
      hitDrum = true;
      drumStartFrame = f;
      maxFrames = Math.min(115, f + 85);
      if (!bouncePoint) bouncePoint = { x: drumEv.x, y: drumEv.y };
    }

    if (mode === 'chip' && !hitDrum) {
      const landed = evs.find(e => e.type === 'land' || e.type === 'water');
      if (landed || simBall.inWater || (f > 3 && simBall.z <= 0.01)) {
        const surf = getSurfaceAt(level, simWorld, simBall.x, simBall.y, simBall.layer);
        // If CHIP landed directly on a floating lilypad/drum, drumEv above extends into the skip arc!
        if (surf.type !== 'drum') {
          landing = {
            x: simBall.x,
            y: simBall.y,
            overWater: surf.type === 'water' || simBall.inWater,
          };
          break;
        }
      }
    } else if (hitDrum) {
      if (f > drumStartFrame + 3 && (simBall.z <= 0.01 || simBall.inWater)) {
        const surf = getSurfaceAt(level, simWorld, simBall.x, simBall.y, simBall.layer);
        landing = {
          x: simBall.x,
          y: simBall.y,
          overWater: surf.type === 'water' || simBall.inWater,
        };
        break;
      }
    } else {
      if (evs.some(e => e.type === 'stick' || e.type === 'pipe')) break;
      const bankEv = evs.find(e =>
        e.type === 'wall' || e.type === 'bumper' || e.type === 'vane' ||
        e.type === 'magnet_bump' || e.type === 'chime_ring'
      );
      if (bankEv) {
        bounced = true;
        if (!bouncePoint) bouncePoint = { x: bankEv.x, y: bankEv.y };
      }
      if (bounced) {
        framesAfterBounce++;
        if (framesAfterBounce >= 10) break;
      }
      if (!simBall.moving || simBall.inWater) break;
    }
  }

  return { points, landing, mode, hitDrum, bouncePoint, puckPoints };
}

/**
 * Smart AI Bot Shot Finder — runs quick physics rollouts to play a genuinely clever turn!
 */
export function computeBotShot(level, world, ball) {
  const candidates = [];
  const modes = ['putt', 'chip'];
  if (ball.charges.heavy > 0) modes.push('heavy');
  if (ball.charges.sticky > 0) modes.push('sticky');

  const directAng = Math.atan2(level.cup.y - ball.y, level.cup.x - ball.x);
  const angles = [];
  for (let i = 0; i < 28; i++) angles.push(directAng + (i / 28) * Math.PI * 2);

  for (const mode of modes) {
    const powers = mode === 'chip' ? [0.45, 0.72, 0.95] : [0.4, 0.68, 0.92];
    for (const ang of angles) {
      for (const p of powers) {
        const simWorld = {
          simTime: world.simTime,
          toggle: world.toggle,
          holdActive: { ...(world.holdActive || {}) },
          gearStates: { ...world.gearStates },
          spinnerAngles: { ...(world.spinnerAngles || {}) },
          rungChimes: { ...(world.rungChimes || {}) },
          unlockedChimes: { ...(world.unlockedChimes || {}) },
          pucks: clonePucksForSim(world.pucks),
          brokenCrates: { ...world.brokenCrates },
          collectedPickups: { ...world.collectedPickups },
          collectedCoins: { ...world.collectedCoins },
          ballCollisions: false,
          history: [],
          balls: [{
            ...ball,
            charges: { ...ball.charges },
            stuckToMover: ball.stuckToMover ? { ...ball.stuckToMover } : null,
            plateInside: {},
            drumInside: {},
            drumCooldowns: {},
            bumperCooldowns: {},
            vaneCooldowns: {},
            chimeCooldowns: {},
            lastTrail: [],
            currentTrail: [],
          }],
        };
        const sb = simWorld.balls[0];
        launchBall(level, simWorld, ang, p, mode, false, sb);
        let toggled = false;
        let piped = false;
        let smashed = false;
        let cannon = false;
        let chimed = false;
        let drummed = false;
        let held = false;
        let pucked = false;
        let ballStopFrame = -1;
        for (let f = 0; f < 300; f++) {
          const evs = stepPhysics(level, simWorld, false);
          for (const e of evs) {
            if (e.type === 'toggle' || e.type === 'gear') toggled = true;
            if (e.type === 'pipe') piped = true;
            if (e.type === 'crate_smash') smashed = true;
            if (e.type === 'cannon_enter') cannon = true;
            if (e.type === 'chime_ring' && e.newlyRung) chimed = true;
            if (e.type === 'drum_bounce') drummed = true;
            if (e.type === 'hold_change' && e.active) held = true;
            if (e.type === 'puck_hit' && !e.blocked) pucked = true;
          }
          if (sb.inCup) {
            return { angle: ang, power: p, mode };
          }
          if (sb.inWater) break;
          if (!sb.moving) {
            if (!pucked && !toggled) break;
            if (ballStopFrame < 0) ballStopFrame = f;
            if (f - ballStopFrame >= 90 || !simWorld.pucks.some(pk => pk.moving)) break;
          }
        }
        if (!sb.inWater) {
          let score = -hypot(sb.x - level.cup.x, sb.y - level.cup.y);
          if (toggled) score += 160;
          if (piped) score += 260;
          if (smashed) score += 210;
          if (cannon) score += 280;
          if (chimed) score += 240;
          if (drummed) score += 120;
          if (held) score += 310;
          if (pucked) score += 110;
          if (sb.layer === (level.cup.layer || 0)) score += 90;
          candidates.push({ angle: ang, power: p, mode, score });
        }
      }
    }
  }

  candidates.sort((a, b) => b.score - a.score);
  if (candidates.length > 0) {
    // Pick among top 3 with tiny human-like jitter so bots feel playful!
    const pick = candidates[Math.min(candidates.length - 1, Math.floor(Math.random() * 2))];
    return {
      angle: pick.angle + (Math.random() - 0.5) * 0.04,
      power: clamp(pick.power + (Math.random() - 0.5) * 0.05, 0.15, 1),
      mode: pick.mode,
    };
  }
  return { angle: directAng, power: 0.6, mode: 'putt' };
}


export function isWorldBusy(world) {
  if (world.balls.some(b => !b.ghost && (b.moving || b.inWater))) return true;
  if (world.pucks && world.pucks.some(p => p.moving && !p.onConveyor)) return true;
  return false;
}

/**
 * Compute dramatic slow-motion factor (0..1) when a ball glides smoothly
 * straight toward the cup at capture speed — pure Nintendo drama!
 */
export function getCupDramaFactor(level, ball) {
  if (!ball || !ball.moving || ball.inCup || ball.inWater) return 0;
  if ((ball.layer || 0) !== (level.cup.layer || 0)) return 0;
  const dx = level.cup.x - ball.x;
  const dy = level.cup.y - ball.y;
  const d = hypot(dx, dy);
  if (d > 72 || d < 4) return 0;
  const spd = hypot(ball.vx, ball.vy);
  if (spd < 20 || spd > 285) return 0;
  const align = (dx * ball.vx + dy * ball.vy) / (d * spd);
  if (align < 0.5) return 0;
  return clamp((1 - d / 72) * align, 0, 1);
}

/**
 * Online Chaos Mode: check if local ball collides with any remote player's ghost ball!
 * Applies immediate elastic bounce locally & returns bump impulse packets to relay over WS.
 */
export function checkOnlineChaosBumps(localBall, ghostEntries, cooldownMap, dt) {
  for (const k of Object.keys(cooldownMap)) {
    cooldownMap[k] -= dt;
    if (cooldownMap[k] <= 0) delete cooldownMap[k];
  }
  const bumps = [];
  if (!localBall || localBall.inCup || localBall.inWater || localBall.inCannon !== null || localBall.strokes === 0) {
    return bumps;
  }
  for (const [rid, g] of ghostEntries) {
    if (cooldownMap[rid]) continue;
    const rb = g.ball;
    if (!rb || rb.inCup || rb.inWater || rb.strokes === 0) continue;
    if ((rb.layer || 0) !== (localBall.layer || 0)) continue;
    if (Math.abs((rb.z || 0) - (localBall.z || 0)) > BALL_RADIUS * 1.5) continue;

    const dx = localBall.x - rb.x;
    const dy = localBall.y - rb.y;
    const minDist = BALL_RADIUS * 2;
    const d2 = dx * dx + dy * dy;
    if (d2 >= minDist * minDist || d2 < 1e-6) continue;

    const d = Math.sqrt(d2);
    const nx = dx / d;
    const ny = dy / d;
    const pen = minDist - d;
    localBall.x += nx * pen * 0.7;
    localBall.y += ny * pen * 0.7;

    const rvx = localBall.vx;
    const rvy = localBall.vy;
    const vn = rvx * nx + rvy * ny;
    if (vn < -20) {
      const isHeavy = localBall.activePower === 'heavy';
      const pushMag = Math.min(620, Math.max(210, -vn * (isHeavy ? 1.45 : 1.05)));
      const selfBounce = isHeavy ? 0.45 : 0.92;
      localBall.vx -= (1 + selfBounce) * vn * nx;
      localBall.vy -= (1 + selfBounce) * vn * ny;
      localBall.moving = true;
      localBall.stuckToMover = null;
      cooldownMap[rid] = 0.3;
      bumps.push({
        targetId: rid,
        vx: -nx * pushMag,
        vy: -ny * pushMag,
        heavy: isHeavy,
        x: (localBall.x + rb.x) / 2,
        y: (localBall.y + rb.y) / 2,
      });
    }
  }
  return bumps;
}
