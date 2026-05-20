import axios from 'axios';
import { config } from '../config.js';
import { generateTravelPlan } from './alemllm.service.js';
import {
  searchAttractions,
  searchHotels,
  searchRestaurants,
  getCulturalTips,
} from './ragflow.service.js';

/** @type {'langflow' | 'direct'} */
export let LANGFLOW_MODE = 'direct';

const BUDGET_MAP = {
  budget: 'budget',
  low: 'budget',
  mid: 'mid',
  moderate: 'mid',
  medium: 'mid',
  luxury: 'luxury',
  high: 'luxury',
  premium: 'luxury',
};

function isLangflowConfigured() {
  const url = config.LANGFLOW_API_URL || '';
  const flowId = config.LANGFLOW_FLOW_ID || '';
  const apiKey = config.LANGFLOW_API_KEY || '';
  return Boolean(url && flowId && apiKey && !url.includes('your-langflow-url'));
}

function langflowHeaders() {
  return {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    'x-api-key': config.LANGFLOW_API_KEY,
  };
}

function setMode(mode) {
  LANGFLOW_MODE = mode;
}

function mapBudgetCategory(budget) {
  return BUDGET_MAP[String(budget || 'mid').toLowerCase()] || 'mid';
}

function extractOutputText(data) {
  if (!data) return '';

  if (typeof data === 'string') {
    if (data.trim().startsWith('<!doctype') || data.trim().startsWith('<html')) {
      return '';
    }
    return data;
  }

  const outputs = data.outputs;
  if (Array.isArray(outputs)) {
    let text = '';
    for (const out of outputs) {
      const results = out?.outputs?.[0]?.results;
      const message = results?.message;
      if (typeof message === 'string') text += message;
      else if (message?.text) text += message.text;
      else if (message?.data?.text) text += message.data.text;
      else if (results?.text) text += results.text;
    }
    if (text) return text;
  }

  if (data.result?.text) return data.result.text;
  if (data.output) return typeof data.output === 'string' ? data.output : JSON.stringify(data.output);

  return JSON.stringify(data);
}

function parsePipelineOutput(text) {
  if (!text) return null;
  try {
    const cleaned = text.replace(/```json\n?|\n?```/g, '').trim();
    return JSON.parse(cleaned);
  } catch (err) {
    console.error('[Langflow] Failed to parse pipeline output:', err.message);
    return null;
  }
}

function buildContextString({ city, days, budget, interests, travelers, attractions, hotels, restaurants, culturalTips }) {
  const sections = [
    `Shahar: ${city}`,
    days != null && `Kunlar: ${days}`,
    budget && `Byudjet: ${budget}`,
    travelers != null && `Sayohatchilar: ${travelers}`,
    interests?.length &&
      `Qiziqishlar: ${Array.isArray(interests) ? interests.join(', ') : interests}`,
    '',
    '## Diqqatga sazovor joylar',
    JSON.stringify(attractions, null, 2),
    '',
    '## Mehmonxonalar',
    JSON.stringify(hotels, null, 2),
    '',
    '## Restoranlar',
    JSON.stringify(restaurants, null, 2),
    '',
    '## Madaniy maslahatlar',
    JSON.stringify(culturalTips, null, 2),
  ];

  return sections.filter(Boolean).join('\n');
}

async function runLangflowFlow(params) {
  const baseUrl = config.LANGFLOW_API_URL.replace(/\/$/, '');
  const flowId = config.LANGFLOW_FLOW_ID;
  const url = `${baseUrl}/api/v1/run/${flowId}?stream=false`;

  const response = await axios.post(
    url,
    {
      input_value: JSON.stringify(params),
      output_type: 'text',
      input_type: 'text',
    },
    {
      headers: langflowHeaders(),
      timeout: 120000,
      validateStatus: (status) => status < 500,
    }
  );

  if (response.status === 403 || response.status === 401) {
    throw new Error('Langflow API key invalid or missing');
  }

  const contentType = response.headers['content-type'] || '';
  if (contentType.includes('text/html')) {
    throw new Error('Langflow /run returned HTML — check LANGFLOW_FLOW_ID (must be UUID from API panel)');
  }

  const text = extractOutputText(response.data);
  return parsePipelineOutput(text);
}

async function runDirectPipeline(params) {
  const { city, days, budget, interests, travelers, lang = 'uz' } = params;
  const budgetCategory = mapBudgetCategory(budget);

  console.log('[Pipeline] RAGFlow context → AlemLLM generation');

  const [attractions, hotels, restaurants, culturalTips] = await Promise.all([
    searchAttractions(city, 10),
    searchHotels(city, budgetCategory),
    searchRestaurants(city),
    getCulturalTips(city),
  ]);

  const context = buildContextString({
    city,
    days,
    budget,
    interests,
    travelers,
    attractions,
    hotels,
    restaurants,
    culturalTips,
  });

  const plan = await generateTravelPlan({
    city,
    days,
    budget,
    interests,
    travelers,
    context,
    lang,
  });

  return plan;
}

/**
 * Langflow process API health — requires LANGFLOW_API_KEY.
 */
export async function checkLangflowProcessHealth() {
  if (!isLangflowConfigured()) {
    return false;
  }

  const baseUrl = config.LANGFLOW_API_URL.replace(/\/$/, '');
  const flowId = config.LANGFLOW_FLOW_ID;

  try {
    const response = await axios.post(
      `${baseUrl}/api/v1/run/${flowId}?stream=false`,
      { input_value: '{"ping":true}', output_type: 'text', input_type: 'text' },
      {
        headers: langflowHeaders(),
        timeout: 15000,
        validateStatus: () => true,
      }
    );

    if (response.status === 401 || response.status === 403) {
      return false;
    }

    const contentType = response.headers['content-type'] || '';
    if (contentType.includes('text/html')) {
      return false;
    }

    return contentType.includes('json') && response.status < 400;
  } catch {
    return false;
  }
}

/**
 * Server reachability (does not validate API key).
 */
export async function checkHealth() {
  if (!config.LANGFLOW_API_URL || config.LANGFLOW_API_URL.includes('your-langflow-url')) {
    setMode('direct');
    return false;
  }

  const baseUrl = config.LANGFLOW_API_URL.replace(/\/$/, '');

  if (isLangflowConfigured()) {
    const processOk = await checkLangflowProcessHealth();
    if (processOk) {
      setMode('langflow');
      return true;
    }
  }

  for (const path of ['/health', '/api/v1/health', '/api/health']) {
    try {
      const response = await axios.get(`${baseUrl}${path}`, { timeout: 5000 });
      if (response.status >= 200 && response.status < 300) {
        setMode(isLangflowConfigured() ? 'langflow' : 'direct');
        return true;
      }
    } catch {
      /* try next */
    }
  }

  setMode('direct');
  return false;
}

/**
 * Orchestrate travel plan: Langflow (if API key) → RAGFlow + AlemLLM direct pipeline.
 */
export async function runPipeline(params) {
  const pipelineParams = {
    city: params.city || 'Samarkand',
    days: params.days ?? 3,
    budget: params.budget || 'mid',
    interests: params.interests || [],
    travelers: params.travelers,
    lang: params.lang || 'uz',
  };

  if (isLangflowConfigured()) {
    try {
      console.log('[Langflow] Running process API pipeline');
      const plan = await runLangflowFlow(pipelineParams);
      if (plan?.itinerary?.length) {
        setMode('langflow');
        return { plan, mode: 'langflow' };
      }
      console.warn('[Langflow] Empty plan output, falling back to direct pipeline');
    } catch (err) {
      console.error('[Langflow] Pipeline failed:', err.message);
    }
  } else if (config.LANGFLOW_FLOW_ID && !config.LANGFLOW_API_KEY) {
    console.warn('[Langflow] LANGFLOW_API_KEY missing — using RAGFlow + AlemLLM direct pipeline');
  }

  setMode('direct');
  const plan = await runDirectPipeline(pipelineParams);

  if (!plan) {
    return { plan: null, mode: 'direct' };
  }

  return { plan, mode: 'direct' };
}

/** @deprecated Use runPipeline instead */
export async function enrichPlanWithWorkflow(_context, planDraft) {
  return planDraft;
}

/** @deprecated Use runPipeline instead */
export async function runFlow(input, tweaks = {}) {
  if (!isLangflowConfigured()) {
    return { output: null, fallback: true };
  }

  try {
    const baseUrl = config.LANGFLOW_API_URL.replace(/\/$/, '');
    const response = await axios.post(
      `${baseUrl}/api/v1/process/${config.LANGFLOW_FLOW_ID}`,
      {
        input_value: input,
        output_type: 'text',
        input_type: 'text',
        tweaks,
      },
      {
        headers: langflowHeaders(),
        timeout: 120000,
      }
    );
    return { output: extractOutputText(response.data), raw: response.data };
  } catch (err) {
    console.warn('[Langflow] runFlow failed:', err.message);
    return { output: null, error: err.message };
  }
}
