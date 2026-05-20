const TIME_SLOTS = {
  morning: '09:00 - 12:00',
  afternoon: '13:00 - 17:00',
  evening: '18:00 - 21:00',
};

export function placeholderImage(name, city) {
  const label = encodeURIComponent(`${name} - ${city}`);
  return `https://placehold.co/800x500/e0f2fe/0369a1?text=${label}`;
}

function findByName(items, name) {
  if (!name || !items?.length) return null;
  const lower = String(name).toLowerCase();
  return items.find(
    (item) =>
      item.name?.toLowerCase().includes(lower) ||
      lower.includes(item.name?.toLowerCase())
  );
}

export function toTimeBlock(value, slot, attractions, city) {
  if (value && typeof value === 'object' && value.activity) {
    const matched = findByName(attractions, value.activity);
    return {
      time: value.time || TIME_SLOTS[slot],
      activity: value.activity,
      description: value.description || matched?.description || '',
      duration: value.duration || '2-3 soat',
      price_usd: value.price_usd ?? matched?.price_usd ?? 5,
      tips: value.tips || value.tip || '',
      image_url: value.image_url || placeholderImage(value.activity, city),
      rating: value.rating ?? matched?.rating ?? null,
    };
  }

  const text = typeof value === 'string' ? value : value?.activity || 'Sayohat';
  const matched = findByName(attractions, text);
  return {
    time: TIME_SLOTS[slot],
    activity: text,
    description: matched?.description || text,
    duration: '2-3 soat',
    price_usd: matched?.price_usd ?? 5,
    tips: '',
    image_url: placeholderImage(text, city),
    rating: matched?.rating ?? null,
  };
}

export function enrichHotel(hotel, hotels, city) {
  const name = typeof hotel === 'string' ? hotel : hotel?.name;
  const matched = findByName(hotels, name) || hotels?.[0];

  return {
    name: name || matched?.name || 'Mehmonxona',
    rating: hotel?.rating ?? matched?.rating ?? matched?.stars ?? 4.0,
    price_usd_per_night:
      hotel?.price_usd_per_night ??
      hotel?.price_per_night_usd ??
      matched?.price_usd_per_night ??
      matched?.price_per_night_usd ??
      50,
    description: hotel?.description || matched?.description || '',
    stars: hotel?.stars ?? matched?.stars ?? Math.round(matched?.rating || 4),
    amenities: hotel?.amenities ?? matched?.amenities,
    distance_to_center:
      hotel?.distance_to_center ?? hotel?.distance ?? matched?.distance_to_center ?? matched?.distance,
    price_range: matched?.priceRange,
    image_url: hotel?.image_url || placeholderImage(name || 'Hotel', city),
    source: matched?.source || 'enriched',
  };
}

export function enrichRestaurants(restaurants, ragRestaurants, city) {
  const list = Array.isArray(restaurants) ? restaurants : [];
  if (!list.length && ragRestaurants?.length) {
    return ragRestaurants.slice(0, 2).map((matched) => ({
      name: matched.name,
      cuisine: matched.cuisine || 'Mahalliy',
      rating: matched.rating ?? 4.3,
      price_usd: matched.price_usd ?? 10,
      description: matched.description || '',
      image_url: placeholderImage(matched.name, city),
    }));
  }

  return list.map((r) => {
    const name = typeof r === 'string' ? r : r?.name || r?.restaurant;
    const matched = findByName(ragRestaurants, name);
    return {
      name: name || matched?.name || 'Restoran',
      cuisine: r?.cuisine || matched?.cuisine || 'Mahalliy',
      rating: r?.rating ?? matched?.rating ?? 4.3,
      price_usd: r?.price_usd ?? r?.avg_price_usd ?? matched?.price_usd ?? 10,
      description: r?.description || r?.tip || matched?.description || '',
      must_try: r?.must_try || matched?.must_try,
      image_url: r?.image_url || placeholderImage(name || 'Restaurant', city),
    };
  });
}

function dayRestaurants(day) {
  if (day.restaurants?.length) return day.restaurants;
  if (day.dinner) {
    const d = day.dinner;
    return [
      {
        name: d.restaurant || d.name,
        cuisine: d.cuisine,
        price_usd: d.avg_price_usd,
        must_try: d.must_try,
      },
    ];
  }
  return [];
}

export function extractGeneralTips(rawPlan) {
  const tips = [];

  if (Array.isArray(rawPlan.general_tips)) {
    tips.push(...rawPlan.general_tips);
  }

  if (Array.isArray(rawPlan.cultural_tips)) {
    for (const item of rawPlan.cultural_tips) {
      if (typeof item === 'string') tips.push(item);
      else if (item?.tip) {
        tips.push(item.emoji ? `${item.emoji} ${item.tip}` : item.tip);
      }
    }
  }

  return tips.filter(Boolean);
}

export function extractTransportTips(rawPlan) {
  if (rawPlan.transport_tips) return rawPlan.transport_tips;

  const t = rawPlan.transport;
  if (!t) return null;

  return [t.getting_there, t.local_transport, t.tips].filter(Boolean).join(' ');
}

export function enrichItinerary(rawPlan, ragData, city) {
  const attractions = ragData.attractions || [];
  const hotels = [...(ragData.hotels || []), ...(rawPlan.hotels || [])];
  const restaurants = [...(ragData.restaurants || []), ...(rawPlan.restaurants || [])];

  const rawDays = rawPlan.itinerary || rawPlan.days || [];
  return rawDays.map((day, index) => ({
    day: day.day ?? index + 1,
    title: day.title || `${city} — Day ${index + 1}`,
    morning: toTimeBlock(day.morning, 'morning', attractions, city),
    afternoon: toTimeBlock(day.afternoon, 'afternoon', attractions, city),
    evening: toTimeBlock(day.evening, 'evening', attractions, city),
    hotel: enrichHotel(day.hotel || rawPlan.hotels?.[index] || rawPlan.hotels?.[0], hotels, city),
    restaurants: enrichRestaurants(dayRestaurants(day), restaurants, city),
  }));
}

export function buildRagContextString(ragData) {
  return JSON.stringify(
    {
      attractions: ragData.attractions,
      hotels: ragData.hotels,
      restaurants: ragData.restaurants,
      cultural_tips: ragData.culturalTips,
    },
    null,
    2
  );
}

export function parseEstimatedCost(rawPlan, budgetUsd, days) {
  if (rawPlan.estimated_total_cost_usd != null) {
    return Number(rawPlan.estimated_total_cost_usd);
  }
  if (budgetUsd != null) return Number(budgetUsd);
  const perDay = { budget: 50, mid: 100, luxury: 200 };
  return (perDay[rawPlan.budget] || 100) * (days || 3);
}
