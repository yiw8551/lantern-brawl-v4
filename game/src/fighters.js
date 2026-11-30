// Lantern Brawl — fighter roster.
// Each fighter is defined by a visual silhouette spec (four-way distinction:
// build, outfit, hair/headgear and weapon) plus a combat kit. Nothing here
// copies any existing commercial character: all six are original.

export const FIGHTERS = [
  {
    id: 'kobo',
    name: 'KOBO',
    title: 'Lantern Keeper',
    color: '#ff9d2e',
    colorDark: '#b85c00',
    trim: '#ffe9a8',
    skin: '#f2c89b',
    // Tall, wide-sleeved robe; carries a paper lantern on a pole.
    height: 218,
    bulk: 1.0,
    build: 'tall',
    outfit: 'robe',
    headgear: 'strawhat',
    weapon: 'lantern',
    walkSpeed: 3.1,
    jumpVel: -13.5,
    light: { dmg: 4, range: 78, startup: 4, active: 4, recover: 8, reach: 62 },
    heavy: { dmg: 9, range: 104, startup: 10, active: 5, recover: 15, reach: 92 },
    special: { kind: 'projectile', name: 'Festival Flame', dmg: 8, speed: 7.5, startup: 12, recover: 18 },
    super: { name: 'Hundred Lanterns', dmg: 24, range: 190, startup: 14, active: 10, recover: 22 },
    blurb: 'Keeper of the rooftop lanterns. His flame travels.',
  },
  {
    id: 'vex',
    name: 'VEX',
    title: 'Rooftop Shadow',
    color: '#7a5cff',
    colorDark: '#3d2a99',
    trim: '#c9b8ff',
    skin: '#e8b98a',
    // Short, slim, hooded; twin short blades; crouched stance.
    height: 188,
    bulk: 0.82,
    build: 'short',
    outfit: 'hooded',
    headgear: 'hood',
    weapon: 'daggers',
    walkSpeed: 3.9,
    jumpVel: -14.5,
    light: { dmg: 3, range: 66, startup: 3, active: 3, recover: 6, reach: 54 },
    heavy: { dmg: 7, range: 88, startup: 8, active: 4, recover: 12, reach: 76 },
    special: { kind: 'lunge', name: 'Shadow Lunge', dmg: 10, speed: 13, startup: 9, recover: 16 },
    super: { name: 'Twin Moon Cut', dmg: 22, range: 170, startup: 11, active: 8, recover: 20 },
    blurb: 'A shadow that learned to cut. Fastest feet on the roof.',
  },
  {
    id: 'bram',
    name: 'BRAM',
    title: 'Iron Smith',
    color: '#e2483d',
    colorDark: '#7d1f18',
    trim: '#ffd23d',
    skin: '#d9a06c',
    // Broad and heavy; leather apron; a huge forge hammer.
    height: 232,
    bulk: 1.35,
    build: 'heavy',
    outfit: 'apron',
    headgear: 'bandana',
    weapon: 'hammer',
    walkSpeed: 2.6,
    jumpVel: -12.0,
    light: { dmg: 5, range: 80, startup: 6, active: 4, recover: 10, reach: 64 },
    heavy: { dmg: 12, range: 110, startup: 13, active: 6, recover: 20, reach: 96 },
    special: { kind: 'slam', name: 'Forge Slam', dmg: 13, range: 120, startup: 15, recover: 22 },
    super: { name: 'Anvil Drop', dmg: 26, range: 200, startup: 18, active: 10, recover: 26 },
    blurb: 'He forges the lanterns and swings the anvil. Slow, huge.',
  },
  {
    id: 'sable',
    name: 'SABLE',
    title: 'Ribbon Dancer',
    color: '#ff5fa2',
    colorDark: '#9c2156',
    trim: '#ffd6e8',
    skin: '#f6cfa8',
    // Tall and slim; long flowing ribbons on both arms; veiled face.
    height: 216,
    bulk: 0.85,
    build: 'slim',
    outfit: 'dress',
    headgear: 'veil',
    weapon: 'ribbons',
    walkSpeed: 3.4,
    jumpVel: -14.0,
    light: { dmg: 4, range: 84, startup: 4, active: 4, recover: 8, reach: 70 },
    heavy: { dmg: 8, range: 108, startup: 10, active: 5, recover: 14, reach: 94 },
    special: { kind: 'sweep', name: 'Ribbon Sweep', dmg: 9, range: 130, startup: 11, recover: 17 },
    super: { name: 'Petal Storm', dmg: 23, range: 185, startup: 13, active: 10, recover: 21 },
    blurb: 'Her ribbons cut like silk whips. Grace with reach.',
  },
  {
    id: 'mira',
    name: 'MIRA',
    title: 'Fan Mistress',
    color: '#2ec4b6',
    colorDark: '#0f6b62',
    trim: '#d8fff8',
    skin: '#f0c49a',
    // Medium height; high bun; a large folding war fan in one hand.
    height: 204,
    bulk: 0.9,
    build: 'medium',
    outfit: 'kimono',
    headgear: 'bun',
    weapon: 'fan',
    walkSpeed: 3.2,
    jumpVel: -13.8,
    light: { dmg: 4, range: 76, startup: 4, active: 4, recover: 8, reach: 60 },
    heavy: { dmg: 8, range: 100, startup: 9, active: 5, recover: 13, reach: 86 },
    special: { kind: 'projectile', name: 'Fan Gale', dmg: 8, speed: 8.5, startup: 11, recover: 16 },
    super: { name: 'Five Fan Tempest', dmg: 25, range: 195, startup: 13, active: 10, recover: 22 },
    blurb: 'One fan, five winds. Her gale crosses the whole roof.',
  },
  {
    id: 'juno',
    name: 'JUNO',
    title: 'Street Brawler',
    color: '#3fa7ff',
    colorDark: '#144a7d',
    trim: '#ffffff',
    skin: '#c98d5f',
    // Muscular, bare-chested with wraps; oversized boxing gloves; headband.
    height: 210,
    bulk: 1.18,
    build: 'muscular',
    outfit: 'wraps',
    headgear: 'headband',
    weapon: 'gloves',
    walkSpeed: 3.5,
    jumpVel: -13.2,
    light: { dmg: 5, range: 72, startup: 4, active: 4, recover: 7, reach: 58 },
    heavy: { dmg: 10, range: 96, startup: 9, active: 5, recover: 14, reach: 82 },
    special: { kind: 'lunge', name: 'Rush Uppercut', dmg: 11, speed: 11, startup: 10, recover: 18 },
    super: { name: 'Skyline Uppercut', dmg: 24, range: 175, startup: 12, active: 9, recover: 21 },
    blurb: 'No weapon but his fists. The crowd favourite.',
  },
];

/** Look a fighter up by id; falls back to the first fighter. */
export function fighterById(id) {
  return FIGHTERS.find((f) => f.id === id) ?? FIGHTERS[0];
}

/** A fresh runtime fighter: position, health, meter, pose and combat state. */
export function makeFighter(def, x, facing) {
  return {
    def,
    x,
    y: 0, // height above the ground (0 = standing on it)
    vx: 0,
    vy: 0,
    facing, // 1 = faces right, -1 = faces left
    hp: 100,
    meter: 0,
    roundsWon: 0,
    state: 'idle', // idle | walk | jump | attack | block | hit | ko | win | intro
    stateT: 0,
    attack: null, // { kind, phase, def, hasHit, ... }
    blocking: false,
    onGround: true,
    combo: 0,
    comboTimer: 0,
    afterimages: [], // {x, y, pose, t} snapshots for dash / super trails
    walkPhase: 0,
    bobPhase: Math.random() * 6.28,
    projectileCooldown: 0,
    flash: 0, // white flash frames after a heavy hit
  };
}
