import axios from 'axios';
import { Blob } from 'buffer';

const DEFAULT_PARSE_TIMEOUT_MS = 10 * 60 * 1000;
const DEFAULT_POLL_INTERVAL_MS = 5000;

/**
 * Minimal RAGFlow HTTP API client (datasets, documents, parse/index).
 * @see https://ragflow.io/docs/http_api_reference
 */
export class RagflowClient {
  constructor({ baseUrl, apiKey }) {
    if (!baseUrl || !apiKey) {
      throw new Error('RAGFlow baseUrl and apiKey are required');
    }
    this.baseUrl = baseUrl.replace(/\/$/, '');
    this.apiKey = apiKey;
  }

  authHeaders(extra = {}) {
    return {
      Authorization: `Bearer ${this.apiKey}`,
      ...extra,
    };
  }

  ensureOk(response, action) {
    const code = response.data?.code;
    if (code !== 0 && code !== undefined) {
      const msg = response.data?.message || JSON.stringify(response.data);
      throw new Error(`RAGFlow ${action} failed (code ${code}): ${msg}`);
    }
    return response.data?.data ?? response.data;
  }

  async listDatasets({ name, page = 1, pageSize = 30 } = {}) {
    const params = new URLSearchParams({
      page: String(page),
      page_size: String(pageSize),
    });
    // Do not filter by name on the server — other users' datasets can cause permission errors.

    const response = await axios.get(`${this.baseUrl}/api/v1/datasets?${params}`, {
      headers: this.authHeaders(),
      timeout: 60000,
    });

    const data = this.ensureOk(response, 'list datasets');
    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.data)) return data.data;
    return [];
  }

  async findDatasetByName(name) {
    const items = await this.listDatasets({ pageSize: 100 });
    return items.find((d) => d.name === name) ?? null;
  }

  async createDataset(name, description = '', options = {}) {
    const embeddingModel = options.embeddingModel || '';
    const parserConfig = {
      chunk_token_num: 512,
      delimiter: '\n',
      task_page_size: 12,
      ...(options.parserConfig || {}),
    };

    const body = {
      name,
      description,
      permission: 'me',
      chunk_method: 'naive',
      parser_config: parserConfig,
    };
    if (embeddingModel) {
      body.embedding_model = embeddingModel;
    }

    const response = await axios.post(`${this.baseUrl}/api/v1/datasets`, body, {
      headers: this.authHeaders({ 'Content-Type': 'application/json' }),
      timeout: 60000,
    });

    return this.ensureOk(response, 'create dataset');
  }

  async updateDataset(datasetId, patch = {}) {
    const response = await axios.put(`${this.baseUrl}/api/v1/datasets/${datasetId}`, patch, {
      headers: this.authHeaders({ 'Content-Type': 'application/json' }),
      timeout: 60000,
    });

    return this.ensureOk(response, 'update dataset');
  }

  async deleteDataset(datasetId) {
    const response = await axios.delete(`${this.baseUrl}/api/v1/datasets`, {
      headers: this.authHeaders({ 'Content-Type': 'application/json' }),
      data: { ids: [datasetId] },
      timeout: 60000,
    });
    return this.ensureOk(response, 'delete dataset');
  }

  /**
   * Upload plain-text content as a document file.
   */
  async uploadTextDocument(datasetId, filename, content) {
    const formData = new FormData();
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    formData.append('file', blob, filename);

    const response = await axios.post(
      `${this.baseUrl}/api/v1/datasets/${datasetId}/documents`,
      formData,
      {
        headers: this.authHeaders(),
        timeout: 120000,
        maxBodyLength: Infinity,
        maxContentLength: Infinity,
      }
    );

    const data = this.ensureOk(response, 'upload document');
    const docs = Array.isArray(data) ? data : [data];
    return docs[0];
  }

  async parseDocuments(datasetId, documentIds) {
    if (!documentIds?.length) {
      throw new Error('document_ids required for parsing');
    }

    const response = await axios.post(
      `${this.baseUrl}/api/v1/datasets/${datasetId}/chunks`,
      { document_ids: documentIds },
      {
        headers: this.authHeaders({ 'Content-Type': 'application/json' }),
        timeout: 120000,
      }
    );

    return this.ensureOk(response, 'parse documents');
  }

  async listDocuments(datasetId, { page = 1, pageSize = 100 } = {}) {
    const response = await axios.get(
      `${this.baseUrl}/api/v1/datasets/${datasetId}/documents?page=${page}&page_size=${pageSize}`,
      {
        headers: this.authHeaders(),
        timeout: 60000,
      }
    );

    const data = this.ensureOk(response, 'list documents');
    return data?.docs ?? data ?? [];
  }

  async waitForParsing(datasetId, documentIds, options = {}) {
    const timeoutMs = options.timeoutMs ?? DEFAULT_PARSE_TIMEOUT_MS;
    const intervalMs = options.intervalMs ?? DEFAULT_POLL_INTERVAL_MS;
    const idSet = new Set(documentIds);
    const started = Date.now();

    while (Date.now() - started < timeoutMs) {
      const docs = await this.listDocuments(datasetId, { pageSize: 200 });
      const tracked = docs.filter((d) => idSet.has(d.id));
      const runs = tracked.map((d) => d.run || d.status);

      const done = tracked.length === documentIds.length && runs.every((r) => r === 'DONE');
      const failed = runs.some((r) => r === 'FAIL' || r === 'CANCEL');

      if (done) return { status: 'done', documents: tracked };
      if (failed) {
        const failedDocs = tracked.filter((d) => d.run === 'FAIL' || d.run === 'CANCEL');
        throw new Error(
          `Document parsing failed: ${failedDocs.map((d) => `${d.name} (${d.run})`).join(', ')}`
        );
      }

      const pending = tracked.filter((d) => d.run !== 'DONE').map((d) => `${d.name}:${d.run}`);
      console.log(`  … parsing (${Math.round((Date.now() - started) / 1000)}s): ${pending.join(', ') || 'waiting'}`);
      await sleep(intervalMs);
    }

    throw new Error(`Parsing timed out after ${timeoutMs / 1000}s`);
  }
}

export function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function isRagflowConfigured(config) {
  const url = config.RAGFLOW_API_URL || '';
  const key = config.RAGFLOW_API_KEY || '';
  const hasLogin = Boolean(config.RAGFLOW_EMAIL && config.RAGFLOW_PASSWORD);
  return Boolean(url && (key || hasLogin) && !url.includes('your-ragflow-url'));
}
