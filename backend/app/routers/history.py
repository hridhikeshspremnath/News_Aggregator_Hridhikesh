from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException

from ..db import db
from ..deps import current_user
from ..models import ArticleRef
from ..services import news

router = APIRouter(prefix="/api", tags=["history & bookmarks"])


def _now() -> str:
    return datetime.now(timezone.utc).isoformat()


async def _snap(article_id: str) -> dict:
    a = await news.get_article(article_id)
    if not a:
        raise HTTPException(404, "Article not found")
    return a.model_dump()


@router.post("/history", status_code=201)
async def add_history(ref: ArticleRef, user: str = Depends(current_user)):
    art = await _snap(ref.article_id)
    await db.history.update_one({"user_id": user, "article.id": ref.article_id},
                                {"$set": {"article": art, "read_at": _now()}}, upsert=True)
    return {"ok": True}


@router.get("/history")
async def get_history(user: str = Depends(current_user)):
    cur = db.history.find({"user_id": user}, {"_id": 0}).sort("read_at", -1).limit(100)
    return [d async for d in cur]


@router.post("/bookmarks", status_code=201)
async def add_bookmark(ref: ArticleRef, user: str = Depends(current_user)):
    art = await _snap(ref.article_id)
    await db.bookmarks.update_one({"user_id": user, "article.id": ref.article_id},
                                  {"$set": {"article": art, "saved_at": _now()}}, upsert=True)
    return {"ok": True}


@router.delete("/bookmarks/{article_id}")
async def remove_bookmark(article_id: str, user: str = Depends(current_user)):
    res = await db.bookmarks.delete_one({"user_id": user, "article.id": article_id})
    if not res.deleted_count:
        raise HTTPException(404, "Bookmark not found")
    return {"ok": True}


@router.get("/bookmarks")
async def get_bookmarks(user: str = Depends(current_user)):
    cur = db.bookmarks.find({"user_id": user}, {"_id": 0}).sort("saved_at", -1)
    return [d async for d in cur]
