// Lantern Brawl — game shell: screens, fixed-timestep loop, input wiring,
// AI-vs-AI attract mode and the headless self-test (?autotest=1).
// Runs at a fixed 60 Hz logic step; rendering is decoupled via rAF.

import { FIGHTERS, fighterById } from './fighters.js';
import { makeMatch, stepMatch, tryAttack, tryBlock, tryJump, tryMove, GROUND_Y } from './combat.js';
import { makeInput, attachInput, endFrameInput, keyPressed, readPlayerKeys, P1_KEYS, P2_KEYS } from './input.js';
import { makeAi, DIFFICULTIES } from './ai.js';
import { ensureAudio, sfx, toggleMute, isMuted } from './audio.js';
import { drawStage, drawFighter, drawProjectiles, drawFx, drawHud, drawAnnouncement } from './render.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);

const input = makeInput();
attachInput(input, canvas);

const game = {
  screen: 'title', // title | select | fight
  mode: '1P',
  difficulty: 'normal',
  selA: 0,
  selB: 1,
  selLockA: false,
  selLockB: false,
  match: null,
  seed: (Math.random() * 1e9) | 0,
  time: 0,
  frozen: false,
  aiA: null,
  aiB: null,
  prevPhase: null,
  prevNumbers: 0,
  prevProjectiles: 0,
};

function modeLabel() {
  return game.mode === '1P'
    ? `1P vs CPU (${game.difficulty.toUpperCase()}) — P1: A/D move · W jump · S block · J/K/L strikes · U super`
    : '2P — P1: A/D/W/S + J/K/L/U · P2: Arrows + , . / M';
}

function startMatch(seed) {
  const defA = FIGHTERS[game.selA];
  const defB = FIGHTERS[game.selB];
  game.match = makeMatch(defA, defB, seed ?? game.seed);
  game.aiA = game.mode === '1P' ? null : null;
  game.aiB = makeAi(game.difficulty, 'b');
  game.aiA = null;
  game.prevPhase = null;
  game.prevNumbers = 0;
  game.prevProjectiles = 0;
  game.screen = 'fight';
}

function startDemo() {
  // Attract mode behind the title: AI vs AI, seeded for variety.
  const defA = FIGHTERS[Math.floor(Math.random() * FIGHTERS.length)];
  let defB = FIGHTERS[Math.floor(Math.random() * FIGHTERS.length)];
  if (defB === defA) defB = FIGHTERS[(FIGHTERS.indexOf(defA) + 3) % FIGHTERS.length];
  const m = makeMatch(defA, defB, (Math.random() * 1e9) | 0);
  m.phase = 'fight';
  game.match = m;
  game.aiA = makeAi('normal', 'a');
  game.aiB = makeAi('normal', 'b');
}

/** The AI hook stepMatch calls: dispatches to the per-side controllers. */
function aiHook(m, f, side) {
  const foe = side === 'a' ? m.b : m.a;
  if (side === 'a') {
    if (game.aiA) game.aiA(m, f, foe);
  } else if (game.aiB) {
    game.aiB(m, f, foe);
  }
}

function applyHumanInput(m) {
  if (game.screen !== 'fight' || game.frozen) return;
  if (game.mode === '1P' || game.mode === '2P') {
    const k1 = readPlayerKeys(input, P1_KEYS);
    const f = m.a;
    if (k1.jump) tryJump(m, f);
    if (k1.light) tryAttack(m, f, 'light');
    if (k1.heavy) tryAttack(m, f, 'heavy');
    if (k1.special) tryAttack(m, f, 'special');
    if (k1.super) tryAttack(m, f, 'super');
    tryBlock(m, f, k1.block);
    const dir = (k1.right ? 1 : 0) - (k1.left ? 1 : 0);
    tryMove(m, f, dir);
  }
  if (game.mode === '2P') {
    const k2 = readPlayerKeys(input, P2_KEYS);
    const f = m.b;
    if (k2.jump) tryJump(m, f);
    if (k2.light) tryAttack(m, f, 'light');
    if (k2.heavy) tryAttack(m, f, 'heavy');
    if (k2.special) tryAttack(m, f, 'special');
    if (k2.super) tryAttack(m, f, 'super');
    tryBlock(m, f, k2.block);
    const dir = (k2.right ? 1 : 0) - (k2.left ? 1 : 0);
    tryMove(m, f, dir);
  }
}

function playMatchSounds(m) {
  if (m.phase !== game.prevPhase) {
    if (m.phase === 'fight' && game.prevPhase === 'intro') sfx('gong');
    if (m.phase === 'roundEnd') sfx('ko');
    if (m.phase === 'matchEnd') sfx('ko');
    game.prevPhase = m.phase;
  }
  if (m.numbers.length > game.prevNumbers) {
    const n = m.numbers[m.numbers.length - 1];
    if (n.kind === 'super') sfx('super');
    else if (n.kind === 'heavy' || n.kind === 'special') sfx('heavy');
    else if (n.kind === 'block') sfx('block');
    else sfx('light');
  }
  game.prevNumbers = m.numbers.length;
  if (m.projectiles.length > game.prevProjectiles) sfx('projectile');
  game.prevProjectiles = m.projectiles.length;
}

// ---------------------------------------------------------------- screens

function drawTitle() {
  const m = game.match;
  drawStage(ctx, game.time);
  if (m) {
    drawFighter(ctx, m.a, game.time);
    drawFighter(ctx, m.b, game.time);
    drawProjectiles(ctx, m);
    drawFx(ctx, m);
  }
  ctx.fillStyle = 'rgba(10,6,18,0.55)';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.textAlign = 'center';
  ctx.font = '900 92px "Arial Black", sans-serif';
  ctx.lineWidth = 12;
  ctx.strokeStyle = '#1c0a10';
  ctx.strokeText('LANTERN BRAWL', 640, 250);
  const g = ctx.createLinearGradient(0, 180, 0, 260);
  g.addColorStop(0, '#ffe14d');
  g.addColorStop(1, '#ff9d2e');
  ctx.fillStyle = g;
  ctx.fillText('LANTERN BRAWL', 640, 250);
  ctx.font = '900 30px "Arial Black", sans-serif';
  ctx.fillStyle = '#fff';
  ctx.fillText('— ROOFTOP RUMBLE —', 640, 300);
  ctx.font = '700 20px sans-serif';
  ctx.fillStyle = '#ffd9a8';
  ctx.fillText('Six fighters. One rooftop. First to two rounds takes the night.', 640, 340);
  const blink = Math.floor(game.time / 30) % 2 === 0;
  if (blink) {
    ctx.font = '900 26px "Arial Black", sans-serif';
    ctx.fillStyle = '#ffe14d';
    ctx.fillText('PRESS ENTER OR CLICK TO START', 640, 420);
  }
  ctx.font = '700 17px sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.fillText('P1 — A/D move · W jump · S block · J light · K heavy · L special · U super', 640, 480);
  ctx.fillText('P2 — Arrow keys · , light · . heavy · / special · M super', 640, 508);
  ctx.fillText('M mute · An original game: art, names and sounds made for this rooftop.', 640, 536);
}

function drawPortraitCell(x, y, w, h, def, selected, locked, tag) {
  ctx.save();
  ctx.fillStyle = selected ? 'rgba(255,225,77,0.16)' : 'rgba(10,6,18,0.72)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = selected ? '#ffe14d' : 'rgba(255,255,255,0.35)';
  ctx.lineWidth = selected ? 4 : 2;
  ctx.stroke();
  // Mini fighter, scaled down.
  ctx.save();
  ctx.translate(x + w / 2, y + h - 18);
  ctx.scale(0.62, 0.62);
  const fake = {
    def, x: 0, y: 0, facing: 1, state: 'idle', stateT: 0, attack: null,
    blocking: false, onGround: true, combo: 0, comboTimer: 0, afterimages: [],
    walkPhase: 0, bobPhase: def.id.length, projectileCooldown: 0, flash: 0, meter: 0,
  };
  drawFighter(ctx, fake, game.time, false, 0);
  ctx.restore();
  ctx.textAlign = 'center';
  ctx.font = '900 24px "Arial Black", sans-serif';
  ctx.fillStyle = def.color;
  ctx.fillText(def.name, x + w / 2, y + 34);
  ctx.font = '700 14px sans-serif';
  ctx.fillStyle = '#fff';
  ctx.fillText(def.title, x + w / 2, y + 56);
  ctx.font = '700 13px sans-serif';
  ctx.fillStyle = '#ffd9a8';
  ctx.fillText(def.super.name, x + w / 2, y + h - 6);
  if (locked) {
    ctx.font = '900 22px "Arial Black", sans-serif';
    ctx.fillStyle = '#ffe14d';
    ctx.fillText(tag, x + w / 2, y + 88);
  }
  ctx.restore();
}

function drawSelect() {
  drawStage(ctx, game.time);
  ctx.fillStyle = 'rgba(10,6,18,0.6)';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.textAlign = 'center';
  ctx.font = '900 54px "Arial Black", sans-serif';
  ctx.lineWidth = 8;
  ctx.strokeStyle = '#1c0a10';
  ctx.strokeText('CHOOSE YOUR FIGHTER', 640, 96);
  ctx.fillStyle = '#ffe14d';
  ctx.fillText('CHOOSE YOUR FIGHTER', 640, 96);
  const cw = 190;
  const ch = 300;
  const gapX = 16;
  const x0 = (1280 - (cw * 6 + gapX * 5)) / 2;
  FIGHTERS.forEach((def, i) => {
    const x = x0 + i * (cw + gapX);
    drawPortraitCell(x, 140, cw, ch, def, i === game.selA || i === game.selB, i === game.selA && game.selLockA, 'P1');
    if (i === game.selB && game.selLockB) {
      ctx.font = '900 22px "Arial Black", sans-serif';
      ctx.fillStyle = '#9fd8ff';
      ctx.textAlign = 'center';
      ctx.fillText('P2', x + cw / 2, 228);
    }
  });
  ctx.font = '700 19px sans-serif';
  ctx.fillStyle = '#fff';
  ctx.fillText(`P1: ${FIGHTERS[game.selA].name} — ${FIGHTERS[game.selA].blurb}`, 640, 480);
  ctx.fillText(
    game.mode === '1P'
      ? `P2: CPU — ${game.difficulty.toUpperCase()}  (press 1/2/3 for EASY / NORMAL / HARD, TAB for 2P)`
      : `P2: ${FIGHTERS[game.selB].name}  (arrows + , to pick, TAB for 1P)`,
    640, 510,
  );
  ctx.font = '700 17px sans-serif';
  ctx.fillStyle = '#ffd9a8';
  ctx.fillText('P1: A/D pick · J confirm — ENTER starts the fight — ESC back to title', 640, 560);
  ctx.fillText('Every fighter has a light, a heavy, a signature special and a SUPER (full meter).', 640, 588);
}

// ---------------------------------------------------------------- loop

let last = performance.now();
let acc = 0;

function frame(now) {
  const dt = Math.min(100, now - last);
  last = now;
  game.time += 1;
  if (!game.frozen) {
    acc += dt;
    let steps = 0;
    while (acc >= 1000 / 60 && steps < 5) {
      acc -= 1000 / 60;
      steps += 1;
      applyHumanInput(game.match);
      if (game.screen === 'fight' || game.screen === 'title') {
        stepMatch(game.match, aiHook);
        playMatchSounds(game.match);
        if (game.screen === 'title' && game.match.phase === 'matchEnd' && game.match.phaseT > 120) {
          startDemo();
        }
      }
      endFrameInput(input);
    }
    if (steps === 5) acc = 0;
  }
  render();
  requestAnimationFrame(frame);
}

function render() {
  ctx.save();
  if (game.match && game.match.shake > 0.5) {
    ctx.translate((Math.random() - 0.5) * game.match.shake, (Math.random() - 0.5) * game.match.shake);
  }
  if (game.screen === 'title') {
    drawTitle();
  } else if (game.screen === 'select') {
    drawSelect();
  } else {
    const m = game.match;
    drawStage(ctx, game.time);
    for (const f of [m.a, m.b]) {
      for (const a of f.afterimages) {
        const ghost = { ...f, x: a.x, y: a.y, state: 'attack', stateT: 10, attack: f.attack };
        drawFighter(ctx, ghost, game.time, true);
      }
    }
    drawFighter(ctx, m.a, game.time);
    drawFighter(ctx, m.b, game.time);
    drawProjectiles(ctx, m);
    drawFx(ctx, m);
    drawHud(ctx, m, modeLabel());
    drawAnnouncement(ctx, m);
    if (m.flash > 0) {
      ctx.fillStyle = `rgba(255,255,255,${Math.min(0.5, m.flash / 20)})`;
      ctx.fillRect(-20, -20, 1320, 760);
    }
  }
  ctx.restore();
  if (isMuted()) {
    ctx.font = '700 14px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.fillText('MUTED', 1240, 24);
  }
}

// ---------------------------------------------------------------- keys on screens

window.addEventListener('keydown', (e) => {
  ensureAudio();
  if (e.code === 'KeyM' && game.screen === 'fight') {
    // M doubles as P2 super; mute only on title/select.
  } else if (e.code === 'KeyM') {
    toggleMute();
  }
  if (game.screen === 'title') {
    if (e.code === 'Enter' || e.code === 'Space') {
      sfx('select');
      game.screen = 'select';
      game.selLockA = false;
      game.selLockB = false;
    }
    return;
  }
  if (game.screen === 'select') {
    if (e.code === 'Escape') {
      game.screen = 'title';
      startDemo();
      return;
    }
    if (e.code === 'Tab') {
      e.preventDefault();
      game.mode = game.mode === '1P' ? '2P' : '1P';
      sfx('select');
      return;
    }
    if (e.code === 'Digit1') { game.difficulty = 'easy'; sfx('select'); return; }
    if (e.code === 'Digit2') { game.difficulty = 'normal'; sfx('select'); return; }
    if (e.code === 'Digit3') { game.difficulty = 'hard'; sfx('select'); return; }
    if (!game.selLockA) {
      if (e.code === 'KeyA') { game.selA = (game.selA + 5) % 6; sfx('select'); }
      if (e.code === 'KeyD') { game.selA = (game.selA + 1) % 6; sfx('select'); }
      if (e.code === 'KeyJ') { game.selLockA = true; sfx('select'); }
    } else if (game.mode === '2P' && !game.selLockB) {
      if (e.code === 'ArrowLeft') { game.selB = (game.selB + 5) % 6; sfx('select'); }
      if (e.code === 'ArrowRight') { game.selB = (game.selB + 1) % 6; sfx('select'); }
      if (e.code === 'Comma') { game.selLockB = true; sfx('select'); }
    }
    if (e.code === 'Enter') {
      if (!game.selLockA) game.selLockA = true;
      else {
        if (game.mode === '2P' && !game.selLockB) game.selB = (game.selA + 3) % 6;
        sfx('gong');
        startMatch();
      }
    }
    return;
  }
  if (game.screen === 'fight' && game.match && game.match.phase === 'matchEnd') {
    if (e.code === 'Enter') {
      game.seed = (Math.random() * 1e9) | 0;
      startMatch();
    } else if (e.code === 'Escape') {
      game.screen = 'select';
      game.selLockA = false;
      game.selLockB = false;
    }
  }
});

canvas.addEventListener('mousedown', () => {
  ensureAudio();
  if (game.screen === 'title') {
    sfx('select');
    game.screen = 'select';
    game.selLockA = false;
    game.selLockB = false;
    return;
  }
  if (game.screen === 'select') {
    // Click a portrait to pick P1; click again (or ENTER) to start.
    const cw = 190;
    const gapX = 16;
    const x0 = (1280 - (cw * 6 + gapX * 5)) / 2;
    for (let i = 0; i < 6; i++) {
      const x = x0 + i * (cw + gapX);
      if (input.mouse.x >= x && input.mouse.x <= x + cw && input.mouse.y >= 140 && input.mouse.y <= 440) {
        if (!game.selLockA || game.selA !== i) {
          game.selA = i;
          game.selLockA = true;
          sfx('select');
        } else {
          sfx('gong');
          startMatch();
        }
        return;
      }
    }
  }
});

// ---------------------------------------------------------------- boot

function boot() {
  const shot = params.get('shot');
  const seedParam = parseInt(params.get('seed') ?? '', 10);
  const seed = Number.isFinite(seedParam) ? seedParam : 20261130;
  if (params.get('autotest') === '1') {
    runSelfTest(seed);
    return;
  }
  if (shot) {
    // Screenshot staging: a fixed, genuine game state, frozen.
    const hint = document.getElementById('hint');
    if (hint) hint.style.display = 'none';
    const defA = fighterById(shot === 'hit' ? 'vex' : shot === 'super' ? 'mira' : shot === 'ko' ? 'juno' : 'kobo');
    const defB = fighterById(shot === 'hit' ? 'sable' : shot === 'super' ? 'juno' : shot === 'ko' ? 'kobo' : 'bram');
    game.match = makeMatch(defA, defB, seed);
    game.selA = FIGHTERS.indexOf(defA);
    game.selB = FIGHTERS.indexOf(defB);
    game.mode = shot === 'ko' ? '1P' : '2P';
    stageShot(game.match, shot);
    game.frozen = true;
    game.screen = 'fight';
    document.title = `Lantern Brawl — shot ${shot}`;
  } else if (params.get('screen') === 'select') {
    // Direct jump to the select screen (for testing the portrait grid).
    game.screen = 'select';
  } else {
    startDemo();
    game.screen = 'title';
  }
  requestAnimationFrame(frame);
}

/** Headless self-test: two seeded AI-vs-AI matches must end identically. */
function runSelfTest(seed) {
  const results = [];
  for (let run = 0; run < 2; run++) {
    const m = makeMatch(FIGHTERS[2], FIGHTERS[4], seed);
    const aiA = makeAi('hard', 'a');
    const aiB = makeAi('hard', 'b');
    let steps = 0;
    while (m.phase !== 'matchEnd' && steps < 60 * 60 * 6) {
      stepMatch(m, (mm, f, side) => {
        const foe = side === 'a' ? mm.b : mm.a;
        if (side === 'a') aiA(mm, f, foe);
        else aiB(mm, f, foe);
      });
      steps += 1;
    }
    results.push({
      steps,
      phase: m.phase,
      winner: m.matchWinner ? m.matchWinner.def.id : null,
      rounds: `${m.a.roundsWon}-${m.b.roundsWon}`,
      hp: `${Math.round(m.a.hp)}-${Math.round(m.b.hp)}`,
      log: m.log.join(' | '),
    });
  }
  const same = JSON.stringify(results[0]) === JSON.stringify(results[1]);
  const div = document.createElement('div');
  div.id = 'autotest';
  div.textContent = JSON.stringify({ seed, deterministic: same, runs: results });
  document.body.appendChild(div);
  document.title = same ? 'AUTOTEST PASS' : 'AUTOTEST FAIL';
  window.__autotest = { seed, deterministic: same, runs: results };
}

window.__game = game;
boot();
