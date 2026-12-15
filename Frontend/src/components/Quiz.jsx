import { useEffect, useState } from "react";
import { api } from "../api";
import Icon from "./Icon";

export default function Quiz({ stats, onDone }) {
  const [open, setOpen] = useState(false);
  const [quiz, setQuiz] = useState(null);
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState({});
  const [result, setResult] = useState(null);
  const [err, setErr] = useState("");

  useEffect(() => { if (open && !quiz) api.quiz().then(setQuiz).catch((e) => setErr(e.message)); }, [open, quiz]);

  const pick = (qid, o) => {
    setPicked((p) => ({ ...p, [qid]: o }));
    setTimeout(() => setI((x) => Math.min(x + 1, quiz.questions.length)), 250);
  };
  const submit = async () => {
    try {
      setResult(await api.submitQuiz(Object.entries(picked).map(([question_id, choice]) => ({ question_id, choice }))));
      onDone();
    } catch (e) { setErr(e.message); }
  };

  const lvl = Math.floor(stats.total_points / 50) + 1;
  const prog = (stats.total_points % 50) * 2; // % of 50
  const total = quiz?.questions.length || 5;
  const q = quiz?.questions[i];

  return (
    <div className="quiz-dock">
      {open && (
        <div className="quiz-panel">
          <div className="qp-head">
            <b className="qt"><Icon name="grid" size={18} /> Daily Puzzle</b>
            <button className="x" onClick={() => setOpen(false)}><Icon name="x" size={16} /></button>
          </div>
          <div className="scorecard">
            <div><span>{stats.total_points}</span>points</div>
            <div><span>{stats.streak}d</span>streak</div>
            <div><span>Lv {lvl}</span>level</div>
          </div>
          <div className="lvl"><i style={{ width: `${prog}%` }} /></div>

          {err && <p className="err">{err}</p>}
          {!quiz && !err && <p className="muted">Loading…</p>}

          {quiz && result && (
            <div className="done">
              <div className="big">{result.score}/{result.total}</div>
              <p>+{result.points} points {result.score === result.total && "· Perfect! 🎉"}</p>
              <div className="dots">{result.results.map((r) => <b key={r.question_id} className={r.correct ? "ok" : "no"}>{r.correct ? "✓" : "✕"}</b>)}</div>
              <p className="muted">Come back tomorrow for a new puzzle.</p>
            </div>
          )}

          {quiz && !result && stats.today_done && <p className="muted center">You've finished today's puzzle<br />See you tomorrow</p>}

          {quiz && !result && !stats.today_done && (
            <>
              <div className="dots">{quiz.questions.map((x, k) => <b key={x.id} className={picked[x.id] ? "ok" : k === i ? "cur" : ""}>{k + 1}</b>)}</div>
              {q ? (
                <div className="qq">
                  <p>{q.question}</p>
                  {q.options.map((o) => <button key={o} className={picked[q.id] === o ? "sel" : ""} onClick={() => pick(q.id, o)}>{o}</button>)}
                  {i > 0 && <button className="link" onClick={() => setI(i - 1)}>← Back</button>}
                </div>
              ) : (
                <div className="qq center">
                  <p>All answered! Ready?</p>
                  <button className="primary" onClick={submit} disabled={Object.keys(picked).length < total}>Submit & score</button>
                  <button className="link" onClick={() => setI(0)}>Review answers</button>
                </div>
              )}
            </>
          )}
        </div>
      )}
      <button className="quiz-fab" onClick={() => setOpen(!open)}>
        <Icon name="grid" size={18} /> <span>Daily Puzzle</span> <em>{stats.today_done ? "✓" : "NEW"}</em> <b>{stats.total_points} pts</b>
      </button>
    </div>
  );
}
