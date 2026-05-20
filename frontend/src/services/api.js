import axios from 'axios';

function resolveApiBaseUrl() {
  const envUrl = import.meta.env.VITE_API_URL;
  if (envUrl !== undefined && envUrl !== null) {
    return envUrl;
  }
  return import.meta.env.DEV ? 'http://localhost:3001' : '';
}

const API = axios.create({
  baseURL: resolveApiBaseUrl(),
  timeout: 35000,
  headers: { 'Content-Type': 'application/json' },
});

API.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.error ||
      error.response?.data?.message ||
      error.message ||
      'Request failed';
    error.message = message;
    return Promise.reject(error);
  }
);

export const generatePlan = async (params) => {
  const { data } = await API.post('/api/plan', params);
  if (data.success === false) {
    throw new Error(data.error || 'Failed to generate plan');
  }
  return data;
};

export const getPlan = async (id) => {
  const { data } = await API.get(`/api/plan/${id}`);
  return data;
};

export const companionChat = async ({ messages, city, context = {} }) => {
  const { data } = await API.post('/api/chat', { messages, city, context });
  if (data.success === false) {
    throw new Error(data.error || 'Chat failed');
  }
  return data;
};

export const chatFollowUp = async (messages, planContext) => {
  const { data } = await API.post('/api/plan/chat', {
    messages,
    plan_context: planContext,
  });
  return data.reply;
};

export const exportPDF = async (plan, lang = 'uz') => {
  const response = await API.post('/api/export/pdf', { plan, lang }, { responseType: 'blob' });
  const days = plan.total_days || plan.days || 0;
  const city = (plan.city || 'trip').replace(/\s+/g, '-').toLowerCase();
  const url = URL.createObjectURL(response.data);
  const a = document.createElement('a');
  a.href = url;
  a.download = `safarai-${city}-${days}days.pdf`;
  a.click();
  URL.revokeObjectURL(url);
  return response.data;
};

export const translatePlan = async (plan, lang = 'uz') => {
  const { data } = await API.post('/api/plan/translate', { plan, lang });
  if (data.success === false) {
    throw new Error(data.error || 'Translation failed');
  }
  return data.plan;
};

export const getStats = async () => {
  const { data } = await API.get('/api/plan/meta/stats');
  return data;
};

/** @deprecated use getStats */
export const fetchStats = getStats;

export async function generateDemoPlan() {
  return generatePlan({
    city: 'Samarkand',
    days: 3,
    budget: 'mid',
    budget_usd: 150,
    travelers: 2,
    interests: ['history', 'food'],
    demo: true,
  });
}

export async function chatWithPlan(planId, message) {
  const { data } = await API.post('/api/plan/chat', { plan_id: planId, message });
  if (data.success === false) {
    throw new Error(data.error || 'Chat failed');
  }
  return data;
}

export async function sendChatMessage(message, history = []) {
  const { data } = await API.post('/api/plan/chat', { message, history });
  return data;
}

export function downloadPdfBlob(blob, filename = 'travel-plan.pdf') {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export async function healthCheck() {
  const { data } = await API.get('/api/health');
  return data;
}

export default API;
