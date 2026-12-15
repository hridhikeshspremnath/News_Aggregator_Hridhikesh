from pydantic import BaseModel


class Article(BaseModel):
    id: str
    title: str
    description: str = ""
    content: str = ""
    image_url: str | None = None
    source: str = ""
    category: str = "global"
    published_at: str = ""
    url: str = ""


class ArticlePage(BaseModel):
    items: list[Article]
    page: int
    has_more: bool


class ArticleRef(BaseModel):
    article_id: str


class SummaryOut(BaseModel):
    article_id: str
    bullets: list[str]
    cached: bool = False
