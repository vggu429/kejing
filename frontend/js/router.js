/* ============================================================
   router.js — Hash 路由
   支持懒加载页面、加载状态、错误边界、滚动复位
   ============================================================ */

import { i18n } from "./i18n.js";
import { clear, loader } from "./ui.js";

const routes = [];
let currentCleanup = null;
let mainEl = null;

export function define(path, loader) { routes.push({ path, loader }); }

function match(routePath, hash) {
  const rp = routePath.split("/").filter(Boolean);
  const hp = hash.split("/").filter(Boolean);
  if (rp.length !== hp.length) return null;
  const params = {};
  for (let i = 0; i < rp.length; i++) {
    if (rp[i].startsWith(":")) params[rp[i].slice(1)] = decodeURIComponent(hp[i]);
    else if (rp[i] !== hp[i]) return null;
  }
  return params;
}

async function render() {
  if (!mainEl) return;
  let hash = location.hash.slice(1) || "/";
  if (!hash.startsWith("/")) hash = "/" + hash;

  // 去掉查询参数用于路由匹配
  const qIdx = hash.indexOf("?");
  const cleanHash = qIdx >= 0 ? hash.substring(0, qIdx) : hash;

  // 管理后台 + 沉浸式展厅 + 沉浸式工坊 + 沉浸式导览 独立布局
  if (cleanHash.startsWith("/admin") || cleanHash === "/gallery" || cleanHash === "/studio" || cleanHash === "/guide") {
    document.body.classList.add("admin-body");
    renderShell(false);
  } else {
    document.body.classList.remove("admin-body");
    renderShell(true);
  }

  let best = null, params = null;
  for (const r of routes) {
    const m = match(r.path, cleanHash);
    if (m) { best = r; params = m; break; }
  }

  // 执行清理
  if (currentCleanup) { try { currentCleanup(); } catch (e) {} currentCleanup = null; }
  clear(mainEl);
  window.scrollTo({ top: 0, behavior: "auto" });

  if (!best) {
    const mod = await import("./pages/notfound.js");
    mainEl.appendChild(mod.default());
    return;
  }

  const loading = loader();
  mainEl.appendChild(loading);
  try {
    window.__debug = { step: "importing", path: best.path };
    const mod = await best.loader();
    window.__debug.step = "imported";
    loading.remove();
    window.__debug.step = "calling default";
    const result = await mod.default(params || {}, mainEl);
    window.__debug.resultType = typeof result;
    window.__debug.isNode = result instanceof Node;
    if (result) {
      if (result instanceof Node) {
        mainEl.appendChild(result);
        window.__debug.appended = true;
        // 支持从 Node 元素读取 _cleanup 方法
        if (typeof result._cleanup === "function") {
          currentCleanup = result._cleanup;
          window.__debug.cleanup = true;
        }
      } else if (typeof result === "function") {
        currentCleanup = result;
        window.__debug.cleanup = true;
      }
    }
    window.__debug.step = "done";
  } catch (e) {
    window.__debug = { error: e.message, stack: e.stack };
    console.error("[router] 页面加载失败:", e);
    loading.remove();
    mainEl.appendChild(renderError(e));
  }

  // 滚动入场
  setTimeout(() => {
    import("./ui.js").then(({ revealAll }) => revealAll(mainEl));
  }, 30);
}

function renderError(err) {
  const div = document.createElement("div");
  div.className = "section container";
  div.innerHTML = `
    <div class="empty-state" style="padding:80px 20px">
      <div class="ico" style="font-family:var(--f-serif)">警</div>
      <h2 style="margin:10px 0">页面加载失败</h2>
      <p style="color:var(--muted);margin-bottom:20px">${err.message || "未知错误"}</p>
      <button class="btn btn-primary" onclick="location.reload()">${i18n.t("common.loading")}</button>
    </div>`;
  return div;
}

let shellRendered = false;
function renderShell(showShell) {
  const header = document.getElementById("site-header");
  const footer = document.getElementById("site-footer");
  if (showShell) {
    header.style.display = "";
    footer.style.display = "";
  } else {
    header.style.display = "none";
    footer.style.display = "none";
  }
  // 更新导航激活态
  updateActiveNav();
}

export function updateActiveNav() {
  let hash = location.hash.slice(1) || "/";
  if (!hash.startsWith("/")) hash = "/" + hash;
  const top = "/" + (hash.split("/")[1] || "");
  document.querySelectorAll("[data-nav]").forEach(a => {
    const target = a.getAttribute("data-nav");
    a.classList.toggle("active", target === top || (top === "/" && target === "/"));
  });
}

export function initRouter(main) {
  mainEl = main;
  window.addEventListener("hashchange", render);
  i18n.onChange(() => render());
  render();
}

export function navigate(path) {
  if (location.hash.slice(1) === path) return;
  location.hash = path;
}
