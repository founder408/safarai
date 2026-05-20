const CITIES = [
  {
    id: 'samarkand',
    display: 'Samarqand',
    aliases: ['samarqand', 'samarkand', 'самарканд'],
  },
  {
    id: 'tashkent',
    display: 'Toshkent',
    aliases: ['tashkent', 'toshkent', 'ташкент'],
  },
  {
    id: 'bukhara',
    display: 'Buxoro',
    aliases: ['bukhara', 'buxoro', 'бухара'],
  },
  {
    id: 'khiva',
    display: 'Xiva',
    aliases: ['khiva', 'xiva', 'хива'],
  },
];

export function normalizeCity(input = '') {
  const raw = String(input).trim();
  const lower = raw.toLowerCase();

  for (const city of CITIES) {
    if (city.aliases.some((alias) => lower === alias || lower.includes(alias))) {
      return { display: city.display, id: city.id };
    }
  }

  const display = raw
    .split(/\s+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(' ');

  return {
    display: display || 'Samarqand',
    id: lower.replace(/[^a-z0-9]/g, '_') || 'samarkand',
  };
}

const VALID_BUDGETS = new Set(['budget', 'mid', 'luxury']);

export function normalizeBudget(budget) {
  const map = {
    budget: 'budget',
    low: 'budget',
    cheap: 'budget',
    mid: 'mid',
    moderate: 'mid',
    medium: 'mid',
    luxury: 'luxury',
    high: 'luxury',
    premium: 'luxury',
  };
  const key = map[String(budget || '').toLowerCase()];
  return key && VALID_BUDGETS.has(key) ? key : null;
}
