import axios from 'axios';
import { config } from '../config.js';
import { getRagflowApiKey, isRagflowReachable } from './ragflowAuth.js';
import { getRagflowDatasetId } from '../utils/ragflowDataset.js';
import {
  resolveCityKey,
  getCityDisplayName,
  getCity,
  getAttractionsByCity,
  getHotelsByCity,
  getRestaurantsByCity,
  getCulturalTipsByCity,
  getTransportOptions as getLocalTransportOptions,
} from '../utils/tourismData.js';

const BUDGET_ALIASES = {
  budget: 'budget',
  mid: 'mid',
  middle: 'mid',
  moderate: 'mid',
  luxury: 'luxury',
  premium: 'luxury',
};

function normalizeCity(city = '') {
  return resolveCityKey(city);
}

function normalizeCityName(cityKey) {
  return getCityDisplayName(cityKey);
}

function isRagflowConfigured() {
  return isRagflowReachable();
}

function logSource(source) {
  if (source === 'ragflow') {
    console.log('Using RAGFlow');
  } else {
    console.log('Using local fallback data');
  }
}

function chunksToItems(chunks, city, type) {
  return chunks.slice(0, 50).map((chunk, index) => {
    let parsed = null;
    try {
      const text = (chunk.content || '').trim();
      if (text.startsWith('{') || text.startsWith('[')) {
        parsed = JSON.parse(text);
      }
    } catch {
      /* use raw content */
    }

    if (parsed && !Array.isArray(parsed)) {
      return { city, type, ...parsed, source: chunk.source || 'ragflow' };
    }

    return {
      id: index + 1,
      name: chunk.source || `Result ${index + 1}`,
      description: chunk.content || '',
      city,
      type,
      score: chunk.score,
      source: 'ragflow',
    };
  });
}

async function ragflowSearch(query, limit = 10) {
  if (!isRagflowConfigured()) {
    return null;
  }

  const apiKey = await getRagflowApiKey();
  if (!apiKey) {
    return null;
  }

  try {
    const baseUrl = config.RAGFLOW_API_URL.replace(/\/$/, '');
    const datasetId = getRagflowDatasetId();
    const body = {
      question: query,
      top_k: limit,
    };
    if (datasetId) {
      body.dataset_ids = [datasetId];
    }

    const response = await axios.post(
      `${baseUrl}/api/v1/retrieval`,
      body,
      {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        timeout: 30000,
      }
    );

    const rawChunks =
      response.data?.data?.chunks ?? response.data?.chunks ?? [];

    if (!rawChunks.length) {
      return null;
    }

    const chunks = rawChunks.map((c) => ({
      content: c.content ?? c.text ?? '',
      score: c.score ?? c.similarity,
      source: c.document_name ?? c.source,
    }));

    return chunks;
  } catch (err) {
    console.error('[RAGFlow] search failed:', err.response?.data || err.message);
    return null;
  }
}

async function fetchWithFallback(query, limit, fallbackFn) {
  const chunks = await ragflowSearch(query, limit);

  if (chunks?.length) {
    logSource('ragflow');
    return { items: chunks, source: 'ragflow', raw: true };
  }

  logSource('local');
  return { items: fallbackFn(), source: 'local', raw: false };
}

// --- Public API ---

export async function searchAttractions(city, limit = 10) {
  const cityKey = normalizeCity(city);
  const cityName = normalizeCityName(cityKey);
  const query = `attractions in ${cityName}`;

  const result = await fetchWithFallback(query, limit, () =>
    getAttractionsByCity(cityKey, limit).map((a) => ({ ...a, city: cityName }))
  );

  if (result.raw) {
    return chunksToItems(result.items, cityName, 'attraction').slice(0, limit);
  }
  return result.items;
}

export async function searchHotels(city, budget_category = 'mid') {
  const cityKey = normalizeCity(city);
  const cityName = normalizeCityName(cityKey);
  const category = BUDGET_ALIASES[budget_category?.toLowerCase()] || 'mid';
  const query = `${category} hotels in ${cityName}`;

  const result = await fetchWithFallback(query, 10, () =>
    getHotelsByCity(cityKey, category, 10).map((h) => ({
      ...h,
      city: cityName,
    }))
  );

  if (result.raw) {
    return chunksToItems(result.items, cityName, 'hotel').map((h) => ({
      ...h,
      budget_category: category,
      city: cityName,
    }));
  }
  return result.items;
}

export async function searchRestaurants(city) {
  const cityKey = normalizeCity(city);
  const cityName = normalizeCityName(cityKey);
  const query = `restaurants in ${cityName}`;

  const result = await fetchWithFallback(query, 10, () =>
    getRestaurantsByCity(cityKey, 10).map((r) => ({ ...r, city: cityName }))
  );

  if (result.raw) {
    return chunksToItems(result.items, cityName, 'restaurant');
  }
  return result.items;
}

export async function getCulturalTips(city) {
  const cityKey = normalizeCity(city);
  const cityName = normalizeCityName(cityKey);
  const query = `cultural tips and etiquette in ${cityName} Uzbekistan`;

  const result = await fetchWithFallback(query, 12, () => getCulturalTipsByCity(cityKey));

  if (result.raw) {
    return result.items.map((chunk, i) => ({
      id: i + 1,
      tip: chunk.content,
      city: cityName,
      source: 'ragflow',
    }));
  }

  return result.items.map((item) =>
    typeof item === 'string' ? { tip: item, city: cityName } : item
  );
}

export async function getTransportOptions(from_city, to_city) {
  const fromKey = normalizeCity(from_city);
  const toKey = normalizeCity(to_city);
  const fromName = normalizeCityName(fromKey);
  const toName = normalizeCityName(toKey);
  const query = `transport from ${fromName} to ${toName}`;

  const result = await fetchWithFallback(query, 5, () =>
    getLocalTransportOptions(from_city, to_city)
  );

  if (result.raw) {
    return chunksToItems(result.items, `${fromName}-${toName}`, 'transport').map((item) => ({
      ...item,
      from: fromName,
      to: toName,
    }));
  }
  return result.items;
}

export async function queryKnowledge(question, options = {}) {
  const { topK = 5 } = options;
  const chunks = await ragflowSearch(question, topK);

  if (chunks?.length) {
    logSource('ragflow');
    return { chunks, source: 'ragflow' };
  }

  logSource('local');
  const cityKey = normalizeCity(question);
  const cityMeta = getCity(cityKey);
  const fallbackChunks = [
    cityMeta && {
      content: JSON.stringify({ city: cityMeta, cultural_tips: getCulturalTipsByCity(cityKey) }),
      source: 'tourism_data.json',
    },
    {
      content: JSON.stringify({
        attractions: getAttractionsByCity(cityKey, 8),
        hotels: getHotelsByCity(cityKey, 'mid', 5),
        restaurants: getRestaurantsByCity(cityKey, 5),
      }),
      source: 'tourism_data.json',
    },
  ].filter(Boolean);

  return { chunks: fallbackChunks, fallback: true, source: 'local' };
}

export function formatChunksAsContext(chunks) {
  if (!chunks?.length) return '';
  return chunks
    .map((c, i) => `[${i + 1}] ${c.content}${c.source ? ` (source: ${c.source})` : ''}`)
    .join('\n\n');
}
