// audio.js — tiny WebAudio blips, one per kind of moment. No files.
let ctx = null;

function ensureCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type, gain, slideTo) {
  const ac = ensureCtx();
  if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ac.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
  amp.gain.setValueAtTime(gain, ac.currentTime);
  amp.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start();
  osc.stop(ac.currentTime + dur);
}

export function playSound(state, kind) {
  if (state.muted) return;
  if (kind === 'pick') tone(520, 0.07, 'triangle', 0.05);
  else if (kind === 'play') { tone(330, 0.1, 'triangle', 0.07, 520); }
  else if (kind === 'clash') tone(140, 0.16, 'sawtooth', 0.06, 70);
  else if (kind === 'hurt') tone(210, 0.18, 'square', 0.05, 110);
  else if (kind === 'heal') tone(660, 0.2, 'sine', 0.06, 990);
  else if (kind === 'draw') tone(440, 0.06, 'sine', 0.04, 620);
  else if (kind === 'win') [523, 659, 784, 1046].forEach((f, i) =>
    setTimeout(() => tone(f, 0.35, 'triangle', 0.08), i * 130));
  else if (kind === 'lose') [392, 330, 262, 196].forEach((f, i) =>
    setTimeout(() => tone(f, 0.4, 'triangle', 0.07), i * 160));
}
