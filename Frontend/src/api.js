// Thin client: all logic lives in the FastAPI backend.
// Multiple users on one device: ids + names are kept locally, data lives server-side per X-User-Id.
const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
let users = read("users", []);
let uid = localStorage.getItem("uid");
if (!uid) {
  uid = crypto.randomUUID();
  localStorage.setItem("uid", uid);
}
if (!users.some((u) => u.id === uid)) {
  users.push({ id: uid, name: "Guest" });
  localStorage.setItem("users", JSON.stringify(users));
}

export const session = {
  id: () => uid,
  users: () => read("users", []),
  setName(name) {
    localStorage.setItem("users", JSON.stringify(read("users", []).map((u) => (u.id === uid ? { ...u, name } : u))));
  },
  switchTo(id) { localStorage.setItem("uid", id); window.location.reload(); },
  create(name) {
    const id = crypto.randomUUID();
    localStorage.setItem("users", JSON.stringify([...read("users", []), { id, name }]));
    localStorage.setItem("uid", id);
    window.location.reload();
    return id;
  },
};

async function call(path, opts = {}) {
  const res = await fetch(path, {
    ...opts,
    headers: { "Content-Type": "application/json", "X-User-Id": uid, ...(opts.headers || {}) },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.detail || `Request failed (${res.status})`);
  return data;
}
const post = (p, body) => call(p, { method: "POST", body: JSON.stringify(body) });

export const api = {
  articles: (category, page) =>
    call(`/api/articles?page=${page}&page_size=9${category !== "all" ? `&category=${category}` : ""}`),
  summarize: (article_id) => post("/api/summarize", { article_id }),
  addHistory: (article_id) => post("/api/history", { article_id }),
  history: () => call("/api/history"),
  bookmarks: () => call("/api/bookmarks"),
  addBookmark: (article_id) => post("/api/bookmarks", { article_id }),
  removeBookmark: (id) => call(`/api/bookmarks/${id}`, { method: "DELETE" }),
  quiz: () => call("/api/quiz/daily"),
  submitQuiz: (answers) => post("/api/quiz/submit", { answers }),
  quizStats: () => call("/api/quiz/stats"),
  getLocality: () => call("/api/user/locality"),
  setLocality: (city) => call("/api/user/locality", { method: "PUT", body: JSON.stringify({ city }) }),
  me: () => call("/api/user/me"),
  rename: (name) => call("/api/user/me", { method: "PUT", body: JSON.stringify({ name }) }),
  briefing: () => call("/api/local/briefing"),
  chat: (message) => post("/api/local/chat", { message }),
};
