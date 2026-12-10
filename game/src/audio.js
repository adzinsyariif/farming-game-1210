// Sunnybrook Farm — sound, synthesized live with WebAudio: no audio
// files, just little oscillator blips for each farm job, plus a soft
// morning chord when a new day begins.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }

export function ensureAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return;
  }
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    ctx = new AC();
  } catch {
    ctx = null;
  }
}

function tone(freq, dur, type, gain, when = 0) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp);
  amp.connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export function playSound(name) {
  if (!ctx || muted) return;
  switch (name) {
    case 'till':
      tone(140, 0.12, 'triangle', 0.16);
      tone(90, 0.14, 'triangle', 0.12, 0.05);
      break;
    case 'plant':
      tone(520, 0.1, 'sine', 0.12);
      tone(660, 0.12, 'sine', 0.1, 0.07);
      break;
    case 'water':
      tone(880, 0.09, 'sine', 0.07);
      tone(740, 0.09, 'sine', 0.07, 0.08);
      tone(620, 0.12, 'sine', 0.07, 0.16);
      break;
    case 'harvest':
      tone(660, 0.1, 'triangle', 0.14);
      tone(880, 0.14, 'triangle', 0.14, 0.08);
      break;
    case 'coin':
      tone(990, 0.08, 'square', 0.06);
      tone(1320, 0.16, 'square', 0.06, 0.07);
      break;
    case 'error':
      tone(180, 0.18, 'sawtooth', 0.08);
      break;
    case 'sleep':
      tone(392, 0.3, 'sine', 0.1);
      tone(523, 0.3, 'sine', 0.1, 0.15);
      tone(659, 0.4, 'sine', 0.1, 0.3);
      break;
    case 'egg':
      tone(760, 0.08, 'sine', 0.1);
      tone(950, 0.1, 'sine', 0.1, 0.06);
      break;
    case 'shear':
      tone(1200, 0.06, 'sawtooth', 0.05);
      tone(1200, 0.06, 'sawtooth', 0.05, 0.09);
      tone(1200, 0.06, 'sawtooth', 0.05, 0.18);
      break;
    case 'milk':
      tone(330, 0.12, 'sine', 0.1);
      tone(220, 0.16, 'sine', 0.1, 0.1);
      break;
    case 'order':
      tone(784, 0.1, 'triangle', 0.12);
      tone(988, 0.1, 'triangle', 0.12, 0.09);
      tone(1175, 0.2, 'triangle', 0.12, 0.18);
      break;
    case 'click':
      tone(700, 0.05, 'sine', 0.08);
      break;
    default:
      break;
  }
}
