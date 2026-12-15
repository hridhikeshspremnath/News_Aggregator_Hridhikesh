"""Daily puzzle: 5 deterministic MCQs per date, built from articles by templates."""
import random
import re
from datetime import date, timedelta

from .. import config
from ..db import db
from . import news

PAD_SOURCES = ["Reuters", "BBC News", "The Guardian", "Bloomberg", "CNN"]
PAD_WORDS = ["government", "market", "season", "global", "report", "leader", "system", "record"]
CAT_LABEL = {"tech": "Tech", "finance": "Finance", "global": "Global", "sports": "Sports"}


def _options(correct: str, pool: list[str], rng: random.Random) -> list[str]:
    distract = [p for p in dict.fromkeys(pool) if p != correct]
    rng.shuffle(distract)
    opts = distract[:3] + [correct]
    rng.shuffle(opts)
    return opts


def _build(articles, day: str) -> list[dict]:
    rng = random.Random(day)
    arts = sorted(articles, key=lambda a: a.id)
    rng.shuffle(arts)
    sources = [a.source for a in arts if a.source] + PAD_SOURCES
    words = [w for a in arts for w in re.findall(r"[A-Za-z]{5,}", a.title)] + PAD_WORDS
    qs: list[dict] = []
    kinds = ["source", "category", "blank", "source", "category"]
    for i, (a, kind) in enumerate(zip(arts, kinds)):
        qid = f"{day}-{i}"
        if kind == "source" and a.source:
            qs.append({"id": qid, "question": f"Which outlet published: \"{a.title}\"?",
                       "options": _options(a.source, sources, rng), "answer": a.source})
        elif kind == "blank" or not a.source:
            cand = [w for w in re.findall(r"[A-Za-z]{5,}", a.title)]
            if not cand:
                continue
            w = max(cand, key=len)
            qs.append({"id": qid, "question": "Fill the blank: " + a.title.replace(w, "_____", 1),
                       "options": _options(w, words, rng), "answer": w})
        else:
            label = CAT_LABEL.get(a.category, "Global")
            qs.append({"id": qid, "question": f"Which category does this story belong to? \"{a.title}\"",
                       "options": _options(label, list(CAT_LABEL.values()), rng), "answer": label})
    return qs[:5]


async def get_daily(day: str | None = None) -> dict:
    day = day or date.today().isoformat()
    doc = await db.quizzes.find_one({"_id": day})
    if doc:
        return doc
    pool = []
    for c in config.CATEGORIES:
        items, _ = await news.get_articles(c, 1, 5)
        pool += items
    doc = {"_id": day, "questions": _build(pool, day)}
    await db.quizzes.replace_one({"_id": day}, doc, upsert=True)
    return doc


async def stats(user: str) -> dict:
    u = await db.users.find_one({"_id": user}) or {}
    today = date.today().isoformat()
    return {"total_points": u.get("points", 0), "streak": u.get("streak", 0),
            "today_done": u.get("last_quiz_date") == today}


async def submit(user: str, answers: list[dict]) -> dict | None:
    """Returns None if today's quiz was already attempted."""
    today = date.today().isoformat()
    existing = await db.quiz_attempts.find_one({"user_id": user, "date": today})
    if existing:
        return None
    quiz = await get_daily(today)
    given = {a["question_id"]: a["choice"] for a in answers}
    results = [{"question_id": q["id"], "correct": given.get(q["id"]) == q["answer"],
                "answer": q["answer"]} for q in quiz["questions"]]
    correct = sum(r["correct"] for r in results)
    points = correct * 10 + (10 if correct == len(results) and results else 0)
    u = await db.users.find_one({"_id": user}) or {}
    yesterday = (date.today() - timedelta(days=1)).isoformat()
    streak = u.get("streak", 0) + 1 if u.get("last_quiz_date") == yesterday else 1
    await db.quiz_attempts.insert_one({"user_id": user, "date": today, "score": correct, "points": points})
    await db.users.update_one({"_id": user}, {"$set": {"streak": streak, "last_quiz_date": today},
                                              "$inc": {"points": points}}, upsert=True)
    return {"score": correct, "total": len(results), "points": points, "streak": streak, "results": results}
