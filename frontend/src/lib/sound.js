// Efek suara dibuat langsung dengan Web Audio, jadi tidak ada file audio yang perlu diunduh.
let context;

const SOUNDS = {
  pop: [{ from: 420, to: 760, at: 0, length: 0.09 }],
  star: [{ from: 880, to: 1320, at: 0, length: 0.12 }],
  done: [
    { from: 523, to: 523, at: 0, length: 0.12 },
    { from: 659, to: 659, at: 0.09, length: 0.12 },
    { from: 988, to: 988, at: 0.18, length: 0.28 },
  ],
  drop: [{ from: 360, to: 110, at: 0, length: 0.22 }],
  boost: [{ from: 120, to: 480, at: 0, length: 0.4, type: "sawtooth", volume: 0.03 }],
  win: [523, 659, 784, 1047, 1319].map((from, i) => ({ from, to: from, at: i * 0.11, length: 0.3 })),
};

export function play(name) {
  if (document.documentElement.dataset.muted) return;
  context ??= new AudioContext();
  const now = context.currentTime;

  for (const { from, to, at, length, type = "triangle", volume = 0.09 } of SOUNDS[name]) {
    const tone = context.createOscillator();
    const gain = context.createGain();
    tone.type = type;
    tone.frequency.setValueAtTime(from, now + at);
    tone.frequency.exponentialRampToValueAtTime(to, now + at + length);
    gain.gain.setValueAtTime(volume, now + at);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + at + length);
    tone.connect(gain).connect(context.destination);
    tone.start(now + at);
    tone.stop(now + at + length);
  }
}
