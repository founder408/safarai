import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const LOG_DIR = join(__dirname, '../../logs');
const LOG_FILE = join(LOG_DIR, 'requests.json');

function ensureLogFile() {
  if (!existsSync(LOG_DIR)) {
    mkdirSync(LOG_DIR, { recursive: true });
  }
  if (!existsSync(LOG_FILE)) {
    writeFileSync(LOG_FILE, '[]', 'utf-8');
  }
}

function readEntries() {
  ensureLogFile();
  try {
    const raw = readFileSync(LOG_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/**
 * @param {{ city: string, days: number, budget: string, demo?: boolean }} entry
 */
export function logPlanRequest({ city, days, budget, demo = false }) {
  const entries = readEntries();
  entries.push({
    city,
    days: Number(days),
    budget,
    demo: Boolean(demo),
    timestamp: new Date().toISOString(),
  });
  const trimmed = entries.slice(-5000);
  writeFileSync(LOG_FILE, JSON.stringify(trimmed, null, 2), 'utf-8');
}

export function getRequestStats() {
  const entries = readEntries();
  const todayPrefix = new Date().toISOString().slice(0, 10);

  const plansToday = entries.filter((e) => e.timestamp?.startsWith(todayPrefix));

  const cityCount = {};
  for (const e of entries) {
    const key = e.city || 'Unknown';
    cityCount[key] = (cityCount[key] || 0) + 1;
  }

  const popular_cities = Object.entries(cityCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([city, count]) => ({ city, count }));

  return {
    total_plans: entries.length,
    plans_today: plansToday.length,
    popular_cities,
  };
}
