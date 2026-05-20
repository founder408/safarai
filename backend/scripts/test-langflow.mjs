import dotenv from 'dotenv';
import axios from 'axios';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: join(__dirname, '../.env') });

const base = process.env.LANGFLOW_API_URL?.replace(/\/$/, '');
const flow = process.env.LANGFLOW_FLOW_ID;
const apiKey = process.env.LANGFLOW_API_KEY;

if (!base || !flow) {
  console.error('LANGFLOW_API_URL or LANGFLOW_FLOW_ID missing');
  process.exit(1);
}

const payload = {
  input_value: JSON.stringify({ city: 'Samarkand', days: 2, budget: 'mid' }),
  output_type: 'text',
  input_type: 'text',
};

const headers = { 'Content-Type': 'application/json' };
if (apiKey) headers['x-api-key'] = apiKey;

const r = await axios.post(`${base}/api/v1/process/${flow}`, payload, {
  headers,
  timeout: 60000,
  validateStatus: () => true,
});

console.log('status:', r.status);
console.log('content-type:', r.headers['content-type']);
console.log('body:', typeof r.data === 'string' ? r.data.slice(0, 300) : JSON.stringify(r.data).slice(0, 500));
