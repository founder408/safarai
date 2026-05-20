import { Router } from 'express';
import { getRequestStats } from '../utils/requestLogger.js';

const router = Router();

router.get('/', (_req, res) => {
  const stats = getRequestStats();
  res.json({
    success: true,
    ...stats,
  });
});

export default router;
