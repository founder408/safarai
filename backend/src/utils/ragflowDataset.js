import { readFileSync, existsSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { config } from '../config.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const MANIFEST_PATH = join(__dirname, '../../scripts/.ragflow-seed-manifest.json');

let cachedDatasetId = null;

export function getRagflowDatasetId() {
  if (config.RAGFLOW_DATASET_ID) {
    return config.RAGFLOW_DATASET_ID;
  }

  if (cachedDatasetId) {
    return cachedDatasetId;
  }

  if (existsSync(MANIFEST_PATH)) {
    try {
      const manifest = JSON.parse(readFileSync(MANIFEST_PATH, 'utf-8'));
      if (manifest.dataset_id) {
        cachedDatasetId = manifest.dataset_id;
        return cachedDatasetId;
      }
    } catch {
      /* ignore */
    }
  }

  return null;
}

export function setRagflowDatasetId(id) {
  cachedDatasetId = id;
}
