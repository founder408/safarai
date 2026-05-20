/**
 * Test the full SafarAI plan generation pipeline.
 *
 * Usage:
 *   npm run test:pipeline
 */
import dotenv from 'dotenv';
import { writeFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { createTravelPlan } from '../src/pipeline/createPlanPipeline.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');

dotenv.config({ path: join(ROOT, '.env') });

const SAMPLE_REQUEST = {
  city: 'Samarqand',
  days: 3,
  budget: 'mid',
  budget_usd: 150,
  travelers: 2,
  interests: ['history', 'food'],
};

async function main() {
  console.log('\n🧪 SafarAI pipeline test\n');
  console.log('Request:', JSON.stringify(SAMPLE_REQUEST, null, 2));
  console.log('\nRunning pipeline (RAGFlow → Langflow → AlemLLM)…\n');

  const started = Date.now();
  const result = await createTravelPlan(SAMPLE_REQUEST);
  const elapsed = ((Date.now() - started) / 1000).toFixed(1);

  const outputPath = join(ROOT, 'test-output.json');
  writeFileSync(outputPath, JSON.stringify(result, null, 2), 'utf-8');

  console.log('✅ Pipeline completed in', `${elapsed}s`);
  console.log('   plan_id:', result.plan_id);
  console.log('   city:', result.city);
  console.log('   days:', result.days);
  console.log('   budget:', result.budget);
  console.log('   tools_used:', result.tools_used?.join(', '));
  console.log('   itinerary days:', result.itinerary?.length ?? 0);
  console.log('   estimated_total_cost_usd:', result.estimated_total_cost_usd);
  console.log('   general_tips:', result.general_tips?.length ?? 0);
  console.log('\n📄 Full result saved to:', outputPath);
  console.log('\n--- Preview (first day) ---\n');
  console.log(JSON.stringify(result.itinerary?.[0] ?? {}, null, 2));
  console.log('');
}

main().catch((err) => {
  console.error('\n❌ Pipeline test failed:', err.message);
  if (err.stack) console.error(err.stack);
  process.exit(1);
});
