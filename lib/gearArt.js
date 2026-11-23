// lib/gearArt.js — original SVG artwork for gear icons, treasures and the adventurer avatar.

// ---------- Colours for each item ----------
const SWORDS = {
  "wooden-sword": { blade: "#b07a42", edge: "#6e4520", guard: "#7a4b22" },
  "iron-sword": { blade: "#c9ced6", edge: "#6b717c", guard: "#8a6a1c" },
  "runed-sword": { blade: "#9cc4ff", edge: "#3b5f9a", guard: "#4a3a7a", glow: "#7fb0ff" },
  "champions-blade": { blade: "#fff0b0", edge: "#b8892a", guard: "#d4a937", glow: "#ffe08a" },
};
const SHIELDS = {
  "plank-shield": { face: "#8c5a2b", rim: "#5e3816", mark: "#6e4520" },
  "iron-shield": { face: "#8a8f99", rim: "#4f545e", mark: "#c9ced6" },
  "gilded-shield": { face: "#2f5fa8", rim: "#d4a937", mark: "#f0cf6a" },
  "sigil-ward": { face: "#7a1f1a", rim: "#f0cf6a", mark: "#ffb070" },
};
const ARMOUR = {
  "travel-tunic": { body: "#9a6a3a", trim: "#6e4520" },
  "leather-jerkin": { body: "#6b4423", trim: "#d4a937" },
  chainmail: { body: "#9aa1ab", trim: "#5a606a" },
  "gilded-plate": { body: "#d4a937", trim: "#8a6a1c" },
};
const LOCKED = "#4a4652";

// ---------- Item icons (48 x 48) ----------
function swordIcon(c) {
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
// `equipped` maps slot -> item id (or null). Each piece of gear changes how he looks.
function avatarSvg(equipped, { className = "avatar" } = {}) {
  const sword = SWORDS[equipped.weapon] || SWORDS["wooden-sword"];
  const shield = SHIELDS[equipped.shield];
  const armour = ARMOUR[equipped.armour] || ARMOUR["travel-tunic"];
  const parts = [];

  parts.push('<ellipse cx="60" cy="152" rx="34" ry="5" fill="#000" opacity="0.25"/>');

  // Cloak (behind everything)
  if (equipped.cloak) {
    parts.push(`<path d="M40 54 C30 92 26 122 22 146 H98 C94 122 90 92 80 54 Z" fill="#24305e" stroke="#0f1530" stroke-width="2"/>
      <g fill="#fff3c4"><circle cx="34" cy="120" r="1.4"/><circle cx="86" cy="110" r="1.2"/><circle cx="30" cy="138" r="1"/><circle cx="90" cy="136" r="1.4"/><circle cx="40" cy="96" r="1"/></g>`);
  }

  // Legs and boots
  parts.push('<rect x="48" y="108" width="10" height="30" rx="3" fill="#4a3a2a"/><rect x="62" y="108" width="10" height="30" rx="3" fill="#4a3a2a"/>');
  if (equipped.boots) {
    parts.push(`<path d="M44 128 H59 V146 H40 C40 140 42 136 44 136 Z" fill="#2f9e8a" stroke="#123f38" stroke-width="1.5"/>
      <path d="M61 128 H76 V136 C78 136 80 140 80 146 H61 Z" fill="#2f9e8a" stroke="#123f38" stroke-width="1.5"/>
      <path d="M44 131 C38 126 33 127 31 129 C35 130 38 132 40 134 Z" fill="#e8f7f3" stroke="#123f38" stroke-width="1"/>
      <path d="M76 131 C82 126 87 127 89 129 C85 130 82 132 80 134 Z" fill="#e8f7f3" stroke="#123f38" stroke-width="1"/>`);
  } else {
    parts.push('<rect x="45" y="134" width="15" height="12" rx="3" fill="#5e3816"/><rect x="60" y="134" width="15" height="12" rx="3" fill="#5e3816"/>');
  }

  // Body armour
  parts.push(`<path d="M40 62 Q60 54 80 62 L84 112 Q60 118 36 112 Z" fill="${armour.body}" stroke="#3b2a17" stroke-width="2" stroke-linejoin="round"/>`);
  if (equipped.armour === "leather-jerkin") parts.push(`<path d="M44 64 L76 108 M76 64 L44 108" stroke="${armour.trim}" stroke-width="3"/>`);
  if (equipped.armour === "chainmail") parts.push(`<path d="M42 72 H78 M41 80 H79 M40 88 H80 M39 96 H81 M38 104 H82" stroke="${armour.trim}" stroke-width="1.5" stroke-dasharray="3 2"/>`);
  if (equipped.armour === "gilded-plate") parts.push(`<path d="M60 60 V112" stroke="${armour.trim}" stroke-width="2"/><path d="M47 70 Q60 76 73 70" fill="none" stroke="#fff3c4" stroke-width="2.5"/><circle cx="60" cy="86" r="5" fill="#a8312a" stroke="${armour.trim}" stroke-width="2"/>`);
  if (!equipped.armour || equipped.armour === "travel-tunic") parts.push(`<path d="M60 62 V100" stroke="${armour.trim}" stroke-width="1.5" stroke-dasharray="3 3"/>`);

  // Belt
  parts.push('<rect x="37" y="98" width="46" height="7" rx="2" fill="#3b2a17"/><rect x="56" y="97" width="8" height="9" rx="1.5" fill="#d4a937" stroke="#5c4510" stroke-width="1"/>');

  // Arms
  parts.push(`<path d="M41 64 C33 70 30 82 31 94" fill="none" stroke="${armour.body}" stroke-width="9" stroke-linecap="round"/>`);
  parts.push(`<path d="M79 64 C87 70 89 80 88 90" fill="none" stroke="${armour.body}" stroke-width="9" stroke-linecap="round"/>`);
  parts.push('<circle cx="31" cy="96" r="5" fill="#f1c9a0" stroke="#8a5a3a" stroke-width="1"/><circle cx="88" cy="92" r="5" fill="#f1c9a0" stroke="#8a5a3a" stroke-width="1"/>');

  // Sword, held upright in the right hand
  const glow = sword.glow ? `<rect x="85" y="26" width="6" height="58" rx="3" fill="${sword.glow}" opacity="0.35"/>` : "";
  parts.push(`${glow}<polygon points="86,86 86,32 88,26 90,32 90,86" fill="${sword.blade}" stroke="${sword.edge}" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M80 86 H96" stroke="${sword.guard}" stroke-width="4" stroke-linecap="round"/>
    <path d="M88 88 V98" stroke="#5e3816" stroke-width="4"/><circle cx="88" cy="100" r="2.5" fill="${sword.guard}"/>`);

  // Shield on the left arm
  if (shield) {
    parts.push(`<path d="M30 78 L46 83 V96 C46 106 39 112 30 116 C21 112 14 106 14 96 V83 Z" fill="${shield.face}" stroke="${shield.rim}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M30 86 V108 M21 95 H39" stroke="${shield.mark}" stroke-width="2.5" stroke-linecap="round"/>`);
  }

  // Head
  parts.push('<rect x="55" y="50" width="10" height="8" fill="#e8b98c"/>');
  parts.push('<circle cx="60" cy="38" r="17" fill="#f1c9a0" stroke="#8a5a3a" stroke-width="1.5"/>');
  if (equipped.helm) {
    parts.push(`<path d="M42 38 C42 24 50 17 60 17 C70 17 78 24 78 38 Z" fill="#8f86b8" stroke="#2a1f40" stroke-width="2"/>
      <rect x="41" y="35" width="38" height="5" rx="2" fill="#d4a937" stroke="#5c4510" stroke-width="1"/>
      <path d="M60 17 C62 9 72 7 77 11 C71 11 66 13 64 18" fill="#7d4fd0" stroke="#2a1f40" stroke-width="1.5"/>`);
  } else {
    // Short messy hair
    parts.push('<path d="M43 36 C42 22 52 18 60 19 C70 19 78 24 77 36 C73 30 69 28 66 29 C63 25 57 25 53 29 C49 28 46 31 43 36 Z" fill="#4a2c17"/>');
  }
  parts.push('<circle cx="54" cy="41" r="2" fill="#2a1a10"/><circle cx="66" cy="41" r="2" fill="#2a1a10"/>');
  parts.push('<path d="M55 47 Q60 51 65 47" fill="none" stroke="#8a3a2a" stroke-width="1.8" stroke-linecap="round"/>');
  parts.push('<circle cx="50" cy="46" r="2.5" fill="#e89a8a" opacity="0.5"/><circle cx="70" cy="46" r="2.5" fill="#e89a8a" opacity="0.5"/>');

  return `<svg class="${className}" viewBox="0 0 120 160" role="img" aria-label="Your adventurer">${parts.join("")}</svg>`;
}

module.exports = { iconSvg, avatarSvg };
