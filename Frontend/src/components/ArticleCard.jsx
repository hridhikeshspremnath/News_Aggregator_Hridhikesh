import { useState } from "react";
import { api } from "../api";
import Icon from "./Icon";

export function timeAgo(iso) {
  const s = (Date.now() - new Date(iso).getTime()) / 1000;
  if (isNaN(s)) return "";
  if (s < 3600) return `${Math.max(1, Math.floor(s / 60))}m`;
  if (s < 86400) return `${Math.floor(s / 3600)}h`;
  return `${Math.floor(s / 86400)}d`;
}

export default function ArticleCard({ article: a, saved, onOpen, onSave }) {
  const [bullets, setBullets] = useState(null);
  const [busy, setBusy] = useState(false);

  const summarize = async () => {
    if (bullets) return setBullets(null);
    setBusy(true);
    try { setBullets((await api.summarize(a.id)).bullets); } catch { setBullets(["Could not summarise this article."]); }
    setBusy(false);
  };

  return (
    <article className="post">
      <header className="post-head">
        <div className={`ring ${a.category}`}><div className="av">{(a.source || "N")[0].toUpperCase()}</div></div>
        <div className="who"><b>{a.source || "News"}</b><span className="muted"> · {timeAgo(a.published_at)}</span></div>
        <span className={`tag ${a.category}`}>{a.category}</span>
      </header>
      {a.image_url && (
        <img className="post-img" src={a.image_url} alt="" loading="lazy" onClick={() => onOpen(a)}
          onError={(e) => (e.currentTarget.style.display = "none")} />
      )}
      <div className="bar">
        <button className="ib" title="Summarize" onClick={summarize} disabled={busy}><Icon name="spark" /></button>
        <button className="ib" title="Read" onClick={() => onOpen(a)}><Icon name="book" /></button>
        <button className={`ib right ${saved ? "on" : ""}`} title="Bookmark" onClick={() => onSave(a)}><Icon name="bookmark" fill={saved} /></button>
      </div>
      <div className="cap">
        <h3 onClick={() => onOpen(a)}>{a.title}</h3>
        {bullets ? (
          <div className="summary-box">
            <div className="sum-title">AI summary</div>
            <ul>{bullets.map((b, i) => <li key={i}>{b}</li>)}</ul>
          </div>
        ) : <p>{a.description}</p>}
        <button className="more" onClick={summarize} disabled={busy}>{busy ? "Summarising…" : bullets ? "Hide summary" : "Summarize"}</button>
      </div>
    </article>
  );
}
