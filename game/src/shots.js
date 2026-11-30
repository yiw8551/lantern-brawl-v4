// Lantern Brawl — screenshot staging.
// A `?shot=<name>` query stages one genuine game state (the same states real
// play reaches: a hit frozen in hitstop, a full super meter, a KO) and
// freezes the logic so the frame the browser captures is exactly that state.
// Nothing here draws anything the game itself cannot produce in play.

import { GROUND_Y } from './combat.js';

function sparkBurst(m, x, y, kind) {
  // Reuse the combat module's effect spawning by faking a hit through the
  // same particle code path: build the burst directly here to keep this
  // module dependency-free.
  const n = kind === 'super' ? 40 : kind === 'heavy' ? 16 : 9;
  for (let i = 0; i < n; i++) {
    const ang = (i / n) * Math.PI * 2 + 0.3;
    const sp = kind === 'super' ? 4 + (i % 8) : 3 + (i % 5);
    m.particles.push({
      x, y,
      vx: Math.cos(ang) * sp,
      vy: Math.sin(ang) * sp - 1,
      life: 22, maxLife: 28,
      size: 3 + (i % 4),
      color: kind === 'super' ? (i % 2 ? '#ffe14d' : '#ff5f2e') : kind === 'heavy' ? '#ffb13d' : '#fff3b0',
    });
  }
  m.rings.push({ x, y, r: 20, maxR: kind === 'super' ? 150 : 70, life: 10, maxLife: 12, kind });
}

function poseHit(m, attacker, defender, kind, dmg, combo) {
  attacker.state = 'attack';
  attacker.stateT = (attacker.def[kind === 'super' ? 'super' : kind].startup ?? 8) + 1;
  attacker.attack = {
    kind,
    def: attacker.def[kind === 'super' ? 'super' : kind],
    phase: 'active',
    hasHit: true,
    launched: false,
    lungeVx: 0,
  };
  defender.state = 'hit';
  defender.stateT = 6;
  defender.flash = 6;
  attacker.combo = combo;
  attacker.comboTimer = 90;
  const hx = defender.x - defender.facing * 30;
  const hy = GROUND_Y - 130;
  sparkBurst(m, hx, hy, kind);
  m.numbers.push({ x: hx + 6, y: hy - 34, text: String(dmg), life: 30, maxLife: 34, kind });
  m.hitstop = 6;
  m.shake = kind === 'super' ? 12 : 7;
}

/** Stage a named shot on a fresh match. Returns true when staged. */
export function stageShot(m, name) {
  m.phase = 'fight';
  m.phaseT = 0;
  switch (name) {
    case 'cover': {
      // KOBO heavy hits BRAM point-blank: big spark, "9", BRAM's bar dropped.
      m.a.x = 540;
      m.b.x = 660;
      m.a.hp = 78;
      m.b.hp = 62;
      m.a.meter = 58;
      m.b.meter = 34;
      m.round = 2;
      m.timer = 34;
      m.a.roundsWon = 1;
      poseHit(m, m.a, m.b, 'heavy', 9, 1);
      return true;
    }
    case 'hit': {
      // VEX light combo on SABLE, third hit landing: "3 HITS!" shows.
      m.a.x = 540;
      m.b.x = 620;
      m.a.hp = 88;
      m.b.hp = 71;
      m.a.meter = 42;
      m.b.meter = 55;
      m.round = 1;
      m.timer = 47;
      poseHit(m, m.a, m.b, 'light', 3, 3);
      return true;
    }
    case 'super': {
      // MIRA's super at full meter: tempest projectile crossing half the roof.
      m.a.x = 420;
      m.b.x = 900;
      m.a.hp = 64;
      m.b.hp = 80;
      m.a.meter = 100;
      m.b.meter = 76;
      m.round = 2;
      m.timer = 41;
      m.b.roundsWon = 1;
      m.a.state = 'attack';
      m.a.stateT = 15;
      m.a.attack = { kind: 'super', def: m.a.def.super, phase: 'active', hasHit: false, launched: true, lungeVx: 0 };
      m.b.state = 'block';
      m.b.blocking = true;
      m.projectiles.push({ x: 560, y: GROUND_Y - 130, vx: 9, owner: m.a, dmg: 25, kind: 'mira', life: 120 });
      m.projectiles.push({ x: 500, y: GROUND_Y - 150, vx: 8, owner: m.a, dmg: 25, kind: 'mira', life: 120 });
      m.projectiles.push({ x: 620, y: GROUND_Y - 110, vx: 10, owner: m.a, dmg: 25, kind: 'mira', life: 120 });
      sparkBurst(m, 520, GROUND_Y - 140, 'super');
      sparkBurst(m, 640, GROUND_Y - 110, 'super');
      m.flash = 3;
      m.shake = 6;
      return true;
    }
    case 'ko': {
      // JUNO takes the match: K.O. banner, KOBO down, JUNO in win pose.
      m.a.x = 520;
      m.b.x = 700;
      m.a.hp = 100;
      m.b.hp = 0;
      m.a.meter = 30;
      m.b.meter = 12;
      m.round = 2;
      m.timer = 18;
      m.a.roundsWon = 2;
      m.b.roundsWon = 0;
      m.phase = 'matchEnd';
      m.phaseT = 40;
      m.matchWinner = m.a;
      m.winner = m.a;
      m.a.state = 'win';
      m.a.stateT = 30;
      m.b.state = 'ko';
      m.b.stateT = 40;
      return true;
    }
    default:
      return false;
  }
}
