import { Router } from 'express';
import { travelCompanionChat } from '../services/alemllm.service.js';
import { buildRagContextString } from '../utils/planEnrichment.js';
import { generatePlanFromRequest } from './plan.js';
import {
  searchAttractions,
  searchHotels,
  searchRestaurants,
  getCulturalTips,
  queryKnowledge,
  formatChunksAsContext,
} from '../services/ragflow.service.js';

const router = Router();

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

const RAG_CITY_ALIASES = {
  Samarkand: 'Samarqand',
  Bukhara: 'Buxoro',
  Tashkent: 'Toshkent',
  Khiva: 'Xiva',
};

const REPLAN_PATTERNS = [
  /yomg['']?ir|rain|weather|ob-havo/i,
  /budget|byudjet|qimmat|arzon|kamay/i,
  /bola|charchadi|tired|kid|energy/i,
  /vaqt|time|hurry|tezroq/i,
  /yangi reja|replan|o['']?zgardi/i,
];

function normalizeCityName(city) {
  const key = String(city || '').trim().toLowerCase();
  return CITY_MAP[key] || city;
}

function ragCityName(normalizedCity) {
  return RAG_CITY_ALIASES[normalizedCity] || normalizedCity;
}

async function fetchRagContext(cityDisplay, budget = 'mid') {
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

function truncateForLlm(text, maxChars = 8000) {
  if (!text || text.length <= maxChars) return text;
  return `${text.slice(0, maxChars)}\n\n[... truncated for model context limit ...]`;
}

async function fetchMessageRagContext(city, userMessage) {
  const query = `${city} ${userMessage}`.trim();
  const result = await queryKnowledge(query, { topK: 4 });
  const chunks = result.chunks || [];
  const context = truncateForLlm(formatChunksAsContext(chunks), 6000);
  const usedLocalData = result.source !== 'ragflow' || Boolean(result.fallback);
  return { context, usedLocalData, source: result.source || 'local' };
}

function buildPlanContext(plan) {
  if (!plan) return null;
  return {
    plan_id: plan.plan_id,
    city: plan.city,
    days: plan.days || plan.total_days,
    budget: plan.budget,
    travelers: plan.travelers,
    estimated_total_cost_usd: plan.estimated_total_cost_usd,
    itinerary: plan.itinerary,
    general_tips: plan.general_tips,
    transport_tips: plan.transport_tips,
  };
}

function defaultPlanReply(plan, lang = 'uz') {
  const days = plan.days || plan.total_days || '?';
  const cost = plan.estimated_total_cost_usd ?? '—';
  const code = ['uz', 'ru', 'en'].includes(lang) ? lang : 'uz';

  if (code === 'ru') {
    return `Ваш маршрут по ${plan.city} готов! 🗺️\n\n${days} дней · Примерно $${cost} USD\n\nНажмите «Открыть полный маршрут» ниже, чтобы увидеть отели, рестораны и план по дням. Задайте любой вопрос, чтобы уточнить маршрут!`;
  }
  if (code === 'en') {
    return `Your ${plan.city} itinerary is ready! 🗺️\n\n${days} days · Est. $${cost} USD\n\nTap "View full itinerary" below to see hotels, restaurants, and day-by-day activities. Ask me anything to refine the plan!`;
  }
  return `${plan.city} marshrutingiz tayyor! 🗺️\n\n${days} kun · Taxminiy $${cost} USD\n\nMehmonxonalar, restoranlar va kunlik rejani ko'rish uchun pastdagi "To'liq marshrutni ko'rish" tugmasini bosing. Rejani yaxshilash uchun istalgan savol bering!`;
}

function detectReplan(message) {
  if (!message) return false;
  return REPLAN_PATTERNS.some((p) => p.test(message));
}

function adjustContextForReplan(context, message) {
  const next = { ...context, replan: true, replan_reason: message };
  if (/budget|byudjet|kamay|qimmat/i.test(message)) {
    if (context.budget === 'luxury') next.budget = 'mid';
    else if (context.budget === 'mid') next.budget = 'budget';
  }
  return next;
}

/**
 * POST /api/chat
 * Body: { messages: [{role, content}], city: string, context: object }
 */
router.post('/', async (req, res) => {
  const { messages, city, context = {} } = req.body;

  if (!Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ success: false, error: 'messages array is required' });
  }

  const normalizedCity = normalizeCityName(city || context.city || 'Samarkand');
  const lang = context.lang || req.body.lang || 'uz';
  let chatContext = { ...context, city: normalizedCity, lang };
  const budget = chatContext.budget || 'mid';

  const conversation = messages
    .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && m.content)
    .slice(-20)
    .map((m) => ({ role: m.role, content: String(m.content) }));

  const lastUserMessage =
    [...conversation].reverse().find((m) => m.role === 'user')?.content || '';

  const isReplan = chatContext.replan || detectReplan(lastUserMessage);
  if (isReplan) {
    chatContext = adjustContextForReplan(chatContext, lastUserMessage);
  }

  let plan = chatContext.plan || null;

  if ((chatContext.generate_plan || isReplan) && (!plan || isReplan)) {
    try {
      plan = await generatePlanFromRequest({
        city: normalizedCity,
        days: chatContext.days ?? 3,
        budget: chatContext.budget ?? budget,
        budget_usd: chatContext.budget_usd,
        travelers: chatContext.travelers ?? 2,
        interests: chatContext.interests ?? [],
        demo: chatContext.demo === true,
        lang,
      });
    } catch (err) {
      const status = err.status || 500;
      return res.status(status).json({ success: false, error: err.message });
    }
  }

  const [ragData, messageRag] = await Promise.all([
    fetchRagContext(normalizedCity, chatContext.budget ?? budget),
    fetchMessageRagContext(normalizedCity, lastUserMessage),
  ]);

  const staticRag = buildRagContextString(ragData);
  const ragContext = truncateForLlm(
    [messageRag.context, staticRag].filter(Boolean).join('\n\n---\n\n'),
    8000
  );
  const usedLocalData = messageRag.usedLocalData;
  const planContext = buildPlanContext(plan);

  let reply = await travelCompanionChat(conversation, {
    city: normalizedCity,
    context: chatContext,
    ragContext,
    planContext,
    lang,
  });

  const replanPrefixes = ['♻️ Yangi reja', '♻️ Новый план', '♻️ New plan'];
  if (isReplan && reply && !replanPrefixes.some((p) => reply.includes(p))) {
    const prefix = lang === 'ru' ? '♻️ Новый план:' : lang === 'en' ? '♻️ New plan:' : '♻️ Yangi reja:';
    reply = `${prefix}\n\n${reply}`;
  }

  if (plan && chatContext.generate_plan && !reply?.trim()) {
    reply = defaultPlanReply(plan, lang);
  }

  if (!reply) {
    return res.status(502).json({ success: false, error: 'Failed to get AI response' });
  }

  return res.json({
    success: true,
    reply,
    city: normalizedCity,
    usedLocalData,
    ragSource: messageRag.source,
    isReplan,
    ...(plan ? { plan } : {}),
  });
});

export default router;
