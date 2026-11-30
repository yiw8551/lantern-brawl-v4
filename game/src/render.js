// Lantern Brawl — all drawing: night rooftop stage, six distinct fighter
// silhouettes, projectiles, hit effects and the HUD. Canvas 2D only.

import { GROUND_Y } from './combat.js';

const W = 1280;
const H = 720;

// ---------------------------------------------------------------- stage

function drawSky(ctx, t) {
  const sky = ctx.createLinearGradient(0, 0, 0, 620);
  sky.addColorStop(0, '#120e2e');
  sky.addColorStop(0.55, '#2b1a4e');
  sky.addColorStop(1, '#5c2a4d');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, 640);
  // Stars.
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  for (let i = 0; i < 70; i++) {
    const x = (i * 173.3) % W;
    const y = (i * 97.7) % 260;
    const s = 1 + ((i * 7) % 3) * 0.6;
    ctx.globalAlpha = 0.35 + ((i * 13) % 10) / 16;
    ctx.fillRect(x, y, s, s);
  }
  ctx.globalAlpha = 1;
  // Moon with halo.
  const mg = ctx.createRadialGradient(1060, 110, 10, 1060, 110, 130);
  mg.addColorStop(0, 'rgba(255,244,200,0.95)');
  mg.addColorStop(0.35, 'rgba(255,240,180,0.35)');
  mg.addColorStop(1, 'rgba(255,240,180,0)');
  ctx.fillStyle = mg;
  ctx.fillRect(920, -30, 280, 280);
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath();
  ctx.arc(1060, 110, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(220,200,140,0.35)';
  ctx.beginPath();
  ctx.arc(1046, 100, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(1072, 122, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(1058, 128, 6, 0, Math.PI * 2);
  ctx.fill();
  // Drifting clouds.
  ctx.fillStyle = 'rgba(90,70,140,0.55)';
  for (let i = 0; i < 4; i++) {
    const cx = ((i * 420 + t * 0.12) % 1500) - 120;
    const cy = 70 + i * 52;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 110, 18, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 60, cy + 8, 80, 14, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawFarCity(ctx) {
  // Distant rooftops and a pagoda silhouette.
  ctx.fillStyle = '#221640';
  ctx.fillRect(0, 380, W, 240);
  // Pagoda, far left.
  ctx.fillStyle = '#2e1e52';
  for (let i = 0; i < 4; i++) {
    const w = 150 - i * 26;
    const y = 380 - i * 46;
    ctx.fillRect(90 - w / 2 + 60, y, w, 34);
    ctx.beginPath();
    ctx.moveTo(90 - w / 2 - 14 + 60, y + 2);
    ctx.lineTo(90 + w / 2 + 14 + 60, y + 2);
    ctx.lineTo(90 + w / 2 - 6 + 60, y - 12);
    ctx.lineTo(90 - w / 2 + 6 + 60, y - 12);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillRect(140, 380 - 4 * 46 - 26, 20, 26);
  // Rooftop blocks, right side.
  ctx.fillStyle = '#2c1f4d';
  ctx.fillRect(760, 430, 180, 190);
  ctx.fillRect(980, 460, 150, 160);
  ctx.fillRect(1150, 410, 130, 210);
  ctx.fillStyle = 'rgba(255,190,80,0.75)';
  for (let i = 0; i < 14; i++) {
    const x = 780 + (i * 53) % 420;
    const y = 450 + (i * 37) % 120;
    ctx.fillRect(x, y, 10, 14);
  }
  // Lantern strings across the sky.
  for (let s = 0; s < 2; s++) {
    const y0 = 210 + s * 70;
    ctx.strokeStyle = 'rgba(30,20,50,0.9)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, y0);
    ctx.quadraticCurveTo(W / 2, y0 + 60, W, y0 - 10);
    ctx.stroke();
    for (let i = 0; i < 9; i++) {
      const u = i / 8;
      const x = u * W;
      const y = (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * (y0 + 60) + u * u * (y0 - 10);
      const glow = ctx.createRadialGradient(x, y + 12, 2, x, y + 12, 26);
      glow.addColorStop(0, 'rgba(255,170,60,0.9)');
      glow.addColorStop(1, 'rgba(255,170,60,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(x - 26, y - 14, 52, 52);
      ctx.fillStyle = i % 2 ? '#ff5f45' : '#ffb13d';
      ctx.beginPath();
      ctx.ellipse(x, y + 12, 9, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffe9a8';
      ctx.fillRect(x - 1.5, y, 3, 24);
    }
  }
}

function drawRoof(ctx, t) {
  // Roof tiles band and wooden beams: the fighting ground.
  ctx.fillStyle = '#3a2333';
  ctx.fillRect(0, GROUND_Y - 8, W, 128);
  const tile = ctx.createLinearGradient(0, GROUND_Y - 8, 0, GROUND_Y + 120);
  tile.addColorStop(0, '#6b3a44');
  tile.addColorStop(0.25, '#54303c');
  tile.addColorStop(1, '#2c1a26');
  ctx.fillStyle = tile;
  ctx.fillRect(0, GROUND_Y - 8, W, 128);
  // Tile rows.
  ctx.strokeStyle = 'rgba(20,10,16,0.55)';
  ctx.lineWidth = 2;
  for (let r = 0; r < 4; r++) {
    const y = GROUND_Y + 6 + r * 30;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
    for (let x = (r % 2) * 32; x < W; x += 64) {
      ctx.beginPath();
      ctx.arc(x + 32, y, 14, 0, Math.PI);
      ctx.stroke();
    }
  }
  // Warm lantern glow pooling on the roof.
  const pool = ctx.createRadialGradient(640, GROUND_Y + 10, 20, 640, GROUND_Y + 10, 520);
  pool.addColorStop(0, 'rgba(255,170,80,0.16)');
  pool.addColorStop(1, 'rgba(255,170,80,0)');
  ctx.fillStyle = pool;
  ctx.fillRect(0, GROUND_Y - 8, W, 128);
  // Foreground lanterns, out of focus at the frame edges.
  for (const [x, y, r, a] of [[52, 640, 66, 0.5], [1230, 660, 78, 0.45], [90, 120, 40, 0.35]]) {
    const g = ctx.createRadialGradient(x, y, 4, x, y, r);
    g.addColorStop(0, `rgba(255,120,60,${a})`);
    g.addColorStop(1, 'rgba(255,120,60,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  // Laundry line for depth.
  ctx.strokeStyle = 'rgba(20,12,20,0.9)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(60, 500);
  ctx.quadraticCurveTo(200, 530, 330, 505);
  ctx.stroke();
  ctx.fillStyle = '#dfe8ff';
  ctx.fillRect(150, 512, 34, 26);
  ctx.fillStyle = '#ffb13d';
  ctx.fillRect(196, 516, 30, 22);
}

// ---------------------------------------------------------------- fighters

function limb(ctx, x1, y1, x2, y2, w, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = w;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function poseFor(f, t) {
  // Returns pose parameters from fighter state.
  const p = {
    lean: 0.04, crouch: 0, armF: 0.5, armB: -0.4, legF: 0.22, legB: -0.22,
    armFExt: 0, armBExt: 0, bob: Math.sin(t * 0.09 + f.bobPhase) * 2.5,
    weaponUp: 0, glow: 0,
  };
  const at = f.attack;
  const prog = at ? f.stateT / ((at.def.startup ?? 8) + (at.def.active ?? 4) + (at.def.recover ?? 12)) : 0;
  switch (f.state) {
    case 'walk':
      p.legF = Math.sin(f.walkPhase) * 0.55;
      p.legB = -Math.sin(f.walkPhase) * 0.55;
      p.armF = 0.5 + Math.sin(f.walkPhase) * 0.3;
      p.armB = -0.4 - Math.sin(f.walkPhase) * 0.3;
      p.bob = Math.abs(Math.sin(f.walkPhase)) * -2;
      break;
    case 'jump':
      p.legF = 0.9;
      p.legB = -0.7;
      p.armF = -1.2;
      p.armB = -1.6;
      p.crouch = -6;
      break;
    case 'attack': {
      const kind = at.kind;
      if (prog < 0.35) {
        // Wind-up: pull back, weapon raised.
        p.lean = -0.12;
        p.weaponUp = 1;
        p.armF = -1.4;
        p.armB = -1.1;
        p.legF = 0.35;
        p.legB = -0.3;
      } else if (prog < 0.6) {
        // Strike: full extension, lunge forward.
        p.lean = kind === 'heavy' || kind === 'super' ? 0.34 : 0.22;
        p.armFExt = 1;
        p.armF = 1.35;
        p.armB = 0.3;
        p.legF = 0.55;
        p.legB = -0.45;
        p.glow = kind === 'super' ? 1 : 0;
      } else {
        // Recover.
        p.lean = 0.1;
        p.armF = 0.7;
        p.armB = 0;
        p.legF = 0.3;
        p.legB = -0.3;
      }
      if (kind === 'special' && f.def.special.kind === 'lunge') p.armFExt = 1;
      break;
    }
    case 'block':
      p.crouch = 14;
      p.lean = -0.08;
      p.armF = 1.15;
      p.armB = 0.95;
      p.legF = 0.4;
      p.legB = -0.4;
      break;
    case 'hit':
      p.lean = -0.32;
      p.armF = -0.9;
      p.armB = -1.3;
      p.legF = 0.5;
      p.legB = -0.15;
      break;
    case 'ko':
      p.lean = 0;
      break;
    case 'win':
      p.armF = -2.6;
      p.armB = 0.4;
      p.bob = -Math.abs(Math.sin(t * 0.12)) * 6;
      p.lean = -0.05;
      break;
    default:
      break;
  }
  return p;
}

function drawWeapon(ctx, f, p, hx, hy, s) {
  const d = f.def;
  const w = d.weapon;
  ctx.save();
  ctx.translate(hx, hy);
  if (w === 'lantern') {
    // Paper lantern on a short pole, glowing.
    ctx.strokeStyle = '#5a3a1a';
    ctx.lineWidth = 4 * s;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(26 * s, -10 * s);
    ctx.stroke();
    const g = ctx.createRadialGradient(34 * s, -16 * s, 2, 34 * s, -16 * s, 30 * s);
    g.addColorStop(0, 'rgba(255,200,90,0.95)');
    g.addColorStop(1, 'rgba(255,200,90,0)');
    ctx.fillStyle = g;
    ctx.fillRect(4 * s, -46 * s, 60 * s, 60 * s);
    ctx.fillStyle = '#ff5f45';
    ctx.beginPath();
    ctx.ellipse(34 * s, -16 * s, 13 * s, 16 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.fillRect(30 * s, -32 * s, 8 * s, 32 * s);
    ctx.fillStyle = '#7d1f18';
    ctx.fillRect(28 * s, -34 * s, 12 * s, 4 * s);
    ctx.fillRect(28 * s, 0, 12 * s, 4 * s);
  } else if (w === 'daggers') {
    for (const dy of [-4, 10]) {
      ctx.rotate(0.5);
      ctx.fillStyle = '#dfe8ff';
      ctx.beginPath();
      ctx.moveTo(0, dy);
      ctx.lineTo(26 * s, dy - 4 * s);
      ctx.lineTo(26 * s, dy + 4 * s);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#3d2a99';
      ctx.fillRect(-8 * s, dy - 3 * s, 9 * s, 6 * s);
      ctx.rotate(-0.5);
    }
  } else if (w === 'hammer') {
    ctx.rotate(p.weaponUp ? -0.9 : 0.45);
    ctx.strokeStyle = '#6b4a2a';
    ctx.lineWidth = 7 * s;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -58 * s);
    ctx.stroke();
    ctx.fillStyle = '#8a8f9a';
    ctx.fillRect(-26 * s, -78 * s, 52 * s, 24 * s);
    ctx.fillStyle = '#5c616b';
    ctx.fillRect(-26 * s, -78 * s, 52 * s, 7 * s);
    ctx.fillStyle = '#ffd23d';
    ctx.fillRect(-4 * s, -80 * s, 8 * s, 4 * s);
  } else if (w === 'ribbons') {
    // Two long ribbons streaming behind the hand.
    for (let i = 0; i < 2; i++) {
      ctx.strokeStyle = i ? d.trim : d.color;
      ctx.lineWidth = (7 - i * 2) * s;
      ctx.beginPath();
      ctx.moveTo(0, i * 8 * s);
      ctx.bezierCurveTo(-40 * s, -30 * s + i * 20 * s, -80 * s, 10 * s - i * 26 * s, -118 * s, -14 * s + i * 30 * s);
      ctx.stroke();
    }
  } else if (w === 'fan') {
    // Open folding war fan.
    ctx.save();
    ctx.rotate(p.weaponUp ? -0.6 : 0.35);
    ctx.fillStyle = d.color;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, 46 * s, -Math.PI * 0.62, Math.PI * 0.12);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = d.trim;
    ctx.lineWidth = 2 * s;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(i * 0.36) * 46 * s, Math.sin(i * 0.36 - 0.5) * 46 * s);
      ctx.stroke();
    }
    ctx.fillStyle = '#0f6b62';
    ctx.beginPath();
    ctx.arc(0, 0, 5 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else if (w === 'gloves') {
    ctx.fillStyle = d.color;
    ctx.beginPath();
    ctx.arc(8 * s, 0, 15 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = d.trim;
    ctx.fillRect(-6 * s, -4 * s, 12 * s, 5 * s);
  }
  ctx.restore();
}

function drawHeadgear(ctx, d, hx, hy, s) {
  const g = d.headgear;
  if (g === 'strawhat') {
    ctx.fillStyle = '#d9b96a';
    ctx.beginPath();
    ctx.ellipse(hx, hy - 6 * s, 26 * s, 6 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(hx, hy - 8 * s, 13 * s, Math.PI, 0);
    ctx.fill();
    ctx.strokeStyle = '#8a6a2a';
    ctx.lineWidth = 2 * s;
    ctx.beginPath();
    ctx.ellipse(hx, hy - 6 * s, 26 * s, 6 * s, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (g === 'hood') {
    ctx.fillStyle = d.colorDark;
    ctx.beginPath();
    ctx.moveTo(hx - 14 * s, hy + 6 * s);
    ctx.quadraticCurveTo(hx - 20 * s, hy - 22 * s, hx + 2 * s, hy - 26 * s);
    ctx.quadraticCurveTo(hx + 18 * s, hy - 20 * s, hx + 14 * s, hy + 6 * s);
    ctx.quadraticCurveTo(hx, hy + 12 * s, hx - 14 * s, hy + 6 * s);
    ctx.fill();
    ctx.fillStyle = '#1a1030';
    ctx.beginPath();
    ctx.ellipse(hx + 3 * s, hy - 2 * s, 9 * s, 10 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.fillRect(hx + 1 * s, hy - 5 * s, 3 * s, 2 * s);
    ctx.fillRect(hx + 7 * s, hy - 5 * s, 3 * s, 2 * s);
  } else if (g === 'bandana') {
    ctx.fillStyle = d.trim;
    ctx.fillRect(hx - 13 * s, hy - 12 * s, 26 * s, 6 * s);
    ctx.beginPath();
    ctx.moveTo(hx - 12 * s, hy - 8 * s);
    ctx.lineTo(hx - 24 * s, hy + 2 * s);
    ctx.lineTo(hx - 18 * s, hy + 4 * s);
    ctx.closePath();
    ctx.fill();
  } else if (g === 'veil') {
    ctx.fillStyle = 'rgba(255,214,232,0.75)';
    ctx.beginPath();
    ctx.moveTo(hx - 12 * s, hy - 10 * s);
    ctx.quadraticCurveTo(hx + 4 * s, hy - 2 * s, hx - 2 * s, hy + 22 * s);
    ctx.quadraticCurveTo(hx - 16 * s, hy + 12 * s, hx - 12 * s, hy - 10 * s);
    ctx.fill();
    ctx.fillStyle = d.trim;
    ctx.beginPath();
    ctx.arc(hx + 2 * s, hy - 14 * s, 3 * s, 0, Math.PI * 2);
    ctx.fill();
  } else if (g === 'bun') {
    ctx.fillStyle = '#1c1410';
    ctx.beginPath();
    ctx.arc(hx + 2 * s, hy - 16 * s, 8 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = d.trim;
    ctx.beginPath();
    ctx.arc(hx + 2 * s, hy - 16 * s, 3 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1c1410';
    ctx.beginPath();
    ctx.arc(hx, hy - 8 * s, 13 * s, Math.PI, 0);
    ctx.fill();
  } else if (g === 'headband') {
    ctx.fillStyle = '#ff5f45';
    ctx.fillRect(hx - 13 * s, hy - 11 * s, 26 * s, 5 * s);
    ctx.beginPath();
    ctx.moveTo(hx - 12 * s, hy - 8 * s);
    ctx.lineTo(hx - 26 * s, hy + 6 * s);
    ctx.lineTo(hx - 20 * s, hy + 8 * s);
    ctx.closePath();
    ctx.fill();
  }
}

export function drawFighter(ctx, f, t, ghost = false, groundY = GROUND_Y) {
  const d = f.def;
  const s = (d.height / 218) * (d.bulk > 1.2 ? 1.0 : 1.0);
  const Hh = d.height;
  const p = poseFor(f, t);
  ctx.save();
  if (ghost) ctx.globalAlpha = 0.25;
  const gy = groundY - f.y;
  ctx.translate(f.x, gy);
  // Shadow.
  if (!ghost) {
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(0, 4, 46 * s, 8, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.scale(f.facing, 1);
  if (f.state === 'ko') {
    // Lying flat on the roof.
    ctx.rotate(-Math.PI / 2 + 0.12);
    ctx.translate(0, 10);
  } else {
    ctx.rotate(p.lean);
    ctx.translate(0, p.crouch + p.bob);
  }
  const hipY = -Hh * 0.48;
  const shoulderY = -Hh * 0.82;
  const headY = -Hh * 0.94;
  const legLen = Hh * 0.48;
  const pants = d.outfit === 'wraps' ? d.skin : d.colorDark;
  const torsoC = d.outfit === 'wraps' ? d.skin : d.color;
  // Legs.
  const fwd = Math.sin(p.legF) * legLen * 0.55;
  const bwd = Math.sin(p.legB) * legLen * 0.55;
  const legSpread = 16 * s;
  if (d.outfit === 'robe' || d.outfit === 'dress') {
    // Long robe / dress hides the legs: a flared skirt.
    ctx.fillStyle = torsoC;
    ctx.beginPath();
    ctx.moveTo(-24 * s, shoulderY + 8);
    ctx.lineTo(24 * s, shoulderY + 8);
    ctx.lineTo(30 * s, 0);
    ctx.lineTo(-30 * s, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = d.trim;
    ctx.fillRect(-30 * s, -6, 60 * s, 4 * s);
    // The robe covers the legs entirely: no limb shows below it.
  } else {
    limb(ctx, -6 * s, hipY, bwd - legSpread, 0, 15 * s, pants);
    limb(ctx, 6 * s, hipY, fwd + legSpread, 0, 15 * s, pants);
    // Shoes / feet.
    ctx.fillStyle = '#241627';
    ctx.fillRect(bwd - legSpread - 8 * s, -6, 18 * s, 6 * s);
    ctx.fillRect(fwd + legSpread - 8 * s, -6, 18 * s, 6 * s);
  }
  // Torso.
  if (d.outfit === 'apron') {
    ctx.fillStyle = torsoC;
    ctx.beginPath();
    ctx.moveTo(-28 * s, shoulderY);
    ctx.lineTo(28 * s, shoulderY);
    ctx.lineTo(24 * s, hipY + 6);
    ctx.lineTo(-24 * s, hipY + 6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#4a3220';
    ctx.fillRect(-19 * s, shoulderY + 14 * s, 38 * s, (hipY - shoulderY - 8) * -1 + 14 * s);
    ctx.fillStyle = d.trim;
    ctx.fillRect(-24 * s, hipY + 2, 48 * s, 5 * s);
  } else if (d.outfit === 'hooded') {
    ctx.fillStyle = torsoC;
    ctx.beginPath();
    ctx.moveTo(-21 * s, shoulderY);
    ctx.lineTo(21 * s, shoulderY);
    ctx.lineTo(17 * s, hipY + 4);
    ctx.lineTo(-17 * s, hipY + 4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = d.colorDark;
    ctx.beginPath();
    ctx.moveTo(-21 * s, shoulderY);
    ctx.lineTo(21 * s, shoulderY);
    ctx.lineTo(12 * s, shoulderY + 22 * s);
    ctx.lineTo(-12 * s, shoulderY + 22 * s);
    ctx.closePath();
    ctx.fill();
  } else if (d.outfit === 'kimono') {
    ctx.fillStyle = torsoC;
    ctx.beginPath();
    ctx.moveTo(-24 * s, shoulderY);
    ctx.lineTo(24 * s, shoulderY);
    ctx.lineTo(19 * s, hipY + 4);
    ctx.lineTo(-19 * s, hipY + 4);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = d.trim;
    ctx.lineWidth = 3 * s;
    ctx.beginPath();
    ctx.moveTo(0, shoulderY + 4);
    ctx.lineTo(0, hipY);
    ctx.stroke();
    ctx.fillStyle = d.colorDark;
    ctx.fillRect(-20 * s, hipY - 2, 40 * s, 6 * s);
  } else if (d.outfit !== 'robe' && d.outfit !== 'dress') {
    ctx.fillStyle = torsoC;
    ctx.beginPath();
    ctx.moveTo(-23 * s, shoulderY);
    ctx.lineTo(23 * s, shoulderY);
    ctx.lineTo(18 * s, hipY + 4);
    ctx.lineTo(-18 * s, hipY + 4);
    ctx.closePath();
    ctx.fill();
    if (d.outfit === 'wraps') {
      ctx.strokeStyle = d.trim;
      ctx.lineWidth = 3 * s;
      ctx.beginPath();
      ctx.moveTo(-14 * s, shoulderY + 18 * s);
      ctx.lineTo(14 * s, shoulderY + 18 * s);
      ctx.moveTo(-14 * s, shoulderY + 30 * s);
      ctx.lineTo(14 * s, shoulderY + 30 * s);
      ctx.stroke();
      ctx.fillStyle = '#7d1f18';
      ctx.fillRect(-16 * s, hipY - 4, 32 * s, 7 * s);
    }
  }
  // Back arm.
  const shY = shoulderY + 8 * s;
  const armLen = Hh * 0.34;
  const bArmAng = p.armB + 0.5;
  const bHx = -Math.cos(bArmAng) * 0 + Math.sin(bArmAng) * armLen * 0.4;
  limb(ctx, -8 * s, shY, -14 * s + Math.sin(p.armB) * armLen * 0.5, shY + Math.cos(p.armB) * armLen * 0.5 + 10 * s, 12 * s, d.colorDark);
  // Head.
  ctx.fillStyle = d.skin;
  ctx.beginPath();
  ctx.arc(4 * s, headY, 15 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1c1410';
  ctx.beginPath();
  ctx.arc(10 * s, headY - 1 * s, 2 * s, 0, Math.PI * 2);
  ctx.fill();
  drawHeadgear(ctx, d, 4 * s, headY, s);
  // Front arm + weapon.
  const ext = p.armFExt ? armLen * 1.15 : armLen * 0.62;
  const fAng = p.armF;
  const fHx = 10 * s + Math.sin(fAng) * ext;
  const fHy = shY + Math.cos(fAng) * ext * 0.6 + (p.weaponUp ? -18 * s : 6 * s);
  limb(ctx, 10 * s, shY, fHx, fHy, 13 * s, torsoC);
  // Glove / hand.
  ctx.fillStyle = d.weapon === 'gloves' ? d.color : d.skin;
  ctx.beginPath();
  ctx.arc(fHx, fHy, d.weapon === 'gloves' ? 14 * s : 7 * s, 0, Math.PI * 2);
  ctx.fill();
  drawWeapon(ctx, f, p, fHx, fHy, s);
  // Super glow aura.
  if (p.glow || f.meter >= 100) {
    ctx.globalAlpha = (p.glow ? 0.5 : 0.14 + Math.sin(t * 0.15) * 0.06) * (ghost ? 0.25 : 1);
    const g = ctx.createRadialGradient(0, -Hh * 0.5, 10, 0, -Hh * 0.5, Hh * 0.75);
    g.addColorStop(0, d.trim);
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(-Hh * 0.8, -Hh * 1.3, Hh * 1.6, Hh * 1.4);
    ctx.globalAlpha = ghost ? 0.25 : 1;
  }
  // Hit flash: a brief pale sheen, never hiding the fighter.
  if (f.flash > 0) {
    ctx.globalAlpha = 0.1;
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.ellipse(0, -Hh * 0.5, 20 * s, Hh * 0.38, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = ghost ? 0.25 : 1;
  }
  ctx.restore();
}

// ---------------------------------------------------------------- effects

export function drawProjectiles(ctx, m) {
  for (const pr of m.projectiles) {
    const owner = pr.owner;
    const g = ctx.createRadialGradient(pr.x, pr.y, 2, pr.x, pr.y, 34);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.35, owner.def.color);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(pr.x, pr.y, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = owner.def.trim;
    ctx.beginPath();
    ctx.arc(pr.x, pr.y, 12, 0, Math.PI * 2);
    ctx.fill();
    if (pr.kind === 'mira') {
      ctx.strokeStyle = owner.def.trim;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(pr.x, pr.y, 22, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
}

export function drawFx(ctx, m) {
  for (const r of m.rings) {
    ctx.globalAlpha = Math.max(0, r.life / r.maxLife);
    ctx.strokeStyle = r.kind === 'super' ? '#ffe14d' : r.kind === 'block' ? '#9fd8ff' : '#ffd23d';
    ctx.lineWidth = r.kind === 'super' ? 6 : 4;
    ctx.beginPath();
    ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
    ctx.stroke();
    if (r.kind === 'super') {
      ctx.strokeStyle = '#ff5f2e';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.r * 0.7, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;
  for (const pt of m.particles) {
    ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
    ctx.fillStyle = pt.color;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (const n of m.numbers) {
    const a = Math.min(1, n.life / 12);
    ctx.globalAlpha = a;
    const big = n.kind === 'super';
    const mid = n.kind === 'heavy' || n.kind === 'special';
    ctx.font = `900 ${big ? 56 : mid ? 40 : 30}px "Arial Black", sans-serif`;
    ctx.textAlign = 'center';
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#1c0a10';
    const col = n.kind === 'block' ? '#9fd8ff' : big ? '#ff3d2e' : mid ? '#ffb13d' : '#fff3b0';
    ctx.strokeText(n.text, n.x, n.y);
    ctx.fillStyle = col;
    ctx.fillText(n.text, n.x, n.y);
  }
  ctx.globalAlpha = 1;
}

// ---------------------------------------------------------------- HUD

function bar(ctx, x, y, w, h, frac, color, ghostFrac, flip) {
  ctx.save();
  ctx.fillStyle = 'rgba(10,6,18,0.85)';
  ctx.beginPath();
  ctx.roundRect(x - 4, y - 4, w + 8, h + 8, 6);
  ctx.fill();
  ctx.fillStyle = '#3a2a3a';
  ctx.fillRect(x, y, w, h);
  const gw = w * Math.max(0, Math.min(1, ghostFrac));
  const fw = w * Math.max(0, Math.min(1, frac));
  ctx.fillStyle = '#f4f4f4';
  if (flip) ctx.fillRect(x + w - gw, y, gw, h);
  else ctx.fillRect(x, y, gw, h);
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, '#ff5f45');
  grad.addColorStop(0.55, color);
  grad.addColorStop(1, '#c81e3a');
  ctx.fillStyle = grad;
  if (flip) ctx.fillRect(x + w - fw, y, fw, h);
  else ctx.fillRect(x, y, fw, h);
  ctx.strokeStyle = 'rgba(255,255,255,0.65)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(x, y, w, h);
  ctx.restore();
}

function pips(ctx, x, y, won, color, flip) {
  for (let i = 0; i < 2; i++) {
    const px = flip ? x - i * 26 : x + i * 26;
    ctx.beginPath();
    ctx.arc(px, y, 9, 0, Math.PI * 2);
    ctx.fillStyle = i < won ? color : 'rgba(255,255,255,0.18)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

function meterBar(ctx, x, y, w, frac, color, flip, label) {
  ctx.save();
  ctx.fillStyle = 'rgba(10,6,18,0.85)';
  ctx.beginPath();
  ctx.roundRect(x - 3, y - 3, w + 6, 18, 5);
  ctx.fill();
  ctx.fillStyle = '#241a2e';
  ctx.fillRect(x, y, w, 12);
  const fw = w * Math.max(0, Math.min(1, frac));
  const g = ctx.createLinearGradient(x, y, x + w, y);
  g.addColorStop(0, '#ffe14d');
  g.addColorStop(1, '#ff9d2e');
  ctx.fillStyle = frac >= 1 ? (Math.floor(Date.now() / 180) % 2 ? '#ffe14d' : '#ff9d2e') : g;
  if (flip) ctx.fillRect(x + w - fw, y, fw, 12);
  else ctx.fillRect(x, y, fw, 12);
  ctx.strokeStyle = 'rgba(255,255,255,0.6)';
  ctx.lineWidth = 1;
  ctx.strokeRect(x, y, w, 12);
  ctx.font = '900 13px "Arial Black", sans-serif';
  ctx.textAlign = flip ? 'right' : 'left';
  ctx.fillStyle = frac >= 1 ? '#ffe14d' : '#fff';
  ctx.fillText(frac >= 1 ? 'SUPER READY!' : label, flip ? x + w : x, y + 30);
  ctx.restore();
}

export function drawHud(ctx, m, mode) {
  const a = m.a;
  const b = m.b;
  // Health bars.
  bar(ctx, 40, 28, 470, 26, a.hp / 100, a.def.color, a.hp / 100, false);
  bar(ctx, 770, 28, 470, 26, b.hp / 100, b.def.color, b.hp / 100, true);
  ctx.font = '900 22px "Arial Black", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#fff';
  ctx.shadowColor = '#000';
  ctx.shadowBlur = 4;
  ctx.fillText(a.def.name, 44, 82);
  ctx.font = '700 14px sans-serif';
  ctx.fillStyle = '#ffd9a8';
  ctx.fillText(a.def.title, 44, 100);
  ctx.textAlign = 'right';
  ctx.font = '900 22px "Arial Black", sans-serif';
  ctx.fillStyle = '#fff';
  ctx.fillText(b.def.name, 1236, 82);
  ctx.font = '700 14px sans-serif';
  ctx.fillStyle = '#ffd9a8';
  ctx.fillText(b.def.title, 1236, 100);
  ctx.shadowBlur = 0;
  pips(ctx, 44, 118, a.roundsWon, a.def.color, false);
  pips(ctx, 1236, 118, b.roundsWon, b.def.color, true);
  // Round label under pips.
  ctx.font = '900 15px "Arial Black", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#fff';
  ctx.fillText(`ROUND ${m.round} / 3 — FIRST TO 2`, 44, 146);
  // Timer.
  ctx.fillStyle = 'rgba(10,6,18,0.9)';
  ctx.beginPath();
  ctx.arc(640, 52, 36, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffe14d';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.font = '900 34px "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = m.timer <= 10 ? '#ff5f45' : '#fff';
  ctx.fillText(String(m.timer), 640, 64);
  // Super meters.
  meterBar(ctx, 40, 158, 300, a.meter / 100, a.def.color, false, `SUPER — ${a.def.super.name}`);
  meterBar(ctx, 940, 158, 300, b.meter / 100, b.def.color, true, `SUPER — ${b.def.super.name}`);
  // Combo counters.
  for (const [f, x, align] of [[a, 90, 'left'], [b, 1190, 'right']]) {
    if (f.combo >= 2) {
      ctx.save();
      ctx.font = '900 34px "Arial Black", sans-serif';
      ctx.textAlign = align;
      ctx.lineWidth = 6;
      ctx.strokeStyle = '#1c0a10';
      const txt = `${f.combo} HITS!`;
      ctx.strokeText(txt, x, 260);
      ctx.fillStyle = '#ffe14d';
      ctx.fillText(txt, x, 260);
      ctx.restore();
    }
  }
  // Mode tag, bottom-left.
  ctx.font = '700 14px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(255,255,255,0.65)';
  ctx.fillText(mode, 40, 700);
  ctx.textAlign = 'right';
  ctx.fillText('M mute', 1240, 700);
}

export function drawAnnouncement(ctx, m) {
  ctx.textAlign = 'center';
  if (m.phase === 'intro') {
    const big = m.phaseT < 70 ? `ROUND ${m.round}` : 'FIGHT!';
    ctx.font = '900 84px "Arial Black", sans-serif';
    ctx.lineWidth = 10;
    ctx.strokeStyle = '#1c0a10';
    ctx.strokeText(big, 640, 330);
    ctx.fillStyle = m.phaseT < 70 ? '#fff' : '#ffe14d';
    ctx.fillText(big, 640, 330);
    if (m.phaseT < 70) {
      ctx.font = '700 22px sans-serif';
      ctx.fillStyle = '#ffd9a8';
      ctx.fillText(`${m.a.def.name}  vs  ${m.b.def.name}`, 640, 375);
    }
  } else if (m.phase === 'roundEnd' && m.winner) {
    const banner = m.winBy === 'time' ? 'TIME UP' : 'K.O.';
    ctx.font = '900 96px "Arial Black", sans-serif';
    ctx.lineWidth = 12;
    ctx.strokeStyle = '#1c0a10';
    ctx.strokeText(banner, 640, 320);
    ctx.fillStyle = '#ff3d2e';
    ctx.fillText(banner, 640, 320);
    ctx.font = '900 30px "Arial Black", sans-serif';
    ctx.fillStyle = '#fff';
    ctx.fillText(`${m.winner.def.name} TAKES ROUND ${m.round}`, 640, 375);
  } else if (m.phase === 'roundEnd' && !m.winner) {
    ctx.font = '900 72px "Arial Black", sans-serif';
    ctx.lineWidth = 10;
    ctx.strokeStyle = '#1c0a10';
    ctx.strokeText('DRAW', 640, 330);
    ctx.fillStyle = '#fff';
    ctx.fillText('DRAW', 640, 330);
  } else if (m.phase === 'matchEnd' && m.matchWinner) {
    ctx.font = '900 64px "Arial Black", sans-serif';
    ctx.lineWidth = 10;
    ctx.strokeStyle = '#1c0a10';
    ctx.strokeText(`${m.matchWinner.def.name} WINS!`, 640, 300);
    ctx.fillStyle = '#ffe14d';
    ctx.fillText(`${m.matchWinner.def.name} WINS!`, 640, 300);
    ctx.font = '700 24px sans-serif';
    ctx.fillStyle = '#fff';
    ctx.fillText('Press ENTER for a rematch — ESC back to select', 640, 350);
  }
}

export function drawStage(ctx, t) {
  drawSky(ctx, t);
  drawFarCity(ctx);
  drawRoof(ctx, t);
}
