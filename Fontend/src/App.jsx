import { useEffect, useRef, useState, useCallback } from "react";
import { api } from "./api";
import ArticleCard from "./components/ArticleCard";
import ReaderModal from "./components/ReaderModal";
import Quiz from "./components/Quiz";
import LocalBot from "./components/LocalBot";

const TABS = [["all", "Top"], ["tech", "Tech"], ["finance", "Finance"], ["global", "Global"], ["sports", "Sports"]];
const VIEWS = [["feed", "Feed"], ["saved", "Saved"], ["history", "History"], ["quiz", "Daily Puzzle"], ["local", "Local"]];

export default function App() {
  const [view, setView] = useState("feed");
  const [cat, setCat] = useState("all");
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [open, setOpen] = useState(null);
  const [saved, setSaved] = useState(new Set());
  const [list, setList] = useState([]); // saved / history
  const sentinel = useRef(null);

  const refreshSaved = useCallback(() => api.bookmarks().then((b) => setSaved(new Set(b.map((x) => x.article.id)))).catch(() => {}), []);
  useEffect(() => { refreshSaved(); }, [refreshSaved]);

  const load = useCallback(async (category, p) => {
    setLoading(true); setError("");
    try {
      const r = await api.articles(category, p);
      setItems((prev) => (p === 1 ? r.items : [...prev, ...r.items.filter((n) => !prev.some((o) => o.id === n.id))]));
      setHasMore(r.has_more); setPage(p);
    } catch (e) { setError(e.message); setHasMore(false); }
    setLoading(false);
  }, []);

  useEffect(() => { setItems([]); setHasMore(true); load(cat, 1); }, [cat, load]);

  useEffect(() => {
    if (view !== "feed" || !sentinel.current) return;
    const io = new IntersectionObserver((es) => {
      if (es[0].isIntersecting && hasMore && !loading) load(cat, page + 1);
    }, { rootMargin: "300px" });
    io.observe(sentinel.current);
    return () => io.disconnect();
  }, [view, hasMore, loading, page, cat, load]);

  useEffect(() => {
    if (view === "saved") api.bookmarks().then((d) => setList(d.map((x) => x.article)));
    if (view === "history") api.history().then((d) => setList(d.map((x) => x.article)));
  }, [view]);

  const openArticle = (a) => { setOpen(a); api.addHistory(a.id).catch(() => {}); };
  const toggleSave = async (a) => {
    if (saved.has(a.id)) await api.removeBookmark(a.id); else await api.addBookmark(a.id);
    await refreshSaved();
    if (view === "saved") setList((l) => l.filter((x) => saved.has(x.id) ? x.id !== a.id : true));
  };

  const cards = (arr) => arr.map((a) => (
    <ArticleCard key={a.id} article={a} saved={saved.has(a.id)} onOpen={openArticle} onSave={toggleSave} />
  ));

  return (
    <div className="app">
      <header>
        <h1>NewsFlow</h1>
        <nav className="views">
          {VIEWS.map(([k, l]) => <button key={k} className={view === k ? "on" : ""} onClick={() => setView(k)}>{l}</button>)}
        </nav>
      </header>

      {view === "feed" && (
        <div className="tabs">
          {TABS.map(([k, l]) => <button key={k} className={cat === k ? "on" : ""} onClick={() => setCat(k)}>{l}</button>)}
        </div>
      )}

      <main>
        {view === "feed" && (
          <>
            <div className="grid">{cards(items)}</div>
            {error && <p className="err">{error}</p>}
            {loading && <p className="muted">Loading…</p>}
            {!hasMore && !loading && items.length > 0 && <p className="muted">You're all caught up.</p>}
            <div ref={sentinel} style={{ height: 1 }} />
          </>
        )}
        {(view === "saved" || view === "history") && (
          list.length ? <div className="grid">{cards(list)}</div> : <p className="muted">Nothing here yet.</p>
        )}
        {view === "quiz" && <Quiz />}
        {view === "local" && <LocalBot />}
      </main>

      {open && <ReaderModal article={open} saved={saved.has(open.id)} onSave={toggleSave} onClose={() => setOpen(null)} />}
    </div>
  );
}
