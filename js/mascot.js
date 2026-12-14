/* Desenha o avatar em SVG: uma silhueta com a chama no peito.
 * stage 0 = só a chama; 1..4 = a figura ganha forma (criança, adolescente, adulto, sabedoria).
 * acc = acessórios ganhos como selos (mochila, óculos, capelo...). */
(function (root) {
  'use strict';

  const INK = '#14161f';
  let counter = 0;

  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));

  function hexToRgb(hex) {
    let h = hex.replace('#', '');
    if (h.length === 3) h = h.split('').map((c) => c + c).join('');
    const n = parseInt(h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function mix(hex, other, t) {
    const a = hexToRgb(hex);
    const b = hexToRgb(other);
    return (
      '#' +
      a
        .map((v, i) => Math.round(clamp(v + (b[i] - v) * t, 0, 255)).toString(16).padStart(2, '0'))
        .join('')
    );
  }
  const lighten = (hex, t) => mix(hex, '#ffffff', t);
  const darken = (hex, t) => mix(hex, '#000000', t);

  // sw = meia largura dos ombros, top = topo do tronco, hr/hy = raio e centro da cabeça
  const FIG = {
    1: { sw: 42, top: 192, hr: 31, hy: 154, nw: 17, r: 22, glyph: 0.36 },
    2: { sw: 50, top: 174, hr: 30, hy: 137, nw: 18, r: 28, glyph: 0.42 },
    3: { sw: 60, top: 162, hr: 29, hy: 126, nw: 19, r: 34, glyph: 0.48 },
    4: { sw: 68, top: 156, hr: 29, hy: 118, nw: 20, r: 38, glyph: 0.55 }
  };
  const BASE = 238;
  const FRAME = [[88, 160], [100, 150], [82, 168], [64, 186], [42, 208]];

  const STAR = 'M0 -7 L1.8 -1.8 L7 0 L1.8 1.8 L0 7 L-1.8 1.8 L-7 0 L-1.8 -1.8 Z';
  // chama: base em (0,0), ponta em (0,-65)
  const FLAME =
    'M0 0 C-17 0 -25 -14 -22 -27 C-20 -37 -11 -42 -9 -53 C-8 -58 -4 -61 -1 -65 ' +
    'C3 -57 15 -51 21 -37 C27 -23 22 0 0 0 Z';

  function geom(stage) {
    const f = FIG[stage];
    return Object.assign({ cx: 120, base: BASE, th: BASE - f.top }, f);
  }

  function flameGlyph(x, y, s, id) {
    return `<g transform="translate(${x} ${y}) scale(${s})"><g class="m-flicker">
      <path d="${FLAME}" fill="url(#${id}-f)"/>
      <path d="${FLAME}" transform="translate(0 -3) scale(.55)" fill="#fff0c4" opacity=".92"/>
    </g></g>`;
  }

  /* ---------- acessórios (selos que aparecem no avatar) ---------- */

  function backpack(g) {
    const x = g.cx + g.sw - 14;
    return `<rect x="${x}" y="${g.top + 12}" width="28" height="${g.th * 0.6}" rx="9" fill="#a8742f" stroke="#5e3f14" stroke-width="2"/>
      <rect x="${x + 9}" y="${g.top + 12 + g.th * 0.3}" width="14" height="10" rx="3" fill="#8a5c22" stroke="#5e3f14" stroke-width="1.5"/>`;
  }

  function strap(g) {
    return `<path d="M${g.cx + g.sw * 0.5} ${g.top + 2} L${g.cx + g.sw * 0.64} ${g.base - 2}" fill="none"
      stroke="#8a5c22" stroke-width="6" stroke-linecap="round"/>`;
  }

  function glasses(g) {
    const r = g.hr * 0.3;
    const dx = g.hr * 0.42;
    const y = g.hy + g.hr * 0.05;
    return `<g fill="rgba(255,255,255,.14)" stroke="${INK}" stroke-width="2.4" stroke-linecap="round">
      <circle cx="${g.cx - dx}" cy="${y}" r="${r}"/><circle cx="${g.cx + dx}" cy="${y}" r="${r}"/>
      <path d="M${g.cx - dx + r} ${y} L${g.cx + dx - r} ${y}" fill="none"/>
      <path d="M${g.cx - dx - r} ${y} L${g.cx - g.hr + 1} ${y - 2}" fill="none"/>
      <path d="M${g.cx + dx + r} ${y} L${g.cx + g.hr - 1} ${y - 2}" fill="none"/>
    </g>`;
  }

  function gradCap(g) {
    const w = g.hr;
    return `<g transform="translate(${g.cx} ${g.hy - g.hr + 3}) rotate(-6)" stroke="rgba(255,255,255,.28)" stroke-width="1.5" stroke-linejoin="round">
      <path d="M${-w * 0.8} 2 L${-w * 0.8} 12 Q0 22 ${w * 0.8} 12 L${w * 0.8} 2 Z" fill="#242838"/>
      <path d="M${-w * 1.35} 0 L0 ${-w * 0.5} L${w * 1.35} 0 L0 ${w * 0.5} Z" fill="#2f3446"/>
      <path d="M${w * 1.35} 0 L${w * 1.35} 15" fill="none" stroke="#e3a93b" stroke-width="2"/>
      <circle cx="${w * 1.35}" cy="17" r="2.8" fill="#e3a93b" stroke="none"/>
    </g>`;
  }

  function globe(g) {
    return `<g transform="translate(${g.cx - g.sw - 10} ${g.hy - g.hr * 0.3})"><g class="m-float">
      <circle r="13" fill="rgba(141,180,255,.14)" stroke="#8db4ff" stroke-width="1.8"/>
      <ellipse rx="5.2" ry="13" fill="none" stroke="#8db4ff" stroke-width="1.4"/>
      <path d="M-13 0H13" stroke="#8db4ff" stroke-width="1.4"/>
    </g></g>`;
  }

  function bowtie(g) {
    return `<g transform="translate(${g.cx} ${g.top + 9})" stroke="rgba(255,255,255,.35)" stroke-width="1.4" stroke-linejoin="round">
      <path d="M0 0 L-12 -7 L-12 7 Z" fill="#8a3347"/><path d="M0 0 L12 -7 L12 7 Z" fill="#8a3347"/>
      <rect x="-3" y="-3.5" width="6" height="7" rx="1.5" fill="#a64058"/>
    </g>`;
  }

  function medal(g) {
    return `<g transform="translate(${g.cx - g.sw * 0.58} ${g.top + g.th * 0.3})">
      <path d="M-5 0 L-6 11 L0 8 L6 11 L5 0 Z" fill="#3b5bdb" opacity=".9"/>
      <circle cy="13" r="6.2" fill="#e3a93b" stroke="#9a6d12" stroke-width="1.6"/>
    </g>`;
  }

  function heart(g) {
    return `<g transform="translate(${g.cx + g.hr + 28} ${g.hy - g.hr * 0.05})"><g class="m-float">
      <path d="M0 6 C-11 -2 -10 -11 -5 -11 C-2 -11 0 -9 0 -8 C0 -9 2 -11 5 -11 C10 -11 11 -2 0 6 Z"
        fill="rgba(255,107,129,.2)" stroke="#ff6b81" stroke-width="1.8" stroke-linejoin="round"/>
    </g></g>`;
  }

  function sparkles(g) {
    const spots = [
      [g.cx - g.sw - 14, g.top - 8, 1.1],
      [g.cx + g.sw + 12, g.top - 18, 0.9],
      [g.cx - g.hr - 22, g.hy - g.hr - 4, 1]
    ];
    return spots
      .map(
        (s, i) => `<g transform="translate(${s[0]} ${s[1]}) scale(${s[2]})"><path d="${STAR}" class="m-twinkle"
          style="animation-delay:${(i * 0.8).toFixed(1)}s" fill="#ffd27a"/></g>`
      )
      .join('');
  }

  /* ---------- silhueta feminina: uma sombra feita de fogo ---------- */

  const HAIR = { 1: 22, 2: 34, 3: 46, 4: 54 };
  const RIM = '#ff9a4d';

  const FW = 0.78; // ombros femininos: mais estreitos que a silhueta neutra

  const hairLock = (g, s, L) => {
    const x = (k) => (g.cx + s * k).toFixed(1);
    const sw = g.sw * FW * 1.12;
    const { hr, hy, top, nw } = g;
    return (
      `M${x(hr * 0.9)} ${hy - hr * 0.35} ` +
      `C${x(hr * 1.3)} ${hy + hr * 0.25} ${x(sw * 0.98)} ${top + 2} ${x(sw * 1.02)} ${top + L * 0.5} ` +
      `Q${x(sw * 1.05)} ${top + L * 0.82} ${x(sw * 0.88)} ${top + L} ` +
      `Q${x(sw * 0.84)} ${top + L * 0.76} ${x(sw * 0.76)} ${top + L * 0.8} ` +
      `Q${x(sw * 0.76)} ${top + L * 0.98} ${x(sw * 0.64)} ${top + L * 1.1} ` +
      `Q${x(sw * 0.56)} ${top + L * 0.78} ${x(sw * 0.5)} ${top + L * 0.5} ` +
      `C${x(sw * 0.44)} ${top + L * 0.15} ${x(nw * 0.9)} ${hy + hr} ${x(hr * 0.7)} ${hy + hr * 0.55} Z`
    );
  };

  const hairCrown = (g) => {
    const { cx, hy, hr } = g;
    return (
      `M${cx - hr * 0.98} ${hy + hr * 0.1} C${cx - hr * 1.12} ${hy - hr * 1.25} ${cx + hr * 0.2} ${hy - hr * 1.32} ${cx + hr * 0.75} ${hy - hr * 0.95} ` +
      `C${cx + hr * 1.05} ${hy - hr * 0.7} ${cx + hr * 1.0} ${hy - hr * 0.1} ${cx + hr * 0.98} ${hy + hr * 0.12} ` +
      `Q${cx + hr * 0.7} ${hy - hr * 0.55} ${cx + hr * 0.1} ${hy - hr * 0.7} ` +
      `Q${cx - hr * 0.7} ${hy - hr * 0.45} ${cx - hr * 0.98} ${hy + hr * 0.1} Z`
    );
  };

  const hairFlame = (g) => {
    const { cx, hy, hr } = g;
    const y0 = hy - hr * 0.95;
    const tip = hy - hr * 1.78;
    return (
      `M${cx - hr * 0.5} ${y0} C${cx - hr * 0.62} ${y0 - hr * 0.35} ${cx - hr * 0.15} ${y0 - hr * 0.42} ${cx + hr * 0.14} ${tip} ` +
      `C${cx + hr * 0.3} ${y0 - hr * 0.4} ${cx + hr * 0.72} ${y0 - hr * 0.2} ${cx + hr * 0.55} ${y0} Z`
    );
  };

  const womanTorso = (g) => {
    const { cx, top, base, th } = g;
    const sw = g.sw * FW;
    const nw = g.nw;
    return (
      `M${cx - nw * 0.42} ${top - 4} Q${cx - sw * 0.5} ${top - 2} ${cx - sw * 0.92} ${top + 14} ` +
      `Q${cx - sw * 1.04} ${top + 20} ${cx - sw} ${top + 30} ` +
      `C${cx - sw * 1.01} ${top + th * 0.55} ${cx - sw * 0.99} ${top + th * 0.8} ${cx - sw * 0.98} ${base - 5} ` +
      `Q${cx - sw * 0.98} ${base} ${cx - sw * 0.9} ${base} L${cx + sw * 0.9} ${base} ` +
      `Q${cx + sw * 0.98} ${base} ${cx + sw * 0.98} ${base - 5} ` +
      `C${cx + sw * 0.99} ${top + th * 0.8} ${cx + sw * 1.01} ${top + th * 0.55} ${cx + sw} ${top + 30} ` +
      `Q${cx + sw * 1.04} ${top + 20} ${cx + sw * 0.92} ${top + 14} ` +
      `Q${cx + sw * 0.5} ${top - 2} ${cx + nw * 0.42} ${top - 4} Z`
    );
  };

  function feminine(o, g, stage, id) {
    const acc = o.acc || {};
    const color = o.color;
    const tilt = o.mood === 'sleepy' ? 9 : o.mood === 'curious' ? -6 : 0;
    const core = o.mood === 'sleepy' ? 0.5 : o.mood === 'curious' ? 0.85 : 1;
    const L = HAIR[stage];
    const coreY = g.top + g.th * 0.52;
    const glyphBase = coreY + (65 * g.glyph) / 2;
    const hy = g.hy;
    const shade = `fill="url(#${id}-s)" stroke="${RIM}" stroke-opacity=".85" stroke-width="1.3" stroke-linejoin="round"`;
    const hairA = `fill="url(#${id}-h)" stroke="${RIM}" stroke-opacity=".8" stroke-width="1.2" stroke-linejoin="round"`;
    const neck = `<rect x="${g.cx - g.nw * 0.4}" y="${hy + g.hr - 8}" width="${g.nw * 0.8}" height="${g.top - hy - g.hr + 12}" ${shade}/>`;
    const headRx = g.hr * 0.86;
    const headRy = g.hr * 1.04;

    // camada de brilho: o contorno da silhueta aceso, desfocado
    const glowAttrs = `fill="none" stroke="#ff7a2a" stroke-width="4" stroke-linejoin="round"`;
    const glow =
      `<g class="m-glow" filter="url(#${id}-bl)" opacity=".7">` +
      `<path d="${womanTorso(g)}" ${glowAttrs} mask="url(#${id}-m)"/>` +
      `<path d="${hairLock(g, 1, L)}" ${glowAttrs}/><path d="${hairLock(g, -1, L)}" ${glowAttrs}/>` +
      `<g transform="rotate(${tilt} ${g.cx} ${hy + g.hr})"><ellipse cx="${g.cx}" cy="${hy}" rx="${headRx}" ry="${headRy}" ${glowAttrs}/>` +
      `<path d="${hairCrown(g)}" ${glowAttrs}/></g></g>`;

    const p = [
      `<defs>
        <linearGradient id="${id}-s" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="${darken(color, 0.78)}"/><stop offset="1" stop-color="${darken(color, 0.9)}"/>
        </linearGradient>
        <linearGradient id="${id}-h" gradientUnits="userSpaceOnUse" x1="0" y1="${hy - g.hr * 1.3}" x2="0" y2="${g.top + L * 1.1}">
          <stop offset="0" stop-color="${darken(color, 0.86)}"/><stop offset=".38" stop-color="#4a1a0d"/>
          <stop offset=".72" stop-color="#d9531a"/><stop offset="1" stop-color="#ffc260"/>
        </linearGradient>
        <filter id="${id}-bl" x="-25%" y="-25%" width="150%" height="150%"><feGaussianBlur stdDeviation="3.2"/></filter>
        <linearGradient id="${id}-mg" gradientUnits="userSpaceOnUse" x1="0" y1="${g.top + g.th * 0.5}" x2="0" y2="${g.base + 2}">
          <stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
        </linearGradient>
        <mask id="${id}-m" maskUnits="userSpaceOnUse" x="0" y="0" width="240" height="260"><rect width="240" height="260" fill="url(#${id}-mg)"/></mask>
      </defs>`
    ];
    p.push(defs(id, color).replace(`stop-opacity=".38"`, `stop-opacity=".55"`));
    p.push(`<circle class="m-pulse" cx="${g.cx}" cy="${hy + 30}" r="${g.sw + (stage >= 4 ? 62 : 46)}" fill="url(#${id}-a)"/>`);
    p.push(`<ellipse cx="120" cy="241" rx="${g.sw + 6}" ry="5" fill="url(#${id}-e)" opacity=".75"/>`);
    if (acc.mochila) p.push(backpack(g));

    p.push('<g class="m-bob">');
    p.push(glow);
    p.push(neck);
    p.push(`<path d="${womanTorso(g)}" ${shade} mask="url(#${id}-m)"/>`);
    if (acc.mochila) p.push(strap(g));

    // a chama no peito
    p.push(`<circle class="m-core" cx="${g.cx}" cy="${coreY}" r="${g.sw * 0.7}" fill="url(#${id}-e)" opacity="${core}"/>`);
    p.push(`<g opacity="${Math.max(core, 0.6)}">${flameGlyph(g.cx, glyphBase, g.glyph, id)}</g>`);
    if (acc.gravata) p.push(bowtie(g));
    if (acc.medalha) p.push(medal(g));

    // cabelo caindo sobre os ombros e a cabeça
    p.push(`<path d="${hairLock(g, -1, L)}" ${hairA}/><path d="${hairLock(g, 1, L)}" ${hairA}/>`);
    p.push(`<g transform="rotate(${tilt} ${g.cx} ${hy + g.hr})">`);
    p.push(`<ellipse cx="${g.cx}" cy="${hy}" rx="${headRx}" ry="${headRy}" ${shade}/>`);
    p.push(`<path class="m-lick" d="${hairFlame(g)}" fill="url(#${id}-f)"/>`);
    p.push(`<path d="${hairCrown(g)}" ${hairA}/>`);
    if (acc.oculos) p.push(glasses(g).replace(INK, '#f4e6d6'));
    if (acc.capelo) p.push(gradCap(g));
    p.push('</g>');
    if (acc.globo) p.push(globe(g));
    if (acc.coracao) p.push(heart(g));
    p.push('</g>');
    if (acc.estrelas || stage >= 4) p.push(sparkles(g));
    return p.join('');
  }

  /* ---------- montagem ---------- */

  function defs(id, color) {
    return `<defs>
      <linearGradient id="${id}-b" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="${lighten(color, 0.22)}"/>
        <stop offset="1" stop-color="${darken(color, 0.22)}"/>
      </linearGradient>
      <linearGradient id="${id}-f" x1="0" y1="1" x2="0" y2="0">
        <stop offset="0" stop-color="#ff6a1a"/>
        <stop offset=".6" stop-color="#ff9d3d"/>
        <stop offset="1" stop-color="#ffd27a"/>
      </linearGradient>
      <radialGradient id="${id}-e">
        <stop offset="0" stop-color="#ffb347" stop-opacity=".85"/>
        <stop offset="1" stop-color="#ff6a1a" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="${id}-a">
        <stop offset="0" stop-color="${color}" stop-opacity=".38"/>
        <stop offset="1" stop-color="${color}" stop-opacity="0"/>
      </radialGradient>
    </defs>`;
  }

  function chama(o, id) {
    const embers = [[100, 124, 0], [142, 116, 0.9], [122, 100, 1.7]]
      .map((s) => `<circle class="m-ember" style="animation-delay:${s[2]}s" cx="${s[0]}" cy="${s[1]}" r="2.2" fill="#ffd27a"/>`)
      .join('');
    const dim = o.mood === 'sleepy' ? 0.55 : 1;
    return `${defs(id, o.color)}
      <circle class="m-pulse" cx="120" cy="180" r="92" fill="url(#${id}-a)"/>
      <ellipse cx="120" cy="240" rx="34" ry="5" fill="url(#${id}-e)" opacity=".9"/>
      <g opacity="${dim}">${embers}${flameGlyph(120, 234, 1.95, id)}</g>`;
  }

  function render(opts) {
    const o = Object.assign({ stage: 1, color: '#6c7bff', mood: 'happy', acc: {}, form: 'neutra' }, opts);
    const stage = clamp(Math.round(o.stage), 0, 4);
    const id = 'mm' + ++counter;
    const label = stage === 0 ? 'Seu avatar: a chama inicial' : 'Seu avatar na fase ' + stage + ' de 4';
    const frame = FRAME[stage];
    const wrap = (inner) =>
      `<svg class="mascot-svg" viewBox="0 ${frame[0]} 240 ${frame[1]}" role="img" aria-label="${label}"
        xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;

    if (stage === 0) return wrap(chama(o, id));

    const g = geom(stage);
    if (o.form === 'feminina') return wrap(feminine(o, g, stage, id));
    const acc = o.acc || {};
    const color = o.color;
    const edge = darken(color, 0.4);
    const tilt = o.mood === 'sleepy' ? 9 : o.mood === 'curious' ? -6 : 0;
    const core = o.mood === 'sleepy' ? 0.5 : o.mood === 'curious' ? 0.85 : 1;
    const bodyAttrs = `fill="url(#${id}-b)" stroke="${edge}" stroke-opacity=".55" stroke-width="1.5" stroke-linejoin="round"`;
    const r = g.r;
    const torso =
      `M${g.cx - g.sw} ${g.base - 8} L${g.cx - g.sw} ${g.top + r} Q${g.cx - g.sw} ${g.top} ${g.cx - g.sw + r} ${g.top} ` +
      `L${g.cx + g.sw - r} ${g.top} Q${g.cx + g.sw} ${g.top} ${g.cx + g.sw} ${g.top + r} L${g.cx + g.sw} ${g.base - 8} ` +
      `Q${g.cx + g.sw} ${g.base} ${g.cx + g.sw - 8} ${g.base} L${g.cx - g.sw + 8} ${g.base} Q${g.cx - g.sw} ${g.base} ${g.cx - g.sw} ${g.base - 8} Z`;
    const coreY = g.top + g.th * 0.52;
    const glyphBase = coreY + (65 * g.glyph) / 2;
    const p = [defs(id, color)];

    if (stage >= 4) p.push(`<circle class="m-pulse" cx="${g.cx}" cy="${g.hy + 30}" r="${g.sw + 62}" fill="url(#${id}-a)"/>`);
    p.push(`<ellipse cx="120" cy="241" rx="${g.sw + 14}" ry="4.5" fill="${INK}" opacity=".16"/>`);
    if (acc.mochila) p.push(backpack(g));

    p.push('<g class="m-bob">');
    // pescoço, tronco e cabeça
    p.push(`<rect x="${g.cx - g.nw / 2}" y="${g.hy + g.hr - 8}" width="${g.nw}" height="${g.top - g.hy - g.hr + 14}" ${bodyAttrs}/>`);
    p.push(`<path d="${torso}" ${bodyAttrs}/>`);
    if (acc.mochila) p.push(strap(g));

    // a chama no peito
    p.push(`<circle class="m-core" cx="${g.cx}" cy="${coreY}" r="${g.sw * 0.82}" fill="url(#${id}-e)" opacity="${core}"/>`);
    p.push(`<g opacity="${Math.max(core, 0.6)}">${flameGlyph(g.cx, glyphBase, g.glyph, id)}</g>`);

    if (acc.gravata) p.push(bowtie(g));
    if (acc.medalha) p.push(medal(g));

    // cabeça (inclina conforme o humor)
    p.push(`<g transform="rotate(${tilt} ${g.cx} ${g.hy + g.hr})">`);
    p.push(`<circle cx="${g.cx}" cy="${g.hy}" r="${g.hr}" ${bodyAttrs}/>`);
    p.push(`<ellipse cx="${g.cx - g.hr * 0.35}" cy="${g.hy - g.hr * 0.4}" rx="${g.hr * 0.38}" ry="${g.hr * 0.22}"
      fill="#fff" opacity=".14" transform="rotate(-24 ${g.cx - g.hr * 0.35} ${g.hy - g.hr * 0.4})"/>`);
    if (acc.oculos) p.push(glasses(g));
    if (acc.capelo) p.push(gradCap(g));
    p.push('</g>');

    if (stage >= 4) {
      p.push(`<ellipse cx="${g.cx}" cy="${g.hy - g.hr - 16}" rx="20" ry="5.5" fill="none" stroke="#ffd27a" stroke-width="2" opacity=".9"/>`);
    }
    if (acc.globo) p.push(globe(g));
    if (acc.coracao) p.push(heart(g));
    p.push('</g>');

    if (acc.estrelas || stage >= 4) p.push(sparkles(g));
    return wrap(p.join(''));
  }

  const api = { render, lighten, darken };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Mascot = api;
})(typeof window !== 'undefined' ? window : globalThis);
