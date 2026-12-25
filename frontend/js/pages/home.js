/* 首页 — 沉浸式数字博物馆首屏 + 文化长廊
   严格依据《綦江农民版画知识库》更新首屏统计、五脉、天工札记及新增荣誉里程碑
*/
import { ARTWORKS, VEINS, CRAFT_NOTES, PEOPLE_STATS } from "../data.js";
import { i18n } from "../i18n.js";
import { el, img, reveal, revealAll } from "../ui.js";

export default function home() {
  const frag = document.createDocumentFragment();

  /* ---------- Hero (沉浸式分屏布局 v2 · 参考千载匠心一器一世) ---------- */
  const hero = el("section", { class: "hero", "aria-label": "首页首屏" });
  hero.appendChild(el("div", { class: "hero-glow", "aria-hidden": "true" }));
  const heroInner = el("div", { class: "hero-inner" });

  /* 左：文字区 (40%) — 垂直居中、略偏上 */
  const heroText = el("div", { class: "hero-text" });
  heroText.appendChild(el("span", { class: "hero-eyebrow" }, [i18n.t("home.hero.eyebrow")]));
  heroText.appendChild(el("h1", { class: "hero-title" }, [
    el("span", { class: "hero-title-line ink" }, [i18n.t("home.hero.title1")]),
    el("span", { class: "hero-title-line verm" }, [i18n.t("home.hero.title2")]),
  ]));
  /* 年份 + 小标签（左侧带 60px 超细分隔线 · 距标题 48px） */
  heroText.appendChild(el("div", { class: "hero-year" }, [
    el("span", { class: "hero-year-bar", "aria-hidden": "true" }),
    el("div", { class: "hero-year-col" }, [
      el("div", { class: "hero-year-num" }, ["1988"]),
      el("div", { class: "hero-year-label" }, ["HERITAGE PRINTMAKING"]),
    ]),
  ]));
  /* 底部统计（距年份区 40px · 每项 gap 40px） */
  heroText.appendChild(el("div", { class: "hero-stats" }, [
    el("div", { class: "hero-stat" }, [
      el("div", { class: "num" }, [String(ARTWORKS.length) + "+"]),
      el("div", { class: "lbl" }, [i18n.t('home.stat1')]),
    ]),
    el("div", { class: "hero-stat" }, [
      el("div", { class: "num" }, [String(PEOPLE_STATS.officialCount)]),
      el("div", { class: "lbl" }, [i18n.t('home.stat2')]),
    ]),
    el("div", { class: "hero-stat" }, [
      el("div", { class: "num" }, [String(PEOPLE_STATS.academyCollection) + "+"]),
      el("div", { class: "lbl" }, [i18n.t('home.stat3')]),
    ]),
    el("div", { class: "hero-stat" }, [
      el("div", { class: "num" }, [String(PEOPLE_STATS.exhibitionCountriesIntl) + "+"]),
      el("div", { class: "lbl" }, [i18n.t('home.stat4')]),
    ]),
  ]));
  heroInner.appendChild(heroText);

  /* 右：视觉区 (45%) — 居中木质立体画框 */
  const stage = el("div", { class: "hero-stage", "aria-label": "3D 版画立体展陈" });
  const frame = el("div", { class: "print-frame", role: "img", "aria-label": "綦江农民版画代表作立体展陈" });
  frame.appendChild(el("div", { class: "frame-outer", "aria-hidden": "true" }));
  frame.appendChild(el("div", { class: "frame-gold", "aria-hidden": "true" }));
  const mat = el("div", { class: "frame-mat" });
  const heroArt = ARTWORKS.find(a => a.id === "art-suona") || ARTWORKS[0];
  mat.appendChild(img(heroArt.img, heroArt.name, ""));
  frame.appendChild(mat);
  frame.appendChild(el("div", { class: "frame-glass", "aria-hidden": "true" }));
  stage.appendChild(frame);
  heroInner.appendChild(stage);

  hero.appendChild(heroInner);

  /* 右下信息区（独立于 stage，相对 hero 绝对定位；右 5% / 底 8%） */
  const heroInfo = el("div", { class: "hero-info" }, [
    el("p", { class: "hero-info-desc" }, [
      i18n.t('home.heroDesc'),
    ]),
    el("div", { class: "hero-info-btns" }, [
      el("a", { class: "btn-hero btn-hero-ghost", href: "#/heritage", onClick: (e) => {
        e.preventDefault();
        const next = hero.nextElementSibling;
        if (next) next.scrollIntoView({ behavior: "smooth" });
      } }, [
        "了解展览",
        el("span", { class: "arrow-ico", html: '<svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 2v11M3.5 9L8 13.5 12.5 9"/></svg>' }),
      ]),
      el("a", { class: "btn-hero btn-hero-primary", href: "#/gallery" }, [
        "进入展厅",
        el("span", { class: "arrow-ico", html: '<svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 8h11M9 3.5L13.5 8 9 12.5"/></svg>' }),
      ]),
    ]),
    /* 360° FULL PERSPECTIVE按钮下 20px，不重叠 */
    el("div", { class: "hero-360", "aria-hidden": "true" }, [
      el("div", { class: "hero-360-deg" }, ["360°"]),
      el("div", { class: "hero-360-label" }, ["FULL PERSPECTIVE"]),
    ]),
  ]);
  hero.appendChild(heroInfo);

  /* 底部居中 SCROLL 提示（竖线在上，文字在下） */
  hero.appendChild(el("div", { class: "hero-scroll", "aria-hidden": "true" }, [
    el("span", { class: "hero-scroll-arrow", "aria-hidden": "true" }),
    el("span", { class: "hero-scroll-text" }, ["SCROLL"]),
  ]));
  frag.appendChild(hero);


  /* ---------- 版画五脉 ---------- */
  const veinsSec = el("section", { class: "section" });
  veinsSec.appendChild(el("div", { class: "container" }, [
    el("div", { class: "section-head" }, [
      el("div", { class: "section-title" }, [
        el("span", { class: "eyebrow" }, [i18n.t("home.veins.eyebrow")]),
        el("h2", {}, [i18n.t("home.veins.title")]),
      ]),
      el("p", {}, ["綦江农民版画题材脉络,正是巴渝乡土的图像志。早期题材多为赶场、秋收、养鸭、斗牛、推线、纳凉;近年又拓展至新农村建设、綦江化石、手机直播带货等当代叙事。"]),
    ]),
    el("div", { class: "veins" }, VEINS.map(v => reveal(el("div", { class: "vein-card" }, [
      el("div", { class: "seal", "aria-hidden": "true" }, [v.icon]),
      el("div", {}, [
        el("div", { class: "num" }, [v.num + " · " + v.en]),
        el("div", { class: "name" }, [v.name]),
      ]),
      el("div", { class: "desc" }, [(i18n.lang === 'en' ? v.enDesc : v.desc)]),
    ])))),
  ]));
  frag.appendChild(veinsSec);

  /* ---------- 馆藏掠影 ---------- */
  const galSec = el("section", { class: "section", style: "background:linear-gradient(180deg,var(--paper),var(--paper-old))" });
  galSec.appendChild(el("div", { class: "container" }, [
    el("div", { class: "section-head" }, [
      el("div", { class: "section-title" }, [
        el("span", { class: "eyebrow" }, [i18n.t("home.gallery.eyebrow")]),
        el("h2", {}, [i18n.t("home.gallery.title")]),
      ]),
      el("p", {}, [
        "1983 年 12 月重庆夫子池首展成功,1984 年即入北京中国美术馆展出,并漂洋过海在日、美、英、加、挪等 14 国亮相。每一道刻痕里,都藏着綦江的风和阳光。",
      ]),
    ]),
    el("div", { class: "gallery-strip" }, ARTWORKS.slice(0, 6).map(a => reveal(el("a", { class: "card gallery-item", href: "#/gallery/" + a.id }, [
      el("div", { class: "card-media" }, [img(a.img, (i18n.lang === 'en' && a.enName ? a.enName : a.name))]),
      el("div", { class: "card-body" }, [
        el("span", { class: "card-tag" }, [(i18n.lang === 'en' ? a.enCategoryName : a.categoryName) + " · " + a.year]),
        el("div", { class: "card-title" }, [(i18n.lang === 'en' && a.enName ? a.enName : a.name) + " · " + (i18n.lang === 'en' ? a.enArtist : a.artist)]),
        el("div", { class: "card-desc" }, [(i18n.lang === 'en' ? a.enBackground : a.background).slice(0, 52) + "…"]),
      ]),
    ])))),
    el("div", { style: "text-align:center;margin-top:36px" }, [
      el("a", { class: "btn btn-ghost", href: "#/gallery" }, [i18n.t("common.more") + " →"]),
    ]),
  ]));
  frag.appendChild(galSec);

  /* ---------- 天工开物 ---------- */
  const craftSec = el("section", { class: "section" });
  craftSec.appendChild(el("div", { class: "container" }, [
    el("div", { class: "section-head" }, [
      el("div", { class: "section-title" }, [
        el("span", { class: "eyebrow" }, [i18n.t("home.craft.eyebrow")]),
        el("h2", {}, [i18n.t("home.craft.title")]),
      ]),
      el("p", {}, ["綦江农民版画以多色粉印版画为主,在木板上雕刻图画后拓印而成。与传统木刻不同,一版单色在当地“淡抹不得行,浓妆才对头”的审美下,逐渐演变为逐版套印的浓烈风格。"]),
    ]),
    el("div", { class: "craft-notes" }, CRAFT_NOTES.map(c => reveal(el("div", { class: "craft-note" }, [
      el("div", { class: "ico" }, [c.ico]),
      el("h4", {}, [(i18n.lang === 'en' ? c.enTitle : c.title) + " · " + c.en]),
      el("p", {}, [(i18n.lang === 'en' ? c.enDesc : c.desc)]),
    ])))),
  ]));
  frag.appendChild(craftSec);

  /* ---------- 綦江农民版画院 · 知识库 qjq-006 ---------- */
  const eduSec = el("section", { class: "section academy-section", style: "background:#FAF3E8;color:var(--ink);border-block:1px solid var(--line)" });
  eduSec.appendChild(el("div", { class: "container" }, [
    el("div", { style: "display:grid;grid-template-columns:1.2fr 1fr;gap:36px;align-items:stretch" }, [
      // 左：白卡(标题 + 楼层 + 地址电话 + 4 项统计)
      reveal(el("div", { style: "display:flex;flex-direction:column;font-family:var(--f-serif);background:#FFFFFFC2;border:1px solid rgba(183, 110, 46, 0.2);border-radius:10px;padding:28px 32px" }, [
        el("div", { class: "section-head", style: "margin-bottom:18px" }, [
          el("div", { class: "section-title" }, [
            el("span", { class: "eyebrow", style: "color:var(--ochre)" }, ["QIJIANG PRINTMAKING ACADEMY · 机构概况"]),
            el("h2", { style: "color:var(--ink)" }, ["綦江农民版画院"]),
          ]),
          el("p", { style: "color:var(--brown)" }, [
            "重庆市綦江区美术馆(綦江农民版画院),集创作、展示、收藏、培训于一体,2006 年开馆,2012 年评为国家 AAA 级景区。占地 4.17 亩,建筑面积 2825 平方米,四层全框架结构。",
          ]),
        ]),
        el("div", { style: "font-size:1.05rem;color:var(--cinnabar);margin-bottom:12px;letter-spacing:.08em;font-weight:700" }, ["楼层功能"]),
        el("div", { style: "display:flex;align-items:center;gap:12px;color:var(--muted);margin-bottom:10px" }, [
          el("div", { style: "width:1px;height:22px;background:rgba(183,110,46,.45)" }),
          el("span", { style: "font-size:.82rem;letter-spacing:.08em" }, ["一楼 · 艺术展厅"]),
        ]),
        el("div", { style: "display:flex;align-items:center;gap:12px;color:var(--muted);margin-bottom:10px" }, [
          el("div", { style: "width:1px;height:22px;background:rgba(183,110,46,.45);margin-left:14px" }),
          el("span", { style: "font-size:.82rem;letter-spacing:.08em" }, ["二楼 · 精品展厅"]),
        ]),
        el("div", { style: "display:flex;align-items:center;gap:12px;color:var(--muted);margin-bottom:10px" }, [
          el("div", { style: "width:1px;height:22px;background:rgba(183,110,46,.45);margin-left:28px" }),
          el("span", { style: "font-size:.82rem;letter-spacing:.08em" }, ["三楼 · 艺术家工作室"]),
        ]),
        el("div", { style: "display:flex;align-items:center;gap:12px;color:var(--muted);margin-bottom:16px" }, [
          el("div", { style: "width:1px;height:22px;background:rgba(183,110,46,.45);margin-left:42px" }),
          el("span", { style: "font-size:.82rem;letter-spacing:.08em" }, ["四楼 · 培训教室"]),
        ]),
        // 地址 / 电话 / 等级
        el("div", { style: "border-top:1px dashed rgba(183,110,46,.3);padding-top:14px;display:grid;gap:8px;margin-bottom:16px" }, [
          el("div", { style: "font-size:.82rem;color:var(--muted)" }, ["地址:重庆市綦江区文龙街道天星大道 1 号"]),
          el("div", { style: "font-size:.82rem;color:var(--muted)" }, ["联系电话:023-4866 5020"]),
          el("div", { style: "font-size:.82rem;color:var(--muted)" }, ["等级:国家 AAA 级景区(2012)"]),
        ]),
        // 4 项统计卡片(迁移自右侧)
        el("div", { style: "display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:auto" }, [
          eduItem("占地", "4.17 亩"),
          eduItem("建筑面积", "2825 ㎡"),
          eduItem("建成年份", "2006 年"),
          eduItem("协会会员", "238 人"),
        ]),
      ])),
      // 右：上方文字 + 版画院照片(仅 1 张,撑满与左栏同高)
      reveal(el("div", { style: "display:flex;flex-direction:column;gap:16px" }, [
        el("div", { style: "font-family:var(--f-serif)" }, [
          el("span", { class: "eyebrow", style: "color:var(--ochre)" }, ["GATEWAY · 院门一瞥"]),
          el("h3", { style: "color:var(--ink);margin:8px 0 4px;font-size:1.15rem;font-weight:700" }, ["綦江农民版画院 · 大门"]),
          el("p", { style: "color:var(--brown);font-size:.88rem;line-height:1.7" }, ["院门临街而立,朱漆与灰瓦相映,是市民与游客走近綦江农民版画的第一站。"]),
        ]),
        (() => {
          const node = img("./images/农民版画院/大门图片.jpg", "綦江农民版画院大门", "studio-img-cover");
          node.style.flex = "1";
          node.style.minHeight = "0";
          node.style.height = "100%";
          node.style.aspectRatio = "auto";
          return node;
        })(),
      ])),
    ]),
  ]));
  frag.appendChild(eduSec);

  /* ---------- 数字人引导条(问画) · 深红背景 + 卷云纹 + 无缝接尾 ---------- */
  const guideCta = el("section", {
    class: "section-sm ask-guide-cta",
    style: `
      background:#D4451E;
      background-image:
        url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120' viewBox='0 0 120 120'><g fill='none' stroke='%23FFFBF2' stroke-width='1' opacity='0.08'><path d='M10 60 Q30 30 60 60 Q90 90 110 60'/><path d='M5 30 Q25 5 50 30 Q75 55 95 30'/><path d='M0 90 Q25 60 50 90 Q75 120 100 90'/><circle cx='60' cy='60' r='3'/><circle cx='30' cy='30' r='2'/><circle cx='90' cy='30' r='2'/><circle cx='30' cy='90' r='2'/><circle cx='90' cy='90' r='2'/></g></svg>");
      color:#FFFBF2;
      margin:0;
      padding:48px 0;
      border:none;
    `,
  });
  guideCta.appendChild(el("div", { class: "container", style: "display:flex;align-items:center;gap:32px;flex-wrap:wrap;justify-content:space-between" }, [
    el("div", { style: "flex:1;min-width:280px" }, [
      el("span", { class: "eyebrow", style: "color:#F4D06F" }, ["ASK THE PRINT"]),
      el("h2", { style: "margin:10px 0;color:#FFFBF2;font-family:var(--f-serif);font-weight:700;" }, [i18n.t("guide.title")]),
      el("p", { style: "color:#F8E8D0;max-width:60ch" }, [i18n.t("guide.caicai.desc") + " " + i18n.t("guide.sub")]),
    ]),
    el("a", { class: "btn btn-cinnabar", href: "#/guide", style: "background:#F4D06F;color:#D4451E;border-color:#F4D06F" }, [i18n.t("common.enter") + " →"]),
  ]));
  frag.appendChild(guideCta);

  setTimeout(() => revealAll(frag), 30);
  return frag;
}

/* ---------- 辅助：培训网络卡片 ---------- */
function eduItem(k, v) {
  return el("div", { style: "padding:14px 16px;background:#FFFFFFC2;border:1px solid rgba(183,110,46,.15);border-radius:8px" }, [
    el("div", { style: "font-family:var(--f-serif);font-size:1.35rem;color:var(--cinnabar);font-weight:700" }, [v]),
    el("div", { style: "font-size:.74rem;color:var(--muted);letter-spacing:.05em;margin-top:4px" }, [k]),
  ]);
}
