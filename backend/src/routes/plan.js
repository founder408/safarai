import { Router } from 'express';
import { randomUUID } from 'crypto';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { chatFollowUp, translateTravelPlan } from '../services/alemllm.service.js';
import { runPipeline, LANGFLOW_MODE } from '../services/langflow.service.js';
import {
  searchAttractions,
  searchHotels,
  searchRestaurants,
  getCulturalTips,
  queryKnowledge,
  formatChunksAsContext,
} from '../services/ragflow.service.js';
import { normalizeBudget } from '../utils/cityNormalizer.js';
import {
  enrichItinerary,
  buildRagContextString,
  parseEstimatedCost,
  extractGeneralTips,
  extractTransportTips,
} from '../utils/planEnrichment.js';
import { savePlan, getPlan, getPlanCount } from '../store/planStore.js';
import { logPlanRequest } from '../utils/requestLogger.js';
import { getTourismPayload, getCities, getCulturalTipsByCity } from '../utils/tourismData.js';

const router = Router();
const __dirname = dirname(fileURLToPath(import.meta.url));
const demoPlanTemplate = JSON.parse(
  readFileSync(join(__dirname, '../data/demo_plan.json'), 'utf-8')
);

const CITY_MAP = {
  samarkand: 'Samarkand',
  samarqand: 'Samarkand',
  bukhara: 'Bukhara',
  buxoro: 'Bukhara',
  tashkent: 'Tashkent',
  toshkent: 'Tashkent',
  khiva: 'Khiva',
  xiva: 'Khiva',
  almaty: 'Almaty',
  bishkek: 'Bishkek',
  fergana: "Farg'ona",
  fargona: "Farg'ona",
  astana: 'Astana',
  nukus: 'Nukus',
};

/** Map English display names to legacy RAG/tourism keys */
const RAG_CITY_ALIASES = {
  Samarkand: 'Samarqand',
  Bukhara: 'Buxoro',
  Tashkent: 'Toshkent',
  Khiva: 'Xiva',
};

function normalizeCityName(city) {
  const key = String(city || '').trim().toLowerCase();
  return CITY_MAP[key] || city;
}

function ragCityName(normalizedCity) {
  return RAG_CITY_ALIASES[normalizedCity] || normalizedCity;
}

function isDemoRequest(body, normalizedCity, numDays) {
  if (body.demo === true) return true;
  const raw = String(body.city || '').toLowerCase();
  const isSamarkand =
    raw.includes('samarqand') ||
    raw.includes('samarkand') ||
    normalizedCity === 'Samarkand';
  return isSamarkand && numDays === 3;
}

function getDemoPlan(city, days, budget) {
  const numDays = parseInt(days, 10) || 3;
  return {
    city,
    country: 'Uzbekistan',
    total_days: numDays,
    days: numDays,
    budget,
    estimated_total_cost_usd:
      budget === 'budget' ? 90 : budget === 'mid' ? 180 : budget === 'luxury' ? 400 : 180,
    itinerary: Array.from({ length: numDays }, (_, i) => ({
      day: i + 1,
      title: `${city} — Day ${i + 1}`,
      morning: {
        time: '09:00',
        activity: 'Registon Square',
        description: 'Explore the iconic Registon ensemble',
        duration: '2.5 hours',
        price_usd: 4,
        tip: 'Go early to avoid crowds',
      },
      afternoon: {
        time: '14:00',
        activity: 'Shah-i-Zinda Necropolis',
        description: 'UNESCO World Heritage site',
        duration: '1.5 hours',
        price_usd: 3,
        tip: 'Dress modestly',
      },
      evening: {
        time: '18:00',
        activity: 'Old City Walk',
        description: 'Explore the historic old city at sunset',
        duration: '1 hour',
        price_usd: 0,
        tip: 'Beautiful golden hour photos',
      },
      dinner: {
        restaurant: 'Plov Centre',
        cuisine: 'uzbek',
        must_try: ['osh', 'shashlik', 'non'],
        avg_price_usd: 6,
      },
    })),
    hotels: [
      {
        name: budget === 'luxury' ? 'Silk Road Samarkand' : 'Antica B&B',
        category: budget,
        price_per_night_usd: budget === 'budget' ? 20 : budget === 'mid' ? 45 : 150,
        rating: 4.5,
        amenities: ['wifi', 'breakfast'],
        distance: '5 min to Registon',
        description: 'Comfortable stay in the heart of the city',
      },
    ],
    restaurants: [
      {
        name: 'Plov Centre Samarkand',
        cuisine: 'uzbek',
        price_range: budget,
        avg_price_usd: 6,
        must_try: ['samarqand oshi', 'shashlik'],
        rating: 4.7,
        tip: 'Plov is served until 3pm only!',
      },
    ],
    cultural_tips: [
      { emoji: '🕌', tip: 'Cover shoulders and knees when visiting mosques' },
      { emoji: '🥖', tip: 'Bread (non) is sacred — never place it upside down' },
      { emoji: '🛍️', tip: 'Bargaining is normal in bazaars — start at 50% of asking price' },
      { emoji: '📸', tip: 'Ask permission before photographing locals' },
    ],
    transport: {
      getting_there: 'Afrosiyob express train from Tashkent — 2h 10min, $15',
      local_transport: 'Yandex.Taxi recommended — cheap and reliable',
      tips: 'Download Yandex.Taxi app before arriving',
    },
  };
}

function buildDemoPlanResponse() {
  const planId = randomUUID();
  const ragData = { attractions: [], hotels: [], restaurants: [], culturalTips: [] };
  const raw = {
    ...demoPlanTemplate,
    city: demoPlanTemplate.city,
    days: demoPlanTemplate.days,
  };
  return finalizePlan({
    planId,
    normalizedCity: demoPlanTemplate.city,
    numDays: demoPlanTemplate.days,
    budget: demoPlanTemplate.budget,
    travelers: 2,
    rawPlan: raw,
    ragData,
    toolsUsed: ['SafarAI Demo', 'RAGFlow', 'AlemLLM'],
    source: 'demo',
    budget_usd: null,
    lang: 'uz',
  });
}

async function fetchRagContext(cityDisplay, budget) {
  const ragCity = ragCityName(cityDisplay);
  const [attractions, hotels, restaurants, culturalTips] = await Promise.allSettled([
    searchAttractions(ragCity, 10),
    searchHotels(ragCity, budget),
    searchRestaurants(ragCity),
    getCulturalTips(ragCity),
  ]);

  return {
    attractions: attractions.status === 'fulfilled' ? attractions.value : [],
    hotels: hotels.status === 'fulfilled' ? hotels.value : [],
    restaurants: restaurants.status === 'fulfilled' ? restaurants.value : [],
    culturalTips: culturalTips.status === 'fulfilled' ? culturalTips.value : [],
  };
}

function formatPlanResponse({
  planId,
  city,
  days,
  budget,
  travelers,
  itinerary,
  generalTips,
  estimatedTotal,
  transportTips,
  toolsUsed,
  source,
  lang = 'uz',
}) {
  return {
    success: true,
    plan_id: planId,
    city,
    days,
    budget,
    travelers: travelers ?? 2,
    lang,
    generated_at: new Date().toISOString(),
    tools_used: toolsUsed,
    itinerary,
    general_tips: generalTips,
    estimated_total_cost_usd: estimatedTotal,
    transport_tips: transportTips,
    ...(source ? { source } : {}),
  };
}

function finalizePlan({
  planId,
  normalizedCity,
  numDays,
  budget,
  travelers,
  rawPlan,
  ragData,
  toolsUsed,
  source,
  budget_usd,
  lang = 'uz',
}) {
  let itinerary = enrichItinerary(rawPlan, ragData, normalizedCity);

  if (!itinerary.length) {
    itinerary = enrichItinerary(getDemoPlan(normalizedCity, numDays, budget), ragData, normalizedCity);
  }

  const culturalTips = ragData.culturalTips || [];
  const generalTips = [
    ...extractGeneralTips(rawPlan),
    ...culturalTips.map((t) => (typeof t === 'string' ? t : t.tip)).filter(Boolean),
  ].filter((v, i, a) => a.indexOf(v) === i);

  const transportTips =
    extractTransportTips(rawPlan) ||
    'Local transport and taxis are widely available.';

  const response = formatPlanResponse({
    planId,
    city: normalizedCity,
    days: numDays,
    budget,
    travelers,
    itinerary,
    generalTips,
    estimatedTotal: parseEstimatedCost(rawPlan, budget_usd, numDays),
    transportTips,
    toolsUsed,
    source,
    lang,
  });

  savePlan(planId, {
    ...response,
    rawPlan,
    ragData,
    chatHistory: [],
  });

  return response;
}

/** Generate plan from request body — shared by /api/plan and /api/chat */
export async function generatePlanFromRequest(body) {
  const { city, days, budget, budget_usd, travelers, interests, demo, lang = 'uz' } = body;

  if (!city?.trim() || days == null || !budget) {
    const err = new Error('city, days va budget majburiy');
    err.status = 400;
    throw err;
  }

  const normalizedBudget = normalizeBudget(budget);
  if (!normalizedBudget) {
    const err = new Error('budget must be one of: budget, mid, luxury');
    err.status = 400;
    throw err;
  }

  const normalizedCity = normalizeCityName(city);
  const numDays = parseInt(days, 10);
  const numTravelers = parseInt(travelers, 10) || 2;
  const interestList = Array.isArray(interests) ? interests : interests ? [interests] : [];

  if (numDays < 1) {
    const err = new Error('days must be at least 1');
    err.status = 400;
    throw err;
  }

  console.log(`Generating plan: ${normalizedCity}, ${numDays} days, ${normalizedBudget} budget`);

  logPlanRequest({
    city: normalizedCity,
    days: numDays,
    budget: normalizedBudget,
    demo: demo === true || isDemoRequest(body, normalizedCity, numDays),
  });

  if (isDemoRequest(body, normalizedCity, numDays)) {
    const response = buildDemoPlanResponse();
    console.log('[Demo] Returning pre-generated Samarqand plan (no API calls)');
    return { ...response, demo: true };
  }

  const ragData = await fetchRagContext(normalizedCity, normalizedBudget);

  const pipelineResult = await runPipeline({
    city: normalizedCity,
    days: numDays,
    budget: normalizedBudget,
    interests: interestList,
    travelers: numTravelers,
    lang,
  });

  let rawPlan = pipelineResult.plan;
  let pipelineMode = pipelineResult.mode || LANGFLOW_MODE;

  let toolsUsed =
    pipelineMode === 'langflow'
      ? ['AlemLLM', 'RAGFlow', 'Langflow']
      : ['AlemLLM', 'RAGFlow'];
  let source = pipelineMode === 'langflow' ? 'langflow' : 'ai';

  if (!rawPlan) {
    console.warn('[Plan] AlemLLM failed — using fallback demo plan');
    rawPlan = getDemoPlan(normalizedCity, numDays, normalizedBudget);
    toolsUsed = ['RAGFlow (fallback)', 'Local data'];
    source = 'fallback';
  }

  const planId = randomUUID();
  return finalizePlan({
    planId,
    normalizedCity,
    numDays,
    budget: normalizedBudget,
    travelers: numTravelers,
    rawPlan,
    ragData,
    toolsUsed,
    source,
    budget_usd,
    lang,
  });
}

/** POST /api/plan — Generate new travel plan */
async function handleCreatePlan(req, res) {
  try {
    const response = await generatePlanFromRequest(req.body);
    return res.json(response);
  } catch (err) {
    if (err.status === 400) {
      return res.status(400).json({ success: false, error: err.message });
    }
    console.error('Plan generation error:', err);
    return res.status(500).json({ success: false, error: 'Reja yaratishda xatolik' });
  }
}

/** POST /api/plan/chat — Follow-up chat */
async function handleChat(req, res) {
  const { plan_id, message, history = [], messages, plan_context } = req.body;

  // Spec format: { messages, plan_context }
  if (messages && Array.isArray(messages)) {
    const reply = await chatFollowUp(messages, plan_context || null);
    return res.json({ success: true, reply });
  }

  // Frontend format: { plan_id, message, history }
  if (plan_id) {
    if (!message?.trim()) {
      return res.status(400).json({ success: false, error: 'message is required' });
    }

    const stored = getPlan(plan_id);
    if (!stored) {
      return res.status(404).json({ success: false, error: 'Reja topilmadi' });
    }

    const planContext = {
      city: stored.city,
      days: stored.days,
      budget: stored.budget,
      travelers: stored.travelers,
      itinerary: stored.itinerary,
      general_tips: stored.general_tips,
      estimated_total_cost_usd: stored.estimated_total_cost_usd,
    };

    const priorMessages = [
      ...(stored.chatHistory || []).slice(-6),
      ...history.slice(-4).map((h) => ({ role: h.role, content: h.content })),
      { role: 'user', content: message },
    ];

    const reply = await chatFollowUp(priorMessages, planContext);
    if (!reply) {
      return res.status(502).json({ success: false, error: 'Failed to get AI response' });
    }

    if (!stored.chatHistory) stored.chatHistory = [];
    stored.chatHistory.push({ role: 'user', content: message });
    stored.chatHistory.push({ role: 'assistant', content: reply });

    return res.json({
      success: true,
      plan_id,
      reply,
      city: stored.city,
    });
  }

  // General travel chat (no plan)
  if (!message?.trim()) {
    return res.status(400).json({ success: false, error: 'message is required' });
  }

  const rag = await queryKnowledge(message);
  const ragContext = formatChunksAsContext(rag.chunks);
  const dest = message.toLowerCase();
  const cities = getCities().filter(
    (c) =>
      c.name.toLowerCase().includes(dest) ||
      c.id.includes(dest) ||
      dest.includes(c.name.toLowerCase())
  );
  const localContext = JSON.stringify(
    {
      cities: cities.length ? cities : getCities(),
      tips: getCulturalTipsByCity('all').map((t) => t.tip),
    },
    null,
    2
  );
  const context = [localContext, ragContext].filter(Boolean).join('\n\n---\n\n');

  const chatMessages = [
    ...history.slice(-10).map((h) => ({ role: h.role, content: h.content })),
    {
      role: 'user',
      content: `Use this travel knowledge when answering:\n${context}\n\nUser question: ${message}`,
    },
  ];

  const reply = await chatFollowUp(chatMessages, null);
  if (!reply) {
    return res.status(502).json({ success: false, error: 'Failed to get AI response' });
  }

  return res.json({ success: true, reply, sources: rag.chunks?.length ? rag.chunks : undefined });
}

/** POST /api/plan/translate — Translate plan content to UI language */
async function handleTranslatePlan(req, res) {
  const { plan, lang = 'uz' } = req.body;
  if (!plan?.itinerary?.length) {
    return res.status(400).json({ success: false, error: 'plan with itinerary is required' });
  }

  try {
    const translated = await translateTravelPlan(plan, lang);
    return res.json({ success: true, plan: translated });
  } catch (err) {
    console.error('[Plan] Translation error:', err);
    return res.status(502).json({ success: false, error: 'Tarjima qilishda xatolik' });
  }
}

/** GET /api/plan/meta/stats — Usage stats */
function handleStats(_req, res) {
  res.json({
    success: true,
    total_plans: getPlanCount(),
    message: 'SafarAI is running',
  });
}

/** GET /api/plan/:id — Get saved plan */
function handleGetPlan(req, res) {
  const plan = getPlan(req.params.id);
  if (!plan) {
    return res.status(404).json({ success: false, error: 'Reja topilmadi' });
  }
  res.json(plan);
}

// Route order matters — specific paths before /:id
router.get('/meta/stats', handleStats);
router.get('/tourism-data', (_req, res) => {
  res.json(getTourismPayload());
});
router.post('/chat', handleChat);
router.post('/translate', handleTranslatePlan);
router.post('/', handleCreatePlan);
router.post('/generate', handleCreatePlan);
router.get('/:id', handleGetPlan);

export default router;
