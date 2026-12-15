"""Locality briefing + rule-based chatbot."""
from ..models import Article
from . import news, summarizer


async def local_stories(city: str, n: int = 5) -> list[Article]:
    items, _ = await news.get_articles(None, 1, n, query=city)
    return items[:n]


def one_liner(a: Article) -> str:
    text = a.description or a.content
    return summarizer.summarize_text(a.title, text, 1)[0]


async def briefing(city: str) -> list[dict]:
    return [{"id": a.id, "title": a.title, "source": a.source, "summary": one_liner(a)}
            for a in await local_stories(city)]


async def reply(city: str, message: str) -> str:
    m = message.lower()
    stories = await local_stories(city)
    if not stories:
        return f"I couldn't find any news for {city} right now. Try again soon!"
    if any(w in m for w in ("hi", "hello", "hey")) and len(m) < 15:
        return f"Hey! I'm your {city} news buddy. Ask for a briefing, the top story, or sports updates."
    if any(w in m for w in ("top", "main", "biggest", "headline")):
        s = stories[0]
        return f"Top story in {city}: {s.title} ({s.source}). {one_liner(s)}"
    if any(w in m for w in ("sport", "game", "match")):
        sp = [s for s in stories if s.category == "sports"] or stories[-1:]
        return f"Sports near {city}: {sp[0].title}. {one_liner(sp[0])}"
    if any(w in m for w in ("brief", "news", "happening", "today", "new", "update")):
        lines = [f"{i}. {s.title}" for i, s in enumerate(stories, 1)]
        return f"Here's your {city} briefing:\n" + "\n".join(lines)
    if "help" in m:
        return "Try: 'briefing', 'top story', 'sports', or 'what's happening today?'"
    return f"I'm not sure about that, but here's the top {city} headline: {stories[0].title}"
