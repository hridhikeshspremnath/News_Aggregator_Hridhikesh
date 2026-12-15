import { useEffect, useState } from "react";
import { api } from "../api";

export default function Quiz() {
  const [quiz, setQuiz] = useState(null);
  const [stats, setStats] = useState(null);
  const [picked, setPicked] = useState({});
  const [result, setResult] = useState(null);
  const [err, setErr] = useState("");

  useEffect(() => { api.quiz().then(setQuiz).catch((e) => setErr(e.message)); api.quizStats().then(setStats); }, [result]);

  const submit = async () => {
    try {
      setResult(await api.submitQuiz(Object.entries(picked).map(([question_id, choice]) => ({ question_id, choice }))));
    } catch (e) { setErr(e.message); }
  };

  if (!quiz) return <p className="muted">{err || "Loading puzzle…"}</p>;
  const byId = result ? Object.fromEntries(result.results.map((r) => [r.question_id, r])) : {};

  return (
    <section className="panel">
      <h2>Daily Puzzle</h2>
      {stats && <p className="stats">🏆 {stats.total_points} pts · 🔥 {stats.streak}-day streak {stats.today_done && "· done today ✓"}</p>}
      {err && <p className="err">{err}</p>}
      {result && <p className="score">You scored {result.score}/{result.total} — +{result.points} points!</p>}
      {quiz.questions.map((q, i) => (
        <div key={q.id} className="q">
          <p><b>{i + 1}.</b> {q.question}</p>
          <div className="opts">
            {q.options.map((o) => {
              const r = byId[q.id];
              const cls = r ? (o === r.answer ? "right" : picked[q.id] === o ? "wrong" : "") : picked[q.id] === o ? "on" : "";
              return <button key={o} className={cls} disabled={!!result || stats?.today_done} onClick={() => setPicked({ ...picked, [q.id]: o })}>{o}</button>;
            })}
          </div>
        </div>
      ))}
      {!result && !stats?.today_done && (
        <button className="primary" onClick={submit} disabled={Object.keys(picked).length < quiz.questions.length}>Submit answers</button>
      )}
    </section>
  );
}
