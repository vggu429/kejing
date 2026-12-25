/* 传承画像 — 巨大"版"字背景 + 四列反向循环滚动肖像墙 + 人物档案
   - 相邻列反向循环 (0,2 向下 / 1,3 向上; 可切换)
   - hover 停列, click 查看详情
*/
import { PEOPLE, PEOPLE_STATS } from "../data.js";
import { i18n } from "../i18n.js";
import { el, img, modal, revealAll, toast } from "../ui.js";
import { store } from "../store.js";

const COL_COUNT = 4;

export default function heritage(params, mainEl) {
  const sec = el("section", { class: "section heritage-page", "aria-label": i18n.t("heritage.title") });
  sec.appendChild(el("div", { class: "heritage-bg-char", "aria-hidden": "true" }, ["版"]));

  const container = el("div", { class: "container", style: "position:relative;z-index:2" });

  /* ---------- I. Hero Section ---------- */
  const hero = el("div", { class: "heritage-hero" });

  // 左上角英文标签
  hero.appendChild(el("div", { class: "heritage-hero-eyebrow" }, ["HERITAGE PORTRAITS · 传承画像"]));

  // 主标题（两行）+ 右侧极简数据统计
  const heroRow = el("div", { class: "heritage-hero-row" });
  heroRow.appendChild(el("h2", { class: "heritage-hero-title" }, [
    el("span", { class: "heritage-hero-title-line heritage-hero-title-ink" }, [i18n.t('heritage.slogan1')]),
    el("span", { class: "heritage-hero-title-line heritage-hero-title-verm" }, [i18n.t('heritage.slogan2')]),
  ]));

  const stats = el("div", { class: "heritage-hero-stats" });
  [
    [String(PEOPLE_STATS.officialCount), i18n.t("heritage.stat.official")],
    [String(PEOPLE_STATS.cityLevel), i18n.t("heritage.stat.city")],
    [String(PEOPLE_STATS.districtLevel), i18n.t("heritage.stat.district")],
    [PEOPLE_STATS.broadCreators + "+", i18n.t("heritage.stat.broad")],
    [PEOPLE_STATS.coreCreators + "+", i18n.t("heritage.stat.core")],
  ].forEach(([v, k]) => stats.appendChild(el("div", { class: "heritage-stat" }, [
    el("span", { class: "heritage-stat-num" }, [v]),
    el("span", { class: "heritage-stat-label" }, [k]),
  ])));
  heroRow.appendChild(stats);
  hero.appendChild(heroRow);

  // 标题下方描述段落
  hero.appendChild(el("p", { class: "heritage-hero-desc" }, [
    "",
  ]));
  container.appendChild(hero);

  /* ---------- II. Section Divider ---------- */
  container.appendChild(el("hr", { class: "heritage-divider" }));
  container.appendChild(el("div", { class: "heritage-archive-head" }, [
    el("span", { class: "heritage-archive-eyebrow" }, ["01 · PORTRAIT ARCHIVE"]),
    el("h3", { class: "heritage-archive-title" }, [i18n.t("heritage.groupTitle")]),
  ]));

  /* ---------- 肖像墙：四列反向循环 ---------- */
  // 将 PEOPLE 均分为 4 列 (每列 3 人，复制一遍实现无缝循环)
  const columns = [];
  for (let c = 0; c < COL_COUNT; c++) {
    const colPeople = PEOPLE.filter((_, i) => i % COL_COUNT === c);
    columns.push(colPeople);
  }

  const wall = el("div", { class: "heritage-wall heritage-wall-scroll", id: "heritageWall" });

  columns.forEach((colPeople, colIdx) => {
    // 方向：偶数列向下,奇数列向上
    const direction = colIdx % 2 === 0 ? "down" : "up";

    const col = el("div", {
      class: `heritage-col heritage-col-${colIdx} heritage-col-${direction}`,
      "data-col": String(colIdx),
      "data-dir": direction,
    });

    // 内部 track：双份人员列表，实现无缝
    const track = el("div", { class: "heritage-col-track" });

    // 把人加两遍，保证循环接缝
    const peopleLoop = [...colPeople, ...colPeople];
    peopleLoop.forEach((p, idxInTrack) => {
      // 计算"真实索引"
      const realIdx = idxInTrack % colPeople.length;
      const originalIndex = colIdx + realIdx * COL_COUNT;
      const original = PEOPLE[originalIndex];

      const card = el("div", {
        class: "portrait-card portrait-card-photo",
        role: "button",
        tabindex: "0",
        "aria-label": (i18n.lang === 'en' && p.enName ? p.enName : p.name) + " 档案",
      });

      const ph = el("div", { class: "ph" });
      ph.appendChild(img(p.img, (i18n.lang === 'en' && p.enName ? p.enName : p.name) + " 艺术化演绎肖像，非本人档案照"));

      if (p.isAI) {
        ph.appendChild(el("div", { class: "ai-tag ai-tag-photo" }, [i18n.t("heritage.aiTag")]));
      }

      // 悬停浮现的 info (替代原来卡片下方 info)
      const overlay = el("div", { class: "portrait-card-overlay" }, [
        el("div", { class: "portrait-card-role-tag" }, [(i18n.lang === 'en' ? p.enRole : p.role)]),
        el("div", { class: "portrait-card-name" }, [(i18n.lang === 'en' && p.enName ? p.enName : p.name)]),
        el("div", { class: "portrait-card-age" }, [(i18n.lang === 'en' ? p.enGender : p.gender) + " · " + (i18n.lang === 'en' ? p.enAge : p.age)]),
      ]);
      ph.appendChild(overlay);

      card.appendChild(ph);

      card.addEventListener("click", () => openPerson(original));
      card.addEventListener("keydown", e => {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openPerson(original); }
      });

      track.appendChild(card);
    });

    col.appendChild(track);

    // hover 整列时暂停动画
    col.addEventListener("mouseenter", () => col.classList.add("paused"));
    col.addEventListener("mouseleave", () => col.classList.remove("paused"));
    col.addEventListener("touchstart", () => col.classList.add("paused"), { passive: true });
    col.addEventListener("touchend", () => col.classList.remove("paused"));

    wall.appendChild(col);
  });

  container.appendChild(wall);

  /* ---------- III. Source Attribution (页面底部) ---------- */
  container.appendChild(el("div", { class: "heritage-source" }, [
    el("span", { class: "heritage-source-label" }, [i18n.t("heritage.source") + "："]),
    el("span", { class: "heritage-source-text" }, [(i18n.lang === 'en' ? PEOPLE_STATS.enNote : PEOPLE_STATS.note)]),
  ]));

  sec.appendChild(container);

  /* ---------- 人物详情 modal ---------- */
  function openPerson(p) {
    store.addHistory({ type: "person", id: p.id, name: (i18n.lang === 'en' && p.enName ? p.enName : p.name) });
    const body = el("div", {});

    // 头部：人像 + 基本信息
    body.appendChild(el("div", { class: "person-detail-head" }, [
      el("div", { class: "person-detail-avatar" }, [img(p.img, (i18n.lang === 'en' && p.enName ? p.enName : p.name) + " 艺术化演绎肖像，非本人档案照")]),
      el("div", { class: "person-detail-meta" }, [
        el("div", { class: "person-detail-badges" }, [
          el("span", { class: "badge badge-cinnabar" }, [i18n.t("heritage.aiTag")]),
          el("span", { class: "badge badge-ochre" }, [(i18n.lang === 'en' ? p.enRole : p.role)]),
        ]),
        el("h3", { class: "person-detail-name" }, [(i18n.lang === 'en' && p.enName ? p.enName : p.name)]),
        el("div", { class: "person-detail-sub" }, [(i18n.lang === 'en' ? p.enLevel : p.level)]),
        el("div", { class: "person-detail-meta-row" }, [
          el("span", {}, [i18n.t("heritage.gender") + ": " + (i18n.lang === 'en' ? p.enGender : p.gender)]),
          el("span", { class: "person-detail-dot" }, ["·"]),
          el("span", {}, [i18n.t("heritage.age") + ": " + (i18n.lang === 'en' ? p.enAge : p.age)]),
        ]),
      ]),
    ]));

    const fields = [
      [i18n.t("heritage.level"), (i18n.lang === 'en' ? p.enLevel : p.level)],
      [i18n.t("heritage.style"), (i18n.lang === 'en' ? p.enStyle : p.style)],
      [i18n.t("heritage.works"), (i18n.lang === 'en' ? p.enWorks : p.works)],
    ];
    fields.forEach(([k, v]) => {
      body.appendChild(el("h4", { class: "person-detail-field-title" }, [
        el("span", { class: "person-detail-bar" }), k,
      ]));
      body.appendChild(el("p", { class: "person-detail-field-body" }, [v]));
    });

    // 联系传承人：跳转文创商城一对一订制区
    const contactBtn = el("button", {
      class: "btn btn-cinnabar",
      style: "width:100%;margin-top:18px;padding:12px;font-size:1rem;letter-spacing:1px;",
      onclick: () => {
        m.close();
        location.hash = "#/customize?heritor=" + p.id;
      },
    }, ["联系传承人 · 定制专属版画"]);
    body.appendChild(el("div", { class: "person-detail-contact" }, [contactBtn]));

    const m = modal({ title: (i18n.lang === 'en' && p.enName ? p.enName : p.name) + " · 人物档案", body, size: "lg" });
  }

  // 检查 hash query 中的 person
  const hashParts = location.hash.split("?");
  if (hashParts[1]) {
    const sp = new URLSearchParams(hashParts[1]);
    const pid = sp.get("person");
    if (pid) {
      const p = PEOPLE.find(x => x.id === pid);
      if (p) setTimeout(() => openPerson(p), 300);
    }
  }

  setTimeout(() => revealAll(sec), 30);
  return sec;
}
