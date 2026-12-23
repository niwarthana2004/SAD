# AgriLanka — Agricultural Information System (CA II)

A modern, responsive agricultural dashboard built with a **Python (FastAPI)** backend and a **React (Vite + Tailwind CSS + Recharts)** frontend, consuming **live public data** from the **Department of Agriculture, Sri Lanka API** (`apiweb.doa.gov.lk` / `data.doa.gov.lk`).

> **Data source:** Department of Agriculture, Sri Lanka (`apiweb.doa.gov.lk`)

---

## Features

- **3 Live Backend-Proxied Public DOA Endpoints (no API key required):**
  - `GET /api/crops` → `https://data.doa.gov.lk/cropix/api/v1/crop-details/crops?page=0&size=200` (106 Sri Lankan crops with search, category/type filters, and sorting)
  - `GET /api/seasons` → `https://data.doa.gov.lk/cropix/api/v1/geo-data/agriculture-seasons/all-seasons` (80 Maha & Yala agriculture seasons with live timeline progress)
  - `GET /api/summary` → aggregates KPIs, category & lifecycle charts, plus 2025 province-wise Paddy cultivation totals from `https://data.doa.gov.lk/cropix/api/v1/historical-district-crop-cultivations/province-crop-summary/1`
- **Responsive *Emerald Harvest* Dashboard:** Desktop sidebar & mobile drawer, KPI cards, card/table view toggle, slide-over crop detail drawer (closes with `Esc` or backdrop click), and expandable seasonal calendar.
- **Interactive Charts (Recharts):**
  - Crops by Category (bar chart)
  - Crop Lifecycle Types / Seasonal Coverage (donut chart)
  - Province Paddy Cultivation (ha) (bar chart, live 2025 totals)
- **Bonus Features:**
  - **Server-side TTL caching** (in-memory + disk JSON) with a 30-second cooldown on manual refresh to avoid excessive API requests.
  - **Multilingual UI toggle:** English (`EN`), Sinhala (`සිං`), and Tamil (`தமிழ்`).
- **Reliability & UX:** Shimmer loading skeletons, friendly error banners with Retry, empty-result guidance, and automatic fallback to clearly labeled demo sample data only if the live API is unreachable (`USE_FALLBACK_SAMPLE=true`).
- **Security:** Optional API keys stay strictly on the Python backend via `.env` (never exposed in React or committed to Git).

---

## Project Structure

```text
agri-info-dashboard/
├── backend/
│   ├── main.py             # FastAPI routes, CORS, caching, rate-limited refresh
│   ├── doa_client.py       # Async DOA API client (CROPIX public endpoints + normalization)
│   ├── cache.py            # Simple TTL cache (memory + JSON persistence)
│   ├── sample_data.py      # Clearly labeled offline fallback dataset
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/     # Sidebar, Header, StatCards, ChartsSection, DataExplorer, SeasonsSection, DetailDrawer, States
│   │   ├── i18n/           # EN / SI / TA UI translations
│   │   ├── services/api.js # Backend API wrapper
│   │   └── App.jsx
│   ├── package.json
│   ├── vercel.json
│   └── .env.example
├── render.yaml             # One-click backend deploy config for Render
└── README.md
```

---

## Getting Started Locally

### 1. Run the Python Backend

```powershell
cd backend
# If .venv does not exist yet: python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env   # optional; public endpoints work out of the box
uvicorn main:app --reload --port 8000
```

Interactive API docs will be available at `http://127.0.0.1:8000/docs`.

> **Environment Variables (`backend/.env`):**
> - `DOA_API_BASE_URL=https://data.doa.gov.lk`
> - `DOA_CROPS_ENDPOINT=/cropix/api/v1/crop-details/crops?page=0&size=200`
> - `DOA_SEASONS_ENDPOINT=/cropix/api/v1/geo-data/agriculture-seasons/all-seasons`
> - `DOA_STATS_ENDPOINT=/cropix/api/v1/historical-district-crop-cultivations/province-crop-summary/1`
> - `DOA_API_KEY=` *(leave blank for public endpoints; fill in only if using registered DOA APIs)*
> - `CACHE_TTL_SECONDS=900`
> - `USE_FALLBACK_SAMPLE=true` *(set to `false` to display strict live API errors only)*

### 2. Run the React Frontend

Open a second terminal:

```powershell
cd frontend
npm install
npm run dev
```

*(Note for Windows: if the project folder path contains `&`, run `node node_modules\vite\bin\vite.js` instead of `npm run dev`.)*

Visit `http://localhost:5173`. The Vite dev server automatically proxies `/api` requests to `http://127.0.0.1:8000`.

---

## Free Deployment

1. **Backend (Render):**
   - Push this repo to GitHub (confirm `.env` and `.cache_store.json` are ignored).
   - In Render, create a new **Web Service** using the included `render.yaml` (`rootDir: backend`).
   - Set environment variable `ALLOWED_ORIGINS` to your Vercel URL (e.g., `https://agri-lanka.vercel.app`).
2. **Frontend (Vercel):**
   - Import the repo in Vercel and set the **Root Directory** to `frontend`.
   - Set environment variable `VITE_API_BASE_URL` to your Render backend URL (e.g., `https://agri-info-dashboard-api.onrender.com`).
   - Deploy!

---

## Submission Checklist

- [ ] GitHub repository link with `.env` excluded
- [ ] Live published URL (Vercel frontend + Render backend)
- [ ] 2–3 screenshots or a 1–2 minute demo video
- [x] `"Data source: Department of Agriculture, Sri Lanka"` visible in UI (sidebar, detail drawer, and footer)
- [x] 3 live public DOA API endpoints integrated with TTL caching and error handling
- [x] Search, category/type filters, sorting, and card/table views
- [x] 3 interactive charts (Recharts)
- [x] Responsive desktop & mobile layout + EN / සිං / தமிழ் switcher

---

## How the Dashboard Gets Its Data

The dashboard does not read the agricultural data directly from the React frontend. It uses a backend API as a middle step.

```text
Department of Agriculture API
            ↓
Python FastAPI backend
            ↓
React (Vite) frontend
            ↓
Dashboard cards, tables, and charts
```

1. **React requests data**  
   When the dashboard opens or when the user changes filters, React calls functions in `frontend/src/services/api.js`. These functions request `/api/summary`, `/api/crops`, or `/api/seasons` from the backend.

2. **FastAPI receives the request**  
   The routes in `backend/main.py` handle these requests. The backend combines or formats the data before returning it to React.

3. **The backend asks the Department of Agriculture API**  
   `backend/doa_client.py` sends an HTTP request to the public DOA CROPIX endpoints. The response contains raw agricultural records, which are cleaned and standardized into fields used by the dashboard.

4. **The backend caches the data**  
   `backend/cache.py` stores responses in memory and in `.cache_store.json`. By default, cached data is reused for 15 minutes, preventing unnecessary repeated requests to the DOA API. A manual refresh has a 30-second cooldown.

5. **React displays the data**  
   The frontend receives JSON responses and displays them in KPI cards, crop listings, seasonal information, and Recharts charts.

### Fallback Data

If the live DOA API cannot be reached and `USE_FALLBACK_SAMPLE=true`, the backend automatically uses the clearly labeled demo records in `backend/sample_data.py`. This keeps the dashboard usable even when the external API is unavailable.

In short: **React requests data → FastAPI backend fetches or caches it → dashboard components display it.**

---
