/* ── b141 ── base141/icons.js — the menu's own pictures (inline SVG, drawn by us; no Supercell asset). */
import * as C from './catalog.js';
const S = (b, vb = '0 0 40 40', cls = 'b41-ico') => `<svg class="${cls}" viewBox="${vb}" aria-hidden="true">${b}</svg>`;
const K = 'stroke="#141026" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"';
export const ICO = {
  dinar: S(`<circle cx="20" cy="20" r="15" fill="#FFCF33" ${K}/><circle cx="20" cy="20" r="10" fill="none" stroke="#C98A10" stroke-width="2"/><circle cx="20" cy="22" r="5.4" fill="#A86A00"/><path d="M16.4 18.4l.6-5 2 2.2 1-3.2 1 3.2 2-2.2.6 5z" fill="#A86A00"/>`),
  seal: S(`<path d="M20 4l4 5 6-1 1 6 5 4-3 5 3 5-5 4-1 6-6-1-4 5-4-5-6 1-1-6-5-4 3-5-3-5 5-4 1-6 6 1z" fill="#C2362E" ${K}/><circle cx="20" cy="20" r="7" fill="#E8574A" stroke="#7A1A14" stroke-width="2"/><path d="M16.5 20l2.5 2.5 4.5-5" fill="none" stroke="#FFE9C0" stroke-width="2.4" stroke-linecap="round"/>`),
  shop: S(`<path d="M6 15l3-8h22l3 8z" fill="#FF6B5A" ${K}/><rect x="8" y="15" width="24" height="18" rx="2" fill="#FFF2D6" ${K}/><rect x="16" y="22" width="8" height="11" fill="#7BB7FF" ${K}/>`),
  osef: S(`<rect x="7" y="7" width="12" height="12" rx="3" fill="#7BD3FF" ${K}/><rect x="21" y="7" width="12" height="12" rx="3" fill="#FFCF33" ${K}/><rect x="7" y="21" width="12" height="12" rx="3" fill="#C98BFF" ${K}/><rect x="21" y="21" width="12" height="12" rx="3" fill="#7EE07A" ${K}/>`),
  missions: S(`<rect x="8" y="5" width="24" height="30" rx="3" fill="#FFF2D6" ${K}/><path d="M13 14l2 2 4-4M13 22l2 2 4-4" fill="none" stroke="#2FA544" stroke-width="2.6" stroke-linecap="round"/><path d="M22 14h6M22 22h6M13 29h15" stroke="#141026" stroke-width="2.2" stroke-linecap="round"/>`),
  news: S(`<rect x="5" y="9" width="30" height="22" rx="3" fill="#FFF2D6" ${K}/><path d="M10 15h20M10 20h20M10 25h12" stroke="#141026" stroke-width="2.2" stroke-linecap="round"/><circle cx="31" cy="9" r="5" fill="#E8503A" ${K}/>`),
  team: S(`<circle cx="14" cy="15" r="6" fill="#FFD9A8" ${K}/><circle cx="27" cy="15" r="6" fill="#FFD9A8" ${K}/><path d="M4 33c1-7 5-10 10-10s9 3 10 10zM17 33c1-7 5-10 10-10s9 3 10 10z" fill="#7BB7FF" ${K}/>`),
  kamut: S(`<rect x="6" y="6" width="28" height="28" rx="3" fill="#FFF2D6" ${K}/><path d="M6 14h28M6 22h28M17 6v28" stroke="#141026" stroke-width="2"/><rect x="19" y="24" width="13" height="8" fill="#7EE07A"/>`),
  menu: S(`<path d="M9 12h22M9 20h22M9 28h22" stroke="#141026" stroke-width="4" stroke-linecap="round"/>`),
  home: S(`<path d="M5 20L20 7l15 13" fill="none" ${K} stroke-width="3.4"/><path d="M9 18v15h22V18" fill="#FFF2D6" ${K}/><rect x="17" y="24" width="6" height="9" fill="#C98A10" ${K}/>`),
  lock: S(`<rect x="9" y="17" width="22" height="17" rx="3" fill="#FFCF33" ${K}/><path d="M13 17v-4a7 7 0 0114 0v4" fill="none" ${K} stroke-width="3.4"/><circle cx="20" cy="25" r="2.6" fill="#141026"/>`, '0 0 40 40', 'lock'),
  lockS: S(`<rect x="9" y="17" width="22" height="17" rx="3" fill="#9AA6C6" ${K}/><path d="M13 17v-4a7 7 0 0114 0v4" fill="none" ${K} stroke-width="3.4"/>`, '0 0 40 40', 'b41-lk'),
  back: S(`<path d="M24 8L12 20l12 12" fill="none" stroke="#141026" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`),
  trophy: S(`<path d="M12 6h16v8a8 8 0 01-16 0z" fill="#FFCF33" ${K}/><path d="M12 9H6c0 6 3 8 6 8M28 9h6c0 6-3 8-6 8" fill="none" ${K}/><rect x="15" y="28" width="10" height="6" fill="#C98A10" ${K}/><path d="M20 22v6" ${K}/>`),
  gear: S(`<circle cx="20" cy="20" r="9" fill="#C9D3EE" ${K}/><circle cx="20" cy="20" r="3.5" fill="#141026"/>`),
  stone: S(`<path d="M7 26l4-12 13-4 9 8-3 12-15 2z" fill="#D9CDB4" ${K}/>`),
};
/** a collection item's picture (a look: the face in its colours; a tool: its shape; a garment: its slot; a badge: its kind) */
export function pic(it) {
  if (!it) return '';
  const P = (b) => `<svg class="pic" viewBox="0 0 60 60" aria-hidden="true">${b}</svg>`;
  if (it.kind === 'look') {
    const hair = it.style === 'curls' || it.style === 'peotCurl' ? [12, 18, 24, 30, 36, 42, 48].map((x, i) => `<circle cx="${x}" cy="${15 + (i % 2) * 3}" r="6" fill="${it.hair}"/>`).join('')
      : it.style === 'volume' ? `<ellipse cx="30" cy="16" rx="22" ry="11" fill="${it.hair}"/>` : `<path d="M12 26c0-14 36-14 36 0c-6-5-30-5-36 0z" fill="${it.hair}"/>`;
    const peot = it.style === 'peot' || it.style === 'peotCurl' ? `<path d="M13 28v12M47 28v12" stroke="${it.hair}" stroke-width="4" stroke-linecap="round"/>` : '';
    const beard = it.style === 'beard' ? `<path d="M16 38c4 10 24 10 28 0" fill="none" stroke="${it.hair}" stroke-width="5" stroke-linecap="round"/>` : '';
    return P(`<rect x="14" y="16" width="32" height="30" rx="12" fill="${it.skin}" ${K}/>${hair}${peot}${beard}<circle cx="24" cy="31" r="2.6" fill="#141026"/><circle cx="36" cy="31" r="2.6" fill="#141026"/><path d="M25 39q5 3 10 0" fill="none" stroke="#141026" stroke-width="2" stroke-linecap="round"/>`);
  }
  if (it.kind === 'tool') {
    const W = '#B08A5A', D = 'stroke="#141026" stroke-width="2.4" stroke-linejoin="round"';
    const sh = {
      mallet: `<rect x="27" y="22" width="6" height="32" rx="2" fill="${W}" ${D}/><rect x="16" y="8" width="28" height="15" rx="4" fill="${W}" ${D}/><path d="M8 48l8-6 2 4z" fill="#8A6040" ${D}/>`,
      reed: `<rect x="28" y="4" width="5" height="52" fill="${W}" ${D}/><circle cx="20" cy="40" r="8" fill="none" stroke="#DCD3BE" stroke-width="4"/>`,
      compass: `<path d="M30 8L18 52M30 8l12 44" stroke="${W}" stroke-width="5" stroke-linecap="round"/><circle cx="30" cy="9" r="4" fill="#8A6040" ${D}/>`,
      stylus: `<rect x="10" y="14" width="30" height="34" rx="3" fill="#C9A26A" ${D}/><path d="M44 6L34 40" stroke="#F1ECDF" stroke-width="5" stroke-linecap="round"/>`,
      cubit: `<rect x="25" y="4" width="10" height="52" rx="2" fill="${W}" ${D}/><path d="M25 14h6M25 24h6M25 34h6M25 44h6" stroke="#141026" stroke-width="2"/>`,
      winch: `<rect x="10" y="24" width="40" height="8" rx="3" fill="${W}" ${D}/><circle cx="30" cy="28" r="12" fill="none" stroke="${W}" stroke-width="6"/><path d="M48 28v20" stroke="${W}" stroke-width="5" stroke-linecap="round"/>`,
      plumb: `<rect x="18" y="6" width="24" height="7" fill="${W}" ${D}/><path d="M30 13v26" stroke="#DCD3BE" stroke-width="2.4"/><path d="M22 40h16l-8 14z" fill="#8A8F99" ${D}/>`,
      basket: `<path d="M10 24h40l-6 26H16z" fill="#C9A26A" ${D}/><path d="M14 30h32M16 38h28" stroke="#8A6040" stroke-width="2"/><path d="M16 24c0-16 28-16 28 0" fill="none" stroke="${W}" stroke-width="4"/>`,
    }[it.shape] || '';
    return P(sh);
  }
  if (it.kind === 'wear') {
    const L = '#8A6040', Cl = '#EDE6D4', D = 'stroke="#141026" stroke-width="2.4" stroke-linejoin="round"';
    const sh = {
      back: `<rect x="20" y="8" width="20" height="44" rx="8" fill="${L}" ${D}/><rect x="20" y="8" width="20" height="8" rx="4" fill="#B08A5A" ${D}/>`,
      arms: `<path d="M8 18h18v24H8zM34 18h18v24H34z" fill="${Cl}" ${D}/><path d="M8 28h18M34 28h18" stroke="${L}" stroke-width="3"/>`,
      hip: `<rect x="14" y="12" width="32" height="38" rx="4" fill="#B08A5A" ${D}/><rect x="18" y="18" width="24" height="10" fill="#E6C77A"/>`,
      waist: `<rect x="6" y="24" width="48" height="12" rx="5" fill="${it.excel ? '#7A4A26' : '#B89A6A'}" ${D}/><rect x="25" y="22" width="10" height="16" rx="2" fill="${it.excel ? '#E2B33E' : '#8A6040'}" ${D}/>`,
      apron: `<path d="M18 8h24l6 44H12z" fill="${L}" ${D}/><path d="M14 10h32" stroke="#141026" stroke-width="3"/>`,
      hands: `<path d="M12 50V26c0-4 6-4 6 0v-8c0-4 6-4 6 0v4c0-4 6-4 6 0v26z" fill="${L}" ${D}/><path d="M32 50V26c0-4 6-4 6 0v-8c0-4 6-4 6 0v4c0-4 6-4 6 0v26z" fill="${L}" ${D}/>`,
      head: it.excel ? `<rect x="14" y="16" width="32" height="26" rx="6" fill="#F4EFE2" ${D}/><path d="M14 34h32" stroke="#E2B33E" stroke-width="4"/>` : `<path d="M10 34c0-22 40-22 40 0z" fill="${Cl}" ${D}/><path d="M44 30l8 18-12-6z" fill="${Cl}" ${D}/>`,
      feet: `<path d="M10 44h18l2-30h-6zM32 44h18l-2-30h-6z" fill="${L}" ${D}/><path d="M12 30h16M34 30h16" stroke="#141026" stroke-width="2.4"/>`,
      body: `<path d="M18 8h24l8 10-6 4v30H16V22l-6-4z" fill="#FBF9F3" ${D}/><path d="M24 8l6 8 6-8" fill="none" stroke="#E2B33E" stroke-width="2.6"/>`,
    }[it.slot] || '';
    return P(sh);
  }
  const R = C.RARITY[it.rarity] || C.RARITY.yachad;
  if (it.kind === 'title') return P(`<path d="M8 20h44v20H8z" fill="#FFF2D6" stroke="#141026" stroke-width="2.4"/><path d="M8 20l-4 10 4 10M52 20l4 10-4 10" fill="none" stroke="#141026" stroke-width="2.4"/><path d="M16 30h28" stroke="${R.c}" stroke-width="4" stroke-linecap="round"/>`);
  if (it.kind === 'mark') {   // the games hall's keepsakes (build 142)
    if (it.m === 'color') return P(`<circle cx="30" cy="30" r="19" fill="${R.c}" stroke="#141026" stroke-width="2.6"/><path d="M18 30a12 12 0 0 1 24 0z" fill="#FFF2D6" opacity=".6"/>`);
    if (it.m === 'card') return P(`<rect x="15" y="8" width="30" height="44" rx="5" fill="#FFF2D6" stroke="#141026" stroke-width="2.6"/><path d="M30 20l3.5 7 7.5 1-5.5 5 1.5 7.5-7-4-7 4 1.5-7.5-5.5-5 7.5-1z" fill="${R.c}"/>`);
    if (it.m === 'garb') return P(`<path d="M20 10h20l10 8-6 8-4-3v27H20V23l-4 3-6-8z" fill="${it.c || '#fff'}" stroke="#141026" stroke-width="2.6" stroke-linejoin="round"/><path d="M26 10q4 6 8 0" fill="none" stroke="#141026" stroke-width="2"/>`);
    if (it.m === 'symbol') return P(`<path d="M30 8l19 11v22L30 52 11 41V19z" fill="${R.c}" stroke="#141026" stroke-width="2.6"/><circle cx="30" cy="30" r="7" fill="#FFF2D6"/>`);
  }
  if (it.kind === 'pin') return P(`<circle cx="30" cy="30" r="20" fill="${R.c}" stroke="#141026" stroke-width="2.6"/><path d="M30 18l4 8 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1z" fill="#FFF2D6"/>`);
  return P(`<rect x="8" y="8" width="44" height="44" rx="10" fill="none" stroke="${R.c}" stroke-width="7"/><rect x="8" y="8" width="44" height="44" rx="10" fill="none" stroke="#141026" stroke-width="2"/>`);
}
