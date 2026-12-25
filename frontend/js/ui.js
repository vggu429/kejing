/* ============================================================
   ui.js — 共享 UI 工具(Toast、Modal、Loader、helpers)
   ============================================================ */

import { i18n } from "./i18n.js";

/* ---------- SVG 细线图标（全局共用，避免 emoji 或乱码字符） ---------- */
// 购物车: 带两个轮子的手推车轮廓
export const ICON_CART = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 4h2l2.4 11.3a2 2 0 0 0 2 1.7h8.2a2 2 0 0 0 2-1.6L21 8H6"/><circle cx="9" cy="20" r="1.4"/><circle cx="17" cy="20" r="1.4"/></svg>`;
// 星星: 五角星轮廓 (未收藏=描边, 已收藏=由父元素fill)
export const ICON_STAR = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l2.6 5.3 5.9.9-4.3 4.2 1 5.9L12 16.8 6.8 19.3l1-5.9L3.5 9.2l5.9-.9L12 3z"/></svg>`;
// 关闭叉叉: 两条交叉的对角细线
export const ICON_CLOSE = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg>`;
// 星星(填充实心版,用于"已收藏"状态)
export const ICON_STAR_FILLED = `<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.0" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l2.6 5.3 5.9.9-4.3 4.2 1 5.9L12 16.8 6.8 19.3l1-5.9L3.5 9.2l5.9-.9L12 3z"/></svg>`;
// 心形: 收藏按钮(轮廓版)
export const ICON_HEART = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8z"/></svg>`;
// 心形: 收藏按钮(填充实心版)
export const ICON_HEART_FILLED = `<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.0" stroke-linejoin="round" aria-hidden="true"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8z"/></svg>`;
// 搜索图标
export const ICON_SEARCH = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>`;

export function el(tag, props = {}, children = []) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === "class") node.className = v;
    else if (k === "html") node.innerHTML = v;
    else if (k === "text") node.textContent = v;
    else if (k.startsWith("on") && typeof v === "function") node.addEventListener(k.slice(2).toLowerCase(), v);
    else if (k === "dataset") Object.entries(v).forEach(([dk, dv]) => (node.dataset[dk] = dv));
    else if (v !== null && v !== undefined && v !== false) node.setAttribute(k, v);
  }
  const kids = Array.isArray(children) ? children : [children];
  kids.forEach(c => {
    if (c == null || c === false) return;
    node.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
  });
  return node;
}

export function clear(node) { while (node.firstChild) node.removeChild(node.firstChild); return node; }

let toastWrap;
export function toast(msg, type = "") {
  if (!toastWrap) {
    toastWrap = el("div", { class: "toast-wrap", "aria-live": "polite" });
    document.body.appendChild(toastWrap);
  }
  const t = el("div", { class: `toast ${type}`, role: "status" }, [msg]);
  toastWrap.appendChild(t);
  setTimeout(() => { t.style.opacity = "0"; t.style.transform = "translateX(20px)"; }, 2600);
  setTimeout(() => t.remove(), 3000);
}

export function modal({ title, body, footer, onClose, size }) {
  const overlay = el("div", { class: "modal-overlay", role: "dialog", "aria-modal": "true", "aria-label": title || "" });
  const modalEl = el("div", { class: "modal" + (size ? " modal-" + size : "") });
  if (title) {
    const head = el("div", { class: "modal-head" }, [
      el("h3", {}, [title]),
      el("button", { class: "modal-close", "aria-label": i18n.t("common.close"), onclick: close }, [
        el("span", { class: "ico-svg", html: ICON_CLOSE }),
      ]),
    ]);
    modalEl.appendChild(head);
  }
  if (body) modalEl.appendChild(el("div", { class: "modal-body" }, [body]));
  if (footer) modalEl.appendChild(el("div", { class: "modal-foot" }, [footer]));
  overlay.appendChild(modalEl);

  let closed = false;
  function close() {
    if (closed) return; closed = true;
    overlay.remove();
    document.querySelectorAll("[data-inert-source]").forEach(n => { n.inert = false; n.removeAttribute("data-inert-source"); });
    if (onClose) onClose();
  }
  overlay.addEventListener("click", e => { if (e.target === overlay) close(); });
  document.addEventListener("keydown", function onKey(e) {
    if (e.key === "Escape" && document.body.contains(overlay)) { close(); document.removeEventListener("keydown", onKey); }
  });
  // 锁定背景
  document.querySelectorAll("header, main, footer").forEach(n => { if (!n.contains(overlay)) { n.inert = true; n.setAttribute("data-inert-source", ""); } });
  document.body.appendChild(overlay);
  const focusable = modalEl.querySelector("button, input, textarea, select, a");
  if (focusable) setTimeout(() => focusable.focus(), 50);
  return { close, el: modalEl };
}

export function loader(text) {
  return el("div", { class: "loader", role: "status" }, [
    el("div", { class: "spinner", "aria-hidden": "true" }),
    el("div", {}, [text || i18n.t("common.loading")]),
  ]);
}

export function emptyState(text, ico = "○") {
  return el("div", { class: "empty-state" }, [
    el("div", { class: "ico" }, [ico]),
    el("div", {}, [text || i18n.t("common.empty")]),
  ]);
}

// 滚动入场观察
const io = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
}, { threshold: 0.12 });
export function reveal(node) { node.classList.add("reveal"); io.observe(node); return node; }
export function revealAll(container) {
  (container || document).querySelectorAll(".reveal:not(.in)").forEach(n => io.observe(n));
}

export function img(src, alt, cls) {
  return el("img", { class: cls, src, alt: alt || "", loading: "lazy", decoding: "async" });
}

// 格式化日期
export function formatDate(ts) {
  if (!ts) return "";
  const d = new Date(ts);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

// HTML 转义
export function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
