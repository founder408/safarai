# SafarAI — AI Travel Planner

**SafarAI** — Markaziy Osiyo (O‘zbekiston, Qozog‘iston, Qirg‘iziston) uchun sun’iy intellekt asosidagi sayohat rejalashtiruvchi. Foydalanuvchi chat orqali shahar, kunlar va byudjetni aytadi; tizim kunlik marshrut, mehmonxona, restoran, madaniy maslahat va transport bo‘yicha to‘liq reja tuzadi.

**Alem Hackathon 2026** · **AlemPlus** ekotizimi · [safartrip.uz](https://safartrip.uz) brendi ostida

---

## Demo

| Muhit | Manzil | Holat |
|--------|--------|--------|
| **GitLab repo** | https://a1-gitlab3.alem.ai/rustamjonorolov/safarai | Kod + CI (login kerak) |
| **Live URL** | plus.alem.ai → Services dan olinadi | ⚠️ CI ≠ public sayt |
| **Lokal** | `docker compose up --build` → http://localhost | Ishlaydi |
| **Dev** | `npm run dev` → http://localhost:5173 | Ishlaydi |

> **Muhim:** CI pipeline **Passed** — bu build muvaffaqiyatli degani. Public link (`*.gitlabapp.alem.ai`) alohida **AlemPlus Services** orqali beriladi; avtomatik ochilmaydi.

### 60 soniyalik demo (hakamlar uchun)

1. Bosh sahifa → **Jonli demo** yoki **Reja tuzish**
2. *«Samarqand, 3 kun, o‘rta byudjet»* — AI reja yaratadi
3. **Yomg‘ir** / **Byudjet** chip — qayta reja (replan)
4. Reja sahifasida **PDF** yuklab olish
5. Tilni **UZ → RU → EN** almashtirish (reja matni ham tarjima qilinadi)

---

## Imkoniyatlar

### Foydalanuvchi uchun

- **Chat-style reja** — tabiiy tilda so‘rov, AI javob va marshrut
- **Kunlik itinerary** — ertalab / tush / kech, vaqt, narx (USD), maslahatlar
- **Mehmonxonalar va restoranlar** — byudjet bo‘yicha (budget / mid / luxury)
- **Madaniy maslahatlar** — kiyinish, ovqat, transport, mahalliy odatlar
- **Qayta reja (replan)** — yomg‘ir, charchoq, byudjet o‘zgarishi
- **PDF export** — sayohat rejasini yuklab olish
- **3 til** — O‘zbek, Rus, Ingliz (UI + AI javoblar + reja tarjimasi)
- **Jonli demo** — Samarqand 3 kun (tez ko‘rsatish rejimi)
- **Reja sahifasi** — `/plan/:id` — kunlar, xarita yo‘li, mehmonxona/restoran kartochkalari

### AI va ma’lumot

- **AlemLLM (gemma4)** — reja generatsiyasi, chat, tarjima
- **RAGFlow** — `safarai_tourism` knowledge base (Toshkent, Samarqand, Buxoro, Xiva)
- **Langflow** — ixtiyoriy orchestration pipeline (mavjud bo‘lsa)
- **Fallback** — RAGFlow offline bo‘lsa `tourism_data.json` dan mahalliy ma’lumot
- **Verified kontekst** — diqqatga sazovor joylar, narxlar, ochiq vaqtlar JSON dan

### Texnik

- React 18 + Vite + TailwindCSS SPA
- Node.js 18 + Express REST API
- Docker + docker-compose + GitLab CI/CD (AlemPlus)
- Health check: barcha servislar holati (`/api/health`)

---

## Qanday ishlaydi

```
Foydalanuvchi (chat)
       ↓
   Backend API
       ↓
  ┌────┴────┐
  │ Langflow│ (API key + flow UUID bo‘lsa)
  └────┬────┘
       ↓ (fallback)
  RAGFlow qidiruv → mahalliy kontekst (attractions, hotels, tips)
       ↓
  AlemLLM → kunlik JSON reja
       ↓
  Enrichment → mehmonxona/restoran bog‘lash, narxlar
       ↓
  Frontend → /plan/:id + PDF
```

---

## AlemPlus stack

| Servis | Vazifasi | Holat |
|--------|----------|--------|
| **AlemLLM** | Reja, chat, tarjima | Asosiy AI |
| **RAGFlow** | Knowledge base qidiruv | Seed qilingan (`safarai_tourism`) |
| **Langflow** | Flow orchestration | Ixtiyoriy (direct pipeline fallback) |

---

## Qo‘llab-quvvatlanadigan shaharlar

**RAG / ma’lumot bazasida (to‘liq):** Toshkent, Samarqand, Buxoro, Xiva

**UI / AI da qo‘shimcha:** Almaty, Bishkek va boshqa Markaziy Osiyo shaharlar (umumiy bilim + AI)

---

## Loyiha strukturasi

```
ai-travel-planner/
├── backend/                 # Express API, servislar, RAG seed
│   ├── src/
│   │   ├── routes/          # plan, chat, ragflow, export, stats
│   │   ├── services/        # AlemLLM, RAGFlow, Langflow
│   │   └── data/            # tourism_data.json, demo_plan.json
│   └── scripts/             # seed-ragflow, check-env, test-all-apis
├── frontend/                # React SPA
│   ├── src/pages/           # Home, Chat, Plan
│   └── nginx.conf           # production: /api → backend
├── docker-compose.yml
├── .gitlab-ci.yml
└── README.md
```

---

## Lokal o‘rnatish

### Talablar

- Node.js 18+
- npm
- **ALEMLLM_API_KEY** (majburiy)
- RAGFlow + Langflow kalitlari (tavsiya etiladi)

### Backend

```bash
cd backend
cp .env.example .env
# .env ni to'ldiring (API kalitlar)
npm install
npm run dev
```

- API: http://localhost:3001  
- Health: `GET /api/health`  
- Tekshiruv: `npm run check:env`  
- API test: `npm run test:api`

### Frontend

```bash
cd frontend
npm install
npm run dev
```

- App: http://localhost:5173 (Vite `/api` ni backend ga proxy qiladi)

### RAGFlow seed (birinchi marta)

```bash
cd backend
# RAGFlow UI da embedding model sozlang, keyin:
# RAGFLOW_EMBEDDING_MODEL=text-embedding-3-small@OpenAI
npm run seed
npm run check:env   # chunk > 0 bo'lishi kerak
```

---

## Environment o‘zgaruvchilari

`backend/.env` faylida (namuna: `backend/.env.example`):

| O‘zgaruvchi | Tavsif |
|-------------|--------|
| `PORT` | Backend port (default `3001`) |
| `ALEMLLM_API_URL` | AlemLLM endpoint |
| `ALEMLLM_API_KEY` | AlemLLM kaliti |
| `ALEMLLM_MODEL` | Model (`gemma4`) |
| `RAGFLOW_API_URL` | RAGFlow server |
| `RAGFLOW_API_KEY` | RAGFlow API kaliti |
| `RAGFLOW_EMBEDDING_MODEL` | Masalan `text-embedding-3-small@OpenAI` |
| `RAGFLOW_DATASET_ID` | Seed dan keyin dataset UUID |
| `LANGFLOW_API_URL` | Langflow server |
| `LANGFLOW_FLOW_ID` | Flow UUID (parol emas!) |
| `LANGFLOW_API_KEY` | Langflow API kaliti |

Frontend production: `frontend/.env.production` — `VITE_API_URL=` **bo‘sh** qoldiring (nginx `/api` proxy qiladi).

---

## Docker

```bash
# backend/.env ni to'ldiring, keyin:
docker compose up --build
```

| Servis | Port |
|--------|------|
| Frontend (nginx) | http://localhost |
| Backend | http://localhost:3001 |

---

## GitLab CI/CD (AlemPlus)

`main` branch ga push → **build-frontend** → **deploy-app**

### CI/CD Variables (majburiy)

GitLab: **Project → Settings → CI/CD → Variables → Add variable**

| Variable | Masked | Tavsif |
|----------|--------|--------|
| `ALEMLLM_API_KEY` | ✅ | AlemLLM kaliti |
| `RAGFLOW_API_KEY` | ✅ | RAGFlow API kaliti |
| `LANGFLOW_API_KEY` | ✅ | Langflow API kaliti |
| `LANGFLOW_FLOW_ID` | ❌ | Flow UUID |
| `RAGFLOW_DATASET_ID` | ❌ | `4054c18a542811f1a5287e868573b913` |
| `RAGFLOW_EMBEDDING_MODEL` | ❌ | `text-embedding-3-small@OpenAI` |
| `LANGFLOW_API_URL` | ❌ | Langflow server URL |

Pipeline `backend/.env` ni avtomatik yaratadi (`scripts/write-ci-env.sh`).

### Public URL olish (AlemPlus)

1. **plus.alem.ai** → **Services** → **GitLab** yoki **Application** xizmatini qidiring
2. Repo bilan ulang: `rustamjonorolov/safarai`
3. Berilgan **Link** ni README va Showcase ga qo‘ying (masalan: `*.dedicatedapp.alem.ai` — Langflow kabi)

CI faqat build qiladi; live sayt uchun yuqoridagi xizmat kerak.

---

## API

| Method | Path | Tavsif |
|--------|------|--------|
| GET | `/api/health` | Servislar holati (AlemLLM, RAGFlow, Langflow) |
| POST | `/api/plan` | Yangi sayohat rejasi |
| GET | `/api/plan/:id` | Saqlangan reja |
| POST | `/api/plan/translate` | Rejani UZ/RU/EN ga tarjima |
| POST | `/api/plan/chat` | Reja bo‘yicha chat |
| POST | `/api/chat` | Asosiy chat + replan + reja generatsiya |
| GET | `/api/ragflow/search` | RAG qidiruv (`?query=&city=`) |
| GET | `/api/plan/tourism-data` | Mahalliy tourism JSON |
| GET | `/api/plan/meta/stats` | Reja statistikasi |
| GET | `/api/stats` | So‘rov statistikasi |
| POST | `/api/export/pdf` | PDF export |

---

## Foydali buyruqlar

```bash
cd backend
npm run dev          # development server
npm run check:env    # AlemLLM + RAGFlow + Langflow tekshiruvi
npm run test:api     # barcha API smoke test
npm run seed         # RAGFlow ga ma'lumot yuklash
npm run test:pipeline # to'liq reja pipeline testi
```

---

## Jamoa

| Ism | Rol |
|-----|-----|
| Rustamjon Orolov | _[Rol]_ |

**Tashkilot:** Alem Hackathon — AlemPlus

---

## Litsenziya

MIT
