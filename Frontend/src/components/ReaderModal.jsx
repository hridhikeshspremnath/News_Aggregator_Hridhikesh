import { useEffect } from "react";
import { timeAgo } from "./ArticleCard";

export default function ReaderModal({ article: a, saved, onSave, onClose }) {
  useEffect(() => {
    const k = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);

  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <button className="close" onClick={onClose}>✕</button>
        {a.image_url && <img src={a.image_url} alt="" onError={(e) => (e.currentTarget.style.display = "none")} />}
        <div className="meta"><span className={`tag ${a.category}`}>{a.category}</span><span>{a.source}</span><span>· {timeAgo(a.published_at)}</span></div>
        <h2>{a.title}</h2>
        <p className="lead">{a.description}</p>
        <p>{a.content}</p>
        <div className="actions">
          <button onClick={() => onSave(a)}>{saved ? "★ Bookmarked" : "☆ Bookmark"}</button>
          <span className="muted">✓ Added to history</span>
          {a.url && <a href={a.url} target="_blank" rel="noreferrer">Read original ↗</a>}
        </div>
      </div>
    </div>
  );
}
