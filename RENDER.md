# SafarAI — Render.com Deployment Qo'llanmasi

## Arxitektura

```
Render.com
├── safarai-backend    (Web Service · Docker · Node.js/Express)
├── safarai-frontend   (Static Site · Vite build)
└── safarai-db         (PostgreSQL · Managed Database)
```

---

## 1. Bir marta bosib deploy qilish (render.yaml)

Repoga `render.yaml` fayli qo'shilgan — Render barchasini avtomatik yaratadi.

1. [dashboard.render.com/new/blueprint](https://dashboard.render.com/new/blueprint) ga boring
2. GitHub/GitLab repo'ni ulang
3. `render.yaml` avtomatik aniqlanadi → **Apply** bosing
4. `sync: false` bo'lgan environment variable'larni qo'lda kiriting (quyida ro'yxat)

---

## 2. Qo'lda kirituladigan Environment Variables

Render dashboard → **safarai-backend** → **Environment** bo'limida quyidagilarni to'ldiring:

### Majburiy

| Key | Qiymat | Izoh |
|-----|--------|------|
| `ALEMLLM_API_KEY` | `sk-...` | AlemLLM API kaliti |
| `RAGFLOW_API_URL` | `https://ragflow.example.com` | RAGFlow server manzili |
| `RAGFLOW_API_KEY` | `ragflow-...` | RAGFlow API kaliti |
| `RAGFLOW_EMAIL` | `user@example.com` | RAGFlow login email |
| `RAGFLOW_PASSWORD` | `***` | RAGFlow paroli |
| `RAGFLOW_DATASET_ID` | `abc123...` | RAGFlow dataset ID |

### Ixtiyoriy (Langflow)

| Key | Qiymat | Izoh |
|-----|--------|------|
| `LANGFLOW_API_URL` | `https://langflow.example.com` | Langflow server manzili |
| `LANGFLOW_FLOW_ID` | `uuid-...` | Flow ID |
| `LANGFLOW_API_KEY` | `lf-...` | Langflow API kaliti |

### Ixtiyoriy (MinIO)

| Key | Qiymat |
|-----|--------|
| `MINIO_ENDPOINT` | `a1-minio1.alem.ai` |
| `MINIO_ACCESS_KEY` | `...` |
| `MINIO_SECRET_KEY` | `...` |
| `MINIO_BUCKET` | `...` |

> PostgreSQL o'zgaruvchilari (`PG_HOST`, `PG_PORT`, `PG_DATABASE`, `PG_USER`, `PG_PASSWORD`) `render.yaml` orqali **safarai-db** dan avtomatik olinadi.

---

## 3. Qo'lda deploy (render.yaml siz)

### 3a. PostgreSQL

1. Render → **New** → **PostgreSQL**
2. Name: `safarai-db`, Database: `safarai`, User: `safarai_user`
3. Yaratilgandan keyin **Internal Database URL** ni nusxalab oling

### 3b. Backend (Web Service)

1. Render → **New** → **Web Service**
2. Repo ulang, sozlamalar:

| Maydon | Qiymat |
|--------|--------|
| Name | `safarai-backend` |
| Environment | **Docker** |
| Dockerfile Path | `./backend/Dockerfile` |
| Docker Context | `./backend` |
| Health Check Path | `/api/health` |

3. Environment bo'limida yuqoridagi barcha o'zgaruvchilarni kiriting
4. PostgreSQL o'zgaruvchilarini DB'dan nusxalang

### 3c. Frontend (Static Site)

1. Render → **New** → **Static Site**
2. Repo ulang, sozlamalar:

| Maydon | Qiymat |
|--------|--------|
| Name | `safarai-frontend` |
| Build Command | `cd frontend && npm ci && npm run build` |
| Publish Directory | `./frontend/dist` |

3. Environment:

| Key | Qiymat |
|-----|--------|
| `VITE_API_URL` | `https://safarai-backend.onrender.com` (backend URL'ingiz) |

4. **Redirects/Rewrites** bo'limida qo'shing:
   - Source: `/*` → Destination: `/index.html` → Action: **Rewrite**

---

## 4. Deploy tartibi

```
1. safarai-db     (birinchi — backend unga bog'liq)
2. safarai-backend
3. safarai-frontend
```

---

## 5. Health check

Backend ishga tushgandan keyin:

```bash
curl https://safarai-backend.onrender.com/api/health
```

Javob:
```json
{
  "status": "ok",
  "tools": {
    "alemllm": true,
    "ragflow": { "configured": true, "seeded": true },
    "langflow": { "configured": false }
  }
}
```

---

## 6. Muammolar va yechimlar

### Backend free plan'da uyquga ketadi
Render free tier'da 15 daqiqa faolsizlikdan keyin service uyquga ketadi.
Yechim: [UptimeRobot](https://uptimerobot.com) yoki [cron-job.org](https://cron-job.org) orqali
`/api/health` endpointga har 10 daqiqada ping yuboring.

### `html-pdf-node` ishlamaydi
Backend Dockerfile'da Chromium o'rnatilgan. Agar muammo bo'lsa,
Render dashboard → backend service → **Logs** bo'limini tekshiring.

### CORS xatosi
`app.js`'da `cors()` allaqachon sozlangan. Agar kerak bo'lsa:
```js
app.use(cors({ origin: 'https://safarai-frontend.onrender.com' }));
```

### `VITE_API_URL` bo'sh
Frontend build vaqtida `VITE_API_URL` aniqlanishi kerak.
Static Site → **Environment** → o'zgaruvchi qo'shilganligini tekshiring,
keyin **Manual Deploy** → **Clear build cache & deploy** bosing.

---

## 7. Lokal test (Docker Compose)

```bash
cp backend/.env.example backend/.env
# backend/.env ni tahrirlang

docker compose up --build
# Frontend: http://localhost
# Backend:  http://localhost:3001
```

---

## 8. Xarajatlar (2026)

| Xizmat | Free tier | Narx |
|--------|-----------|------|
| Web Service (backend) | 750 saat/oy, uyquga ketadi | $7/oy (Starter) |
| Static Site (frontend) | Cheksiz | Bepul |
| PostgreSQL | 256 MB, 90 kun | $7/oy (Starter) |
