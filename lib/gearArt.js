// lib/gearArt.js — original SVG artwork for gear icons, treasures and the adventurer avatar.

// ---------- Colours for each item ----------
const SWORDS = {
  "wooden-sword": { blade: "#b07a42", edge: "#6e4520", guard: "#7a4b22" },
  "iron-sword": { blade: "#c9ced6", edge: "#6b717c", guard: "#8a6a1c" },
  "runed-sword": { blade: "#9cc4ff", edge: "#3b5f9a", guard: "#4a3a7a", glow: "#7fb0ff" },
  "champions-blade": { blade: "#fff0b0", edge: "#b8892a", guard: "#d4a937", glow: "#ffe08a" },
  "sword-of-life": { blade: "#e2fbe9", edge: "#2f8f5a", guard: "#3f9a4a", glow: "#6fe39a", life: true },
};
const SHIELDS = {
  "plank-shield": { face: "#8c5a2b", rim: "#5e3816", mark: "#6e4520" },
  "iron-shield": { face: "#8a8f99", rim: "#4f545e", mark: "#c9ced6" },
  "gilded-shield": { face: "#2f5fa8", rim: "#d4a937", mark: "#f0cf6a" },
  "sigil-ward": { face: "#7a1f1a", rim: "#f0cf6a", mark: "#ffb070" },
};
const ARMOUR = {
  "travel-tunic": { body: "#1f5f5b", trim: "#d4a937" }, // the Elven Ranger Tunic
  "leather-jerkin": { body: "#6b4423", trim: "#d4a937" },
  chainmail: { body: "#9aa1ab", trim: "#5a606a" },
  "gilded-plate": { body: "#d4a937", trim: "#8a6a1c" },
};
const LOCKED = "#4a4652";

// ---------- Item icons (48 x 48) ----------
function swordIcon(c) {
  if (c.life) {
    // The Sword of Life: a leaf-shaped blade wrapped in a living vine.
    return `<path d="M43 5 C44 12 38 20 18 38 L10 30 C28 10 36 4 43 5 Z" fill="${c.blade}" stroke="${c.edge}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M40 8 L16 33" stroke="${c.glow}" stroke-width="1.5"/>
    <path d="M6 28 C10 30 15 35 20 42" stroke="${c.guard}" stroke-width="5" stroke-linecap="round" fill="none"/>
    <ellipse cx="6" cy="27" rx="4" ry="2.5" fill="#6cbf5e" transform="rotate(-40 6 27)"/>
    <ellipse cx="21" cy="43" rx="4" ry="2.5" fill="#6cbf5e" transform="rotate(-40 21 43)"/>
    <path d="M12 37 L5 44" stroke="#5e3816" stroke-width="5" stroke-linecap="round"/>
    <path d="M13 36 C10 38 9 41 6 42" stroke="#6cbf5e" stroke-width="1.5" fill="none"/>
    <circle cx="4.5" cy="44.5" r="3" fill="#e8f7a0" stroke="${c.edge}"/>`;
  }
  return `<polygon points="34,6 42,6 42,14 17,39 9,31" fill="${c.blade}" stroke="${c.edge}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M38 10 L15 33" stroke="#fff" stroke-width="1.5" opacity="0.5"/>
    <path d="M7 29 L19 41" stroke="${c.guard}" stroke-width="5" stroke-linecap="round"/>
    <path d="M12 37 L5 44" stroke="#5e3816" stroke-width="5" stroke-linecap="round"/>
    <circle cx="4.5" cy="44.5" r="3" fill="${c.guard}"/>`;
}
function shieldIcon(c) {
  return `<path d="M24 5 L41 10 V23 C41 34 33 40 24 44 C15 40 7 34 7 23 V10 Z" fill="${c.face}" stroke="${c.rim}" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M24 12 V36 M14 21 H34" stroke="${c.mark}" stroke-width="3" stroke-linecap="round"/>`;
}
function armourIcon(c, id) {
  const extra = {
    "leather-jerkin": `<path d="M15 16 L33 36 M33 16 L15 36" stroke="${c.trim}" stroke-width="2"/>`,
    chainmail: `<path d="M15 22 h18 M15 27 h18 M15 32 h18 M15 37 h18" stroke="${c.trim}" stroke-width="1.5" stroke-dasharray="2 2"/>`,
    "gilded-plate": `<path d="M24 14 V40" stroke="${c.trim}" stroke-width="2"/><path d="M17 18 Q24 22 31 18" fill="none" stroke="#fff3c4" stroke-width="2"/>`,
  }[id] || `<path d="M24 14 V40" stroke="${c.trim}" stroke-width="1.5" stroke-dasharray="3 3"/>`;
  return `<path d="M16 7 L24 11 L32 7 L43 15 L37 22 L34 19 V42 H14 V19 L11 22 L5 15 Z" fill="${c.body}" stroke="#3b2a17" stroke-width="2" stroke-linejoin="round"/>${extra}`;
}
function bootsIcon() {
  return `<path d="M12 6 H25 V29 H36 C40 29 42 33 42 38 V41 H12 Z" fill="#2f9e8a" stroke="#123f38" stroke-width="2" stroke-linejoin="round"/>
    <path d="M12 34 H42" stroke="#123f38" stroke-width="2"/>
    <path d="M25 12 C32 6 40 7 44 10 C38 11 34 13 31 16 C36 15 40 16 42 19 C35 19 30 19 25 20 Z" fill="#e8f7f3" stroke="#123f38" stroke-width="1.5"/>`;
}
function cloakIcon() {
  return `<path d="M24 5 C30 5 32 9 32 11 L43 43 H5 L16 11 C16 9 18 5 24 5 Z" fill="#24305e" stroke="#0f1530" stroke-width="2" stroke-linejoin="round"/>
    <circle cx="24" cy="12" r="3" fill="#d4a937"/>
    <g fill="#fff3c4"><circle cx="18" cy="26" r="1.3"/><circle cx="30" cy="22" r="1.1"/><circle cx="26" cy="34" r="1.4"/><circle cx="14" cy="38" r="1"/><circle cx="34" cy="38" r="1.2"/></g>`;
}
function helmIcon() {
  return `<path d="M9 33 C9 17 15 8 24 8 C33 8 39 17 39 33 Z" fill="#8f86b8" stroke="#2a1f40" stroke-width="2" stroke-linejoin="round"/>
    <rect x="7" y="31" width="34" height="6" rx="2" fill="#d4a937" stroke="#5c4510" stroke-width="1.5"/>
    <path d="M16 24 H32" stroke="#2a1f40" stroke-width="3" stroke-linecap="round"/>
    <path d="M24 8 C26 2 34 1 38 4 C33 4 29 6 27 10" fill="#7d4fd0" stroke="#2a1f40" stroke-width="1.5"/>`;
}
const TREASURE_ICONS = {
  "scribes-quill": `<path d="M40 5 C26 9 15 20 11 37 L14 38 C19 25 27 16 40 5 Z" fill="#f1e3c2" stroke="#5c4510" stroke-width="2" stroke-linejoin="round"/>
    <path d="M40 5 C38 18 29 28 14 38" fill="none" stroke="#5c4510" stroke-width="1.5"/>
    <path d="M11 37 L7 44" stroke="#3b2a17" stroke-width="2.5" stroke-linecap="round"/><circle cx="7" cy="44" r="2" fill="#2a4a8a"/>`,
  astrolabe: `<circle cx="24" cy="24" r="18" fill="#c99a1e" stroke="#5c4510" stroke-width="2.5"/>
    <circle cx="24" cy="24" r="12" fill="none" stroke="#5c4510" stroke-width="1.5"/>
    <ellipse cx="24" cy="24" rx="18" ry="7" fill="none" stroke="#fff0a8" stroke-width="1.5" transform="rotate(-30 24 24)"/>
    <path d="M24 6 V42 M6 24 H42" stroke="#5c4510" stroke-width="1"/><circle cx="24" cy="24" r="3" fill="#2f7fd1"/>`,
  "blueprint-codex": `<rect x="9" y="6" width="30" height="37" rx="2" fill="#2f5fa8" stroke="#13244a" stroke-width="2"/>
    <rect x="9" y="6" width="6" height="37" fill="#13244a"/>
    <path d="M20 16 H33 M20 22 H33 M20 28 H29" stroke="#cfe0ff" stroke-width="1.5"/>
    <path d="M22 33 L27 37 L34 31" fill="none" stroke="#f0cf6a" stroke-width="2"/>`,
  "proving-laurel": `<path d="M24 42 C10 38 6 24 10 10" fill="none" stroke="#3f7d3a" stroke-width="2.5"/>
    <path d="M24 42 C38 38 42 24 38 10" fill="none" stroke="#3f7d3a" stroke-width="2.5"/>
    <g fill="#6cbf5e" stroke="#2a5a26" stroke-width="1">
      <ellipse cx="9" cy="16" rx="3" ry="6" transform="rotate(-20 9 16)"/><ellipse cx="9" cy="27" rx="3" ry="6" transform="rotate(-45 9 27)"/><ellipse cx="15" cy="36" rx="3" ry="6" transform="rotate(-70 15 36)"/>
      <ellipse cx="39" cy="16" rx="3" ry="6" transform="rotate(20 39 16)"/><ellipse cx="39" cy="27" rx="3" ry="6" transform="rotate(45 39 27)"/><ellipse cx="33" cy="36" rx="3" ry="6" transform="rotate(70 33 36)"/>
    </g><circle cx="24" cy="42" r="3" fill="#d4a937"/>`,
};

function iconInner(id) {
  if (SWORDS[id]) return swordIcon(SWORDS[id]);
  if (SHIELDS[id]) return shieldIcon(SHIELDS[id]);
  if (ARMOUR[id]) return armourIcon(ARMOUR[id], id);
  if (id === "swiftstep-boots") return bootsIcon();
  if (id === "starlit-cloak") return cloakIcon();
  if (id === "architects-helm") return helmIcon();
  return TREASURE_ICONS[id] || "";
}

// An item icon. Locked items are drawn as a dark silhouette.
function iconSvg(id, { locked = false, className = "item-icon" } = {}) {
  const inner = iconInner(id);
  if (!inner) return "";
  const silhouette = locked
    ? inner.replace(/fill="(?!none)[^"]*"/g, `fill="${LOCKED}"`).replace(/stroke="(?!none)[^"]*"/g, 'stroke="#2c2a33"')
    : inner;
  return `<svg class="${className}${locked ? " locked" : ""}" viewBox="0 0 48 48" aria-hidden="true">${silhouette}</svg>`;
}

// ---------- The adventurer (120 x 160) ----------
// An original grown-up elven ranger: darker skin, pointed ears, dark hair tied back.
// `equipped` maps slot -> item id (or null). Each piece of gear changes how he looks.
const SKIN = "#8d5a3b";
const SKIN_SHADE = "#5a3520";

function avatarSvg(equipped, { className = "avatar" } = {}) {
  const sword = SWORDS[equipped.weapon] || SWORDS["wooden-sword"];
  const shield = SHIELDS[equipped.shield];
  const armour = ARMOUR[equipped.armour] || ARMOUR["travel-tunic"];
  const isRanger = !equipped.armour || equipped.armour === "travel-tunic";
  const p = [];

  p.push('<ellipse cx="60" cy="153" rx="32" ry="5" fill="#000" opacity="0.25"/>');

  // Cloak, behind everything
  if (equipped.cloak) {
    p.push(`<path d="M42 46 C32 86 28 118 24 148 H96 C92 118 88 86 78 46 Z" fill="#24305e" stroke="#0f1530" stroke-width="2"/>
      <g fill="#fff3c4"><circle cx="34" cy="122" r="1.4"/><circle cx="86" cy="112" r="1.2"/><circle cx="31" cy="140" r="1"/><circle cx="89" cy="138" r="1.4"/><circle cx="39" cy="96" r="1"/></g>`);
  }

  // Long dark hair tied back (behind the head)
  p.push('<path d="M47 22 C44 34 44 44 50 50 L54 44 C50 38 50 30 52 24 Z" fill="#1e1410"/>');
  p.push('<path d="M68 22 C76 26 78 38 74 50 C73 44 71 40 68 38 Z" fill="#1e1410"/>');

  // Legs and boots
  p.push('<rect x="49" y="108" width="9" height="34" rx="3" fill="#7a6250" stroke="#3a2c22" stroke-width="1"/><rect x="62" y="108" width="9" height="34" rx="3" fill="#7a6250" stroke="#3a2c22" stroke-width="1"/>');
  if (equipped.boots) {
    p.push(`<path d="M46 128 H59 V147 H41 C41 141 43 137 46 136 Z" fill="#2f9e8a" stroke="#123f38" stroke-width="1.5"/>
      <path d="M61 128 H74 V136 C77 137 79 141 79 147 H61 Z" fill="#2f9e8a" stroke="#123f38" stroke-width="1.5"/>
      <path d="M46 131 C40 126 35 127 33 129 C37 130 40 132 42 134 Z" fill="#e8f7f3" stroke="#123f38" stroke-width="1"/>
      <path d="M74 131 C80 126 85 127 87 129 C83 130 80 132 78 134 Z" fill="#e8f7f3" stroke="#123f38" stroke-width="1"/>`);
  } else {
    p.push('<path d="M46 132 H59 V147 H43 C43 142 44 138 46 136 Z" fill="#4a2c17"/><path d="M61 132 H74 V136 C76 138 77 142 77 147 H61 Z" fill="#4a2c17"/>');
  }

  // Body: torso plus a tunic hem that flares out
  p.push(`<path d="M42 50 Q60 44 78 50 L82 98 L86 114 Q60 120 34 114 L38 98 Z" fill="${armour.body}" stroke="#20140c" stroke-width="2" stroke-linejoin="round"/>`);
  if (isRanger) {
    // Elven ranger tunic: gold leaf trim and a diagonal leather strap
    p.push(`<path d="M36 112 Q60 118 84 112" fill="none" stroke="${armour.trim}" stroke-width="2" stroke-dasharray="1 4" stroke-linecap="round"/>
      <path d="M45 50 L78 96" stroke="#5e3816" stroke-width="4"/>
      <path d="M52 50 Q60 58 68 50" fill="none" stroke="${armour.trim}" stroke-width="2"/>`);
  }
  if (equipped.armour === "leather-jerkin") p.push(`<path d="M45 54 L76 96 M75 54 L44 96" stroke="${armour.trim}" stroke-width="3"/>`);
  if (equipped.armour === "chainmail") p.push(`<path d="M43 60 H77 M42 68 H78 M41 76 H79 M40 84 H80 M39 92 H81 M37 104 H83" stroke="${armour.trim}" stroke-width="1.5" stroke-dasharray="3 2"/>`);
  if (equipped.armour === "gilded-plate") p.push(`<path d="M60 48 V112" stroke="${armour.trim}" stroke-width="2"/><path d="M47 58 Q60 64 73 58" fill="none" stroke="#fff3c4" stroke-width="2.5"/><circle cx="60" cy="74" r="5" fill="#a8312a" stroke="${armour.trim}" stroke-width="2"/>`);

  // Belt
  p.push('<rect x="38" y="92" width="44" height="7" rx="2" fill="#3b2a17"/><rect x="56" y="91" width="8" height="9" rx="1.5" fill="#d4a937" stroke="#5c4510" stroke-width="1"/>');

  // Arms with leather bracers, and hands
  p.push(`<path d="M43 53 C35 60 32 72 32 86" fill="none" stroke="${armour.body}" stroke-width="8" stroke-linecap="round"/>`);
  p.push(`<path d="M77 53 C85 60 88 70 88 82" fill="none" stroke="${armour.body}" stroke-width="8" stroke-linecap="round"/>`);
  p.push('<path d="M32 76 V84 M88 72 V80" stroke="#5e3816" stroke-width="9"/>');
  p.push(`<circle cx="32" cy="89" r="4.5" fill="${SKIN}" stroke="${SKIN_SHADE}" stroke-width="1"/><circle cx="88" cy="85" r="4.5" fill="${SKIN}" stroke="${SKIN_SHADE}" stroke-width="1"/>`);

  // Sword, held upright in the right hand (grouped so it can swing when you click the hero)
  p.push('<g class="avatar-sword">');
  if (sword.glow) p.push(`<rect x="85" y="16" width="6" height="62" rx="3" fill="${sword.glow}" opacity="0.35"/>`);
  if (sword.life) {
    p.push(`<path d="M86 79 V30 C86 24 88 18 88 16 C88 18 90 24 90 30 V79 Z" fill="${sword.blade}" stroke="${sword.edge}" stroke-width="1.5"/>
      <path d="M88 22 V76" stroke="${sword.glow}" stroke-width="1"/>
      <path d="M79 80 C83 77 93 77 97 80" stroke="${sword.guard}" stroke-width="4" fill="none" stroke-linecap="round"/>
      <ellipse cx="78" cy="79" rx="3.5" ry="2" fill="#6cbf5e"/><ellipse cx="98" cy="79" rx="3.5" ry="2" fill="#6cbf5e"/>
      <path d="M88 82 V92" stroke="#5e3816" stroke-width="4"/><path d="M86 83 C90 85 86 88 90 90" stroke="#6cbf5e" stroke-width="1.2" fill="none"/>
      <circle cx="88" cy="94" r="2.5" fill="#e8f7a0" stroke="${sword.edge}" stroke-width="1"/>`);
  } else {
    p.push(`<polygon points="86,79 86,26 88,20 90,26 90,79" fill="${sword.blade}" stroke="${sword.edge}" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M80 80 H96" stroke="${sword.guard}" stroke-width="4" stroke-linecap="round"/>
      <path d="M88 82 V92" stroke="#5e3816" stroke-width="4"/><circle cx="88" cy="94" r="2.5" fill="${sword.guard}"/>`);
  }
  p.push("</g>");

  // Shield on the left arm
  if (shield) {
    p.push(`<path d="M30 72 L45 77 V89 C45 99 38 105 30 109 C22 105 15 99 15 89 V77 Z" fill="${shield.face}" stroke="${shield.rim}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M30 80 V101 M22 89 H38" stroke="${shield.mark}" stroke-width="2.5" stroke-linecap="round"/>`);
  }

  // Neck, pointed elf ears, head
  p.push(`<rect x="56" y="40" width="8" height="8" fill="${SKIN_SHADE}"/>`);
  p.push(`<path d="M48 27 L33 18 L47 34 Z" fill="${SKIN}" stroke="${SKIN_SHADE}" stroke-width="1.5" stroke-linejoin="round"/>`);
  p.push(`<path d="M72 27 L87 18 L73 34 Z" fill="${SKIN}" stroke="${SKIN_SHADE}" stroke-width="1.5" stroke-linejoin="round"/>`);
  p.push(`<path d="M42 22 L35 19 L43 29 Z" fill="#b5785a" opacity="0.5"/><path d="M78 22 L85 19 L77 29 Z" fill="#b5785a" opacity="0.5"/>`);
  p.push(`<ellipse cx="60" cy="29" rx="13" ry="15" fill="${SKIN}" stroke="${SKIN_SHADE}" stroke-width="1.5"/>`);
  if (equipped.helm) {
    p.push(`<path d="M45 28 C45 15 52 9 60 9 C68 9 75 15 75 28 Z" fill="#8f86b8" stroke="#2a1f40" stroke-width="2"/>
      <rect x="44" y="25" width="32" height="5" rx="2" fill="#d4a937" stroke="#5c4510" stroke-width="1"/>
      <path d="M60 9 C62 2 72 0 77 4 C71 4 66 6 64 10" fill="#7d4fd0" stroke="#2a1f40" stroke-width="1.5"/>`);
  } else {
    // Dark swept fringe
    p.push('<path d="M46 26 C45 14 53 10 61 11 C70 11 76 17 74 27 C71 21 67 19 63 20 C60 17 54 17 51 21 C49 21 47 23 46 26 Z" fill="#1e1410"/>');
  }
  // Face: eyes, brows, a determined smile
  p.push('<circle cx="55" cy="31" r="1.8" fill="#120a06"/><circle cx="65" cy="31" r="1.8" fill="#120a06"/>');
  p.push('<path d="M52 27 L57 27.5 M63 27.5 L68 27" stroke="#120a06" stroke-width="1.5" stroke-linecap="round"/>');
  p.push('<path d="M56 37 Q60 39.5 64 37" fill="none" stroke="#3a1a10" stroke-width="1.6" stroke-linecap="round"/>');

  return `<svg class="${className}" viewBox="0 0 120 160" role="img" aria-label="Your adventurer">${p.join("")}</svg>`;
}

module.exports = { iconSvg, avatarSvg };
