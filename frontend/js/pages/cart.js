/* 购物车 */
import { SHOP_ITEMS } from "../data.js";
import { i18n } from "../i18n.js";
import { el, img, toast } from "../ui.js";
import { store } from "../store.js";
import { ugcList } from "../ugc.js";

function findItem(id) {
  return SHOP_ITEMS.find(s => s.id === id) || ugcList().find(s => s.id === id);
}

export default function cart() {
  const sec = el("section", { class: "section cart-section" });

  // 头部
  const head = el("div", { class: "cart-head" }, [
    el("div", { class: "container" }, [
      el("a", { class: "cart-back", href: "#/shop" }, [i18n.t('cart.continueBrowse')]),
      el("div", { class: "cart-title-wrap" }, [
        el("h1", { class: "cart-title" }, [i18n.t('cart.title')]),
        el("span", { class: "cart-count" }, [""]),
      ]),
    ]),
  ]);
  sec.appendChild(head);

  const container = el("div", { class: "container cart-container" });

  // 自动清理购物车里已不存在的商品（防止角标和实际不符）
  const validIds = new Set(store.state.cart.map(c => findItem(c.id) ? c.id : null).filter(Boolean));
  if (validIds.size < store.state.cart.length) {
    store.state.cart = store.state.cart.filter(c => validIds.has(c.id));
    // persist
    try { localStorage.setItem("qcy_archive_v1", JSON.stringify(store.state)); } catch(_) {}
  }

  const items = store.state.cart.map(c => ({
    ...c,
    item: findItem(c.id)
  })).filter(c => c.item);

  const countEl = head.querySelector(".cart-count");
  countEl.textContent = items.length + " 件";

  if (!items.length) {
    container.appendChild(el("div", { class: "cart-empty" }, [
      el("div", { class: "cart-empty-icon" }, [""]),
      el("h3", {}, [i18n.t('cart.empty')]),
      el("p", {}, [i18n.t("shop.cart.empty")]),
      el("a", { class: "shop-btn shop-btn-buy", style: "margin-top:16px", href: "#/shop" }, [i18n.t("shop.cart.go")]),
    ]));
    sec.appendChild(container);
    return sec;
  }

  const total = items.reduce((sum, c) => sum + c.item.price * c.qty, 0);
  const totalQty = items.reduce((n, c) => n + c.qty, 0);

  const grid = el("div", { class: "cart-grid" });

  // 左侧：商品列表
  const listCol = el("div", { class: "cart-list-col" });
  items.forEach(c => {
    const row = el("div", { class: "cart-item" }, [
      el("div", { class: "cart-item-img" }, [img(c.item.img, (i18n.lang === 'en' && c.enName ? c.enName : c.name))]),
      el("div", { class: "cart-item-info" }, [
        el("div", { class: "cart-item-name" }, [(i18n.lang === 'en' && c.enName ? c.enName : c.name)]),
        el("div", { class: "cart-item-meta" }, [
          el("span", {}, ["产地" + getOrigin(c.item.id)]),
          el("span", { class: "cart-item-price" }, ["¥" + c.item.price]),
        ]),
      ]),
      el("div", { class: "cart-item-qty" }, [
        el("button", { class: "qty-btn qty-minus", onclick: () => {
          if (c.qty > 1) { store.setCartQty(c.id, c.qty - 1); rerender(); }
        } }, ["-"]),
        el("input", { class: "qty-input", type: "number", value: String(c.qty), min: "1", readonly: "readonly" }),
        el("button", { class: "qty-btn qty-plus", onclick: () => {
          store.setCartQty(c.id, c.qty + 1); rerender();
        } }, ["+"]),
      ]),
      el("div", { class: "cart-item-subtotal" }, ["¥" + (c.item.price * c.qty)]),
      el("button", { class: "cart-item-remove", onclick: () => {
        store.removeFromCart(c.id);
        toast(i18n.t("toast.removed"), "");
        rerender();
      } }, [i18n.t('cart.remove')]),
    ]);
    listCol.appendChild(row);
  });

  // 继续购物
  listCol.appendChild(el("div", { class: "cart-continue" }, [
    el("a", { class: "cart-continue-link", href: "#/shop" }, [i18n.t('cart.continueShop')]),
  ]));

  grid.appendChild(listCol);

  // 右侧：订单摘要
  const summary = el("div", { class: "cart-summary" }, [
    el("h3", { class: "cart-summary-title", "data-ico": "单" }, ["订单摘要"]),
    el("div", { class: "cart-summary-row" }, [
      el("span", {}, ["商品小计"]),
      el("span", {}, ["¥" + total]),
    ]),
    el("div", { class: "cart-summary-row" }, [
      el("span", {}, ["运费"]),
      el("span", { class: "cart-free" }, ["免运费"]),
    ]),
    el("div", { class: "cart-summary-divider" }),
    el("div", { class: "cart-summary-total" }, [
      el("span", {}, ["合计"]),
      el("span", { class: "cart-total-amount" }, ["¥" + total]),
    ]),
    el("button", { class: "shop-btn shop-btn-buy cart-checkout-btn", onclick: () => {
      // 清空 buyNow 上下文，使用购物车结算
      store.clearBuyNow();
      location.hash = "#/shop/checkout";
    } }, ["去结算"]),
    el("div", { class: "cart-summary-notice" }, ["支持 7 天无理由退换"]),
  ]);
  grid.appendChild(summary);

  container.appendChild(grid);
  sec.appendChild(container);

  function getOrigin(id) {
    const item = findItem(id);
    if (!item) return "";
    if (item.isUgc) return "用户原创";
    const catMap = {
      "tang": "西藏·唐卡画派",
      "ink": "安徽徽州·老字号",
      "tea": "浙江龙泉·非遗",
      "porcelain": "江西景德镇·手工",
      "paper": "四川夹江·古法",
      "embroidery": "四川成都·蜀绣",
      "block": "重庆綦江·版画",
      "knife": "浙江龙泉·宝剑",
    };
    return catMap[item.category] || "";
  }

  function rerender() {
    const main = document.getElementById("app-main");
    while (main.firstChild) main.removeChild(main.firstChild);
    main.appendChild(cart());
  }

  return sec;
}
