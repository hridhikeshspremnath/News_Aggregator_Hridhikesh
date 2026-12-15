from fastapi import APIRouter, HTTPException

from ..db import db
from ..models import ArticleRef, SummaryOut
from ..services import news, summarizer

router = APIRouter(prefix="/api/summarize", tags=["summarize"])


@router.post("", response_model=SummaryOut)
async def summarize(ref: ArticleRef):
    cached = await db.summaries.find_one({"_id": ref.article_id})
    if cached:
        return SummaryOut(article_id=ref.article_id, bullets=cached["bullets"], cached=True)
    art = await news.get_article(ref.article_id)
    if not art:
        raise HTTPException(404, "Article not found")
    text = art.content if len(art.content) > len(art.description) else f"{art.description} {art.content}"
    bullets = await summarizer.summarize(art.title, text)
    await db.summaries.replace_one({"_id": ref.article_id}, {"bullets": bullets}, upsert=True)
    return SummaryOut(article_id=ref.article_id, bullets=bullets)
