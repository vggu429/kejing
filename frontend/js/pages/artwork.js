/* 作品完整档案页 */
import { ARTWORKS } from "../data.js";
import { i18n } from "../i18n.js";
import { el, img, revealAll, toast, ICON_STAR, ICON_STAR_FILLED } from "../ui.js";
import { store } from "../store.js";

export default function artwork({ id }) {
  const a = ARTWORKS.find(x => x.id === id);
  if (!a) {
    return el("section", { class: "section container" }, [
      el("div", { class: "empty-state" }, [
        el("div", { class: "ico" }, ["○"]),
        el("h2", {}, [i18n.t('artwork.notFound')]),
        el("a", { class: "btn btn-ghost", href: "#/gallery", style: "margin-top:16px" }, [i18n.t("common.back")]),
      ]),
    ]);
  }

  store.addHistory({ type: "artwork", id: a.id, name: (i18n.lang === 'en' && a.enName ? a.enName : a.name) });

  const sec = el("section", { class: "section" });
  const container = el("div", { class: "container" });

  // 面包屑
  container.appendChild(el("div", { style: "margin-bottom:24px;display:flex;gap:8px;align-items:center;font-size:.84rem;color:var(--muted);flex-wrap:wrap" }, [
    el("a", { href: "#/", style: "color:var(--ochre)" }, [i18n.t("nav.home")]),
    el("span", {}, ["›"]),
    el("a", { href: "#/gallery", style: "color:var(--ochre)" }, [i18n.t("nav.gallery")]),
    el("span", {}, ["›"]),
    el("span", {}, [(i18n.lang === 'en' && a.enName ? a.enName : a.name)]),
  ]));

  const grid = el("div", { class: "product-detail", style: "align-items:start" });

  // 左:大图
  const gallery = el("div", { class: "product-gallery" });
  gallery.appendChild(el("div", { class: "main-img", style: "aspect-ratio:3/4" }, [img(a.img, (i18n.lang === 'en' && a.enName ? a.enName : a.name))]));
  gallery.appendChild(el("div", { class: "badge", style: "margin-top:12px" }, [a.id + " · " + (i18n.lang === 'en' ? a.enMaterial : a.material)]));
  grid.appendChild(gallery);

  // 右:档案
  const info = el("div", { class: "product-info" });
  info.appendChild(el("span", { class: "eyebrow" }, ["ARCHIVE · " + (i18n.lang === 'en' ? a.enCategoryName : a.categoryName)]));
  info.appendChild(el("h1", { style: "margin-top:10px" }, [(i18n.lang === 'en' && a.enName ? a.enName : a.name)]));
  info.appendChild(el("div", { style: "font-family:var(--f-mono);color:var(--ochre);font-size:.85rem;margin-top:4px" }, [a.enName]));

  const fav = store.isFavorite("artworks", a.id);
  const favBtn = el("button", { class: "btn " + (fav ? "btn-cinnabar" : "btn-ghost") + " btn-sm art-fav-btn", style: "margin-top:16px" }, [
    el("span", { class: "ico-svg ico-16", html: fav ? ICON_STAR_FILLED : ICON_STAR }),
    el("span", {}, [i18n.t(fav ? "common.collected" : "common.collect")]),
  ]);
  favBtn.addEventListener("click", () => {
    const now = store.toggleFavorite("artworks", a.id);
    favBtn.firstElementChild.innerHTML = now ? ICON_STAR_FILLED : ICON_STAR;
    favBtn.lastElementChild.textContent = i18n.t(now ? "common.collected" : "common.collect");
    favBtn.className = "btn " + (now ? "btn-cinnabar" : "btn-ghost") + " btn-sm art-fav-btn";
    toast(i18n.t("toast.saved"), "success");
  });
  info.appendChild(favBtn);

  // 字段表
  const fields = [
    [i18n.t("artwork.year"), a.year],
    [i18n.t("artwork.category"), (i18n.lang === 'en' ? a.enCategoryName : a.categoryName)],
    [i18n.t("artwork.material"), (i18n.lang === 'en' ? a.enMaterial : a.material)],
    [i18n.t("artwork.size"), (i18n.lang === 'en' ? a.enSize : a.size)],
    [i18n.t("artwork.technique"), (i18n.lang === 'en' ? a.enTechnique : a.technique)],
    [i18n.t("artwork.artist"), (i18n.lang === 'en' ? a.enArtist : a.artist)],
  ];
  const fieldGrid = el("div", { style: "display:grid;grid-template-columns:1fr 1fr;gap:14px 20px;margin:24px 0;padding:20px;background:var(--paper);border:1px solid var(--line);border-radius:var(--r-md)" });
  fields.forEach(([k, v]) => fieldGrid.appendChild(el("div", {}, [
    el("div", { style: "font-size:.74rem;color:var(--muted);letter-spacing:.06em;text-transform:uppercase" }, [k]),
    el("div", { style: "font-weight:600;margin-top:2px" }, [v]),
  ])));
  info.appendChild(fieldGrid);

  // 详细说明
  const blocks = [
    [i18n.t("artwork.background"), (i18n.lang === 'en' ? a.enBackground : a.background)],
    [i18n.t("artwork.pattern"), (i18n.lang === 'en' ? a.enPattern : a.pattern)],
    [i18n.t("artwork.culture"), (i18n.lang === 'en' ? a.enCulture : a.culture)],
    [i18n.t("artwork.source"), (i18n.lang === 'en' ? a.enSource : a.source)],
  ];
  blocks.forEach(([t, c]) => {
    info.appendChild(el("h3", { style: "font-size:1.1rem;margin:24px 0 8px;display:flex;align-items:center;gap:10px" }, [
      el("span", { style: "width:4px;height:18px;background:var(--cinnabar);border-radius:2px" }),
      t,
    ]));
    info.appendChild(el("p", { style: "color:var(--muted);line-height:1.85;font-size:.92rem" }, [c]));
  });

  grid.appendChild(info);
  container.appendChild(grid);

  // 相关作品
  const related = ARTWORKS.filter(x => x.id !== a.id && x.category === a.category).slice(0, 4);
  if (related.length) {
    container.appendChild(el("h3", { style: "margin:48px 0 20px" }, [i18n.t('artwork.related')]));
    container.appendChild(el("div", { class: "grid grid-4" }, related.map(r => el("a", { class: "card", href: "#/gallery/" + r.id }, [
      el("div", { class: "card-media", style: "aspect-ratio:1" }, [img(r.img, (i18n.lang === 'en' && r.enName ? r.enName : r.name))]),
      el("div", { class: "card-body" }, [el("div", { class: "card-title", style: "font-size:1rem" }, [(i18n.lang === 'en' && r.enName ? r.enName : r.name)])]),
    ]))));
  }

  sec.appendChild(container);
  setTimeout(() => revealAll(sec), 30);
  return sec;
}
