// ============================================================================
// TINKER PUTT GRAND EXPANSION — Worlds 6–9 (Holes 16–27)
// Logical board space: 1120 x 680
// World 6: Blossom Teahouse (sakura)   — Bounce Drums, Floating Lilypads & Ramps
// World 7: Copper Foundry (forge)      — Tinker Push-Pucks & Conveyor Carousels
// World 8: Cloudtop Carousel (cloudtop)— Turntables, Windmill Spinners & Cannons
// World 9: Glowshroom Grotto (grotto)  — Musical Chime Locks & Grand Finale
// ============================================================================

function boxWalls(x, y, w, h, t = 14, sides = {}, layer = 0) {
  const res = [];
  if (sides.top !== false) res.push({ x: x - t, y: y - t, w: w + t * 2, h: t, height: 'tall', material: 'wood', layer });
  if (sides.bottom !== false) res.push({ x: x - t, y: y + h, w: w + t * 2, h: t, height: 'tall', material: 'wood', layer });
  if (sides.left !== false) res.push({ x: x - t, y: y, w: t, h: h, height: 'tall', material: 'wood', layer });
  if (sides.right !== false) res.push({ x: x + w, y: y, w: t, h: h, height: 'tall', material: 'wood', layer });
  return res;
}

export const EXPANSION_LEVELS = [
  // ==========================================================================
  // HOLE 16: KOI POND STEPPING STONES (Par 3 · World 6: Blossom Teahouse)
  // Introduces Bounce Drums & Floating Lotus Lilypads! Chain skips for HIO,
  // STICKY-clamp a mid-pond lilypad, or hop the West/East circular islets!
  // ==========================================================================
  {
    id: 16,
    world: 6,
    name: 'Koi Pond Stepping Stones',
    subtitle: 'Skip across Floating Lilypads & Taiko Drums — STICKY (3) clamps onto a mid-pond pad!',
    hint: 'Aim North-East over the corner Taiko Drum to stone-skip straight across BOTH Floating Lilypads onto the Tea Pavilion for a Hole-in-One! Or use STICKY (3) to stop safely on a lilypad, or hop West via the circular stepping-stone island.',
    par: 3,
    theme: 'sakura',
    stickyCharges: 2,
    heavyCharges: 0,
    tee: { x: 245, y: 535 },
    cup: { x: 845, y: 195 },
    floors: [
      // South-West Teahouse Veranda
      { x: 165, y: 425, w: 270, h: 160 },
      // West Circular Stepping-Stone Islet (Safe Route)
      { shape: 'circle', cx: 290, cy: 235, r: 92 },
      // East Circular Lantern Islet (Star Coin Secret!)
      { shape: 'circle', cx: 825, cy: 465, r: 84 },
      // North-East Tea Pavilion (Cup!)
      { x: 705, y: 115, w: 255, h: 185 },
    ],
    waterfalls: [
      // Flush with South-West Teahouse Veranda bottom hull (x:165..435, y=585)
      { x: 278, y: 585, w: 56 },
    ],
    zones: [
      // Soft sand cushions on Tea Pavilion back rims so skipping shots hold cleanly
      { type: 'sand', x: 912, y: 125, w: 38, h: 165 },
      { type: 'sand', x: 718, y: 122, w: 196, h: 32 },
      // Sand backstops on circular stepping islets
      { shape: 'circle', cx: 290, cy: 175, r: 30, type: 'sand' },
      { shape: 'circle', cx: 878, cy: 465, r: 28, type: 'sand' },
    ],
    drums: [
      // Direct diagonal HIO stone-skipping chain: Veranda Drum -> Lily 1 -> Lily 2 -> Pavilion!
      { x: 385, y: 456, r: 25, vz: 320, boost: 1.05, kind: 'drum' },
      { x: 535, y: 371, r: 28, vz: 325, boost: 1.03, kind: 'lily' },
      { x: 670, y: 294, r: 27, vz: 280, boost: 0.96, kind: 'lily' },
      // Safe West Stepping-Stone route: Veranda North Drum -> West Islet -> Lily -> Pavilion
      { x: 285, y: 446, r: 24, vz: 335, boost: 1.0, kind: 'drum' },
      { x: 356, y: 222, r: 24, vz: 340, boost: 1.04, kind: 'drum' },
      { x: 535, y: 205, r: 28, vz: 335, boost: 1.02, kind: 'lily' },
      // East Lantern Islet Star Coin detour: Veranda East Drum -> Lily -> East Islet -> Pavilion
      { x: 408, y: 532, r: 24, vz: 345, boost: 1.04, kind: 'drum' },
      { x: 615, y: 500, r: 28, vz: 340, boost: 1.02, kind: 'lily' },
      { x: 830, y: 408, r: 24, vz: 345, boost: 1.0, kind: 'drum' },
    ],
    chimes: [
      // Playful unlinked musical temple bell on the West Islet rim!
      { x: 222, y: 245, r: 15, channel: null, note: 2 },
    ],
    walls: [
      // Cozy lacquer framing on Veranda back edges (pond-facing edges stay open!)
      { x: 151, y: 425, w: 14, h: 174, height: 'tall', material: 'wood' },
      { x: 165, y: 585, w: 270, h: 14, height: 'tall', material: 'wood' },
      // Tea Pavilion outer NE lacquer backstops
      { x: 705, y: 101, w: 269, h: 14, height: 'tall', material: 'wood' },
      { x: 960, y: 115, w: 14, h: 185, height: 'tall', material: 'wood' },
      // Low bamboo rail guarding East Lantern Islet Star Coin (drum bounces right over!)
      { x: 760, y: 420, w: 12, h: 90, height: 'low', material: 'fence' },
    ],
    segments: [
      // Gentle curved backstop behind West Islet
      { x1: 235, y1: 158, x2: 345, y2: 158, thickness: 12, height: 'tall', material: 'wood' },
      // Gentle east backstop on Lantern Islet
      { x1: 896, y1: 420, x2: 896, y2: 510, thickness: 12, height: 'tall', material: 'wood' },
    ],
    coins: [
      { x: 825, y: 472 }, // Secret Star Coin on the East Lantern Islet!
    ],
    decor: [
      { type: 'tree', x: 92, y: 170, scale: 1.15 },
      { type: 'tree', x: 94, y: 545, scale: 1.05 },
      { type: 'tree', x: 1030, y: 165, scale: 1.15 },
      { type: 'lantern', x: 145, y: 408 },
      { type: 'lantern', x: 985, y: 315 },
      { type: 'lantern', x: 935, y: 505 },
      { type: 'bush', x: 1020, y: 555, scale: 1.0 },
      { type: 'flower', x: 195, y: 555, color: '#fda4af' },
      { type: 'flower', x: 925, y: 268, color: '#fef08a' },
    ],
  },

  // ==========================================================================
  // HOLE 17: PAPER LANTERN PAGODA (Par 3 · World 6: Blossom Teahouse)
  // True Two-Story Spiral Pagoda! Climb the Wooden Ramp onto Layer 1, vault
  // UP with a Taiko Drum (targetLayer:1), OR use HEAVY to thud through the
  // drum onto the Heavy-Only Plate and drop the ground gate!
  // ==========================================================================
  {
    id: 17,
    world: 6,
    name: 'Paper Lantern Pagoda',
    subtitle: 'Climb the Wooden Ramp to Layer 1, vault UP via the Taiko Drum, or THUD through with HEAVY (4)!',
    hint: 'Three clever paths to the Sunken Tea Courtyard! 1) Roll North up the Wooden Ramp onto Layer 1, follow the balcony East, and drop off the open Overpass lip! 2) Putt East onto the Taiko Drum to vault UP to Layer 1! 3) Activate HEAVY (4) to stay grounded through the drum, press the Iron Plate, and drop the Red Gate!',
    par: 3,
    theme: 'sakura',
    initialToggle: 'red',
    stickyCharges: 1,
    heavyCharges: 1,
    tee: { x: 220, y: 515, layer: 0 },
    cup: { x: 475, y: 312, layer: 0 },
    floors: [
      // Layer 0: Outer South Promenade + West Ramp Approach + East Gate Alley
      { x: 145, y: 455, w: 760, h: 120, layer: 0 },
      { x: 145, y: 195, w: 145, h: 265, layer: 0 },
      { x: 745, y: 235, w: 160, h: 225, layer: 0 },
      // Layer 0: Sunken Central Tea Courtyard (Cup!)
      { x: 375, y: 215, w: 370, h: 195, layer: 0 },
      // Layer 1: Elevated Pagoda Balcony (West Landing + North Gallery + East Balcony)
      { x: 145, y: 105, w: 145, h: 195, layer: 1 },
      { x: 285, y: 105, w: 620, h: 110, layer: 1 },
      { x: 780, y: 210, w: 125, h: 355, layer: 1 },
    ],
    overpasses: [
      // Layer 1 Pagoda Overpass jutting West OVER the East side of the Sunken Courtyard
      // West edge at x=545 is OPEN — rolling off drops smoothly down onto Layer 0 next to the Cup!
      { x: 545, y: 252, w: 240, h: 120 },
    ],
    layerTransitions: [
      // Slatted Wooden Spiral Ramp connecting Layer 0 West Approach <-> Layer 1 Balcony!
      { x: 155, y: 210, w: 125, h: 82, toUpperDirX: 0, toUpperDirY: -1 },
    ],
    zones: [
      { type: 'sand', x: 385, y: 235, w: 38, h: 155, layer: 0 },
      { type: 'sand', x: 758, y: 245, w: 32, h: 65, layer: 0 },
    ],
    drums: [
      // Hero Taiko Vault Drum: PUTT vaults UP to Layer 1 East Balcony; HEAVY stays grounded -> Iron Plate!
      { x: 530, y: 515, r: 26, vz: 375, boost: 1.06, kind: 'drum', layer: 0, targetLayer: 1 },
    ],
    plates: [
      // Iron Heavy-Only Plate right past the Taiko Drum! Flips Red -> Blue dropping the Courtyard Gate!
      { x: 610, y: 468, w: 78, h: 94, kind: 'toggle', heavyOnly: true, layer: 0 },
    ],
    walls: [
      // Layer 0 Outer Walls
      { x: 131, y: 195, w: 14, h: 394, height: 'tall', material: 'wood', layer: 0 },
      { x: 145, y: 575, w: 774, h: 14, height: 'tall', material: 'wood', layer: 0 },
      { x: 905, y: 235, w: 14, h: 354, height: 'tall', material: 'wood', layer: 0 },
      { x: 745, y: 221, w: 174, h: 14, height: 'tall', material: 'wood', layer: 0 },
      { x: 290, y: 215, w: 14, h: 240, height: 'tall', material: 'wood', layer: 0 },
      // Sunken Central Tea Courtyard Tall Walls (N, W, S — sealed East by Red Gate!)
      { x: 361, y: 201, w: 398, h: 14, height: 'tall', material: 'stone', layer: 0 },
      { x: 361, y: 215, w: 14, h: 209, height: 'tall', material: 'stone', layer: 0 },
      { x: 361, y: 410, w: 398, h: 14, height: 'tall', material: 'stone', layer: 0 },
      // Tall Red Gate sealing Sunken Courtyard East mouth (DROPS when BLUE via Heavy Plate!)
      { x: 745, y: 220, w: 18, h: 190, height: 'tall', channel: 'red', layer: 0 },

      // Layer 1 Outer Balcony Walls (Overpass West edge at x=545 stays OPEN for drop-down!)
      { x: 131, y: 91, w: 788, h: 14, height: 'tall', material: 'wood', layer: 1 },
      { x: 131, y: 105, w: 14, h: 195, height: 'tall', material: 'wood', layer: 1 },
      { x: 905, y: 105, w: 14, h: 474, height: 'tall', material: 'wood', layer: 1 },
      { x: 780, y: 565, w: 139, h: 14, height: 'tall', material: 'wood', layer: 1 },
      // Layer 1 Inner Balcony Railings (open West lip at y=472..565 so Taiko Vault Drum lands cleanly on Layer 1!)
      { x: 290, y: 215, w: 490, h: 12, height: 'tall', material: 'wood', layer: 1 },
      { x: 768, y: 227, w: 12, h: 25, height: 'tall', material: 'wood', layer: 1 },
      { x: 768, y: 372, w: 12, h: 98, height: 'tall', material: 'wood', layer: 1 },
      // Overpass North & South Safety Rails (Layer 1 ONLY — West drop lip x=545 is OPEN!)
      { x: 545, y: 240, w: 235, h: 12, height: 'tall', material: 'wood', layer: 1 },
      { x: 545, y: 372, w: 235, h: 12, height: 'tall', material: 'wood', layer: 1 },
    ],
    segments: [
      // Crisp 45° brass banks guiding both Layer 0 and Layer 1 turns cleanly!
      { x1: 822, y1: 568, x2: 898, y2: 492, thickness: 14, height: 'tall', material: 'brass', layer: 0 },
      { x1: 822, y1: 558, x2: 898, y2: 482, thickness: 14, height: 'tall', material: 'brass', layer: 1 },
      { x1: 830, y1: 112, x2: 898, y2: 180, thickness: 14, height: 'tall', material: 'brass', layer: 1 },
      { x1: 152, y1: 182, x2: 222, y2: 112, thickness: 14, height: 'tall', material: 'brass', layer: 1 },
    ],
    coins: [
      { x: 545, y: 158, layer: 1 }, // Scenic Pagoda Balcony Star Coin
      { x: 835, y: 312, layer: 0 }, // Heavy-Thud Ground Vault Star Coin
    ],
    circuits: [
      { kind: 'toggle', points: [[649, 468], [649, 442], [754, 442], [754, 410]] },
    ],
    decor: [
      { type: 'tree', x: 72, y: 140, scale: 1.1 },
      { type: 'tree', x: 74, y: 520, scale: 1.05 },
      { type: 'tree', x: 985, y: 145, scale: 1.1 },
      { type: 'lantern', x: 965, y: 312 },
      { type: 'lantern', x: 965, y: 520 },
      { type: 'bush', x: 990, y: 455, scale: 1.0 },
    ],
  },

  // ==========================================================================
  // HOLE 18: SHOGUN'S RICOCHET GARDEN (Par 4 · World 6: Blossom Teahouse)
  // Cup sits right in front of the Tee inside a sealed Inner Shrine!
  // Loop clockwise over the Koi Drum + Brass Gear Vane, skip South via
  // Lilypads + Two-Way Pipe, or dunk over the South Shrine Wall from the SW Drum!
  // ==========================================================================
  {
    id: 18,
    world: 6,
    name: "Shogun's Ricochet Garden",
    subtitle: 'The Cup sits right ahead — loop the Koi Drum & Gear Vanes, skip the Lilypads, or dunk from the SW Drum!',
    hint: 'The Inner Shrine is sealed except its East One-Way Gate! North route: shoot straight North off the 45° Brass Gong onto the Koi Drum and trigger NE Gear Vane A to aim Vane B straight into the Cup! South route: CHIP over the bamboo fence to skip the Floating Lilypads — or hit the secret SW Taiko Drum to dunk right over the tall Shrine wall!',
    par: 4,
    theme: 'sakura',
    gearInitial: { '0': 0 },
    stickyCharges: 2,
    heavyCharges: 0,
    tee: { x: 265, y: 340 },
    cup: { x: 560, y: 340 },
    floors: [
      // West Veranda + North Gong Gallery
      { x: 135, y: 105, w: 235, h: 470 },
      { x: 370, y: 105, w: 180, h: 105 },
      // South-West Secret Drum Nook
      { x: 370, y: 470, w: 100, h: 105 },
      // Sealed Inner Lacquer Shrine (Cup!)
      { x: 475, y: 255, w: 170, h: 170 },
      // East Entry Bridge into Inner Shrine + East Sanctuary Wing
      { x: 645, y: 270, w: 80, h: 140 },
      { x: 725, y: 105, w: 255, h: 470 },
    ],
    zones: [
      { type: 'ice', x: 245, y: 118, w: 230, h: 80 },
      { type: 'sand', x: 486, y: 275, w: 34, h: 130 },
    ],
    drums: [
      // North Koi Canal Taiko Drum (leaps East from x=505 across 175px koi moat to x=725!)
      { x: 505, y: 158, r: 24, vz: 345, boost: 1.06, kind: 'drum' },
      // Secret SW Aerial Dunk Drum (clears Tall South Shrine Wall straight into Cup!)
      { x: 418, y: 520, r: 24, vz: 375, boost: 1.0, kind: 'drum' },
      // South Floating Lilypad Chain (Alternate route + Star Coin!)
      { x: 545, y: 525, r: 27, vz: 330, boost: 1.04, kind: 'lily' },
      { x: 655, y: 525, r: 27, vz: 320, boost: 1.02, kind: 'lily' },
    ],
    pipes: [
      // East Sanctuary Return Pipe: links SE Lilypad Landing <-> NE Gear Gallery (zero tee-cheese!)
      { id: 'h18_a', x: 925, y: 520, r: 20, targetId: 'h18_b', mode: 'both', exitAngle: -Math.PI / 2, exitBoost: 1.0, minExitSpeed: 195, color: '#34d399' },
      { id: 'h18_b', x: 775, y: 158, r: 20, targetId: 'h18_a', mode: 'both', exitAngle: 0, exitBoost: 1.0, minExitSpeed: 215, color: '#34d399' },
    ],
    vanes: [
      // NE Trigger Vane A: reflects East shots straight South AND flips Vane B to aim West into Cup!
      {
        id: 'h18_vA', cx: 902, cy: 168, halfLen: 56, thickness: 14,
        angle0: Math.PI / 4, angle1: Math.PI / 4,
        group: 0, rotatesOnHit: true, height: 'tall',
      },
      // East Shrine Vane B: starts flat horizontal -> flips to '/' banking South shots straight West into Cup!
      {
        id: 'h18_vB', cx: 882, cy: 356, halfLen: 56, thickness: 14,
        angle0: 0, angle1: -Math.PI / 4,
        group: 0, rotatesOnHit: false, height: 'tall',
      },
    ],
    oneways: [
      // One-Way Saloon Gate on Inner Shrine East mouth (allows WEST entry into Cup!)
      { x1: 650, y1: 272, x2: 650, y2: 408, dirX: -1, dirY: 0 },
    ],
    walls: [
      // West Veranda & North Gallery outer rails
      { x: 121, y: 91, w: 443, h: 14, height: 'tall', material: 'wood' },
      { x: 121, y: 105, w: 14, h: 484, height: 'tall', material: 'wood' },
      { x: 135, y: 575, w: 349, h: 14, height: 'tall', material: 'wood' },
      { x: 370, y: 210, w: 14, h: 260, height: 'tall', material: 'wood' },
      // Low bamboo hurdle guarding SW Secret Dunk Drum (CHIP or bank over!)
      { x: 368, y: 472, w: 12, h: 98, height: 'low', material: 'fence' },
      // Sealed Inner Lacquer Shrine (TALL stone walls on N, W, S — East is One-Way Gate!)
      { x: 461, y: 241, w: 196, h: 14, height: 'tall', material: 'stone' },
      { x: 461, y: 255, w: 14, h: 184, height: 'tall', material: 'stone' },
      { x: 461, y: 425, w: 196, h: 14, height: 'tall', material: 'stone' },
      // East Entry Bridge rails
      { x: 645, y: 256, w: 80, h: 14, height: 'tall', material: 'wood' },
      { x: 645, y: 410, w: 80, h: 14, height: 'tall', material: 'wood' },
      // East Sanctuary Wing outer walls (open West at bridge y=270..410, North koi edge open!)
      { x: 725, y: 91, w: 269, h: 14, height: 'tall', material: 'wood' },
      { x: 980, y: 105, w: 14, h: 484, height: 'tall', material: 'wood' },
      { x: 725, y: 575, w: 269, h: 14, height: 'tall', material: 'wood' },
      { x: 711, y: 210, w: 14, h: 60, height: 'tall', material: 'wood' },
      { x: 711, y: 410, w: 14, h: 65, height: 'tall', material: 'wood' },
    ],
    segments: [
      // Exact NW 45° brass gong reflecting straight North shots from Tee (x=265) East along y=158 into Koi Drum!
      { x1: 205, y1: 192.5, x2: 292.5, y2: 105, thickness: 14, height: 'tall', material: 'brass' },
    ],
    bumpers: [
      { x: 805, y: 465, r: 20, kind: 'gear', gearGroup: 0 },
    ],
    chimes: [
      // Decorative musical temple gong on East Sanctuary
      { x: 935, y: 265, r: 14, channel: null, note: 4 },
    ],
    coins: [
      { x: 655, y: 525 }, // Perched right atop South Lilypad #2!
      { x: 805, y: 158 }, // On the North Koi Drum landing
    ],
    circuits: [
      { kind: 'gear', points: [[902, 168], [945, 250], [882, 356]] },
      { kind: 'gear', points: [[805, 465], [882, 356]] },
    ],
    decor: [
      { type: 'tree', x: 68, y: 155, scale: 1.1 },
      { type: 'tree', x: 68, y: 525, scale: 1.0 },
      { type: 'tree', x: 1045, y: 160, scale: 1.1 },
      { type: 'lantern', x: 455, y: 220 },
      { type: 'lantern', x: 455, y: 455 },
      { type: 'bush', x: 1042, y: 525, scale: 1.0 },
    ],
  },

  // ==========================================================================
  // HOLE 19: BILLIARD CRUCIBLE (Par 3 · World 7: Copper Foundry)
  // Introduces Tinker Push-Pucks! Bank the Brass Puck onto the Amber Hold-Pad
  // to raise the bridge & open the Amber Gate — or sink a 1-shot billiard HIO!
  // ==========================================================================
  {
    id: 19,
    world: 7,
    name: 'Billiard Crucible',
    subtitle: 'Knock the Brass Push-Puck onto the Amber Hold-Pad to raise the bridge & drop the gate!',
    hint: 'Aim slightly below-center on the Brass Push-Puck to billiard-send it North-East into the sand-cushioned Amber Hold-Pad! Once it settles, cross the risen Amber Bridge — or use HEAVY (4) to smash the East Crates for the hidden Star Coin! (Roll over the empty brass coaster anytime to recall a misplaced puck.)',
    par: 3,
    theme: 'forge',
    stickyCharges: 1,
    heavyCharges: 1,
    tee: { x: 205, y: 340 },
    cup: { x: 890, y: 340 },
    floors: [
      // West Forge Crucible Hall
      { x: 120, y: 130, w: 455, h: 420 },
      // East Smelting Vault
      { x: 710, y: 155, w: 275, h: 370 },
    ],
    bridges: [
      // Rises while Brass Puck weights the Amber Hold-Pad!
      { x: 573, y: 280, w: 139, h: 120, channel: 'amber' },
    ],
    pucks: [
      { x: 350, y: 340, r: 16, mass: 1.25, color: 'brass' },
    ],
    holdPlates: [
      { x: 445, y: 152, w: 106, h: 106, channel: 'amber' },
    ],
    zones: [
      // Caramel sand inside Amber Hold-Pad so the pushed puck parks effortlessly!
      { type: 'sand', x: 448, y: 155, w: 100, h: 100 },
      // Smooth iron-ice approach leading toward the Hold-Pad
      { type: 'ice', x: 365, y: 245, w: 95, h: 85 },
      // Backstop behind Cup
      { type: 'sand', x: 942, y: 270, w: 36, h: 140 },
    ],
    crates: [
      // Star Coin Vault in East Smelting Hall's south alcove (smash with HEAVY!)
      { x: 830, y: 428, w: 40, h: 38 },
      { x: 874, y: 428, w: 40, h: 38 },
    ],
    walls: [
      // West Forge Hall walls (open east at bridge mouth y=280..400)
      { x: 106, y: 116, w: 483, h: 14, height: 'tall', material: 'wood' },
      { x: 106, y: 550, w: 483, h: 14, height: 'tall', material: 'wood' },
      { x: 106, y: 130, w: 14, h: 420, height: 'tall', material: 'wood' },
      { x: 575, y: 130, w: 14, h: 150, height: 'tall', material: 'wood' },
      { x: 575, y: 400, w: 14, h: 150, height: 'tall', material: 'wood' },
      // East Smelting Vault walls (open west at bridge mouth y=280..400)
      { x: 696, y: 141, w: 303, h: 14, height: 'tall', material: 'wood' },
      { x: 696, y: 525, w: 303, h: 14, height: 'tall', material: 'wood' },
      { x: 985, y: 155, w: 14, h: 370, height: 'tall', material: 'wood' },
      { x: 696, y: 155, w: 14, h: 125, height: 'tall', material: 'wood' },
      { x: 696, y: 400, w: 14, h: 125, height: 'tall', material: 'wood' },
      // Amber Citadel Gate (SOLID until Puck holds Amber Pad — prevents chipping solo!)
      { x: 775, y: 158, w: 18, h: 364, height: 'tall', channel: '!amber' },
      // Stone divider framing the South Star Coin crate vault
      { x: 918, y: 428, w: 67, h: 38, height: 'tall', material: 'stone' },
      { x: 793, y: 428, w: 35, h: 38, height: 'tall', material: 'stone' },
    ],
    segments: [
      // 45° Copper Bevels in West Hall corners (zero puck wedging + billiard HIO carom bank!)
      { x1: 128, y1: 190, x2: 188, y2: 130, thickness: 14, height: 'tall', material: 'brass' },
      { x1: 128, y1: 490, x2: 188, y2: 550, thickness: 14, height: 'tall', material: 'brass' },
      { x1: 470, y1: 546, x2: 570, y2: 446, thickness: 14, height: 'tall', material: 'brass' },
    ],
    coins: [
      { x: 875, y: 492 }, // Inside the East Cracked Crate Vault!
      { x: 642, y: 340 }, // Hovering right over the risen Amber Bridge!
    ],
    circuits: [
      { kind: 'amber', points: [[498, 258], [498, 340], [573, 340]] },
      { kind: 'amber', points: [[712, 340], [784, 340]] },
    ],
    decor: [
      { type: 'lantern', x: 72, y: 150 },
      { type: 'lantern', x: 72, y: 530 },
      { type: 'lantern', x: 642, y: 140 },
      { type: 'lantern', x: 642, y: 540 },
      { type: 'lantern', x: 1030, y: 165 },
      { type: 'lantern', x: 1030, y: 515 },
    ],
  },

  // ==========================================================================
  // HOLE 20: CONVEYOR CAROUSEL (Par 4 · World 7: Copper Foundry)
  // 4-Sided Reversible Conveyor Loop circling a Molten Amber Vat + Brass Puck
  // auto-delivery + Elevated Layer 1 Overpass Catwalk + Heavy-Only Iron Puck!
  // ==========================================================================
  {
    id: 20,
    world: 7,
    name: 'Conveyor Carousel',
    subtitle: 'Reverse the 4-sided Conveyor Carousel to ferry the Brass Puck onto the Amber Pad, then cross the Overpass!',
    hint: 'Hit the Toggle Bumper (RED→BLUE) so the square Conveyor Carousel runs CLOCKWISE! Nudge the Brass Puck onto the West Belt — it rides right into the NE Amber Hold-Pad! Then roll up the Wooden Ramp onto the Layer 1 Copper Overpass (or use HEAVY on the South Iron Puck!) to reach the Cup!',
    par: 4,
    theme: 'forge',
    initialToggle: 'red',
    stickyCharges: 1,
    heavyCharges: 1,
    tee: { x: 145, y: 355, layer: 0 },
    cup: { x: 925, y: 350, layer: 0 },
    floors: [
      // Layer 0: West Entry Platform + Square Carousel Ring + NE Amber Pocket + East Cup Vault
      { x: 105, y: 195, w: 150, h: 275, layer: 0 },
      { x: 255, y: 115, w: 500, h: 450, layer: 0 },
      { x: 755, y: 115, w: 145, h: 125, layer: 0 },
      { x: 755, y: 265, w: 240, h: 225, layer: 0 },
      // Layer 1: West Ramp Landing + East Ramp Landing (connected by Overpass!)
      { x: 165, y: 310, w: 105, h: 90, layer: 1 },
      { x: 750, y: 310, w: 96, h: 90, layer: 1 },
    ],
    overpasses: [
      // Elevated Copper Catwalk spanning right over the central Molten Amber Vat!
      { x: 265, y: 315, w: 495, h: 80 },
    ],
    layerTransitions: [
      // West climb onto Overpass (starts at x=185 so balls rebounding from Puck at x=140..180 can immediately climb East!), East descend cleanly into Cup Vault!
      { x: 185, y: 308, w: 74, h: 92, toUpperDirX: 1, toUpperDirY: 0 },
      { x: 766, y: 318, w: 72, h: 74, toUpperDirX: -1, toUpperDirY: 0 },
    ],
    water: [
      // Central glowing Molten Amber Smelting Vat inside the 4-belt Carousel!
      { x: 375, y: 235, w: 260, h: 210 },
    ],
    conveyors: [
      // 4-Sided Square Carousel: CCW when RED -> CLOCKWISE when BLUE!
      // North belt spans x=265..780 so BLUE delivers the Brass Puck straight into NE Amber Hold-Pad!
      { x: 265, y: 125, w: 515, h: 102, dirX: -1, dirY: 0, speed: 220, invertChannel: 'blue', layer: 0 },
      { x: 265, y: 227, w: 102, h: 328, dirX: 0, dirY: 1, speed: 220, invertChannel: 'blue', layer: 0 },
      { x: 643, y: 227, w: 102, h: 226, dirX: 0, dirY: -1, speed: 220, invertChannel: 'blue', layer: 0 },
      { x: 367, y: 453, w: 276, h: 102, dirX: 1, dirY: 0, speed: 220, invertChannel: 'blue', layer: 0 },
    ],
    pucks: [
      // Primary Brass Puck staged high at West Belt edge (clear of y=355 West Ramp corridor!)
      { x: 245, y: 240, r: 16, mass: 1.2, color: 'brass', layer: 0 },
      // Heavy-Only Iron Puck parked on flat SE pocket guarding South-East Crate & Star Coin!
      { x: 685, y: 505, r: 16, mass: 1.5, heavyOnly: true, color: 'iron', layer: 0 },
    ],
    holdPlates: [
      { x: 778, y: 132, w: 102, h: 94, channel: 'amber', layer: 0 },
    ],
    zones: [
      { type: 'sand', x: 781, y: 135, w: 96, h: 88, layer: 0 },
      { type: 'sand', x: 952, y: 280, w: 36, h: 195, layer: 0 },
      // Sleek polished copper-ice strip on Layer 1 Overpass so a crisp ramp shot glides all the way to the Cup!
      { type: 'ice', x: 275, y: 320, w: 475, h: 70, layer: 1 },
    ],
    crates: [
      // South-East crate vault opened by HEAVY-smashing the Iron Puck!
      { x: 752, y: 456, w: 36, h: 34, layer: 0 },
    ],
    walls: [
      // Layer 0 West Platform & Carousel Outer Perimeter
      { x: 91, y: 181, w: 178, h: 14, height: 'tall', material: 'wood', layer: 0 },
      { x: 91, y: 470, w: 178, h: 14, height: 'tall', material: 'wood', layer: 0 },
      { x: 91, y: 195, w: 14, h: 275, height: 'tall', material: 'wood', layer: 0 },
      { x: 241, y: 101, w: 673, h: 14, height: 'tall', material: 'wood', layer: 0 },
      { x: 241, y: 115, w: 14, h: 80, height: 'tall', material: 'wood', layer: 0 },
      { x: 241, y: 470, w: 14, h: 109, height: 'tall', material: 'wood', layer: 0 },
      { x: 255, y: 565, w: 514, h: 14, height: 'tall', material: 'wood', layer: 0 },
      // NE Amber Pocket walls
      { x: 900, y: 115, w: 14, h: 139, height: 'tall', material: 'wood', layer: 0 },
      { x: 755, y: 240, w: 145, h: 14, height: 'tall', material: 'wood', layer: 0 },
      // Central Vat Inner Curbing (keeps pucks & balls safely on the 4-sided belt!)
      { x: 367, y: 227, w: 276, h: 12, height: 'tall', material: 'stone', layer: 0 },
      { x: 367, y: 441, w: 276, h: 12, height: 'tall', material: 'stone', layer: 0 },
      { x: 367, y: 235, w: 12, h: 210, height: 'tall', material: 'stone', layer: 0 },
      { x: 631, y: 235, w: 12, h: 210, height: 'tall', material: 'stone', layer: 0 },
      // East Cup Vault outer walls (separated from East Belt except via Overpass / South Crate!)
      { x: 745, y: 254, w: 264, h: 14, height: 'tall', material: 'wood', layer: 0 },
      { x: 995, y: 268, w: 14, h: 236, height: 'tall', material: 'wood', layer: 0 },
      { x: 755, y: 490, w: 240, h: 14, height: 'tall', material: 'wood', layer: 0 },
      { x: 745, y: 268, w: 14, h: 186, height: 'tall', material: 'wood', layer: 0 },
      // Tall Amber Gate inside East Cup Vault (DROPS when Brass Puck reaches NE Amber Pad!)
      { x: 855, y: 268, w: 18, h: 222, height: 'tall', channel: '!amber', layer: 0 },
      // Layer 1 Overpass Rails (only on Layer 1 so Layer 0 belts run smoothly underneath!)
      { x: 265, y: 303, w: 485, h: 12, height: 'tall', material: 'wood', layer: 1 },
      { x: 265, y: 395, w: 485, h: 12, height: 'tall', material: 'wood', layer: 1 },
    ],
    segments: [
      // 45° Brass Carousel Corner Deflectors (so Puck glides seamlessly into NE Amber Pocket!)
      { x1: 260, y1: 185, x2: 330, y2: 115, thickness: 14, height: 'tall', material: 'brass', layer: 0 },
      { x1: 260, y1: 495, x2: 330, y2: 565, thickness: 14, height: 'tall', material: 'brass', layer: 0 },
      { x1: 680, y1: 565, x2: 750, y2: 495, thickness: 14, height: 'tall', material: 'brass', layer: 0 },
    ],
    bumpers: [
      { x: 165, y: 240, r: 21, kind: 'toggle', layer: 0 },
    ],
    coins: [
      { x: 505, y: 355, layer: 1 }, // Hovering right over the Molten Vat on the Overpass!
      { x: 702, y: 472, layer: 0 }, // Gleaming cleanly beside the South-East Iron Puck & Crate!
    ],
    circuits: [
      { kind: 'toggle', points: [[205, 225], [265, 225]] },
      { kind: 'amber', points: [[829, 226], [829, 255], [864, 255], [864, 268]] },
    ],
    decor: [
      { type: 'lantern', x: 65, y: 205 },
      { type: 'lantern', x: 65, y: 460 },
      { type: 'lantern', x: 945, y: 155 },
      { type: 'lantern', x: 1038, y: 350 },
    ],
  },

  // ==========================================================================
  // HOLE 21: GRAND CONFECTIONERY (Par 4 · World 7: Copper Foundry)
  // Vertical 3-Tier Marble-Run Scaffolding! Bowl the Brass Puck down the Tier 1
  // Ice Chute to SMASH Crates -> dive into the Gold Pipe -> ride the Tier 2
  // Copper Ferry onto the Emerald Pad -> unlock Tier 3's Bridge & Gate!
  // ==========================================================================
  {
    id: 21,
    world: 7,
    name: 'Grand Confectionery',
    subtitle: 'Bowl the Brass Puck through the Crates into the Gold Pipe, ferry it across Tier 2, and race to Tier 3!',
    hint: '1) Strike the Brass Puck hard East down Tier 1\'s Ice Chute — above 300px/s it SMASHES the Cracked Crates and dives straight into the Gold Pipe! 2) Ride Tier 2\'s Copper Ferry (or vault down via the Tier 1 Bounce Drum!) and push the Puck onto the Emerald Pad! 3) Zip down the Teal Pipe to Tier 3 and cross the risen Emerald Bridge!',
    par: 4,
    theme: 'forge',
    stickyCharges: 1,
    heavyCharges: 2,
    tee: { x: 175, y: 155 },
    cup: { x: 910, y: 525 },
    floors: [
      // Tier 1 (North Marble-Run Ice Chute)
      { x: 115, y: 95, w: 870, h: 120 },
      // Tier 2 West & East (linked by Wide Gliding Copper Ferry!)
      { x: 115, y: 280, w: 310, h: 115 },
      { x: 685, y: 280, w: 300, h: 115 },
      // Tier 3 West & East (linked by Emerald Drawbridge!)
      { x: 115, y: 465, w: 345, h: 120 },
      { x: 605, y: 465, w: 380, h: 120 },
    ],
    movers: [
      // Tier 2 Wide Gliding Copper Ferry overlapping West (425) & East (685) generously!
      { x: 410, y: 288, x2: 505, y2: 288, w: 196, h: 100, period: 3.6, phase: 0, kind: 'platform' },
    ],
    bridges: [
      // Tier 3 Emerald Drawbridge (rises when Puck weights Tier 2's Emerald Pad!)
      { x: 458, y: 478, w: 149, h: 94, channel: 'emerald' },
    ],
    pucks: [
      // Hero Brass Puck poised on Tier 1 Ice Chute for Rube-Goldberg Crate Bowling!
      { x: 305, y: 155, r: 16, mass: 1.2, color: 'brass' },
    ],
    holdPlates: [
      { x: 785, y: 292, w: 96, h: 92, channel: 'emerald' },
    ],
    conveyors: [
      // Tier 2 East receiving belt whisking the ferried Puck straight onto the Emerald Hold-Pad!
      { x: 685, y: 296, w: 98, h: 84, dirX: 1, dirY: 0, speed: 205 },
    ],
    zones: [
      // Tier 1 Ice Runway for crisp high-speed crate bowling!
      { type: 'ice', x: 325, y: 108, w: 495, h: 94 },
      // Tier 2 Sand-cushioned Emerald Hold-Pad
      { type: 'sand', x: 788, y: 295, w: 90, h: 86 },
      // Tier 3 Ice Expressways so a clean Emerald Bridge shot reaches the Cup in one!
      { type: 'ice', x: 240, y: 482, w: 210, h: 86 },
      { type: 'ice', x: 615, y: 482, w: 170, h: 86 },
      // Tier 3 Cup Backstop
      { type: 'sand', x: 946, y: 478, w: 34, h: 94 },
    ],
    crates: [
      // Cracked Crate barricade on Tier 1 — smashed cleanly by a fast-bowling Puck (>300px/s) or HEAVY!
      { x: 820, y: 112, w: 38, h: 42 },
      { x: 820, y: 158, w: 38, h: 42 },
    ],
    drums: [
      // Acrobatic Copper Bounce Drum shortcut from Tier 1 -> Tier 2 Ferry (clear of y=155 bowling lane & south wall lip!)
      { x: 545, y: 192, r: 20, vz: 325, boost: 1.0, kind: 'drum' },
      // Acrobatic Drum from Tier 2 West -> Tier 3 West (clear of y=338 ferry lane & south wall lip!)
      { x: 315, y: 368, r: 21, vz: 320, boost: 1.0, kind: 'drum' },
    ],
    pipes: [
      // Gold Warp Pipe: Tier 1 East -> Tier 2 West (controlled exit parks safely on Tier 2 West Turf!)
      { id: 'h21_g_in', x: 928, y: 155, r: 21, targetId: 'h21_g_out', mode: 'in', color: '#f5b83d' },
      { id: 'h21_g_out', x: 165, y: 338, r: 21, targetId: 'h21_g_in', mode: 'out', exitAngle: 0, exitBoost: 0.3, minExitSpeed: 145, color: '#f5b83d' },
      // Teal Warp Pipe: Tier 2 East -> Tier 3 West
      { id: 'h21_t_in', x: 932, y: 338, r: 21, targetId: 'h21_t_out', mode: 'in', color: '#2dd4bf' },
      { id: 'h21_t_out', x: 165, y: 525, r: 21, targetId: 'h21_t_in', mode: 'out', exitAngle: 0, exitBoost: 1.0, minExitSpeed: 230, color: '#2dd4bf' },
    ],
    walls: [
      // Tier 1 walls (open tiny drum drop gap around x=520..570? Keep solid walls — Drum vz=325 clears tall walls!)
      ...boxWalls(115, 95, 870, 120, 14),
      // Tier 2 West walls (open east at ferry dock y=288..388)
      { x: 101, y: 266, w: 338, h: 14, height: 'tall', material: 'wood' },
      { x: 101, y: 395, w: 338, h: 14, height: 'tall', material: 'wood' },
      { x: 101, y: 280, w: 14, h: 115, height: 'tall', material: 'wood' },
      // Tier 2 East walls (open west at ferry dock)
      { x: 671, y: 266, w: 328, h: 14, height: 'tall', material: 'wood' },
      { x: 671, y: 395, w: 328, h: 14, height: 'tall', material: 'wood' },
      { x: 985, y: 280, w: 14, h: 115, height: 'tall', material: 'wood' },
      // Tier 3 West walls (open east at bridge mouth y=478..572)
      { x: 101, y: 451, w: 373, h: 14, height: 'tall', material: 'wood' },
      { x: 101, y: 585, w: 373, h: 14, height: 'tall', material: 'wood' },
      { x: 101, y: 465, w: 14, h: 120, height: 'tall', material: 'wood' },
      // Tier 3 East walls (open west at bridge mouth)
      { x: 591, y: 451, w: 408, h: 14, height: 'tall', material: 'wood' },
      { x: 591, y: 585, w: 408, h: 14, height: 'tall', material: 'wood' },
      { x: 985, y: 465, w: 14, h: 120, height: 'tall', material: 'wood' },
      // Emerald Gate guarding Tier 3 Cup!
      { x: 735, y: 468, w: 18, h: 114, height: 'tall', channel: '!emerald' },
    ],
    coins: [
      { x: 565, y: 338 }, // Mid-Ferry Star Coin
      { x: 315, y: 525 }, // Tier 3 West Star Coin
    ],
    circuits: [
      { kind: 'emerald', points: [[823, 395], [823, 432], [532, 432], [532, 478]] },
      { kind: 'emerald', points: [[823, 432], [744, 432], [744, 468]] },
    ],
    decor: [
      { type: 'lantern', x: 72, y: 155 },
      { type: 'lantern', x: 72, y: 338 },
      { type: 'lantern', x: 72, y: 525 },
      { type: 'lantern', x: 1030, y: 155 },
      { type: 'lantern', x: 1030, y: 338 },
      { type: 'lantern', x: 1030, y: 525 },
    ],
  },

  // ==========================================================================
  // HOLE 22: PINWHEEL MIDWAY (Par 3 · World 8: Cloudtop Carousel)
  // Introduces Clockwork Turntables & Spinning Windmill Turnstiles!
  // Thread the 4-Blade Center Windmill (or HEAVY straight through!), jump-rope
  // CHIP the North Candy Blades, or reverse the carousel via South Springs!
  // ==========================================================================
  {
    id: 22,
    world: 8,
    name: 'Pinwheel Midway',
    subtitle: 'Thread the 4-Blade Windmill & Turntable, jump-rope CHIP the North Midway, or reverse it South!',
    hint: 'Three festive routes! 1) Center: time your shot through the 4-Blade Windmill (or use HEAVY to resist 85% of the Turntable swirl!) for a Hole-in-One! 2) North: CHIP right over the candy-striped Jump-Rope Spinners for Star Coin #1! 3) South: bounce the Toggle Bumper to reverse the Windmill & Turntable!',
    par: 3,
    theme: 'cloudtop',
    initialToggle: 'red',
    stickyCharges: 1,
    heavyCharges: 1,
    tee: { x: 185, y: 340 },
    cup: { x: 935, y: 340 },
    floors: [
      // West Boardwalk
      { x: 110, y: 255, w: 235, h: 170 },
      // Grand Central Carousel Fairground
      { x: 345, y: 105, w: 430, h: 470 },
      // East Prize Pavilion
      { x: 775, y: 255, w: 235, h: 170 },
    ],
    turntables: [
      // Center Lazy-Susan Turntable (CW when RED -> CCW when BLUE!)
      { x: 560, y: 340, r: 116, omega: 1.35, strength: 1.0, invertChannel: 'blue' },
    ],
    movers: [
      // Hero 4-Blade Wooden Windmill Turnstile!
      { kind: 'spinner', cx: 560, cy: 340, halfLen: 106, thickness: 14, omega: 0.95, phase: 0.3, blades: 4, height: 'tall', invertChannel: 'blue' },
      // North Midway Candy-Striped Jump-Rope Spinners (height:'low' -> CHIP hops clean over!)
      { kind: 'spinner', cx: 470, cy: 162, halfLen: 48, thickness: 12, omega: -1.6, phase: 0, blades: 2, height: 'low' },
      { kind: 'spinner', cx: 650, cy: 162, halfLen: 48, thickness: 12, omega: 1.6, phase: 0.9, blades: 2, height: 'low' },
    ],
    zones: [
      { type: 'sand', x: 966, y: 270, w: 34, h: 140 },
    ],
    bumpers: [
      // South Carnival Spring Bumpers + Carousel Reverser Switch!
      { x: 455, y: 515, r: 22, kind: 'spring', strength: 420 },
      { x: 665, y: 515, r: 22, kind: 'spring', strength: 420 },
      { x: 560, y: 530, r: 22, kind: 'toggle' },
    ],
    chimes: [
      // Cheerful unlinked Carnival Bell on South Midway
      { x: 560, y: 472, r: 14, channel: null, note: 4 },
    ],
    walls: [
      // West Boardwalk walls (open east y=255..425)
      { x: 96, y: 241, w: 263, h: 14, height: 'tall', material: 'wood' },
      { x: 96, y: 425, w: 263, h: 14, height: 'tall', material: 'wood' },
      { x: 96, y: 255, w: 14, h: 170, height: 'tall', material: 'wood' },
      // Central Fairground North/South/Side rails
      { x: 331, y: 91, w: 458, h: 14, height: 'tall', material: 'wood' },
      { x: 331, y: 575, w: 458, h: 14, height: 'tall', material: 'wood' },
      { x: 331, y: 105, w: 14, h: 150, height: 'tall', material: 'wood' },
      { x: 331, y: 425, w: 14, h: 150, height: 'tall', material: 'wood' },
      { x: 775, y: 105, w: 14, h: 150, height: 'tall', material: 'wood' },
      { x: 775, y: 425, w: 14, h: 150, height: 'tall', material: 'wood' },
      // East Prize Pavilion walls (open west y=255..425)
      { x: 761, y: 241, w: 263, h: 14, height: 'tall', material: 'wood' },
      { x: 761, y: 425, w: 263, h: 14, height: 'tall', material: 'wood' },
      { x: 1010, y: 255, w: 14, h: 170, height: 'tall', material: 'wood' },
      // Festive midway booth dividers framing North Jump-Rope & South Spring alleys (wide 78px doorways!)
      { x: 432, y: 214, w: 256, h: 16, height: 'tall', material: 'stone' },
      { x: 432, y: 450, w: 256, h: 16, height: 'tall', material: 'stone' },
    ],
    segments: [
      // Crisp 45° outer corner bevels inside the Fairground for bank combos!
      { x1: 350, y1: 160, x2: 405, y2: 105, thickness: 12, height: 'tall', material: 'brass' },
      { x1: 715, y1: 105, x2: 770, y2: 160, thickness: 12, height: 'tall', material: 'brass' },
      { x1: 350, y1: 520, x2: 405, y2: 575, thickness: 12, height: 'tall', material: 'brass' },
      { x1: 715, y1: 575, x2: 770, y2: 520, thickness: 12, height: 'tall', material: 'brass' },
    ],
    coins: [
      { x: 560, y: 162 }, // North Jump-Rope Star Coin
      { x: 560, y: 500 }, // South Carnival Spring Star Coin
    ],
    circuits: [
      { kind: 'toggle', points: [[560, 530], [560, 466], [560, 450]] },
    ],
    decor: [
      { type: 'lantern', x: 100, y: 215 },
      { type: 'lantern', x: 100, y: 465 },
      { type: 'lantern', x: 1020, y: 215 },
      { type: 'lantern', x: 1020, y: 465 },
      { type: 'tree', x: 225, y: 155, scale: 1.0 },
      { type: 'tree', x: 895, y: 155, scale: 1.0 },
      { type: 'bush', x: 225, y: 525, scale: 1.0 },
      { type: 'bush', x: 895, y: 525, scale: 1.0 },
    ],
  },

  // ==========================================================================
  // HOLE 23: SKY-HIGH ROULETTE (Par 4 · World 8: Cloudtop Carousel)
  // TRUE CIRCULAR CAROUSEL SHOWSTOPPER (shape:'circle')! Open cloud cliffs,
  // Giant Turntable, Central Orange Repulsor Magnet, Low Sweeping Roulette
  // Pointer, and STICKY Cliff Backstops + HEAVY Immunity Cut!
  // ==========================================================================
  {
    id: 23,
    world: 8,
    name: 'Sky-High Roulette',
    subtitle: 'Ride the Giant Circular Roulette Wheel around the Repulsor — or use HEAVY (4) to cut straight across!',
    hint: 'The North and South rims are OPEN CLOUD CLIFFS! Curve smoothly around the central Orange Repulsor using the giant Turntable swirl (use STICKY to grab any of the 4 wooden cliff catcher posts!), OR activate HEAVY (4) to ignore BOTH the Repulsor AND the Turntable swirl!',
    par: 4,
    theme: 'cloudtop',
    initialToggle: 'red',
    stickyCharges: 2,
    heavyCharges: 1,
    tee: { x: 158, y: 340 },
    cup: { x: 952, y: 340 },
    floors: [
      // West Launch Cloud
      { shape: 'circle', cx: 170, cy: 340, r: 84 },
      // West Sky-Bridge
      { x: 235, y: 296, w: 96, h: 88 },
      // GIANT CIRCULAR SKY ROULETTE WHEEL!
      { shape: 'circle', cx: 560, cy: 340, r: 248 },
      // East Sky-Bridge
      { x: 789, y: 296, w: 96, h: 88 },
      // East Crown Cloud
      { shape: 'circle', cx: 950, cy: 340, r: 84 },
    ],
    turntables: [
      // Giant Circular Roulette Wheel Turntable!
      { x: 560, y: 340, r: 192, omega: 1.35, strength: 1.0, invertChannel: 'blue' },
    ],
    magnets: [
      // Central Orange Repulsor Magnet pushing careless balls outward (HEAVY ignores it!)
      { x: 560, y: 340, coreR: 24, fieldR: 132, strength: 450, polarity: -1 },
    ],
    movers: [
      // Low Candy-Striped Roulette Pointer Sweeper (CHIP hops cleanly over!)
      { kind: 'spinner', cx: 560, cy: 340, halfLen: 152, thickness: 12, omega: -0.85, phase: 0.4, blades: 2, height: 'low', invertChannel: 'blue' },
    ],
    zones: [
      // Soft sand pockets on East Crown Cloud behind Cup
      { shape: 'circle', cx: 992, cy: 340, r: 34, type: 'sand' },
      // Safe staging sand pocket right before East Sky-Bridge
      { x: 765, y: 304, w: 46, h: 72, type: 'sand' },
    ],
    bumpers: [
      // Toggle Bumper tucked safely at NW inner rim to reverse Roulette spin CW <-> CCW!
      { x: 382, y: 242, r: 20, kind: 'toggle' },
    ],
    walls: [
      // Clean bridge safety curbs
      { x: 242, y: 284, w: 80, h: 12, height: 'tall', material: 'wood' },
      { x: 242, y: 384, w: 80, h: 12, height: 'tall', material: 'wood' },
      { x: 798, y: 284, w: 80, h: 12, height: 'tall', material: 'wood' },
      { x: 798, y: 384, w: 80, h: 12, height: 'tall', material: 'wood' },
    ],
    segments: [
      // Protective angled wooden rim wrapping behind West Launch Cloud
      { x1: 112, y1: 278, x2: 88, y2: 340, thickness: 14, height: 'tall', material: 'wood' },
      { x1: 88, y1: 340, x2: 112, y2: 402, thickness: 14, height: 'tall', material: 'wood' },
      // Protective angled wooden rim wrapping behind East Crown Cloud Cup!
      { x1: 1002, y1: 274, x2: 1030, y2: 340, thickness: 14, height: 'tall', material: 'wood' },
      { x1: 1030, y1: 340, x2: 1002, y2: 406, thickness: 14, height: 'tall', material: 'wood' },
      { x1: 950, y1: 256, x2: 1002, y2: 274, thickness: 14, height: 'tall', material: 'wood' },
      { x1: 950, y1: 424, x2: 1002, y2: 406, thickness: 14, height: 'tall', material: 'wood' },
      // 4 Curved-Placement Wooden Cliff Catcher Backstops on the Roulette Wheel (open N & S cliffs!)
      { x1: 682, y1: 148, x2: 758, y2: 224, thickness: 14, height: 'tall', material: 'brass' }, // NE
      { x1: 758, y1: 456, x2: 682, y2: 532, thickness: 14, height: 'tall', material: 'brass' }, // SE
      { x1: 362, y1: 224, x2: 438, y2: 148, thickness: 14, height: 'tall', material: 'wood' },  // NW
      { x1: 438, y1: 532, x2: 362, y2: 456, thickness: 14, height: 'tall', material: 'wood' },  // SW
    ],
    coins: [
      { x: 560, y: 126 }, // Daring North Open-Cliff Star Coin!
      { x: 560, y: 554 }, // Daring South Open-Cliff Star Coin!
    ],
    circuits: [
      { kind: 'toggle', points: [[382, 242], [442, 275]] },
    ],
    decor: [
      { type: 'lantern', x: 280, y: 245 },
      { type: 'lantern', x: 840, y: 245 },
      { type: 'lantern', x: 280, y: 435 },
      { type: 'lantern', x: 840, y: 435 },
      { type: 'tree', x: 145, y: 175, scale: 0.95 },
      { type: 'tree', x: 975, y: 175, scale: 0.95 },
      { type: 'bush', x: 145, y: 515, scale: 0.95 },
      { type: 'bush', x: 975, y: 515, scale: 0.95 },
    ],
  },

  // ==========================================================================
  // HOLE 24: THE FLYING TRAPEZE (Par 4 · World 8: Cloudtop Carousel)
  // Three Diagonal Sky-Rafts linked by Twin Sweeping Brass Cannons (with a
  // generous Sand Catcher on Raft 2!) AND a Gliding Cloud Ferry + Circus Drum!
  // ==========================================================================
  {
    id: 24,
    world: 8,
    name: 'The Flying Trapeze',
    subtitle: 'Chain Twin Sweeping Cannons across the sky rafts — or ride the Cloud Ferry & Circus Trampoline!',
    hint: 'High-wire route: roll into Cannon 1 and FIRE onto Raft 2\'s sand catcher, then hop into Cannon 2 and blast straight onto the Big-Top Cup Raft! Safe route: ride the gliding Cloud Ferry from Raft 1 to Raft 2, CHIP over the spinning trapeze bar, and bounce off the Circus Drum!',
    par: 4,
    theme: 'cloudtop',
    stickyCharges: 2,
    heavyCharges: 0,
    tee: { x: 170, y: 485 },
    cup: { x: 925, y: 210 },
    floors: [
      // Raft 1: South-West Launch Ring
      { x: 105, y: 385, w: 225, h: 190 },
      // Raft 2: Center Trapeze Catcher Deck
      { x: 435, y: 225, w: 250, h: 230 },
      // Raft 3: North-East Big-Top Cup Raft
      { x: 785, y: 115, w: 220, h: 220 },
    ],
    movers: [
      // Gliding Cloud Ferry docking flush (with gentle pier pause!) between Raft 1 & Raft 2!
      { x: 326, y: 455, x2: 336, y2: 345, w: 114, h: 98, period: 5.2, phase: 0, dwell: 0.18, kind: 'platform' },
      // Low Spinning Circus Trapeze Bar across Raft 2 (CHIP hops cleanly over!)
      { kind: 'spinner', cx: 530, cy: 365, halfLen: 54, thickness: 12, omega: 1.45, phase: 0, blades: 2, height: 'low' },
    ],
    cannons: [
      // Cannon 1 (Raft 1 -> Raft 2 Sand Catcher!)
      { x: 268, y: 452, r: 24, minAngle: -0.92, maxAngle: -0.08, sweepSpeed: 1.35, power: 495, vz: 390 },
      // Cannon 2 (Raft 2 -> Raft 3 Big-Top Cup!)
      { x: 618, y: 300, r: 24, minAngle: -0.82, maxAngle: 0.12, sweepSpeed: 1.4, power: 485, vz: 390 },
    ],
    drums: [
      // Circus Trampoline Bounce Drum on Raft 2 SE (no-cannon vault onto Raft 3!)
      { x: 632, y: 410, r: 25, vz: 365, boost: 1.08, kind: 'drum' },
    ],
    zones: [
      // Generous Sand Catcher on Raft 2 so Cannon 1 landings stick softly!
      { type: 'sand', x: 446, y: 236, w: 228, h: 52 },
      { type: 'sand', x: 642, y: 288, w: 34, h: 85 },
      // Big-Top Cup Sand Backstop
      { type: 'sand', x: 960, y: 126, w: 36, h: 198 },
      { type: 'sand', x: 796, y: 124, w: 164, h: 32 },
    ],
    bumpers: [
      // Helpful Carnival Spring Bumper on Raft 3 SW corner banking drum vaults toward Cup!
      { x: 830, y: 292, r: 19, kind: 'spring', strength: 330 },
    ],
    walls: [
      // Raft 1 walls (open east y=450..555 for Cloud Ferry dock!)
      { x: 91, y: 371, w: 253, h: 14, height: 'tall', material: 'wood' },
      { x: 91, y: 575, w: 253, h: 14, height: 'tall', material: 'wood' },
      { x: 91, y: 385, w: 14, h: 190, height: 'tall', material: 'wood' },
      { x: 330, y: 385, w: 14, h: 65, height: 'tall', material: 'wood' },
      { x: 330, y: 555, w: 14, h: 20, height: 'tall', material: 'wood' },
      // Raft 2 walls (open west y=340..455 for Cloud Ferry dock!)
      { x: 421, y: 211, w: 278, h: 14, height: 'tall', material: 'wood' },
      { x: 421, y: 455, w: 278, h: 14, height: 'tall', material: 'wood' },
      { x: 685, y: 225, w: 14, h: 230, height: 'tall', material: 'wood' },
      { x: 421, y: 225, w: 14, h: 115, height: 'tall', material: 'wood' },
      // Raft 3 Big-Top walls (full enclosed catcher for flying acrobatics!)
      ...boxWalls(785, 115, 220, 220, 14),
    ],
    coins: [
      { x: 385, y: 415 }, // Cloud Ferry Star Coin
      { x: 855, y: 275 }, // Raft 3 Bounce-Drum Star Coin
    ],
    decor: [
      { type: 'lantern', x: 350, y: 325 },
      { type: 'lantern', x: 735, y: 145 },
      { type: 'lantern', x: 735, y: 355 },
      { type: 'tree', x: 185, y: 225, scale: 1.05 },
      { type: 'tree', x: 935, y: 475, scale: 1.05 },
      { type: 'bush', x: 875, y: 505, scale: 0.95 },
    ],
  },

  // ==========================================================================
  // HOLE 25: SPORE BOUNCE CAVERN (Par 3 · World 9: Glowshroom Grotto)
  // Introduces Musical Chime Locks (3-of-3 Gold Triad!) + Glowshroom Bounce
  // Caps + Two-Story Cavern Cliff Drop + Zero-Soft-Lock Two-Way Jade Pipe!
  // ==========================================================================
  {
    id: 25,
    world: 9,
    name: 'Spore Bounce Cavern',
    subtitle: 'Ring all 3 Musical Chimes (♪) across both cavern levels to raise the Gold Bridge & unlock the Sanctuary!',
    hint: 'Shoot straight North on the Layer 1 Cliff to ring Chime #1 and bank off the NW Jade Cushion — you will drop smoothly down onto Layer 0 right through Chime #2 and bank South into Chime #3! (Missed Chime #1? Use the Glowshroom Cap or Two-Way Jade Pipe to pop right back up to Layer 1!)',
    par: 3,
    theme: 'grotto',
    stickyCharges: 1,
    heavyCharges: 0,
    tee: { x: 205, y: 340, layer: 1 },
    cup: { x: 925, y: 340, layer: 0 },
    floors: [
      // Layer 1: Elevated West Crystal Cliff Terrace (East edge x=335 is OPEN drop-down!)
      { x: 110, y: 115, w: 225, h: 450, layer: 1 },
      // Layer 0: Central Subterranean Moss Cavern (underlaps Layer 1 drop lip x=310..335!)
      { x: 310, y: 115, w: 395, h: 450, layer: 0 },
      // Layer 0: East Jade Cup Sanctuary
      { x: 805, y: 205, w: 195, h: 270, layer: 0 },
      // Layer 0: Secret NE Glowshroom Star Coin Islet!
      { shape: 'circle', cx: 900, cy: 120, r: 58, layer: 0 },
    ],
    bridges: [
      // Golden Crystal Bridge (rises once ALL 3 Musical Chimes have rung!)
      { x: 703, y: 282, w: 104, h: 116, channel: 'gold', layer: 0 },
    ],
    waterfalls: [
      // Flush with Central Subterranean Cavern bottom hull (x:310..705, y=565)
      { x: 515, y: 565, w: 58 },
    ],
    chimes: [
      // 3-of-3 Cavern Triad (C - E - G!)
      { x: 205, y: 225, r: 17, channel: 'gold', note: 0, layer: 1 },
      { x: 515, y: 162, r: 17, channel: 'gold', note: 2, layer: 0 },
      { x: 515, y: 505, r: 17, channel: 'gold', note: 4, layer: 0 },
    ],
    drums: [
      // Glowshroom Return Cap: bounces Layer 0 -> Layer 1 West Cliff (zero soft-lock!)
      { x: 385, y: 425, r: 24, vz: 375, boost: 1.02, kind: 'drum', layer: 0, targetLayer: 1 },
      // Glowshroom Cap launching NE onto the floating Lily Cap -> Star Coin Islet!
      { x: 645, y: 225, r: 24, vz: 345, boost: 1.02, kind: 'drum', layer: 0 },
      { x: 765, y: 160, r: 26, vz: 315, boost: 0.98, kind: 'lily', layer: 0 },
      // Return Glowshroom Cap on Star Coin Islet bouncing South onto Cup Sanctuary!
      { x: 905, y: 155, r: 22, vz: 310, boost: 0.95, kind: 'drum', layer: 0 },
    ],
    pipes: [
      // Two-Way Jade Pipe guaranteeing effortless return between Layer 0 & Layer 1!
      { id: 'h25_up', x: 372, y: 518, r: 20, targetId: 'h25_top', mode: 'both', layer: 0, exitAngle: 0, exitBoost: 1.0, minExitSpeed: 185, color: '#34d399' },
      { id: 'h25_top', x: 175, y: 518, r: 20, targetId: 'h25_up', mode: 'both', layer: 1, exitAngle: -Math.PI / 2, exitBoost: 1.0, minExitSpeed: 185, color: '#34d399' },
    ],
    zones: [
      // Sleek bioluminescent ice strip linking Chime #2 -> Chime #3 in one musical chain!
      { type: 'ice', x: 575, y: 155, w: 112, h: 365, layer: 0 },
      { type: 'sand', x: 956, y: 225, w: 34, h: 230, layer: 0 },
    ],
    bumpers: [
      { x: 430, y: 340, r: 22, kind: 'spring', strength: 360, layer: 0 },
    ],
    walls: [
      // Layer 1 West Cliff Terrace walls (East drop edge x=335 stays OPEN!)
      { x: 96, y: 101, w: 239, h: 14, height: 'tall', material: 'wood', layer: 1 },
      { x: 96, y: 565, w: 239, h: 14, height: 'tall', material: 'wood', layer: 1 },
      { x: 96, y: 115, w: 14, h: 450, height: 'tall', material: 'wood', layer: 1 },
      // Layer 0 Central Cavern walls (open east at Gold Bridge mouth y=282..398!)
      { x: 310, y: 101, w: 409, h: 14, height: 'tall', material: 'wood', layer: 0 },
      { x: 310, y: 565, w: 409, h: 14, height: 'tall', material: 'wood', layer: 0 },
      { x: 296, y: 115, w: 14, h: 450, height: 'tall', material: 'wood', layer: 0 },
      { x: 705, y: 115, w: 14, h: 167, height: 'tall', material: 'wood', layer: 0 },
      { x: 705, y: 398, w: 14, h: 167, height: 'tall', material: 'wood', layer: 0 },
      // Layer 0 East Jade Sanctuary walls (open west at Gold Bridge mouth y=282..398!)
      { x: 791, y: 191, w: 223, h: 14, height: 'tall', material: 'wood', layer: 0 },
      { x: 791, y: 475, w: 223, h: 14, height: 'tall', material: 'wood', layer: 0 },
      { x: 1000, y: 205, w: 14, h: 270, height: 'tall', material: 'wood', layer: 0 },
      { x: 791, y: 205, w: 14, h: 77, height: 'tall', material: 'wood', layer: 0 },
      { x: 791, y: 398, w: 14, h: 77, height: 'tall', material: 'wood', layer: 0 },
      // Gold Chime Gate guarding Cup (drops open permanently when 3/3 Chimes ring!)
      { x: 856, y: 208, w: 18, h: 264, height: 'tall', channel: '!gold', layer: 0 },
    ],
    segments: [
      // Exact NW Layer 1 45° Jade Deflector: North shot from Tee (x=205) -> Chime #1 -> East along y=162!
      { x1: 145, y1: 196, x2: 226, y2: 115, thickness: 14, height: 'tall', material: 'brass', layer: 1 },
      // Exact NE Layer 0 45° Jade Deflector: East shot along y=162 -> Chime #2 -> South along x=632!
      { x1: 622, y1: 118, x2: 698, y2: 194, thickness: 14, height: 'tall', material: 'brass', layer: 0 },
      // Exact SE Layer 0 45° Jade Deflector: South shot along x=632 -> West along y=505 -> Chime #3!
      { x1: 622, y1: 560, x2: 698, y2: 484, thickness: 14, height: 'tall', material: 'brass', layer: 0 },
    ],
    coins: [
      { x: 900, y: 108, layer: 0 }, // Secret NE Glowshroom Islet Star Coin!
    ],
    circuits: [
      { kind: 'gold', points: [[515, 162], [755, 240], [755, 282]] },
      { kind: 'gold', points: [[515, 505], [755, 440], [755, 398]] },
      { kind: 'gold', points: [[805, 340], [865, 340]] },
    ],
    decor: [
      { type: 'lantern', x: 65, y: 145 },
      { type: 'lantern', x: 65, y: 535 },
      { type: 'lantern', x: 755, y: 515 },
      { type: 'lantern', x: 1045, y: 240 },
      { type: 'lantern', x: 1045, y: 440 },
      { type: 'bush', x: 860, y: 535, scale: 1.0 },
    ],
  },

  // ==========================================================================
  // HOLE 26: TWIN ECHOES (Par 5 · World 9: Glowshroom Grotto)
  // Mirrored North/South Cooperative Cavern! Split Prism -> Twin A (North
  // Chime + Emerald Pad) & Twin B (South Chime + Brass Puck + Amber Pad) ->
  // Dual Cross-Bridges into the Diamond Sanctuary!
  // ==========================================================================
  {
    id: 26,
    world: 9,
    name: 'Twin Echoes',
    subtitle: 'Split into Twin Balls! Ring both Chimes (♪) and weight Emerald/Amber Hold-Pads to unlock each other\'s bridge!',
    hint: 'Shoot East through the Crystal Prism! Twin A curves North toward Chime #1 & the Emerald Hold-Pad (raising the South Bridge!). Twin B curves South toward Chime #2 & the Brass Push-Puck! Park Twin A on Emerald OR push the Brass Puck onto Amber, ring both Chimes to drop the Gold Gate, and cross into the Sanctuary!',
    par: 5,
    theme: 'grotto',
    stickyCharges: 1,
    heavyCharges: 1,
    tee: { x: 160, y: 340 },
    cup: { x: 930, y: 340 },
    floors: [
      // West Prism Mouth
      { x: 105, y: 225, w: 225, h: 230 },
      // North Echo Cavern (Twin A)
      { x: 325, y: 105, w: 345, h: 190 },
      // South Echo Cavern (Twin B + Brass Puck)
      { x: 325, y: 385, w: 345, h: 190 },
      // East Diamond Sanctuary (Cup!)
      { x: 770, y: 155, w: 230, h: 370 },
    ],
    prisms: [
      { x: 255, y: 340, r: 22, spreadAngle: 0.44 },
    ],
    bridges: [
      // North Amber Bridge (rises when South's Brass Puck or Twin B holds Amber!)
      { x: 668, y: 178, w: 104, h: 96, channel: 'amber' },
      // South Emerald Bridge (rises when North's Twin A holds Emerald!)
      { x: 668, y: 406, w: 104, h: 96, channel: 'emerald' },
    ],
    chimes: [
      // 2-of-2 Harmonic Echo Chimes (directly along natural Prism split lanes!)
      { x: 408, y: 232, r: 17, channel: 'gold', note: 0 },
      { x: 408, y: 448, r: 17, channel: 'gold', note: 2 },
    ],
    pucks: [
      // South Brass Push-Puck (lets Twin B hold Amber while BOTH twins stay mobile!)
      { x: 468, y: 505, r: 16, mass: 1.2, color: 'brass' },
    ],
    holdPlates: [
      { x: 525, y: 120, w: 100, h: 92, channel: 'emerald' },
      { x: 525, y: 468, w: 100, h: 92, channel: 'amber' },
    ],
    zones: [
      // Sand cushions inside BOTH Hold-Pads so Twins & Puck park effortlessly!
      { type: 'sand', x: 528, y: 123, w: 94, h: 86 },
      { type: 'sand', x: 528, y: 471, w: 94, h: 86 },
      // Cup Backstop
      { type: 'sand', x: 958, y: 250, w: 34, h: 180 },
    ],
    walls: [
      // West Prism Mouth walls
      { x: 91, y: 211, w: 248, h: 14, height: 'tall', material: 'wood' },
      { x: 91, y: 455, w: 248, h: 14, height: 'tall', material: 'wood' },
      { x: 91, y: 225, w: 14, h: 230, height: 'tall', material: 'wood' },
      // Central Crystal Divider Island between North & South Caverns
      { x: 330, y: 295, w: 340, h: 90, height: 'tall', material: 'stone' },
      // North Cavern outer walls (open east at Amber Bridge y=178..274)
      { x: 311, y: 91, w: 373, h: 14, height: 'tall', material: 'wood' },
      { x: 311, y: 105, w: 14, h: 120, height: 'tall', material: 'wood' },
      { x: 670, y: 105, w: 14, h: 73, height: 'tall', material: 'wood' },
      { x: 670, y: 274, w: 14, h: 21, height: 'tall', material: 'wood' },
      // South Cavern outer walls (open east at Emerald Bridge y=406..502)
      { x: 311, y: 575, w: 373, h: 14, height: 'tall', material: 'wood' },
      { x: 311, y: 455, w: 14, h: 120, height: 'tall', material: 'wood' },
      { x: 670, y: 385, w: 14, h: 21, height: 'tall', material: 'wood' },
      { x: 670, y: 502, w: 14, h: 73, height: 'tall', material: 'wood' },
      // East Diamond Sanctuary outer walls (open west at both bridges!)
      { x: 756, y: 141, w: 258, h: 14, height: 'tall', material: 'wood' },
      { x: 756, y: 525, w: 258, h: 14, height: 'tall', material: 'wood' },
      { x: 1000, y: 155, w: 14, h: 370, height: 'tall', material: 'wood' },
      { x: 756, y: 155, w: 14, h: 23, height: 'tall', material: 'wood' },
      { x: 756, y: 274, w: 14, h: 132, height: 'tall', material: 'wood' },
      { x: 756, y: 502, w: 14, h: 23, height: 'tall', material: 'wood' },
      // Gold Chime Gate guarding Cup (DROPS permanently once BOTH Chimes ring!)
      { x: 856, y: 158, w: 18, h: 364, height: 'tall', channel: '!gold' },
    ],
    segments: [
      // Gentle bevels in South Cavern corners so Brass Puck never wedges!
      { x1: 332, y1: 520, x2: 388, y2: 570, thickness: 12, height: 'tall', material: 'brass' },
      { x1: 625, y1: 570, x2: 668, y2: 528, thickness: 12, height: 'tall', material: 'brass' },
    ],
    coins: [
      { x: 814, y: 190 }, // North Sanctuary Star Coin
      { x: 814, y: 490 }, // South Sanctuary Star Coin
    ],
    circuits: [
      { kind: 'emerald', points: [[575, 212], [575, 340], [720, 340], [720, 406]] },
      { kind: 'amber', points: [[575, 468], [575, 326], [720, 326], [720, 274]] },
      { kind: 'gold', points: [[408, 232], [720, 130], [865, 130], [865, 158]] },
      { kind: 'gold', points: [[408, 448], [720, 550], [865, 550], [865, 522]] },
    ],
    decor: [
      { type: 'lantern', x: 64, y: 245 },
      { type: 'lantern', x: 64, y: 435 },
      { type: 'lantern', x: 1042, y: 185 },
      { type: 'lantern', x: 1042, y: 495 },
      { type: 'bush', x: 195, y: 145, scale: 1.05 },
      { type: 'bush', x: 195, y: 535, scale: 1.05 },
    ],
  },

  // ==========================================================================
  // HOLE 27: HEART OF THE TOYBOX (Par 5 · World 9: Glowshroom Grotto FINALE!)
  // Radial Concentric 4-Shrine Grand Finale! The Royal Golden Crown Cup gleams
  // dead-center inside a sealed Golden Chime Cage. Ring all 3 Cardinal Chimes
  // (North Windmill/Turntable, East Magnet, South Puck Ice Runway) to shatter
  // the Crown Cage & raise the Golden Bridges — with 3 Mastery Star Coins!
  // ==========================================================================
  {
    id: 27,
    world: 9,
    name: 'Heart of the Toybox',
    subtitle: 'Grand Finale! Ring all 3 Cardinal Shrine Chimes (♪) to drop the Golden Cage & raise the Crown Bridges!',
    hint: 'Loop the 4 Cardinal Shrines in either direction! North Shrine: hop the Jump-Rope Spinner & curve the Turntable into Chime #1. East Shrine: let the corner Repulsor sweep you into Chime #2 (HEAVY ignores it & smashes the Crate Vault for Coin #2!). South Shrine: billiard-slide the Brass Puck along the Ice into Chime #3! Once all 3 Chimes ring, cross any Golden Bridge (or dunk from the East Glowshroom!) into the Royal Crown Cup!',
    par: 5,
    theme: 'grotto',
    crownCup: true,
    stickyCharges: 2,
    heavyCharges: 1,
    tee: { x: 208, y: 340 },
    cup: { x: 560, y: 340 },
    floors: [
      // CIRCULAR CENTRAL ROYAL CROWN SANCTUM!
      { shape: 'circle', cx: 560, cy: 340, r: 92 },
      // West Entrance Atrium
      { x: 95, y: 200, w: 175, h: 280 },
      // NW & SW Corner Landings linking seamlessly into North & South Shrines
      { x: 165, y: 80, w: 115, h: 125 },
      { x: 165, y: 475, w: 115, h: 125 },
      // North Shrine (Windmill Jump-Rope & Turntable)
      { x: 275, y: 80, w: 570, h: 125 },
      // East Shrine (Cyan Magnet, Glowshroom Dunk & Heavy Crate Vault)
      { x: 850, y: 200, w: 185, h: 280 },
      // NE & SE Corner Landings
      { x: 840, y: 80, w: 115, h: 125 },
      { x: 840, y: 475, w: 115, h: 125 },
      // South Shrine (Brass Puck Ice Runway & Sticky Brake)
      { x: 275, y: 475, w: 570, h: 125 },
    ],
    bridges: [
      // 3 Golden Crown Bridges rising into the Central Crown Sanctum once 3/3 Chimes ring!
      { x: 268, y: 298, w: 206, h: 84, channel: 'gold' },
      { x: 518, y: 202, w: 84, h: 52, channel: 'gold' },
      { x: 518, y: 426, w: 84, h: 52, channel: 'gold' },
    ],
    chimes: [
      // 3 Cardinal Toybox Shrine Chimes (C - E - G!) — aligned with natural bank/swirl lines!
      { x: 560, y: 182, r: 17, channel: 'gold', note: 0 },
      { x: 925, y: 340, r: 17, channel: 'gold', note: 2 },
      { x: 465, y: 538, r: 17, channel: 'gold', note: 4 },
    ],
    turntables: [
      // North Shrine Turntable swirling smoothly around Chime #1!
      { x: 560, y: 142, r: 58, omega: 1.25, strength: 0.9 },
    ],
    movers: [
      // North Shrine Low Candy-Striped Jump-Rope Blade (CHIP hops cleanly over, timed PUTT threads it!)
      { kind: 'spinner', cx: 385, cy: 142, halfLen: 42, thickness: 12, omega: 1.5, phase: -0.9, blades: 2, height: 'low' },
    ],
    magnets: [
      // East Shrine Orange Repulsor tucked at NE corner sweeping shots smoothly South through Chime #2 (zero pinning!)
      { x: 1008, y: 222, coreR: 15, fieldR: 118, strength: 360, polarity: -1 },
    ],
    pucks: [
      // South Shrine Brass Push-Puck poised to bowl West along the Ice Runway into Chime #3!
      { x: 705, y: 538, r: 16, mass: 1.2, color: 'brass' },
    ],
    drums: [
      // East Shrine Glowshroom Finale Dunk Cap (activates with Gold Bridge -> dunks straight West into Royal Cup!)
      { x: 874, y: 348, r: 22, vz: 350, boost: 1.0, kind: 'drum', channel: 'gold' },
    ],
    zones: [
      // North Shrine Ice Speed Strip carrying bank shots briskly past the Jump-Rope Spinner into Chime #1!
      { type: 'ice', x: 265, y: 92, w: 280, h: 100 },
      // South Shrine Ice Runway (fast puck bowling + sticky cliff brake!)
      { type: 'ice', x: 325, y: 486, w: 465, h: 102 },
      // Gentle sand collar inside Central Crown Sanctum edges so shots settle gracefully near the Crown Cup
      { shape: 'circle', cx: 560, cy: 266, r: 18, type: 'sand' },
      { shape: 'circle', cx: 560, cy: 414, r: 18, type: 'sand' },
    ],
    crates: [
      // East Shrine HEAVY Crate Vault hiding Star Coin #2!
      { x: 960, y: 396, w: 36, h: 44 },
    ],
    walls: [
      // Outer Perimeter Frame of the Grand Toybox Ring
      { x: 151, y: 66, w: 818, h: 14, height: 'tall', material: 'wood' },
      { x: 151, y: 600, w: 818, h: 14, height: 'tall', material: 'wood' },
      { x: 81, y: 200, w: 14, h: 280, height: 'tall', material: 'wood' },
      { x: 1035, y: 200, w: 14, h: 280, height: 'tall', material: 'wood' },
      { x: 151, y: 80, w: 14, h: 120, height: 'tall', material: 'wood' },
      { x: 151, y: 480, w: 14, h: 120, height: 'tall', material: 'wood' },
      { x: 955, y: 80, w: 14, h: 120, height: 'tall', material: 'wood' },
      { x: 955, y: 480, w: 14, h: 120, height: 'tall', material: 'wood' },
      { x: 81, y: 186, w: 84, h: 14, height: 'tall', material: 'wood' },
      { x: 81, y: 480, w: 84, h: 14, height: 'tall', material: 'wood' },
      { x: 955, y: 186, w: 94, h: 14, height: 'tall', material: 'wood' },
      { x: 955, y: 480, w: 94, h: 14, height: 'tall', material: 'wood' },
      // East Crate Vault alcove framing (must smash crate with HEAVY to grab Coin #2!)
      { x: 960, y: 374, w: 75, h: 18, height: 'tall', material: 'stone' },
      { x: 960, y: 444, w: 75, h: 18, height: 'tall', material: 'stone' },
      // Inner Moat Curbing (with clean openings at West, North, South Golden Crown Bridges!)
      { x: 270, y: 205, w: 248, h: 12, height: 'tall', material: 'wood' },
      { x: 602, y: 205, w: 248, h: 12, height: 'tall', material: 'wood' },
      { x: 270, y: 463, w: 248, h: 12, height: 'tall', material: 'wood' },
      { x: 602, y: 463, w: 248, h: 12, height: 'tall', material: 'wood' },
      { x: 270, y: 217, w: 12, h: 81, height: 'tall', material: 'wood' },
      { x: 270, y: 382, w: 12, h: 81, height: 'tall', material: 'wood' },
      { x: 838, y: 217, w: 12, h: 90, height: 'tall', material: 'wood' },
      { x: 838, y: 373, w: 12, h: 90, height: 'tall', material: 'wood' },
      // Retractable Golden Moat Gates protecting the 3 retracted Bridge gaps + low fence at East Dunk Lip!
      { x: 518, y: 205, w: 84, h: 12, height: 'tall', channel: '!gold' },
      { x: 518, y: 463, w: 84, h: 12, height: 'tall', channel: '!gold' },
      { x: 270, y: 298, w: 12, h: 84, height: 'tall', channel: '!gold' },
      { x: 838, y: 307, w: 12, h: 66, height: 'low', material: 'fence' },
      // TALL GOLDEN CROWN CAGE sealing the Central Crown Cup until ALL 3 Chimes ring!
      // (Drops dramatically the instant Chime 3/3 rings — 100% anti-cheese!)
      { x: 462, y: 242, w: 196, h: 16, height: 'tall', channel: '!gold' },
      { x: 462, y: 422, w: 196, h: 16, height: 'tall', channel: '!gold' },
      { x: 462, y: 258, w: 16, h: 164, height: 'tall', channel: '!gold' },
      { x: 642, y: 258, w: 16, h: 164, height: 'tall', channel: '!gold' },
      // Sticky Catcher Brake Pillar in South-West Ice Alcove guarding Star Coin #3 (clear of y=538 lane!)
      { x: 278, y: 556, w: 16, h: 42, height: 'tall', material: 'stone' },
    ],
    segments: [
      // Exact 45° Brass Corner Deflectors flush into outer walls (zero endcap clipping!)
      { x1: 155, y1: 170, x2: 255, y2: 70, thickness: 14, height: 'tall', material: 'brass' },
      { x1: 865, y1: 70, x2: 965, y2: 170, thickness: 14, height: 'tall', material: 'brass' },
      { x1: 965, y1: 510, x2: 865, y2: 610, thickness: 14, height: 'tall', material: 'brass' },
      { x1: 255, y1: 610, x2: 155, y2: 510, thickness: 14, height: 'tall', material: 'brass' },
    ],
    coins: [
      { x: 385, y: 102 }, // Coin #1: North Jump-Rope CHIP mastery!
      { x: 1012, y: 418 }, // Coin #2: East Crate Vault HEAVY mastery!
      { x: 318, y: 572 }, // Coin #3: South Ice Pillar STICKY mastery!
    ],
    circuits: [
      { kind: 'gold', points: [[560, 182], [560, 242]] },
      { kind: 'gold', points: [[925, 340], [865, 340], [658, 340]] },
      { kind: 'gold', points: [[465, 538], [560, 538], [560, 438]] },
    ],
    decor: [
      { type: 'lantern', x: 52, y: 205 },
      { type: 'lantern', x: 52, y: 475 },
      { type: 'lantern', x: 1068, y: 205 },
      { type: 'lantern', x: 1068, y: 475 },
      { type: 'lantern', x: 350, y: 265 },
      { type: 'lantern', x: 770, y: 265 },
      { type: 'lantern', x: 350, y: 415 },
      { type: 'lantern', x: 770, y: 415 },
      { type: 'tree', x: 100, y: 110, scale: 1.05 },
      { type: 'tree', x: 1020, y: 110, scale: 1.05 },
      { type: 'tree', x: 100, y: 565, scale: 1.05 },
      { type: 'tree', x: 1020, y: 565, scale: 1.05 },
    ],
  },
];
