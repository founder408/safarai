import dotenv from 'dotenv';

dotenv.config();

const port = parseInt(process.env.PORT || '3001', 10);
const alemllmApiUrl =
  process.env.ALEMLLM_API_URL || 'https://llm.alem.ai/v1/chat/completions';
const alemllmApiKey = process.env.ALEMLLM_API_KEY || '';
const alemllmModel = process.env.ALEMLLM_MODEL || 'alemllm';
const ragflowApiUrl =
  process.env.RAGFLOW_API_URL || 'https://your-ragflow-url.alem.ai';
const ragflowApiKey = process.env.RAGFLOW_API_KEY || '';
const ragflowEmail = process.env.RAGFLOW_EMAIL || '';
const ragflowPassword = process.env.RAGFLOW_PASSWORD || '';
const langflowApiUrl =
  process.env.LANGFLOW_API_URL || 'https://your-langflow-url.alem.ai';
const langflowFlowId = process.env.LANGFLOW_FLOW_ID || '';
const langflowApiKey = process.env.LANGFLOW_API_KEY || '';
const ragflowDatasetId = process.env.RAGFLOW_DATASET_ID || '';
const ragflowEmbeddingModel = process.env.RAGFLOW_EMBEDDING_MODEL || '';

export const config = {
  port,
  PORT: port,

  ALEMLLM_API_URL: alemllmApiUrl,
  ALEMLLM_API_KEY: alemllmApiKey,
  ALEMLLM_MODEL: alemllmModel,

  RAGFLOW_API_URL: ragflowApiUrl,
  RAGFLOW_API_KEY: ragflowApiKey,
  RAGFLOW_EMAIL: ragflowEmail,
  RAGFLOW_PASSWORD: ragflowPassword,
  RAGFLOW_DATASET_ID: ragflowDatasetId,
  RAGFLOW_EMBEDDING_MODEL: ragflowEmbeddingModel,

  LANGFLOW_API_URL: langflowApiUrl,
  LANGFLOW_FLOW_ID: langflowFlowId,
  LANGFLOW_API_KEY: langflowApiKey,

  alemllm: {
    apiUrl: alemllmApiUrl,
    apiKey: alemllmApiKey,
    model: alemllmModel,
  },

  ragflow: {
    apiUrl: ragflowApiUrl,
    apiKey: ragflowApiKey,
    email: ragflowEmail,
    password: ragflowPassword,
  },

  langflow: {
    apiUrl: langflowApiUrl,
    flowId: langflowFlowId,
    apiKey: langflowApiKey,
  },
};
