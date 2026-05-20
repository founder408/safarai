import 'express-async-errors';
import express from 'express';
import cors from 'cors';
import { config } from './config.js';
import planRouter from './routes/plan.js';
import chatRouter from './routes/chat.js';
import ragflowRouter from './routes/ragflow.js';
import exportRouter from './routes/export.js';
import statsRouter from './routes/stats.js';
import { checkHealth, checkLangflowProcessHealth, LANGFLOW_MODE } from './services/langflow.service.js';
import { isRagflowReachable } from './services/ragflowAuth.js';
import { getRagflowDatasetId } from './utils/ragflowDataset.js';

const app = express();

app.use(cors());
app.use(express.json({ limit: '10mb' }));

app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(
      `[${new Date().toISOString()}] ${req.method} ${req.originalUrl} ${res.statusCode} ${duration}ms`
    );
  });
  next();
});

app.get('/api/health', async (_req, res) => {
  const langflowReachable = await checkHealth();
  const langflowProcessOk = await checkLangflowProcessHealth();
  const ragflowConfigured = isRagflowReachable();
  const ragflowDatasetId = getRagflowDatasetId();

  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    tools: {
      alemllm: Boolean(config.ALEMLLM_API_KEY),
      ragflow: {
        configured: ragflowConfigured,
        datasetId: ragflowDatasetId,
        seeded: Boolean(ragflowDatasetId),
      },
      langflow: {
        configured: Boolean(config.LANGFLOW_FLOW_ID && config.LANGFLOW_API_KEY),
        reachable: langflowReachable,
        processApi: langflowProcessOk,
        flowId: config.LANGFLOW_FLOW_ID || null,
        hasApiKey: Boolean(config.LANGFLOW_API_KEY),
      },
    },
    pipeline: {
      mode: LANGFLOW_MODE,
      active: langflowProcessOk ? 'langflow' : 'ragflow+alemllm',
    },
  });
});

app.use('/api/plan', planRouter);
app.use('/api/chat', chatRouter);
app.use('/api/ragflow', ragflowRouter);
app.use('/api/export', exportRouter);
app.use('/api/stats', statsRouter);

app.use((_req, res) => {
  res.status(404).json({ error: 'Not found' });
});

app.use((err, _req, res, _next) => {
  console.error(`[${new Date().toISOString()}]`, err);
  res.status(err.status || 500).json({
    error: err.message || 'Internal server error',
  });
});

const server = app.listen(config.port, () => {
  console.log(`AI Travel Planner API listening on http://localhost:${config.port}`);
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(
      `\nPort ${config.port} is already in use.\n` +
        `Stop the other process:  npx kill-port ${config.port}\n` +
        `Or on Windows:           netstat -ano | findstr :${config.port}  then  taskkill /PID <pid> /F\n`
    );
    process.exit(1);
  }
  throw err;
});
