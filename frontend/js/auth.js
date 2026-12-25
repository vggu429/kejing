/* ============================================================
   auth.js — 登录/注册/会话管理
   后端：http://127.0.0.1:8000  /auth/register /auth/login /auth/me /auth/logout
   会话：localStorage key "wensu_session" = {token, user}
   ============================================================ */

const API = "http://127.0.0.1:8000";
const SESSION_KEY = "wensu_session";

let _session = null;
try {
  const raw = localStorage.getItem(SESSION_KEY);
  if (raw) _session = JSON.parse(raw);
} catch (_) {}

function _save(s) {
  _session = s;
  if (s) localStorage.setItem(SESSION_KEY, JSON.stringify(s));
  else localStorage.removeItem(SESSION_KEY);
}

async function _post(path, body) {
  const r = await fetch(API + path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body || {}),
  });
  return r.json();
}

export const auth = {
  /** 当前用户对象 {id, username, nickname}，未登录返回 null */
  get user() { return _session ? _session.user : null; },
  get token() { return _session ? _session.token : ""; },
  get isLoggedIn() { return !!_session; },

  async register(username, password, nickname) {
    const res = await _post("/auth/register", { username, password, nickname });
    if (res.ok) _save(res);
    return res;
  },

  async login(username, password) {
    const res = await _post("/auth/login", { username, password });
    if (res.ok) _save(res);
    return res;
  },

  async logout() {
    try { await _post("/auth/logout", { token: this.token }); } catch (_) {}
    _save(null);
  },

  /** 页面加载时调用：验证 token 是否仍有效 */
  async refresh() {
    if (!_session) return;
    try {
      const r = await fetch(API + "/auth/me?token=" + encodeURIComponent(this.token));
      const res = await r.json();
      if (res.ok) {
        _session.user = res.user;
        localStorage.setItem(SESSION_KEY, JSON.stringify(_session));
      } else {
        _save(null);
      }
    } catch (_) {}
  },
};
