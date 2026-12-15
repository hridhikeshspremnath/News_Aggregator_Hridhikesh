from app.mock_data import MOCK_ARTICLES
from app.models import Article
from app.services import news, quiz, summarizer


def test_gnews_normalisation():
    a = news._norm_gnews({"url": "http://x/1", "title": "T", "description": "D", "content": "C",
                          "image": "i.png", "source": {"name": "S"}, "publishedAt": "2026-01-01"}, "tech")
    assert a.source == "S" and a.image_url == "i.png" and a.category == "tech"


def test_summary_has_three_bullets():
    text = MOCK_ARTICLES["tech"][0]["content"]
    assert len(summarizer.summarize_text("t", text)) == 3


def test_summary_short_text():
    assert summarizer.summarize_text("Only a title here", "")


def test_quiz_deterministic_and_five_questions():
    arts = [Article(**a) for c in MOCK_ARTICLES.values() for a in c]
    q1, q2 = quiz._build(arts, "2026-12-15"), quiz._build(list(reversed(arts)), "2026-12-15")
    assert q1 == q2 and len(q1) == 5
    assert all(q["answer"] in q["options"] and len(q["options"]) == 4 for q in q1)
