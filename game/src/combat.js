// Lantern Brawl — combat engine: hit resolution, rounds, timer, projectiles,
// particles, shockwaves and floating damage numbers. Pure logic, no drawing.

export const GROUND_Y = 600;
export const ARENA_LEFT = 70;
export const ARENA_RIGHT = 1210;
export const ROUND_TIME = 60;
export const ROUNDS_TO_WIN = 2;
export const GRAVITY = 0.85;

/** Deterministic RNG (mulberry32) so AI-vs-AI replays reproduce exactly. */
export function makeRng(seed) {
  let a = seed >>> 0;
  return function rng() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

import { makeFighter } from './fighters.js';

/** Fresh match state for two fighter defs. */
export function makeMatch(defA, defB, seed) {
  return {
    a: makeFighter(defA, 380, 1),
    b: makeFighter(defB, 900, -1),
    round: 1,
    timer: ROUND_TIME,
    timerAcc: 0,
    phase: 'intro', // intro | fight | roundEnd | matchEnd
    phaseT: 0,
    winner: null,
    winBy: null, // 'ko' | 'time' | 'draw'
    matchWinner: null,
    projectiles: [],
    particles: [],
    rings: [],
    numbers: [], // floating damage numbers {x,y,text,life,kind}
    hitstop: 0,
    shake: 0,
    flash: 0,
    rng: makeRng(seed ?? 12345),
    seed: seed ?? 12345,
    frame: 0,
    log: [],
  };
}

// Horizontal distance between two fighters' centres.
export function gap(m) {
  return Math.abs(m.a.x - m.b.x);
}

function other(m, f) {
  return f === m.a ? m.b : m.a;
}

function startAttack(f, kind) {
  const def = kind === 'light' ? f.def.light
    : kind === 'heavy' ? f.def.heavy
    : kind === 'special' ? f.def.special
    : f.def.super;
  f.state = 'attack';
  f.stateT = 0;
  f.attack = {
    kind,
    def,
    phase: 'startup',
    hasHit: false,
    launched: false,
    lungeVx: 0,
  };
  if (kind === 'special' && def.kind === 'lunge') f.attack.lungeVx = f.facing * def.speed;
  if (kind === 'super') f.meter = 0;
}

export function tryAttack(m, f, kind) {
  if (m.phase !== 'fight' || m.hitstop > 0) return false;
  if (f.state === 'ko' || f.state === 'hit') return false;
  if (f.state === 'attack' || !f.onGround) return false;
  if (kind === 'super' && f.meter < 100) return false;
  if (kind === 'special' && f.projectileCooldown > 0) return false;
  startAttack(f, kind);
  return true;
}

export function tryBlock(m, f, on) {
  if (m.phase !== 'fight') return;
  if (f.state === 'attack' || f.state === 'hit' || f.state === 'ko') return;
  f.blocking = on && f.onGround;
  if (f.blocking && f.state !== 'block') {
    f.state = 'block';
    f.stateT = 0;
  } else if (!f.blocking && f.state === 'block') {
    f.state = 'idle';
    f.stateT = 0;
  }
}

export function tryJump(m, f) {
  if (m.phase !== 'fight' || !f.onGround) return;
  if (f.state === 'attack' || f.state === 'hit' || f.state === 'ko') return;
  f.vy = f.def.jumpVel;
  f.onGround = false;
  f.state = 'jump';
  f.stateT = 0;
  f.blocking = false;
}

export function tryMove(m, f, dir) {
  if (m.phase !== 'fight') return;
  if (f.state === 'attack' || f.state === 'hit' || f.state === 'ko' || f.blocking) return;
  if (!f.onGround) {
    f.vx = dir * f.def.walkSpeed * 0.9;
    return;
  }
  f.vx = dir * f.def.walkSpeed;
  if (dir !== 0 && f.state !== 'walk') {
    f.state = 'walk';
    f.stateT = 0;
  } else if (dir === 0 && f.state === 'walk') {
    f.state = 'idle';
    f.stateT = 0;
  }
}

function spawnHitFx(m, x, y, kind, dmg) {
  const big = kind === 'heavy' || kind === 'super' || kind === 'special';
  const n = kind === 'super' ? 26 : big ? 16 : 9;
  for (let i = 0; i < n; i++) {
    const ang = m.rng() * Math.PI * 2;
    const sp = 2 + m.rng() * (big ? 9 : 5);
    m.particles.push({
      x, y,
      vx: Math.cos(ang) * sp,
      vy: Math.sin(ang) * sp - 1.5,
      life: 14 + m.rng() * 14,
      maxLife: 28,
      size: 2 + m.rng() * (big ? 5 : 3),
      color: kind === 'super' ? (m.rng() < 0.5 ? '#ffe14d' : '#ff5f2e')
        : kind === 'heavy' ? '#ffb13d' : '#fff3b0',
    });
  }
  m.rings.push({ x, y, r: 6, maxR: big ? 90 : 48, life: 12, maxLife: 12, kind });
  m.numbers.push({
    x: x + (m.rng() * 24 - 12), y: y - 30,
    text: String(dmg), life: 34, maxLife: 34, kind,
  });
  m.hitstop = kind === 'super' ? 10 : big ? 6 : 3;
  m.shake = kind === 'super' ? 14 : big ? 8 : 3;
  if (kind === 'super') m.flash = 10;
}

function applyHit(m, attacker, defender, kind, dmg) {
  const blocked = defender.blocking && defender.onGround && defender.facing === -attacker.facing;
  if (blocked) {
    const chip = Math.max(1, Math.floor(dmg * 0.15));
    defender.hp = Math.max(0, defender.hp - chip);
    defender.meter = Math.min(100, defender.meter + 6);
    attacker.meter = Math.min(100, attacker.meter + 3);
    const hx = defender.x - defender.facing * 34;
    const hy = GROUND_Y - 120;
    m.numbers.push({ x: hx, y: hy - 20, text: 'BLOCK', life: 26, maxLife: 26, kind: 'block' });
    m.rings.push({ x: hx, y: hy, r: 4, maxR: 34, life: 10, maxLife: 10, kind: 'block' });
    m.hitstop = 2;
    m.shake = 2;
    return;
  }
  defender.hp = Math.max(0, defender.hp - dmg);
  defender.meter = Math.min(100, defender.meter + 8);
  attacker.meter = Math.min(100, attacker.meter + 12);
  defender.state = 'hit';
  defender.stateT = 0;
  defender.combo = 0;
  attacker.combo += 1;
  attacker.comboTimer = 90;
  defender.vx = attacker.facing * (kind === 'super' ? 9 : kind === 'heavy' ? 6 : 3);
  const hx = defender.x - defender.facing * 30;
  const hy = GROUND_Y - 130;
  spawnHitFx(m, hx, hy, kind, dmg);
  if (defender.hp <= 0) {
    defender.state = 'ko';
    defender.stateT = 0;
    defender.vx = attacker.facing * 5;
    endRound(m, attacker, defender);
  }
}

function resolveAttackHit(m, attacker, defender, atk) {
  const reach = atk.def.range ?? 100;
  const d = Math.abs(attacker.x - defender.x);
  const facingOk = Math.sign(defender.x - attacker.x) === attacker.facing || d < 30;
  if (!facingOk || d > reach) return;
  const kind = atk.kind;
  const dmg = atk.def.dmg;
  applyHit(m, attacker, defender, kind, dmg);
}

function launchSpecial(m, f) {
  const s = f.def.special;
  if (s.kind === 'projectile') {
    m.projectiles.push({
      x: f.x + f.facing * 50,
      y: GROUND_Y - 130,
      vx: f.facing * s.speed,
      owner: f,
      dmg: s.dmg,
      kind: f.def.id,
      life: 120,
    });
  } else if (s.kind === 'lunge') {
    // Lunge strike resolves as a long-range melee hit at the dash end.
    f.attack.lungeVx = f.facing * s.speed;
  }
  // 'slam' and 'sweep' resolve as melee hits with a big range; nothing to launch.
}

function updateFighterAttack(m, f, foe) {
  const atk = f.attack;
  if (!atk) return;
  f.stateT += 1;
  const t = f.stateT;
  const def = atk.def;
  const startup = def.startup ?? 8;
  const active = def.active ?? 4;
  const recover = def.recover ?? 12;
  if (atk.kind === 'special' && def.kind === 'lunge' && t <= 8) {
    f.x += atk.lungeVx;
    f.afterimages.push({ x: f.x, y: f.y, pose: 'lunge', t: 4 });
  }
  if (t === startup && atk.kind === 'special') launchSpecial(m, f);
  if (t >= startup && t < startup + active && !atk.hasHit) {
    if (atk.kind === 'special' && def.kind === 'projectile') {
      atk.hasHit = true; // projectile carries the hit
    } else {
      const before = foe.hp;
      resolveAttackHit(m, f, foe, atk);
      if (foe.hp !== before) atk.hasHit = true;
      else if (t === startup + active - 1) atk.hasHit = true; // whiffed, stop checking
    }
  }
  if (t >= startup + active + recover) {
    f.attack = null;
    f.state = 'idle';
    f.stateT = 0;
    if (atk.kind === 'special') f.projectileCooldown = 20;
  }
}

function updateFighter(m, f, foe) {
  if (f.flash > 0) f.flash -= 1;
  if (f.projectileCooldown > 0) f.projectileCooldown -= 1;
  if (f.comboTimer > 0) {
    f.comboTimer -= 1;
    if (f.comboTimer === 0) f.combo = 0;
  }
  if (f.afterimages.length) {
    for (const a of f.afterimages) a.t -= 1;
    f.afterimages = f.afterimages.filter((a) => a.t > 0);
  }
  // Facing: always face the opponent while standing.
  if (f.state !== 'ko' && f.state !== 'attack') {
    f.facing = foe.x >= f.x ? 1 : -1;
  }
  if (f.state === 'attack') {
    updateFighterAttack(m, f, foe);
    return;
  }
  f.stateT += 1;
  if (f.state === 'hit') {
    if (f.stateT > 14) {
      f.state = 'idle';
      f.stateT = 0;
    }
  }
  if (f.state === 'walk') f.walkPhase += 0.25;
  // Physics.
  if (!f.onGround) {
    f.vy += GRAVITY;
    f.y += f.vy;
    if (f.y >= 0) {
      f.y = 0;
      f.vy = 0;
      f.onGround = true;
      f.state = 'idle';
      f.stateT = 0;
    }
  }
  f.x += f.vx;
  f.vx *= 0.7;
  if (Math.abs(f.vx) < 0.05) f.vx = 0;
  // Arena bounds and body push-apart.
  f.x = Math.max(ARENA_LEFT, Math.min(ARENA_RIGHT, f.x));
}

function updateProjectiles(m) {
  for (const p of m.projectiles) {
    p.x += p.vx;
    p.life -= 1;
    const foe = p.owner === m.a ? m.b : m.a;
    if (foe.state !== 'ko' && Math.abs(p.x - foe.x) < 46 && p.y > GROUND_Y - 220) {
      applyHit(m, p.owner, foe, 'special', p.dmg);
      p.life = 0;
    }
  }
  m.projectiles = m.projectiles.filter((p) => p.life > 0 && p.x > 0 && p.x < 1280);
}

function updateFx(m) {
  for (const p of m.particles) {
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.25;
    p.life -= 1;
  }
  m.particles = m.particles.filter((p) => p.life > 0);
  for (const r of m.rings) {
    r.r += (r.maxR - r.r) * 0.3;
    r.life -= 1;
  }
  m.rings = m.rings.filter((r) => r.life > 0);
  for (const n of m.numbers) {
    n.y -= 1.2;
    n.life -= 1;
  }
  m.numbers = m.numbers.filter((n) => n.life > 0);
  if (m.shake > 0) m.shake *= 0.82;
  if (m.flash > 0) m.flash -= 1;
}

function endRound(m, winner, loser, how = 'ko') {
  if (m.phase !== 'fight') return;
  m.phase = 'roundEnd';
  m.phaseT = 0;
  m.winner = winner;
  m.winBy = how;
  winner.roundsWon += 1;
  winner.state = 'win';
  winner.stateT = 0;
  winner.attack = null;
  loser.state = 'ko';
  loser.stateT = 0;
  m.log.push(`round ${m.round} winner ${winner.def.name}`);
}

function endMatch(m, winner) {
  m.phase = 'matchEnd';
  m.phaseT = 0;
  m.matchWinner = winner;
  m.log.push(`match winner ${winner.def.name}`);
}

function startRound(m) {
  m.round += 1;
  m.timer = ROUND_TIME;
  m.timerAcc = 0;
  m.phase = 'intro';
  m.phaseT = 0;
  m.winner = null;
  m.projectiles = [];
  for (const f of [m.a, m.b]) {
    f.hp = 100;
    f.x = f === m.a ? 380 : 900;
    f.y = 0;
    f.vx = 0;
    f.vy = 0;
    f.state = 'idle';
    f.stateT = 0;
    f.attack = null;
    f.blocking = false;
    f.combo = 0;
    f.onGround = true;
    f.afterimages = [];
  }
}

/** One fixed 1/60s logic step. `ai` is an optional per-fighter AI hook. */
export function stepMatch(m, ai) {
  m.frame += 1;
  if (m.hitstop > 0) {
    m.hitstop -= 1;
    return;
  }
  if (m.phase === 'intro') {
    m.phaseT += 1;
    if (m.phaseT > 110) {
      m.phase = 'fight';
      m.phaseT = 0;
    }
    return;
  }
  if (m.phase === 'roundEnd') {
    m.phaseT += 1;
    updateFx(m);
    if (m.phaseT > 150) {
      if (m.winner && m.winner.roundsWon >= ROUNDS_TO_WIN) endMatch(m, m.winner);
      else {
        if (m.winBy === 'draw') m.round -= 1; // replayed round keeps its number
        startRound(m);
      }
    }
    return;
  }
  if (m.phase === 'matchEnd') {
    m.phaseT += 1;
    updateFx(m);
    return;
  }
  // fight phase
  if (ai) {
    ai(m, m.a, 'a');
    ai(m, m.b, 'b');
  }
  updateFighter(m, m.a, m.b);
  updateFighter(m, m.b, m.a);
  // Keep bodies from overlapping.
  const d = m.b.x - m.a.x;
  const minGap = 54;
  if (Math.abs(d) < minGap) {
    const push = (minGap - Math.abs(d)) / 2;
    const dir = d >= 0 ? 1 : -1;
    m.a.x = Math.max(ARENA_LEFT, m.a.x - push * dir);
    m.b.x = Math.min(ARENA_RIGHT, m.b.x + push * dir);
  }
  updateProjectiles(m);
  updateFx(m);
  // Timer (one second per 60 steps).
  m.timerAcc += 1;
  if (m.timerAcc >= 60) {
    m.timerAcc = 0;
    m.timer -= 1;
    if (m.timer <= 0) {
      m.timer = 0;
      const winner = m.a.hp === m.b.hp ? null : m.a.hp > m.b.hp ? m.a : m.b;
      if (winner) endRound(m, winner, winner === m.a ? m.b : m.a, 'time');
      else {
        // Draw round: replay it (round number stays).
        m.phase = 'roundEnd';
        m.phaseT = 0;
        m.winner = null;
        m.winBy = 'draw';
        m.log.push(`round ${m.round} draw`);
      }
    }
  }
}
