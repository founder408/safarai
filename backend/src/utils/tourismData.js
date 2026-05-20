import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA_PATH = join(__dirname, '../data/tourism_data.json');

let cached = null;

export function loadTourismData() {
  if (!cached) {
    cached = JSON.parse(readFileSync(DATA_PATH, 'utf-8'));
  }
  return cached;
}

const CITY_ALIASES = [
  { id: 'samarkand', aliases: ['samarqand', 'samarkand', 'самарканд'] },
  { id: 'tashkent', aliases: ['tashkent', 'toshkent', 'ташкент'] },
  { id: 'bukhara', aliases: ['bukhara', 'buxoro', 'бухара'] },
  { id: 'khiva', aliases: ['khiva', 'xiva', 'хива'] },
];

/** Resolve input to canonical city id (samarkand, tashkent, bukhara, khiva) */
export function resolveCityKey(input = '') {
  const lower = String(input).toLowerCase().trim();
  for (const { id, aliases } of CITY_ALIASES) {
    if (aliases.some((a) => lower === a || lower.includes(a))) {
      return id;
    }
  }
  const data = loadTourismData();
  const direct = data.cities?.find((c) => c.id === lower || c.name.toLowerCase() === lower);
  if (direct) return direct.id;
  return lower.replace(/\s+/g, '_') || 'samarkand';
}

export function getCity(cityKey) {
  const key = resolveCityKey(cityKey);
  return loadTourismData().cities?.find((c) => c.id === key) ?? null;
}

export function getCityDisplayName(cityKey) {
  return getCity(cityKey)?.name ?? cityKey;
}

export function getCities() {
  return loadTourismData().cities ?? [];
}

export function getAttractionsByCity(cityKey, limit = 20) {
  const key = resolveCityKey(cityKey);
  const list = (loadTourismData().attractions ?? []).filter((a) => a.city === key);
  return list.slice(0, limit).map(formatAttraction);
}

export function getHotelsByCity(cityKey, budgetCategory = 'mid', limit = 10) {
  const key = resolveCityKey(cityKey);
  const cat = budgetCategory?.toLowerCase() || 'mid';
  const list = (loadTourismData().hotels ?? []).filter(
    (h) => h.city === key && h.category === cat
  );
  if (!list.length) {
    const any = (loadTourismData().hotels ?? []).filter((h) => h.city === key);
    return any.slice(0, limit).map((h) => formatHotel(h, cat));
  }
  return list.slice(0, limit).map((h) => formatHotel(h, cat));
}

export function getAllHotelsByCity(cityKey) {
  const key = resolveCityKey(cityKey);
  return (loadTourismData().hotels ?? []).filter((h) => h.city === key).map((h) =>
    formatHotel(h, h.category)
  );
}

export function getRestaurantsByCity(cityKey, limit = 10) {
  const key = resolveCityKey(cityKey);
  return (loadTourismData().restaurants ?? [])
    .filter((r) => r.city === key)
    .slice(0, limit)
    .map(formatRestaurant);
}

export function getCulturalTipsByCity(cityKey) {
  const raw = String(cityKey).toLowerCase();
  const key = raw === 'all' ? 'all' : resolveCityKey(cityKey);
  const data = loadTourismData();
  const tips = [];

  for (const block of data.cultural_tips ?? []) {
    if (block.city === 'all' && key === 'all') {
      for (const tip of block.tips ?? []) {
        tips.push({
          tip,
          category: block.category,
          city: 'Umumiy',
          source: 'local',
        });
      }
      continue;
    }
    if (key !== 'all' && (block.city === 'all' || block.city === key)) {
      for (const tip of block.tips ?? []) {
        tips.push({
          tip,
          category: block.category,
          city: block.city === 'all' ? 'Umumiy' : getCityDisplayName(key),
          source: 'local',
        });
      }
    }
  }
  return tips;
}

export function getTransportRoute(fromCity, toCity) {
  const fromKey = resolveCityKey(fromCity);
  const toKey = resolveCityKey(toCity);
  const route = (loadTourismData().transport ?? []).find(
    (t) => t.from === fromKey && t.to === toKey
  );
  if (!route) return null;

  return {
    from: fromKey,
    to: toKey,
    fromName: getCityDisplayName(fromKey),
    toName: getCityDisplayName(toKey),
    options: (route.options ?? []).map(formatTransportOption),
  };
}

export function getTransportOptions(fromCity, toCity) {
  const route = getTransportRoute(fromCity, toCity);
  if (route) {
    return route.options.map((opt) => ({
      ...opt,
      from: route.fromName,
      to: route.toName,
      source: 'local',
    }));
  }
  const fromName = getCityDisplayName(fromCity);
  const toName = getCityDisplayName(toCity);
  return [
    {
      mode: 'train',
      duration: "soatini tekshiring",
      price: '$15–60',
      notes: `Afrosiyob yoki mahalliy poezd — ${fromName} → ${toName}`,
      from: fromName,
      to: toName,
      source: 'local',
    },
  ];
}

function formatAttraction(a) {
  return {
    id: a.id,
    name: a.name,
    type: a.category,
    category: a.category,
    description: a.description,
    price_usd: a.price_usd,
    price_uzs: a.price_uzs,
    duration: a.visit_duration_hours ? `${a.visit_duration_hours} soat` : '2 soat',
    visit_duration_hours: a.visit_duration_hours,
    best_time: a.best_time,
    tips: a.tips,
    tags: a.tags,
    open_hours: a.open_hours,
    city: a.city,
    source: 'local',
  };
}

function formatHotel(h, budgetCategory) {
  const priceRange =
    h.category === 'budget' ? '$' : h.category === 'luxury' ? '$$$' : '$$';
  return {
    id: h.id,
    name: h.name,
    stars: Math.round(h.rating) || 4,
    rating: h.rating,
    price_usd_per_night: h.price_per_night_usd,
    price_per_night_usd: h.price_per_night_usd,
    priceRange,
    budget_category: budgetCategory || h.category,
    description: h.description,
    amenities: h.amenities,
    distance_to_center: h.distance_to_center,
    city: h.city,
    source: 'local',
  };
}

function formatRestaurant(r) {
  return {
    id: r.id,
    name: r.name,
    cuisine: r.cuisine?.replace(/_/g, ' ') || 'O\'zbek',
    price_usd: r.avg_price_usd,
    avg_price_usd: r.avg_price_usd,
    price_range: r.price_range,
    rating: r.rating,
    must_try: r.must_try,
    dishes: r.must_try,
    description: r.tips,
    tips: r.tips,
    open_hours: r.open_hours,
    city: r.city,
    source: 'local',
  };
}

function formatTransportOption(opt) {
  return {
    mode: opt.type?.replace(/_/g, ' ') || opt.name || 'transport',
    name: opt.name,
    duration: opt.duration,
    price: opt.price_usd != null ? `$${opt.price_usd}` : undefined,
    price_usd: opt.price_usd,
    notes: opt.frequency || '',
    frequency: opt.frequency,
  };
}

/** Legacy shape for GET /api/plan/tourism-data and chat fallback */
export function getLegacyRegions() {
  return getCities().map((c) => ({
    id: c.id,
    name: c.name,
    country: c.country,
    description: c.description,
    attractions: getAttractionsByCity(c.id, 8).map((a) => a.name),
    bestSeason: (c.best_season || []).join(', '),
    avgDailyBudgetUSD: c.category === 'luxury' ? '80+' : '40–80',
    language: c.language,
    currency: c.currency,
    timezone: c.timezone,
  }));
}

export function getTourismPayload() {
  const data = loadTourismData();
  return {
    ...data,
    regions: getLegacyRegions(),
    tips: getCulturalTipsByCity('all').map((t) => t.tip),
  };
}
