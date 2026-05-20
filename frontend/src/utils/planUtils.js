const CITY_META = {
  Samarqand: { display: 'Samarkand', flag: '🇺🇿', country: 'Uzbekistan' },
  Samarkand: { display: 'Samarkand', flag: '🇺🇿', country: 'Uzbekistan' },
  Buxoro: { display: 'Bukhara', flag: '🇺🇿', country: 'Uzbekistan' },
  Bukhara: { display: 'Bukhara', flag: '🇺🇿', country: 'Uzbekistan' },
  Xiva: { display: 'Khiva', flag: '🇺🇿', country: 'Uzbekistan' },
  Khiva: { display: 'Khiva', flag: '🇺🇿', country: 'Uzbekistan' },
  Toshkent: { display: 'Tashkent', flag: '🇺🇿', country: 'Uzbekistan' },
  Tashkent: { display: 'Tashkent', flag: '🇺🇿', country: 'Uzbekistan' },
  Almaty: { display: 'Almaty', flag: '🇰🇿', country: 'Kazakhstan' },
  Bishkek: { display: 'Bishkek', flag: '🇰🇬', country: 'Kyrgyzstan' },
};

export function getCityMeta(city) {
  return (
    CITY_META[city] || {
      display: city || 'Central Asia',
      flag: '🇺🇿',
      country: 'Uzbekistan',
    }
  );
}

export function loadPlan(id, locationState) {
  const fromNav = locationState?.plan ?? locationState;
  if (fromNav && (fromNav.plan_id === id || fromNav.city)) {
    return fromNav;
  }
  try {
    const fromSession = sessionStorage.getItem(`plan_${id}`);
    if (fromSession) return JSON.parse(fromSession);
    const fromLocal = localStorage.getItem(`plan_${id}`);
    if (fromLocal) return JSON.parse(fromLocal);
  } catch {
    return null;
  }
  return null;
}

export function collectHotels(itinerary) {
  const map = new Map();
  for (const day of itinerary || []) {
    const h = day.hotel;
    if (!h) continue;
    const name = typeof h === 'string' ? h : h.name;
    if (name && !map.has(name)) {
      map.set(name, typeof h === 'string' ? { name: h } : { ...h });
    }
  }
  return [...map.values()];
}

export function collectRestaurants(itinerary, defaultCity) {
  const map = new Map();
  for (const day of itinerary || []) {
    for (const r of day.restaurants || []) {
      const name = typeof r === 'string' ? r : r.name;
      if (name && !map.has(name)) {
        map.set(name, {
          ...(typeof r === 'string' ? { name: r, cuisine: 'Local' } : r),
          city: defaultCity,
        });
      }
    }
  }
  return [...map.values()];
}

export function extractRoute(plan) {
  const cities = [];
  const legs = [];
  const seen = new Set();

  function addCity(name) {
    const trimmed = name?.trim();
    if (!trimmed || seen.has(trimmed.toLowerCase())) return;
    seen.add(trimmed.toLowerCase());
    cities.push(getCityMeta(trimmed).display || trimmed);
  }

  if (plan?.city) addCity(plan.city);

  for (const day of plan?.itinerary || []) {
    for (const slot of ['morning', 'afternoon', 'evening']) {
      const block = day[slot];
      if (!block?.activity) continue;

      const arrowMatch = block.activity.match(/(.+?)\s*→\s*(.+)/);
      if (arrowMatch) {
        addCity(arrowMatch[1].replace(/travel\s*/i, '').trim());
        addCity(arrowMatch[2].replace(/\(.*\)/, '').trim());
        legs.push({
          mode: /train|poyezd/i.test(block.activity) ? 'Train' : 'Transport',
          duration: block.duration || '—',
          price: block.price_usd != null ? `$${block.price_usd}` : '—',
        });
      }
    }
  }

  if (cities.length === 0 && plan?.city) {
    cities.push(getCityMeta(plan.city).display);
  }

  return { cities, legs };
}

export function groupRestaurantsByCity(restaurants) {
  const groups = {};
  for (const r of restaurants) {
    const city = r.city || 'Local picks';
    if (!groups[city]) groups[city] = [];
    groups[city].push(r);
  }
  return groups;
}
