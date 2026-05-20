/**
 * Full API smoke test — run while backend is on :3001
 * Usage: node scripts/test-all-apis.mjs
 */
import axios from 'axios';

const BASE = process.env.API_BASE || 'http://localhost:3001';
const api = axios.create({ baseURL: BASE, timeout: 120000, validateStatus: () => true });

const results = [];

function record(name, ok, detail) {
  results.push({ name, ok, detail });
  console.log(`${ok ? '✓' : '✗'} ${name}: ${detail}`);
}

async function main() {
  console.log(`\n=== SafarAI API smoke test (${BASE}) ===\n`);

  // Health
  const health = await api.get('/api/health');
  record(
    'GET /api/health',
    health.status === 200 && health.data?.status === 'ok',
    `status=${health.status} pipeline=${health.data?.pipeline?.active}`
  );

  // RAGFlow search
  const rag = await api.get('/api/ragflow/search', { params: { query: 'Registon', city: 'Samarkand' } });
  const ragOk = rag.status === 200 && rag.data?.success && rag.data?.count > 0;
  record(
    'GET /api/ragflow/search',
    ragOk,
    `source=${rag.data?.source} count=${rag.data?.count} usedLocalData=${rag.data?.usedLocalData}`
  );
  if (rag.data?.usedLocalData === true && rag.data?.source === 'ragflow') {
    record('RAG usedLocalData logic', false, 'BUG: usedLocalData=true when source=ragflow');
  } else if (rag.data?.source === 'ragflow' && rag.data?.usedLocalData === false) {
    record('RAG usedLocalData logic', true, 'ok — ragflow verified');
  }

  // Stats
  const stats = await api.get('/api/stats');
  record('GET /api/stats', stats.status === 200 && stats.data?.success, `total_plans=${stats.data?.total_plans ?? '?'}`);

  // Tourism data
  const tourism = await api.get('/api/plan/tourism-data');
  record(
    'GET /api/plan/tourism-data',
    tourism.status === 200 && Array.isArray(tourism.data?.cities),
    `cities=${tourism.data?.cities?.length ?? 0}`
  );

  // Plan generate (real, not demo)
  console.log('\n⏳ POST /api/plan (real AI — 30-90s)…');
  const plan = await api.post('/api/plan', {
    city: 'Samarkand',
    days: 2,
    budget: 'mid',
    travelers: 2,
    interests: ['history'],
    lang: 'uz',
  });
  const planOk =
    plan.status === 200 &&
    plan.data?.success &&
    plan.data?.plan_id &&
    (plan.data?.itinerary?.length ?? 0) >= 1;
  record(
    'POST /api/plan',
    planOk,
    planOk
      ? `id=${plan.data.plan_id.slice(0, 8)}… days=${plan.data.itinerary?.length} tools=${plan.data.tools_used?.join('+')}`
      : `status=${plan.status} err=${JSON.stringify(plan.data).slice(0, 120)}`
  );

  const planId = plan.data?.plan_id;

  if (planId) {
    const getPlan = await api.get(`/api/plan/${planId}`);
    record(
      'GET /api/plan/:id',
      getPlan.status === 200 && getPlan.data?.plan_id === planId,
      `status=${getPlan.status}`
    );

    const translate = await api.post('/api/plan/translate', { plan: plan.data, lang: 'ru' });
    record(
      'POST /api/plan/translate',
      translate.status === 200 && translate.data?.plan?.lang === 'ru',
      `status=${translate.status}`
    );

    const pdf = await api.post('/api/export/pdf', { plan: plan.data, lang: 'uz' }, { responseType: 'arraybuffer' });
    const pdfOk = pdf.status === 200 && pdf.headers['content-type']?.includes('pdf');
    record('POST /api/export/pdf', pdfOk, `status=${pdf.status} type=${pdf.headers['content-type']?.slice(0, 30)}`);
  }

  // Chat
  console.log('\n⏳ POST /api/chat…');
  const chat = await api.post('/api/chat', {
    messages: [{ role: 'user', content: 'Registon haqida qisqa ayting' }],
    city: 'Samarkand',
    context: { lang: 'uz', days: 3, budget: 'mid' },
  });
  record(
    'POST /api/chat',
    chat.status === 200 &&
      chat.data?.success &&
      chat.data?.reply?.length > 5 &&
      !chat.data.reply.includes('javob bera olmayapman'),
    `status=${chat.status} reply=${chat.data?.reply?.slice(0, 50)}…`
  );

  // Chat replan
  const replan = await api.post('/api/chat', {
    messages: [
      { role: 'user', content: 'Samarqand 3 kun reja' },
      { role: 'assistant', content: 'Reja tayyor' },
      { role: 'user', content: 'Ertaga yomg\'ir — ichkaridagi joylarga o\'zgartir' },
    ],
    city: 'Samarkand',
    context: { lang: 'uz', days: 3, budget: 'mid', generate_plan: true },
  });
  record(
    'POST /api/chat (replan)',
    replan.status === 200 && replan.data?.success,
    `status=${replan.status} isReplan=${replan.data?.isReplan} hasPlan=${Boolean(replan.data?.plan)}`
  );

  // 404
  const nf = await api.get('/api/plan/00000000-0000-0000-0000-000000000000');
  record('GET /api/plan/:id 404', nf.status === 404, `status=${nf.status}`);

  const bad = await api.post('/api/plan', { city: '', days: 0, budget: 'mid' });
  record('POST /api/plan validation', bad.status === 400, `status=${bad.status}`);

  console.log('\n=== Summary ===');
  const passed = results.filter((r) => r.ok).length;
  const failed = results.filter((r) => !r.ok);
  console.log(`${passed}/${results.length} passed`);
  if (failed.length) {
    console.log('\nFailed:');
    failed.forEach((f) => console.log(`  - ${f.name}: ${f.detail}`));
    process.exit(1);
  }
  console.log('\nAll API checks passed.\n');
}

main().catch((err) => {
  console.error('Test runner failed:', err.message);
  if (err.code === 'ECONNREFUSED') {
    console.error('Start backend first: cd backend && npm run dev');
  }
  process.exit(1);
});
