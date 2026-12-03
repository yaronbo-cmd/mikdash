/* ── m147 ── bodek/loupe.js — the magnifying glass (Papers, Please's zoom on a detail): a drawn close-up of the part the child
 * inspected, healthy or with the flaw the finding names. Inline SVG, 200×200, warm illustration colours (an illustration, not a
 * reconstruction: the words of the finding are what counts, and they come from the book's sources).
 * ──────────────────────────────────────────────────────────────────────────── */
const W = (body) => `<svg viewBox="0 0 200 200" width="100%" height="100%" aria-hidden="true"><defs>
<radialGradient id="lpbg" cx="50%" cy="45%" r="60%"><stop offset="0" stop-color="#FFF8E8"/><stop offset="1" stop-color="#E9D6AE"/></radialGradient>
<linearGradient id="lpw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FBF6EA"/><stop offset="1" stop-color="#D9CBB0"/></linearGradient>
<linearGradient id="lph" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6B5440"/><stop offset="1" stop-color="#2E241B"/></linearGradient></defs>
<circle cx="100" cy="100" r="98" fill="url(#lpbg)"/>${body}</svg>`;
const RED = '#C8321E';
export function loupeSvg(check, c, flaw) {
  const kind = c.kind, bird = kind === 'dove' || kind === 'turtledove';
  const wool = kind === 'goat' ? '#2B2622' : kind === 'bull' || kind === 'calf' ? '#9A5A2E' : '#F2EADB';
  switch (check) {
    case 'ozen': {
      const hole = flaw === 'ozen_nikva' ? `<circle cx="112" cy="92" r="7" fill="#3A2A20"/><circle cx="112" cy="92" r="12" fill="none" stroke="${RED}" stroke-width="3" stroke-dasharray="4 3"/>` : '';
      const crack = flaw === 'ozen_sduka' ? `<path d="M70 70 L88 92 L80 104 L96 122" fill="none" stroke="#3A2A20" stroke-width="4" stroke-linecap="round"/><path d="M62 60 L104 130" stroke="${RED}" stroke-width="2" stroke-dasharray="5 4"/>` : '';
      return W(`<path d="M40 150 C40 80 90 40 150 34 C160 70 140 130 70 162 Z" fill="${wool}" stroke="#6A5440" stroke-width="3"/>
        <path d="M60 140 C64 96 100 64 140 52 C140 86 120 122 78 146 Z" fill="#E8B9A0" opacity=".85"/>${hole}${crack}`);
    }
    case 'ayin': {
      const cloud = flaw === 'ayin_tvalul' ? `<ellipse cx="104" cy="98" rx="16" ry="12" fill="#F4F4F0" opacity=".92"/><circle cx="104" cy="98" r="26" fill="none" stroke="${RED}" stroke-width="3" stroke-dasharray="4 3"/>` : '';
      const ris = flaw === 'ayin_ris' ? `<path d="M64 74 L70 66 M78 70 L80 60 M120 66 L124 58" stroke="#2A2018" stroke-width="3"/><path d="M92 62 L98 70 L104 62" stroke="${RED}" stroke-width="3" fill="none"/>` : `<path d="M64 74 L70 66 M78 70 L80 60 M92 66 L94 56 M106 66 L108 56 M120 66 L124 58" stroke="#2A2018" stroke-width="3"/>`;
      return W(`<rect x="20" y="20" width="160" height="160" rx="80" fill="${wool}" opacity=".9"/><path d="M50 100 Q100 52 150 100 Q100 140 50 100 Z" fill="#FFF8EC" stroke="#4A3A2C" stroke-width="3"/>
        <circle cx="100" cy="98" r="24" fill="#4A2E18"/><circle cx="100" cy="98" r="12" fill="#0E0A08"/><circle cx="92" cy="90" r="5" fill="#fff"/>${cloud}${ris}`);
    }
    case 'chotem': {
      const hole = flaw === 'chotem_nikav' ? `<circle cx="120" cy="80" r="6" fill="#2A1A14"/><circle cx="120" cy="80" r="13" fill="none" stroke="${RED}" stroke-width="3" stroke-dasharray="4 3"/>` : '';
      const lip = flaw === 'safa_sduka' ? `<path d="M100 132 L96 148 L104 160" stroke="#2A1A14" stroke-width="4" fill="none"/><circle cx="100" cy="146" r="18" fill="none" stroke="${RED}" stroke-width="3" stroke-dasharray="4 3"/>` : '';
      return W(`<path d="M30 60 C80 30 150 40 176 90 C180 130 150 170 100 170 C60 170 34 140 30 60 Z" fill="${wool}" stroke="#6A5440" stroke-width="3"/>
        <ellipse cx="110" cy="100" rx="50" ry="36" fill="#D9A896"/><ellipse cx="94" cy="96" rx="8" ry="11" fill="#3A2420"/><ellipse cx="128" cy="96" rx="8" ry="11" fill="#3A2420"/>
        <path d="M70 130 Q110 146 150 130" stroke="#5A3A30" stroke-width="4" fill="none"/>${hole}${lip}`);
    }
    case 'zanav': {
      if (flaw === 'zanav_mefutzal') return W(`<rect x="10" y="40" width="80" height="120" rx="30" fill="${wool}"/><path d="M80 90 C120 100 130 130 128 160" stroke="${wool}" stroke-width="22" fill="none" stroke-linecap="round"/>
        <path d="M128 150 L112 184 M128 150 L146 184" stroke="${wool}" stroke-width="12" stroke-linecap="round"/><path d="M128 148 L128 176" stroke="#3A2A20" stroke-width="3"/><circle cx="128" cy="168" r="26" fill="none" stroke="${RED}" stroke-width="3" stroke-dasharray="4 3"/>`);
      if (flaw === 'egel_zanav_katzar') return W(`<rect x="10" y="30" width="90" height="140" rx="30" fill="${wool}"/><path d="M96 70 C120 80 126 100 124 116" stroke="${wool}" stroke-width="14" fill="none" stroke-linecap="round"/>
        <path d="M150 60 L150 190" stroke="${wool}" stroke-width="22" stroke-linecap="round"/><circle cx="150" cy="140" r="12" fill="none" stroke="#6A5440" stroke-width="3"/><text x="150" y="176" font-size="13" text-anchor="middle" fill="#4A3A2C" font-family="Heebo,sans-serif">ערקוב</text>
        <path d="M124 116 L150 140" stroke="#C49A30" stroke-width="2" stroke-dasharray="4 4"/>`);
      return W(`<rect x="10" y="40" width="80" height="120" rx="30" fill="${wool}"/><path d="M80 90 C120 100 130 130 128 178" stroke="${wool}" stroke-width="22" fill="none" stroke-linecap="round"/>`);
    }
    case 'regel': case 'shalem': {
      if (bird) {
        const dry = flaw === 'knaf_yvesha';
        return W(`<ellipse cx="100" cy="110" rx="58" ry="42" fill="${kind === 'dove' ? '#B8BDC6' : '#C9A985'}"/><path d="M60 100 C30 70 30 140 70 140 Z" fill="${dry ? '#8A7A68' : '#9EA4AE'}" ${dry ? 'stroke="#5A4A3A" stroke-width="3" stroke-dasharray="3 3"' : ''}/>
          <path d="M140 100 C170 70 170 140 130 140 Z" fill="#9EA4AE"/><circle cx="146" cy="78" r="16" fill="${kind === 'dove' ? '#B8BDC6' : '#C9A985'}"/><path d="M160 78 L174 82 L160 86 Z" fill="#C06A50"/>
          ${dry ? `<circle cx="52" cy="112" r="34" fill="none" stroke="${RED}" stroke-width="3" stroke-dasharray="4 3"/>` : ''}`);
      }
      const hoofSplit = flaw !== 'regel_kluta';
      const broken = flaw === 'regel_shvura' || flaw === 'shvura_l1';
      return W(`<path d="M80 10 L120 10 L116 110 L122 160 L78 160 L84 110 Z" fill="${wool}" stroke="#6A5440" stroke-width="3"/>
        ${broken ? `<path d="M76 92 L92 84 L104 96 L124 86" stroke="#3A2A20" stroke-width="4" fill="none"/><circle cx="100" cy="90" r="30" fill="none" stroke="${RED}" stroke-width="3" stroke-dasharray="4 3"/>` : ''}
        ${hoofSplit ? `<path d="M74 160 L98 160 L96 186 L70 186 Z M102 160 L126 160 L130 186 L104 186 Z" fill="#2E241B"/>` : `<path d="M72 160 L128 160 L132 186 L68 186 Z" fill="#2E241B"/><circle cx="100" cy="172" r="26" fill="none" stroke="${RED}" stroke-width="3" stroke-dasharray="4 3"/>`}`);
    }
    case 'or': {
      const spots = flaw ? `<g fill="#B0453A" opacity=".85"><circle cx="80" cy="90" r="9"/><circle cx="104" cy="80" r="6"/><circle cx="96" cy="108" r="11"/><circle cx="122" cy="100" r="7"/><circle cx="112" cy="124" r="5"/></g><circle cx="100" cy="100" r="42" fill="none" stroke="${RED}" stroke-width="3" stroke-dasharray="4 3"/>` : '';
      return W(`<rect x="20" y="20" width="160" height="160" rx="80" fill="${wool}"/><g stroke="#00000018" stroke-width="3" fill="none"><path d="M40 70 q10 -8 20 0 t20 0 t20 0 t20 0 t20 0"/><path d="M40 100 q10 -8 20 0 t20 0 t20 0 t20 0 t20 0"/><path d="M40 130 q10 -8 20 0 t20 0 t20 0 t20 0 t20 0"/></g>${spots}`);
    }
    case 'keren': {
      const cut = flaw === 'keren_chatucha';
      return W(`<path d="M40 190 C40 120 160 120 160 190 Z" fill="${wool}"/>
        ${cut ? `<path d="M76 130 L70 116 L86 112 Z M124 130 L130 116 L114 112 Z" fill="#8A7A60"/><circle cx="100" cy="118" r="40" fill="none" stroke="${RED}" stroke-width="3" stroke-dasharray="4 3"/>`
          : `<path d="M78 130 C50 100 40 60 70 40 C66 70 80 96 92 124 Z" fill="#C9B590" stroke="#7A6A50" stroke-width="2"/><path d="M122 130 C150 100 160 60 130 40 C134 70 120 96 108 124 Z" fill="#C9B590" stroke="#7A6A50" stroke-width="2"/>`}`);
    }
    case 'zachar': return W(`<text x="100" y="126" font-size="68" text-anchor="middle" font-family="Heebo,sans-serif" font-weight="900" fill="#5A4430">${c.male ? 'זכר' : 'נקבה'}</text>`);
    case 'gil': return W(`<path d="M70 40 L130 40" stroke="#7A5A30" stroke-width="4"/><path d="M100 40 L100 64" stroke="#7A5A30" stroke-width="3"/>
        <rect x="46" y="64" width="108" height="96" rx="12" fill="#C99A5A" stroke="#7A5A30" stroke-width="4"/><circle cx="100" cy="76" r="5" fill="#7A5A30"/>
        <text x="100" y="112" font-size="16" text-anchor="middle" font-family="Heebo,sans-serif" font-weight="800" fill="#3A2410">תג הרועה</text>
        <text x="100" y="140" font-size="15" text-anchor="middle" font-family="Heebo,sans-serif" font-weight="700" fill="#3A2410">${c.ageHe}</text>`);
    default: {
      const sp = { lamb: 'כבשים', ram: 'כבשים', goat: 'עזים', bull: 'בקר', calf: 'בקר', dove: 'בני יונה', turtledove: 'תורים' }[kind];
      return W(`<text x="100" y="118" font-size="40" text-anchor="middle" font-family="Heebo,sans-serif" font-weight="900" fill="#5A4430">${sp}</text>`);
    }
  }
}
