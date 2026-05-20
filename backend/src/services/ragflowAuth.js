import axios from 'axios';
import { config } from '../config.js';

let cachedToken = null;
let cacheExpiresAt = 0;

/**
 * RAGFlow API key from env, or access_token from email/password login.
 */
export async function getRagflowApiKey() {
  if (config.RAGFLOW_API_KEY) {
    return config.RAGFLOW_API_KEY;
  }

  const now = Date.now();
  if (cachedToken && now < cacheExpiresAt) {
    return cachedToken;
  }

  const email = config.RAGFLOW_EMAIL;
  const password = config.RAGFLOW_PASSWORD;
  if (!email || !password || !config.RAGFLOW_API_URL) {
    return '';
  }

  const baseUrl = config.RAGFLOW_API_URL.replace(/\/$/, '');
  const loginPaths = ['/api/v1/user/login', '/v1/user/login'];

  for (const path of loginPaths) {
    try {
      const response = await axios.post(
        `${baseUrl}${path}`,
        { email, password },
        {
          headers: { 'Content-Type': 'application/json' },
          timeout: 30000,
        }
      );

      const token =
        response.data?.data?.access_token ??
        response.data?.access_token ??
        response.data?.data?.token ??
        response.headers?.authorization?.replace(/^Bearer\s+/i, '');

      if (token) {
        cachedToken = token;
        cacheExpiresAt = now + 50 * 60 * 1000;
        return token;
      }
    } catch (err) {
      const status = err.response?.status;
      if (status && status !== 404) {
        console.warn('[RAGFlow] login failed:', err.response?.data?.message || err.message);
      }
    }
  }

  return '';
}

export function isRagflowReachable() {
  const url = config.RAGFLOW_API_URL || '';
  const hasKey = Boolean(config.RAGFLOW_API_KEY);
  const hasLogin = Boolean(config.RAGFLOW_EMAIL && config.RAGFLOW_PASSWORD);
  return Boolean(url && (hasKey || hasLogin) && !url.includes('your-ragflow-url'));
}
