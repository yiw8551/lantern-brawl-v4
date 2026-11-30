// Lantern Brawl — synthesized sound effects (Web Audio, no audio files).
// Every sound is generated from oscillators and filtered noise at play time,
// so the game ships zero audio assets and makes zero network requests.

let ctx = null;
let muted = false;

export function ensureAudio() {
  try {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') void ctx.resume();
  } catch {
    ctx = null;
  }
  return ctx;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}
export function isMuted() {
  return muted;
}

function tone(freq, dur, type, vol, slideTo) {
  if (!ctx || muted) return;
  const t = ctx.currentTime;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g).connect(ctx.destination);
  o.start(t);
  o.stop(t + dur + 0.02);
}

function noise(dur, vol, filterFreq) {
  if (!ctx || muted) return;
  const t = ctx.currentTime;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const f = ctx.createBiquadFilter();
  f.type = 'lowpass';
  f.frequency.value = filterFreq;
  const g = ctx.createGain();
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  src.connect(f).connect(g).connect(ctx.destination);
  src.start(t);
}

/** Play a named effect. kind: light | heavy | super | block | jump | ko | gong | select | projectile. */
export function sfx(kind) {
  if (!ctx || muted) return;
  switch (kind) {
    case 'light':
      noise(0.08, 0.35, 1800);
      tone(180, 0.08, 'sine', 0.3, 70);
      break;
    case 'heavy':
      noise(0.16, 0.5, 900);
      tone(120, 0.16, 'sine', 0.5, 45);
      tone(60, 0.2, 'triangle', 0.4, 35);
      break;
    case 'super':
      noise(0.5, 0.5, 3000);
      tone(220, 0.5, 'sawtooth', 0.25, 880);
      tone(440, 0.4, 'square', 0.12, 1760);
      break;
    case 'block':
      tone(620, 0.07, 'square', 0.18, 480);
      noise(0.05, 0.2, 4000);
      break;
    case 'jump':
      tone(300, 0.12, 'sine', 0.15, 520);
      break;
    case 'ko':
      tone(520, 0.5, 'triangle', 0.4, 130);
      tone(780, 0.4, 'sine', 0.25, 196);
      noise(0.3, 0.3, 600);
      break;
    case 'gong':
      tone(196, 0.9, 'sine', 0.4, 180);
      tone(294, 0.7, 'sine', 0.25, 280);
      tone(392, 0.5, 'triangle', 0.15, 380);
      break;
    case 'select':
      tone(660, 0.08, 'square', 0.15, 660);
      tone(880, 0.1, 'square', 0.15, 880);
      break;
    case 'projectile':
      noise(0.25, 0.3, 2500);
      tone(440, 0.25, 'sawtooth', 0.12, 220);
      break;
    default:
      break;
  }
}
