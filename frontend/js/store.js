/* ============================================================
   store.js — 本地存档管理
   带版本号、校验、迁移和损坏数据隔离。
   公开端 localStorage,与后台 PostgreSQL 数据完全隔离。
   ============================================================ */

const STORAGE_KEY = "qcy_archive_v1";
const SCHEMA_VERSION = 1;
const MAX_WORKS = 20;      // 作品数上限，超出按时间丢弃最旧
const MAX_HISTORY = 30;    // 浏览历史上限
const MAX_WRONG_IDS = 100; // 错题 id 上限

const DEFAULT_STATE = {
  version: SCHEMA_VERSION,
  profile: { nickname: "", avatar: "版", avatarColor: "#8B0000" },
  works: [],          // 版画工坊作品 {id, score, grade, comment, dataUrl, createdAt}
  certificates: [],   // 证书 {id, trackId, trackName, score, accuracy, level, date, certNo}
  quizProgress: {},   // {trackId: {index, correct, finished}}
  quizStats: { challenges: 0, wrongIds: [], best: {} }, // best: {trackId: accuracy}
  favorites: { artworks: [], shop: [], knowledge: [] },
  cart: [],           // {id, qty}
  orders: [],         // {id, items, total, name, phone, address, pay, createdAt}
  buyNow: null,       // {id, name, price, qty, img} — 立即购买上下文，结算页优先使用
  knowledgeCards: [], // 问画归档 {id, q, a, sources, createdAt}
  feedbacks: [],      // 反馈回执 {id, type, content, createdAt}
  browseHistory: [],  // {type, id, name, at}
};

function clone(obj) { return JSON.parse(JSON.stringify(obj)); }

function validate(state) {
  if (!state || typeof state !== "object") return false;
  if (typeof state.version !== "number") return false;
  // 简单字段存在性校验
  for (const key of Object.keys(DEFAULT_STATE)) {
    if (!(key in state)) state[key] = clone(DEFAULT_STATE[key]);
  }
  return true;
}

function migrate(state) {
  // 未来版本迁移占位
  // if (state.version < 2) { ... state.version = 2; }
  return state;
}

let cache = null;

function load() {
  if (cache) return cache;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) { cache = clone(DEFAULT_STATE); return cache; }
    const parsed = JSON.parse(raw);
    if (!validate(parsed)) {
      // 损坏数据隔离:重命名旧数据,启用空白
      localStorage.setItem(STORAGE_KEY + "_broken_" + Date.now(), raw);
      console.warn("[store] 检测到损坏数据,已隔离并重置。");
      cache = clone(DEFAULT_STATE);
      return cache;
    }
    cache = migrate(parsed);
    // 收藏数组去重（防止历史数据里同 id 重复）
    if (cache.favorites) {
      for (const k of Object.keys(cache.favorites)) {
        cache.favorites[k] = [...new Set(cache.favorites[k] || [])];
      }
    }
    return cache;
  } catch (e) {
    console.warn("[store] 读取失败,已重置:", e);
    cache = clone(DEFAULT_STATE);
    return cache;
  }
}

/** 当写入超出配额时，尽可能裁剪缓存中可重建/低价值数据以释放空间 */
function trimForQuota(s) {
  // 1) 清空最占体积的：超过 10 条的作品 dataUrl（保留得分/评语等元数据）
  if (Array.isArray(s.works) && s.works.length > 0) {
    s.works.forEach((w, i) => { if (i >= 8) w.dataUrl = ""; });
    if (s.works.length > MAX_WORKS) s.works = s.works.slice(0, MAX_WORKS);
  }
  // 2) 浏览历史 & 错题 & 反馈 & 知识归档按上限裁剪
  if (Array.isArray(s.browseHistory) && s.browseHistory.length > MAX_HISTORY) s.browseHistory = s.browseHistory.slice(0, MAX_HISTORY);
  if (s.quizStats && Array.isArray(s.quizStats.wrongIds) && s.quizStats.wrongIds.length > MAX_WRONG_IDS) s.quizStats.wrongIds = s.quizStats.wrongIds.slice(-MAX_WRONG_IDS);
  if (Array.isArray(s.knowledgeCards) && s.knowledgeCards.length > 20) s.knowledgeCards = s.knowledgeCards.slice(0, 20);
  if (Array.isArray(s.feedbacks) && s.feedbacks.length > 30) s.feedbacks = s.feedbacks.slice(0, 30);
  if (Array.isArray(s.orders) && s.orders.length > 50) s.orders = s.orders.slice(0, 50);
  if (Array.isArray(s.certificates) && s.certificates.length > 50) s.certificates = s.certificates.slice(0, 50);
  return s;
}

function persist() {
  if (!cache) return;
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(cache)); }
  catch (e) {
    try {
      // 配额溢出：先按安全策略裁剪再重试一次
      const shrunk = trimForQuota(cache);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(shrunk));
      return;
    } catch(_) {}
    console.error("[store] 写入失败（浏览器存储空间已满）:", e && e.message ? e.message : e);
  }
}

const listeners = new Set();
function emit() { listeners.forEach(fn => fn(cache)); }

export const store = {
  get state() { return load(); },

  // 个人资料
  setProfile(patch) {
    Object.assign(load().profile, patch);
    persist(); emit();
  },

  // 作品
  addWork(work) {
    const s = load();
    work.id = work.id || "w" + Date.now().toString(36);
    work.createdAt = Date.now();
    // 幂等：同 id 已存在则更新（防止揭起卡纸自动保存 + 手动收藏重复插入）
    const exist = s.works.find(w => w.id === work.id);
    if (exist) { Object.assign(exist, work); }
    else { s.works.unshift(work); }
    // 限作品数上限，避免无限增长撑爆 localStorage
    if (s.works.length > MAX_WORKS) s.works = s.works.slice(0, MAX_WORKS);
    persist(); emit();
    return work;
  },
  removeWork(id) {
    const s = load();
    s.works = s.works.filter(w => w.id !== id);
    persist(); emit();
  },

  // 证书
  addCertificate(cert) {
    const s = load();
    cert.certNo = cert.certNo || ("CERT-" + Date.now().toString(36).toUpperCase());
    cert.date = cert.date || new Date().toISOString().slice(0, 10);
    // 同赛道覆盖旧证书(保留最高)
    const existing = s.certificates.find(c => c.trackId === cert.trackId);
    if (existing) {
      if (cert.accuracy > existing.accuracy) Object.assign(existing, cert);
    } else {
      s.certificates.push(cert);
    }
    persist(); emit();
    return cert;
  },

  // 答题进度
  saveQuizProgress(trackId, progress) {
    const s = load();
    s.quizProgress[trackId] = progress;
    persist(); emit();
  },
  finishQuiz(trackId, accuracy, wrongQIds) {
    const s = load();
    s.quizStats.challenges += 1;
    const prev = s.quizStats.best[trackId] || 0;
    if (accuracy > prev) s.quizStats.best[trackId] = accuracy;
    if (wrongQIds?.length) s.quizStats.wrongIds.push(...wrongQIds.map(q => ({ trackId, ...q })));
    if (s.quizStats.wrongIds.length > MAX_WRONG_IDS) s.quizStats.wrongIds = s.quizStats.wrongIds.slice(-MAX_WRONG_IDS);
    delete s.quizProgress[trackId];
    persist(); emit();
  },

  // 收藏
  toggleFavorite(type, id) {
    const s = load();
    const arr = s.favorites[type] || (s.favorites[type] = []);
    const i = arr.indexOf(id);
    if (i >= 0) arr.splice(i, 1);
    else if (!arr.includes(id)) arr.push(id); // 防重复
    persist(); emit();
    return i < 0; // true=已收藏
  },
  isFavorite(type, id) { return (load().favorites[type] || []).includes(id); },

  // 购物车
  addToCart(id, qty = 1) {
    const s = load();
    const item = s.cart.find(c => c.id === id);
    if (item) item.qty += qty; else s.cart.push({ id, qty });
    persist(); emit();
  },
  setCartQty(id, qty) {
    const s = load();
    const item = s.cart.find(c => c.id === id);
    if (item) { item.qty = Math.max(1, qty); }
    persist(); emit();
  },
  removeFromCart(id) {
    const s = load();
    s.cart = s.cart.filter(c => c.id !== id);
    persist(); emit();
  },
  clearCart() { load().cart = []; persist(); emit(); },
  cartCount() { return load().cart.reduce((n, c) => n + c.qty, 0); },

  // 立即购买上下文
  setBuyNow(item) {
    load().buyNow = item;
    persist(); emit();
  },
  clearBuyNow() {
    load().buyNow = null;
    persist(); emit();
  },

  // 订单
  addOrder(order) {
    const s = load();
    order.id = order.id || ("ORD-" + Date.now().toString(36).toUpperCase());
    order.createdAt = Date.now();
    s.orders.unshift(order);
    s.cart = [];
    persist(); emit();
    return order;
  },

  // 知识卡
  addKnowledgeCard(card) {
    const s = load();
    card.id = card.id || ("k" + Date.now().toString(36));
    card.createdAt = Date.now();
    s.knowledgeCards.unshift(card);
    persist(); emit();
    return card;
  },

  // 反馈
  addFeedback(fb) {
    const s = load();
    fb.id = "FB-" + Date.now().toString(36).toUpperCase();
    fb.createdAt = Date.now();
    s.feedbacks.unshift(fb);
    persist(); emit();
    return fb;
  },

  // 浏览历史
  addHistory(item) {
    const s = load();
    s.browseHistory = s.browseHistory.filter(h => !(h.type === item.type && h.id === item.id));
    s.browseHistory.unshift({ ...item, at: Date.now() });
    s.browseHistory = s.browseHistory.slice(0, 30);
    persist(); emit();
  },

  // 清空
  clearAll() {
    cache = clone(DEFAULT_STATE);
    persist(); emit();
  },

  onChange(fn) { listeners.add(fn); return () => listeners.delete(fn); },
};
