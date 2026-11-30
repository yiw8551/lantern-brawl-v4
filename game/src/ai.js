// Lantern Brawl — CPU opponent brain.
// Three difficulties: easy (slow, rarely blocks, never supers), normal
// (reacts, blocks sometimes, supers when full), hard (fast reactions,
// punishes whiffs, blocks and baits). Deterministic: all choices draw from
// the match RNG, so the same seed replays the same match.

import { gap } from './combat.js';
import { tryAttack, tryBlock, tryJump, tryMove } from './combat.js';

const DIFF = {
  easy: { react: 26, aggression: 0.35, blockChance: 0.10, superUse: 0.0, walkChance: 0.5 },
  normal: { react: 14, aggression: 0.55, blockChance: 0.30, superUse: 0.6, walkChance: 0.65 },
  hard: { react: 7, aggression: 0.75, blockChance: 0.5, superUse: 0.9, walkChance: 0.8 },
};

export const DIFFICULTIES = ['easy', 'normal', 'hard'];

/** Build an AI controller for one fighter. `side` is 'a' or 'b'. */
export function makeAi(difficulty, side) {
  const cfg = DIFF[difficulty] ?? DIFF.normal;
  const state = { cooldown: 0, plan: null, planT: 0, wantBlock: false };
  return function ai(m, me, other) {
    if (m.phase !== 'fight' || m.hitstop > 0) return;
    if (me.state === 'ko' || me.state === 'hit') return;
    const rng = m.rng;
    state.cooldown -= 1;
    const d = gap(m);
    const foeAttacking = other.state === 'attack' && other.attack
      && other.attack.phase === 'startup';
    // React to an incoming attack: block sometimes, jump away rarely.
    if (foeAttacking && d < 150 && state.cooldown <= 0) {
      if (rng() < cfg.blockChance) {
        state.wantBlock = true;
        state.cooldown = cfg.react + Math.floor(rng() * 10);
      } else if (rng() < 0.15) {
        tryJump(m, me);
        state.cooldown = cfg.react * 2;
        return;
      }
    }
    if (state.wantBlock) {
      tryBlock(m, me, true);
      if (other.state !== 'attack' || state.cooldown <= 0) {
        state.wantBlock = false;
        tryBlock(m, me, false);
      }
      return;
    }
    if (state.cooldown > 0) return;
    // Choose a plan.
    if (d > 130) {
      // Out of range: close in, or throw a projectile / lunge.
      if (rng() < cfg.walkChance) {
        tryMove(m, me, me.facing);
        state.cooldown = 6;
      } else if (me.def.special.kind === 'projectile' && rng() < 0.5) {
        tryAttack(m, me, 'special');
        state.cooldown = cfg.react + 20;
      } else if (me.def.special.kind === 'lunge' && d < 260 && rng() < 0.6) {
        tryAttack(m, me, 'special');
        state.cooldown = cfg.react + 20;
      } else {
        tryMove(m, me, me.facing);
        state.cooldown = 8;
      }
      return;
    }
    // In range: attack, with a bias to the best tool for the spacing.
    const roll = rng();
    if (me.meter >= 100 && roll < cfg.superUse * 0.3 && d < 170) {
      tryAttack(m, me, 'super');
      state.cooldown = cfg.react + 30;
      return;
    }
    if (roll < cfg.aggression) {
      const pick = rng();
      if (pick < 0.45) tryAttack(m, me, 'light');
      else if (pick < 0.8) tryAttack(m, me, 'heavy');
      else tryAttack(m, me, 'special');
      state.cooldown = cfg.react + Math.floor(rng() * 14);
    } else if (roll < cfg.aggression + 0.15) {
      // Step back to bait.
      tryMove(m, me, -me.facing);
      state.cooldown = cfg.react;
    } else {
      tryMove(m, me, me.facing);
      state.cooldown = 5;
    }
  };
}
