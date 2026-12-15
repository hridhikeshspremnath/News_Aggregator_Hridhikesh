# NewsFlow – News Aggregator

Personalised news feed with smart bookmarking, a simulated AI summariser, a daily puzzle and a locality briefing bot.

**Stack:** FastAPI + MongoDB (backend, all business logic) · React + Vite (frontend, presentation only).

## Run
```bash
# 1. MongoDB
docker run -d -p 27017:27017 --name news-mongo mongo:7

# 2. Backend  (http://localhost:8000/docs)
cd Backend
python -m venv .venv && .venv\Scripts\pip install -r requirements.txt
cp .env.example .env        # add your GNews API key (optional: mock data is used without it)
.venv\Scripts\python -m uvicorn app.main:app --reload

# 3. Frontend (http://localhost:5173)
cd Frontend && npm install && npm run dev
```
Tests: `cd Backend && .venv\Scripts\python -m pytest`

## Features
- **Aggregation pipeline** – GNews/NewsAPI normalised to one `Article` model, 5-min cache, automatic mock fallback.
- **Infinite scroll**, sticky **category tabs**, **reader modal** with Bookmark / auto-History (persisted in MongoDB).
- **Summarize** – backend simulates an AI call (extractive, 3 bullets); card expands to show them.
- **Extra 1 – Daily Puzzle:** 5 MCQs generated from the day's headlines, points, perfect-score bonus, daily streak.
- **Extra 2 – Local Briefing Bot:** set your city, get a local briefing and chat with a rule-based news bot.

Users are identified by a client-generated UUID sent as `X-User-Id` (no auth, by design).
