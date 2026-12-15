import { useEffect, useRef, useState } from "react";
import { api } from "../api";

export default function LocalBot() {
  const [city, setCity] = useState(null);
  const [input, setInput] = useState("");
  const [msgs, setMsgs] = useState([]);
  const [brief, setBrief] = useState([]);
  const end = useRef(null);

  useEffect(() => { api.getLocality().then((d) => setCity(d.city || "")); }, []);
  useEffect(() => { if (city) api.briefing().then((d) => setBrief(d.items)).catch(() => {}); }, [city]);
  useEffect(() => end.current?.scrollIntoView({ behavior: "smooth" }), [msgs]);

  const save = async (e) => { e.preventDefault(); const c = input.trim(); if (c.length < 2) return; await api.setLocality(c); setCity(c); setInput(""); setMsgs([]); };
  const send = async (e, text) => {
    e?.preventDefault();
    const m = (text ?? input).trim(); if (!m) return;
    setInput(""); setMsgs((x) => [...x, { me: true, t: m }]);
    try { const r = await api.chat(m); setMsgs((x) => [...x, { t: r.reply }]); } catch (er) { setMsgs((x) => [...x, { t: er.message }]); }
  };

  if (city === null) return <p className="muted">Loading…</p>;
  if (!city) return (
    <section className="panel">
      <h2>Your locality</h2>
      <p className="muted">Tell me where you are and I'll brief you on what's happening nearby.</p>
      <form onSubmit={save} className="row"><input value={input} onChange={(e) => setInput(e.target.value)} placeholder="e.g. Kochi" /><button className="primary">Save</button></form>
    </section>
  );

  return (
    <section className="panel">
      <h2>📍 {city} briefing <button className="link" onClick={() => setCity("")}>change</button></h2>
      <ol className="brief">{brief.map((b) => <li key={b.id}><b>{b.title}</b><br /><span className="muted">{b.summary}</span></li>)}</ol>
      <div className="chat">
        {msgs.map((m, i) => <div key={i} className={`bubble ${m.me ? "me" : ""}`}>{m.t}</div>)}
        <div ref={end} />
      </div>
      <div className="chips">{["Briefing", "Top story", "Sports", "Help"].map((c) => <button key={c} onClick={() => send(null, c)}>{c}</button>)}</div>
      <form onSubmit={send} className="row"><input value={input} onChange={(e) => setInput(e.target.value)} placeholder={`Ask about ${city}…`} /><button className="primary">Send</button></form>
    </section>
  );
}
