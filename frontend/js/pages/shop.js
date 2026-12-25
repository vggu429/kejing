/* 文创商城 — 商品列表 */
import { SHOP_ITEMS, SHOP_CATEGORIES, IMG } from "../data.js";
import { i18n } from "../i18n.js";
import { el, img, revealAll, toast, ICON_CART, ICON_HEART, ICON_HEART_FILLED, ICON_SEARCH, ICON_STAR_FILLED } from "../ui.js";
// ICON_CART 仍用于 Hero 区购物车按钮,商品卡片已移除加购按钮
import { store } from "../store.js";
import { ugcList } from "../ugc.js";

/* ---------- 派生函数：为商品计算 badge / rating ---------- */
function deriveMeta(item) {
  let badge = "hot";
  let badgeKey = "shop.badge.hot";
  if (item.isUgc) { badge = "user"; badgeKey = "shop.badge.user"; }
  if (item.stock <= 30) { badge = "limited"; badgeKey = "shop.badge.limited"; }
  else if (item.price >= 200) { badge = "new"; badgeKey = "shop.badge.new"; }

  const seed = item.id.charCodeAt(1) || 5;
  const rating = (4.5 + (seed % 10) / 20).toFixed(1);
  return { badge, badgeKey, rating };
}

/* ---------- 匠心手记数据 ---------- */
const MAKER_NOTES = [
  {
    avatar: IMG("Portrait of elderly Chinese woman artisan, Qijiang printmaking master, warm studio lighting, traditional clothing", "portrait_4_3"),
    name: "",
    title: i18n.t("shop.quote1.role"),
    note: i18n.t("shop.quote1.text"),
  },
  {
    avatar: IMG("Portrait of senior Chinese male artisan, Qijiang woodblock printmaker, focused expression, studio background", "portrait_4_3"),
    name: i18n.t('shop.quote2.maker'),
    title: i18n.t("shop.quote2.role"),
    note: i18n.t("shop.quote2.text"),
  },
  {
    avatar: IMG("Portrait of young Chinese female printmaker, Qijiang farmer printmaking inheritor, modern casual wear, creative studio", "portrait_4_3"),
    name: i18n.t('shop.quote3.maker'),
    title: i18n.t("shop.quote3.role"),
    note: "让古老的版画语言,说当代人的故事",
  },
];

/* ---------- 热卖礼选数据 ---------- */
function buildGiftRanking() {
  return [...SHOP_ITEMS]
    .sort((a, b) => b.stock - a.stock)
    .slice(0, 5)
    .map((item, i) => ({
      rank: i + 1,
      id: item.id,
      name: (i18n.lang === 'en' && item.enName ? item.enName : (i18n.lang === 'en' && item.enName ? item.enName : item.name)),
      price: item.price,
      img: item.img,
      sold: item.stock * 3 + 80,
    }));
}

export default function shop() {
  const sec = el("section", {});

  /* ---------- Hero 区 ---------- */
  const hero = el("div", { class: "shop-hero" });
  hero.appendChild(el("div", { class: "container" }, [
    el("div", { class: "shop-hero-inner" }, [
      el("div", { class: "shop-hero-left" }, [
        el("div", { class: "shop-hero-eyebrow" }, [i18n.t("shop.eyebrow")]),
        el("h1", { class: "shop-hero-title" }, [
          el("span", { class: "shop-hero-title-line" }, [i18n.t("shop.title1")]),
          el("span", { class: "shop-hero-title-line verm" }, [i18n.t("shop.title2")]),
        ]),
        el("p", { class: "shop-hero-desc" }, [i18n.t("shop.sub")]),
      ]),
      el("button", {
        class: "shop-hero-cart-btn",
        onclick: () => { location.hash = "#/shop/cart"; }
      }, [
        el("span", { class: "shop-hero-cart-ico", html: ICON_CART }),
        el("span", { class: "shop-hero-cart-text" }, [i18n.t("shop.cart")]),
        el("span", { class: "shop-hero-cart-badge", html: String(store.cartCount()) }),
      ]),
    ]),
  ]));
  sec.appendChild(hero);

  const container = el("div", { class: "container shop-container" });

  /* ---------- 筛选区 ---------- */
  const filters = el("div", { class: "shop-filters" });
  const catWrap = el("div", { class: "shop-cat-wrap" });

  SHOP_CATEGORIES.forEach((c, i) => {
    const pill = el("button", {
      class: "shop-cat-pill" + (i === 0 ? " active" : ""),
      "data-cat": c.id,
    }, [(i18n.lang === 'en' ? c.en : c.name)]);
    pill.addEventListener("click", () => {
      catWrap.querySelectorAll(".shop-cat-pill").forEach(p => p.classList.remove("active"));
      pill.classList.add("active");
      renderGrid(pill.dataset.cat, searchInput.value);
    });
    catWrap.appendChild(pill);
  });

  // 定制专区特殊 pill：跳转定制页，不参与商品筛选
  const customizePill = el("button", {
    class: "shop-cat-pill shop-cat-pill-customize",
    onclick: () => { location.hash = "#/customize"; },
  }, [i18n.t("customize.entry")]);
  catWrap.appendChild(customizePill);

  // 创作者专区 pill：筛选 UGC 原创作品
  const ugcPill = el("button", {
    class: "shop-cat-pill",
    "data-cat": "ugc",
  }, ["🎨 创作者作品"]);
  ugcPill.addEventListener("click", () => {
    catWrap.querySelectorAll(".shop-cat-pill").forEach(p => p.classList.remove("active"));
    ugcPill.classList.add("active");
    renderGrid("ugc", searchInput.value);
  });
  catWrap.appendChild(ugcPill);

  filters.appendChild(catWrap);

  const search = el("div", { class: "shop-search" }, [
    el("span", { class: "shop-search-ico", html: ICON_SEARCH }),
    el("input", {
      type: "search",
      id: "shop-search",
      placeholder: i18n.t("shop.search"),
      "aria-label": i18n.t("shop.search"),
    }),
  ]);
  filters.appendChild(search);
  container.appendChild(filters);

  /* ---------- 热销横幅 ---------- */
  const hot = [...SHOP_ITEMS].sort((a, b) => b.stock < a.stock ? -1 : 1).slice(0, 3);
  container.appendChild(el("div", { class: "shop-hot-bar" }, [
    el("span", { class: "shop-hot-label" }, [i18n.t("shop.hot")]),
    el("span", { class: "shop-hot-items" }, [hot.map(h => h.name).join(i18n.t('common.prefixVertical'))]),
  ]));

  /* ---------- 内容区：商品网格 + 侧边栏 ---------- */
  const content = el("div", { class: "shop-content" });

  const grid = el("div", { class: "shop-grid", id: "shop-grid" });
  content.appendChild(grid);

  // 侧边栏容器
  const sidebar = el("aside", { class: "shop-sidebar" });

  // 匠心手记
  sidebar.appendChild(el("div", { class: "shop-maker-notes" }, [
    el("div", { class: "shop-maker-notes-header" }, [
      el("span", { class: "shop-maker-notes-en" }, [i18n.t("shop.makerNotesEn")]),
      el("h3", { class: "shop-maker-notes-title" }, [i18n.t("shop.makerNotes")]),
    ]),
    ...MAKER_NOTES.map(maker => el("div", { class: "shop-maker-note-card" }, [
      el("div", { class: "shop-maker-note-avatar-wrap" }, [
        img(maker.avatar, maker.name, "shop-maker-note-avatar"),
      ]),
      el("div", { class: "shop-maker-note-info" }, [
        el("div", { class: "shop-maker-note-name" }, [maker.name]),
        el("div", { class: "shop-maker-note-tag" }, [maker.title]),
        el("p", { class: "shop-maker-note-text" }, [maker.note]),
      ]),
    ])),
  ]));

  // 热卖礼选排行榜
  const ranking = buildGiftRanking();
  sidebar.appendChild(el("div", { class: "shop-gift-ranking" }, [
    el("div", { class: "shop-gift-ranking-header" }, [
      el("span", { class: "shop-gift-ranking-en" }, [i18n.t("shop.giftRankingEn")]),
      el("h3", { class: "shop-gift-ranking-title" }, [i18n.t("shop.giftRanking")]),
    ]),
    ...ranking.map(item => el("a", {
      class: "shop-gift-ranking-item",
      href: "#/shop/" + item.id,
    }, [
      el("span", { class: "shop-gift-ranking-num" }, [
        el("span", { class: "shop-gift-ranking-circle" }, [String(item.rank)]),
      ]),
      el("div", { class: "shop-gift-ranking-thumb-wrap" }, [
        img(item.img, (i18n.lang === 'en' && item.enName ? item.enName : (i18n.lang === 'en' && item.enName ? item.enName : item.name)), "shop-gift-ranking-thumb"),
      ]),
      el("div", { class: "shop-gift-ranking-info" }, [
        el("div", { class: "shop-gift-ranking-name" }, [(i18n.lang === 'en' && item.enName ? item.enName : (i18n.lang === 'en' && item.enName ? item.enName : item.name))]),
        el("div", { class: "shop-gift-ranking-price" }, ["¥" + item.price]),
        el("div", { class: "shop-gift-ranking-sold" }, [String(item.sold) + " " + i18n.t("shop.giftRanking.sold")]),
      ]),
    ])),
  ]));

  content.appendChild(sidebar);

  container.appendChild(content);

  /* ---------- 渲染商品网格 ---------- */
  function renderGrid(cat = "all", kw = "") {
    while (grid.firstChild) grid.removeChild(grid.firstChild);
    let items;
    if (cat === "ugc") {
      // 创作者专区：只显示 UGC
      items = ugcList().filter(s =>
        (!kw || (s.name || "").toLowerCase().includes(kw.toLowerCase()))
      );
    } else {
      items = [
        ...SHOP_ITEMS.filter(s =>
          (cat === "all" || s.category === cat) &&
          (!kw || (i18n.lang === 'en' && s.enName ? s.enName : s.name).toLowerCase().includes(kw.toLowerCase()) || s.enName.toLowerCase().includes(kw.toLowerCase()))
        ),
        ...ugcList().filter(s =>
          (cat === "all" || s.category === cat) &&
          (!kw || (s.name || "").toLowerCase().includes(kw.toLowerCase()))
        ),
      ];
    }
    if (!items.length) {
      grid.appendChild(el("div", { class: "empty-state", style: "grid-column:1/-1;padding:40px 20px;text-align:center;color:var(--muted);" }, [
        cat === "ugc" ? "创作者专区暂无作品。去「我的作品」上架你的第一幅版画吧！" : i18n.t("common.empty"),
      ]));
      return;
    }

    items.forEach(s => {
      const { badge, badgeKey, rating } = deriveMeta(s);
      const fav = store.isFavorite("shop", s.id);

      const badgeClass = `shop-card-badge badge-${badge}`;

      const cardMediaLink = el("a", {
        href: "#/shop/" + s.id,
        class: "shop-card-media-link",
      }, [
        img(s.img, (i18n.lang === 'en' && s.enName ? s.enName : s.name), "shop-card-media"),
        el("span", { class: badgeClass }, [i18n.t(badgeKey)]),
        el("span", { class: "shop-card-rating" }, [
          el("span", { class: "shop-card-rating-star", html: ICON_STAR_FILLED }),
          el("span", { class: "shop-card-rating-val" }, [rating]),
        ]),
      ]);

      const card = el("div", { class: "shop-card" }, [
        el("div", { class: "shop-card-media-wrap" }, [cardMediaLink]),
        el("div", { class: "shop-card-body" }, [
          el("div", { class: "shop-card-origin" }, [i18n.t("shop.origin")]),
          el("a", { href: "#/shop/" + s.id, class: "shop-card-name" }, [(i18n.lang === 'en' && s.enName ? s.enName : s.name)]),
          el("div", { class: "shop-card-bottom" }, [
            el("div", { class: "shop-card-price" }, ["¥" + s.price]),
            el("div", { class: "shop-card-actions" }, [
              el("button", {
                class: "shop-card-btn shop-card-btn-gift",
                "aria-label": i18n.t("shop.addToGift"),
                onclick: () => {
                  store.addToCart(s.id);
                  toast(i18n.t("shop.addedToGift"), "success");
                },
              }, [
                el("span", { class: "shop-card-btn-ico", html: ICON_HEART }),
                el("span", {}, [i18n.t("shop.addToGift")]),
              ]),
              el("button", {
                class: "shop-card-fav-btn" + (fav ? " active" : ""),
                "aria-label": "收藏",
                onclick: () => {
                  const now = store.toggleFavorite("shop", s.id);
                  toast(now ? i18n.t("common.collected") : i18n.t("toast.removed"), now ? "success" : "");
                  renderGrid(cat, searchInput.value);
                },
                html: fav ? ICON_HEART_FILLED : ICON_HEART,
              }),
            ]),
          ]),
        ]),
      ]);
      grid.appendChild(card);
    });
    revealAll(grid);
  }

  const searchInput = search.querySelector("input");
  searchInput.addEventListener("input", e => {
    const cat = catWrap.querySelector(".shop-cat-pill.active")?.dataset.cat || "all";
    renderGrid(cat, e.target.value);
  });

  renderGrid();
  sec.appendChild(container);
  return sec;
}
