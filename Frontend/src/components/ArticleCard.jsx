import { useState } from "react";
import { api } from "../api";

export function timeAgo(iso) {
  const s = (Date.now() - new Date(iso).getTime()) / 1000;
  if (isNaN(s)) return "";
  if (s < 3600) return `${Math.max(1, Math.floor(s / 60))}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
}

export default function ArticleCard({ article: a, saved, onOpen, onSave }) {
  const [bullets, setBullets] = useState(null);
  const [busy, setBusy] = useState(false);

  const summarize = async (e) => {
    e.stopPropagation();
    if (bullets) return setBullets(null); // toggle back to normal card
    setBusy(true);
    try { setBullets((await api.summarize(a.id)).bullets); } catch { setBullets(["Could not summarise this article."]); }
    setBusy(false);
  };

  return (
    <article className={`card ${bullets ? "expanded" : ""}`} onClick={() => onOpen(a)}>
      {a.image_url && <img src={a.image_url} alt="" loading="lazy" onError={(e) => (e.currentTarget.style.display = "none")} />}
      <div className="body">
        <div className="meta"><span className={`tag ${a.category}`}>{a.category}</span><span>{a.source}</span><span>· {timeAgo(a.published_at)}</span></div>
        <h3>{a.title}</h3>
        {bullets ? <ul className="summary">{bullets.map((b, i) => <li key={i}>{b}</li>)}</ul> : <p>{a.description}</p>}
        <div className="actions">
          <button onClick={summarize} disabled={busy}>{busy ? "Summarising…" : bullets ? "Hide summary" : "✨ Summarize"}</button>
          <button onClick={(e) => { e.stopPropagation(); onSave(a); }}>{saved ? "★ Saved" : "☆ Bookmark"}</button>
        </div>
      </div>
    </article>
  );
}
