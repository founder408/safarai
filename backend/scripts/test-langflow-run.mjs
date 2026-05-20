import dotenv from 'dotenv';
import axios from 'axios';
import { randomUUID } from 'crypto';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: join(__dirname, '../.env') });

const base = process.env.LANGFLOW_API_URL.replace(/\/$/, '');
const key = process.env.LANGFLOW_API_KEY;
const h = { 'Content-Type': 'application/json', 'x-api-key': key, Accept: 'application/json' };
const payload = {
  output_type: 'chat',
  input_type: 'chat',
  input_value: 'Samarqand 2 kun sayohat',
  session_id: randomUUID(),
};

for (const id of ['safarai-test', '9b214ee1-289c-42b7-b0e8-a1ad304a7521']) {
  const r = await axios.post(`${base}/api/v1/run/${id}`, payload, {
    headers: h,
    validateStatus: () => true,
    timeout: 120000,
  });
  const ct = r.headers['content-type'] || '';
  console.log(id, r.status, ct.includes('html') ? 'HTML' : JSON.stringify(r.data).slice(0, 500));
}
