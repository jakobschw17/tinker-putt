// ============================================================================
// TINKER PUTT — 27 Handcrafted Multi-Stage Puzzle Dioramas Across 9 Worlds
// Logical board space: 1120 x 680
// ============================================================================

import { EXPANSION_LEVELS } from './levels_expansion.js';

export const BOARD_W = 1120;
export const BOARD_H = 680;

export const WORLDS = [
  { id: 1, name: 'Meadow Workshop', holes: [1, 2, 3], color: '#46b966', icon: '🌿' },
  { id: 2, name: 'Clockwork Canals', holes: [4, 5, 6], color: '#35a7ff', icon: '🌊' },
  { id: 3, name: 'Sunset Observatory', holes: [7, 8, 9], color: '#f59e0b', icon: '🌅' },
  { id: 4, name: 'Starlight Citadel', holes: [10, 11, 12], color: '#8b5cf6', icon: '✨' },
  { id: 5, name: 'Prism Sanctum', holes: [13, 14, 15], color: '#14b8a6', icon: '💎' },
  { id: 6, name: 'Blossom Teahouse', holes: [16, 17, 18], color: '#f472b6', icon: '🌸' },
  { id: 7, name: 'Copper Foundry', holes: [19, 20, 21], color: '#ea580c', icon: '⚙️' },
  { id: 8, name: 'Cloudtop Carousel', holes: [22, 23, 24], color: '#38bdf8', icon: '🎈' },
  { id: 9, name: 'Glowshroom Grotto', holes: [25, 26, 27], color: '#10b981', icon: '🍄' },
];

export const THEMES = {
  meadow: {
    name: 'Morning Meadow',
    skyTop: '#8cd6ff',
    skyMid: '#c8eeff',
    skyBottom: '#fff7dd',
    waterDeep: '#2498bc',
    waterLight: '#6de2f5',
    turfA: '#4fb866',
    turfB: '#5ec774',
    woodTop: '#f3cb8e',
    woodFront: '#c98b49',
    woodDark: '#7a4920',
    skirtTop: '#b97a45',
    skirtMid: '#8a552b',
    skirtBottom: '#5e3920',
    backdrop: 'clouds',
  },
  workshop: {
    name: 'Sunlit Workshop',
    skyTop: '#ffd99e',
    skyMid: '#ffedc7',
    skyBottom: '#fffaf0',
    waterDeep: '#2892ad',
    waterLight: '#65d1e6',
    turfA: '#4ab072',
    turfB: '#58bf80',
    woodTop: '#edc080',
    woodFront: '#bc7f3e',
    woodDark: '#6f421c',
    skirtTop: '#a86b38',
    skirtMid: '#7d4b24',
    skirtBottom: '#533017',
    backdrop: 'blueprint',
  },
  coast: {
    name: 'Coral Coast',
    skyTop: '#5cd9e6',
    skyMid: '#aef0f2',
    skyBottom: '#fff4d8',
    waterDeep: '#1783ad',
    waterLight: '#56d8ee',
    turfA: '#48be7b',
    turfB: '#57ce8a',
    woodTop: '#f6d29c',
    woodFront: '#cc9150',
    woodDark: '#7d4d23',
    skirtTop: '#c4864f',
    skirtMid: '#925d33',
    skirtBottom: '#633d20',
    backdrop: 'waves',
  },
  clockwork: {
    name: 'Sunset Clockwork',
    skyTop: '#ff8a6b',
    skyMid: '#ffc18c',
    skyBottom: '#ffefc7',
    waterDeep: '#286e96',
    waterLight: '#5ab4d6',
    turfA: '#48a46c',
    turfB: '#56b57b',
    woodTop: '#ebb56d',
    woodFront: '#b37132',
    woodDark: '#683a16',
    skirtTop: '#9c5d2c',
    skirtMid: '#703f1c',
    skirtBottom: '#4a2812',
    backdrop: 'gears',
  },
  frost: {
    name: 'Frost Peak',
    skyTop: '#6bb8f5',
    skyMid: '#b5e3ff',
    skyBottom: '#eef9ff',
    waterDeep: '#206fa3',
    waterLight: '#62c4ed',
    turfA: '#55b396',
    turfB: '#66c2a5',
    woodTop: '#e6caa3',
    woodFront: '#ad8961',
    woodDark: '#634930',
    skirtTop: '#8aa4bf',
    skirtMid: '#637d99',
    skirtBottom: '#42566e',
    backdrop: 'snow',
  },
  starlight: {
    name: 'Starlight Summit',
    skyTop: '#1c2150',
    skyMid: '#3a377a',
    skyBottom: '#6a599e',
    waterDeep: '#184b7d',
    waterLight: '#4697d1',
    turfA: '#3b9f77',
    turfB: '#49b287',
    woodTop: '#ecc382',
    woodFront: '#b37d3d',
    woodDark: '#633d19',
    skirtTop: '#765242',
    skirtMid: '#523836',
    skirtBottom: '#332229',
    backdrop: 'stars',
  },
  prism: {
    name: 'Crystal Conservatory',
    skyTop: '#7c5cdb',
    skyMid: '#d5a8ff',
    skyBottom: '#fff1e6',
    waterDeep: '#1c869c',
    waterLight: '#66e3df',
    turfA: '#42b89b',
    turfB: '#52c9ac',
    woodTop: '#f5d7b0',
    woodFront: '#c99768',
    woodDark: '#734b2e',
    skirtTop: '#9c7eb8',
    skirtMid: '#6d548a',
    skirtBottom: '#46345e',
    backdrop: 'crystals',
  },
  sakura: {
    name: 'Blossom Teahouse',
    skyTop: '#ffd6e5',
    skyMid: '#ffedf2',
    skyBottom: '#fffaf0',
    waterDeep: '#1d8a96',
    waterLight: '#6ee6df',
    turfA: '#50b370',
    turfB: '#60c480',
    woodTop: '#f5cfa2',
    woodFront: '#c95347',
    woodDark: '#6e231c',
    skirtTop: '#ad6544',
    skirtMid: '#7d442b',
    skirtBottom: '#522a19',
    backdrop: 'sakura',
  },
  forge: {
    name: 'Copper Foundry',
    skyTop: '#452c3f',
    skyMid: '#8a4d4c',
    skyBottom: '#e89d68',
    waterDeep: '#c95c1e',
    waterLight: '#ffbe4a',
    turfA: '#2e948e',
    turfB: '#3aa8a1',
    woodTop: '#f2c185',
    woodFront: '#ba6c39',
    woodDark: '#5c2d15',
    skirtTop: '#8c5236',
    skirtMid: '#613622',
    skirtBottom: '#3b1f13',
    backdrop: 'forge',
  },
  cloudtop: {
    name: 'Cloudtop Carousel',
    skyTop: '#5eb8ff',
    skyMid: '#b8e4ff',
    skyBottom: '#fffdf7',
    waterDeep: '#3a9de0',
    waterLight: '#96dcff',
    turfA: '#4ec29b',
    turfB: '#60d1ab',
    woodTop: '#fff7e6',
    woodFront: '#e0b86b',
    woodDark: '#7a5a26',
    skirtTop: '#d4a674',
    skirtMid: '#a67a50',
    skirtBottom: '#735032',
    backdrop: 'cloudtop',
  },
  grotto: {
    name: 'Glowshroom Grotto',
    skyTop: '#132a36',
    skyMid: '#1e4a57',
    skyBottom: '#2d6b6e',
    waterDeep: '#127d8a',
    waterLight: '#4cf0e2',
    turfA: '#33a378',
    turfB: '#42b588',
    woodTop: '#c4e3cc',
    woodFront: '#639c88',
    woodDark: '#264d46',
    skirtTop: '#3e6361',
    skirtMid: '#284547',
    skirtBottom: '#182b30',
    backdrop: 'grotto',
  },
};

function boxWalls(x, y, w, h, t = 14, sides = {}, layer = 0) {
  const res = [];
  if (sides.top !== false) res.push({ x: x - t, y: y - t, w: w + t * 2, h: t, height: 'tall', material: 'wood', layer });
  if (sides.bottom !== false) res.push({ x: x - t, y: y + h, w: w + t * 2, h: t, height: 'tall', material: 'wood', layer });
  if (sides.left !== false) res.push({ x: x - t, y: y, w: t, h: h, height: 'tall', material: 'wood', layer });
  if (sides.right !== false) res.push({ x: x + w, y: y, w: t, h: h, height: 'tall', material: 'wood', layer });
  return res;
}

export const LEVELS = [
  // ==========================================================================
  // HOLE 1: MAPLE COURTYARD (Par 2 · World 1: Morning Meadow)
  // Signature opener: 45° golden bank cushion, Chip-over-pond, Heavy crate shortcut!
  // ==========================================================================
  {
    id: 1,
    world: 1,
    name: 'Maple Courtyard',
    subtitle: 'Bank off the 45° brass cushion, CHIP over the koi pond, or smash the crate with HEAVY!',
    hint: 'Three clever lines! Bank gently East off the 45° bottom-right brass bumper for a Hole-in-One, CHIP over the pond for the Star Coin, or toggle HEAVY (4) to smash right through the wooden crate!',
    par: 2,
    theme: 'meadow',
    stickyCharges: 0,
    heavyCharges: 1,
    tee: { x: 265, y: 465 },
    cup: { x: 745, y: 215 },
    floors: [
      { x: 185, y: 125, w: 660, h: 430 },
    ],
    water: [
      { x: 405, y: 255, w: 195, h: 140 },
    ],
    waterfalls: [
      { x: 465, y: 555, w: 56 },
    ],
    zones: [
      { type: 'sand', x: 205, y: 145, w: 105, h: 85 },
    ],
    crates: [
      // Smashable wooden crate shortcut in the upper-left lane!
      { x: 398, y: 155, w: 36, h: 36 },
      { x: 398, y: 195, w: 36, h: 36 },
    ],
    walls: [
      ...boxWalls(185, 125, 660, 430, 14),
      // Low candy-striped picket fences around pond (CHIP hops clean over!)
      { x: 399, y: 248, w: 207, h: 10, height: 'low', material: 'fence' },
      { x: 399, y: 393, w: 207, h: 10, height: 'low', material: 'fence' },
      { x: 399, y: 255, w: 10, h: 140, height: 'low', material: 'fence' },
      { x: 596, y: 255, w: 10, h: 140, height: 'low', material: 'fence' },
      // Stone corner posts framing crate gap
      { x: 398, y: 125, w: 36, h: 28, height: 'tall', material: 'stone' },
      { x: 398, y: 233, w: 36, h: 18, height: 'tall', material: 'stone' },
    ],
    segments: [
      // Exact 45° golden brass bank cushion: east ray y=465 reflects straight north along x=745 into Cup!
      // Reflection centerline x + y = 745 + 465 + 25.45 = 1235.45
      { x1: 690.5, y1: 545, x2: 835, y2: 400.5, thickness: 14, height: 'tall', material: 'brass' },
    ],
    coins: [
      { x: 502, y: 205 }, // Risk-reward Star Coin right past the crate / chip arc!
    ],
    decor: [
      { type: 'tree', x: 118, y: 165, scale: 1.15 },
      { type: 'tree', x: 122, y: 505, scale: 0.95 },
      { type: 'tree', x: 912, y: 175, scale: 1.1 },
      { type: 'bush', x: 905, y: 495, scale: 1.05 },
      { type: 'flower', x: 215, y: 530, color: '#ff708d' },
      { type: 'flower', x: 238, y: 522, color: '#ffe066' },
      { type: 'flower', x: 815, y: 152, color: '#ffffff' },
    ],
  },

  // ==========================================================================
  // HOLE 2: CLICK-CLACK CROSSING (Par 3 · World 1: Morning Meadow)
  // Red/Blue Toggle Switch, Retracting Bridge & Gate, 1-shot bank-toggle line!
  // ==========================================================================
  {
    id: 2,
    world: 1,
    name: 'Click-Clack Crossing',
    subtitle: 'Bonk the Red/Blue Switch to raise the bridge & drop the gate — or bank it in one!',
    hint: 'Aim North-East into the underside of the Red/Blue Switch Bumper! A crisp glancing bank flips the Blue Bridge UP and drops the Red Gate right ahead of your ball!',
    par: 3,
    theme: 'meadow',
    initialToggle: 'red',
    stickyCharges: 0,
    heavyCharges: 0,
    tee: { x: 245, y: 405 },
    cup: { x: 845, y: 365 },
    floors: [
      { x: 145, y: 155, w: 365, h: 360 }, // West Island
      { x: 635, y: 155, w: 320, h: 360 }, // East Island
    ],
    bridges: [
      { x: 508, y: 305, w: 129, h: 116, channel: 'blue' },
    ],
    zones: [
      { type: 'sand', x: 895, y: 300, w: 48, h: 130 },
    ],
    walls: [
      // West island border (open east y=305..421)
      { x: 131, y: 141, w: 393, h: 14, height: 'tall', material: 'wood' },
      { x: 131, y: 515, w: 393, h: 14, height: 'tall', material: 'wood' },
      { x: 131, y: 155, w: 14, h: 360, height: 'tall', material: 'wood' },
      { x: 510, y: 155, w: 14, h: 150, height: 'tall', material: 'wood' },
      { x: 510, y: 421, w: 14, h: 94, height: 'tall', material: 'wood' },
      // East island border (open west y=305..421)
      { x: 621, y: 141, w: 348, h: 14, height: 'tall', material: 'wood' },
      { x: 621, y: 515, w: 348, h: 14, height: 'tall', material: 'wood' },
      { x: 955, y: 155, w: 14, h: 360, height: 'tall', material: 'wood' },
      { x: 621, y: 155, w: 14, h: 150, height: 'tall', material: 'wood' },
      { x: 621, y: 421, w: 14, h: 94, height: 'tall', material: 'wood' },
      // Tall Red Gate defending East Island (drops open when BLUE!)
      { x: 725, y: 158, w: 18, h: 354, height: 'tall', channel: 'red' },
    ],
    bumpers: [
      { x: 395, y: 268, r: 25, kind: 'toggle' },
      { x: 845, y: 225, r: 19, kind: 'spring', strength: 360 },
    ],
    coins: [
      { x: 785, y: 225 },
    ],
    circuits: [
      { kind: 'toggle', points: [[395, 268], [465, 268], [465, 363], [512, 363]] },
      { kind: 'toggle', points: [[632, 363], [734, 363]] },
    ],
    decor: [
      { type: 'tree', x: 84, y: 195, scale: 1.1 },
      { type: 'bush', x: 88, y: 475, scale: 1.0 },
      { type: 'tree', x: 1018, y: 200, scale: 1.1 },
      { type: 'flower', x: 185, y: 195, color: '#ffe066' },
      { type: 'flower', x: 910, y: 190, color: '#ff708d' },
    ],
  },

  // ==========================================================================
  // HOLE 3: HONEY & TIMBER (Par 3 · World 1: Sunlit Workshop)
  // Teaches STICKY (Honey Cliff-Grab!) & HEAVY (Crate Smash Shortcut!)
  // ==========================================================================
  {
    id: 3,
    world: 1,
    name: 'Honey & Timber',
    subtitle: 'Use STICKY (3) to glue dead-stop on cliff walls, or HEAVY (4) to smash crates!',
    hint: 'Two brilliant paths! South route: fire HEAVY (4) to smash through the Cracked Crates into a straight lane. North route: glide across the open-cliff Ice and use STICKY (3) to grab the wooden backstop pillar right next to the cup!',
    par: 3,
    theme: 'workshop',
    stickyCharges: 2,
    heavyCharges: 1,
    tee: { x: 205, y: 340 },
    cup: { x: 860, y: 235 },
    floors: [
      { x: 130, y: 140, w: 840, h: 400 },
    ],
    water: [
      // Open-edge abyss bay south-east of the cup
      { x: 640, y: 360, w: 335, h: 185 },
      // Central sunken moat
      { x: 365, y: 260, w: 235, h: 115 },
    ],
    zones: [
      // North Ice Expressway (no outer right wall — STICKY pillar saves you!)
      { type: 'ice', x: 315, y: 148, w: 580, h: 108 },
      // Sand cushion on lower bend
      { type: 'sand', x: 540, y: 455, w: 92, h: 78 },
    ],
    crates: [
      // Lower wooden crate barricade — smash with HEAVY for clean south approach!
      { x: 430, y: 405, w: 42, h: 42 },
      { x: 430, y: 452, w: 42, h: 42 },
      { x: 430, y: 496, w: 42, h: 42 },
    ],
    walls: [
      // Outer left & bottom-left walls (North-East rim is OPEN CLIFF except the Sticky Catcher Pillar!)
      { x: 116, y: 126, w: 14, h: 428, height: 'tall', material: 'wood' },
      { x: 130, y: 126, w: 590, h: 14, height: 'tall', material: 'wood' },
      { x: 130, y: 540, w: 515, h: 14, height: 'tall', material: 'wood' },
      // The HERO STICKY CATCHER PILLAR directly behind the cup on the open cliff!
      { x: 922, y: 190, w: 28, h: 105, height: 'tall', material: 'wood' },
      // Low fence guarding north-east bend from careless putts
      { x: 680, y: 265, w: 12, h: 92, height: 'low', material: 'fence' },
      // Stone block separating moat & crate tunnel
      { x: 365, y: 375, w: 62, h: 28, height: 'tall', material: 'stone' },
      { x: 475, y: 375, w: 125, h: 28, height: 'tall', material: 'stone' },
    ],
    pickups: [
      { x: 585, y: 495, kind: 'sticky' },
    ],
    coins: [
      { x: 650, y: 195 },
    ],
    decor: [
      { type: 'lantern', x: 940, y: 165 },
      { type: 'lantern', x: 940, y: 315 },
      { type: 'tree', x: 76, y: 175, scale: 1.05 },
      { type: 'bush', x: 78, y: 495, scale: 1.0 },
    ],
  },

  // ==========================================================================
  // HOLE 4: REVERSING MILL (Par 3 · World 2: Clockwork Canals)
  // Reversible Conveyor Belts + Floor Toggle Plate + Chip Restraint!
  // ==========================================================================
  {
    id: 4,
    world: 2,
    name: 'Reversing Mill',
    subtitle: 'Flip Red→Blue to REVERSE the conveyor belt — then CHIP over the trap plate!',
    hint: 'Hit the Toggle Bumper first so the belt reverses East AND the Red Bridge drops? Wait: Blue flips the belt EAST and opens the Red Gate! Then CHIP cleanly over the Floor Plate so you do not reverse it back!',
    par: 3,
    theme: 'workshop',
    initialToggle: 'red',
    stickyCharges: 1,
    heavyCharges: 0,
    tee: { x: 195, y: 340 },
    cup: { x: 925, y: 340 },
    floors: [
      { x: 120, y: 185, w: 300, h: 310 }, // West Mill Deck
      { x: 420, y: 255, w: 285, h: 170 }, // Conveyor Belt Span
      { x: 705, y: 185, w: 285, h: 310 }, // East Mill Deck
    ],
    conveyors: [
      // Pushes WEST when RED; flips to push EAST when BLUE!
      { x: 420, y: 265, w: 285, h: 150, dirX: -1, dirY: 0, speed: 215, invertChannel: 'blue' },
    ],
    zones: [
      { type: 'sand', x: 948, y: 200, w: 36, h: 280 },
    ],
    plates: [
      // Trap Floor Plate right after the conveyor! Rolling on it flips BLUE->RED, slamming Red Gate shut!
      { x: 735, y: 195, w: 62, h: 290, kind: 'toggle' },
    ],
    walls: [
      // West Deck walls
      { x: 106, y: 171, w: 328, h: 14, height: 'tall', material: 'wood' },
      { x: 106, y: 495, w: 328, h: 14, height: 'tall', material: 'wood' },
      { x: 106, y: 185, w: 14, h: 310, height: 'tall', material: 'wood' },
      { x: 420, y: 185, w: 14, h: 72, height: 'tall', material: 'wood' },
      { x: 420, y: 423, w: 14, h: 72, height: 'tall', material: 'wood' },
      // Conveyor rails
      { x: 420, y: 243, w: 285, h: 12, height: 'tall', material: 'wood' },
      { x: 420, y: 425, w: 285, h: 12, height: 'tall', material: 'wood' },
      // East Deck walls
      { x: 691, y: 171, w: 313, h: 14, height: 'tall', material: 'wood' },
      { x: 691, y: 495, w: 313, h: 14, height: 'tall', material: 'wood' },
      { x: 990, y: 185, w: 14, h: 310, height: 'tall', material: 'wood' },
      { x: 691, y: 185, w: 14, h: 72, height: 'tall', material: 'wood' },
      { x: 691, y: 423, w: 14, h: 72, height: 'tall', material: 'wood' },
      // Red Tall Gate guarding cup (OPEN when BLUE, shuts if you step on East Floor Plate!)
      { x: 832, y: 190, w: 18, h: 300, height: 'tall', channel: 'red' },
    ],
    bumpers: [
      // West Switch Bumper to flip belt EAST!
      { x: 315, y: 235, r: 23, kind: 'toggle' },
      // East safety reset bumper tucked bottom-left so never soft-locked
      { x: 765, y: 458, r: 16, kind: 'toggle' },
    ],
    coins: [
      { x: 560, y: 340 },
    ],
    circuits: [
      { kind: 'toggle', points: [[315, 235], [385, 235], [385, 340], [425, 340]] },
      { kind: 'toggle', points: [[766, 340], [841, 340]] },
    ],
    decor: [
      { type: 'lantern', x: 425, y: 155 },
      { type: 'lantern', x: 695, y: 155 },
      { type: 'lantern', x: 425, y: 525 },
      { type: 'lantern', x: 695, y: 525 },
    ],
  },

  // ==========================================================================
  // HOLE 5: OVER & UNDER (Par 3 · World 2: Clockwork Canals)
  // True 2-Layer Overpass Bridge! Roll UNDER the bridge -> Warp Pipe -> Roll OVER it!
  // ==========================================================================
  {
    id: 5,
    world: 2,
    name: 'Over & Under',
    subtitle: 'Roll UNDER the wooden overpass into the Gold Pipe, then cross right OVER it!',
    hint: 'Shoot straight North under the wooden overpass bridge down the accelerator slope into the Gold Warp Pipe! You will pop out on the Upper Deck and roll right OVER the bridge you just passed under!',
    par: 3,
    theme: 'coast',
    stickyCharges: 1,
    heavyCharges: 0,
    tee: { x: 560, y: 540, layer: 0 },
    cup: { x: 920, y: 340, layer: 1 },
    floors: [
      // Layer 0: Vertical Lower Canal running South -> North UNDER the overpass!
      { x: 445, y: 110, w: 230, h: 480, layer: 0 },
      // Layer 1: Elevated West Launch Deck & East Cup Deck connected by the Overpass!
      { x: 140, y: 245, w: 245, h: 190, layer: 1 },
      { x: 735, y: 245, w: 250, h: 190, layer: 1 },
    ],
    overpasses: [
      // Elevated Wooden Overpass Deck spanning RIGHT OVER the lower canal!
      { x: 380, y: 278, w: 360, h: 124 },
    ],
    zones: [
      // Lower Layer 0 downhill booster heading North into Gold Pipe IN!
      { type: 'slope', x: 465, y: 175, w: 190, h: 95, fx: 0, fy: -290, layer: 0 },
      // Upper Layer 1 uphill gentle challenge + sand catcher behind cup!
      { type: 'slope', x: 750, y: 280, w: 95, h: 120, fx: -160, fy: 0, layer: 1 },
      { type: 'sand', x: 942, y: 260, w: 36, h: 160, layer: 1 },
    ],
    walls: [
      // Layer 0 lower canal walls
      ...boxWalls(445, 110, 230, 480, 14, {}, 0),
      // Layer 1 West Deck walls (open east into overpass y=278..402)
      { x: 126, y: 231, w: 265, h: 14, height: 'tall', material: 'wood', layer: 1 },
      { x: 126, y: 435, w: 265, h: 14, height: 'tall', material: 'wood', layer: 1 },
      { x: 126, y: 245, w: 14, h: 190, height: 'tall', material: 'wood', layer: 1 },
      { x: 377, y: 245, w: 14, h: 35, height: 'tall', material: 'wood', layer: 1 },
      { x: 377, y: 400, w: 14, h: 35, height: 'tall', material: 'wood', layer: 1 },
      // Overpass safety side rails (Layer 1 ONLY — Layer 0 balls pass right underneath!)
      { x: 380, y: 266, w: 360, h: 12, height: 'tall', material: 'wood', layer: 1 },
      { x: 380, y: 402, w: 360, h: 12, height: 'tall', material: 'wood', layer: 1 },
      // Layer 1 East Deck walls (open west into overpass y=278..402)
      { x: 729, y: 231, w: 270, h: 14, height: 'tall', material: 'wood', layer: 1 },
      { x: 729, y: 435, w: 270, h: 14, height: 'tall', material: 'wood', layer: 1 },
      { x: 985, y: 245, w: 14, h: 190, height: 'tall', material: 'wood', layer: 1 },
      { x: 729, y: 245, w: 14, h: 35, height: 'tall', material: 'wood', layer: 1 },
      { x: 729, y: 400, w: 14, h: 35, height: 'tall', material: 'wood', layer: 1 },
    ],
    bumpers: [
      // Playful center spring obstacles in the lower canal so you pick a side lane!
      { x: 560, y: 445, r: 22, kind: 'spring', strength: 360, layer: 0 },
    ],
    pipes: [
      // Layer 0 IN -> Layer 1 OUT!
      { id: 'h5_in', x: 560, y: 148, r: 20, targetId: 'h5_out', mode: 'in', layer: 0, color: '#f5b83d' },
      { id: 'h5_out', x: 185, y: 340, r: 20, targetId: 'h5_in', mode: 'out', layer: 1, exitAngle: 0, exitBoost: 1.15, minExitSpeed: 210, color: '#f5b83d' },
    ],
    coins: [
      { x: 560, y: 340, layer: 1 }, // Hovering right on the center of the elevated overpass!
    ],
    decor: [
      { type: 'tree', x: 250, y: 155, scale: 1.05 },
      { type: 'tree', x: 870, y: 155, scale: 1.05 },
      { type: 'tree', x: 260, y: 530, scale: 1.0 },
      { type: 'bush', x: 865, y: 525, scale: 1.05 },
    ],
  },

  // ==========================================================================
  // HOLE 6: CLOCKWORK FERRY (Par 3 · World 2: Clockwork Canals)
  // Moving Clockwork Wooden Ferry Platform + STICKY Ride Option!
  // ==========================================================================
  {
    id: 6,
    world: 2,
    name: 'Clockwork Ferry',
    subtitle: 'Board the gliding Wooden Ferry when it docks — STICKY (3) glues right onto its deck!',
    hint: 'Wait for the Wooden Ferry to dock flush against West Pier! Roll gently onto the ferry (or activate STICKY [3] to clamp dead onto the ferry deck so you cannot overshoot!), ride across for the Star Coin, and putt off onto East Island!',
    par: 3,
    theme: 'coast',
    stickyCharges: 2,
    heavyCharges: 0,
    tee: { x: 205, y: 340 },
    cup: { x: 925, y: 340 },
    floors: [
      { x: 120, y: 190, w: 220, h: 300 }, // West Pier
      { x: 780, y: 190, w: 220, h: 300 }, // East Lighthouse Island
    ],
    movers: [
      // Gliding Wooden Clockwork Ferry docking flush (15px overlap + gentle pier pause!) at both piers!
      { x: 325, y: 270, x2: 640, y2: 270, w: 155, h: 140, period: 7.0, phase: 0, dwell: 0.24, kind: 'platform' },
      // Tall Wooden Backstop Wall mounted inside ferry's far right edge? Better: sliding guard near cup
      { x: 830, y: 205, x2: 830, y2: 400, w: 18, h: 75, period: 4.2, phase: 1.2, kind: 'wall' },
    ],
    zones: [
      { type: 'sand', x: 955, y: 210, w: 36, h: 260 },
    ],
    walls: [
      // West Pier walls (open east at ferry dock y=260..420)
      { x: 106, y: 176, w: 248, h: 14, height: 'tall', material: 'wood' },
      { x: 106, y: 490, w: 248, h: 14, height: 'tall', material: 'wood' },
      { x: 106, y: 190, w: 14, h: 300, height: 'tall', material: 'wood' },
      { x: 340, y: 190, w: 14, h: 70, height: 'tall', material: 'wood' },
      { x: 340, y: 420, w: 14, h: 70, height: 'tall', material: 'wood' },
      // East Island walls (open west at ferry dock y=260..420)
      { x: 766, y: 176, w: 248, h: 14, height: 'tall', material: 'wood' },
      { x: 766, y: 490, w: 248, h: 14, height: 'tall', material: 'wood' },
      { x: 1000, y: 190, w: 14, h: 300, height: 'tall', material: 'wood' },
      { x: 766, y: 190, w: 14, h: 70, height: 'tall', material: 'wood' },
      { x: 766, y: 420, w: 14, h: 70, height: 'tall', material: 'wood' },
    ],
    coins: [
      { x: 560, y: 340 },
    ],
    decor: [
      { type: 'tree', x: 64, y: 215, scale: 1.05 },
      { type: 'bush', x: 68, y: 465, scale: 1.0 },
      { type: 'tree', x: 1055, y: 215, scale: 1.1 },
      { type: 'lantern', x: 345, y: 165 },
      { type: 'lantern', x: 775, y: 165 },
    ],
  },

  // ==========================================================================
  // HOLE 7: TWIN LIGHTHOUSES (Par 3 · World 3: Sunset Observatory)
  // Attract + Repel Dual Magnets OR Heavy Immunity Crate Smash!
  // ==========================================================================
  {
    id: 7,
    world: 3,
    name: 'Twin Lighthouses',
    subtitle: 'Curve around the open-cliff Attract Magnet — or use HEAVY (4) to ignore the Repulsor & smash through!',
    hint: 'Two awesome strategies! North route: aim past the top-left tower at ~60% power so the Cyan Attract Magnet bends you cleanly around the open cliff. South route: activate HEAVY (4) to ignore the Orange Repulsor Magnet and smash the wooden crates!',
    par: 3,
    theme: 'coast',
    stickyCharges: 0,
    heavyCharges: 1,
    tee: { x: 245, y: 455 },
    cup: { x: 875, y: 445 },
    floors: [
      { x: 145, y: 115, w: 830, h: 445 },
    ],
    water: [
      // Central lagoon separating West & East except North Orbital Arc & South Crate Bridge!
      { x: 430, y: 355, w: 260, h: 115 },
    ],
    zones: [
      // North Ice Orbital Crescent (open ocean cliff above!)
      { type: 'ice', x: 335, y: 122, w: 450, h: 132 },
      // Sand Catchers
      { type: 'sand', x: 855, y: 505, w: 105, h: 42 },
      { type: 'sand', x: 160, y: 130, w: 78, h: 72 },
    ],
    crates: [
      // South Shortcut Barricade guarded by an Orange Repulsor Magnet (HEAVY ignores magnet AND smashes crates!)
      { x: 540, y: 476, w: 40, h: 38 },
      { x: 540, y: 516, w: 40, h: 38 },
    ],
    walls: [
      // West & East outer walls (NO northern wall — open ocean!)
      { x: 131, y: 115, w: 14, h: 459, height: 'tall', material: 'wood' },
      { x: 975, y: 115, w: 14, h: 459, height: 'tall', material: 'wood' },
      { x: 131, y: 560, w: 858, h: 14, height: 'tall', material: 'wood' },
      // Central Stone Lighthouse Monolith
      { x: 430, y: 255, w: 260, h: 102, height: 'tall', material: 'stone' },
    ],
    magnets: [
      // North Cyan Attract Magnet (curves shots around the open cliff!)
      { x: 560, y: 248, coreR: 23, fieldR: 210, strength: 880, polarity: 1 },
      // South Orange Repulsor Magnet (pushes normal balls away from the Crate Shortcut — HEAVY ignores it!)
      { x: 560, y: 485, coreR: 17, fieldR: 130, strength: 620, polarity: -1 },
    ],
    coins: [
      { x: 560, y: 162 },
    ],
    decor: [
      { type: 'tree', x: 78, y: 215, scale: 1.1 },
      { type: 'tree', x: 1040, y: 215, scale: 1.1 },
      { type: 'bush', x: 1035, y: 515, scale: 1.0 },
    ],
  },

  // ==========================================================================
  // HOLE 8: SKY CANNON ISLES (Par 3 · World 3: Sunset Observatory)
  // Interactive Sweeping Brass Cannon + Pinwheel Crosswind!
  // ==========================================================================
  {
    id: 8,
    world: 3,
    name: 'Sky Cannon Isles',
    subtitle: 'Roll into the sweeping Brass Cannon, wait for the angle, then CLICK / SPACE to FIRE!',
    hint: 'Tap gently into the Brass Cannon! Wait until the barrel aims slightly South-East across the sky gap, then press Space or Click to blast onto the East Island! Fight the North crosswind (or use STICKY!) to sink the cup.',
    par: 3,
    theme: 'clockwork',
    stickyCharges: 1,
    heavyCharges: 1,
    tee: { x: 185, y: 340 },
    cup: { x: 925, y: 225 },
    floors: [
      { x: 110, y: 215, w: 255, h: 250 }, // West Cannon Deck
      { x: 640, y: 145, w: 360, h: 390 }, // East Wind Island
    ],
    zones: [
      { type: 'sand', x: 955, y: 160, w: 38, h: 145 },
      { type: 'ice', x: 660, y: 295, w: 210, h: 175 },
    ],
    cannons: [
      // Sweeping Brass Cannon! Aim between -32° and +25° across the chasm!
      { x: 300, y: 340, r: 24, minAngle: -0.58, maxAngle: 0.44, sweepSpeed: 1.65, power: 580, vz: 365 },
    ],
    fans: [
      // Pinwheel Fan blowing NORTH across East Island!
      { x: 665, y: 295, w: 205, h: 175, dirX: 0, dirY: -1, strength: 195 },
    ],
    crates: [
      // Crates guarding direct approach to Cup — cannonball blasts right through them OR HEAVY smashes them!
      { x: 845, y: 175, w: 38, h: 38 },
      { x: 845, y: 218, w: 38, h: 38 },
    ],
    walls: [
      ...boxWalls(110, 215, 255, 250, 14),
      ...boxWalls(640, 145, 360, 390, 14),
      // Interior stone divider on East Island
      { x: 845, y: 262, w: 155, h: 18, height: 'tall', material: 'stone' },
      { x: 845, y: 145, w: 38, h: 28, height: 'tall', material: 'stone' },
    ],
    coins: [
      { x: 760, y: 385 },
    ],
    decor: [
      { type: 'lantern', x: 380, y: 200 },
      { type: 'lantern', x: 380, y: 480 },
      { type: 'lantern', x: 622, y: 135 },
      { type: 'tree', x: 1052, y: 455, scale: 1.05 },
    ],
  },

  // ==========================================================================
  // HOLE 9: GRAND GEARWORKS (Par 3 · World 3: Sunset Observatory)
  // 3-Vane Rotating Clockwork Chain Reaction + One-Way Saloon Gate!
  // ==========================================================================
  {
    id: 9,
    world: 3,
    name: 'Grand Gearworks',
    subtitle: 'Shoot straight North into Trigger Vane A to shift ALL 3 brass gears in one chain reaction!',
    hint: 'Full power straight NORTH (-90°) into the top-left Brass Vane! It bounces you East along the ice gallery, swings the center Brass Gate OPEN, and rotates the far-right Vane to bank you straight South through the One-Way Gate into the Cup!',
    par: 3,
    theme: 'clockwork',
    gearInitial: { '0': 0 },
    stickyCharges: 1,
    heavyCharges: 0,
    tee: { x: 255, y: 485 },
    cup: { x: 865, y: 475 },
    floors: [
      { x: 165, y: 120, w: 790, h: 435 },
    ],
    zones: [
      // Sleek Ice gallery across the top so the 3-vane chain glides all the way to the cup!
      { type: 'ice', x: 275, y: 165, w: 575, h: 112 },
      { type: 'sand', x: 795, y: 515, w: 145, h: 34 },
    ],
    walls: [
      ...boxWalls(165, 120, 790, 435, 14),
      { x: 350, y: 295, w: 405, h: 18, height: 'tall', material: 'stone' },
      { x: 737, y: 295, w: 18, h: 260, height: 'tall', material: 'stone' },
    ],
    oneways: [
      // One-way saloon gate at entrance to Cup Vault (allows SOUTH entry, prevents bouncing back North!)
      { x1: 760, y1: 355, x2: 948, y2: 355, dirX: 0, dirY: 1 },
    ],
    vanes: [
      // Exact 45° symmetry math! Ball travels North x=255 -> reflects East along y=225!
      // x + y = 255 + 225 - 25.45 = 454.55 -> pivot (227.3, 227.3)? Wait: contact line x+y = cx+cy+25.45 = 480 -> cx+cy = 454.55 -> (236, 218.5)
      {
        id: 'vA', cx: 241, cy: 213.5, halfLen: 58, thickness: 14,
        angle0: -Math.PI / 4, angle1: Math.PI / 4,
        group: 0, rotatesOnHit: true, height: 'tall',
      },
      // Center Vane B: vertical (blocks y=225) -> horizontal at y=172 (wide open!)
      {
        id: 'vB', cx: 560, cy: 172, halfLen: 54, thickness: 14,
        angle0: Math.PI / 2, angle1: 0,
        group: 0, rotatesOnHit: false, height: 'tall',
      },
      // Far-Right Vane C: starts '/' -> flips to '\' reflecting East along y=225 -> South along x=865!
      // x - y = 865 - 225 + 25.45 = 665.45 -> pivot (879, 213.5)
      {
        id: 'vC', cx: 879, cy: 213.5, halfLen: 58, thickness: 14,
        angle0: -Math.PI / 4, angle1: Math.PI / 4,
        group: 0, rotatesOnHit: false, height: 'tall',
      },
    ],
    bumpers: [
      // Manual gear button in lower hall
      { x: 550, y: 440, r: 24, kind: 'gear', gearGroup: 0 },
    ],
    coins: [
      { x: 560, y: 225 },
    ],
    circuits: [
      { kind: 'gear', points: [[241, 213.5], [560, 172], [879, 213.5]] },
      { kind: 'gear', points: [[550, 440], [550, 315], [560, 172]] },
    ],
    decor: [
      { type: 'lantern', x: 118, y: 145 },
      { type: 'lantern', x: 1002, y: 145 },
      { type: 'lantern', x: 118, y: 530 },
      { type: 'lantern', x: 1002, y: 530 },
    ],
  },

  // ==========================================================================
  // HOLE 10: GLACIER PINBALL VAULT (Par 4 · World 4: Frost Peak)
  // Frost Peak Open-Cliff Ice Rink + Spring Pinball + Sticky Ledge + Heavy Crates!
  // ==========================================================================
  {
    id: 10,
    world: 4,
    name: 'Glacier Pinball Vault',
    subtitle: 'Open snowy cliffs! Use Spring Bumpers, Caramel Sand catchers, STICKY grabs & HEAVY smash!',
    hint: 'On open ice you glide forever! Bounce off the South Spring Bumper into the Sand Catcher behind the cup, OR smash the north Cracked Crates with HEAVY to open a direct upper chute, using STICKY if you need an emergency brake!',
    par: 4,
    theme: 'frost',
    stickyCharges: 2,
    heavyCharges: 1,
    tee: { x: 205, y: 465 },
    cup: { x: 875, y: 235 },
    floors: [
      { x: 130, y: 135, w: 830, h: 410 },
    ],
    water: [
      { x: 700, y: 365, w: 265, h: 185 },
    ],
    zones: [
      { type: 'ice', x: 290, y: 142, w: 662, h: 220 },
      { type: 'ice', x: 290, y: 362, w: 408, h: 175 },
      // Caramel Sand Brake Catchers!
      { type: 'sand', x: 520, y: 148, w: 115, h: 72 },
      { type: 'sand', x: 912, y: 150, w: 42, h: 175 },
      { type: 'sand', x: 805, y: 142, w: 115, h: 38 },
    ],
    crates: [
      { x: 472, y: 155, w: 38, h: 42 },
      { x: 472, y: 202, w: 38, h: 42 },
    ],
    walls: [
      { x: 116, y: 121, w: 14, h: 438, height: 'tall', material: 'wood' },
      { x: 130, y: 545, w: 575, h: 14, height: 'tall', material: 'wood' },
      { x: 130, y: 121, w: 390, h: 14, height: 'tall', material: 'wood' },
      // Central Glacier Stone Bastion
      { x: 445, y: 255, w: 135, h: 135, height: 'tall', material: 'stone' },
      // Small Sticky Catcher Post on East Ice Edge
      { x: 952, y: 185, w: 16, h: 115, height: 'tall', material: 'wood' },
    ],
    segments: [
      { x1: 138, y1: 215, x2: 212, y2: 144, thickness: 14, height: 'tall', material: 'wood' },
    ],
    bumpers: [
      { x: 635, y: 478, r: 26, kind: 'spring', strength: 450 },
      { x: 355, y: 245, r: 20, kind: 'spring', strength: 380 },
      { x: 750, y: 300, r: 18, kind: 'spring', strength: 340 },
    ],
    pickups: [
      { x: 365, y: 475, kind: 'sticky' },
    ],
    coins: [
      { x: 580, y: 185 },
    ],
    decor: [
      { type: 'tree', x: 88, y: 175, scale: 1.0 },
      { type: 'tree', x: 90, y: 495, scale: 0.92 },
      { type: 'lantern', x: 985, y: 145 },
    ],
  },

  // ==========================================================================
  // HOLE 11: CHRONOMETER SPIRE (Par 4 · World 4: Starlight Summit)
  // Overpass Tunnel + Toggle Switch + Reversing Belt + Warp Pipe + Wind Fan!
  // ==========================================================================
  {
    id: 11,
    world: 4,
    name: 'Chronometer Spire',
    subtitle: 'Switch the belt, ride the tunnel into the Warp Pipe, and conquer the Starlight Overpass!',
    hint: '1) Bump the Red/Blue Switch on the West Deck to flip the belt EAST and spin up the Blue Tailwind! 2) Ride the conveyor UNDER the Overpass straight into the Gold Pipe. 3) Emerge on the Layer 1 Overpass and glide straight East with the Tailwind into the Cup!',
    par: 4,
    theme: 'starlight',
    initialToggle: 'red',
    stickyCharges: 1,
    heavyCharges: 1,
    tee: { x: 180, y: 465, layer: 0 },
    cup: { x: 925, y: 270, layer: 1 },
    floors: [
      // Layer 0: West Switch Deck + Lower Belt Corridor heading East -> North into Pipe
      { x: 115, y: 345, w: 275, h: 215, layer: 0 },
      { x: 390, y: 385, w: 420, h: 145, layer: 0 },
      { x: 700, y: 140, w: 140, h: 255, layer: 0 },
      // Layer 1: Upper Starlight Launch Terrace + Cup Citadel connected by Overpass!
      { x: 140, y: 175, w: 235, h: 155, layer: 1 },
      { x: 790, y: 175, w: 205, h: 185, layer: 1 },
    ],
    overpasses: [
      // Elevated Overpass crossing cleanly over the lower corridor!
      { x: 370, y: 215, w: 425, h: 110 },
    ],
    conveyors: [
      // Lower belt reverses to EAST when BLUE!
      { x: 395, y: 395, w: 300, h: 125, dirX: -1, dirY: 0, speed: 225, invertChannel: 'blue', layer: 0 },
    ],
    zones: [
      { type: 'slope', x: 710, y: 245, w: 120, h: 115, fx: 0, fy: -260, layer: 0 },
      { type: 'sand', x: 948, y: 190, w: 38, h: 155, layer: 1 },
    ],
    fans: [
      // Blue Tailwind blowing EAST across the Layer 1 Overpass!
      { x: 375, y: 215, w: 415, h: 110, dirX: 1, dirY: 0, strength: 260, channel: 'blue', layer: 1 },
    ],
    walls: [
      // Layer 0 walls
      { x: 101, y: 331, w: 303, h: 14, height: 'tall', material: 'wood', layer: 0 },
      { x: 101, y: 560, w: 303, h: 14, height: 'tall', material: 'wood', layer: 0 },
      { x: 101, y: 345, w: 14, h: 215, height: 'tall', material: 'wood', layer: 0 },
      { x: 390, y: 345, w: 14, h: 42, height: 'tall', material: 'wood', layer: 0 },
      { x: 390, y: 530, w: 14, h: 35, height: 'tall', material: 'wood', layer: 0 },
      { x: 390, y: 373, w: 312, h: 12, height: 'tall', material: 'wood', layer: 0 },
      { x: 390, y: 530, w: 434, h: 14, height: 'tall', material: 'wood', layer: 0 },
      { x: 840, y: 140, w: 14, h: 404, height: 'tall', material: 'wood', layer: 0 },
      { x: 686, y: 140, w: 14, h: 245, height: 'tall', material: 'wood', layer: 0 },
      { x: 686, y: 126, w: 168, h: 14, height: 'tall', material: 'wood', layer: 0 },
      // Layer 1 walls + overpass rails
      { x: 126, y: 161, w: 255, h: 14, height: 'tall', material: 'wood', layer: 1 },
      { x: 126, y: 330, w: 255, h: 14, height: 'tall', material: 'wood', layer: 1 },
      { x: 126, y: 175, w: 14, h: 155, height: 'tall', material: 'wood', layer: 1 },
      { x: 370, y: 203, w: 425, h: 12, height: 'tall', material: 'wood', layer: 1 },
      { x: 370, y: 325, w: 425, h: 12, height: 'tall', material: 'wood', layer: 1 },
      { x: 785, y: 161, w: 224, h: 14, height: 'tall', material: 'wood', layer: 1 },
      { x: 785, y: 360, w: 224, h: 14, height: 'tall', material: 'wood', layer: 1 },
      { x: 995, y: 175, w: 14, h: 185, height: 'tall', material: 'wood', layer: 1 },
      // Low fence hurdle on Overpass (CHIP hops right over with the tailwind!)
      { x: 625, y: 218, w: 12, h: 104, height: 'low', material: 'fence', layer: 1 },
    ],
    segments: [
      // 45° bottom-right corner kicker sending belt ball cleanly North into Pipe!
      { x1: 755, y1: 525, x2: 832, y2: 448, thickness: 14, height: 'tall', material: 'brass', layer: 0 },
    ],
    bumpers: [
      { x: 315, y: 405, r: 22, kind: 'toggle', layer: 0 },
    ],
    pipes: [
      { id: 'h11_in', x: 770, y: 185, r: 20, targetId: 'h11_out', mode: 'in', layer: 0, color: '#a78bfa' },
      { id: 'h11_out', x: 190, y: 270, r: 20, targetId: 'h11_in', mode: 'out', layer: 1, exitAngle: 0, exitBoost: 1.0, minExitSpeed: 210, color: '#a78bfa' },
    ],
    coins: [
      { x: 560, y: 270, layer: 1 },
    ],
    circuits: [
      { kind: 'toggle', points: [[315, 405], [395, 455]] },
    ],
    decor: [
      { type: 'lantern', x: 86, y: 180 },
      { type: 'lantern', x: 1035, y: 180 },
      { type: 'lantern', x: 86, y: 550 },
      { type: 'tree', x: 925, y: 475, scale: 1.0 },
    ],
  },

  // ==========================================================================
  // HOLE 12: THE ROYAL CONTRAPTION (Par 5 · World 4: Starlight Summit Finale!)
  // Magnet Curve -> Toggle Switch -> Blue Bridge + Ice Tailwind -> Warp Pipe
  // -> Heavy Crate Smash OR Floor Plate Chip Finale into the Starlight Crown!
  // ==========================================================================
  {
    id: 12,
    world: 4,
    name: 'The Royal Contraption',
    subtitle: 'The grand finale! Magnet curve, switch bridge, ice tailwind, warp pipe & chip finish!',
    hint: '1) Sling around the Magnet to bump the Toggle Switch (raises Blue Bridge & Tailwind!). 2) Ride the Blue Bridge & Ice Tailwind straight into the Gold Pipe. 3) Emerge on the Starlight Terrace, then CHIP over the Floor Plate & Parapet (or smash the side crate with HEAVY!) into the Crown Cup!',
    par: 5,
    theme: 'starlight',
    initialToggle: 'red',
    stickyCharges: 2,
    heavyCharges: 1,
    tee: { x: 165, y: 495 },
    cup: { x: 905, y: 175 },
    floors: [
      { x: 105, y: 335, w: 350, h: 225 }, // Island 1: Magnet Launch
      { x: 575, y: 340, w: 365, h: 215 }, // Island 2: Ice Tailwind Runway
      { x: 130, y: 100, w: 860, h: 150 }, // Island 3: Royal Crown Terrace
    ],
    bridges: [
      { x: 453, y: 392, w: 124, h: 112, channel: 'blue' },
    ],
    zones: [
      { type: 'ice', x: 585, y: 390, w: 255, h: 115 },
      { type: 'sand', x: 340, y: 110, w: 145, h: 130 },
      { type: 'sand', x: 942, y: 110, w: 40, h: 130 },
    ],
    fans: [
      { x: 580, y: 390, w: 265, h: 115, dirX: 1, dirY: 0, strength: 320, channel: 'blue' },
    ],
    magnets: [
      { x: 305, y: 418, coreR: 20, fieldR: 140, strength: 540, polarity: 1 },
    ],
    plates: [
      { x: 555, y: 110, w: 72, h: 130, kind: 'toggle' },
    ],
    crates: [
      // Bonus crate vault hiding a Star Coin on Island 3's northern edge? Keep clear of main chip lane!
      { x: 750, y: 112, w: 36, h: 36 },
    ],
    walls: [
      // Island 1 walls (open east y=392..504)
      { x: 91, y: 321, w: 378, h: 14, height: 'tall', material: 'wood' },
      { x: 91, y: 560, w: 378, h: 14, height: 'tall', material: 'wood' },
      { x: 91, y: 335, w: 14, h: 225, height: 'tall', material: 'wood' },
      { x: 455, y: 335, w: 14, h: 57, height: 'tall', material: 'wood' },
      { x: 455, y: 504, w: 14, h: 56, height: 'tall', material: 'wood' },
      // Pillar on Island 1
      { x: 255, y: 438, w: 98, h: 122, height: 'tall', material: 'stone' },

      // Island 2 walls (open west y=392..504)
      { x: 561, y: 326, w: 393, h: 14, height: 'tall', material: 'wood' },
      { x: 561, y: 555, w: 393, h: 14, height: 'tall', material: 'wood' },
      { x: 940, y: 340, w: 14, h: 215, height: 'tall', material: 'wood' },
      { x: 561, y: 340, w: 14, h: 52, height: 'tall', material: 'wood' },
      { x: 561, y: 504, w: 14, h: 51, height: 'tall', material: 'wood' },

      // Island 3 Crown Terrace walls
      ...boxWalls(130, 100, 860, 150, 14),
      // Red Tall Gate (OPEN while BLUE, shuts if you roll over the Floor Plate!)
      { x: 655, y: 105, w: 18, h: 140, height: 'tall', channel: 'red' },
      // Low Starlight Parapet right past plate (CHIP hops clean over!)
      { x: 682, y: 105, w: 12, h: 140, height: 'low', material: 'fence' },
    ],
    bumpers: [
      { x: 405, y: 512, r: 23, kind: 'toggle' },
      // Island 3 safety reset switch tucked top-left
      { x: 275, y: 132, r: 16, kind: 'toggle' },
    ],
    pipes: [
      { id: 'h12_in', x: 890, y: 448, r: 21, targetId: 'h12_out', mode: 'in', color: '#f5b83d' },
      { id: 'h12_out', x: 182, y: 175, r: 21, targetId: 'h12_in', mode: 'out', exitAngle: 0, exitBoost: 0.92, minExitSpeed: 220, color: '#f5b83d' },
    ],
    coins: [
      { x: 705, y: 448 },
      { x: 768, y: 130 },
    ],
    circuits: [
      { kind: 'toggle', points: [[405, 512], [405, 448], [455, 448]] },
      { kind: 'toggle', points: [[575, 448], [625, 448]] },
      { kind: 'toggle', points: [[591, 175], [664, 175]] },
    ],
    decor: [
      { type: 'lantern', x: 82, y: 115 },
      { type: 'lantern', x: 1036, y: 115 },
      { type: 'lantern', x: 515, y: 315 },
      { type: 'lantern', x: 995, y: 448 },
      { type: 'tree', x: 1005, y: 525, scale: 1.0 },
    ],
  },

  // ==========================================================================
  // HOLE 13: DOUBLE VISION (Par 3 · World 5: Prism Sanctum)
  // Introduces Crystal Split Prism + Twin-Ball Switching + Emerald Hold-Down Plate!
  // ==========================================================================
  {
    id: 13,
    world: 5,
    name: 'Double Vision',
    subtitle: 'Split into Twin Balls at the Crystal Prism! Park Twin A on the Emerald Pad to hold the bridge UP for Twin B!',
    hint: 'Shoot East through the Crystal Prism to split into Twin A & B! Park Twin A inside the sand-cushioned Emerald Hold-Down Pad (top-right of Island 1), then press Tab (or click Twin B) to cross the Emerald Bridge into the Cup!',
    par: 3,
    theme: 'prism',
    stickyCharges: 1,
    heavyCharges: 0,
    tee: { x: 195, y: 340 },
    cup: { x: 895, y: 390 },
    floors: [
      { x: 120, y: 145, w: 435, h: 390 }, // West Prism Terrace
      { x: 685, y: 145, w: 300, h: 390 }, // East Sanctum
    ],
    bridges: [
      // Rises ONLY while a twin rests on the Emerald Hold-Down Plate!
      { x: 553, y: 350, w: 134, h: 125, channel: 'emerald' },
    ],
    prisms: [
      { x: 305, y: 340, r: 22, spreadAngle: 0.42 },
    ],
    holdPlates: [
      { x: 430, y: 175, w: 96, h: 96, channel: 'emerald' },
    ],
    zones: [
      // Sand cushion right inside the Hold-Down Plate so Twin A parks effortlessly!
      { type: 'sand', x: 432, y: 177, w: 92, h: 92 },
      // Sand backstop behind cup
      { type: 'sand', x: 938, y: 325, w: 38, h: 165 },
    ],
    walls: [
      // West Terrace walls (open east at bridge mouth y=350..475)
      { x: 106, y: 131, w: 463, h: 14, height: 'tall', material: 'wood' },
      { x: 106, y: 535, w: 463, h: 14, height: 'tall', material: 'wood' },
      { x: 106, y: 145, w: 14, h: 390, height: 'tall', material: 'wood' },
      { x: 555, y: 145, w: 14, h: 205, height: 'tall', material: 'wood' },
      { x: 555, y: 475, w: 14, h: 60, height: 'tall', material: 'wood' },
      // East Sanctum walls (open west at bridge mouth y=350..475)
      { x: 671, y: 131, w: 328, h: 14, height: 'tall', material: 'wood' },
      { x: 671, y: 535, w: 328, h: 14, height: 'tall', material: 'wood' },
      { x: 985, y: 145, w: 14, h: 390, height: 'tall', material: 'wood' },
      { x: 671, y: 145, w: 14, h: 205, height: 'tall', material: 'wood' },
      { x: 671, y: 475, w: 14, h: 60, height: 'tall', material: 'wood' },
      // Emerald Citadel Gate (SOLID until held down by a twin — prevents chipping solo!)
      { x: 762, y: 148, w: 18, h: 384, height: 'tall', channel: '!emerald' },
    ],
    coins: [
      { x: 855, y: 215 },
    ],
    circuits: [
      { kind: 'emerald', points: [[478, 223], [525, 223], [525, 391], [555, 391]] },
      { kind: 'emerald', points: [[685, 391], [771, 391]] },
    ],
    decor: [
      { type: 'lantern', x: 78, y: 165 },
      { type: 'lantern', x: 1028, y: 165 },
      { type: 'tree', x: 76, y: 505, scale: 1.0 },
      { type: 'bush', x: 1025, y: 500, scale: 1.0 },
    ],
  },

  // ==========================================================================
  // HOLE 14: SYNCHRONIZED SWITCHES (Par 4 · World 5: Prism Sanctum)
  // Twin-Ball Ice Parking + Hold-Down Gate + Warp Pipe + Chip Over Fence!
  // ==========================================================================
  {
    id: 14,
    world: 5,
    name: 'Synchronized Switches',
    subtitle: 'Send Twin A onto the Glacier Hold Pad to open the Warp Pipe Vault for Twin B!',
    hint: 'Split at the Crystal Prism! Twin A glides North across the ice into the Caramel Sand Hold-Down Pad, dropping the Emerald Gate around the Gold Pipe below! Switch to Twin B (Tab), zip through the Gold Pipe, and CHIP over the low fence into the Cup!',
    par: 4,
    theme: 'prism',
    stickyCharges: 1,
    heavyCharges: 0,
    tee: { x: 185, y: 340 },
    cup: { x: 910, y: 225 },
    floors: [
      { x: 110, y: 130, w: 485, h: 420 }, // West Prism Split Hall
      { x: 690, y: 130, w: 300, h: 420 }, // East Crystal Gallery
    ],
    prisms: [
      { x: 285, y: 340, r: 22, spreadAngle: 0.48 },
    ],
    holdPlates: [
      { x: 465, y: 155, w: 102, h: 102, channel: 'emerald' },
    ],
    zones: [
      { type: 'ice', x: 325, y: 145, w: 140, h: 120 },
      { type: 'sand', x: 468, y: 158, w: 96, h: 96 }, // Cushioned hold-plate!
      { type: 'sand', x: 942, y: 145, w: 40, h: 160 },
    ],
    walls: [
      ...boxWalls(110, 130, 485, 420, 14),
      ...boxWalls(690, 130, 300, 420, 14),
      // Horizontal divider on West Hall separating Upper Hold Lane from Lower Pipe Lane
      { x: 345, y: 328, w: 250, h: 18, height: 'tall', material: 'stone' },
      // Emerald Gate guarding the Gold Warp Pipe on West Hall (DROPS OPEN when Twin A parks on Hold Plate!)
      { x: 468, y: 346, w: 18, h: 204, height: 'tall', channel: '!emerald' },
      // Low Candy Fence across East Gallery (CHIP hops cleanly over!)
      { x: 694, y: 332, w: 292, h: 12, height: 'low', material: 'fence' },
    ],
    pipes: [
      { id: 'h14_in', x: 540, y: 455, r: 20, targetId: 'h14_out', mode: 'in', color: '#34d399' },
      { id: 'h14_out', x: 745, y: 455, r: 20, targetId: 'h14_in', mode: 'out', exitAngle: -Math.PI / 4, exitBoost: 0.9, minExitSpeed: 190, color: '#34d399' },
    ],
    bumpers: [
      { x: 895, y: 455, r: 22, kind: 'spring', strength: 360 },
    ],
    coins: [
      { x: 775, y: 225 },
    ],
    circuits: [
      { kind: 'emerald', points: [[516, 257], [516, 315], [477, 315], [477, 348]] },
    ],
    decor: [
      { type: 'lantern', x: 642, y: 155 },
      { type: 'lantern', x: 642, y: 525 },
      { type: 'tree', x: 64, y: 170, scale: 1.0 },
      { type: 'tree', x: 1042, y: 495, scale: 1.0 },
    ],
  },

  // ==========================================================================
  // HOLE 15: PRISM SYMPHONY (Par 5 · World 5: Prism Sanctum Grand Finale!)
  // Split Prism + Brass Cannon onto Hold-Down Vault + Emerald Bridge + Heavy Crates!
  // ==========================================================================
  {
    id: 15,
    world: 5,
    name: 'Prism Symphony',
    subtitle: 'Fire Twin A from the Brass Cannon into the Hold Vault, then smash Twin B across the Emerald Bridge!',
    hint: '1) Split at the Crystal Prism. 2) Roll Twin A into the Brass Cannon and FIRE East into the Sand-cushioned Emerald Hold Vault! 3) Switch to Twin B (Tab), cross the raised Emerald Bridge, and use HEAVY (4) to smash the Cracked Crates straight into the Royal Cup!',
    par: 5,
    theme: 'prism',
    stickyCharges: 1,
    heavyCharges: 1,
    tee: { x: 170, y: 340 },
    cup: { x: 925, y: 455 },
    floors: [
      { x: 105, y: 130, w: 385, h: 420 }, // Island 1: Prism & Cannon Deck
      { x: 635, y: 130, w: 185, h: 155 }, // Island 2: Emerald Hold-Down Vault!
      { x: 625, y: 340, w: 375, h: 210 }, // Island 3: Crystal Citadel Finale!
    ],
    bridges: [
      { x: 488, y: 395, w: 139, h: 112, channel: 'emerald' },
    ],
    prisms: [
      { x: 265, y: 340, r: 22, spreadAngle: 0.45 },
    ],
    holdPlates: [
      { x: 655, y: 150, w: 145, h: 115, channel: 'emerald' },
    ],
    cannons: [
      // Launches Twin A right across the sky chasm into Island 2's Emerald Hold-Down Vault!
      { x: 405, y: 205, r: 24, minAngle: -0.35, maxAngle: 0.35, sweepSpeed: 1.5, power: 440, vz: 375 },
    ],
    zones: [
      { type: 'sand', x: 375, y: 415, w: 85, h: 110 }, // Safe staging catcher for Twin B before bridge rises!
      { type: 'sand', x: 658, y: 153, w: 139, h: 109 }, // Catches Cannonball Twin A cleanly!
      { type: 'sand', x: 956, y: 355, w: 34, h: 180 },
    ],
    crates: [
      // Cracked Crate barricade on Island 3 — smash with Twin B's HEAVY charge!
      { x: 780, y: 396, w: 40, h: 44 },
      { x: 780, y: 444, w: 40, h: 44 },
      { x: 780, y: 492, w: 40, h: 44 },
    ],
    walls: [
      // Island 1 walls (open east at bridge mouth y=395..507)
      { x: 91, y: 116, w: 413, h: 14, height: 'tall', material: 'wood' },
      { x: 91, y: 550, w: 413, h: 14, height: 'tall', material: 'wood' },
      { x: 91, y: 130, w: 14, h: 420, height: 'tall', material: 'wood' },
      { x: 490, y: 130, w: 14, h: 265, height: 'tall', material: 'wood' },
      { x: 490, y: 507, w: 14, h: 43, height: 'tall', material: 'wood' },
      // Island 2 Hold Vault walls (enclosed catcher!)
      ...boxWalls(635, 130, 185, 155, 14),
      // Island 3 Finale walls (open west at bridge mouth y=395..507)
      { x: 611, y: 326, w: 403, h: 14, height: 'tall', material: 'wood' },
      { x: 611, y: 550, w: 403, h: 14, height: 'tall', material: 'wood' },
      { x: 1000, y: 340, w: 14, h: 210, height: 'tall', material: 'wood' },
      { x: 611, y: 340, w: 14, h: 55, height: 'tall', material: 'wood' },
      { x: 611, y: 507, w: 14, h: 43, height: 'tall', material: 'wood' },
      // Stone top cap above crates so you must smash crates OR chip around north
      { x: 780, y: 340, w: 40, h: 52, height: 'tall', material: 'stone' },
      // Emerald Gate guarding the cup (drops OPEN while Twin A sits in the Hold Vault!)
      { x: 855, y: 344, w: 18, h: 202, height: 'tall', channel: '!emerald' },
    ],
    coins: [
      { x: 560, y: 450 },
      { x: 768, y: 205 },
    ],
    circuits: [
      { kind: 'emerald', points: [[725, 285], [725, 312], [556, 312], [556, 395]] },
      { kind: 'emerald', points: [[725, 312], [864, 312], [864, 344]] },
    ],
    decor: [
      { type: 'lantern', x: 560, y: 145 },
      { type: 'lantern', x: 855, y: 145 },
      { type: 'lantern', x: 1042, y: 340 },
      { type: 'tree', x: 915, y: 205, scale: 1.05 },
      { type: 'bush', x: 960, y: 255, scale: 0.95 },
    ],
  },
  ...EXPANSION_LEVELS,
];
