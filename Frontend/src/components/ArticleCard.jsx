import { useState } from "react";
import { api } from "../api";
import Icon from "./Icon";

export function timeAgo(iso) {
  const s = (Date.now() - new Date(iso).getTime()) / 1000;
  if (isNaN(s)) return "";
  if (s < 3600) return `${Math.max(1, Math.floor(s / 60))}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
}

export default function ArticleCard({ article: a, saved, lead, onOpen, onSave }) {
  const [bullets, setBullets] = useState(null);
  const [busy, setBusy] = useState(false);

  const summarize = async () => {
    if (bullets) return setBullets(null);
    setBusy(true);
    try { setBullets((await api.summarize(a.id)).bullets); } catch { setBullets(["Could not summarise this article."]); }
    setBusy(false);
  };

  return (
    <article className={`post ${lead ? "lead" : ""}`}>
      {a.image_url && (
        <div className="post-media" onClick={() => onOpen(a)}>
          <img src={a.image_url} alt="" loading="lazy" onError={(e) => (e.currentTarget.parentNode.style.display = "none")} />
          {lead && <span className="badge">Top story</span>}
        </div>
      )}
      <div className="cap">
        <div className="kicker">
          <span className={`k ${a.category}`}>{a.category}</span>
          <span>{a.source}</span>
          <span className="dim">{timeAgo(a.published_at)}</span>
        </div>
        <h3 onClick={() => onOpen(a)}>{a.title}</h3>
        {bullets ? (
          <div className="summary-box">
            <div className="sum-title">In brief</div>
            <ol>{bullets.map((b, i) => <li key={i}>{b}</li>)}</ol>
          </div>
        ) : <p>{a.description}</p>}
        <div className="tools">
          <button onClick={summarize} disabled={busy}><Icon name="spark" size={16} /> {busy ? "Summarising…" : bullets ? "Hide brief" : "Summarize"}</button>
          <button onClick={() => onOpen(a)}><Icon name="book" size={16} /> Read</button>
          <button className={`save ${saved ? "on" : ""}`} onClick={() => onSave(a)} title="Bookmark"><Icon name="bookmark" size={16} fill={saved} /> {saved ? "Saved" : "Save"}</button>
        </div>
      </div>
    </article>
  );
}
