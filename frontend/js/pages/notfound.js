/* 404 页面 */
import { i18n } from "../i18n.js";
import { el } from "../ui.js";

export default function notfound() {
  return el("section", { class: "not-found" }, [
    el("div", {}, [
      el("div", { class: "code" }, ["404"]),
      el("div", { class: "seal" }, [i18n.t('notfound.brand')]),
      el("h2", {}, [i18n.t("notfound.title")]),
      el("p", { style: "color:var(--muted);margin:12px 0 24px" }, [i18n.t("notfound.desc")]),
      el("a", { class: "btn btn-primary", href: "#/" }, [i18n.t("notfound.home") + " →"]),
      el("div", { style: "margin-top:32px;display:flex;gap:10px;justify-content:center;flex-wrap:wrap" }, [
        el("a", { class: "pill", href: "#/gallery" }, [i18n.t("nav.gallery")]),
        el("a", { class: "pill", href: "#/studio" }, [i18n.t("nav.studio")]),
        el("a", { class: "pill", href: "#/guide" }, [i18n.t("nav.guide")]),
      ]),
    ]),
  ]);
}
