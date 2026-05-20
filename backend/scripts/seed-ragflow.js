/**
 * Upload synthetic tourism data from src/data/tourism_data.json to RAGFlow.
 */
import dotenv from 'dotenv';
import { writeFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { config } from '../src/config.js';
import { getRagflowApiKey } from '../src/services/ragflowAuth.js';
import { RagflowClient, isRagflowConfigured } from './lib/ragflow-client.js';
import {
  loadTourismData,
  getCities,
  getAttractionsByCity,
  getAllHotelsByCity,
  getRestaurantsByCity,
  getCulturalTipsByCity,
} from '../src/utils/tourismData.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');

dotenv.config({ path: join(ROOT, '.env') });

const KB_NAME = 'safarai_tourism';
const KB_DESCRIPTION =
  "O'zbekiston sayohat bilim bazasi — shaharlar, diqqatga sazovor joylar, mehmonxonalar, restoranlar";

function getEmbeddingModel() {
  return process.env.RAGFLOW_EMBEDDING_MODEL || config.RAGFLOW_EMBEDDING_MODEL || '';
}

function saveManifest(manifest) {
  const path = join(ROOT, 'scripts/.ragflow-seed-manifest.json');
  writeFileSync(path, JSON.stringify(manifest, null, 2));
  console.log(`\n📄 Manifest: scripts/.ragflow-seed-manifest.json`);
}

function buildAttractionsDocument(city) {
  const attractions = getAttractionsByCity(city.id, 50);
  return [
    `# Attractions — ${city.name}, ${city.country}`,
    '',
    city.description || '',
    '',
    `Best season: ${(city.best_season || []).join(', ')}`,
    `Language: ${city.language || 'O\'zbek'}`,
    `Currency: ${city.currency || 'UZS'}`,
    '',
    '## Attractions (JSON)',
    JSON.stringify(attractions, null, 2),
    '',
    `Type: attractions`,
    `City: ${city.name}`,
    `CityId: ${city.id}`,
  ].join('\n');
}

function buildHotelsDocument(city) {
  const hotels = getAllHotelsByCity(city.id);
  return [
    `# Hotels — ${city.name}, ${city.country}`,
    '',
    city.description || '',
    '',
    '## Hotels (JSON)',
    JSON.stringify(hotels, null, 2),
    '',
    `Type: hotels`,
    `City: ${city.name}`,
    `CityId: ${city.id}`,
  ].join('\n');
}

function buildRestaurantsDocument(city) {
  const restaurants = getRestaurantsByCity(city.id, 20);
  return [
    `# Restaurants — ${city.name}, ${city.country}`,
    '',
    '## Restaurants (JSON)',
    JSON.stringify(restaurants, null, 2),
    '',
    `Type: restaurants`,
    `City: ${city.name}`,
    `CityId: ${city.id}`,
  ].join('\n');
}

function buildCulturalTipsDocument(city) {
  const cityTips = getCulturalTipsByCity(city.id);
  const general = getCulturalTipsByCity('all');

  return [
    `# Cultural tips — ${city.name}, ${city.country}`,
    '',
    '## City-specific tips',
    ...cityTips.filter((t) => t.city !== 'Umumiy').map((t) => `- [${t.category}] ${t.tip}`),
    '',
    '## General Uzbekistan tips',
    ...general.map((t) => `- [${t.category}] ${t.tip}`),
    '',
    '## Tips (JSON)',
    JSON.stringify({ city: cityTips, general }, null, 2),
    '',
    `Type: cultural_tips`,
    `City: ${city.name}`,
    `CityId: ${city.id}`,
  ].join('\n');
}

function cityDocuments(city) {
  const prefix = city.id;
  return [
    { filename: `${prefix}_attractions.txt`, content: buildAttractionsDocument(city), label: `${city.name} — attractions` },
    { filename: `${prefix}_hotels.txt`, content: buildHotelsDocument(city), label: `${city.name} — hotels` },
    { filename: `${prefix}_restaurants.txt`, content: buildRestaurantsDocument(city), label: `${city.name} — restaurants` },
    { filename: `${prefix}_cultural_tips.txt`, content: buildCulturalTipsDocument(city), label: `${city.name} — cultural tips` },
  ];
}

async function ensureDataset(client, fresh) {
  const embeddingModel = getEmbeddingModel();
  const existing = await client.findDatasetByName(KB_NAME);
  if (existing && fresh) {
    console.log(`Deleting existing dataset "${KB_NAME}" (${existing.id})…`);
    await client.deleteDataset(existing.id);
  } else if (existing && !fresh) {
    console.log(`Using existing dataset "${KB_NAME}" (${existing.id})`);
    if (!existing.embedding_model && embeddingModel) {
      console.log(`Setting embedding model: ${embeddingModel}`);
      await client.updateDataset(existing.id, {
        embedding_model: embeddingModel,
        parser_config: { chunk_token_num: 512, delimiter: '\n', task_page_size: 12 },
      });
    }
    return existing;
  }

  if (!embeddingModel) {
    console.warn(
      '\n⚠️  RAGFLOW_EMBEDDING_MODEL o\'rnatilmagan!\n' +
        '   RAGFlow UI → Settings → Model Providers → embedding model qo\'shing.\n' +
        '   Keyin .env ga model nomini yozing, masalan:\n' +
        '   RAGFLOW_EMBEDDING_MODEL=your-model@Provider\n'
    );
  }

  console.log(`Creating knowledge base "${KB_NAME}"…`);
  const created = await client.createDataset(KB_NAME, KB_DESCRIPTION, {
    embeddingModel,
    parserConfig: { chunk_token_num: 512, delimiter: '\n', task_page_size: 12 },
  });
  console.log(`  → dataset id: ${created.id}`);
  if (created.embedding_model) {
    console.log(`  → embedding: ${created.embedding_model}`);
  }
  return created;
}

async function main() {
  const fresh = process.argv.includes('--fresh');
  const parseOnly = process.argv.includes('--parse-only');
  loadTourismData();

  if (!isRagflowConfigured(config)) {
    console.error(
      'RAGFlow is not configured. Set RAGFLOW_API_URL and RAGFLOW_API_KEY (or RAGFLOW_EMAIL + RAGFLOW_PASSWORD) in backend/.env'
    );
    process.exit(1);
  }

  const ragflowApiKey = await getRagflowApiKey();
  if (!ragflowApiKey) {
    console.error('RAGFlow auth failed. Check RAGFLOW_API_KEY or email/password.');
    process.exit(1);
  }

  const cities = getCities();
  if (!cities.length) {
    console.error('No cities found in tourism_data.json');
    process.exit(1);
  }

  const client = new RagflowClient({
    baseUrl: config.RAGFLOW_API_URL,
    apiKey: ragflowApiKey,
  });

  console.log(`\n🌐 RAGFlow: ${config.RAGFLOW_API_URL}`);
  console.log(`📚 Knowledge base: ${KB_NAME}`);
  console.log(`🏙️  Cities: ${cities.map((c) => c.name).join(', ')}\n`);

  const dataset = await ensureDataset(client, fresh);
  let allDocs = [];

  if (parseOnly) {
    const docs = await client.listDocuments(dataset.id, { pageSize: 200 });
    allDocs = docs.map((d) => ({ id: d.id, name: d.name, label: d.name }));
    console.log(`\n♻️  Re-parsing ${allDocs.length} existing documents…`);
  } else {
    for (const city of cities) {
      const docs = cityDocuments(city);
      console.log(`\n📍 ${city.name} (${city.id}) — ${docs.length} documents`);
      for (const doc of docs) {
        console.log(`  ↑ Uploading ${doc.filename}…`);
        const uploaded = await client.uploadTextDocument(dataset.id, doc.filename, doc.content);
        allDocs.push({ id: uploaded?.id, name: doc.filename, label: doc.label });
        console.log(`    ✓ ${doc.label} → ${uploaded?.id}`);
      }
    }
  }

  const documentIds = allDocs.map((d) => d.id).filter(Boolean);
  if (!documentIds.length) {
    throw new Error('No documents to parse');
  }

  console.log(`\n⚙️  Parsing / indexing ${documentIds.length} documents…`);
  try {
    await client.parseDocuments(dataset.id, documentIds);
    await client.waitForParsing(dataset.id, documentIds);
  } catch (err) {
    const manifest = {
      dataset_name: KB_NAME,
      dataset_id: dataset.id,
      embedding_model: getEmbeddingModel() || null,
      seeded_at: new Date().toISOString(),
      parse_error: err.message,
      cities: cities.map((c) => ({ id: c.id, name: c.name })),
      documents: allDocs,
    };
    saveManifest(manifest);
    throw new Error(
      `${err.message}\n\n` +
        'Ehtimol sabab: RAGFlow da embedding model sozlanmagan.\n' +
        '1) RAGFlow UI → Settings → Model Providers → embedding model qo\'shing\n' +
        '2) backend/.env ga RAGFLOW_EMBEDDING_MODEL=<model@Provider> yozing\n' +
        '3) npm run seed -- --parse-only'
    );
  }

  const manifest = {
    dataset_name: KB_NAME,
    dataset_id: dataset.id,
    embedding_model: getEmbeddingModel() || null,
    seeded_at: new Date().toISOString(),
    cities: cities.map((c) => ({ id: c.id, name: c.name })),
    documents: allDocs,
  };
  saveManifest(manifest);

  console.log('\n✅ Seed complete!');
  console.log(`   Dataset ID: ${dataset.id}`);
  if (!process.env.RAGFLOW_DATASET_ID) {
    console.log(`   Tip: .env ga qo'shing → RAGFLOW_DATASET_ID=${dataset.id}`);
  }
}

main().catch((err) => {
  console.error('\n❌ Seed failed:', err.response?.data || err.message);
  process.exit(1);
});
