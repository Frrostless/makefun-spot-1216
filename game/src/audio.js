// Tiny WebAudio synth: no audio files, everything is oscillators.
let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensure() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = "sine", gain = 0.12) {
  const ac = ensure();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ac.currentTime + at);
  amp.gain.setValueAtTime(gain, ac.currentTime + at);
  amp.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + at + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(ac.currentTime + at);
  osc.stop(ac.currentTime + at + dur + 0.02);
}

export const sfx = {
  find(streak = 1) {
    const base = 520 + Math.min(streak, 10) * 45;
    tone(base, 0, 0.16, "triangle", 0.16);
    tone(base * 1.5, 0.07, 0.2, "triangle", 0.14);
  },
  wrong() { tone(160, 0, 0.22, "sawtooth", 0.07); tone(120, 0.05, 0.25, "sawtooth", 0.06); },
  hint() { tone(880, 0, 0.14, "sine", 0.1); tone(1174, 0.1, 0.18, "sine", 0.1); },
  click() { tone(660, 0, 0.06, "square", 0.04); },
  win() {
    [523, 659, 784, 1046, 784, 1046].forEach((f, i) => tone(f, i * 0.11, 0.28, "triangle", 0.15));
  },
  lose() { [392, 330, 262, 196].forEach((f, i) => tone(f, i * 0.14, 0.3, "triangle", 0.12)); },
  unlock() { [784, 988, 1318].forEach((f, i) => tone(f, i * 0.08, 0.22, "sine", 0.12)); },
};
