/**
 * Verify backend/.env integrations (AlemLLM, RAGFlow, Langflow).
 * Usage: npm run check:env
 */
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import axios from 'axios';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
dotenv.config({ path: join(ROOT, '.env') });

const ok = (s) => (s ? '✓' : '✗');
const set = (v) => Boolean(v && String(v).trim());

async function testAlemLLM() {
  const { ALEMLLM_API_URL, ALEMLLM_API_KEY, ALEMLLM_MODEL } = process.env;
  if (!set(ALEMLLM_API_KEY)) return { ok: false, msg: 'ALEMLLM_API_KEY yo\'q' };
  try {
    const r = await axios.post(
      ALEMLLM_API_URL,
      {
        model: ALEMLLM_MODEL,
        messages: [{ role: 'user', content: 'Salom — 1 qisqa javob.' }],
        max_tokens: 40,
      },
      {
        headers: {
          Authorization: `Bearer ${ALEMLLM_API_KEY}`,
          'Content-Type': 'application/json',
        },
        timeout: 45000,
      }
    );
    const text = r.data?.choices?.[0]?.message?.content;
    return { ok: Boolean(text), msg: text ? text.slice(0, 60) : 'bo\'sh javob' };
  } catch (e) {
    return { ok: false, msg: JSON.stringify(e.response?.data || e.message).slice(0, 120) };
  }
}

async function testRagflow() {
  const base = process.env.RAGFLOW_API_URL?.replace(/\/$/, '');
  if (!set(base)) return { ok: false, msg: 'RAGFLOW_API_URL yo\'q' };

  let token = process.env.RAGFLOW_API_KEY;
  if (!token && process.env.RAGFLOW_EMAIL) {
    try {
      const r = await axios.post(
        `${base}/api/v1/user/login`,
        { email: process.env.RAGFLOW_EMAIL, password: process.env.RAGFLOW_PASSWORD },
        { timeout: 20000 }
      );
      token = r.data?.data?.access_token ?? r.data?.access_token;
    } catch (e) {
      return { ok: false, msg: `login: ${e.response?.data?.message || e.message}` };
    }
  }
  if (!token) return { ok: false, msg: 'API key yoki login token yo\'q' };

  let datasetId = process.env.RAGFLOW_DATASET_ID;
  try {
    const { readFileSync, existsSync } = await import('fs');
    const { fileURLToPath } = await import('url');
    const { dirname, join } = await import('path');
    const manifest = join(dirname(fileURLToPath(import.meta.url)), '.ragflow-seed-manifest.json');
    if (!datasetId && existsSync(manifest)) {
      datasetId = JSON.parse(readFileSync(manifest, 'utf-8')).dataset_id;
    }
  } catch {
    /* ignore */
  }

  const body = { question: 'Registon Samarqand', top_k: 2 };
  if (datasetId) body.dataset_ids = [datasetId];

  try {
    const r = await axios.post(`${base}/api/v1/retrieval`, body, {
      headers: { Authorization: `Bearer ${token}` },
      timeout: 25000,
    });
    const n = r.data?.data?.chunks?.length ?? 0;
    if (!datasetId) {
      return { ok: false, msg: 'dataset yo\'q — npm run seed ishga tushiring' };
    }
    if (n > 0) {
      return { ok: true, msg: `${n} chunk (dataset ${datasetId.slice(0, 8)}…)` };
    }

    try {
      const dsRes = await axios.get(`${base}/api/v1/datasets?id=${datasetId}`, {
        headers: { Authorization: `Bearer ${token}` },
        timeout: 15000,
      });
      const ds = dsRes.data?.data?.[0];
      if (ds && !ds.embedding_model) {
        return {
          ok: false,
          msg: 'embedding model yo\'q — RAGFlow UI → Model Providers, keyin RAGFLOW_EMBEDDING_MODEL + npm run seed -- --parse-only',
        };
      }
    } catch {
      /* ignore */
    }

    return { ok: false, msg: 'chunk yo\'q — npm run seed -- --parse-only' };
  } catch (e) {
    return { ok: false, msg: JSON.stringify(e.response?.data || e.message).slice(0, 120) };
  }
}

async function testLangflow() {
  const base = process.env.LANGFLOW_API_URL?.replace(/\/$/, '');
  const flow = process.env.LANGFLOW_FLOW_ID;
  const apiKey = process.env.LANGFLOW_API_KEY;
  if (!set(base) || !set(flow)) return { ok: false, msg: 'LANGFLOW_API_URL yoki FLOW_ID yo\'q' };
  if (!set(apiKey)) return { ok: false, msg: 'LANGFLOW_API_KEY yo\'q — Langflow UI → Settings → API Keys' };

  try {
    const r = await axios.post(
      `${base}/api/v1/run/${flow}?stream=false`,
      { input_value: '{"ping":true}', output_type: 'text', input_type: 'text' },
      {
        headers: { 'Content-Type': 'application/json', 'x-api-key': apiKey },
        timeout: 60000,
        validateStatus: () => true,
      }
    );
    const ct = r.headers['content-type'] || '';
    if (r.status === 403 || r.status === 401) {
      return { ok: false, msg: 'API key noto\'g\'ri' };
    }
    if (ct.includes('html')) {
      return { ok: false, msg: 'HTML qaytdi — LANGFLOW_FLOW_ID UUID bo\'lishi kerak (Langflow → flow → API)' };
    }
    return { ok: r.status < 400, msg: `process HTTP ${r.status}` };
  } catch (e) {
    return { ok: false, msg: e.message };
  }
}

console.log('\n=== SafarAI backend .env tekshiruvi ===\n');
console.log('Fayl:', join(ROOT, '.env'));
console.log(
  'O\'zgaruvchilar:',
  `PORT=${process.env.PORT || '—'}`,
  `ALEMLLM_MODEL=${process.env.ALEMLLM_MODEL || '—'}`,
  `RAGFLOW_API_KEY=${ok(set(process.env.RAGFLOW_API_KEY))}`,
  `RAGFLOW_EMBEDDING=${ok(set(process.env.RAGFLOW_EMBEDDING_MODEL))}`,
  `RAGFLOW_EMAIL=${ok(set(process.env.RAGFLOW_EMAIL))}`,
  `LANGFLOW=${ok(set(process.env.LANGFLOW_FLOW_ID))}`,
  `LANGFLOW_API_KEY=${ok(set(process.env.LANGFLOW_API_KEY))}`,
  `PG/MINIO=${ok(set(process.env.PG_HOST))} (backend ishlatmaydi)\n`
);

const alem = await testAlemLLM();
const rag = await testRagflow();
const lang = await testLangflow();

console.log(`${ok(alem.ok)} AlemLLM: ${alem.msg}`);
console.log(`${ok(rag.ok)} RAGFlow:  ${rag.msg}`);
console.log(`${ok(lang.ok)} Langflow: ${lang.msg}`);
console.log('');

const allOk = alem.ok && rag.ok && lang.ok;
process.exit(allOk ? 0 : 1);
