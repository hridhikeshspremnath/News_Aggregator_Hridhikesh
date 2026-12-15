from fastapi import APIRouter, HTTPException, Query

from .. import config
from ..models import Article, ArticlePage
from ..services import news

router = APIRouter(prefix="/api/articles", tags=["articles"])


@router.get("", response_model=ArticlePage)
async def list_articles(category: str | None = Query(None), page: int = Query(1, ge=1),
                        page_size: int = Query(10, ge=1, le=30)):
    if category and category not in config.CATEGORIES:
        raise HTTPException(422, f"category must be one of {config.CATEGORIES}")
    items, has_more = await news.get_articles(category, page, page_size)
    return ArticlePage(items=items, page=page, has_more=has_more)


@router.get("/{article_id}", response_model=Article)
async def get_article(article_id: str):
    a = await news.get_article(article_id)
    if not a:
        raise HTTPException(404, "Article not found (open it from the feed first)")
    return a
