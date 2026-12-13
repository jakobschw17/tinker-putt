// ============================================================================
// TINKER PUTT — Fast Parallel 27-Hole Multi-Mechanic Physics & Geometry Audit
// Verifies ALL 27 holes (Worlds 1–9) in <20s using autonomous physics search:
//   - Static sanity (Tee/Cup/Pucks on solid ground, zero wall overlaps, valid coins/themes)
//   - Soft-lock & Undo snapshot parity (Pedestal Recall + puck/chime snapshot restore)
//   - Real physics solvability within Par (Twin Balls, Push-Pucks, Bounce Drums,
//     Musical Chimes, Turntables, Spinners, Ramps, Cannons, Pipes, Gear Vanes)
//   - Strict Star Coin reachability audit across Worlds 6–9 (H16–H27)
// ============================================================================

import os from 'node:os';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { fileURLToPath } from 'node:url';
import { LEVELS, WORLDS, THEMES, BOARD_W, BOARD_H } from './src/levels.js';
import {
  BALL_RADIUS,
  createLevelState,
  launchBall,
  fireCannon,
  stepPhysics,
  getSurfaceAt,
  isWorldChannelActive,
  isWorldBusy,
  captureBallSnapshot,
  restoreBallSnapshot,
  pointInRect,
  hypot,
} from './src/physics.js';

// ---------------------------------------------------------------------------
// 1. Static Geometry & Soft-Lock Safety Audit
// ---------------------------------------------------------------------------
function circleHitsRect(cx, cy, r, rect) {
  const x = Math.max(rect.x, Math.min(cx, rect.x + rect.w));
  const y = Math.max(rect.y, Math.min(cy, rect.y + rect.h));
  return hypot(cx - x, cy - y) < r - 0.5;
}

function auditGeometryAndSafety(level) {
  const errs = [];
  const w = createLevelState(level);

  const teeLayer = level.tee.layer || 0;
  const cupLayer = level.cup.layer || 0;
  const teeSurf = getSurfaceAt(level, w, level.tee.x, level.tee.y, teeLayer);
  const cupSurf = getSurfaceAt(level, w, level.cup.x, level.cup.y, cupLayer);

  if (teeSurf.type === 'water') errs.push(`Tee(${level.tee.x},${level.tee.y},L${teeLayer}) is over water`);
  if (cupSurf.type === 'water') errs.push(`Cup(${level.cup.x},${level.cup.y},L${cupLayer}) is over water`);

  if (!THEMES[level.theme || 'meadow']) errs.push(`Unknown theme '${level.theme}'`);

  // Check static (unchannelled) walls don't overlap tee, cup, or pucks
  for (const wall of level.walls || []) {
    if (wall.channel) continue;
    const wl = wall.layer || 0;
    if ((wl === teeLayer || wl === 'both') && circleHitsRect(level.tee.x, level.tee.y, BALL_RADIUS, wall)) {
      errs.push(`Tee overlaps wall (${wall.x},${wall.y},${wall.w}x${wall.h})`);
    }
    if ((wl === cupLayer || wl === 'both') && circleHitsRect(level.cup.x, level.cup.y, BALL_RADIUS, wall)) {
      errs.push(`Cup overlaps wall (${wall.x},${wall.y},${wall.w}x${wall.h})`);
    }
    for (let pi = 0; pi < (level.pucks || []).length; pi++) {
      const pk = level.pucks[pi];
      if ((wl === (pk.layer || 0) || wl === 'both') && circleHitsRect(pk.x, pk.y, pk.r ?? 16, wall)) {
        errs.push(`Puck[${pi}] overlaps wall (${wall.x},${wall.y})`);
      }
    }
  }

  for (let pi = 0; pi < (level.pucks || []).length; pi++) {
    const pk = level.pucks[pi];
    const ps = getSurfaceAt(level, w, pk.x, pk.y, pk.layer || 0);
    if (ps.type === 'water') errs.push(`Puck[${pi}](${pk.x},${pk.y}) starts over water`);
  }

  for (let ci = 0; ci < (level.coins || []).length; ci++) {
    const cn = level.coins[ci];
    if (cn.x < 10 || cn.x > BOARD_W - 10 || cn.y < 10 || cn.y > BOARD_H - 10) {
      errs.push(`Coin[${ci}] out of board bounds`);
    }
    for (const wall of level.walls || []) {
      if (wall.channel || wall.height === 'low') continue;
      const wl = wall.layer || 0;
      if ((wl === (cn.layer || 0) || wl === 'both') && pointInRect(cn.x, cn.y, wall)) {
        errs.push(`Coin[${ci}](${cn.x},${cn.y}) buried inside solid wall`);
      }
    }
  }

  // Undo snapshot parity & Diegetic Pedestal Recall sanity check
  if ((level.pucks || []).length > 0 || (level.chimes || []).length > 0) {
    const snap = captureBallSnapshot(w, w.balls[0]);
    if (w.pucks.length > 0) {
      w.pucks[0].x += 40;
      w.pucks[0].y += 20;
    }
    if ((level.chimes || []).length > 0) {
      w.rungChimes[0] = true;
    }
    restoreBallSnapshot(w, w.balls[0], snap, true);
    if (w.pucks.length > 0 && hypot(w.pucks[0].x - level.pucks[0].x, w.pucks[0].y - level.pucks[0].y) > 0.5) {
      errs.push('Undo snapshot failed to restore Puck[0] position');
    }
    if ((level.chimes || []).length > 0 && w.rungChimes[0]) {
      errs.push('Undo snapshot failed to restore rungChimes');
    }

    // Verify Pedestal Recall arms and snaps displaced stationary puck back home
    if (w.pucks.length > 0) {
      const pk = w.pucks[0];
      // Pick a nearby non-conveyor/non-slope/non-water test spot at least 30px from origin
      const offsets = [[48, 0], [-48, 0], [0, 48], [0, -48], [36, 36], [-36, -36]];
      let testX = pk.originX + 48, testY = pk.originY;
      for (const [ox, oy] of offsets) {
        const s = getSurfaceAt(level, w, pk.originX + ox, pk.originY + oy, pk.originLayer);
        if (s.type === 'turf' || s.type === 'sand' || s.type === 'ice') {
          testX = pk.originX + ox;
          testY = pk.originY + oy;
          break;
        }
      }
      pk.x = testX;
      pk.y = testY;
      pk.moving = false;
      pk.recallCooldown = 0;
      const b = w.balls[0];
      b.x = pk.originX;
      b.y = pk.originY;
      b.layer = pk.originLayer;
      b.z = 0;
      b.moving = true;
      b.vx = 60;
      b.vy = 0;
      stepPhysics(level, w, false); // arms recall
      b.x = level.tee.x;
      b.y = level.tee.y;
      b.layer = level.tee.layer || 0;
      b.moving = false;
      b.vx = 0;
      // Ensure ball is clear of origin so recall fires
      if (hypot(b.x - pk.originX, b.y - pk.originY) <= pk.r + BALL_RADIUS + 6) {
        b.x = -200;
        b.y = -200;
      }
      stepPhysics(level, w, false); // fires recall
      if (hypot(pk.x - pk.originX, pk.y - pk.originY) > 1.0) {
        errs.push('Pedestal Recall failed to snap displaced Puck[0] home');
      }
    }
  }

  return errs;
}

// ---------------------------------------------------------------------------
// 2. Full-State Snapshot & Single-Shot Physics Simulator
// ---------------------------------------------------------------------------
function cloneWorld(level, world) {
  const next = createLevelState(level);
  next.simTime = world.simTime;
  next.toggle = world.toggle;
  next.holdActive = { ...(world.holdActive || {}) };
  next.gearStates = { ...(world.gearStates || {}) };
  next.spinnerAngles = { ...(world.spinnerAngles || {}) };
  next.rungChimes = { ...(world.rungChimes || {}) };
  next.unlockedChimes = { ...(world.unlockedChimes || {}) };
  next.brokenCrates = { ...(world.brokenCrates || {}) };
  next.collectedPickups = { ...(world.collectedPickups || {}) };
  next.collectedCoins = { ...(world.collectedCoins || {}) };
  next.pucks = (world.pucks || []).map(p => ({
    ...p,
    drumInside: { ...(p.drumInside || {}) },
    drumCooldowns: {},
    plateInside: {},
    bumperCooldowns: {},
    vaneCooldowns: {},
    chimeCooldowns: {},
  }));
  next.balls = world.balls.map(b => ({
    ...b,
    charges: { ...b.charges },
    stuckToMover: b.stuckToMover ? { ...b.stuckToMover } : null,
    plateInside: {},
    drumInside: { ...(b.drumInside || {}) },
    drumCooldowns: {},
    bumperCooldowns: {},
    vaneCooldowns: {},
    chimeCooldowns: {},
    lastTrail: [],
    currentTrail: [],
    lastSafeSnap: null,
  }));
  return next;
}

function advanceIdle(level, world, waitSecs) {
  const frames = Math.round(waitSecs * 60);
  for (let f = 0; f < frames; f++) {
    stepPhysics(level, world, false);
  }
}

function simulateShot(level, baseWorld, ballIdx, waitSecs, angle, power, mode, maxFrames = 560, cannonTarget = null) {
  const world = cloneWorld(level, baseWorld);
  if (waitSecs > 0) advanceIdle(level, world, waitSecs);

  const ball = world.balls[ballIdx];
  if (!ball || ball.inCup || ball.inWater || ball.inCannon !== null) {
    return { outcome: 'invalid', world, events: [] };
  }

  const ok = launchBall(level, world, angle, power, mode, true, ball);
  if (!ok) return { outcome: 'invalid', world, events: [] };

  const evSummary = [];
  let cannonShotIdx = 0;
  let puckCoastFrames = 0;
  const startHoldJson = JSON.stringify(world.holdActive || {});

  for (let f = 0; f < maxFrames; f++) {
    const evs = stepPhysics(level, world, false);
    for (const e of evs) {
      if ([
        'toggle', 'gear', 'pipe', 'bumper', 'vane', 'cup', 'water',
        'crate_smash', 'stick', 'cannon_enter', 'prism_split',
        'drum_bounce', 'drum_thud', 'puck_hit', 'puck_crate_smash',
        'puck_respawn', 'chime_ring', 'hold_change', 'coin',
      ].includes(e.type)) {
        evSummary.push(e.type);
      }
    }

    // Handle any ball entering a cannon cleanly
    for (const b of world.balls) {
      if (b.inCannon !== null) {
        const c = level.cannons[b.inCannon];
        let aimA;
        if (Array.isArray(cannonTarget) && cannonTarget[cannonShotIdx] !== undefined) {
          aimA = cannonTarget[cannonShotIdx++];
        } else if (typeof cannonTarget === 'number') {
          aimA = cannonTarget;
        } else {
          let tx = level.cup.x, ty = level.cup.y;
          const activeHolds = (level.holdPlates || []).filter(hp => !(world.holdActive && world.holdActive[hp.channel || 'emerald']));
          if (activeHolds.length && world.balls.length > 1) {
            const hp = activeHolds[0];
            tx = hp.x + hp.w / 2;
            ty = hp.y + hp.h / 2;
          } else {
            const otherC = (level.cannons || []).find((oc, oi) => oi !== b.inCannon && oc.x > c.x + 60);
            if (otherC) {
              tx = otherC.x - 45;
              ty = otherC.y - 25;
            }
          }
          const raw = Math.atan2(ty - c.y, tx - c.x);
          aimA = Math.max(c.minAngle, Math.min(c.maxAngle, raw));
        }
        fireCannon(level, world, b, aimA);
        evSummary.push('cannon_fire');
      }
    }

    if (world.balls.some(b => b.inCup)) {
      return { outcome: 'cup', frames: f, world, events: evSummary };
    }
    if (world.balls.some(b => b.inWater)) {
      return { outcome: 'water', frames: f, world, events: evSummary };
    }
    if (!isWorldBusy(world)) {
      // Allow conveyor-riding pucks (e.g. H20 Carousel) up to 340 frames to reach Hold-Pads!
      const anyPuckMoving = (world.pucks || []).some(p => p.moving);
      const holdChanged = JSON.stringify(world.holdActive || {}) !== startHoldJson;
      if (anyPuckMoving && !holdChanged && puckCoastFrames < 340) {
        puckCoastFrames++;
        continue;
      }
      return { outcome: 'stop', frames: f, world, events: evSummary };
    }
  }
  return { outcome: 'timeout', frames: maxFrames, world, events: evSummary };
}

// ---------------------------------------------------------------------------
// 3. Landmark-Guided Angle Generator & Heuristic Scorer
// ---------------------------------------------------------------------------
function gatherCandidateAngles(level, world, ball, coarseCount = 16) {
  const angles = [];
  const addAng = (a) => {
    let norm = Math.atan2(Math.sin(a), Math.cos(a));
    for (const ex of angles) {
      let diff = Math.abs(ex - norm);
      if (diff > Math.PI) diff = Math.PI * 2 - diff;
      if (diff < 0.045) return;
    }
    angles.push(norm);
  };

  // Exact cardinal directions first (critical for 45° brass banks & conveyors!)
  addAng(0);
  addAng(-Math.PI / 2);
  addAng(Math.PI / 2);
  addAng(Math.PI);

  // Coarse 360° ring
  for (let i = 0; i < coarseCount; i++) {
    addAng((i / coarseCount) * Math.PI * 2 - Math.PI);
  }

  const bl = ball.layer || 0;
  const aimAt = (tx, ty, spread = null) => {
    const a = Math.atan2(ty - ball.y, tx - ball.x);
    addAng(a);
    if (spread) {
      for (const d of spread) addAng(a + d);
    }
  };

  if ((level.cup.layer || 0) === bl) aimAt(level.cup.x, level.cup.y, [-0.07, 0.07]);
  for (const pr of level.prisms || []) {
    if ((pr.layer || 0) === bl && world.balls.length === 1) aimAt(pr.x, pr.y, [-0.06, 0.06]);
  }
  for (const pk of world.pucks || []) {
    if ((pk.layer || 0) === bl) aimAt(pk.x, pk.y, [-0.14, -0.07, 0.07, 0.14]);
  }
  for (let i = 0; i < (level.chimes || []).length; i++) {
    const ch = level.chimes[i];
    if (ch.channel && !world.rungChimes[i] && (ch.layer || 0) === bl) {
      aimAt(ch.x, ch.y, [-0.08, 0.08]);
    }
  }
  for (const hp of level.holdPlates || []) {
    if ((hp.layer || 0) === bl && !(world.holdActive && world.holdActive[hp.channel || 'emerald'])) {
      aimAt(hp.x + hp.w / 2, hp.y + hp.h / 2);
    }
  }
  for (const dm of level.drums || []) {
    if ((dm.layer || 0) === bl && isWorldChannelActive(dm.channel, world)) {
      aimAt(dm.x, dm.y, [-0.08, 0.08]);
    }
  }
  for (const b of level.bumpers || []) {
    if ((b.layer || 0) === bl && (b.kind === 'toggle' || b.kind === 'gear')) {
      aimAt(b.x, b.y, [-0.1, 0.1]);
    }
  }
  for (const p of level.pipes || []) {
    if (p.mode !== 'out' && (p.layer || 0) === bl) aimAt(p.x, p.y);
  }
  for (const c of level.cannons || []) {
    if ((c.layer || 0) === bl) aimAt(c.x, c.y);
  }
  for (const tr of level.layerTransitions || []) {
    aimAt(tr.x + tr.w / 2, tr.y + tr.h / 2);
  }
  for (const br of level.bridges || []) {
    if ((br.layer || 0) === bl && isWorldChannelActive(br.channel, world)) {
      aimAt(br.x + br.w / 2, br.y + br.h / 2);
    }
  }
  for (const pl of level.plates || []) {
    if ((pl.layer || 0) === bl && pl.heavyOnly) aimAt(pl.x + pl.w / 2, pl.y + pl.h / 2);
  }
  for (const v of level.vanes || []) {
    if (v.rotatesOnHit && (v.layer || 0) === bl) aimAt(v.cx, v.cy);
  }
  for (const sg of level.segments || []) {
    if (sg.material === 'brass' && (sg.layer || 0) === bl) {
      aimAt((sg.x1 + sg.x2) / 2, (sg.y1 + sg.y2) / 2);
    }
  }

  return angles;
}

function stateKey(world) {
  const bs = world.balls.map(b => `${Math.round(b.x / 26)},${Math.round(b.y / 26)},L${b.layer}`).join('|');
  const ps = (world.pucks || []).map(p => `${Math.round(p.x / 28)},${Math.round(p.y / 28)},L${p.layer}`).join('|');
  const ch = Object.keys(world.rungChimes || {}).sort().join(',');
  const hd = Object.keys(world.holdActive || {}).filter(k => world.holdActive[k]).sort().join(',');
  const gs = Object.values(world.gearStates || {}).join('');
  const cr = Object.keys(world.brokenCrates || {}).length;
  return `${bs}#${ps}#${world.toggle}#${hd}#${ch}#${gs}#C${cr}`;
}

function scoreWorld(level, world, startWorld, events) {
  const cupL = level.cup.layer || 0;
  let bestDist = Infinity;
  for (const b of world.balls) {
    let d = hypot(b.x - level.cup.x, b.y - level.cup.y);
    if (b.layer !== cupL) d += 260;
    if (d < bestDist) bestDist = d;
  }

  const unRung = (level.chimes || []).filter((c, idx) => c.channel && !world.rungChimes[idx]);
  const unHeld = (level.holdPlates || []).filter(hp => !(world.holdActive && world.holdActive[hp.channel || 'emerald']));
  const cupLocked = unRung.length > 0 || (unHeld.length > 0 && (level.walls || []).some(w => w.channel && w.channel.startsWith('!') && !isWorldChannelActive(w.channel, world) === false));

  let bonus = 0;
  if ((level.prisms || []).length && world.balls.length > 1) bonus += 240;

  const heldCount = Object.values(world.holdActive || {}).filter(Boolean).length;
  bonus += heldCount * 560;

  const rungCount = Object.keys(world.rungChimes || {}).length;
  bonus += rungCount * 520;
  const unlockedCount = Object.values(world.unlockedChimes || {}).filter(Boolean).length;
  bonus += unlockedCount * 650;

  // Reward advancing toward un-rung chimes!
  if (unRung.length > 0) {
    let minChD = Infinity;
    for (const ch of unRung) {
      for (const b of world.balls) {
        const d = hypot(b.x - ch.x, b.y - ch.y) + (b.layer !== (ch.layer || 0) ? 200 : 0);
        if (d < minChD) minChD = d;
      }
      for (const pk of world.pucks || []) {
        const d = hypot(pk.x - ch.x, pk.y - ch.y) + (pk.layer !== (ch.layer || 0) ? 200 : 0);
        if (d < minChD) minChD = d;
      }
    }
    bonus += Math.max(0, 380 - minChD * 0.65);
  }

  for (let pi = 0; pi < (world.pucks || []).length; pi++) {
    const pk = world.pucks[pi];
    const spk = startWorld.pucks[pi];
    const moved = hypot(pk.x - spk.x, pk.y - spk.y);
    if (moved > 16) {
      bonus += 100;
      for (const hp of level.holdPlates || []) {
        if ((hp.layer || 0) === pk.layer) {
          const dNow = hypot(pk.x - (hp.x + hp.w / 2), pk.y - (hp.y + hp.h / 2));
          const dStart = hypot(spk.x - (hp.x + hp.w / 2), spk.y - (hp.y + hp.h / 2));
          if (dNow < dStart) bonus += Math.min(420, (dStart - dNow) * 1.1);
        }
      }
      if (pk.y > spk.y + 100) bonus += 380;
    }
  }

  // On multi-tier vertical levels (like H21), reward moving down toward the cup's Y tier
  if (level.cup.y - level.tee.y > 250) {
    let bestY = -Infinity;
    for (const b of world.balls) if (b.y > bestY) bestY = b.y;
    if (bestY > level.tee.y + 100) bonus += (bestY - level.tee.y) * 0.7;
  }

  if (world.toggle !== startWorld.toggle) bonus += 240;
  if (JSON.stringify(world.gearStates) !== JSON.stringify(startWorld.gearStates)) bonus += 200;
  bonus += Object.keys(world.brokenCrates || {}).length * 140;
  if (events.includes('pipe')) bonus += 320;
  if (events.includes('cannon_fire')) bonus += 280;
  if (events.includes('drum_bounce')) bonus += 120;
  if (events.includes('stick')) bonus += 50;

  // When cup is still locked behind chimes/gates, heavily weight objective progress over raw cup distance
  const distWeight = cupLocked ? 0.25 : 1.0;
  return bestDist * distWeight - bonus;
}

// ---------------------------------------------------------------------------
// 4. Autonomous Solvability Beam Search
// ---------------------------------------------------------------------------
function nearMoverOrSpinner(level, ball) {
  let nearMover = false;
  let nearSpinner = false;
  let moverPeriod = 4.0;
  for (const mv of level.movers || []) {
    if (mv.kind === 'spinner') {
      if (hypot(ball.x - mv.cx, ball.y - mv.cy) < (mv.halfLen || 60) + 220) nearSpinner = true;
    } else if (mv.kind === 'platform') {
      const mx = ((mv.x + mv.x2) / 2) + (mv.w || 80) / 2;
      const my = ((mv.y + mv.y2) / 2) + (mv.h || 80) / 2;
      if (hypot(ball.x - mx, ball.y - my) < 380) {
        nearMover = true;
        moverPeriod = mv.period || 4.0;
      }
    }
  }
  return { nearMover, nearSpinner, moverPeriod };
}

function findSolution(level, maxDepth) {
  const startWorld = createLevelState(level);
  let frontier = [{ world: startWorld, path: [], score: 0 }];
  const visited = new Set([stateKey(startWorld)]);
  const seenCoins = new Set();

  const hasHold = (level.holdPlates || []).length > 0;
  const hasChimes = (level.chimes || []).some(c => c.channel);
  const hasPucks = (level.pucks || []).length > 0;

  for (let depth = 1; depth <= maxDepth; depth++) {
    const nextFrontier = [];
    for (const node of frontier) {
      const ballCount = node.world.balls.length;

      for (let bi = 0; bi < ballCount; bi++) {
        const b = node.world.balls[bi];
        if (b.inCup || b.inWater) continue;

        const { nearMover, nearSpinner, moverPeriod } = nearMoverOrSpinner(level, b);
        const waitOffsets = nearMover
          ? (level.par <= 3
            ? [0, +(moverPeriod * 0.45).toFixed(2), +(moverPeriod * 0.65).toFixed(2)]
            : [0, +(moverPeriod * 0.45).toFixed(2)])
          : nearSpinner
            ? [0, 0.9]
            : [0];

        const modes = ['putt', 'chip'];
        if (b.charges.heavy > 0) modes.push('heavy');
        if (b.charges.sticky > 0 && depth <= 2) modes.push('sticky');

        const angles = gatherCandidateAngles(level, node.world, b, depth === 1 ? 18 : 12);

        for (const wait of waitOffsets) {
          for (const mode of modes) {
            const powers = mode === 'chip'
              ? [0.55, 0.88]
              : (depth === 1 ? [0.45, 0.72, 1.0] : [0.42, 0.58, 0.94]);

            for (const ang of angles) {
              for (const p of powers) {
                const res = simulateShot(level, node.world, bi, wait, ang, p, mode, 500);
                if (res.outcome === 'invalid' || res.outcome === 'water') continue;

                for (const ck of Object.keys(res.world.collectedCoins || {})) {
                  seenCoins.add(Number(ck));
                }

                const stepDesc = {
                  ball: b.twinLabel || 'A',
                  mode,
                  deg: +(ang * 180 / Math.PI).toFixed(1),
                  power: p,
                  ...(wait ? { wait } : {}),
                  events: [...new Set(res.events)],
                };

                if (res.outcome === 'cup') {
                  return { strokes: depth, sample: [...node.path, stepDesc], endWorld: res.world, seenCoins };
                }

                if (res.outcome === 'stop' || res.outcome === 'timeout') {
                  const k = stateKey(res.world);
                  if (!visited.has(k)) {
                    visited.add(k);
                    const sc = scoreWorld(level, res.world, startWorld, res.events);
                    nextFrontier.push({
                      world: res.world,
                      path: [...node.path, stepDesc],
                      score: sc,
                    });
                  }
                }
              }
            }
          }
        }
      }
    }

    nextFrontier.sort((a, b) => a.score - b.score);
    const beamWidth = (hasHold || hasChimes || hasPucks) ? 14 : 10;
    frontier = nextFrontier.slice(0, beamWidth);
    if (frontier.length === 0) break;
  }
  return null;
}

// ---------------------------------------------------------------------------
// 5. Star Coin Reachability Audit (Expansion Holes H16–H27)
// ---------------------------------------------------------------------------
function checkCoinsReachable(level, maxDepth = 4, preFound = null) {
  const total = (level.coins || []).length;
  if (total === 0) return { found: 0, total: 0, missing: [] };

  const foundCoins = new Set(preFound || []);
  if (foundCoins.size >= total) return { found: total, total, missing: [] };
  const startWorld = createLevelState(level);
  let frontier = [{ world: startWorld, score: 0 }];
  const visited = new Set([stateKey(startWorld)]);

  const hasMover = (level.movers || []).some(m => m.kind !== 'spinner');

  for (let depth = 1; depth <= maxDepth && foundCoins.size < total; depth++) {
    const nextFrontier = [];
    for (const node of frontier) {
      for (let bi = 0; bi < node.world.balls.length; bi++) {
        const b = node.world.balls[bi];
        const modes = ['putt', 'chip'];
        if (b.charges.heavy > 0) modes.push('heavy');
        if (b.charges.sticky > 0 && depth <= 2) modes.push('sticky');

        const angles = gatherCandidateAngles(level, node.world, b, 14);
        for (let ci = 0; ci < total; ci++) {
          if (foundCoins.has(ci)) continue;
          const cn = level.coins[ci];
          if ((cn.layer || 0) === b.layer) {
            const a = Math.atan2(cn.y - b.y, cn.x - b.x);
            angles.push(a, a - 0.08, a + 0.08);
          }
        }

        const waitOffsets = hasMover ? [0, 1.8] : [0];
        for (const wait of waitOffsets) {
          for (const mode of modes) {
            const powers = mode === 'chip' ? [0.55, 0.88] : [0.5, 0.85, 1.0];
            for (const ang of angles) {
              for (const p of powers) {
                const res = simulateShot(level, node.world, bi, wait, ang, p, mode, 480);
                if (res.outcome === 'invalid') continue;
                for (const ck of Object.keys(res.world.collectedCoins || {})) {
                  foundCoins.add(Number(ck));
                }
                if (foundCoins.size === total) return { found: total, total, missing: [] };
                if (res.outcome === 'stop') {
                  const k = stateKey(res.world) + `#C${Object.keys(res.world.collectedCoins).length}`;
                  if (!visited.has(k)) {
                    visited.add(k);
                    let minCD = Infinity;
                    for (let ci = 0; ci < total; ci++) {
                      if (foundCoins.has(ci)) continue;
                      const cn = level.coins[ci];
                      for (const tb of res.world.balls) {
                        const d = hypot(tb.x - cn.x, tb.y - cn.y) + (tb.layer !== (cn.layer || 0) ? 200 : 0);
                        if (d < minCD) minCD = d;
                      }
                    }
                    const prog = scoreWorld(level, res.world, startWorld, res.events);
                    nextFrontier.push({ world: res.world, score: minCD + prog * 0.35 });
                  }
                }
              }
            }
          }
        }
      }
    }
    nextFrontier.sort((a, b) => a.score - b.score);
    frontier = nextFrontier.slice(0, 14);
    if (!frontier.length) break;
  }
  return { found: foundCoins.size, total, missing: [...Array(total).keys()].filter(i => !foundCoins.has(i)) };
}

function verifySingleLevel(level, skipCoins) {
  const hStart = Date.now();
  const geoErrs = auditGeometryAndSafety(level);
  const tag = `Hole ${String(level.id).padStart(2, ' ')} (W${level.world} · ${level.theme}): ${level.name} [Par ${level.par}]`;

  if (geoErrs.length) {
    return { id: level.id, ok: false, tag, geoErrs, dt: (Date.now() - hStart) / 1000 };
  }

  const sol = findSolution(level, level.par);
  if (!sol) {
    return { id: level.id, ok: false, tag, failMsg: `No solution found within Par ${level.par}!`, dt: (Date.now() - hStart) / 1000 };
  }

  let coinRes = null;
  let coinsOk = true;
  if (!skipCoins && level.id >= 16 && (level.coins || []).length > 0) {
    coinRes = checkCoinsReachable(level, Math.min(4, level.par), sol.seenCoins);
    if (coinRes.found < coinRes.total) coinsOk = false;
  }

  return {
    id: level.id,
    ok: coinsOk,
    tag,
    strokes: sol.strokes,
    par: level.par,
    sample: sol.sample,
    coinRes,
    dt: (Date.now() - hStart) / 1000,
  };
}

// ---------------------------------------------------------------------------
// 6. Worker Thread Entry vs Main Parallel Orchestrator
// ---------------------------------------------------------------------------
if (!isMainThread) {
  const { levelIds, skipCoins } = workerData;
  const results = [];
  for (const id of levelIds) {
    const level = LEVELS.find(l => l.id === id);
    if (level) results.push(verifySingleLevel(level, skipCoins));
  }
  parentPort.postMessage(results);
} else {
  const tStart = Date.now();
  const onlyArg = process.argv.find(a => a.startsWith('--hole='));
  const onlyId = onlyArg ? Number(onlyArg.split('=')[1]) : null;
  const skipCoins = process.argv.includes('--no-coins');
  const targetLevels = onlyId ? LEVELS.filter(l => l.id === onlyId) : LEVELS;

  console.log(`=== TINKER PUTT GRAND EXPANSION: ${LEVELS.length}-Hole (${WORLDS.length}-World) Physics Audit ===\n`);

  async function runAll() {
    let results;
    if (targetLevels.length === 1) {
      results = [verifySingleLevel(targetLevels[0], skipCoins)];
    } else {
      const numWorkers = Math.min(targetLevels.length, Math.max(2, Math.min(14, os.cpus().length)));
      // Interleave hard holes across workers (longest holes first: descending par + expansion)
      const sorted = [...targetLevels].sort((a, b) => (b.par * 10 + (b.id >= 16 ? 5 : 0)) - (a.par * 10 + (a.id >= 16 ? 5 : 0)));
      const buckets = Array.from({ length: numWorkers }, () => []);
      sorted.forEach((lvl, i) => buckets[i % numWorkers].push(lvl.id));

      const thisFile = fileURLToPath(import.meta.url);
      const promises = buckets
        .filter(b => b.length > 0)
        .map(levelIds => new Promise((resolve, reject) => {
          const worker = new Worker(thisFile, { workerData: { levelIds, skipCoins } });
          worker.on('message', resolve);
          worker.on('error', reject);
          worker.on('exit', code => {
            if (code !== 0) reject(new Error(`Worker exited with code ${code}`));
          });
        }));
      results = (await Promise.all(promises)).flat();
      results.sort((a, b) => a.id - b.id);
    }

    let allOk = true;
    let passedCount = 0;
    for (const r of results) {
      if (r.geoErrs) {
        console.error(`FAIL ${r.tag} (${r.dt.toFixed(2)}s)`);
        for (const e of r.geoErrs) console.error(`  GEO/SAFETY ERROR: ${e}`);
        allOk = false;
        continue;
      }
      if (r.failMsg) {
        console.error(`FAIL ${r.tag} — ${r.failMsg} (${r.dt.toFixed(2)}s)`);
        allOk = false;
        continue;
      }
      let coinMsg = '';
      if (r.coinRes) {
        if (r.coinRes.found < r.coinRes.total) {
          coinMsg = ` | COINS FAIL ${r.coinRes.found}/${r.coinRes.total} (missing idx: ${r.coinRes.missing.join(',')})`;
          allOk = false;
        } else {
          coinMsg = ` | Coins ${r.coinRes.found}/${r.coinRes.total} OK`;
        }
      }
      if (r.ok) {
        passedCount++;
        console.log(`PASS ${r.tag} — ${r.strokes}/${r.par} strokes${coinMsg} (${r.dt.toFixed(2)}s)`);
      } else {
        console.error(`FAIL ${r.tag} — ${r.strokes}/${r.par} strokes${coinMsg} (${r.dt.toFixed(2)}s)`);
      }
      console.log(`     Line: ${r.sample.map(s => `[${s.ball}:${s.mode}@${s.deg}° p=${s.power}${s.wait ? ` w=${s.wait}` : ''}${s.events.length ? ' {' + s.events.join(',') + '}' : ''}]`).join(' -> ')}`);
    }

    const totalSecs = ((Date.now() - tStart) / 1000).toFixed(2);
    console.log(`\nAudit result: ${passedCount}/${targetLevels.length} HOLES VERIFIED in ${totalSecs}s — ${allOk ? 'ALL PASS!' : 'NEEDS TUNING!'}`);
    process.exit(allOk ? 0 : 1);
  }

  runAll().catch(err => {
    console.error(err);
    process.exit(1);
  });
}
