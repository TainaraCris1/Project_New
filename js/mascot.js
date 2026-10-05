/* Desenha o avatar em SVG.
 * stage 0 = a chama; 1..4 = a chama vira um corpo que cresce (e mantém a chama na cabeça).
 * acc = acessórios ganhos como selos (mochila, óculos, capelo...). */
(function (root) {
  'use strict';

  const INK = '#2a2540';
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

  const BLOB = {
    1: { rx: 50, ry: 46, eye: 12, flame: 0.62 },
    2: { rx: 55, ry: 62, eye: 11, flame: 0.7 },
    3: { rx: 60, ry: 74, eye: 10, flame: 0.78 },
    4: { rx: 62, ry: 80, eye: 10, flame: 0.88 }
  };

  function geom(stage) {
    const b = BLOB[stage];
    const cx = 120;
    const cy = 236 - b.ry;
    return {
      cx, cy, rx: b.rx, ry: b.ry, top: cy - b.ry, eyeR: b.eye, flame: b.flame,
      eyeY: cy - b.ry * 0.08,
      eyeDx: b.rx * 0.4,
      mouthY: cy + b.ry * 0.24,
      bowY: cy + b.ry * 0.52
    };
  }

  const STAR = 'M0 -8 L2 -2 L8 0 L2 2 L0 8 L-2 2 L-8 0 L-2 -2 Z';
  // chama: base em (0,0), ponta em (0,-64)
  const FLAME =
    'M0 0 C-17 0 -25 -14 -22 -27 C-20 -37 -11 -42 -9 -53 C-8 -58 -4 -61 -1 -65 ' +
    'C3 -57 15 -51 21 -37 C27 -23 22 0 0 0 Z';

  function flame(x, y, s, extra) {
    return `<g transform="translate(${x} ${y}) scale(${s})"><g class="m-flicker ${extra || ''}">
      <path d="${FLAME}" fill="#ff8a1f" stroke="#d9540c" stroke-width="${2.6 / s > 4 ? 4 : 2.6 / s}" stroke-linejoin="round"/>
      <path d="${FLAME}" transform="translate(0 -3) scale(.6)" fill="#ffd54a"/>
      <path d="${FLAME}" transform="translate(0 -4) scale(.3)" fill="#fff4b8"/>
    </g></g>`;
  }

  function eyes(g, mood) {
    const { cx, eyeY: y, eyeDx: dx, eyeR: r } = g;
    if (mood === 'sleepy') {
      return [-1, 1]
        .map((s) => {
          const x = cx + s * dx;
          return `<path d="M${x - r} ${y} Q${x} ${y + r * 1.1} ${x + r} ${y}" fill="none"
                  stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>`;
        })
        .join('');
    }
    const look = mood === 'curious' ? [2.5, -2.5] : [1, 1];
    return [-1, 1]
      .map((s) => {
        const x = cx + s * dx;
        return `<g class="m-eye">
          <circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="${INK}" stroke-width="2.5"/>
          <circle cx="${x + look[0]}" cy="${y + look[1]}" r="${r * 0.58}" fill="${INK}"/>
          <circle cx="${x + look[0] + r * 0.25}" cy="${y + look[1] - r * 0.25}" r="${r * 0.2}" fill="#fff"/>
        </g>`;
      })
      .join('');
  }

  function mouth(g, mood) {
    const { cx, mouthY: y } = g;
    if (mood === 'sleepy') {
      return `<path d="M${cx - 5} ${y + 2} L${cx + 5} ${y + 2}" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`;
    }
    if (mood === 'curious') return `<ellipse cx="${cx}" cy="${y + 3}" rx="5" ry="6" fill="${INK}"/>`;
    return `<path d="M${cx - 10} ${y} Q${cx} ${y + 12} ${cx + 10} ${y}" fill="none"
            stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>`;
  }

  /* ---------- acessórios (selos que aparecem no avatar) ---------- */

  function backpack(g) {
    const x = g.cx + g.rx - 16;
    const y = g.cy - g.ry * 0.35;
    return `<g>
      <rect x="${x}" y="${y}" width="36" height="${g.ry * 0.95}" rx="13" fill="#c47a3d" stroke="#7a4a1f" stroke-width="3"/>
      <rect x="${x + 14}" y="${y + g.ry * 0.5}" width="18" height="14" rx="5" fill="#a9622a" stroke="#7a4a1f" stroke-width="2"/>
    </g>`;
  }

  function backpackStrap(g) {
    return `<path d="M${g.cx + g.rx * 0.86} ${g.cy - g.ry * 0.2} Q${g.cx + g.rx * 0.6} ${g.cy + g.ry * 0.2} ${
      g.cx + g.rx * 0.74
    } ${g.cy + g.ry * 0.62}" fill="none" stroke="#8c5a2b" stroke-width="6" stroke-linecap="round"/>`;
  }

  function glasses(g) {
    const r = g.eyeR + 5;
    const xl = g.cx - g.eyeDx;
    const xr = g.cx + g.eyeDx;
    const y = g.eyeY;
    return `<g fill="rgba(255,255,255,.18)" stroke="${INK}" stroke-width="3.5" stroke-linecap="round">
      <circle cx="${xl}" cy="${y}" r="${r}"/><circle cx="${xr}" cy="${y}" r="${r}"/>
      <path d="M${xl + r} ${y} L${xr - r} ${y}" fill="none"/>
      <path d="M${xl - r} ${y} L${g.cx - g.rx + 3} ${y - 4}" fill="none"/>
      <path d="M${xr + r} ${y} L${g.cx + g.rx - 3} ${y - 4}" fill="none"/>
    </g>`;
  }

  function gradCap(g) {
    return `<g transform="translate(${g.cx - 16} ${g.top + 4}) rotate(-8)" stroke="#14141f" stroke-width="2.5" stroke-linejoin="round">
      <path d="M-17 4 L-17 17 Q0 27 17 17 L17 4 Z" fill="#3a3a55"/>
      <path d="M-34 0 L0 -14 L34 0 L0 14 Z" fill="#2b2b3f"/>
      <path d="M34 0 L34 17" fill="none" stroke="#e0a800"/>
      <circle cx="34" cy="19" r="3.6" fill="#ffd24d" stroke="#e0a800" stroke-width="1.5"/>
    </g>`;
  }

  function globe(g) {
    return `<g transform="translate(${g.cx - g.rx - 6} ${g.top + 30})"><g class="m-float">
      <circle r="14" fill="#4aa8ff" stroke="#1f6fbf" stroke-width="2.5"/>
      <path d="M-8 -6 Q-2 -12 3 -7 Q-1 -2 -6 0 Z M2 3 Q9 1 9 8 Q4 12 1 8 Z" fill="#5fd47c"/>
      <ellipse rx="6" ry="14" fill="none" stroke="#1f6fbf" stroke-width="1.2" opacity=".6"/>
    </g></g>`;
  }

  function bowtie(g) {
    return `<g transform="translate(${g.cx} ${g.bowY})" stroke="#1f3aa8" stroke-width="2.5" stroke-linejoin="round">
      <path d="M0 0 L-17 -10 L-17 10 Z" fill="#3b5bdb"/><path d="M0 0 L17 -10 L17 10 Z" fill="#3b5bdb"/>
      <circle r="5" fill="#5c7cff"/>
    </g>`;
  }

  function medal(g) {
    return `<g transform="translate(${g.cx - g.rx * 0.55} ${g.cy + g.ry * 0.58})">
      <path d="M-7 0 L-9 14 L-3 11 L0 15 Z" fill="#e5484d"/><path d="M7 0 L9 14 L3 11 L0 15 Z" fill="#3b5bdb"/>
      <circle r="9" fill="#ffd24d" stroke="#b8860b" stroke-width="2.5"/>
      <path d="M0 -5 L1.6 -1.5 L5 -1.2 L2.4 1.2 L3.2 4.6 L0 2.8 L-3.2 4.6 L-2.4 1.2 L-5 -1.2 L-1.6 -1.5 Z" fill="#b8860b"/>
    </g>`;
  }

  function heart(g) {
    return `<g transform="translate(${g.cx + g.rx * 0.95} ${g.top + 30}) scale(1.35)"><g class="m-float">
      <path d="M0 5 C-10 -3 -9 -11 -4 -11 C-2 -11 0 -9 0 -8 C0 -9 2 -11 4 -11 C9 -11 10 -3 0 5 Z"
            fill="#ff5d7d" stroke="#c22e52" stroke-width="1.6"/>
    </g></g>`;
  }

  function sparkles(g) {
    const spots = [
      [g.cx - g.rx - 14, g.cy - g.ry * 0.25, 1.2],
      [g.cx + g.rx + 12, g.cy - g.ry * 0.05, 1],
      [g.cx + g.rx * 0.2, g.top - 38, 0.9]
    ];
    return spots
      .map(
        (s, i) => `<g transform="translate(${s[0]} ${s[1]}) scale(${s[2]})"><path d="${STAR}" class="m-twinkle"
          style="animation-delay:${(i * 0.7).toFixed(1)}s" fill="#ffd24d" stroke="#e0a800" stroke-width="1"/></g>`
      )
      .join('');
  }

  /* ---------- montagem ---------- */

  function chama(o, id) {
    const color = o.color;
    const g = { cx: 120, eyeY: 192, eyeDx: 15, eyeR: 8.5, mouthY: 210 };
    const sparks = [
      [98, 120, 0], [146, 112, 0.8], [120, 96, 1.6]
    ]
      .map((s) => `<circle class="m-ember" style="animation-delay:${s[2]}s" cx="${s[0]}" cy="${s[1]}" r="3" fill="#ffd54a"/>`)
      .join('');
    return `<defs>
        <radialGradient id="${id}-a">
          <stop offset="0" stop-color="${lighten(color, 0.5)}" stop-opacity=".8"/>
          <stop offset="1" stop-color="${lighten(color, 0.5)}" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <circle class="m-pulse" cx="120" cy="178" r="100" fill="url(#${id}-a)"/>
      <ellipse cx="120" cy="240" rx="40" ry="6" fill="${INK}" opacity=".14"/>
      ${sparks}
      ${flame(120, 234, 1.95)}
      ${eyes(g, o.mood)}
      <circle cx="${120 - 27}" cy="${205}" r="5.5" fill="#ff6a6a" opacity=".45"/>
      <circle cx="${120 + 27}" cy="${205}" r="5.5" fill="#ff6a6a" opacity=".45"/>
      ${mouth(g, o.mood)}`;
  }

  function render(opts) {
    const o = Object.assign({ stage: 1, color: '#7c5cff', mood: 'happy', acc: {} }, opts);
    const stage = clamp(Math.round(o.stage), 0, 4);
    const id = 'mm' + ++counter;
    const label = stage === 0 ? 'Seu avatar: uma pequena chama' : 'Seu avatar na fase ' + stage + ' de 4';
    // cada fase usa um enquadramento: o avatar ocupa mais altura conforme cresce
    const frame = [[90, 162], [100, 152], [62, 190], [28, 224], [10, 242]][stage];
    const wrap = (inner) =>
      `<svg class="mascot-svg" viewBox="0 ${frame[0]} 240 ${frame[1]}" role="img" aria-label="${label}"
        xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;

    if (stage === 0) return wrap(chama(o, id));

    const g = geom(stage);
    const color = o.color;
    const dark = darken(color, 0.38);
    const acc = o.acc || {};
    const body = `fill="${color}" stroke="${dark}" stroke-width="3.5" stroke-linejoin="round"`;
    const p = [];

    p.push(`<defs>
      <linearGradient id="${id}-g" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="${lighten(color, 0.32)}"/>
        <stop offset="1" stop-color="${darken(color, 0.06)}"/>
      </linearGradient>
      <radialGradient id="${id}-a">
        <stop offset="0" stop-color="${lighten(color, 0.55)}" stop-opacity=".75"/>
        <stop offset="1" stop-color="${lighten(color, 0.55)}" stop-opacity="0"/>
      </radialGradient>
    </defs>`);

    if (stage >= 4) {
      p.push(`<circle class="m-pulse" cx="${g.cx}" cy="${g.cy - 6}" r="${g.ry + 46}" fill="url(#${id}-a)"/>`);
    }
    p.push(`<ellipse cx="120" cy="240" rx="${g.rx * 0.95}" ry="7" fill="${INK}" opacity=".12"/>`);
    if (acc.mochila) p.push(backpack(g));

    p.push('<g class="m-bob">');

    // a chama que nasceu junto com você, sempre acesa na cabeça
    const flameX = g.cx + (acc.capelo ? 24 : 0);
    p.push(flame(flameX, g.top + 12, g.flame));

    // atrás do corpo: braços e pés
    if (stage >= 2) {
      [-1, 1].forEach((s) => {
        const ax = g.cx + s * (g.rx - 1);
        const ay = g.cy + g.ry * 0.15;
        p.push(`<ellipse cx="${ax}" cy="${ay}" rx="11" ry="17" ${body} transform="rotate(${s * 24} ${ax} ${ay})"/>`);
      });
    }
    [-1, 1].forEach((s) => {
      p.push(`<ellipse cx="${g.cx + s * g.rx * 0.45}" cy="233" rx="${stage === 1 ? 12 : 15}" ry="8" ${body}/>`);
    });

    // corpo
    p.push(`<ellipse cx="${g.cx}" cy="${g.cy}" rx="${g.rx}" ry="${g.ry}" fill="url(#${id}-g)"
      stroke="${dark}" stroke-width="3.5"/>`);
    if (stage >= 3) {
      p.push(`<ellipse cx="${g.cx}" cy="${g.cy + g.ry * 0.36}" rx="${g.rx * 0.55}" ry="${g.ry * 0.46}"
        fill="${lighten(color, 0.6)}" opacity=".75"/>`);
    }
    if (acc.mochila) p.push(backpackStrap(g));

    // rosto
    [-1, 1].forEach((s) => {
      p.push(`<circle cx="${g.cx + s * (g.eyeDx + g.eyeR * 0.85)}" cy="${g.eyeY + g.eyeR * 1.35}"
        r="${stage <= 2 ? 6 : 7}" fill="#ff8fa3" opacity="${acc.coracao ? 0.85 : 0.5}"/>`);
    });
    p.push(eyes(g, o.mood));
    if (stage >= 4 && o.mood !== 'sleepy') {
      [-1, 1].forEach((s) => {
        const x = g.cx + s * g.eyeDx;
        const by = g.eyeY - g.eyeR - 6;
        p.push(`<path d="M${x - 9} ${by} Q${x} ${by - 7} ${x + 9} ${by}" fill="none"
          stroke="${lighten(color, 0.85)}" stroke-width="4.5" stroke-linecap="round"/>`);
      });
    }
    p.push(mouth(g, o.mood));

    // acessórios por cima
    if (acc.gravata) p.push(bowtie(g));
    if (acc.medalha) p.push(medal(g));
    if (acc.oculos) p.push(glasses(g));
    if (acc.capelo) p.push(gradCap(g));
    if (acc.globo) p.push(globe(g));
    if (acc.coracao) p.push(heart(g));

    if (o.mood === 'sleepy') {
      p.push(`<text class="m-z" x="${g.cx + g.rx * 0.7}" y="${g.top + 30}" font-size="24"
        font-weight="800" fill="${INK}" opacity=".55">z</text>
        <text class="m-z" style="animation-delay:.9s" x="${g.cx + g.rx * 0.95}" y="${g.top + 8}"
        font-size="16" font-weight="800" fill="${INK}" opacity=".45">z</text>`);
    }
    p.push('</g>');

    if (acc.estrelas || stage >= 4) p.push(sparkles(g));
    return wrap(p.join(''));
  }

  const api = { render, lighten, darken };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Mascot = api;
})(typeof window !== 'undefined' ? window : globalThis);
