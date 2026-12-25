/* ============================================================
   shell.js — 全站导航、页脚、语言切换、购物车角标
   ============================================================ */

import { i18n } from "./i18n.js?v=11";
import { store } from "./store.js";
import { el, ICON_CART } from "./ui.js";
import { navigate, updateActiveNav } from "./router.js";
import { auth } from "./auth.js";

const NAV_ITEMS = [
  { path: "/", key: "nav.home" },
  { path: "/gallery", key: "nav.gallery" },
  { path: "/extract", key: "nav.extract" },
  { path: "/trace", key: "nav.trace" },
  { path: "/studio", key: "nav.studio" },
  { path: "/shop", key: "nav.shop" },
  { path: "/guide", key: "nav.guide" },
  { path: "/heritage", key: "nav.heritage" },
  { path: "/quiz", key: "nav.quiz" },
  { path: "/account", key: "nav.account" },
];

export function buildHeader() {
  const header = document.getElementById("site-header");
  header.innerHTML = "";

  const nav = el("nav", { class: "nav", id: "main-nav", "aria-label": "主导航" });
  const inner = el("div", { class: "nav-inner" });

  // 品牌
  const brand = el("a", { class: "brand", href: "#/", "aria-label": "刻镜・新生 首页" }, [
    el("div", { class: "brand-seal" }, ["綦"]),
    el("div", { class: "brand-text" }, [
      el("span", { class: "zh" }, ["刻镜・新生"]),
      el("span", { class: "en" }, ["KEJING XINSHENG"]),
    ]),
  ]);
  inner.appendChild(brand);

  // 链接
  const links = el("div", { class: "nav-links", id: "nav-links" });
  NAV_ITEMS.forEach(item => {
    links.appendChild(el("a", {
      class: "nav-link", href: "#" + item.path, "data-nav": item.path,
      "data-i18n": item.key,
    }, [i18n.t(item.key)]));
  });
  inner.appendChild(links);

  // 操作区
  const actions = el("div", { class: "nav-actions" });
  const langBtn = el("button", { class: "lang-toggle", "aria-label": "切换语言" }, [
    el("span", {}, [i18n.lang === "zh" ? "EN" : "中"]),
  ]);
  langBtn.addEventListener("click", () => {
    i18n.toggle();
    langBtn.querySelector("span").textContent = i18n.lang === "zh" ? "EN" : "中";
  });
  actions.appendChild(langBtn);

  // 登录状态 / 用户入口
  const userBtn = el("button", { class: "lang-toggle", style: "cursor:pointer;" }, []);
  function renderUserBtn() {
    userBtn.innerHTML = "";
    if (auth.isLoggedIn) {
      userBtn.appendChild(el("span", { style: "color:var(--cinnabar);font-weight:600;" }, [auth.user.nickname]));
      userBtn.onclick = () => {
        if (confirm("退出当前账号 " + auth.user.nickname + "？")) {
          auth.logout().then(() => { location.reload(); });
        }
      };
    } else {
      userBtn.appendChild(el("span", {}, ["登录"]));
      userBtn.onclick = () => { location.hash = "#/login"; };
    }
  }
  renderUserBtn();
  actions.appendChild(userBtn);

  // 购物车
  const cartBtn = el("a", { class: "cart-btn", href: "#/shop/cart", "aria-label": i18n.t("shop.cart") }, [
    el("span", { class: "ico-svg ico-nav", "aria-hidden": "true", html: ICON_CART }),
    el("span", { class: "cart-badge", id: "cart-badge", style: store.cartCount() ? "" : "display:none" }, [String(store.cartCount())]),
  ]);
  actions.appendChild(cartBtn);

  // 移动端菜单
  const toggle = el("button", { class: "nav-toggle", "aria-label": "菜单", "aria-expanded": "false" }, [el("span", {})]);
  toggle.addEventListener("click", () => {
    const open = links.classList.toggle("open");
    toggle.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", String(open));
  });
  links.addEventListener("click", e => {
    if (e.target.closest("a")) { links.classList.remove("open"); toggle.classList.remove("open"); toggle.setAttribute("aria-expanded", "false"); }
  });
  actions.appendChild(toggle);

  inner.appendChild(actions);
  nav.appendChild(inner);
  header.appendChild(nav);

  // 滚动效果
  const onScroll = () => nav.classList.toggle("scrolled", window.scrollY > 20);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  updateActiveNav();

  // 购物车 badge 实时刷新（只注册一次监听）
  if (!window._cartBadgeBound) {
    window._cartBadgeBound = true;
    store.onChange(() => {
      const badge = document.getElementById("cart-badge");
      if (!badge) return;
      const n = store.cartCount();
      badge.textContent = String(n);
      badge.style.display = n ? "" : "none";
    });
  }
}

export function buildFooter() {
  const footer = document.getElementById("site-footer");
  footer.classList.add("footer");
  footer.innerHTML = "";
  const grid = el("div", { class: "footer-grid" });

  grid.appendChild(el("div", { class: "footer-brand" }, [
    el("div", { class: "brand-seal" }, ["綦"]),
    el("h4", {}, ["刻镜・新生 — 綦江版画非遗纹样数字溯源与文创平台"]),
    el("p", { "data-i18n": "footer.about.desc" }, [i18n.t("footer.about.desc")]),
  ]));

  grid.appendChild(el("div", {}, [
    el("h4", { "data-i18n": "footer.links" }, [i18n.t("footer.links")]),
    el("ul", {}, NAV_ITEMS.slice(0, 5).map(it => el("li", {}, [el("a", { href: "#" + it.path, "data-i18n": it.key }, [i18n.t(it.key)])]))),
  ]));

  grid.appendChild(el("div", {}, [
    el("h4", {}, ["体验"]),
    el("ul", {}, [
      el("li", {}, [el("a", { href: "#/studio" }, ["版画工坊"])]),
      el("li", {}, [el("a", { href: "#/quiz" }, ["知识闯关"])]),
      el("li", {}, [el("a", { href: "#/guide" }, ["问画数字人"])]),
      el("li", {}, [el("a", { href: "#/shop" }, ["文创商城"])]),
    ]),
  ]));

  grid.appendChild(el("div", {}, [
    el("h4", { "data-i18n": "footer.legal" }, [i18n.t("footer.legal")]),
    el("ul", {}, [
      el("li", {}, [el("a", { href: "#/support" }, [i18n.t("footer.support")])]),
      el("li", {}, [el("a", { href: "#/privacy" }, [i18n.t("footer.privacy")])]),
      el("li", {}, [el("a", { href: "#/terms" }, [i18n.t("footer.terms")])]),
      el("li", {}, [el("a", { href: "#/admin" }, ["管理后台"])], ),
    ]),
  ]));

  footer.appendChild(grid);
  footer.appendChild(el("div", { class: "footer-bottom" }, [
    el("div", {}, [
      el("span", { "data-i18n": "footer.rights" }, [i18n.t("footer.rights")]),
      " · © " + new Date().getFullYear(),
    ]),
    el("div", { "data-i18n": "footer.disclaimer" }, [i18n.t("footer.disclaimer")]),
  ]));
}

// 更新所有 data-i18n 文本
export function refreshI18n() {
  document.querySelectorAll("[data-i18n]").forEach(node => {
    const key = node.getAttribute("data-i18n");
    node.textContent = i18n.t(key);
  });
  // 购物车角标
  const badge = document.getElementById("cart-badge");
  if (badge) {
    const n = store.cartCount();
    badge.textContent = String(n);
    badge.style.display = n ? "" : "none";
  }
  updateActiveNav();
}

// 监听 store 变化刷新角标
store.onChange(() => {
  const badge = document.getElementById("cart-badge");
  if (badge) {
    const n = store.cartCount();
    badge.textContent = String(n);
    badge.style.display = n ? "" : "none";
  }
});
