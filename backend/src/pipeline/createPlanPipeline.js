import { randomUUID } from 'crypto';
import { generateDetailedTravelPlan } from '../services/alemllm.service.js';
import {
  searchAttractions,
  searchHotels,
  searchRestaurants,
  getCulturalTips,
  getTransportOptions,
} from '../services/ragflow.service.js';
import { runPipeline, LANGFLOW_MODE } from '../services/langflow.service.js';
import { normalizeCity, normalizeBudget } from '../utils/cityNormalizer.js';
import {
  enrichItinerary,
  buildRagContextString,
  parseEstimatedCost,
  extractGeneralTips,
  extractTransportTips,
} from '../utils/planEnrichment.js';

async function fetchRagContext(cityDisplay, budget) {
  const [attractions, hotels, restaurants, culturalTips] = await Promise.all([
    searchAttractions(cityDisplay, 10),
    searchHotels(cityDisplay, budget),
    searchRestaurants(cityDisplay),
    getCulturalTips(cityDisplay),
  ]);
  return { attractions, hotels, restaurants, culturalTips };
}

function buildDetailedPrompt(params, _ragData) {
  const { city, days, budget, budget_usd, travelers, interests } = params;
  return [
    `Shahar: ${city}`,
    `Kunlar soni: ${days}`,
    `Byudjet: ${budget}`,
    budget_usd != null && `Jami byudjet (USD): ${budget_usd}`,
    travelers != null && `Sayohatchilar: ${travelers}`,
    interests?.length && `Qiziqishlar: ${interests.join(', ')}`,
  ]
    .filter(Boolean)
    .join('\n');
}

function buildToolsUsed(pipelineMode) {
  const tools = ['AlemLLM', 'RAGFlow'];
  if (pipelineMode === 'langflow') tools.push('Langflow');
  return tools;
}

/**
 * Run the full SafarAI plan generation pipeline (same logic as POST /api/plan).
 * @param {{ city: string, days: number, budget: string, budget_usd?: number, travelers?: number, interests?: string[] }} body
 */
export async function createTravelPlan(body) {
  const { city, days, budget, budget_usd, travelers, interests } = body;

  if (!city?.trim()) {
    throw new Error('city is required');
  }
  if (days == null || Number(days) < 1) {
    throw new Error('days is required (min 1)');
  }
  if (!budget) {
    throw new Error('budget is required (budget | mid | luxury)');
  }

  const normalizedBudget = normalizeBudget(budget);
  if (!normalizedBudget) {
    throw new Error('budget must be one of: budget, mid, luxury');
  }

  const { display: cityDisplay } = normalizeCity(city);
  const numDays = Number(days);
  const interestList = Array.isArray(interests) ? interests : interests ? [interests] : [];

  const pipelineParams = {
    city: cityDisplay,
    days: numDays,
    budget: normalizedBudget,
    interests: interestList,
    travelers,
  };

  const ragData = await fetchRagContext(cityDisplay, normalizedBudget);
  const ragContextStr = buildRagContextString(ragData);

  let rawPlan = null;
  let pipelineMode = 'direct';
  const pipelineResult = await runPipeline(pipelineParams);

  if (pipelineResult.plan?.itinerary?.length) {
    rawPlan = pipelineResult.plan;
    pipelineMode = pipelineResult.mode;
  } else if (pipelineResult.plan) {
    rawPlan = pipelineResult.plan;
    pipelineMode = pipelineResult.mode;
  }

  if (!rawPlan?.itinerary?.length) {
    const detailedPrompt = buildDetailedPrompt(
      {
        city: cityDisplay,
        days: numDays,
        budget: normalizedBudget,
        budget_usd,
        travelers,
        interests: interestList,
      },
      ragData
    );

    const context = [detailedPrompt, ragContextStr].join('\n\n');

    rawPlan = await generateDetailedTravelPlan({
      city: cityDisplay,
      days: numDays,
      budget: normalizedBudget,
      budget_usd,
      interests: interestList,
      travelers,
      context,
    });

    pipelineMode = LANGFLOW_MODE === 'langflow' ? 'direct' : LANGFLOW_MODE;
  }

  if (!rawPlan) {
    throw new Error('Failed to generate travel plan');
  }

  let itinerary = enrichItinerary(rawPlan, ragData, cityDisplay);

  if (!itinerary.length) {
    const fallbackDays = Array.from({ length: numDays }, (_, i) => {
      const attraction = ragData.attractions[i % ragData.attractions.length];
      return {
        day: i + 1,
        title: `${cityDisplay} — ${i + 1}-kun`,
        morning: attraction?.name || "Shahar markazini ko'rish",
        afternoon: ragData.attractions[(i + 1) % ragData.attractions.length]?.name || 'Muzey',
        evening: 'Mahalliy restoranda kechki ovqat',
        hotel: ragData.hotels[0]?.name || 'Mehmonxona',
        restaurants: ragData.restaurants.slice(0, 2).map((r) => r.name),
      };
    });
    itinerary = enrichItinerary({ itinerary: fallbackDays }, ragData, cityDisplay);
  }

  const culturalTips = ragData.culturalTips || [];
  const generalTips = [
    ...extractGeneralTips(rawPlan),
    ...culturalTips.map((t) => (typeof t === 'string' ? t : t.tip)).filter(Boolean),
  ].filter((v, i, a) => a.indexOf(v) === i);

  const transport = await getTransportOptions('Tashkent', cityDisplay);
  const transportTips =
    extractTransportTips(rawPlan) ||
    transport
      .map((t) => `${t.mode}: ${t.duration} — ${t.notes || t.price}`)
      .join('; ') ||
    'Local transport and taxis are widely available.';

  const planId = randomUUID();
  const toolsUsed = buildToolsUsed(pipelineMode);

  return {
    success: true,
    plan_id: planId,
    city: cityDisplay,
    days: numDays,
    budget: normalizedBudget,
    travelers: travelers ?? 2,
    generated_at: new Date().toISOString(),
    tools_used: toolsUsed,
    itinerary,
    general_tips: generalTips,
    estimated_total_cost_usd: parseEstimatedCost(rawPlan, budget_usd, numDays),
    transport_tips: transportTips,
    _meta: {
      pipeline_mode: pipelineMode,
      rag_sources: {
        attractions: ragData.attractions?.[0]?.source,
        hotels: ragData.hotels?.[0]?.source,
      },
    },
  };
}
