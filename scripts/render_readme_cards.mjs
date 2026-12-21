import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const CARDS_DIR = path.join(ROOT, 'cards');
const FONTS_DIR = path.join(ROOT, 'fonts');
const DATA_PATH = path.join(ROOT, 'data', 'contributions.json');
const ASCII_PATH = path.join(ROOT, 'geethika-ascii.svg');

const STATIC = process.env.STATIC === '1';

// Royal Pearl & Midnight Violet-Rose palette
const C = {
  PAPER: '#faf9fe',
  SURFACE: '#ffffff',
  PAPER_DEEP: '#f1effa',
  INK: '#14122b',
  INK_SOFT: '#3a365c',
  MUTED: '#6b668b',
  RULE: '#e6e1f4',
  RULE_STRONG: '#d3cbe8',
  INDIGO: '#4f46e5',
  INDIGO_DEEP: '#3730a3',
  VIOLET: '#7c3aed',
  VIOLET_DEEP: '#5b21b6',
  VIOLET_LIGHT: '#a78bfa',
  ROSE: '#db2777',
  ROSE_DEEP: '#be185d',
  ROSE_LIGHT: '#f472b6',
  SOFT_LAV: '#ede9fe',
  SOFT_ROSE: '#fce7f3',
  HEAT: ['#f1effa', '#ddd6fe', '#c4b5fd', '#a78bfa', '#7c3aed', '#4c1d95'],
};

const SERIF = "'Fraunces', Georgia, serif";
const SANS = "'Inter', system-ui, -apple-system, sans-serif";
const MONO = "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace";

const W = 880;
const GAP = 12;
const BOTTOM = 12;
const TILE_W = W / 3 - 8; // 285.333

const MONTH_FULL = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const PROFILE = {
  location: 'ANDHRA PRADESH, INDIA',
  firstLine: 'Tadi',
  secondLine: 'Geethika.',
  bio1: 'B.Tech (IT) undergraduate at ACET · Aspiring software',
  bio2: 'engineer building clean web & full-stack apps.',
  portfolioLabel: 'portfolio1-alpha-swart.vercel.app',
  portfolioUrl: 'https://portfolio1-alpha-swart.vercel.app/',
  solveHeadline: '700+ solved',
  solveDesc1: 'LeetCode (200+), CodeChef (2★, 500+)',
  solveDesc2: '& HackerRank (4★ C & MySQL).',
  certsCount: 9,
  cgpa: '9.29',
  learnDesc1: 'Oracle, Cisco, IBM, Certiport &',
  learnDesc2: 'HackerRank — 9.29 B.Tech IT CGPA.',
};

const REPO_CARDS = [
  {
    slug: 'smart-tour-app',
    dot: C.INDIGO,
    desc: 'Travel planner with Node.js, MongoDB, Groq AI itineraries & price comparison.',
    lang: 'Node.js · MongoDB',
    badge: 'FULL-STACK · AI',
  },
  {
    slug: 'cloud_cart',
    dot: C.VIOLET,
    desc: 'Full-stack e-commerce platform with HTML/JS frontend, PHP API & MySQL schema built for AWS.',
    lang: 'JavaScript · PHP',
    badge: 'CLOUD · MYSQL',
  },
  {
    slug: 'predict_ai',
    dot: C.ROSE,
    desc: 'Multi-page AI solutions showcase site featuring pricing, industries & interactive UI.',
    lang: 'HTML · CSS · JS',
    badge: 'FRONTEND · UI',
  },
];

function esc(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function fmtDateShort(iso) {
  if (!iso || iso.length < 10) return '';
  const m = Number.parseInt(iso.slice(5, 7), 10) - 1;
  const d = Number.parseInt(iso.slice(8, 10), 10);
  return `${MONTH_FULL[m] || ''} ${d}`;
}

function wrapLines(text, maxChars, maxLines = 3) {
  const words = text.split(/\s+/);
  const lines = [];
  let cur = '';
  for (const w of words) {
    const next = cur ? `${cur} ${w}` : w;
    if (next.length <= maxChars) {
      cur = next;
    } else {
      if (cur) lines.push(cur);
      cur = w;
      if (lines.length === maxLines - 1) break;
    }
  }
  const used = lines.join(' ').split(/\s+/).filter(Boolean).length;
  if (used < words.length) {
    const rest = words.slice(used).join(' ');
    lines.push(rest.length > maxChars ? rest.slice(0, maxChars - 1).trimEnd() + '…' : rest);
  }
  return lines.slice(0, maxLines);
}

async function loadFontFaceCss() {
  const specs = [
    ['Fraunces', 400, 'normal', 'fraunces-400.woff'],
    ['Fraunces', 400, 'italic', 'fraunces-italic.woff'],
    ['Inter', 400, 'normal', 'inter-400.woff'],
    ['Inter', 600, 'normal', 'inter-600.woff'],
    ['JetBrains Mono', 400, 'normal', 'jetbrains-400.woff'],
  ];
  const rules = [];
  for (const [family, weight, style, file] of specs) {
    try {
      const buf = await fs.readFile(path.join(FONTS_DIR, file));
      const b64 = buf.toString('base64');
      rules.push(
        `@font-face{font-family:'${family}';font-style:${style};font-weight:${weight};font-display:block;src:url('data:font/woff;base64,${b64}') format('woff');}`,
      );
    } catch {
      // Optional fallback to system fonts if a file is missing
    }
  }
  return rules.join('');
}

const BASE_CSS = `
  .serif{font-family:${SERIF};font-weight:400}
  .serif-it{font-family:${SERIF};font-weight:400;font-style:italic}
  .sans{font-family:${SANS};font-weight:400}
  .sans-b{font-family:${SANS};font-weight:600}
  .mono{font-family:${MONO};font-weight:400}
  @keyframes rise{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}
  @keyframes fade{from{opacity:0}to{opacity:1}}
  @keyframes grow{from{transform:scaleY(0)}to{transform:scaleY(1)}}
  @keyframes pop{from{opacity:0;transform:scale(0.45)}to{opacity:1;transform:scale(1)}}
  @keyframes pulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:0.45;transform:scale(0.85)}}
  @keyframes nudge{0%,100%{transform:translate(0,0)}50%{transform:translate(3px,-3px)}}
  @keyframes tilein{from{opacity:0;transform:translateY(18px) scale(0.985)}to{opacity:1;transform:translateY(0) scale(1)}}
  @keyframes sheen{0%{transform:translateX(-140%) skewX(-18deg);opacity:0}18%{opacity:0.55}60%{opacity:0.25}100%{transform:translateX(260%) skewX(-18deg);opacity:0}}
  @keyframes ring{0%{transform:scale(0.85);opacity:0.75}100%{transform:scale(2.4);opacity:0}}
  @keyframes asciiIn{from{opacity:0;transform:translateX(8px)}to{opacity:1;transform:translateX(0)}}
  ${STATIC ? '*{animation:none!important;transition:none!important;opacity:1!important}' : ''}
  @media (prefers-reduced-motion: reduce){*{animation:none!important;transition:none!important}}
`;

function svgWrap({ w, h, left = 0, right = 0, bottom = BOTTOM, label, defs = '', body, fontCss, extraCss = '' }) {
  const totalW = w + left + right;
  const totalH = h + bottom;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${totalW.toFixed(3)}" height="${totalH.toFixed(3)}" viewBox="0 0 ${totalW.toFixed(3)} ${totalH.toFixed(3)}" role="img" aria-label="${esc(label)}">
<title>${esc(label)}</title>
<style>${fontCss}${BASE_CSS}${extraCss}</style>
<defs>${defs}</defs>
<g transform="translate(${left.toFixed(3)},0)">
${body}
</g>
</svg>
`;
}

function cardFrame(w, h, r = 20, fill = C.PAPER, stroke = C.RULE, strokeWidth = 1) {
  return `<rect x="0.5" y="0.5" width="${(w - 1).toFixed(3)}" height="${(h - 1).toFixed(3)}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${strokeWidth}"/>`;
}

function countUpText({ x, y, target, suffix = '', prefix = '', fontSize = 36, fill = '#ffffff', start = 0.35, duration = 0.9, cls = 'serif' }) {
  if (STATIC) {
    return `<text x="${x}" y="${y}" class="${cls}" font-size="${fontSize}" fill="${fill}" letter-spacing="-0.8">${esc(prefix + target + suffix)}</text>`;
  }
  const steps = 16;
  const nodes = [];
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const eased = 1 - Math.pow(1 - t, 3);
    const val = Math.round(target * eased);
    const begin = (start + t * duration).toFixed(3);
    const dur = i === steps ? 'indefinite' : (duration / steps + 0.01).toFixed(3);
    const visInit = i === 0 ? 'visible' : 'hidden';
    const setAttr =
      i === steps
        ? `<set attributeName="visibility" to="visible" begin="${begin}s" fill="freeze"/>`
        : `<set attributeName="visibility" to="visible" begin="${begin}s" dur="${dur}s"/>`;
    nodes.push(
      `<text x="${x}" y="${y}" class="${cls}" font-size="${fontSize}" fill="${fill}" letter-spacing="-0.8" visibility="${visInit}">${esc(prefix + val + suffix)}${setAttr}${i === 0 ? `<set attributeName="visibility" to="hidden" begin="${(start + duration / steps).toFixed(3)}s" fill="freeze"/>` : ''}</text>`,
    );
  }
  return nodes.join('\n');
}

async function buildHero(fontCss) {
  const w = W;
  const h = 420;
  let asciiRaw = '';
  try {
    asciiRaw = await fs.readFile(ASCII_PATH, 'utf8');
  } catch {
    asciiRaw = '';
  }

  // Extract <text> rows from geethika-ascii.svg preserving exact x offsets
  const rows = [];
  const rowRe = /<text x="([^"]+)" y="([^"]+)"[^>]*>([\s\S]*?)<\/text>/g;
  let m;
  while ((m = rowRe.exec(asciiRaw)) !== null) {
    rows.push({ x: Number.parseFloat(m[1]), y: Number.parseFloat(m[2]), text: m[3] });
  }

  const asciiGroup = rows
    .map((r, idx) => {
      const delay = (0.18 + idx * 0.008).toFixed(3);
      return `<text x="${r.x}" y="${r.y}" xml:space="preserve" ${STATIC ? '' : `style="opacity:0;animation:asciiIn 0.48s cubic-bezier(.2,.7,.2,1) ${delay}s forwards"`}>${r.text}</text>`;
    })
    .join('\n');

  const defs = `
    <clipPath id="hero-clip"><rect x="0" y="0" width="${w}" height="${h}" rx="22"/></clipPath>
    <linearGradient id="hero-bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#fbfaff"/>
      <stop offset="58%" stop-color="#f6f3ff"/>
      <stop offset="100%" stop-color="#fdf4fa"/>
    </linearGradient>
    <radialGradient id="glow-violet" cx="0.86" cy="0.22" r="0.56">
      <stop offset="0%" stop-color="#c4b5fd" stop-opacity="0.46"/>
      <stop offset="55%" stop-color="#e0e7ff" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="#faf9fe" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="glow-rose" cx="0.14" cy="0.92" r="0.52">
      <stop offset="0%" stop-color="#fbcfe8" stop-opacity="0.42"/>
      <stop offset="50%" stop-color="#fce7f3" stop-opacity="0.18"/>
      <stop offset="100%" stop-color="#faf9fe" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="name-grad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${C.INDIGO}"/>
      <stop offset="52%" stop-color="${C.VIOLET}"/>
      <stop offset="100%" stop-color="${C.ROSE}"/>
    </linearGradient>
    <linearGradient id="top-bar" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${C.INDIGO}"/>
      <stop offset="55%" stop-color="${C.VIOLET}"/>
      <stop offset="100%" stop-color="${C.ROSE}"/>
    </linearGradient>
    <radialGradient id="portrait-halo" cx="0.5" cy="0.48" r="0.5">
      <stop offset="0%" stop-color="#ede9fe" stop-opacity="0.95"/>
      <stop offset="68%" stop-color="#fce7f3" stop-opacity="0.42"/>
      <stop offset="100%" stop-color="#faf9fe" stop-opacity="0"/>
    </radialGradient>
  `;

  const body = `
  <g clip-path="url(#hero-clip)">
    <rect width="${w}" height="${h}" fill="url(#hero-bg)"/>
    <g>
      <rect width="${w}" height="${h}" fill="url(#glow-violet)"/>
      ${STATIC ? '' : '<animateTransform attributeName="transform" type="translate" values="0 0;-18 10;0 0" dur="11s" repeatCount="indefinite"/>'}
    </g>
    <g>
      <rect width="${w}" height="${h}" fill="url(#glow-rose)"/>
      ${STATIC ? '' : '<animateTransform attributeName="transform" type="translate" values="0 0;16 -8;0 0" dur="13s" repeatCount="indefinite"/>'}
    </g>
    <!-- Delicate editorial grid accent top-right -->
    <rect x="0" y="0" width="${w}" height="3.5" fill="url(#top-bar)"/>

    <!-- Subtle portrait halo + ASCII Portrait -->
    <ellipse cx="680" cy="218" rx="168" ry="168" fill="url(#portrait-halo)"/>
    <g transform="translate(508,42) scale(0.46)" font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" font-size="8.4" fill="#1e1b4b" xml:space="preserve">
      ${asciiGroup}
    </g>

    <!-- Soft fade at very bottom of portrait -->
    <rect x="490" y="378" width="370" height="42" fill="url(#hero-bg)" opacity="0.5"/>

    <!-- Location Eyebrow -->
    <g style="${STATIC ? '' : 'opacity:0;animation:rise 0.55s ease 0.06s forwards'}">
      <circle cx="52" cy="64" r="3.5" fill="${C.ROSE}" style="${STATIC ? '' : 'transform-origin:52px 64px;animation:pulse 2.4s ease-in-out infinite'}"/>
      <text x="64" y="68" class="mono" font-size="11.5" fill="${C.MUTED}" letter-spacing="2.2">${esc(PROFILE.location)}</text>
    </g>

    <!-- Editorial Serif Name -->
    <text x="48" y="166" class="serif" font-size="84" fill="${C.INK}" letter-spacing="-2.6" style="${STATIC ? '' : 'opacity:0;animation:rise 0.65s cubic-bezier(.2,.7,.2,1) 0.14s forwards'}">${esc(PROFILE.firstLine)}</text>
    <text x="48" y="256" class="serif-it" font-size="94" fill="url(#name-grad)" letter-spacing="-2.2" style="${STATIC ? '' : 'opacity:0;animation:rise 0.72s cubic-bezier(.2,.7,.2,1) 0.24s forwards'}">${esc(PROFILE.secondLine)}</text>

    <!-- Subtitle -->
    <g style="${STATIC ? '' : 'opacity:0;animation:rise 0.65s ease 0.36s forwards'}">
      <text x="50" y="302" class="sans" font-size="15.5" fill="${C.INK_SOFT}">${esc(PROFILE.bio1)}</text>
      <text x="50" y="325" class="sans" font-size="15.5" fill="${C.INK_SOFT}">${esc(PROFILE.bio2)}</text>
    </g>

    <!-- Portfolio Link Pill -->
    <g style="${STATIC ? '' : 'opacity:0;animation:rise 0.6s ease 0.48s forwards'}">
      <rect x="48" y="349" width="296" height="36" rx="18" fill="${C.SURFACE}" stroke="${C.RULE_STRONG}" stroke-width="1"/>
      <circle cx="66" cy="367" r="3.5" fill="${C.INDIGO}"/>
      <text x="79" y="371.5" class="mono" font-size="11.5" fill="${C.INDIGO_DEEP}">${esc(PROFILE.portfolioLabel)}</text>
      <text x="320" y="371.5" class="sans-b" font-size="13" fill="${C.ROSE}" style="${STATIC ? '' : 'display:inline-block;transform-origin:324px 367px;animation:nudge 2.6s ease-in-out infinite'}">↗</text>
    </g>
  </g>
  <rect x="0.5" y="0.5" width="${w - 1}" height="${h - 1}" rx="22" fill="none" stroke="${C.RULE}" stroke-width="1"/>
  `;

  return svgWrap({
    w,
    h,
    label: 'Tadi Geethika — B.Tech (IT) undergraduate at ACET. Aspiring software engineer.',
    defs,
    body,
    fontCss,
  });
}

function buildHeatmap(data, fontCss) {
  const w = W;
  const h = 245;
  const cell = 12;
  const step = 15;
  const days = data.days || [];

  // Align columns to Sunday (row 0) through Saturday (row 6)
  const firstDate = days.length ? new Date(days[0].date + 'T00:00:00Z') : new Date();
  const startOffset = firstDate.getUTCDay(); // 0=Sun..6=Sat
  const totalSlots = startOffset + days.length;
  const numCols = Math.ceil(totalSlots / 7);
  const gridW = numCols * step - 3;
  const gx = Math.round((w - gridW) / 2);
  const gy = 92;

  // Month label positions (skip tiny leading partial month so Jan..Dec reads evenly)
  const monthLabels = [];
  let prevMonth = -1;
  days.forEach((d, idx) => {
    const slot = startOffset + idx;
    const col = Math.floor(slot / 7);
    const m = Number.parseInt(d.date.slice(5, 7), 10) - 1;
    if (m !== prevMonth) {
      if (idx === 0) {
        // Count how many days remain in this leading month
        const rem = days.slice(0, 18).filter((x) => x.date.slice(0, 7) === d.date.slice(0, 7)).length;
        if (rem >= 20) monthLabels.push({ col, label: MONTH_FULL[m] });
      } else if (monthLabels.length === 0 || col - monthLabels[monthLabels.length - 1].col >= 3) {
        monthLabels.push({ col, label: MONTH_FULL[m] });
      }
      prevMonth = m;
    }
  });

  const monthSvg = monthLabels
    .map(
      (ml) =>
        `<text x="${gx + ml.col * step}" y="${gy - 12}" class="mono" font-size="10.2" fill="${C.MUTED}">${ml.label}</text>`,
    )
    .join('\n');

  const cellsSvg = days
    .map((d, idx) => {
      const slot = startOffset + idx;
      const col = Math.floor(slot / 7);
      const row = slot % 7;
      const x = gx + col * step;
      const y = gy + row * step;
      const lvl = Math.max(0, Math.min(5, d.count === 0 ? 0 : d.level === 0 ? 1 : d.level));
      // Use extra deep violet tone when count is very high
      const colorIdx = d.count >= 25 ? 5 : lvl;
      const fill = C.HEAT[colorIdx];
      const cx = x + cell / 2;
      const cy = y + cell / 2;
      const delay = (0.08 + col * 0.012 + row * 0.008).toFixed(3);
      return `<rect x="${x}" y="${y}" width="${cell}" height="${cell}" rx="3" fill="${fill}" style="${STATIC ? '' : `opacity:0;transform-origin:${cx}px ${cy}px;animation:pop 0.36s cubic-bezier(.2,.8,.2,1) ${delay}s forwards`}"/>`;
    })
    .join('\n');

  // Legend
  const legStartX = gx + gridW - 148;
  const legY = gy + 7 * step + 18;
  const legendSwatches = C.HEAT.map(
    (col, i) => `<rect x="${legStartX + 36 + i * 14}" y="${legY - 9}" width="10" height="10" rx="2.5" fill="${col}"/>`,
  ).join('');

  const defs = `
    <linearGradient id="hm-bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${C.SURFACE}"/>
      <stop offset="100%" stop-color="${C.PAPER}"/>
    </linearGradient>
  `;

  const body = `
  ${cardFrame(w, h, 20, 'url(#hm-bg)', C.RULE)}
  <text x="38" y="45" class="serif-it" font-size="23" fill="${C.INK}" letter-spacing="-0.3">Every commit, <tspan fill="${C.VIOLET}">in violet</tspan></text>
  <text x="38" y="63" class="sans" font-size="11.5" fill="${C.MUTED}">${data.total} contributions across the past year</text>
  <g>
    <circle cx="${w - 154}" cy="40" r="3.5" fill="${C.ROSE}" style="${STATIC ? '' : `transform-origin:${w - 154}px 40px;animation:pulse 2.2s ease-in-out infinite`}"/>
    <text x="${w - 144}" y="44" class="mono" font-size="10.2" fill="${C.MUTED}" letter-spacing="1.4">REFRESHED DAILY</text>
  </g>
  ${monthSvg}
  ${cellsSvg}
  <text x="${legStartX}" y="${legY}" class="mono" font-size="10" fill="${C.MUTED}">less</text>
  ${legendSwatches}
  <text x="${legStartX + 36 + 6 * 14 + 4}" y="${legY}" class="mono" font-size="10" fill="${C.MUTED}">more</text>
  <text x="${gx}" y="${legY}" class="mono" font-size="10" fill="${C.MUTED}">github.com/Geethika-Tadi</text>
  `;

  return svgWrap({
    w,
    h,
    label: `Geethika Tadi's GitHub contribution graph, in royal violet, refreshed daily (${data.total} contributions)`,
    defs,
    body,
    fontCss,
  });
}

function buildActivity(data, fontCss) {
  const w = W;
  const h = 340;
  const monthly = data.monthly || [];
  const maxCount = Math.max(1, ...monthly.map((m) => m.count));

  const chartX = 44;
  const chartBaseY = 268;
  const chartH = 148;
  const barW = 31;
  const barGap = 11.5;

  // Determine peak month index
  let peakIdx = 0;
  monthly.forEach((m, i) => {
    if (m.count > monthly[peakIdx].count) peakIdx = i;
  });

  const gridLines = [0, 0.5, 1]
    .map((f) => {
      const y = (chartBaseY - f * chartH).toFixed(1);
      return `<line x1="${chartX}" y1="${y}" x2="${chartX + monthly.length * (barW + barGap) - barGap}" y2="${y}" stroke="${C.RULE}" stroke-width="1" ${f === 0 ? '' : 'stroke-dasharray="3 4"'}/>`;
    })
    .join('\n');

  const barsSvg = monthly
    .map((m, i) => {
      const x = chartX + i * (barW + barGap);
      const rawH = m.count > 0 ? Math.max(6, (m.count / maxCount) * chartH) : 3;
      const y = chartBaseY - rawH;
      const isPeak = i === peakIdx && m.count > 0;
      const isLatest = i === monthly.length - 1;
      const fill = isPeak
        ? 'url(#bar-peak)'
        : isLatest
          ? C.ROSE
          : m.count > 0
            ? C.INK
            : C.RULE;
      const labelColor = isPeak ? C.VIOLET_DEEP : isLatest ? C.ROSE_DEEP : C.MUTED;
      const delay = (0.14 + i * 0.04).toFixed(3);
      return `
        <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW}" height="${rawH.toFixed(1)}" rx="6" fill="${fill}" style="${STATIC ? '' : `transform-box:fill-box;transform-origin:center bottom;animation:grow 0.65s cubic-bezier(.2,.8,.2,1) ${delay}s both`}"/>
        ${m.count > 0 && (isPeak || isLatest || m.count >= maxCount * 0.14) ? `<text x="${(x + barW / 2).toFixed(1)}" y="${(y - 7).toFixed(1)}" text-anchor="middle" class="mono" font-size="9.5" fill="${labelColor}">${m.count}</text>` : ''}
        <text x="${(x + barW / 2).toFixed(1)}" y="${chartBaseY + 20}" text-anchor="middle" class="mono" font-size="10" fill="${isPeak || isLatest ? labelColor : C.MUTED}">${m.label}</text>
      `;
    })
    .join('\n');

  const hasCurrentStreak = (data.current_streak || 0) > 0;
  const stat1Num = hasCurrentStreak ? `${data.current_streak} ${data.current_streak === 1 ? 'day' : 'days'}` : `${data.longest_streak} days`;
  const stat1Sub = hasCurrentStreak
    ? `current streak · longest ${data.longest_streak}`
    : `longest streak this year`;

  const defs = `
    <linearGradient id="act-bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${C.PAPER}"/>
      <stop offset="100%" stop-color="${C.SURFACE}"/>
    </linearGradient>
    <linearGradient id="bar-peak" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${C.ROSE}"/>
      <stop offset="52%" stop-color="${C.VIOLET}"/>
      <stop offset="100%" stop-color="${C.INDIGO}"/>
    </linearGradient>
  `;

  const body = `
  ${cardFrame(w, h, 20, 'url(#act-bg)', C.RULE)}
  <text x="44" y="46" class="mono" font-size="10.5" fill="${C.MUTED}" letter-spacing="1.8">THE LAST 12 MONTHS ON GITHUB</text>
  <text x="44" y="88" class="serif" font-size="38" fill="${C.INK}" letter-spacing="-1">${data.total} <tspan class="serif-it" fill="${C.VIOLET}">contributions</tspan></text>

  ${gridLines}
  ${barsSvg}

  <!-- Vertical divider -->
  <line x1="598" y1="42" x2="598" y2="${h - 42}" stroke="${C.RULE}" stroke-width="1"/>

  <!-- Right stats stack -->
  <g style="${STATIC ? '' : 'opacity:0;animation:rise 0.6s ease 0.25s forwards'}">
    <text x="634" y="86" class="serif" font-size="38" fill="${C.VIOLET_DEEP}" letter-spacing="-1">${esc(stat1Num)}</text>
    <text x="634" y="107" class="sans" font-size="13" fill="${C.MUTED}">${esc(stat1Sub)}</text>
    <line x1="634" y1="126" x2="${w - 42}" y2="126" stroke="${C.RULE}" stroke-width="1"/>
  </g>
  <g style="${STATIC ? '' : 'opacity:0;animation:rise 0.6s ease 0.36s forwards'}">
    <text x="634" y="176" class="serif" font-size="38" fill="${C.INK}" letter-spacing="-1">${data.active_days} <tspan font-size="24" fill="${C.MUTED}">/ ${data.total_days}</tspan></text>
    <text x="634" y="197" class="sans" font-size="13" fill="${C.MUTED}">days with a commit</text>
    <line x1="634" y1="216" x2="${w - 42}" y2="216" stroke="${C.RULE}" stroke-width="1"/>
  </g>
  <g style="${STATIC ? '' : 'opacity:0;animation:rise 0.6s ease 0.47s forwards'}">
    <text x="634" y="266" class="serif" font-size="38" fill="${C.ROSE}" letter-spacing="-1">${data.busiest_day?.count || 0}</text>
    <text x="634" y="287" class="sans" font-size="13" fill="${C.MUTED}">on the busiest day${data.busiest_day?.date ? ` · ${fmtDateShort(data.busiest_day.date)}` : ''}</text>
  </g>
  `;

  return svgWrap({
    w,
    h,
    label: `Contributions in the last 12 months on GitHub: ${data.total} contributions, ${data.active_days}/${data.total_days} active days, busiest day ${data.busiest_day?.count || 0}`,
    defs,
    body,
    fontCss,
  });
}

function buildBentoTile({ pos, kicker, target, suffix, desc1, desc2, theme, fontCss, label }) {
  const w = TILE_W;
  const h = 210;
  const left = 4 * pos;
  const right = 8 - 4 * pos;
  const delay = (0.12 + pos * 0.08).toFixed(2);
  const id = `tile-${pos}`;

  let bg = C.SURFACE;
  let stroke = C.RULE;
  let kickerColor = C.ROSE_DEEP;
  let numColor = C.INK;
  let descColor = C.INK_SOFT;
  let badgeColor = C.ROSE;
  let extraBg = '';
  let defs = `<clipPath id="${id}-clip"><rect width="${w.toFixed(3)}" height="${h}" rx="20"/></clipPath>`;

  if (theme === 'indigo') {
    defs += `
      <linearGradient id="${id}-grad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#4338ca"/>
        <stop offset="55%" stop-color="#6d28d9"/>
        <stop offset="100%" stop-color="#9333ea"/>
      </linearGradient>
      <radialGradient id="${id}-glow" cx="0.92" cy="0.1" r="0.72">
        <stop offset="0%" stop-color="#f472b6" stop-opacity="0.38"/>
        <stop offset="100%" stop-color="#4338ca" stop-opacity="0"/>
      </radialGradient>
    `;
    bg = `url(#${id}-grad)`;
    stroke = '#5b21b6';
    kickerColor = 'rgba(255,255,255,0.82)';
    numColor = '#ffffff';
    descColor = 'rgba(255,255,255,0.88)';
    badgeColor = '#ffffff';
    extraBg = `<rect width="${w.toFixed(3)}" height="${h}" fill="url(#${id}-glow)"/>`;
  } else if (theme === 'obsidian') {
    defs += `
      <linearGradient id="${id}-grad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#171333"/>
        <stop offset="100%" stop-color="#0f0c21"/>
      </linearGradient>
      <radialGradient id="${id}-glow" cx="0.85" cy="0.88" r="0.65">
        <stop offset="0%" stop-color="#db2777" stop-opacity="0.32"/>
        <stop offset="55%" stop-color="#7c3aed" stop-opacity="0.14"/>
        <stop offset="100%" stop-color="#0f0c21" stop-opacity="0"/>
      </radialGradient>
    `;
    bg = `url(#${id}-grad)`;
    stroke = '#2c2552';
    kickerColor = '#f9a8d4';
    numColor = '#ffffff';
    descColor = 'rgba(237,233,254,0.84)';
    badgeColor = '#f472b6';
    extraBg = `<rect width="${w.toFixed(3)}" height="${h}" fill="url(#${id}-glow)"/>`;
  } else {
    defs += `
      <linearGradient id="${id}-grad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#ffffff"/>
        <stop offset="100%" stop-color="#fdf2f8"/>
      </linearGradient>
      <radialGradient id="${id}-glow" cx="0.88" cy="0.16" r="0.65">
        <stop offset="0%" stop-color="#fbcfe8" stop-opacity="0.45"/>
        <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
      </radialGradient>
    `;
    bg = `url(#${id}-grad)`;
    stroke = '#e9d5ea';
    kickerColor = C.ROSE_DEEP;
    numColor = C.INK;
    descColor = C.INK_SOFT;
    badgeColor = C.ROSE;
    extraBg = `<rect width="${w.toFixed(3)}" height="${h}" fill="url(#${id}-glow)"/>`;
  }

  defs += `
    <linearGradient id="${id}-sheen" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0"/>
      <stop offset="50%" stop-color="#ffffff" stop-opacity="${theme === 'pearl' ? '0.5' : '0.18'}"/>
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
    </linearGradient>
  `;

  const body = `
  <g style="${STATIC ? '' : `opacity:0;animation:tilein 0.65s cubic-bezier(.2,.8,.2,1) ${delay}s forwards`}">
    <g clip-path="url(#${id}-clip)">
      <rect width="${w.toFixed(3)}" height="${h}" fill="${bg}"/>
      ${extraBg}
      ${STATIC ? '' : `<rect x="0" y="0" width="90" height="${h}" fill="url(#${id}-sheen)" style="animation:sheen 6.5s ease-in-out ${(0.9 + pos * 0.6).toFixed(1)}s infinite"/>`}
      <!-- Accent pulse ring top-right -->
      <circle cx="${(w - 28).toFixed(1)}" cy="30" r="4" fill="${badgeColor}" opacity="0.9"/>
      ${STATIC ? '' : `<circle cx="${(w - 28).toFixed(1)}" cy="30" r="4" fill="none" stroke="${badgeColor}" stroke-width="1.4" style="transform-origin:${(w - 28).toFixed(1)}px 30px;animation:ring 3s ease-out ${(0.6 + pos * 0.4).toFixed(1)}s infinite"/>`}

      <text x="26" y="36" class="mono" font-size="10.5" fill="${kickerColor}" letter-spacing="2.2">${esc(kicker)}</text>
      ${countUpText({ x: 26, y: 108, target, suffix, fontSize: 38, fill: numColor, start: 0.3 + pos * 0.12 })}
      <text x="26" y="148" class="sans" font-size="12.5" fill="${descColor}">${esc(desc1)}</text>
      <text x="26" y="167" class="sans" font-size="12.5" fill="${descColor}">${esc(desc2)}</text>
      <text x="${(w - 26).toFixed(1)}" y="186" text-anchor="end" class="sans-b" font-size="13" fill="${badgeColor}">↗</text>
    </g>
    <rect x="0.5" y="0.5" width="${(w - 1).toFixed(3)}" height="${h - 1}" rx="20" fill="none" stroke="${stroke}" stroke-width="1"/>
  </g>
  `;

  return svgWrap({ w, h, left, right, label, defs, body, fontCss });
}

function buildSectionTitle(mode, fontCss) {
  const w = W;
  const h = 64;
  const isDark = mode === 'dark';
  const mainColor = isDark ? '#f4f2ff' : C.INK;
  const grad1 = isDark ? '#a5b4fc' : C.INDIGO;
  const grad2 = isDark ? '#f472b6' : C.ROSE;
  const lineCol = isDark ? '#322d55' : C.RULE_STRONG;

  const defs = `
    <linearGradient id="title-grad-${mode}" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${grad1}"/>
      <stop offset="100%" stop-color="${grad2}"/>
    </linearGradient>
  `;

  const body = `
    <text x="4" y="42" class="serif" font-size="31" fill="${mainColor}" letter-spacing="-0.6">Selected <tspan class="serif-it" fill="url(#title-grad-${mode})">repositories</tspan></text>
    <line x1="336" y1="33" x2="${w - 4}" y2="33" stroke="${lineCol}" stroke-width="1"/>
  `;

  return svgWrap({
    w,
    h,
    bottom: 0,
    label: 'Selected repositories',
    defs,
    body,
    fontCss,
  });
}

function buildRepoCard(repo, idx, repoData, fontCss) {
  const w = TILE_W;
  const h = 188;
  const left = 4 * idx;
  const right = 8 - 4 * idx;
  const delay = (0.18 + idx * 0.08).toFixed(2);
  const stars = repoData?.stars ?? 2;
  const lang = repoData?.language || repo.lang;
  const lines = wrapLines(repo.desc, 35, 3);

  const descSvg = lines
    .map(
      (ln, i) =>
        `<text x="24" y="${96 + i * 18.5}" class="sans" font-size="12.5" fill="${C.INK_SOFT}">${esc(ln)}</text>`,
    )
    .join('\n');

  const defs = `
    <linearGradient id="repo-bg-${idx}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${C.SURFACE}"/>
      <stop offset="100%" stop-color="${C.PAPER}"/>
    </linearGradient>
  `;

  const body = `
  <g style="${STATIC ? '' : `opacity:0;animation:tilein 0.6s cubic-bezier(.2,.8,.2,1) ${delay}s forwards`}">
    ${cardFrame(w, h, 18, `url(#repo-bg-${idx})`, C.RULE)}
    <rect x="24" y="25" width="9" height="9" rx="2.5" fill="${repo.dot}"/>
    <text x="41" y="33.5" class="mono" font-size="9.5" fill="${C.MUTED}" letter-spacing="1.4">${esc(repo.badge)}</text>
    <text x="${(w - 22).toFixed(1)}" y="34" text-anchor="end" class="sans-b" font-size="13" fill="${repo.dot}">↗</text>

    <text x="24" y="66" class="serif" font-size="22" fill="${C.INK}" letter-spacing="-0.4">${esc(repo.slug)}</text>
    ${descSvg}

    <line x1="24" y1="146" x2="${(w - 24).toFixed(1)}" y2="146" stroke="${C.RULE}" stroke-width="1"/>
    <text x="24" y="168" class="mono" font-size="10.2" fill="${C.MUTED}">${esc(lang)}</text>
    <text x="${(w - 24).toFixed(1)}" y="168" text-anchor="end" class="mono" font-size="10.5" fill="${C.INK_SOFT}">★ ${stars}</text>
  </g>
  `;

  return svgWrap({
    w,
    h,
    left,
    right,
    label: `${repo.slug} — ${repo.desc}`,
    defs,
    body,
    fontCss,
  });
}

async function main() {
  const data = JSON.parse(await fs.readFile(DATA_PATH, 'utf8'));
  const fontCss = await loadFontFaceCss();
  await fs.mkdir(CARDS_DIR, { recursive: true });

  const outputs = [
    ['hero.svg', await buildHero(fontCss)],
    ['heatmap.svg', buildHeatmap(data, fontCss)],
    ['activity.svg', buildActivity(data, fontCss)],
    [
      'build.svg',
      buildBentoTile({
        pos: 0,
        kicker: 'BUILD',
        target: data.repos?.count ?? 16,
        suffix: ' repos',
        desc1: 'Full-stack & web apps in Node.js,',
        desc2: 'React, Java, PHP & MySQL.',
        theme: 'indigo',
        fontCss,
        label: `BUILD: ${data.repos?.count ?? 16} repositories`,
      }),
    ],
    [
      'solve.svg',
      buildBentoTile({
        pos: 1,
        kicker: 'SOLVE',
        target: 700,
        suffix: '+ solved',
        desc1: PROFILE.solveDesc1,
        desc2: PROFILE.solveDesc2,
        theme: 'obsidian',
        fontCss,
        label: 'SOLVE: 700+ DSA problems solved',
      }),
    ],
    [
      'learn.svg',
      buildBentoTile({
        pos: 2,
        kicker: 'LEARN',
        target: PROFILE.certsCount,
        suffix: ' certs',
        desc1: PROFILE.learnDesc1,
        desc2: PROFILE.learnDesc2,
        theme: 'pearl',
        fontCss,
        label: `LEARN: ${PROFILE.certsCount} certifications & ${PROFILE.cgpa} CGPA`,
      }),
    ],
    ['title-coding-dark.svg', buildSectionTitle('dark', fontCss)],
    ['title-coding-light.svg', buildSectionTitle('light', fontCss)],
  ];

  REPO_CARDS.forEach((repo, i) => {
    outputs.push([
      `repo-${repo.slug}.svg`,
      buildRepoCard(repo, i, data.repos?.selected?.[repo.slug], fontCss),
    ]);
  });

  for (const [name, content] of outputs) {
    const outPath = path.join(CARDS_DIR, name);
    await fs.writeFile(outPath, content, 'utf8');
    console.log(`Generated cards/${name} (${Math.round(content.length / 1024)} KB)`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
