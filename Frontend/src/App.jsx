import { useEffect, useRef, useState, useCallback } from "react";
import { api } from "./api";
import ArticleCard from "./components/ArticleCard";
import ReaderModal from "./components/ReaderModal";
import Quiz from "./components/Quiz";
import LocalBot from "./components/LocalBot";
import Icon, { Logo } from "./components/Icon";

const CATS = [["all", "Top", "home"], ["tech", "Tech", "cpu"], ["finance", "Finance", "trend"], ["global", "Global", "globe"], ["sports", "Sports", "pulse"]];
const SIDE = [["local", "Around You", "pin"]];
const MORE = [["saved", "Saved", "bookmark"], ["history", "History", "clock"]];

export default function App() {
  const [view, setView] = useState("all"); // a category key, or saved/history/local
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [open, setOpen] = useState(null);
  const [saved, setSaved] = useState(new Set());
  const [list, setList] = useState([]);
  const [stats, setStats] = useState({ total_points: 0, streak: 0, today_done: false });
  const sentinel = useRef(null);
  const isFeed = CATS.some(([k]) => k === view);

  const refreshSaved = useCallback(() => api.bookmarks().then((b) => setSaved(new Set(b.map((x) => x.article.id)))).catch(() => {}), []);
  const refreshStats = useCallback(() => api.quizStats().then(setStats).catch(() => {}), []);
  useEffect(() => { refreshSaved(); refreshStats(); }, [refreshSaved, refreshStats]);

  const load = useCallback(async (category, p) => {
    setLoading(true); setError("");
    try {
      const r = await api.articles(category, p);
      setItems((prev) => (p === 1 ? r.items : [...prev, ...r.items.filter((n) => !prev.some((o) => o.id === n.id))]));
      setHasMore(r.has_more); setPage(p);
    } catch (e) { setError(e.message); setHasMore(false); }
    setLoading(false);
  }, []);

  useEffect(() => { if (isFeed) { setItems([]); setHasMore(true); load(view, 1); } }, [view, isFeed, load]);

  useEffect(() => {
    if (!isFeed || !sentinel.current) return;
    const io = new IntersectionObserver((es) => {
      if (es[0].isIntersecting && hasMore && !loading) load(view, page + 1);
    }, { rootMargin: "400px" });
    io.observe(sentinel.current);
    return () => io.disconnect();
  }, [isFeed, hasMore, loading, page, view, load]);

  useEffect(() => {
    if (view === "saved") api.bookmarks().then((d) => setList(d.map((x) => x.article)));
    if (view === "history") api.history().then((d) => setList(d.map((x) => x.article)));
  }, [view]);

  const openArticle = (a) => { setOpen(a); api.addHistory(a.id).catch(() => {}); };
  const toggleSave = async (a) => {
    const wasSaved = saved.has(a.id);
    if (wasSaved) await api.removeBookmark(a.id); else await api.addBookmark(a.id);
    await refreshSaved();
    if (view === "saved" && wasSaved) setList((l) => l.filter((x) => x.id !== a.id));
  };

  const cards = (arr) => arr.map((a) => (
    <ArticleCard key={a.id} article={a} saved={saved.has(a.id)} onOpen={openArticle} onSave={toggleSave} />
  ));
  const NavBtn = ([k, l, i]) => (
    <button key={k} className={`nav ${view === k ? "on" : ""}`} onClick={() => { setView(k); window.scrollTo({ top: 0 }); }}>
      <span className="ico"><Icon name={i} /></span><span className="lbl">{l}</span>
    </button>
  );
  const title = [...CATS, ...SIDE, ...MORE].find(([k]) => k === view)?.[1];

  return (
    <div className="shell">
      <aside className="side">
        <div className="logo"><Logo /><span>NewsFlow</span></div>
        <nav>{SIDE.map(NavBtn)}</nav>
        <div className="me">
          <div className="me-head">
            <div className="avatar"><Icon name="user" size={18} /></div>
            <div><b>You</b><div className="muted">Lv {Math.floor(stats.total_points / 50) + 1} · {stats.total_points} pts</div></div>
          </div>
          <div className="me-links">{MORE.map(NavBtn)}</div>
        </div>
      </aside>

      <main className="feed">
        {isFeed ? (
          <div className="tabs">
            {CATS.map(([k, l]) => <button key={k} className={view === k ? "on" : ""} onClick={() => { setView(k); window.scrollTo({ top: 0 }); }}>{l}</button>)}
          </div>
        ) : <h2 className="page-title">{title}</h2>}
        {isFeed && (
          <>
            {cards(items)}
            {error && <p className="err">{error}</p>}
            {loading && <div className="skeleton" />}
            {!hasMore && !loading && items.length > 0 && <p className="muted center">You're all caught up</p>}
            <div ref={sentinel} style={{ height: 1 }} />
          </>
        )}
        {(view === "saved" || view === "history") && (list.length ? cards(list) : <p className="muted center">Nothing here yet.</p>)}
        {view === "local" && <LocalBot />}
      </main>

      <Quiz stats={stats} onDone={refreshStats} />
      {open && <ReaderModal article={open} saved={saved.has(open.id)} onSave={toggleSave} onClose={() => setOpen(null)} />}
    </div>
  );
}
