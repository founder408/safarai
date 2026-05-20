import { Router } from 'express';
import { queryKnowledge, formatChunksAsContext } from '../services/ragflow.service.js';

const router = Router();

/**
 * GET /api/ragflow/search?city=Samarkand&query=best+plov
 * Proxy for RAGFlow local knowledge search.
 */
router.get('/search', async (req, res) => {
  const city = String(req.query.city || '').trim();
  const query = String(req.query.query || req.query.q || '').trim();

  if (!query) {
    return res.status(400).json({ success: false, error: 'query parameter is required' });
  }

  const searchQuery = city ? `${city} ${query}` : query;

  try {
    const result = await queryKnowledge(searchQuery, { topK: 10 });
    const chunks = result.chunks || [];
    const context = formatChunksAsContext(chunks);

    return res.json({
      success: true,
      city: city || null,
      query,
      source: result.source || (result.fallback ? 'local' : 'ragflow'),
      count: chunks.length,
      results: chunks,
      context,
      usedLocalData: result.source !== 'ragflow' || Boolean(result.fallback),
      ragVerified: result.source === 'ragflow' && chunks.length > 0,
    });
  } catch (err) {
    console.error('[RAGFlow] search route error:', err.message);
    return res.status(500).json({ success: false, error: 'RAGFlow search failed' });
  }
});

export default router;
