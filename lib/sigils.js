// lib/sigils.js — original artwork for the seven temple sigils, as SVG.
// Each sigil is a gold hexagonal plaque in the temple's colour with an element symbol on it.

const { TEMPLES } = require("./temples");

// The symbol drawn on each sigil (64 x 64 grid).
const GLYPHS = {
  ember: `<path d="M32 14 C36 22 44 26 44 36 C44 44 38 50 32 50 C26 50 20 44 20 36 C20 30 24 27 26 21 C28 26 30 27 31 28 C31 23 30 18 32 14 Z"/>`,
  tide: `<path d="M15 29 q4.25 -6 8.5 0 t8.5 0 t8.5 0 t8.5 0 M15 39 q4.25 -6 8.5 0 t8.5 0 t8.5 0 t8.5 0" fill="none" stroke-width="4" stroke-linecap="round"/>`,
  grove: `<path d="M32 13 C47 21 47 43 32 51 C17 43 17 21 32 13 Z"/><path d="M32 18 L32 47 M32 28 L25 23 M32 36 L39 31" fill="none" stroke-width="2" stroke-linecap="round" class="vein"/>`,
  storm: `<polygon points="36,11 19,36 30,36 26,53 45,26 34,26"/>`,
  stone: `<polygon points="13,48 27,23 33,33 40,24 51,48"/><path d="M24 30 L27 23 L30 28" fill="none" stroke-width="2" class="vein"/>`,
  moon: `<path d="M38 13 A19 19 0 1 0 38 51 A15 15 0 1 1 38 13 Z"/>`,
  star: `<polygon points="32,12 37.5,26 52,26 40.5,35 45,50 32,41.5 19,50 23.5,35 12,26 26.5,26"/>`,
};

// Returns the SVG for one temple's sigil. `dim` draws the empty slot instead.
function sigilSvg(templeId, { dim = false, className = "sigil" } = {}) {
  const t = TEMPLES.find((x) => x.id === templeId);
  if (!t) return "";
  const face = dim ? "#2c2a33" : t.color;
  const glyph = dim ? "#4a4652" : t.glow;
  const rim = dim ? "#5a5560" : "#d4a937";
  return `<svg class="${className}" viewBox="0 0 64 64" aria-hidden="true">
  <polygon points="32,3 57,17.5 57,46.5 32,61 7,46.5 7,17.5" fill="${rim}" stroke="#3b2a17" stroke-width="2" stroke-linejoin="round"/>
  <polygon points="32,9 52,20.5 52,43.5 32,55 12,43.5 12,20.5" fill="${face}" stroke="#3b2a17" stroke-width="1.5" stroke-linejoin="round"/>
  <polygon points="32,9 52,20.5 32,32 12,20.5" fill="#ffffff" opacity="${dim ? 0.03 : 0.12}"/>
  <g fill="${glyph}" stroke="${glyph}" stroke-linejoin="round">${GLYPHS[t.id].replaceAll('class="vein"', `stroke="${face}"`)}</g>
</svg>`;
}

module.exports = { sigilSvg };
