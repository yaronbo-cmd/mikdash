/* ── build 163 ── h163/bundle163.js — "צרור מסירה": together at different times, without a server (wave 7 nusach 2, the bundle's
 * spec; tools 9.0–9.7). Pure. A bundle is a short link that holds ONLY game data from closed lists: a format version, the kind, the
 * thing's data, the sender's nickname and symbol (closed lists, never a real name), stars for show only, and a random id against
 * taking the same bundle twice in one save. NO score, no dinar, no free text, no picture, no voice, no place, no outside address.
 * The whole bundle is checked BEFORE anything changes in the world; a broken, doubled or other-version bundle is refused with a clear
 * word. The game never claims what it cannot verify: it says "arrived in X's bundle", never "X made this this week". Every bundle is
 * one-way (Gemini r1). */
export const VER = 1;
export const KINDS = Object.freeze(['item', 'gift', 'keys', 'thanks', 'piece']);
/** the nicknames: words of the Temple, never a real name (closed list) */
export const NICKS = Object.freeze(['אבן גזית', 'נר מערבי', 'קרן דרומית', 'ברקאי', 'סודרין', 'בזך זהב', 'שופר', 'כיור', 'תפוח', 'מערכה', 'פשפש', 'אבנט', 'מחתה', 'כבש', 'סובב', 'שער ניקנור']);
export const SYMBOLS = Object.freeze(['🔥', '🕎', '🗝', '🌄', '🐑', '🪵', '🏺', '🎺', '💧', '🍞', '🌿', '⭐']);
/** the bubbles that may ride on a bundle (the same six as the wheel) */
export const BUBBLES = Object.freeze(['need', 'ready', 'thanks', 'coming', 'bravo', 'wait']);
export const SHELVES = Object.freeze(['etzim', 'evarim', 'mizrak', 'machta']);
/** the stations a friend may leave for you ("השאר לי עבודה": an invitation, never a duty) */
export const GIFTS = Object.freeze(['siyur', 'kiyor', 'deshen', 'maaracha', 'tapuach', 'maaracha2', 'barkai', 'evarim', 'dam', 'nituach', 'shaar', 'zahav', 'nerot', 'machta', 'haalaa', 'nisuch', 'madaf']);
export const PIECES = Object.freeze(['five', 'ketoret', 'two', 'dam']);
export const MAX_LEN = 1400;
export const INVITES_MAX = 3;

const LOGS = ['good', 'wet', 'worm', 'gefen'], PARTS = ['rosh', 'yadayim', 'oketz', 'chaze', 'dfanot', 'kravayim'];
const isInt = (v, a, b) => Number.isInteger(v) && v >= a && v <= b;
const isNum = (v, a, b) => typeof v === 'number' && isFinite(v) && v >= a && v <= b;

export function newId(seed) {
  const abc = 'abcdefghijkmnpqrstuvwxyz23456789'; let s = '', x = seed == null ? Math.floor(Math.random() * 2 ** 31) : seed | 0;
  for (let i = 0; i < 8; i++) { x = (x * 1103515245 + 12345) & 0x7fffffff; s += abc[x % abc.length]; }
  return s;
}
/** UTF-8 JSON → base64url (no padding) */
export function encode(b) {
  const json = JSON.stringify(b);
  const bytes = new TextEncoder().encode(json); let bin = ''; for (const c of bytes) bin += String.fromCharCode(c);
  return (typeof btoa === 'function' ? btoa(bin) : Buffer.from(bin, 'binary').toString('base64')).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
export function decode(code) {
  if (typeof code !== 'string' || code.length > MAX_LEN || !/^[A-Za-z0-9_-]+$/.test(code)) return { err: 'broken' };
  try {
    const b64 = code.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((code.length + 3) % 4);
    const bin = typeof atob === 'function' ? atob(b64) : Buffer.from(b64, 'base64').toString('binary');
    const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    return { b: JSON.parse(new TextDecoder().decode(bytes)) };
  } catch (e) { return { err: 'broken' }; }
}
/** the full check: returns { ok: true, b } with a CLEAN copy (only the known fields), or { ok: false, why } — nothing else passes */
export function validate(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return { ok: false, why: 'broken' };
  if (raw.v !== VER) return { ok: false, why: 'version' };
  if (!KINDS.includes(raw.k)) return { ok: false, why: 'broken' };
  if (typeof raw.id !== 'string' || !/^[a-z0-9]{8}$/.test(raw.id)) return { ok: false, why: 'broken' };
  const f = raw.from || {};
  if (!NICKS.includes(f.nick) || !SYMBOLS.includes(f.sym)) return { ok: false, why: 'broken' };
  const out = { v: VER, k: raw.k, id: raw.id, from: { nick: f.nick, sym: f.sym } };
  if (raw.stars != null) { if (!isInt(raw.stars, 0, 3)) return { ok: false, why: 'broken' }; out.stars = raw.stars; }
  if (raw.bub != null) { if (!BUBBLES.includes(raw.bub)) return { ok: false, why: 'broken' }; out.bub = raw.bub; }
  if (raw.k === 'item') {
    const it = raw.item || {};
    if (!SHELVES.includes(it.shelf)) return { ok: false, why: 'broken' };
    const o = { shelf: it.shelf };
    if (it.shelf === 'etzim') { if (!Array.isArray(it.logs) || it.logs.length < 1 || it.logs.length > 3 || !it.logs.every((q) => LOGS.includes(q))) return { ok: false, why: 'broken' }; o.logs = it.logs.slice(); }
    else if (it.shelf === 'evarim') { if (!Array.isArray(it.parts) || it.parts.length !== 6 || !it.parts.every((p) => PARTS.includes(p))) return { ok: false, why: 'broken' }; o.parts = it.parts.slice(); }
    else { if (!isNum(it.level, 0, 1.15)) return { ok: false, why: 'broken' }; o.level = Math.round(it.level * 100) / 100; }
    out.item = o;
  } else if (raw.k === 'gift') {
    if (!GIFTS.includes(raw.st) || !isInt(raw.lv, 1, 3)) return { ok: false, why: 'broken' };
    out.st = raw.st; out.lv = raw.lv;
  } else if (raw.k === 'keys') {
    if (!Array.isArray(raw.plates) || raw.plates.length > 12 || !raw.plates.every((s) => SYMBOLS.includes(s))) return { ok: false, why: 'broken' };
    out.plates = raw.plates.slice();
  } else if (raw.k === 'thanks') {
    if (raw.st != null) { if (!GIFTS.includes(raw.st)) return { ok: false, why: 'broken' }; out.st = raw.st; }
  } else if (raw.k === 'piece') {
    if (!PIECES.includes(raw.ring) || typeof raw.s !== 'string' || raw.s.length > 4) return { ok: false, why: 'broken' };
    out.ring = raw.ring; out.s = raw.s;
  }
  return { ok: true, b: out };
}
/** the words a child sees for each refusal */
export const WHY = Object.freeze({ broken: 'הצרור הזה לא שלם. בקשו מהחבר לשלוח שוב', version: 'הצרור נשלח מגרסה אחרת של המשחק', twice: 'את הצרור הזה כבר פתחתם', gate: 'קבלת צרורות כבויה. מבוגר יכול להפעיל אותה', self: 'זה הצרור שאתם שלחתם' });
/** receive one code into the together state Y: checks everything first, then changes Y. Returns { ok, b } or { ok: false, why } */
export function receive(Y, code, opt = {}) {
  if (!Y.parents) return { ok: false, why: 'gate' };
  const d = decode(code); if (d.err) return { ok: false, why: d.err };
  const v = validate(d.b); if (!v.ok) return v;
  const b = v.b;
  if ((Y.seen || []).includes(b.id)) return { ok: false, why: 'twice' };
  if ((Y.sent || []).includes(b.id)) return { ok: false, why: 'self' };
  // ── from here the world changes ──
  Y.seen = [...(Y.seen || []), b.id].slice(-200);
  if (b.k === 'gift') { Y.invites = [...(Y.invites || []), { st: b.st, lv: b.lv, from: b.from, id: b.id }]; while (Y.invites.length > INVITES_MAX) Y.invites.shift(); }
  else if (b.k === 'item') { Y.shelfIn = [...(Y.shelfIn || []), { ...b.item, from: b.from, id: b.id }].slice(-4); }
  else if (b.k === 'keys') { Y.keysIn = { plates: b.plates, from: b.from, id: b.id }; }
  else if (b.k === 'thanks') { Y.thanksIn = [...(Y.thanksIn || []), { from: b.from, stars: b.stars | 0, st: b.st || null }].slice(-6); Y.thanks = (Y.thanks | 0) + 1; }
  else if (b.k === 'piece') { Y.pieces = { ...(Y.pieces || {}), [b.ring]: { s: b.s, from: b.from } }; }
  if (opt.week) { const w = Y.week; if (w && !w.plaques.includes(b.from.sym)) w.plaques.push(b.from.sym); }
  return { ok: true, b };
}
/** make a bundle from this child (it is remembered as sent, so it cannot be opened back into the same save) */
export function make(Y, k, data = {}, seed) {
  const b = { v: VER, k, id: newId(seed), from: { nick: Y.nick || NICKS[0], sym: Y.sym || SYMBOLS[0] }, ...data };
  const v = validate(b); if (!v.ok) return { ok: false, why: v.why };
  Y.sent = [...(Y.sent || []), b.id].slice(-200);
  return { ok: true, code: encode(v.b), b: v.b };
}
