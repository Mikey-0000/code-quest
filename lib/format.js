// lib/format.js — turn plain text with `backticks` into safe HTML with <code> tags.

function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}

// "Use `let` here" -> "Use <code>let</code> here". Double backticks (`` like `this` ``) allow a
// backtick inside the code. Everything is escaped first, so the result is always safe to insert.
function inlineCode(text) {
  return escapeHtml(text)
    .replace(/``\s?(.+?)\s?``/g, (_, code) => `<code>${code}</code>`)
    .replace(/`([^`]+)`/g, (_, code) => `<code>${code}</code>`);
}

module.exports = { escapeHtml, inlineCode };
