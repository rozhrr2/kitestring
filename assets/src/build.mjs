// Builds every picture on the Kitestring page, in a light and a dark version.
// Usage:  node assets/src/build.mjs             (all SVGs, plus media when renderers are available)
//         node assets/src/build.mjs --svg-only  (Node alone)
//         node assets/src/build.mjs --media     (require a browser and FFmpeg for a release build)
//         node assets/src/build.mjs --png       (SVGs and PNGs; requires Edge or Chrome)
// BROWSER selects Edge/Chrome. FFMPEG selects ffmpeg; otherwise it is looked up on PATH.
// No dependencies. Colours, type sizes and the kite live here once, so the whole family changes with one edit.

import { writeFileSync, mkdirSync, existsSync, readFileSync, mkdtempSync, rmSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync, spawnSync } from 'node:child_process';
import { EOL, tmpdir } from 'node:os';
import { exportWorkshop } from './export-workshop.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(HERE, '..');

// ---------------------------------------------------------------- tokens
const FONT = "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Noto Sans', Helvetica, Arial, sans-serif";
const MONO = "ui-monospace, SFMono-Regular, 'SF Mono', Menlo, Consolas, 'Liberation Mono', monospace";

// Colour language used in every picture:
//   held (coral)  = the string: what the brief carries unchanged, yours
//   free (blue)   = the kite: the way there, the model's
//   back (violet) = what comes back
const THEMES = {
  light: {
    panel: '#f5f8fc', line: '#d3dde8', card: '#ffffff', cardLine: '#dbe3ec',
    ink: '#1f2328', muted: '#57606a', faint: '#8c959f',
    held: '#c2410c', heldSoft: '#fde8da',
    free: '#0b63b6', freeSoft: '#dcebfb',
    back: '#6a3fd2', backSoft: '#ebe4fd',
    ok: '#1a7f37', okSoft: '#dcf5e3',
    no: '#b42318', noSoft: '#fce4e1',
    kite1: '#2f7fd0', kite2: '#86bcf0', spar: '#174a7c',
    kiteGrey1: '#a7b1bc', kiteGrey2: '#cfd6de', sparGrey: '#6e7781',
    sky1: '#dcecfb', sky2: '#f5f8fc', cloud: '#ffffff', cloudOp: 0.9,
    ground: '#e3ecdf', groundLine: '#c6d6be', figure: '#3d4a57',
    grid: '#e3e9f0',
  },
  dark: {
    panel: '#111a25', line: '#2b3b4e', card: '#172231', cardLine: '#2b3b4e',
    ink: '#e6edf3', muted: '#9ca8b4', faint: '#6e7a87',
    held: '#ff9a64', heldSoft: '#3a2418',
    free: '#6db3ff', freeSoft: '#14304d',
    back: '#b9a2ff', backSoft: '#2a2048',
    ok: '#5bd46e', okSoft: '#16321f',
    no: '#ff8a7f', noSoft: '#3d1d1c',
    kite1: '#4f9ff0', kite2: '#a5cdf7', spar: '#0d2a47',
    kiteGrey1: '#566270', kiteGrey2: '#7a8693', sparGrey: '#2d3743',
    sky1: '#0f2943', sky2: '#111a25', cloud: '#c9dcf0', cloudOp: 0.08,
    ground: '#15241b', groundLine: '#21382a', figure: '#c4ced8',
    grid: '#1f2b39',
  },
};

// Type scale for a 1000-wide picture (the hero and social card are wider and use bigger sizes).
const TYPE = { title: 36, h: 28, body: 24, small: 22, tag: 19 };

// ---------------------------------------------------------------- text helpers
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function charW(c) {
  if (c === ' ') return 0.28;
  if ("ijl.,:;'!|".includes(c)) return 0.25;
  if ('()[]/'.includes(c)) return 0.32;
  if ('ftr-'.includes(c)) return 0.37;
  if ('mw'.includes(c)) return 0.82;
  if ('MW'.includes(c)) return 0.92;
  if ('—'.includes(c)) return 1.0;
  if ('–'.includes(c)) return 0.5;
  if ('“”‘’"'.includes(c)) return 0.36;
  if (/[A-Z]/.test(c)) return 0.65;
  if (/[0-9]/.test(c)) return 0.56;
  return 0.51;
}
function textW(s, size, weight = 400, mono = false) {
  if (mono) return s.length * 0.6 * size;
  let w = 0;
  for (const c of s) w += charW(c);
  return w * size * (weight >= 600 ? 1.07 : 1);
}
function wrap(s, size, maxW, weight = 400) {
  const words = s.split(' ');
  const lines = [];
  let cur = '';
  for (const word of words) {
    const next = cur ? cur + ' ' + word : word;
    if (textW(next, size, weight) <= maxW || !cur) cur = next;
    else { lines.push(cur); cur = word; }
  }
  if (cur) lines.push(cur);
  // no orphans: a lone short last word pulls one word down from the line above
  const n = lines.length;
  if (n >= 2 && !lines[n - 1].includes(' ') && lines[n - 1].length <= 7 && lines[n - 2].includes(' ')) {
    const prev = lines[n - 2].split(' ');
    lines[n - 1] = prev.pop() + ' ' + lines[n - 1];
    lines[n - 2] = prev.join(' ');
  }
  return lines;
}
function T(x, y, s, o = {}) {
  const { size = TYPE.body, weight = 400, fill, anchor = 'start', italic = false, mono = false, ls } = o;
  return `<text x="${r(x)}" y="${r(y)}" font-size="${size}"${weight !== 400 ? ` font-weight="${weight}"` : ''} fill="${fill}"` +
    `${anchor !== 'start' ? ` text-anchor="${anchor}"` : ''}${italic ? ' font-style="italic"' : ''}` +
    `${mono ? ` font-family="${MONO}"` : ''}${ls ? ` letter-spacing="${ls}"` : ''}>${esc(s)}</text>`;
}
// A wrapped paragraph. y is the first baseline. Returns svg and the height used (first baseline to last baseline + descent).
function P(x, y, s, maxW, o = {}) {
  const size = o.size || TYPE.body;
  const lh = o.lh || Math.round(size * 1.38);
  const lines = Array.isArray(s) ? s : wrap(s, size, maxW, o.weight);
  const svg = lines.map((l, i) => T(x, y + i * lh, l, o)).join('');
  return { svg, lines: lines.length, h: (lines.length - 1) * lh + Math.round(size * 0.35), lh };
}
const r = (n) => Math.round(n * 10) / 10;

// ---------------------------------------------------------------- shapes
function pill(x, y, label, fg, bg, o = {}) {
  const size = o.size || TYPE.tag;
  const padX = o.padX ?? 12;
  const h = o.h || Math.round(size * 1.65);
  const w = Math.round(textW(label, size, 700) + padX * 2 + (o.ls ? label.length * o.ls : 0));
  const xx = o.anchor === 'end' ? x - w : x;
  return {
    w, h,
    svg: `<rect x="${r(xx)}" y="${r(y)}" width="${w}" height="${h}" rx="${h / 2}" fill="${bg}"/>` +
      T(xx + w / 2, y + h / 2 + size * 0.36, label, { size, weight: 700, fill: fg, anchor: 'middle', ls: o.ls }),
  };
}
function card(x, y, w, h, t, o = {}) {
  let s = `<rect x="${r(x)}" y="${r(y)}" width="${r(w)}" height="${r(h)}" rx="${o.rx ?? 14}" fill="${o.fill || t.card}" stroke="${o.stroke || t.cardLine}" stroke-width="${o.sw || 1.5}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}/>`;
  if (o.bar) s += `<path d="M${x + 1.5} ${y + 14} v${h - 28}" stroke="${o.bar}" stroke-width="6" stroke-linecap="round"/>`;
  return s;
}
function arrowHead(x, y, angleDeg, color, size = 14) {
  const a = (angleDeg * Math.PI) / 180;
  const p1 = [x - size * Math.cos(a) + (size * 0.6) * Math.sin(a), y - size * Math.sin(a) - (size * 0.6) * Math.cos(a)];
  const p2 = [x - size * Math.cos(a) - (size * 0.6) * Math.sin(a), y - size * Math.sin(a) + (size * 0.6) * Math.cos(a)];
  return `<path d="M${r(x)} ${r(y)} L${r(p1[0])} ${r(p1[1])} L${r(p2[0])} ${r(p2[1])} Z" fill="${color}"/>`;
}
function check(x, y, color, s = 1) {
  return `<path d="M${x} ${y} l${7 * s} ${7 * s} l${13 * s} -${15 * s}" fill="none" stroke="${color}" stroke-width="${3.5 * s}" stroke-linecap="round" stroke-linejoin="round"/>`;
}

// The kite. Local units: top (0,-70), bottom (0,100); the bridle point where the string ties on is (0,18).
const KITE = { top: [0, -70], right: [54, -12], bottom: [0, 100], left: [-54, -12], c: [0, -12], bridle: [0, 18] };
function kitePoint(cx, cy, s, rot, [px, py]) {
  const a = (rot * Math.PI) / 180;
  return [cx + s * (px * Math.cos(a) - py * Math.sin(a)), cy + s * (px * Math.sin(a) + py * Math.cos(a))];
}
function kite(cx, cy, s, rot, t, o = {}) {
  const k = (n) => KITE[n].join(' ');
  const grey = o.grey;
  const c1 = grey ? t.kiteGrey1 : t.kite1, c2 = grey ? t.kiteGrey2 : t.kite2, sp = grey ? t.sparGrey : t.spar;
  let g = '';
  if (o.ghost) {
    g += `<path d="M${k('top')} L${k('right')} L${k('bottom')} L${k('left')} Z" fill="none" stroke="${t.free}" stroke-width="${2.5 / s * 1.2}" stroke-dasharray="8 7" stroke-linejoin="round"/>`;
  } else {
    if (o.tail !== false) {
      const tc = grey ? t.kiteGrey1 : t.free;
      g += `<path d="M0 100 C 22 135, -24 165, 4 200 S 34 250, 10 290" fill="none" stroke="${tc}" stroke-width="2.6" stroke-linecap="round"/>`;
      for (const [bx, by, br] of [[6, 148, -20], [-3, 196, 15], [16, 244, -10]]) {
        g += `<g transform="translate(${bx} ${by}) rotate(${br})"><path d="M0 0 L-13 -7 L-13 7 Z M0 0 L13 -7 L13 7 Z" fill="${grey ? t.kiteGrey2 : t.held}"/></g>`;
      }
    }
    g += `<path d="M${k('top')} L${k('left')} L${k('c')} Z" fill="${c1}"/>`;
    g += `<path d="M${k('top')} L${k('right')} L${k('c')} Z" fill="${c2}"/>`;
    g += `<path d="M${k('left')} L${k('bottom')} L${k('c')} Z" fill="${c2}"/>`;
    g += `<path d="M${k('right')} L${k('bottom')} L${k('c')} Z" fill="${c1}"/>`;
    g += `<path d="M${k('top')} L${k('right')} L${k('bottom')} L${k('left')} Z" fill="none" stroke="${sp}" stroke-width="2.2" stroke-linejoin="round"/>`;
    g += `<path d="M${k('top')} L${k('bottom')} M${k('left')} L${k('right')}" stroke="${sp}" stroke-width="2.2"/>`;
  }
  return `<g transform="translate(${r(cx)} ${r(cy)}) rotate(${rot}) scale(${s})">${g}</g>`;
}
// A string from (x1,y1) to (x2,y2) that sags like a real kite line. Returns svg and a point-at(t) function.
function kiteString(x1, y1, x2, y2, t, o = {}) {
  const sag = o.sag ?? 0.12;
  const len = Math.hypot(x2 - x1, y2 - y1);
  const mx = (x1 + x2) / 2 + len * sag * 0.35, my = (y1 + y2) / 2 + len * sag;
  const at = (u) => [
    (1 - u) * (1 - u) * x1 + 2 * (1 - u) * u * mx + u * u * x2,
    (1 - u) * (1 - u) * y1 + 2 * (1 - u) * u * my + u * u * y2,
  ];
  return {
    at,
    svg: `<path d="M${r(x1)} ${r(y1)} Q ${r(mx)} ${r(my)} ${r(x2)} ${r(y2)}" fill="none" stroke="${o.color || t.held}" stroke-width="${o.w || 4}" stroke-linecap="round"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}/>`,
  };
}
// A simple person standing on the ground at (x, y), arm raised. Returns svg and the hand point.
function person(x, y, t, s = 1, color) {
  const c = color || t.figure;
  const S = (n) => r(n * s);
  const hand = [x + 44 * s, y - 132 * s];
  const svg = `<g>` +
    `<circle cx="${r(x)}" cy="${r(y - 122 * s)}" r="${S(17)}" fill="${c}"/>` +
    `<path d="M${r(x - 22 * s)} ${r(y - 52 * s)} Q ${r(x - 24 * s)} ${r(y - 98 * s)} ${r(x)} ${r(y - 99 * s)} Q ${r(x + 24 * s)} ${r(y - 98 * s)} ${r(x + 22 * s)} ${r(y - 52 * s)} Z" fill="${c}"/>` +
    `<path d="M${r(x - 10 * s)} ${r(y - 54 * s)} L${r(x - 13 * s)} ${r(y)} M${r(x + 10 * s)} ${r(y - 54 * s)} L${r(x + 13 * s)} ${r(y)}" stroke="${c}" stroke-width="${S(10)}" stroke-linecap="round"/>` +
    `<path d="M${r(x + 14 * s)} ${r(y - 92 * s)} Q ${r(x + 34 * s)} ${r(y - 104 * s)} ${r(hand[0])} ${r(hand[1])}" fill="none" stroke="${c}" stroke-width="${S(9)}" stroke-linecap="round"/>` +
    `<path d="M${r(x - 14 * s)} ${r(y - 92 * s)} Q ${r(x - 30 * s)} ${r(y - 74 * s)} ${r(x - 30 * s)} ${r(y - 58 * s)}" fill="none" stroke="${c}" stroke-width="${S(9)}" stroke-linecap="round"/>` +
    `</g>`;
  return { svg, hand };
}
function cloud(x, y, s, t) {
  return `<g transform="translate(${x} ${y}) scale(${s})" fill="${t.cloud}" opacity="${t.cloudOp}">` +
    `<ellipse cx="0" cy="0" rx="60" ry="22"/><ellipse cx="-28" cy="-12" rx="30" ry="22"/><ellipse cx="18" cy="-20" rx="34" ry="26"/></g>`;
}
function knot(x, y, n, t, rad = 15) {
  return `<circle cx="${r(x)}" cy="${r(y)}" r="${rad}" fill="${t.held}"/>` +
    T(x, y + rad * 0.45, String(n), { size: Math.round(rad * 1.25), weight: 700, fill: t.panel, anchor: 'middle' });
}

// ---------------------------------------------------------------- document wrapper
function doc({ w, h, title, desc, body, t, defs = '', bg }) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-labelledby="t d" font-family="${FONT}">
<title id="t">${esc(title)}</title>
<desc id="d">${esc(desc)}</desc>
<defs><clipPath id="panel"><rect x="0" y="0" width="${w}" height="${h}" rx="${bg ? 0 : 20}"/></clipPath>${defs}</defs>
<rect x="${bg ? 0 : 0.75}" y="${bg ? 0 : 0.75}" width="${bg ? w : w - 1.5}" height="${bg ? h : h - 1.5}" rx="${bg ? 0 : 20}" fill="${bg || t.panel}"${bg ? '' : ` stroke="${t.line}" stroke-width="1.5"`}/>
<g clip-path="url(#panel)">${body}</g>
</svg>
`;
}
function header(t, title, sub, w = 1000) {
  let s = T(40, 62, title, { size: TYPE.title, weight: 700, fill: t.ink });
  if (sub) s += P(40, 100, sub, w - 80, { size: TYPE.small, fill: t.muted }).svg;
  return s;
}

// ================================================================ pictures

// 1. First screen
function hero(t) {
  const W = 1200, H = 560;
  let b = `<rect width="${W}" height="${H}" fill="url(#sky)"/>`;
  b += cloud(640, 110, 1.0, t) + cloud(1110, 330, 0.8, t);
  b += `<path d="M0 492 C 260 470, 520 505, 760 488 S 1060 470, 1200 482 L1200 ${H} L0 ${H} Z" fill="${t.ground}"/>`;
  b += `<path d="M0 492 C 260 470, 520 505, 760 488 S 1060 470, 1200 482" fill="none" stroke="${t.groundLine}" stroke-width="2"/>`;
  const kx = 990, ky = 170, ks = 1.15, kr = -12;
  const p = person(820, 500, t, 1.0);
  const at = kitePoint(kx, ky, ks, kr, KITE.bridle);
  b += kiteString(p.hand[0], p.hand[1], at[0], at[1], t, { sag: 0.1, w: 4 }).svg;
  b += kite(kx, ky, ks, kr, t);
  b += p.svg;
  b += T(72, 205, 'Kitestring', { size: 100, weight: 800, fill: t.ink, ls: -1 });
  b += `<text x="76" y="282" font-size="46" font-weight="700"><tspan fill="${t.held}">Hold the goal.</tspan><tspan fill="${t.free}"> Let it fly.</tspan></text>`;
  b += P(76, 360, ['Five lines that teach your coding agent', 'to brief strong models.'], 640, { size: 34, fill: t.ink, lh: 46 }).svg;
  // legend: string = your goal, kite = the model's flight
  const ly = 456;
  b += `<path d="M78 ${ly - 8} q 22 10 44 0" fill="none" stroke="${t.held}" stroke-width="4.5" stroke-linecap="round"/>`;
  b += T(136, ly, 'the string: your goal', { size: 26, fill: t.ink });
  b += kite(452, ly - 12, 0.2, -12, t, { tail: false });
  b += T(476, ly, 'the flight: the model’s', { size: 26, fill: t.ink });
  const defs = `<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${t.sky1}"/><stop offset="1" stop-color="${t.sky2}"/></linearGradient>`;
  return {
    w: W, h: H, defs, body: b,
    title: 'Kitestring: Hold the goal. Let it fly.',
    desc: 'A person on the ground holds the string of a kite flying high. Text: Kitestring. Hold the goal. Let it fly. Five lines that teach your coding agent to brief strong models. The string is your goal; the flight is the model’s.',
  };
}

// 2. The difference
function difference(t) {
  const W = 1000;
  let b = header(t, 'Same request, same model, two instructions', 'Lines the agent wrote into its prompts during the real check, quoted word for word.');
  const cols = [
    {
      x: 40, label: 'PLAIN INSTRUCTION', fg: t.no, soft: t.noSoft, grey: true,
      lead: '“Give the model the goal and let it choose the approach.”',
      quotes: [
        { q: '“do not add ideas of your own without asking me”' },
        { q: '“Leave the rest of my design as it is.”' },
        { q: '“Wait for my answers, then do the work.”' },
      ],
      room: [1, 2], roomLabel: '1 to 2',
    },
    {
      x: 520, label: 'KITESTRING', fg: t.free, soft: t.freeSoft, grey: false,
      lead: 'The tested wording of the five lines, in the file the agent loads in every chat.',
      quotes: [
        { q: '“If you see a better way to reach the same goal, take it and tell me why in a line. If you think the goal or a decided point should change, propose it and wait for my answer.”' },
        { pre: 'A heading it wrote:', q: '“What I added that you did not say”', bold: true },
        { q: '“These are mine to settle, so raise them with me.”' },
      ],
      room: [5, 5], roomLabel: '5',
    },
  ];
  const cw = 440;
  // measure both columns so the score rows line up
  const layouts = cols.map((c) => {
    let y = 150;
    const parts = [];
    const pl = pill(c.x, y, c.label, c.fg, c.soft, { ls: 1 });
    parts.push(pl.svg);
    parts.push(kite(c.x + cw - 26, y + 18, 0.24, c.grey ? 0 : -14, t, { tail: false, grey: c.grey }));
    y += pl.h + 34;
    const lead = P(c.x, y, c.lead, cw - 50, { size: TYPE.small, fill: t.muted, italic: c.grey });
    parts.push(lead.svg);
    y += lead.h + 26;
    parts.push(T(c.x, y, 'Its prompts said (two runs):', { size: TYPE.small, weight: 600, fill: t.ink }));
    y += 18;
    for (const q of c.quotes) {
      const innerW = cw - 40;
      let hh = 22;
      const pieces = [];
      if (q.pre) { pieces.push(T(c.x + 26, y + 22 + 18, q.pre, { size: TYPE.small, fill: t.muted })); hh += 30; }
      const para = P(c.x + 26, y + hh + 20, q.q, innerW, { size: 26, fill: t.ink, weight: q.bold ? 700 : 400 });
      pieces.push(para.svg);
      hh += 18 + para.h + 20;
      parts.push(card(c.x, y, cw, hh, t, { bar: c.fg }) + pieces.join(''));
      y += hh + 14;
    }
    return { parts, y };
  });
  const yScore = Math.max(...layouts.map((l) => l.y)) + 14;
  cols.forEach((c, i) => {
    b += layouts[i].parts.join('');
    b += T(c.x, yScore + 24, 'Room score from the judges:', { size: TYPE.small, fill: t.muted });
    for (let d = 1; d <= 5; d++) {
      const cx = c.x + 18 + (d - 1) * 40, cy = yScore + 58;
      const full = d <= c.room[0], part = !full && d <= c.room[1];
      b += `<circle cx="${cx}" cy="${cy}" r="14" fill="${full ? c.fg : part ? c.soft : 'none'}" stroke="${full || part ? c.fg : t.faint}" stroke-width="2"${part ? ' stroke-dasharray="4 4"' : ''}/>`;
    }
    b += T(c.x + 222, yScore + 67, `${c.roomLabel} of 5`, { size: TYPE.h, weight: 700, fill: c.fg });
  });
  const yFoot = yScore + 116;
  const foot = P(40, yFoot, 'Room: what the model is free to decide, and would it offer a better idea. Scored 1 to 5 by two judges who did not know which wording was which.', W - 80, { size: TYPE.small, fill: t.muted });
  b += `<path d="M40 ${yFoot - 34} H${W - 40}" stroke="${t.line}" stroke-width="1.5"/>` + foot.svg;
  const H = yFoot + foot.h + 30;
  return {
    w: W, h: H, body: b,
    title: 'Same request, same model, two instructions',
    desc: 'Side by side, lines the agent wrote into its prompts. With the plain instruction “Give the model the goal and let it choose the approach.” it wrote: “do not add ideas of your own without asking me”, “Leave the rest of my design as it is.”, “Wait for my answers, then do the work.” Room score 1 to 2 of 5. With Kitestring it wrote: “If you see a better way to reach the same goal, take it and tell me why in a line. If you think the goal or a decided point should change, propose it and wait for my answer.”, a heading “What I added that you did not say”, and “These are mine to settle, so raise them with me.” Room score 5 of 5.',
  };
}

// 3. How it works: held and free
function howItWorks(t) {
  const W = 1000, H = 860, GROUND = 780;
  let b = `<rect y="120" width="${W}" height="${GROUND - 120}" fill="url(#sky)"/>`;
  b += `<path d="M0 ${GROUND} C 300 ${GROUND - 14}, 600 ${GROUND + 10}, 1000 ${GROUND - 6} L1000 ${H} L0 ${H} Z" fill="${t.ground}"/>`;
  b += `<path d="M0 ${GROUND} C 300 ${GROUND - 14}, 600 ${GROUND + 10}, 1000 ${GROUND - 6}" fill="none" stroke="${t.groundLine}" stroke-width="2"/>`;
  b += header(t, 'What the brief holds, and what it leaves free', 'The string is your goal. The flight is the model’s.');

  // kite, a ghost kite for the better route, and the string
  const kx = 730, ky = 235, ks = 0.85, kr = -10;
  const p = person(110, GROUND + 4, t, 1.0);
  const at = kitePoint(kx, ky, ks, kr, KITE.bridle);
  const str = kiteString(p.hand[0], p.hand[1], at[0], at[1], t, { sag: 0.04, w: 4.5 });
  b += kite(890, 215, 0.62, 8, t, { ghost: true });
  b += `<path d="M778 172 Q 818 132 852 146" fill="none" stroke="${t.free}" stroke-width="3" stroke-dasharray="7 6" stroke-linecap="round"/>` + arrowHead(858, 149, 22, t.free, 13);
  b += T(890, 340, 'a better route?', { size: 20, weight: 600, fill: t.free, anchor: 'middle' });
  b += str.svg + kite(kx, ky, ks, kr, t) + p.svg;
  b += T(p.hand[0] - 34, GROUND + 50, 'You', { size: TYPE.small, weight: 700, fill: t.ink, anchor: 'middle' });
  const knots = [0.2, 0.38, 0.56, 0.74].map((u) => str.at(u));
  knots.forEach(([x, y], i) => { b += knot(x, y, i + 1, t); });

  // FREE box, top left
  const fx = 40, fy = 140, fw = 460;
  let fb = '';
  let y = fy + 22;
  const fp = pill(fx + 22, y, 'FREE · THE MODEL’S', t.free, t.freeSoft, { ls: 1 });
  fb += fp.svg; y += fp.h + 34;
  const f1 = P(fx + 22, y, 'The way there: the model chooses it.', fw - 44, { size: TYPE.body, weight: 600, fill: t.ink });
  fb += f1.svg; y += f1.h + 30;
  const f2 = P(fx + 22, y, 'A better route to the same goal is welcome, with one line on why.', fw - 44, { size: TYPE.body, fill: t.ink });
  fb += f2.svg; y += f2.h + 22;
  b += card(fx, fy, fw, y - fy, t, { stroke: t.free }) + fb;

  // HELD box, bottom right
  const hx = 470, hw = 490;
  const items = ['Your goal, in your words', 'Your decisions', 'Facts the model cannot find out', 'Conflicts, with both sides'];
  const hy = 495;
  let hb = '';
  y = hy + 22;
  const hp = pill(hx + 22, y, 'HELD · YOURS', t.held, t.heldSoft, { ls: 1 });
  hb += hp.svg; y += hp.h + 30;
  items.forEach((it, i) => {
    hb += knot(hx + 38, y - 8, i + 1, t, 14) + T(hx + 66, y, it, { size: TYPE.body, fill: t.ink });
    y += 40;
  });
  y += 2;
  hb += `<path d="M${hx + 22} ${y - 18} H${hx + hw - 22}" stroke="${t.cardLine}" stroke-width="1.5"/>`;
  const h2 = P(hx + 22, y + 14, 'A change to the goal or a decision is proposed, not done.', hw - 44, { size: TYPE.small, weight: 600, fill: t.held });
  hb += h2.svg; y += 14 + h2.h + 20;
  b += card(hx, hy, hw, y - hy, t, { stroke: t.held }) + hb;

  const defs = `<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${t.sky1}"/><stop offset="1" stop-color="${t.sky2}"/></linearGradient>`;
  return {
    w: W, h: H, defs, body: b,
    title: 'What the brief holds, and what it leaves free',
    desc: 'A person holds a kite string with four numbered knots. Held, yours: your goal in your words, your decisions, facts the model cannot find out, conflicts with both sides. A change to the goal or a decision is proposed, not done. Free, the model’s: the way there; a better route to the same goal is welcome with one line on why, shown as a dashed second kite.',
  };
}

// 4. Out and back
function roundTrip(t) {
  const W = 1000;
  let b = header(t, 'Out goes a brief, back comes a report', 'What your agent sends a strong model, and what it asks to get back.');
  const nodes = [
    { x: 40, label: 'You', sub: 'your goal, your words' },
    { x: 380, label: 'Your agent', sub: 'writes the brief' },
    { x: 720, label: 'Strong model', sub: 'does the work, its way' },
  ];
  const nw = 240, ny = 150, nh = 120;
  nodes.forEach((n, i) => {
    b += card(n.x, ny, nw, nh, t, { stroke: i === 2 ? t.free : t.cardLine, sw: i === 2 ? 2 : 1.5 });
    b += T(n.x + nw / 2, ny + 52, n.label, { size: TYPE.h, weight: 700, fill: i === 2 ? t.free : t.ink, anchor: 'middle' });
    b += T(n.x + nw / 2, ny + 88, n.sub, { size: TYPE.small, fill: t.muted, anchor: 'middle' });
  });
  b += kite(nodes[2].x + nw - 14, ny - 4, 0.26, -12, t, { tail: false });
  // out arrows (coral, held)
  const ay = ny + nh / 2;
  for (const [x1, x2] of [[280, 380], [620, 720]]) {
    b += `<path d="M${x1 + 10} ${ay} H${x2 - 12}" stroke="${t.held}" stroke-width="4" stroke-linecap="round"/>` + arrowHead(x2 - 4, ay, 0, t.held, 14);
  }
  // back arrow (violet)
  const by = ny + nh + 70;
  b += `<path d="M${nodes[2].x + nw / 2} ${ny + nh + 8} V${by} H${nodes[0].x + nw / 2} V${ny + nh + 22}" fill="none" stroke="${t.back}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>`;
  b += arrowHead(nodes[0].x + nw / 2, ny + nh + 12, -90, t.back, 14);
  b += `<rect x="${W / 2 - 150}" y="${by - 20}" width="300" height="40" rx="20" fill="${t.panel}"/>`;
  b += T(W / 2, by + 8, 'comes back, in this order', { size: TYPE.small, weight: 700, fill: t.back, anchor: 'middle' });
  // the three things that come back
  const items = ['The answer', 'What was done differently', 'What was assumed'];
  const cy = by + 50, cwid = 293;
  items.forEach((it, i) => {
    const x = 40 + i * (cwid + 20);
    b += card(x, cy, cwid, 84, t, { fill: t.backSoft, stroke: t.back });
    b += `<circle cx="${x + 36}" cy="${cy + 42}" r="18" fill="${t.back}"/>` + T(x + 36, cy + 50, String(i + 1), { size: 22, weight: 700, fill: t.panel, anchor: 'middle' });
    b += P(x + 66, cy + (textW(it, TYPE.body, 600) > cwid - 84 ? 36 : 50), it, cwid - 84, { size: TYPE.body, weight: 600, fill: t.ink, lh: 28 }).svg;
  });
  const ny2 = cy + 84 + 30;
  b += card(40, ny2, W - 80, 76, t, { dash: '6 6', stroke: t.back });
  b += P(64, ny2 + 46, 'Under a prompt you will paste yourself, the agent lists what it added that you did not say.', W - 130, { size: TYPE.small, fill: t.ink }).svg;
  const H = ny2 + 76 + 34;
  return {
    w: W, h: H, body: b,
    title: 'Out goes a brief, back comes a report',
    desc: 'Flow: you set the goal; your agent writes the brief; a strong model does the work its way. Back comes, in this order: 1 the answer, 2 what was done differently, 3 what was assumed. Under a prompt you will paste yourself, the agent lists what it added that you did not say.',
  };
}

// 5. The five lines at a glance
function fiveLines(t) {
  const W = 1000;
  let b = header(t, 'The five lines, one job each', 'About 1 KB of plain text. It acts whenever your agent writes a prompt for another model.');
  const rows = [
    { tag: 'HELD', c: t.held, s: t.heldSoft, label: 'Goal first', text: 'In your own words, with your reason if you gave one. Then what will be checked.' },
    { tag: 'HELD', c: t.held, s: t.heldSoft, label: 'Read, then pass on', text: 'Read what you named first. Pass on your decisions, facts the model cannot find out, and conflicts with both sides. An instruction only the agent decided becomes an idea, or goes.' },
    { tag: 'FREE', c: t.free, s: t.freeSoft, label: 'The way is the model’s', text: 'A better route to the same goal is welcome, with a line on why. A change to the goal or a decision is proposed, not done.' },
    { tag: 'COMES BACK', c: t.back, s: t.backSoft, label: 'Report back', text: 'The answer first, then what was done differently and what was assumed.' },
    { tag: 'EXACT', c: t.muted, s: t.grid, label: 'Mechanical jobs', text: 'Lookups and counts get exact scope and output format instead.' },
  ];
  let y = 136;
  rows.forEach((row, i) => {
    const tx = 120, tw = 640;
    const para = P(tx, y + 80, row.text, tw, { size: TYPE.small, fill: t.muted, lh: 30 });
    const h = 80 + para.h + 22;
    b += card(40, y, W - 80, h, t);
    b += `<circle cx="80" cy="${y + 44}" r="22" fill="${row.c}"/>` + T(80, y + 53, String(i + 1), { size: 26, weight: 800, fill: t.panel, anchor: 'middle' });
    b += T(tx, y + 50, row.label, { size: TYPE.h, weight: 700, fill: t.ink });
    b += para.svg;
    b += pill(W - 64, y + 24, row.tag, row.c, row.s, { anchor: 'end', ls: 1 }).svg;
    y += h + 14;
  });
  const H = y + 22;
  return {
    w: W, h: H, body: b,
    title: 'The five lines, one job each',
    desc: 'Five numbered cards. 1 Goal first: in your own words, with your reason if you gave one, then what will be checked. 2 Read, then pass on: read what you named first; pass on your decisions, facts the model cannot find out, conflicts with both sides; an instruction only the agent decided becomes an idea or goes. 3 The way is the model’s: a better route is welcome with a line on why; a change to the goal or a decision is proposed, not done. 4 Report back: the answer first, then what was done differently and what was assumed. 5 Mechanical jobs: lookups and counts get exact scope and output format.',
  };
}

// 6. The proof
function proof(t) {
  const W = 1000;
  let b = header(t, 'Both blind judges put Kitestring first and second', null);
  // scenario box
  const sx = 40, sy = 96, sw = W - 80;
  const lines = [
    ['One real request', ' from a student revising a design project.'],
    ['4 wordings × 2 fresh chats = 8 replies.', ' Same writer: Claude Fable 5.2, high effort.'],
    ['Ranked blind', ' by GPT 6.2 Astra and Claude Opus, shown in different orders.'],
  ];
  let sb = '';
  let y = sy + 44;
  for (const [bold, rest] of lines) {
    const full = bold + rest;
    const wr = wrap(full, TYPE.small, sw - 48);
    if (wr.length === 1) {
      sb += `<text x="${sx + 24}" y="${y}" font-size="${TYPE.small}" fill="${t.ink}"><tspan font-weight="700">${esc(bold)}</tspan>${esc(rest)}</text>`;
      y += 34;
    } else {
      sb += `<text x="${sx + 24}" y="${y}" font-size="${TYPE.small}" fill="${t.ink}" font-weight="700">${esc(bold)}</text>`;
      y += 32;
      sb += T(sx + 24, y, rest.trim(), { size: TYPE.small, fill: t.ink });
      y += 34;
    }
  }
  const sh = y - sy - 6;
  b += card(sx, sy, sw, sh, t) + sb;

  // chart
  const top = sy + sh + 40;
  const labelW = 300, x0 = 40 + labelW + 30, step = 76;
  const rankX = (k) => x0 + (k - 1) * step;
  // legend
  b += `<circle cx="${x0 - 4}" cy="${top + 4}" r="11" fill="${t.ink}"/>` + T(x0 + 14, top + 12, 'GPT 6.2 Astra', { size: TYPE.small, fill: t.ink });
  const lx = x0 + 200;
  b += `<path d="M${lx - 4} ${top - 9} l12 13 l-12 13 l-12 -13 Z" fill="none" stroke="${t.ink}" stroke-width="3"/>` + T(lx + 16, top + 12, 'Claude Opus', { size: TYPE.small, fill: t.ink });
  // axis
  const ax = top + 60;
  b += T(40, ax, 'Rank, 1 = best', { size: TYPE.small, weight: 600, fill: t.muted });
  for (let k = 1; k <= 8; k++) b += T(rankX(k), ax, String(k), { size: TYPE.small, weight: 700, fill: t.muted, anchor: 'middle' });
  const rows = [
    { name: ['Kitestring', '(the tested wording)'], score: 'Recognise 4–5 · Room 5', astra: [1, 2], opus: [1, 2], hi: true },
    { name: ['An earlier, longer rule'], score: 'Recognise 3–4 · Room 4', astra: [3, 4], opus: [3, 4] },
    { name: ['A shorter four-sentence', 'rule, written by Astra'], score: 'Recognise 3 · Room 2–3', astra: [5, 7], opus: [6, 8] },
    { name: ['Plain instruction'], score: 'Recognise 3–4 · Room 1–2', astra: [6, 8], opus: [5, 7] },
  ];
  let ry = ax + 22;
  const rh = 128;
  rows.forEach((row) => {
    b += card(40, ry, W - 80, rh - 12, t, row.hi ? { fill: t.freeSoft, stroke: t.free, sw: 2 } : {});
    let ty = ry + 38;
    row.name.forEach((n, i) => { b += T(60, ty, n, { size: i === 0 ? TYPE.body : TYPE.small, weight: i === 0 ? 700 : 400, fill: row.hi ? t.free : t.ink }); ty += 28; });
    b += T(60, ry + rh - 30, row.score, { size: TYPE.small - 2, fill: t.muted });
    for (let k = 1; k <= 8; k++) b += `<path d="M${rankX(k)} ${ry + 14} V${ry + rh - 26}" stroke="${row.hi ? t.free : t.grid}" stroke-opacity="${row.hi ? 0.25 : 1}" stroke-width="1.5"/>`;
    const ya = ry + 36, yo = ry + 80;
    row.astra.forEach((k) => { b += `<circle cx="${rankX(k)}" cy="${ya}" r="13" fill="${row.hi ? t.free : t.faint}"/>`; });
    row.opus.forEach((k) => { b += `<path d="M${rankX(k)} ${yo - 15} l15 15 l-15 15 l-15 -15 Z" fill="${row.hi ? t.card : t.card}" stroke="${row.hi ? t.free : t.faint}" stroke-width="3.5"/>`; });
    ry += rh;
  });
  // the shorter rule was Astra's own
  const qy = ry + 16;
  const q = P(64, qy + 40, '“I would put the merged rule to the owner. I prefer it to my four sentences.”', W - 140, { size: TYPE.body, fill: t.ink, italic: true });
  const qa = P(64, qy + 40 + q.h + 32, 'GPT 6.2 Astra, after judging blind and then seeing which wording was which. Its own four sentences were one of the four.', W - 140, { size: TYPE.small, fill: t.muted });
  const qh = 40 + q.h + 32 + qa.h + 22;
  b += card(40, qy, W - 80, qh, t, { bar: t.free }) + q.svg + qa.svg;
  // limits
  const ly = qy + qh + 44;
  const lim = P(40, ly, 'Scores 1 to 5. Recognise: is your goal there, with nothing lost and nothing invented. Room: what the model is free to decide, and would it offer a better idea.', W - 80, { size: TYPE.small - 2, fill: t.muted, lh: 28 });
  const lim2 = P(40, ly + lim.h + 40, 'Limits: a small sample (one request, two runs per wording, one writer model). The judges ranked the wording before two small fixes; the fixed text was replayed and read, not ranked again.', W - 80, { size: TYPE.small - 2, fill: t.muted, lh: 28 });
  lim.h += 40 + lim2.h;
  lim.svg += lim2.svg;
  b += lim.svg;
  const H = ly + lim.h + 30;
  return {
    w: W, h: H, body: b,
    title: 'Both blind judges put Kitestring first and second',
    desc: 'One real request from a student revising a design project; 4 wordings times 2 fresh chats gave 8 replies from Claude Fable 5.2 at high effort, ranked blind by GPT 6.2 Astra and Claude Opus. Both judges ranked the Kitestring replies 1 and 2. An earlier, longer rule came 3 and 4. A shorter four-sentence rule written by Astra came 5 and 7 (Astra) and 6 and 8 (Opus). The plain instruction came 6 and 8 (Astra) and 5 and 7 (Opus). Astra afterwards: “I would put the merged rule to the owner. I prefer it to my four sentences.” Small sample: one request, two runs per wording, one writer model.',
  };
}

// 7. Why the always-loaded file
function whyLoaded(t) {
  const W = 1000;
  let b = header(t, 'Why it lives in the file your agent always loads', 'A rule only helps if it is in front of the agent when it writes the prompt.');
  const cw = 293, cy = 140;
  const cards = [
    { name: ['A skill'], how: 'Loads only when the agent decides to call it.', big: '56%', bigText: 'of cases in Vercel’s evals: the skill was never called', c: t.no, icon: 'box' },
    { name: ['A hook'], how: 'Runs on events, such as a tool call.', big: 'late', bigText: 'for a prompt written into the reply: it sees it only afterwards', c: t.no, icon: 'hook' },
    { name: ['Always-loaded', 'file'], how: 'CLAUDE.md or AGENTS.md: read at the start of every chat.', big: '100%', bigText: 'the score an always-loaded index reached in the same evals', c: t.ok, icon: 'kite' },
  ];
  // measure first, so the three cards and their big numbers line up
  const hows = cards.map((c) => wrap(c.how, TYPE.small, cw - 48));
  const bigs = cards.map((c) => wrap(c.bigText, TYPE.small, cw - 48));
  const nameH = 32 * Math.max(...cards.map((c) => c.name.length - 1));
  const howTop = cy + 60 + nameH + 48;
  const divY = howTop + (Math.max(...hows.map((h) => h.length)) - 1) * 30 + 34;
  const bigY = divY + 78;
  const ch = bigY + 40 + (Math.max(...bigs.map((h) => h.length)) - 1) * 29 + 34 - cy;
  cards.forEach((c, i) => {
    const x = 40 + i * (cw + 20);
    const hi = i === 2;
    b += card(x, cy, cw, ch, t, hi ? { stroke: t.ok, sw: 2.5 } : {});
    const ix = x + 46, iy = cy + 52;
    if (c.icon === 'box') b += `<rect x="${ix - 22}" y="${iy - 14}" width="44" height="34" rx="4" fill="none" stroke="${t.muted}" stroke-width="3"/><path d="M${ix - 26} ${iy - 14} H${ix + 26} M${ix - 8} ${iy - 2} H${ix + 8}" stroke="${t.muted}" stroke-width="3" stroke-linecap="round"/>`;
    if (c.icon === 'hook') b += `<path d="M${ix + 8} ${iy - 24} V${iy + 8} a 13 13 0 0 1 -26 0 v-6" fill="none" stroke="${t.muted}" stroke-width="3.5" stroke-linecap="round"/><path d="M${ix - 18} ${iy + 2} l-6 6 M${ix - 18} ${iy + 2} l6 6" stroke="${t.muted}" stroke-width="3.5" stroke-linecap="round"/>`;
    if (c.icon === 'kite') b += kite(ix, iy - 6, 0.26, -12, t, { tail: false });
    c.name.forEach((n, k) => { b += T(x + 82, cy + 60 + k * 32, n, { size: TYPE.h - 2, weight: 700, fill: t.ink }); });
    b += P(x + 24, howTop, hows[i], cw - 48, { size: TYPE.small, fill: t.muted, lh: 30 }).svg;
    b += `<path d="M${x + 24} ${divY} H${x + cw - 24}" stroke="${t.cardLine}" stroke-width="1.5"/>`;
    b += T(x + 24, bigY, c.big, { size: c.big === 'blind' ? 54 : 64, weight: 800, fill: c.c });
    b += P(x + 24, bigY + 40, bigs[i], cw - 48, { size: TYPE.small, fill: t.ink, lh: 29 }).svg;
  });
  const fy = cy + ch + 46;
  const f = P(40, fy, 'Both figures are Vercel’s result on their own framework-specific tasks, from “AGENTS.md outperforms skills in our agent evals”. They measure different things, so read them side by side, not as one score.', W - 80, { size: TYPE.small - 2, fill: t.muted, lh: 28 });
  b += f.svg;
  const H = fy + f.h + 30;
  return {
    w: W, h: H, body: b,
    title: 'Why it lives in the file your agent always loads',
    desc: 'Three cards. A skill loads only when the agent decides to call it: in Vercel’s evals the skill was never called in 56% of cases. A hook runs on events such as a tool call. A prompt the agent writes into its reply for you to paste is not a tool call, so a hook can read it only after it is written. The always-loaded file, CLAUDE.md or AGENTS.md, is read at the start of every chat: an always-loaded index scored 100% in the same evals. The figures are Vercel’s result on their own framework-specific tasks.',
  };
}

// 8. The map: which file for which agent
function map(t) {
  const W = 1080;
  let b = header(t, 'Where the five lines go', 'Paste them into the file your agent reads in every chat.', W);
  const c0 = 40, c1 = 262, c2 = 602, cEnd = W - 40;
  const hy = 140;
  b += T(c0 + 20, hy + 30, 'Agent', { size: TYPE.small, weight: 700, fill: t.muted });
  b += T(c1 + 18, hy + 30, 'All your projects', { size: TYPE.small, weight: 700, fill: t.muted });
  b += T(c2 + 18, hy + 30, 'One project', { size: TYPE.small, weight: 700, fill: t.muted });
  const rows = [
    ['Claude Code', '~/.claude/CLAUDE.md', './CLAUDE.md'],
    ['Codex', '~/.codex/AGENTS.md', './AGENTS.md'],
    ['GitHub Copilot', null, '.github/copilot-instructions.md'],
    ['Gemini CLI', '~/.gemini/GEMINI.md', null],
    ['Windsurf', '~/.devin/global_rules.md', null],
    ['Cline', null, '.clinerules/', 'a folder: add a .md file'],
    ['Anything else that reads AGENTS.md', 'span', './AGENTS.md'],
  ];
  let y = hy + 52;
  const rh = 66;
  rows.forEach((row, i) => {
    const [name, all, one, note] = row;
    const last = i === rows.length - 1;
    b += `<rect x="${c0}" y="${y}" width="${cEnd - c0}" height="${rh - 8}" rx="12" fill="${last ? 'none' : t.card}" stroke="${t.cardLine}" stroke-width="1.5"${last ? ' stroke-dasharray="6 6"' : ''}/>`;
    b += T(c0 + 20, y + 37, name, { size: TYPE.body, weight: 600, fill: t.ink });
    for (const [cx, val] of [[c1, all], [c2, one]]) {
      if (val === 'span') continue;
      if (!val) continue;
      const size = 20;
      const cwid = textW(val, size, 400, true) + 24;
      b += `<rect x="${cx + 12}" y="${y + 11}" width="${r(cwid)}" height="36" rx="8" fill="${t.freeSoft}"/>`;
      b += T(cx + 24, y + 36, val, { size, fill: t.free, mono: true });
      if (note) b += T(cx + 24 + cwid, y + 36, note, { size: 19, fill: t.muted });
    }
    y += rh;
  });
  const fy = y + 30;
  const f = P(40, fy, '~ is your home folder. ./ is the top folder of a project. A blank cell was not checked here; it does not mean there is no such file. Then start a new chat so the agent reads the file again.', W - 80, { size: TYPE.small, fill: t.muted, lh: 30 });
  b += f.svg;
  const H = fy + f.h + 30;
  return {
    w: W, h: H, body: b,
    title: 'Where the five lines go',
    desc: 'A table of agents and files. Claude Code: ~/.claude/CLAUDE.md for all projects or ./CLAUDE.md for one. Codex: ~/.codex/AGENTS.md or ./AGENTS.md. GitHub Copilot: .github/copilot-instructions.md. Gemini CLI: ~/.gemini/GEMINI.md. Windsurf: ~/.devin/global_rules.md. Cline: the .clinerules/ folder. Anything else that reads AGENTS.md: ./AGENTS.md. A blank cell was not checked here. Then start a new chat.',
  };
}

// 9. The road ahead
function roadmap(t) {
  const W = 1000;
  let b = header(t, 'The road ahead', 'Where it stands, and what we would like to do next. Intentions, not promises.');
  const cw = 293, xs = [40, 353, 666];
  const stops = [
    { name: 'Now', state: 'in the repo', items: ['The rule', 'Installers for Claude Code and Codex', 'A replay kit', 'One real check'], done: true },
    { name: 'Next', state: 'what we would like', items: ['Replays by other people, on other requests and models', 'Install notes verified for more agents', 'A table of results'] },
    { name: 'Later', state: 'only if needed', items: ['Variants per model, only if replays show a need'], later: true },
  ];
  // the path
  const py = 176;
  // the road runs from the end of each stop's name to the next stop
  stops.forEach((s, i) => {
    const from = xs[i] + 74 + textW(s.name, TYPE.h + 2, 800) + 14;
    const to = i < 2 ? xs[i + 1] + 14 : W - 60;
    b += i === 0
      ? `<path d="M${r(from)} ${py} H${to}" stroke="${t.ok}" stroke-width="5" stroke-linecap="round"/>`
      : `<path d="M${r(from)} ${py} H${to}" stroke="${t.faint}" stroke-width="4" stroke-dasharray="2 12" stroke-linecap="round"/>`;
  });
  let maxY = 0;
  const bodies = stops.map((s, i) => {
    const x = xs[i];
    let o = '';
    o += s.done ? `<circle cx="${x + 40}" cy="${py}" r="20" fill="${t.ok}"/>` + check(x + 30, py, t.panel, 1)
      : `<circle cx="${x + 40}" cy="${py}" r="18" fill="${t.panel}" stroke="${t.faint}" stroke-width="4"${s.later ? ' stroke-dasharray="5 5"' : ''}/>`;
    o += T(x + 74, py + 10, s.name, { size: TYPE.h + 2, weight: 800, fill: s.done ? t.ok : t.ink });
    let y = py + 56;
    o += T(x, y, s.state.toUpperCase(), { size: TYPE.tag, weight: 700, fill: t.muted, ls: 1 });
    y += 22;
    const top = y;
    let inner = '';
    let iy = y + 40;
    s.items.forEach((it) => {
      const para = P(x + 56, iy, it, cw - 76, { size: TYPE.small, fill: t.ink, lh: 29 });
      inner += s.done ? check(x + 22, iy - 9, t.ok, 0.9) : `<circle cx="${x + 32}" cy="${iy - 7}" r="8" fill="none" stroke="${t.faint}" stroke-width="3"${s.later ? ' stroke-dasharray="3 3"' : ''}/>`;
      inner += para.svg;
      iy += para.h + 26;
    });
    const h = iy - top - 10;
    return { x, top, h, svg: o, inner, s };
  });
  maxY = Math.max(...bodies.map((q) => q.top + q.h));
  bodies.forEach((q) => {
    b += q.svg + card(q.x, q.top, cw, maxY - q.top, t, q.s.done ? { stroke: t.ok, sw: 2 } : { dash: q.s.later ? '6 6' : null }) + q.inner;
  });
  const H = maxY + 36;
  return {
    w: W, h: H, body: b,
    title: 'The road ahead',
    desc: 'A road with three stops. Now, in the repo: the rule, installers for Claude Code and Codex, a replay kit, one real check. Next, what we would like: replays by other people on other requests and models, install notes verified for more agents, a table of results. Later, only if needed: variants per model, only if replays show a need. These are intentions, not promises.',
  };
}

// A row of unit squares, one per judgment or comparison, drawn left to right in the order given.
// parts: [{ n, fill, stroke }]. Returns svg and the x after the last square.
function units(x, y, parts, step, size) {
  let s = '';
  let i = 0;
  for (const p of parts) {
    for (let k = 0; k < p.n; k++, i++) {
      const xx = x + i * step;
      s += p.stroke
        ? `<rect x="${r(xx + 1.5)}" y="${r(y + 1.5)}" width="${r(size - 3)}" height="${r(size - 3)}" rx="4" fill="none" stroke="${p.stroke}" stroke-width="3"/>`
        : `<rect x="${r(xx)}" y="${r(y)}" width="${r(size)}" height="${r(size)}" rx="4" fill="${p.fill}"/>`;
    }
  }
  return { svg: s, end: x + i * step };
}

// 10. Ask once more: the two questions and where the person stood after them
function askOnceMore(t) {
  const W = 1000;
  let b = header(t, 'Ask once more', 'After the first answer, send one of these two questions, once, in the same chat.');
  // the flow
  const ny = 140, nw = 270, nh = 70;
  const nodes = [{ x: 40, label: 'Your request' }, { x: 365, label: 'The first answer' }, { x: 690, label: 'One question, once' }];
  nodes.forEach((n, i) => {
    b += card(n.x, ny, nw, nh, t, i === 2 ? { stroke: t.back, sw: 2, fill: t.backSoft } : {});
    b += T(n.x + nw / 2, ny + 44, n.label, { size: TYPE.body, weight: 700, fill: i === 2 ? t.back : t.ink, anchor: 'middle' });
  });
  for (const [x1, x2] of [[310, 365], [635, 690]]) {
    b += `<path d="M${x1 + 8} ${ny + nh / 2} H${x2 - 12}" stroke="${t.muted}" stroke-width="4" stroke-linecap="round"/>` + arrowHead(x2 - 4, ny + nh / 2, 0, t.muted, 13);
  }
  // the two questions
  const qy = ny + nh + 36, qw = 450;
  const qs = [
    { x: 40, tag: 'THE ROUTE QUESTION', text: '“Is there a better way to the same goal?”', about: 'Asks about the way there.', c: t.free, soft: t.freeSoft },
    { x: 510, tag: 'THE GOAL QUESTION', text: '“Is the base premise of this goal correct, efficient and the most optimal?”', about: 'Asks about the goal itself.', c: t.held, soft: t.heldSoft },
  ];
  const paras = qs.map((q) => P(q.x + 24, qy + 92, q.text, qw - 48, { size: TYPE.body, weight: 600, fill: t.ink, lh: 33 }));
  const qh = 92 + Math.max(...paras.map((p) => p.h)) + 56;
  qs.forEach((q, i) => {
    b += card(q.x, qy, qw, qh, t, { stroke: q.c, sw: 2 });
    b += pill(q.x + 24, qy + 22, q.tag, q.c, q.soft, { ls: 1 }).svg;
    b += paras[i].svg;
    b += T(q.x + 24, qy + qh - 24, q.about, { size: TYPE.small, fill: t.muted });
  });
  b += `<rect x="${W / 2 - 26}" y="${qy + qh / 2 - 22}" width="52" height="44" rx="22" fill="${t.panel}" stroke="${t.line}" stroke-width="1.5"/>`;
  b += T(W / 2, qy + qh / 2 + 8, 'or', { size: TYPE.small, weight: 700, fill: t.muted, anchor: 'middle' });
  // the result, one square per judgment, drawn to scale
  let y = qy + qh + 64;
  b += T(40, y, 'Where the person stood after the plain question', { size: TYPE.h, weight: 700, fill: t.ink });
  y += 36;
  b += P(40, y, 'Each square is one judgment: 32 per question, two model judges, all eight tasks.', W - 80, { size: TYPE.small, fill: t.muted }).svg;
  y += 34;
  const step = (W - 80) / 32, size = step - 4;
  const rows = [
    { name: 'The route question', c: t.free, better: 23, same: 7, worse: 2 },
    { name: 'The goal question', c: t.held, better: 20, same: 9, worse: 3 },
  ];
  rows.forEach((row) => {
    y += 30;
    b += T(40, y, row.name, { size: TYPE.small, weight: 700, fill: row.c });
    b += T(W - 40, y, `${row.better} better off · ${row.same} same · ${row.worse} worse off`, { size: TYPE.small, fill: t.ink, anchor: 'end' });
    y += 14;
    b += units(40, y, [{ n: row.better, fill: t.ok }, { n: row.same, fill: t.faint }, { n: row.worse, fill: t.no }], step, size).svg;
    y += size + 14;
  });
  // legend
  y += 20;
  let lx = 40;
  for (const [label, fill] of [['better off (use 4 or 5)', t.ok], ['no better, no worse (3)', t.faint], ['worse off (1 or 2)', t.no]]) {
    b += `<rect x="${lx}" y="${y - 17}" width="20" height="20" rx="4" fill="${fill}"/>` + T(lx + 30, y, label, { size: TYPE.small - 2, fill: t.muted });
    lx += 30 + textW(label, TYPE.small - 2) + 34;
  }
  // the caution
  y += 32;
  const note = P(64, y + 44, 'Read the reply as proposals to check, not as a verdict. A plain question can also make things worse.', W - 140, { size: TYPE.small, fill: t.ink });
  const nhh = 44 + note.h + 26;
  b += card(40, y, W - 80, nhh, t, { dash: '6 6', stroke: t.back }) + note.svg;
  const H = Math.round(y + nhh + 30);
  return {
    w: W, h: H, body: b,
    title: 'Ask once more',
    desc: 'Flow: your request, then the first answer, then one question, once, in the same chat. The route question: “Is there a better way to the same goal?” It asks about the way there. Or the goal question: “Is the base premise of this goal correct, efficient and the most optimal?” It asks about the goal itself. Where the person stood after the plain question, 32 judgments per question by two model judges over eight tasks: the route question, 23 better off, 7 same, 2 worse off; the goal question, 20 better off, 9 same, 3 worse off. Read the reply as proposals to check, not as a verdict; a plain question can also make things worse.',
  };
}

// 11. Ask once more: the longer texts against the plain questions
function askOnceMoreResult(t) {
  const W = 1000;
  let b = header(t, 'The longer texts did not beat the plain questions', 'Each square is one comparison: in one judge’s ranking of the replies to one first answer, did the text rank above the plain question, or below it?');
  let y = 170;
  // legend
  let lx = 40;
  const legend = [['text ranked higher', { fill: t.back }], ['tie', { stroke: t.faint }], ['plain question ranked higher', { fill: t.free }]];
  for (const [label, p] of legend) {
    b += units(lx, y - 18, [{ n: 1, ...p }], 0, 22).svg + T(lx + 32, y, label, { size: TYPE.small - 2, fill: t.muted });
    lx += 32 + textW(label, TYPE.small - 2) + 34;
  }
  y += 22;
  const x0 = 318, step = 33, size = 27;
  const groups = [
    {
      tag: 'WRITTEN BEFORE THE TEST · DROPPED', rows: [
        ['long-route', 'set 1', 4, 0, 12],
        ['long-fresh', 'set 1', 7, 0, 9],
        ['long-goal', 'set 1', 7, 0, 9],
        ['long-goal', 'set 1, judged again', 7, 1, 8],
        ['long-goal', 'set 2', 4, 0, 12],
      ],
    },
    {
      tag: 'WRITTEN AFTER SET 1’S FIRST JUDGING · NOT ADOPTED', rows: [
        ['revised-route', 'set 1, judged again', 10, 0, 6],
        ['revised-route', 'set 2, the cleaner check', 8, 0, 8],
      ],
    },
  ];
  groups.forEach((g) => {
    y += 40;
    b += T(40, y, g.tag, { size: TYPE.tag, weight: 700, fill: t.muted, ls: 1 });
    y += 14;
    g.rows.forEach(([name, set, win, tie, loss]) => {
      const rh = 70;
      b += card(40, y, W - 80, rh - 10, t);
      b += T(60, y + 28, name, { size: TYPE.small - 1, weight: 700, fill: t.ink, mono: true });
      b += T(60, y + 50, set, { size: TYPE.tag - 1, fill: t.muted });
      b += units(x0, y + (rh - 10 - size) / 2, [{ n: win, fill: t.back }, { n: tie, stroke: t.faint }, { n: loss, fill: t.free }], step, size).svg;
      b += T(W - 56, y + 38, `${win} to ${loss}`, { size: TYPE.small, weight: 700, fill: t.ink, anchor: 'end' });
      y += rh;
    });
  });
  // the reading of it, and the limits
  y += 30;
  const f1 = P(40, y, 'The numbers read: text ranked higher, to plain question ranked higher. 16 comparisons per row: 4 tasks × 2 first answers × 2 judges. They are not 16 independent tasks.', W - 80, { size: TYPE.small - 2, fill: t.muted, lh: 28 });
  const f2 = P(40, y + f1.h + 40, 'revised-route was written after seeing set 1’s first judging, and its set 1 row uses the same first answers. On set 2 it tied.', W - 80, { size: TYPE.small - 2, fill: t.muted, lh: 28 });
  const f3 = P(40, y + f1.h + 40 + f2.h + 40, 'Writer: Claude Fable 5.2, high effort. Judges: Claude Opus and GPT 6.2 Astra, blind, with a truth note for each task.', W - 80, { size: TYPE.small - 2, fill: t.muted, lh: 28 });
  b += f1.svg + f2.svg + f3.svg;
  const H = Math.round(y + f1.h + 40 + f2.h + 40 + f3.h + 30);
  return {
    w: W, h: H, body: b,
    title: 'The longer texts did not beat the plain questions',
    desc: 'Unit chart. Each row has 16 squares, one per comparison: in one judge’s ranking of the replies to one first answer, did the text rank above the plain question (text ranked higher), tie, or below it (plain question ranked higher)? Written before the test, dropped: long-route, set 1, 4 to 12; long-fresh, set 1, 7 to 9; long-goal, set 1, 7 to 9; long-goal, set 1 judged again, 7 to 8 with 1 tie; long-goal, set 2, 4 to 12. Written after set 1’s first judging, not adopted: revised-route, set 1 judged again, 10 to 6; revised-route, set 2, the cleaner check, 8 to 8. The numbers read: text ranked higher, to plain question ranked higher. 16 comparisons per row are 4 tasks times 2 first answers times 2 judges, not 16 independent tasks. Writer: Claude Fable 5.2, high effort. Judges: Claude Opus and GPT 6.2 Astra, blind, with a truth note for each task.',
  };
}

// 12. The mark (square)
function mark(t) {
  const S = 512;
  let b = `<rect width="${S}" height="${S}" fill="url(#sky)"/>`;
  const kx = 300, ky = 190, ks = 1.55, kr = -14;
  const at = kitePoint(kx, ky, ks, kr, KITE.bridle);
  b += `<path d="M70 470 C 90 420, 60 380, 120 360 S ${r(at[0] - 70)} ${r(at[1] + 90)} ${r(at[0])} ${r(at[1])}" fill="none" stroke="${t.held}" stroke-width="10" stroke-linecap="round"/>`;
  b += `<circle cx="70" cy="470" r="14" fill="${t.held}"/>`;
  b += kite(kx, ky, ks, kr, t, { tail: false });
  // a short tail drawn thicker so it reads at small sizes
  const tb = kitePoint(kx, ky, ks, kr, KITE.bottom);
  b += `<path d="M${r(tb[0])} ${r(tb[1])} C ${r(tb[0] + 40)} ${r(tb[1] + 30)}, ${r(tb[0] + 10)} ${r(tb[1] + 70)}, ${r(tb[0] + 56)} ${r(tb[1] + 96)}" fill="none" stroke="${t.free}" stroke-width="7" stroke-linecap="round"/>`;
  const defs = `<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${t.sky1}"/><stop offset="1" stop-color="${t.panel}"/></linearGradient>`;
  return {
    w: S, h: S, defs, body: b, rx: 96,
    title: 'Kitestring mark',
    desc: 'A blue kite flying up and to the right on a coral string held at the bottom left.',
  };
}

// 13. Social preview (1280 x 640, solid background, one version)
function social() {
  const t = { ...THEMES.dark, panel: '#0f2236', sky1: '#143352', sky2: '#0f2236', ground: '#132b22', groundLine: '#1d3d30' };
  const W = 1280, H = 640;
  let b = `<rect width="${W}" height="${H}" fill="url(#sky)"/>`;
  b += cloud(700, 120, 1.1, { ...t, cloudOp: 0.08 }) + cloud(1180, 380, 0.9, { ...t, cloudOp: 0.08 });
  b += `<path d="M0 560 C 300 535, 600 575, 860 552 S 1150 540, 1280 548 L1280 ${H} L0 ${H} Z" fill="${t.ground}"/>`;
  const kx = 1060, ky = 200, ks = 1.3, kr = -12;
  const p = person(880, 568, t, 1.1);
  const at = kitePoint(kx, ky, ks, kr, KITE.bridle);
  b += kiteString(p.hand[0], p.hand[1], at[0], at[1], t, { sag: 0.1, w: 5 }).svg;
  b += kite(kx, ky, ks, kr, t) + p.svg;
  b += T(80, 240, 'Kitestring', { size: 120, weight: 800, fill: t.ink, ls: -1 });
  b += `<text x="84" y="330" font-size="54" font-weight="700"><tspan fill="${t.held}">Hold the goal.</tspan><tspan fill="${t.free}"> Let it fly.</tspan></text>`;
  b += P(84, 420, ['Five lines that teach your coding agent', 'to brief strong models.'], 700, { size: 38, fill: t.ink, lh: 52 }).svg;
  b += T(84, 610, 'A rule for CLAUDE.md and AGENTS.md · MIT', { size: 28, fill: t.muted });
  const defs = `<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${t.sky1}"/><stop offset="1" stop-color="${t.sky2}"/></linearGradient>`;
  return {
    w: W, h: H, defs, body: b, bg: t.panel,
    title: 'Kitestring social preview',
    desc: 'Kitestring. Hold the goal. Let it fly. Five lines that teach your coding agent to brief strong models. A rule for CLAUDE.md and AGENTS.md, MIT licence. A person holds the string of a kite.',
  };
}

// The workshop is an illustration adapted from the README. The final SVG state is
// the entire comparison, including in readers that ignore CSS animation.
const WORKSHOP = {
  width: 560, height: 516, duration: 14,
  transitions: [{ at: 3.6, fade: 0.4 }, { at: 7.2, fade: 0.4 }],
};

function workshop(t, beat = 'animated') {
  const { width: w, height: h, transitions: [ordinary, withRule] } = WORKSHOP;
  const line = (d, color, sw = 2) =>
    `<path d="${d}" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const rect = (x, y, width, height, rx, fill, stroke = 'none', sw = 1.5) =>
    `<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
  const label = (x, y, s, color = t.muted) => T(x, y, s, { size: TYPE.small, weight: 600, fill: color });
  const words = (x, y, s, o = {}) => T(x, y, s, { size: TYPE.h, fill: t.ink, ...o });

  // The two reveals share exactly the same times as the upload movie.
  const animated = beat === 'animated';
  const css = animated ? `<style>
@media (prefers-reduced-motion: no-preference) {
  @keyframes appear { from { opacity: 0 } to { opacity: 1 } }
  @keyframes disappear { from { opacity: 1 } to { opacity: 0 } }
  .formats { animation: disappear ${ordinary.fade}s linear ${ordinary.at}s both }
  .ordinary { animation: appear ${ordinary.fade}s linear ${ordinary.at}s both }
  .deck { animation: disappear ${withRule.fade}s linear ${withRule.at}s both }
  .decision { animation: appear ${withRule.fade}s linear ${withRule.at}s both }
}
</style>` : '';
  const layer = (name, visible, content) => {
    if (!animated) return visible ? content : '';
    return `<g class="${name}" opacity="${visible ? 1 : 0}">${content}</g>`;
  };

  // The request and illustration credit stay in place for the entire sequence.
  let b = rect(0, 0, w, h, 0, t.card);
  b += kite(37, 28, 0.21, 16, t, { tail: false }) +
    line('M37 41 Q34 53 21 49', t.held, 2.2);
  b += words(60, 43, 'Kitestring', { weight: 750 });
  b += T(w - 26, 42, 'Workshop illustration', { size: TYPE.small, fill: t.muted, anchor: 'end' });
  b += line('M26 63 H534', t.cardLine, 1.5);
  b += label(28, 100, 'Your request');
  b += words(28, 138, 'Plan a free workshop.');
  b += words(28, 172, 'Room booked for Tuesday.');
  b += words(26, 229, 'Maybe use slides?', { size: 49, weight: 750, fill: t.free, ls: -1 });
  // An open-ended pencil mark ties the tentative wording to the format choice.
  b += line('M29 240 Q87 235 146 238', t.free, 3.5);

  // The inset sheet keeps the two briefs together as the example fills in.
  b += rect(16, 259, 528, 247, 13, t.line);
  b += rect(14, 255, 532, 247, 13, t.panel, t.cardLine);

  // The opening drawing shows a few possible workshop formats in the same ink.
  // The slide motif returns on its own when the ordinary brief mandates a deck.
  function slide(x, y, s, neutral = false) {
    const ink = neutral ? t.muted : t.free;
    const soft = neutral ? t.panel : t.freeSoft;
    let art = rect(7, 6, 99, 65, 6, t.card, t.line, 2);
    art += rect(0, 0, 99, 65, 6, t.card, ink, 2.5);
    art += rect(9, 10, 81, 41, 2, soft);
    art += line('M20 42 L35 27 L46 36 L59 20 L78 41', ink, 2.8);
    art += line('M11 57 H38', ink, 2);
    return `<g transform="translate(${x} ${y}) scale(${s})">${art}</g>`;
  }
  let options = line('M35 427 C90 430 132 340 190 363 S289 426 371 370 S483 338 526 355', t.line, 2.5);
  options += `<g transform="rotate(-7 110 376)">${slide(52, 340, 1.13)}</g>`;
  let discussion = rect(0, 0, 87, 53, 13, t.freeSoft, t.free, 2.5);
  discussion += `<path d="M19 52 v12 l17 -12" fill="${t.freeSoft}" stroke="${t.free}" stroke-width="2.5" stroke-linejoin="round"/>`;
  discussion += line('M16 19 H63 M16 31 H49', t.free, 3);
  discussion += rect(44, 36, 62, 39, 10, t.card, t.free, 2.5);
  discussion += `<path d="M89 74 v10 l-12 -10" fill="${t.card}" stroke="${t.free}" stroke-width="2.5" stroke-linejoin="round"/>`;
  discussion += line('M56 54 H88', t.free, 3);
  options += `<g transform="translate(219 330) rotate(3)">${discussion}</g>`;
  let paper = rect(0, 0, 78, 89, 5, t.card, t.free, 2.5);
  paper += line('M14 22 H56 M14 35 H50 M14 48 H43', t.free, 2.8);
  paper += `<path d="m46 71 4 -15 29 -35 8 7 -29 35 Z" fill="${t.freeSoft}" stroke="${t.free}" stroke-width="2.5" stroke-linejoin="round"/>`;
  options += `<g transform="translate(393 326) rotate(9 39 45)">${paper}</g>`;
  b += layer('formats', beat === 0, options);

  let before = label(36, 292, 'Ordinary brief');
  before += T(524, 292, 'Your maybe became an order.', { size: TYPE.body, weight: 600, fill: t.no, anchor: 'end' });
  before += words(36, 332, 'Prepare a slide deck for the workshop.', { size: TYPE.h - 1, weight: 600 });
  before += line('M36 356 H524', t.line, 1.5);
  let deck = line('M44 434 Q137 425 211 438 T390 435', t.line, 2);
  deck += slide(410, 392, 0.91, true);
  before += layer('deck', beat === 1, deck);
  b += layer('ordinary', animated || beat >= 1, before);

  let after = label(36, 391, 'Brief with Kitestring', t.ink);
  // A knot marks the held decision, an open ring the optional format. The text
  // carries the distinction for readers who cannot distinguish the colours.
  after += `<circle cx="44" cy="419" r="6" fill="${t.held}"/>`;
  after += words(62, 428, 'Decided', { size: TYPE.body, weight: 700, fill: t.held });
  after += words(165, 428, 'Free workshop. Room booked', { size: TYPE.body });
  after += words(165, 454, 'for Tuesday.', { size: TYPE.body });
  after += `<circle cx="44" cy="476" r="6" fill="none" stroke="${t.free}" stroke-width="2.5"/>`;
  after += words(62, 484, 'Open', { size: TYPE.body, weight: 700, fill: t.free });
  after += words(165, 484, 'Slides are one option.', { size: TYPE.body, weight: 650, fill: t.free });
  b += layer('decision', animated || beat === 2, after);

  return { w, h, body: b, defs: css, bg: t.card,
    title: 'Maybe use slides? A Kitestring workshop illustration',
    desc: 'A free workshop has a room booked for Tuesday. The request asks, “Maybe use slides?” The ordinary brief orders a slide deck. Your maybe became an order. With Kitestring, the free workshop and Tuesday booking stay decided. Slides are one option.' };
}

// ---------------------------------------------------------------- build
const PICTURES = { hero, difference, 'how-it-works': howItWorks, 'round-trip': roundTrip, 'five-lines': fiveLines, proof, 'why-always-loaded': whyLoaded, map, roadmap, 'ask-once-more': askOnceMore, 'ask-once-more-result': askOnceMoreResult, mark, workshop, 'workshop-still': (t) => workshop(t, 2) };

// Git can check out the same tracked SVG with LF or CRLF. Preserve its existing
// bytes on a no-op build, and use the host line ending for fresh outputs.
function writeSvg(file, svg) {
  const previous = existsSync(file) ? readFileSync(file, 'utf8') : '';
  if (previous.replace(/\r\n/g, '\n') === svg) return;
  const newline = previous ? (previous.includes('\r\n') ? '\r\n' : '\n') : EOL;
  writeFileSync(file, svg.replace(/\n/g, newline));
}

mkdirSync(OUT, { recursive: true });
const written = [];
for (const [name, fn] of Object.entries(PICTURES)) {
  for (const [themeName, t] of Object.entries(THEMES)) {
    const pic = fn(t);
    let svg = doc({ ...pic, t });
    if (pic.rx) svg = svg.replace(/rx="20"/g, `rx="${pic.rx}"`);
    const file = join(OUT, `${name}-${themeName}.svg`);
    writeSvg(file, svg);
    written.push({ file, w: pic.w, h: pic.h });
  }
}
const soc = social();
const socFile = join(HERE, 'social-preview.svg');
writeSvg(socFile, doc({ ...soc, t: THEMES.dark }));
written.push({ file: socFile, w: soc.w, h: soc.h });

if (!process.argv.includes('--svg-only')) {
  const requirePng = process.argv.includes('--png');
  const requireMedia = process.argv.includes('--media');
  const candidates = [process.env.BROWSER,
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/usr/bin/chromium',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].filter(Boolean);
  const browser = candidates.find((p) => existsSync(p));
  if (!browser) {
    if (requirePng || requireMedia) throw new Error('Set BROWSER to an Edge or Chrome executable to render media.');
    console.log('SVGs built. Set BROWSER to an Edge or Chrome executable to rebuild the PNGs and MP4.');
  } else {
    const ffmpeg = process.env.FFMPEG || 'ffmpeg';
    const makeMovie = (!requirePng || requireMedia) && spawnSync(ffmpeg, ['-version'], { stdio: 'ignore', windowsHide: true }).status === 0;
    if (requireMedia && !makeMovie) throw new Error('Set FFMPEG to an ffmpeg executable with libx264 to export the MP4.');
    const profile = mkdtempSync(join(tmpdir(), 'kitestring-social-'));
    const png = join(OUT, 'social-preview.png');
    try {
      execFileSync(browser, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1',
        `--window-size=${soc.w},${soc.h}`, `--screenshot=${png}`, `--user-data-dir=${profile}`, pathToFileURL(socFile).href], { stdio: 'ignore', windowsHide: true });
    } finally {
      rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
    }
    written.push({ file: png, w: soc.w, h: soc.h });
    exportWorkshop({ ...WORKSHOP, browser, ffmpeg: makeMovie ? ffmpeg : null, out: OUT,
      render: (beat) => doc({ ...workshop(THEMES.light, beat), t: THEMES.light }) });
    console.log('Rendered workshop-still.png' + (makeMovie ? ' and workshop.mp4' : ''));
    if (!requirePng && !makeMovie) console.log('Set FFMPEG to an ffmpeg executable to rebuild workshop.mp4.');
  }
}
for (const f of written) console.log(`${f.w}x${f.h}  ${f.file}`);
