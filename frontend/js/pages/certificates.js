/* 证书图鉴 */
import { QUIZ_TRACKS } from "../data.js";
import { i18n } from "../i18n.js";
import { el, revealAll } from "../ui.js";
import { store } from "../store.js";

export default function certificates() {
  const sec = el("section", { class: "section" });
  const container = el("div", { class: "container" });
  container.appendChild(el("div", { class: "section-head" }, [
    el("div", { class: "section-title" }, [
      el("span", { class: "eyebrow" }, ["CERTIFICATE GALLERY"]),
      el("h2", {}, [i18n.t("quiz.certs.title")]),
    ]),
    el("p", {}, ["已获得 " + store.state.certificates.length + " / " + QUIZ_TRACKS.length + " · 完成赛道 60% 及以上获得正式证书"]),
  ]));

  const grid = el("div", { class: "cert-grid" });
  const icons = { history: "史", carving: "刀", printing: "印", color: "色", folk: "俗", venue: "馆", talents: "人", global: "扬" };
  QUIZ_TRACKS.forEach(t => {
    const cert = store.state.certificates.find(c => c.trackId === t.id);
    const cell = el("a", {
      class: "cert-thumb" + (cert ? "" : " locked"),
      href: cert ? "#/quiz/certificate/" + t.id : "#/quiz/" + t.id,
    }, [
      el("div", { class: "ico" }, [icons[t.id] || "证"]),
      el("div", { class: "t" }, [(i18n.lang === 'en' ? t.en : t.name)]),
      cert ? el("div", { class: "badge badge-cinnabar", style: "font-size:.7rem" }, [cert.accuracy + "%"]) : el("div", { style: "font-size:.7rem;color:var(--muted)" }, [i18n.t("quiz.cert.locked")]),
    ]);
    grid.appendChild(cell);
  });
  container.appendChild(grid);

  sec.appendChild(container);
  setTimeout(() => revealAll(sec), 30);
  return sec;
}
