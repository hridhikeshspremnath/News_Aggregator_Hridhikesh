import { useEffect, useState } from "react";
import { api, session } from "../api";
import Icon from "./Icon";

export default function You({ profile, onProfile, savedCount, renderCards }) {
  const [tab, setTab] = useState("saved");
  const [list, setList] = useState([]);
  const [name, setName] = useState(profile?.name || "");
  const [newUser, setNewUser] = useState("");
  const users = session.users();

  useEffect(() => {
    (tab === "saved" ? api.bookmarks() : api.history()).then((d) => setList(d.map((x) => x.article))).catch(() => {});
  }, [tab, savedCount]);
  useEffect(() => setName(profile?.name || ""), [profile]);

  const rename = async (e) => {
    e.preventDefault();
    const n = name.trim(); if (!n) return;
    await api.rename(n); session.setName(n); onProfile();
  };
  const create = (e) => { e.preventDefault(); const n = newUser.trim(); if (n) session.create(n); };

  return (
    <div>
      <section className="panel profile">
        <div className="p-top">
          <div className="avatar big-av"><Icon name="user" size={28} /></div>
          <form onSubmit={rename} className="row grow">
            <input value={name} onChange={(e) => setName(e.target.value)} maxLength={30} aria-label="Your name" />
            <button className="primary" disabled={!name.trim() || name.trim() === profile?.name}>Save</button>
          </form>
        </div>
        {profile && (
          <div className="scorecard four">
            <div><span>{profile.points}</span>points</div>
            <div><span>{profile.streak}d</span>streak</div>
            <div><span>Lv {profile.level}</span>level</div>
            <div><span>{profile.locality || "—"}</span>around you</div>
          </div>
        )}
      </section>

      <section className="panel switcher">
        <h2>Users on this device</h2>
        <div className="ulist">
          {users.map((u) => (
            <button key={u.id} className={u.id === session.id() ? "on" : ""} disabled={u.id === session.id()} onClick={() => session.switchTo(u.id)}>
              <Icon name="user" size={16} /> {u.name}{u.id === session.id() && " (you)"}
            </button>
          ))}
        </div>
        <form onSubmit={create} className="row">
          <input value={newUser} onChange={(e) => setNewUser(e.target.value)} placeholder="Add another user…" maxLength={30} />
          <button className="primary" disabled={!newUser.trim()}>Add</button>
        </form>
      </section>

      <div className="tabs">
        <button className={tab === "saved" ? "on" : ""} onClick={() => setTab("saved")}>Saved{profile ? ` · ${profile.saved_count}` : ""}</button>
        <button className={tab === "history" ? "on" : ""} onClick={() => setTab("history")}>History{profile ? ` · ${profile.history_count}` : ""}</button>
      </div>
      {list.length ? renderCards(list) : <p className="muted center">Nothing here yet.</p>}
    </div>
  );
}
