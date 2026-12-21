import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const USERNAME = 'Geethika-Tadi';
const SELECTED_REPOS = ['smart-tour-app', 'cloud_cart', 'predict_ai'];

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function parseArgs(argv) {
  const args = { fromFile: null, skipApi: false };
  for (let i = 2; i < argv.length; i += 1) {
    if (argv[i] === '--from-file' && argv[i + 1]) {
      args.fromFile = argv[i + 1];
      i += 1;
    } else if (argv[i] === '--skip-api') {
      args.skipApi = true;
    }
  }
  return args;
}

function extractAttr(tag, name) {
  const m = tag.match(new RegExp(`\\b${name}="([^"]*)"`, 'i'));
  return m ? m[1] : null;
}

function parseTooltipCount(text) {
  const clean = text.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  if (/^no contributions/i.test(clean)) return 0;
  const m = clean.match(/([\d,]+)\s+contributions?/i);
  if (m) return Number.parseInt(m[1].replace(/,/g, ''), 10);
  return 0;
}

function parseContributionsHtml(html) {
  const tooltips = new Map();
  const tipRe = /<tool-tip\b[^>]*for="([^"]+)"[^>]*>([\s\S]*?)<\/tool-tip>/gi;
  let tipMatch;
  while ((tipMatch = tipRe.exec(html)) !== null) {
    tooltips.set(tipMatch[1], parseTooltipCount(tipMatch[2]));
  }

  const days = [];
  const tdRe = /<td\b[^>]*data-date="([^"]+)"[^>]*>/gi;
  let tdMatch;
  while ((tdMatch = tdRe.exec(html)) !== null) {
    const tag = tdMatch[0];
    const date = extractAttr(tag, 'data-date');
    const levelRaw = extractAttr(tag, 'data-level');
    const id = extractAttr(tag, 'id');
    const level = levelRaw ? Number.parseInt(levelRaw, 10) : 0;
    const count = id && tooltips.has(id) ? tooltips.get(id) : 0;
    days.push({ date, count, level });
  }

  days.sort((a, b) => a.date.localeCompare(b.date));

  const totalMatch = html.match(/([\d,]+)\s+contributions?\s+in\s+the\s+last\s+year/i);
  const sumCounts = days.reduce((acc, d) => acc + d.count, 0);
  const total = totalMatch ? Number.parseInt(totalMatch[1].replace(/,/g, ''), 10) : sumCounts;

  let longestStreak = 0;
  let running = 0;
  let activeDays = 0;
  let busiestDay = { date: '', count: 0 };

  for (const d of days) {
    if (d.count > 0) {
      running += 1;
      activeDays += 1;
      if (running > longestStreak) longestStreak = running;
      if (d.count > busiestDay.count) busiestDay = { date: d.date, count: d.count };
    } else {
      running = 0;
    }
  }

  // Current streak: count back from last day, allowing today to be 0 if yesterday > 0
  let currentStreak = 0;
  let idx = days.length - 1;
  if (idx >= 0 && days[idx].count === 0) idx -= 1;
  while (idx >= 0 && days[idx].count > 0) {
    currentStreak += 1;
    idx -= 1;
  }

  // Group into months and keep last 12
  const monthBuckets = new Map();
  for (const d of days) {
    const key = d.date.slice(0, 7);
    monthBuckets.set(key, (monthBuckets.get(key) || 0) + d.count);
  }
  const allMonthKeys = Array.from(monthBuckets.keys()).sort();
  const last12Keys = allMonthKeys.slice(-12);
  const monthly = last12Keys.map((key) => {
    const monthNum = Number.parseInt(key.slice(5, 7), 10) - 1;
    return {
      key,
      label: MONTH_NAMES[monthNum] || key,
      count: monthBuckets.get(key) || 0,
    };
  });

  return {
    username: USERNAME,
    updated_at: new Date().toISOString(),
    total: sumCounts || total,
    header_total: total,
    current_streak: currentStreak,
    longest_streak: longestStreak,
    active_days: activeDays,
    total_days: days.length,
    busiest_day: busiestDay,
    monthly,
    days,
  };
}

async function fetchRepoMetadata(existingRepos) {
  const headers = {
    'User-Agent': 'Geethika-Profile-Cards/1.0',
    Accept: 'application/vnd.github+json',
  };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }
  try {
    const res = await fetch(`https://api.github.com/users/${USERNAME}/repos?per_page=100`, { headers });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const list = await res.json();
    const publicRepos = list.filter((r) => !r.fork && r.name !== USERNAME);
    const totalStars = list.reduce((sum, r) => sum + (r.stargazers_count || 0), 0);
    const selected = {};
    for (const name of SELECTED_REPOS) {
      const found = list.find((r) => r.name.toLowerCase() === name.toLowerCase());
      if (found) {
        selected[name] = {
          language: found.language || existingRepos?.selected?.[name]?.language || 'Web',
          stars: found.stargazers_count ?? 2,
          forks: found.forks_count ?? 0,
          updated_at: found.updated_at,
        };
      }
    }
    return {
      count: publicRepos.length,
      total_stars: totalStars,
      selected,
    };
  } catch (err) {
    console.warn(`Repo API fallback used: ${err.message}`);
    return existingRepos;
  }
}

async function main() {
  const args = parseArgs(process.argv);
  const outPath = path.join(ROOT, 'data', 'contributions.json');

  let existing = {};
  try {
    existing = JSON.parse(await fs.readFile(outPath, 'utf8'));
  } catch {
    // First run
  }

  let html;
  if (args.fromFile) {
    html = await fs.readFile(path.resolve(args.fromFile), 'utf8');
  } else {
    const res = await fetch(`https://github.com/users/${USERNAME}/contributions`, {
      headers: { 'User-Agent': 'Geethika-Profile-Cards/1.0' },
    });
    if (!res.ok) throw new Error(`Failed to fetch contributions: HTTP ${res.status}`);
    html = await res.text();
  }

  const parsed = parseContributionsHtml(html);

  const defaultRepos = {
    count: 16,
    total_stars: 17,
    selected: {
      'smart-tour-app': { language: 'Node.js · MongoDB', stars: 2, forks: 0 },
      'cloud_cart': { language: 'JavaScript · PHP', stars: 2, forks: 0 },
      'predict_ai': { language: 'HTML · CSS · JS', stars: 2, forks: 0 },
    },
  };

  parsed.repos = args.skipApi
    ? (existing.repos || defaultRepos)
    : await fetchRepoMetadata(existing.repos || defaultRepos);

  await fs.mkdir(path.dirname(outPath), { recursive: true });
  await fs.writeFile(outPath, JSON.stringify(parsed, null, 2) + '\n', 'utf8');

  console.log(
    `Updated ${outPath}: ${parsed.total} contributions, streak ${parsed.current_streak} (longest ${parsed.longest_streak}), ${parsed.active_days}/${parsed.total_days} active days, busiest ${parsed.busiest_day.count} (${parsed.busiest_day.date})`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
