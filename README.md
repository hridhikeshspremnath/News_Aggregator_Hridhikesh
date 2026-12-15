# NewsFlow

A news aggregator I built for the Quantiphi vibe coding round. It pulls headlines from GNews, cleans them into one format, and shows them in a distraction-free feed that looks like a newspaper. You can bookmark stories, get a quick 3-point summary of any article, and play a daily news puzzle.

**Stack:** FastAPI + MongoDB on the backend, React + Vite on the frontend.

## What I built

**What the brief asked for**
- **Infinite scroll feed.** Cards load as you scroll, each with a thumbnail, headline, source and timestamp.
- **Sticky category tabs.** Top, Tech, Finance, Global and Sports sit in a horizontal bar. Switching tabs flips the page like a newspaper and opens with a "What's new in…" headline for that section.
- **Reading mode.** Click a card and the full article opens in a modal. Opening it adds it to your history, and there's a Bookmark button.
- **Aggregation pipeline.** The backend fetches from GNews (NewsAPI is supported too), turns the provider's response into one `Article` model, caches results for 5 minutes, and falls back to bundled sample articles if the API is down or rate-limited, so the app never shows an empty page.
- **History and bookmarks in MongoDB.** Saved per user, so they're still there after a refresh.
- **Summarize.** Each card has a Summarize button. The backend simulates an AI call (a short delay, then an extractive summary that picks the 3 most informative sentences by word frequency). The card expands and shows the 3 bullets in place of the description. Results are cached in Mongo.

**My two extra features**
1. **Daily Puzzle.** Five multiple-choice questions built from the day's headlines (which outlet published this, which category is this, fill in the missing word). It's in the bottom-right corner. You earn 10 points per correct answer plus a bonus for a perfect score, and there's a streak and a level that goes up every 50 points. One attempt per day, and every user gets the same puzzle for a given date.
2. **Around You.** Tell it your city and it gives you a short briefing of local news, plus a chat where you can ask for a briefing, the top story, or sports.

I also added user profiles. The "You" page lets you set a name, see your points and streak, browse Saved and History, and switch between users on the same device. Each user's data is kept separately.

## How to run it

You need Python 3, Node 18+, and Docker (for MongoDB). Get a free key from [gnews.io](https://gnews.io).

**1. MongoDB**
```bash
docker run -d -p 27017:27017 --name news-mongo mongo:7
```

**2. Backend** (runs on http://localhost:8000, API docs at `/docs`)
```bash
cd Backend
python -m venv .venv
.venv\Scripts\activate          # macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
```
Create `Backend/.env`:
```
NEWS_PROVIDER=gnews
NEWS_API_KEY=your_key_here
MONGO_URI=mongodb://localhost:27017
MONGO_DB=news_aggregator
```
Then start it:
```bash
uvicorn app.main:app --reload
```
No key? It still works, using sample articles.

**3. Frontend** (runs on http://localhost:5173)
```bash
cd Frontend
npm install
npm run dev
```

**Tests**
```bash
cd Backend
python -m pytest
```

## How it's organised

```
Backend/
  app/
    main.py            app setup + CORS
    models.py          Article and response models
    routers/           articles, history & bookmarks, summarize, quiz, local, user
    services/          news (aggregation), summarizer, quiz, local_chat
    mock_data.py       fallback articles
  tests/
Frontend/
  src/
    App.jsx            layout, section flip, infinite scroll
    components/        ArticleCard, ReaderModal, Quiz, LocalBot, You, Icon
```

## Why I built it this way

- **All the logic is on the server.** Normalisation, summaries, quiz generation and scoring, and the chat replies all live in the FastAPI backend. The React app only displays things and sends requests.
- **FastAPI** gave me automatic API docs at `/docs`, which made testing every endpoint quick, and Pydantic validates everything coming in and out.
- **The quiz is stored per date.** The first request of the day builds it and saves it in Mongo, so everyone gets identical questions and the answers never reach the browser.
- **No login.** Users are identified by an ID the browser generates and sends in an `X-User-Id` header. It keeps the demo simple, and real authentication would be the natural next step.

## Main endpoints

| Endpoint | What it does |
|---|---|
| `GET /api/articles?category=&page=` | Paginated, normalised feed |
| `POST /api/summarize` | 3-bullet summary of an article |
| `POST /api/history`, `GET /api/history` | Reading history |
| `POST/DELETE /api/bookmarks`, `GET /api/bookmarks` | Saved articles |
| `GET /api/quiz/daily`, `POST /api/quiz/submit`, `GET /api/quiz/stats` | Daily puzzle and scoring |
| `PUT /api/user/locality`, `GET /api/local/briefing`, `POST /api/local/chat` | Around You |
| `GET/PUT /api/user/me` | Profile |
