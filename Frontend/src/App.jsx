import { useEffect, useRef, useState, useCallback } from "react";
import { api } from "./api";
import ArticleCard from "./components/ArticleCard";
import ReaderModal from "./components/ReaderModal";
import Quiz from "./components/Quiz";
import LocalBot from "./components/LocalBot";
import You from "./components/You";
import Icon, { Logo } from "./components/Icon";

const CATS = [["all", "Top", "home"], ["tech", "Tech", "cpu"], ["finance", "Finance", "trend"], ["global", "Global", "globe"], ["sports", "Sports", "pulse"]];
const SECTION = {
  all: ["Front page", "Today's top stories"],
  tech: ["Technology", "What's new in Tech"],
  finance: ["Finance", "What's moving in Finance"],
  global: ["World", "What's happening around the World"],
  sports: ["Sports", "What's new in Sports"],
};
const SIDE = [["local", "Around You", "pin"]];


export default function App() {
  const [view, setView] = useState("all"); // a category key, or saved/history/local
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [open, setOpen] = useState(null);
  const [saved, setSaved] = useState(new Set());
    const [profile, setProfile] = useState(null);
  const [stats, setStats] = useState({ total_points: 0, streak: 0, today_done: false });
  const sentinel = useRef(null);
  const order = ["all", "tech", "finance", "global", "sports", "local", "you"];
  const prevView = useRef(view);
  const dir = order.indexOf(view) >= order.indexOf(prevView.current) ? "next" : "prev";
  useEffect(() => { prevView.current = view; }, [view]);
  const isFeed = CATS.some(([k]) => k === view);

  const refreshSaved = useCallback(() => api.bookmarks().then((b) => setSaved(new Set(b.map((x) => x.article.id)))).catch(() => {}), []);
  const refreshProfile = useCallback(() => api.me().then(setProfile).catch(() => {}), []);
  const refreshStats = useCallback(() => api.quizStats().then(setStats).catch(() => {}), []);
  useEffect(() => { refreshSaved(); refreshStats(); refreshProfile(); }, [refreshSaved, refreshStats, refreshProfile]);
  useEffect(() => { refreshProfile(); }, [stats.total_points, saved.size, refreshProfile]);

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

  const openArticle = (a) => { setOpen(a); api.addHistory(a.id).catch(() => {}); };
  const toggleSave = async (a) => {
    const wasSaved = saved.has(a.id);
    if (wasSaved) await api.removeBookmark(a.id); else await api.addBookmark(a.id);
    await refreshSaved();
    
  };

  const cards = (arr, firstLead = false) => arr.map((a, i) => (
    <ArticleCard key={a.id} article={a} lead={firstLead && i === 0} saved={saved.has(a.id)} onOpen={openArticle} onSave={toggleSave} />
  ));
  const NavBtn = ([k, l, i]) => (
    <button key={k} className={`nav ${view === k ? "on" : ""}`} onClick={() => { setView(k); window.scrollTo({ top: 0 }); }}>
      <span className="ico"><Icon name={i} /></span><span className="lbl">{l}</span>
    </button>
  );
  const title = [...CATS, ...SIDE, ["you", "You"]].find(([k]) => k === view)?.[1];

  return (
    <div className="shell">
      <aside className="side">
        <button className="logo" onClick={() => { setView("all"); window.scrollTo({ top: 0 }); }} title="Home"><Logo /><span>NewsFlow</span></button>
        <nav>{SIDE.map(NavBtn)}</nav>
        <button className={`me ${view === "you" ? "on" : ""}`} onClick={() => { setView("you"); window.scrollTo({ top: 0 }); }}>
          <div className="avatar"><Icon name="user" size={18} /></div>
          <div className="me-txt"><b>{profile?.name || "You"}</b><div className="muted">Lv {profile?.level ?? 1} · {profile?.points ?? 0} pts</div></div>
        </button>
      </aside>

      <main className="feed">
        {isFeed && (
          <>
            <div className="masthead"><span>{new Date().toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" })}</span><span>{SECTION[view]?.[0] || "Front page"}</span></div>
            {items.length > 0 && (
              <div className="ticker"><b>LIVE</b>
                <div className="track">{[...items.slice(0, 8), ...items.slice(0, 8)].map((a, i) => <span key={i} onClick={() => openArticle(a)}>{a.title}</span>)}</div>
              </div>
            )}
          </>
        )}
        {isFeed ? (
          <div className="tabs">
            {CATS.map(([k, l]) => <button key={k} className={view === k ? "on" : ""} onClick={() => { setView(k); window.scrollTo({ top: 0 }); }}>{l}</button>)}
          </div>
        ) : <h2 className="page-title">{title}</h2>}
        <div className={`page flip-${dir}`} key={view}>
        {isFeed && (
          <>
            <div className="section-head"><small>Section · {SECTION[view][0]}</small><h2>{SECTION[view][1]}</h2></div>
            {cards(items, true)}
            {error && <p className="err">{error}</p>}
            {loading && <div className="skeleton" />}
            {!hasMore && !loading && items.length > 0 && <p className="muted center">You're all caught up</p>}
            <div ref={sentinel} style={{ height: 1 }} />
          </>
        )}
        {view === "you" && <You profile={profile} onProfile={refreshProfile} savedCount={saved.size} renderCards={cards} />}
        {view === "local" && <LocalBot />}
        </div>
      </main>

      <Quiz stats={stats} onDone={refreshStats} />
      {open && <ReaderModal article={open} saved={saved.has(open.id)} onSave={toggleSave} onClose={() => setOpen(null)} />}
    </div>
  );
}
