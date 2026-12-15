"""Aggregation pipeline: fetch from GNews / NewsAPI, normalise to the Article model."""
import hashlib
import time

import httpx

from .. import config
from ..mock_data import MOCK_ARTICLES
from ..models import Article

# provider category mapping
GNEWS_TOPIC = {"tech": "technology", "finance": "business", "global": "world", "sports": "sports"}
NEWSAPI_CAT = {"tech": "technology", "finance": "business", "global": "general", "sports": "sports"}

_cache: dict[str, tuple[float, list[Article]]] = {}
_by_id: dict[str, Article] = {}  # lookup for /articles/{id}, summarize, bookmarks


def _aid(url: str) -> str:
    return hashlib.md5(url.encode()).hexdigest()[:16]


def _norm_gnews(a: dict, category: str) -> Article:
    return Article(
        id=_aid(a.get("url", "")), title=a.get("title", ""), description=a.get("description") or "",
        content=a.get("content") or a.get("description") or "", image_url=a.get("image"),
        source=(a.get("source") or {}).get("name", ""), category=category,
        published_at=a.get("publishedAt", ""), url=a.get("url", ""),
    )


def _norm_newsapi(a: dict, category: str) -> Article:
    return Article(
        id=_aid(a.get("url", "")), title=a.get("title") or "", description=a.get("description") or "",
        content=a.get("content") or a.get("description") or "", image_url=a.get("urlToImage"),
        source=(a.get("source") or {}).get("name", ""), category=category,
        published_at=a.get("publishedAt", ""), url=a.get("url", ""),
    )


def _remember(items: list[Article]) -> list[Article]:
    for a in items:
        _by_id[a.id] = a
    return items


def _mock(category: str | None, query: str | None = None) -> list[Article]:
    cats = [category] if category in MOCK_ARTICLES else list(MOCK_ARTICLES)
    items = [Article(**a) for c in cats for a in MOCK_ARTICLES[c]]
    if query:  # fake locality: tag headlines with the city
        items = [a.model_copy(update={"title": f"{query}: {a.title}"}) for a in items]
    return _remember(items)


async def _fetch(category: str | None, page: int, page_size: int, query: str | None) -> list[Article]:
    cat = category or "global"
    async with httpx.AsyncClient(timeout=8) as c:
        if config.NEWS_PROVIDER == "newsapi":
            params = {"apiKey": config.NEWS_API_KEY, "pageSize": page_size, "page": page, "language": "en"}
            if query:
                r = await c.get("https://newsapi.org/v2/everything", params={**params, "q": query})
            else:
                r = await c.get("https://newsapi.org/v2/top-headlines",
                                params={**params, "category": NEWSAPI_CAT.get(cat, "general"), "country": "us"})
            r.raise_for_status()
            return [_norm_newsapi(a, cat) for a in r.json().get("articles", [])]
        params = {"apikey": config.NEWS_API_KEY, "lang": "en", "max": page_size, "page": page}
        if query:
            r = await c.get("https://gnews.io/api/v4/search", params={**params, "q": query})
        else:
            r = await c.get("https://gnews.io/api/v4/top-headlines",
                            params={**params, "category": GNEWS_TOPIC.get(cat, "general")})
        r.raise_for_status()
        return [_norm_gnews(a, cat) for a in r.json().get("articles", [])]


async def get_articles(category: str | None, page: int = 1, page_size: int = 10,
                      query: str | None = None) -> tuple[list[Article], bool]:
    """Returns (items, has_more). Falls back to mock data on any failure."""
    key = f"{category}|{query}|{page}|{page_size}"
    hit = _cache.get(key)
    if hit and time.time() - hit[0] < config.CACHE_TTL:
        return hit[1], True
    if config.NEWS_API_KEY:
        try:
            items = _remember(await _fetch(category, page, page_size, query))
            if items:
                _cache[key] = (time.time(), items)
                return items, len(items) >= page_size
        except Exception:
            pass  # rate limit / network -> fallback
    items = _mock(category, query)
    start = (page - 1) * page_size
    chunk = items[start:start + page_size]
    return chunk, start + page_size < len(items)


async def get_article(article_id: str) -> Article | None:
    return _by_id.get(article_id)
