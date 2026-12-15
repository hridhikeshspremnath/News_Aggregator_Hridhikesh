"""Simulated AI summarisation: extractive, picks the 3 most informative sentences."""
import asyncio
import random
import re
from collections import Counter

STOP = set("a an the and or but of to in on for with is are was were be been it its this that as at by from "
           "has have had will would can could they their he she we you not more than also".split())


def _sentences(text: str) -> list[str]:
    text = re.sub(r"\s*\[\+?\d+ chars\]\s*$", "", text or "").strip()  # GNews/NewsAPI truncation marker
    parts = re.split(r"(?<=[.!?])\s+", text)
    return [p.strip() for p in parts if len(p.strip()) > 15]


def summarize_text(title: str, text: str, n: int = 3) -> list[str]:
    sents = _sentences(text) or _sentences(title)
    if not sents:
        return [title or "No content available to summarise."]
    words = [w for s in sents for w in re.findall(r"[a-z']+", s.lower()) if w not in STOP]
    freq = Counter(words)
    scored = []
    for i, s in enumerate(sents):
        toks = [w for w in re.findall(r"[a-z']+", s.lower()) if w not in STOP]
        score = sum(freq[w] for w in toks) / (len(toks) or 1) + (0.5 if i == 0 else 0)
        scored.append((score, i, s))
    top = sorted(sorted(scored, reverse=True)[:n], key=lambda t: t[1])  # keep original order
    bullets = [s if len(s) <= 220 else s[:217].rstrip() + "..." for _, _, s in top]
    return bullets


async def summarize(title: str, text: str) -> list[str]:
    await asyncio.sleep(random.uniform(0.5, 1.0))  # simulate AI request latency
    return summarize_text(title, text)
