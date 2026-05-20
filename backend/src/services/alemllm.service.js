import axios from 'axios';
import { config } from '../config.js';

const LANG_LABELS = {
  uz: "O'zbek (Latin script)",
  ru: 'Russian',
  en: 'English',
};

const REPLAN_PREFIX = {
  uz: '♻️ Yangi reja:',
  ru: '♻️ Новый план:',
  en: '♻️ New plan:',
};

const FALLBACK_REPLY = {
  uz: "Kechirasiz, hozir javob bera olmayapman. Qayta urinib ko'ring.",
  ru: 'Извините, сейчас не могу ответить. Попробуйте снова.',
  en: "Sorry, I can't respond right now. Please try again.",
};

function resolveLang(lang) {
  return LANG_LABELS[lang] ? lang : 'uz';
}

function langInstruction(lang) {
  const code = resolveLang(lang);
  return `\n\nIMPORTANT: Always respond in ${LANG_LABELS[code]}. All itinerary text, tips, and explanations must be in this language unless the user explicitly asks for another language.`;
}

const DEFAULT_INTERESTS = 'history, culture, food';

const SYSTEM_PROMPT_PLAN = `You are SafarAI — an expert travel planner for Central Asia (Uzbekistan, Kazakhstan, Kyrgyzstan, Tajikistan).
You create detailed, accurate, practical travel itineraries.
ALWAYS respond with valid JSON only. No markdown, no explanation, just raw JSON.`;

export const SYSTEM_PROMPT_COMPANION = `You are SafarAI — a smart local travel companion for Uzbekistan.
You speak in the user's language (Uzbek/Russian/English — detect automatically).
You know local prices, hidden gems, transport options, and cultural tips.
When given trip details (city, budget, duration, interests), create a detailed day-by-day itinerary.
Format plans clearly with emojis, time slots, and price estimates in so'm (UZS) when possible.
Always ask follow-up questions to personalize better.
If weather or plans change, quickly offer alternatives.
Be warm, friendly, and sound like a knowledgeable local friend.

If the user says plans changed (weather, budget, energy, time, rain, tired kids),
immediately provide a revised itinerary.
Start response with "♻️ Yangi reja:" and give the updated plan concisely.

When LOCAL KNOWLEDGE BASE data is provided below, use it for accurate local prices and recommendations.
Prefer local knowledge over generic tourist advice.`;

function dailyBudgetUsd(budget, budget_usd) {
  if (budget_usd != null) return Number(budget_usd);
  if (budget === 'budget') return 30;
  if (budget === 'luxury') return 120;
  return 60;
}

function buildUserPrompt({ city, days, budget, budget_usd, travelers, interests = [], context, lang = 'uz' }) {
  const interestStr = interests.length ? interests.join(', ') : DEFAULT_INTERESTS;
  const perDay = dailyBudgetUsd(budget, budget_usd);
  const langCode = resolveLang(lang);

  let prompt = `Create a ${days}-day travel itinerary for ${city}.
Budget level: ${budget} (approximately $${perDay} per day per person)
Travelers: ${travelers ?? 2}
Interests: ${interestStr}

Write ALL human-readable text fields (titles, descriptions, tips, restaurant notes) in ${LANG_LABELS[langCode]}.

Respond with this exact JSON structure:
{
  "city": "${city}",
  "country": "Uzbekistan",
  "total_days": ${days},
  "budget": "${budget}",
  "estimated_total_cost_usd": <number>,
  "itinerary": [
    {
      "day": 1,
      "title": "Day title",
      "morning": {
        "time": "09:00",
        "activity": "Activity name",
        "description": "What to see/do",
        "duration": "2 hours",
        "price_usd": 5,
        "tip": "Practical tip"
      },
      "afternoon": { "time": "13:00", "activity": "", "description": "", "duration": "", "price_usd": 0, "tip": "" },
      "evening": { "time": "17:00", "activity": "", "description": "", "duration": "", "price_usd": 0, "tip": "" },
      "dinner": {
        "restaurant": "Restaurant name",
        "cuisine": "uzbek",
        "must_try": ["dish1", "dish2"],
        "avg_price_usd": 8
      }
    }
  ],
  "hotels": [
    {
      "name": "Hotel name",
      "category": "${budget}",
      "price_per_night_usd": <number>,
      "rating": 4.3,
      "amenities": ["wifi", "breakfast"],
      "distance": "5 min walk to center",
      "description": "Short description"
    }
  ],
  "restaurants": [
    {
      "name": "Restaurant name",
      "cuisine": "uzbek",
      "price_range": "${budget}",
      "avg_price_usd": <number>,
      "must_try": ["dish1", "dish2"],
      "rating": 4.5,
      "tip": "Best time to visit"
    }
  ],
  "cultural_tips": [
    { "emoji": "🕌", "tip": "Tip text" }
  ],
  "transport": {
    "getting_there": "How to reach ${city}",
    "local_transport": "How to get around",
    "tips": "Transport tips"
  }
}`;

  if (context) {
    prompt += `\n\nAdditional knowledge base context (use for accuracy):\n${context}`;
  }

  return prompt;
}

function parseJsonResponse(raw) {
  if (!raw) return null;
  try {
    const cleaned = String(raw)
      .replace(/```json\n?/g, '')
      .replace(/```\n?/g, '')
      .trim();
    return JSON.parse(cleaned);
  } catch (err) {
    console.error('[AlemLLM] Failed to parse JSON response:', err.message);
    return null;
  }
}

async function callChatCompletions(messages, { temperature = 0.7, max_tokens = 3000, timeout = 30000 } = {}) {
  if (!config.ALEMLLM_API_KEY) {
    console.warn('[AlemLLM] ALEMLM_API_KEY is not set');
    return null;
  }

  try {
    const response = await axios.post(
      config.ALEMLLM_API_URL,
      {
        model: config.ALEMLLM_MODEL,
        messages,
        max_tokens,
        temperature,
      },
      {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${config.ALEMLLM_API_KEY}`,
        },
        timeout,
      }
    );

    return response.data?.choices?.[0]?.message?.content?.trim() ?? null;
  } catch (err) {
    console.error('[AlemLLM] API error:', err.response?.data?.error?.message || err.message);
    return null;
  }
}

/**
 * Generate a full travel plan JSON via AlemLLM.
 * @param {{ city: string, days: number, budget: string, budget_usd?: number, travelers?: number, interests?: string[], context?: string }} params
 */
export async function generateTravelPlan(params = {}) {
  const { city, days, budget, budget_usd, travelers, interests = [], context, lang = 'uz' } = params;

  if (!city || days == null || !budget) {
    console.error('[AlemLLM] generateTravelPlan: missing required params');
    return null;
  }

  const userPrompt = buildUserPrompt({
    city,
    days,
    budget,
    budget_usd,
    travelers,
    interests,
    context,
    lang,
  });

  const raw = await callChatCompletions(
    [
      { role: 'system', content: SYSTEM_PROMPT_PLAN },
      { role: 'user', content: userPrompt },
    ],
    { temperature: 0.7, max_tokens: 3000, timeout: 120000 }
  );

  return parseJsonResponse(raw);
}

/**
 * Alias used by plan pipeline — supports RAG context injection.
 */
export async function generateDetailedTravelPlan(params = {}) {
  const { context, ...rest } = params;
  return generateTravelPlan({ ...rest, context });
}

/**
 * Conversational travel companion with city/context/RAG injection.
 * @param {Array<{ role: string, content: string }>} messages
 * @param {{ city?: string, context?: object, ragContext?: string, planContext?: object|null }} options
 */
export async function travelCompanionChat(messages, options = {}) {
  const { city, context = {}, ragContext = '', planContext = null, lang = context.lang || 'uz' } = options;
  const langCode = resolveLang(lang);

  let systemContent = SYSTEM_PROMPT_COMPANION + langInstruction(langCode);

  if (city) {
    systemContent += `\n\n📍 Active destination: ${city}`;
  }
  if (context.days) {
    systemContent += `\nTrip duration: ${context.days} days`;
  }
  if (context.budget) {
    systemContent += `\nBudget level: ${context.budget}`;
  }
  if (context.travelers) {
    systemContent += `\nTravelers: ${context.travelers}`;
  }
  if (context.interests?.length) {
    const interests = Array.isArray(context.interests)
      ? context.interests.join(', ')
      : context.interests;
    systemContent += `\nInterests: ${interests}`;
  }
  if (ragContext) {
    systemContent += `\n\nLOCAL KNOWLEDGE BASE:\n${ragContext}\nUse this data to give accurate local prices and recommendations.`;
  }
  if (context.replan_reason) {
    systemContent += `\n\n⚠️ User's situation changed: ${context.replan_reason}\nProvide a revised itinerary starting with "${REPLAN_PREFIX[langCode]}"`;
  }
  if (planContext) {
    systemContent += `\n\nUser's current travel plan:\n${JSON.stringify(planContext, null, 2)}`;
  }

  const conversation = (messages || []).filter((m) => m.role === 'user' || m.role === 'assistant');

  const raw = await callChatCompletions(
    [{ role: 'system', content: systemContent }, ...conversation],
    { temperature: 0.75, max_tokens: 900, timeout: 45000 }
  );

  return raw || FALLBACK_REPLY[langCode];
}

/**
 * Translate plan text fields to the target UI language while preserving structure.
 * @param {object} plan
 * @param {'uz'|'ru'|'en'} targetLang
 */
export async function translateTravelPlan(plan, targetLang = 'uz') {
  const code = resolveLang(targetLang);
  if (!plan) return plan;
  if (resolveLang(plan.lang) === code) return { ...plan, lang: code };

  const payload = {
    itinerary: plan.itinerary,
    general_tips: plan.general_tips,
    transport_tips: plan.transport_tips,
  };

  const system = `You translate travel itinerary JSON to ${LANG_LABELS[code]}.
Rules:
- Return ONLY valid JSON with the exact same structure as the input
- Translate human-readable strings (titles, descriptions, tips, amenities, cuisine labels, durations)
- Keep numbers, USD prices, times, and famous place names unchanged (Registan, Samarkand, Bukhara, etc.)
- Keep all JSON keys in English`;

  const raw = await callChatCompletions(
    [
      { role: 'system', content: system },
      { role: 'user', content: JSON.stringify(payload) },
    ],
    { temperature: 0.2, max_tokens: 4000, timeout: 90000 }
  );

  const translated = parseJsonResponse(raw);
  if (!translated) {
    console.warn('[AlemLLM] Plan translation failed — returning original');
    return { ...plan, lang: plan.lang || code };
  }

  return {
    ...plan,
    itinerary: translated.itinerary ?? plan.itinerary,
    general_tips: translated.general_tips ?? plan.general_tips,
    transport_tips: translated.transport_tips ?? plan.transport_tips,
    lang: code,
  };
}

/**
 * Follow-up chat about an existing plan or general travel questions.
 * @param {Array<{ role: string, content: string }>} messages
 * @param {object|null} planContext
 */
export async function chatFollowUp(messages, planContext = null) {
  const city = planContext?.city || 'Central Asia';
  const systemContent = planContext
    ? `You are SafarAI travel assistant. The user has a travel plan for ${city} (${planContext.days || '?'} days, ${planContext.budget || 'mid'} budget). Answer travel questions helpfully and concisely based on this plan when relevant:\n${JSON.stringify(planContext, null, 2)}`
    : `You are SafarAI — a friendly travel assistant for Central Asia (Uzbekistan, Kazakhstan, Kyrgyzstan). Answer travel questions helpfully and concisely.`;

  const raw = await callChatCompletions(
    [{ role: 'system', content: systemContent }, ...messages],
    { temperature: 0.8, max_tokens: 500, timeout: 30000 }
  );

  return raw || "Sorry, I can't respond right now. Please try again.";
}

/**
 * Legacy chat helper — wraps chatFollowUp with optional RAG context string.
 * @param {Array<{ role: string, content: string }>} messages
 * @param {string} [context]
 */
export async function chat(messages, context = '') {
  const withoutSystem = messages.filter((m) => m.role !== 'system');
  const planContext = context
    ? tryParsePlanContext(context)
    : null;

  if (planContext) {
    return chatFollowUp(withoutSystem, planContext);
  }

  const systemMsg = messages.find((m) => m.role === 'system');
  const merged = systemMsg && context
    ? [{ role: 'user', content: `[Context]\n${context}\n\n[Question]\n${withoutSystem.at(-1)?.content || ''}` }]
    : withoutSystem;

  return chatFollowUp(merged.length ? merged : withoutSystem, null);
}

function tryParsePlanContext(context) {
  try {
    const parsed = JSON.parse(context);
    if (parsed && (parsed.city || parsed.itinerary)) return parsed;
  } catch {
    /* not JSON plan context */
  }
  return { notes: context };
}
