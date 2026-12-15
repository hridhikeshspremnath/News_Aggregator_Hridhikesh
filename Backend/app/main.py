from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .routers import articles, history, local, quiz, summarize, user

app = FastAPI(title="News Aggregator API")
app.add_middleware(CORSMiddleware, allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
                   allow_methods=["*"], allow_headers=["*"])
for r in (articles, history, summarize, quiz, local, user):
    app.include_router(r.router)


@app.get("/api/health")
async def health():
    return {"status": "ok"}
