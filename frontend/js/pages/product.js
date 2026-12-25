/* 商品详情 */
import { SHOP_ITEMS, SHOP_CATEGORIES } from "../data.js";
import { ugcFind } from "../ugc.js";
import { i18n } from "../i18n.js";
import { el, img, toast } from "../ui.js";
import { store } from "../store.js";

export default function product({ id }) {
  let s = SHOP_ITEMS.find(x => x.id === id) || ugcFind(id);
  const sec = el("section", { class: "section" });
  if (!s) {
    sec.appendChild(el("div", { class: "container empty-state" }, [
      el("h2", {}, [i18n.t('product.notFound')]),
      el("a", { class: "btn btn-ghost", href: "#/shop" }, [i18n.t("common.back")])
    ]));
    return sec;
  }

  store.addHistory({ type: "shop", id: s.id, name: (i18n.lang === 'en' && s.enName ? s.enName : s.name) });
  const container = el("div", { class: "container" });

  // 面包屑导航
  container.appendChild(el("div", { class: "product-breadcrumb" }, [
    el("a", { href: "#/shop" }, [i18n.t("nav.shop")]),
    el("span", { class: "product-bc-sep" }, ["/"]),
    el("span", {}, [(i18n.lang === 'en' && s.enName ? s.enName : s.name)]),
  ]));

  const grid = el("div", { class: "product-detail" });

  // 左侧：商品图片
  grid.appendChild(el("div", { class: "product-gallery" }, [
    el("div", { class: "product-main-img" }, [img(s.img, (i18n.lang === 'en' && s.enName ? s.enName : s.name))]),
    el("div", { class: "product-badge" }, [
      SHOP_CATEGORIES.find(c => c.id === s.category)?.name || ""
    ]),
  ]));

  // 右侧：商品信息
  const info = el("div", { class: "product-info" });
  info.appendChild(el("h1", { class: "product-name" }, [(i18n.lang === 'en' && s.enName ? s.enName : s.name)]));
  info.appendChild(el("div", { class: "product-en" }, [s.enName]));
  info.appendChild(el("div", { class: "product-price" }, ["¥" + s.price]));
  info.appendChild(el("p", { class: "product-desc" }, [(i18n.lang === 'en' ? s.enDesc : s.desc)]));
  if (s.isUgc) {
    info.appendChild(el("div", { class: "product-ugc", style: "margin-top:12px;display:inline-flex;align-items:center;gap:8px;background:#FDEBEA;color:#C0392B;border:1px solid #F0B8B0;border-radius:20px;padding:6px 14px;font-size:13px;font-weight:700;" }, ["用户创作 · 卖家 " + (s.seller || "本机创作者")]));
  }

  // 数量选择
  let qty = 1;
  let qtyInput;
  const qtyRow = el("div", { class: "product-qty-row" }, [
    el("span", { class: "product-qty-label" }, [i18n.t("common.qty")]),
    el("div", { class: "product-qty-control" }, [
      el("button", { class: "product-qty-btn", onclick: () => {
        if (qty > 1) { qty--; qtyInput.value = qty; }
      } }, ["-"]),
      qtyInput = el("input", { class: "product-qty-input", type: "number", value: "1", min: "1", readonly: "readonly" }),
      el("button", { class: "product-qty-btn", onclick: () => {
        qty++; qtyInput.value = qty;
      } }, ["+"]),
    ]),
    el("span", { class: "product-stock" }, [i18n.t("shop.stock") + " " + s.stock + " " + i18n.t("common.unit")]),
  ]);
  info.appendChild(qtyRow);

  // 操作按钮
  info.appendChild(el("div", { class: "product-actions" }, [
    el("button", { class: "shop-btn shop-btn-add shop-btn-lg", onclick: () => {
      store.addToCart(s.id, qty);
      toast(i18n.t("toast.added"), "success");
    } }, [i18n.t("common.addToCart")]),
    el("button", { class: "shop-btn shop-btn-buy shop-btn-lg", onclick: () => {
      store.setBuyNow({ id: s.id, name: (i18n.lang === 'en' && s.enName ? s.enName : s.name), price: s.price, qty: qty, img: s.img });
      location.hash = "#/shop/checkout";
    } }, [i18n.t("common.buyNow")]),
  ]));

  // 匠人手记
  info.appendChild(el("div", { class: "product-craft-note" }, [
    el("div", { class: "product-craft-title" }, [i18n.t("shop.craftNote")]),
    el("div", { class: "product-craft-text" }, [(i18n.lang === 'en' ? s.enCrafterNote : s.crafterNote)]),
  ]));

  // 体验模式提示
  info.appendChild(el("div", { class: "product-notice" }, [
    i18n.t("shop.checkout.notice"),
  ]));

  grid.appendChild(info);
  container.appendChild(grid);

  // 相关商品
  const related = SHOP_ITEMS.filter(x => x.id !== s.id && x.category === s.category).slice(0, 4);
  if (related.length) {
    container.appendChild(el("h3", { class: "product-related-title" }, [i18n.t('product.related')]));
    const relatedGrid = el("div", { class: "product-related-grid" });
    related.forEach(r => {
      relatedGrid.appendChild(el("a", { class: "product-related-card", href: "#/shop/" + r.id }, [
        el("div", { class: "product-related-img" }, [img(r.img, (i18n.lang === 'en' && r.enName ? r.enName : r.name))]),
        el("div", { class: "product-related-info" }, [
          el("div", { class: "product-related-name" }, [(i18n.lang === 'en' && r.enName ? r.enName : r.name)]),
          el("div", { class: "product-related-price" }, ["¥" + r.price]),
        ]),
      ]));
    });
    container.appendChild(relatedGrid);
  }

  sec.appendChild(container);
  return sec;
}
