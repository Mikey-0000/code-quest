// public/js/sfx.js — original sound effects, synthesised live with the Web Audio API
// (no audio files). Use them with:  sfx.play("reward")
// The sound setting is remembered in this browser; the speaker button in the top bar toggles it.

window.sfx = (() => {
  const STORAGE_KEY = "quest-sound";
  let context = null;

  function isOn() {
    try {
      return localStorage.getItem(STORAGE_KEY) !== "off";
    } catch {
      return true;
    }
  }
  function setOn(on) {
    try {
      localStorage.setItem(STORAGE_KEY, on ? "on" : "off");
    } catch {}
  }

  // Browsers only allow sound after the player has clicked something, which is always
  // true by the time we play (sounds follow button clicks).
  function audio() {
    if (!context) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return null;
      context = new AudioContext();
    }
    if (context.state === "suspended") context.resume();
    return context;
  }

  // One note: a wave shape, a pitch (Hz, optionally sliding to `to`), when it starts and how long it lasts.
  function note(ctx, { type = "triangle", freq, to, start = 0, length = 0.12, volume = 0.18 }) {
    const t = ctx.currentTime + start;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (to) osc.frequency.exponentialRampToValueAtTime(to, t + length);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(volume, t + 0.01); // quick attack...
    gain.gain.exponentialRampToValueAtTime(0.0001, t + length); // ...gentle fade
    osc.connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + length + 0.02);
  }

  // Play notes one after another: [[frequency, length], ...]
  function tune(ctx, notes, options = {}) {
    let start = 0;
    for (const [freq, length] of notes) {
      note(ctx, { ...options, freq, start, length: length * 1.4 });
      start += length;
    }
  }

  // Note frequencies (Hz)
  const C5 = 523.3, D5 = 587.3, E5 = 659.3, G5 = 784.0, A5 = 880.0, B5 = 987.8;
  const C6 = 1046.5, D6 = 1174.7, E6 = 1318.5, G6 = 1568.0;

  const SOUNDS = {
    // Run examples: two quick blips, up for pass, down for fail
    pass: (ctx) => tune(ctx, [[E5, 0.07], [A5, 0.1]], { type: "square", volume: 0.06 }),
    fail: (ctx) => tune(ctx, [[220, 0.08], [165, 0.14]], { type: "square", volume: 0.06 }),
    // Losing a heart: a low thump that drops in pitch
    hurt: (ctx) => {
      note(ctx, { type: "sawtooth", freq: 180, to: 60, length: 0.32, volume: 0.16 });
      note(ctx, { type: "square", freq: 90, to: 45, length: 0.25, volume: 0.08 });
    },
    // Rupees counting up: a sparkly run
    reward: (ctx) => tune(ctx, [[E6, 0.05], [G6, 0.05], [E6, 0.05], [G6, 0.08]], { type: "sine", volume: 0.1 }),
    // Treasure chest: a bright rising fanfare that settles on a chord
    chest: (ctx) => {
      tune(ctx, [[C5, 0.11], [E5, 0.11], [G5, 0.11], [C6, 0.11], [B5, 0.08], [C6, 0.08]], { type: "triangle", volume: 0.16 });
      for (const freq of [C6, E6, G6]) note(ctx, { type: "sine", freq, start: 0.6, length: 0.9, volume: 0.07 });
    },
    // Level up: a quick climb up two octaves
    levelup: (ctx) =>
      tune(ctx, [[G5, 0.07], [C6, 0.07], [D6, 0.07], [E6, 0.07], [G6, 0.25]], { type: "square", volume: 0.07 }),
    // Temple cleared: a slow, grand rising call, then a shimmering chord and a low drum
    temple: (ctx) => {
      const D5f = 587.3, G4 = 392.0, B5f = 987.8, D6f = 1174.7, G5f = 784.0;
      note(ctx, { type: "sine", freq: 98, to: 70, length: 0.5, volume: 0.25 }); // drum
      tune(ctx, [[G4, 0.22], [D5f, 0.22], [G5f, 0.22], [B5f, 0.22], [D6f, 0.6]], { type: "triangle", volume: 0.15 });
      for (const freq of [G5f, B5f, D6f, G5f * 2]) note(ctx, { type: "sine", freq, start: 1.1, length: 1.6, volume: 0.06 });
      note(ctx, { type: "sine", freq: 98, to: 70, start: 1.1, length: 0.6, volume: 0.22 }); // drum
    },
    // Sword swing: a quick falling whoosh
    swing: (ctx) => {
      note(ctx, { type: "sawtooth", freq: 900, to: 180, length: 0.18, volume: 0.05 });
      note(ctx, { type: "triangle", freq: 1400, to: 300, length: 0.14, volume: 0.05 });
    },
    // Trophy unlocked: a little bell
    trophy: (ctx) => {
      note(ctx, { type: "sine", freq: D6, length: 0.6, volume: 0.12 });
      note(ctx, { type: "sine", freq: D6 * 2.01, length: 0.4, volume: 0.04 });
      note(ctx, { type: "sine", freq: A5, start: 0.12, length: 0.7, volume: 0.1 });
    },
  };

  function play(name) {
    if (!isOn() || !SOUNDS[name]) return;
    const ctx = audio();
    if (!ctx) return;
    try {
      SOUNDS[name](ctx);
    } catch {}
  }

  return { play, isOn, setOn };
})();
