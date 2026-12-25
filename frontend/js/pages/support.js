/* 帮助与反馈 */
import { i18n } from "../i18n.js";
import { el, toast, formatDate } from "../ui.js";
import { store } from "../store.js";

export default function support() {
  const sec = el("section", { class: "section" });
  const container = el("div", { class: "container" });
  container.appendChild(el("div", { class: "section-head" }, [
    el("div", { class: "section-title" }, [
      el("span", { class: "eyebrow" }, ["HELP & FEEDBACK"]),
      el("h2", {}, [i18n.t("support.title")]),
    ]),
  ]));

  const grid = el("div", { style: "display:grid;grid-template-columns:1.4fr 1fr;gap:32px;align-items:start" });

  // FAQ
  const faqs = [["q1", "a1"], ["q2", "a2"], ["q3", "a3"], ["q4", "a4"]];
  const faqList = el("div", {});
  faqList.appendChild(el("h3", { style: "margin-bottom:16px" }, [i18n.t("support.faq")]));
  faqs.forEach(([q, a], i) => {
    const item = el("div", { class: "faq-item" + (i === 0 ? " open" : "") });
    const qEl = el("div", { class: "faq-q", role: "button", tabindex: "0" }, [i18n.t("support.faq." + q), el("span", { class: "ico" }, ["+"])]);
    const aEl = el("div", { class: "faq-a" }, [el("p", { style: "color:var(--muted);line-height:1.7" }, [i18n.t("support.faq." + a)])]);
    qEl.addEventListener("click", () => { item.classList.toggle("open"); });
    qEl.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); item.classList.toggle("open"); } });
    item.append(qEl, aEl);
    faqList.appendChild(item);
  });
  // 服务状态
  faqList.appendChild(el("div", { style: "margin-top:28px;padding:18px 20px;background:rgba(74,124,89,.1);border:1px solid rgba(74,124,89,.3);border-radius:var(--r-md)" }, [
    el("div", { style: "display:flex;align-items:center;gap:10px;font-weight:600;color:var(--pine)" }, [
      el("span", { style: "width:10px;height:10px;border-radius:50%;background:var(--pine);box-shadow:0 0 0 4px rgba(74,124,89,.2)" }, []),
      i18n.t("support.status.ok"),
    ]),
    el("div", { style: "font-size:.82rem;color:var(--muted);margin-top:6px" }, ["最后检查:" + new Date().toLocaleString()]),
  ]));
  grid.appendChild(faqList);

  // 反馈表单
  const form = el("div", { class: "card", style: "padding:24px" });
  form.appendChild(el("h3", { style: "margin-bottom:6px" }, [i18n.t("support.feedback")]));
  form.appendChild(el("p", { style: "color:var(--muted);font-size:.84rem;margin-bottom:16px" }, [i18n.t("support.feedback.notice")]));
  const types = [i18n.t('support.ft.suggestion'), i18n.t("support.ft.correction"), i18n.t("support.ft.g3d"), i18n.t("support.ft.ux"), i18n.t("support.ft.other")];
  const typeWrap = el("div", { style: "display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px" });
  let type = types[0];
  types.forEach((t, i) => {
    const p = el("button", { class: "pill" + (i === 0 ? " active" : ""), onclick: () => { typeWrap.querySelectorAll(".pill").forEach(x => x.classList.remove("active")); p.classList.add("active"); type = t; } }, [t]);
    typeWrap.appendChild(p);
  });
  form.appendChild(typeWrap);
  const ta = el("textarea", { placeholder: i18n.t("support.feedback.content"), rows: "4", style: "width:100%;padding:12px;border:1px solid var(--line-strong);border-radius:var(--r-md);resize:vertical" });
  form.appendChild(ta);
  form.appendChild(el("button", { class: "btn btn-primary btn-block", style: "margin-top:12px", onclick: () => {
    const content = ta.value.trim();
    if (!content) { toast(i18n.t('support.feedbackEmpty'), "error"); return; }
    const fb = store.addFeedback({ type, content });
    ta.value = "";
    toast(i18n.t("support.feedback.success") + " · " + fb.id, "success");
    renderHistory();
  } }, [i18n.t("support.feedback.submit")]));

  // 历史回执
  const hist = el("div", { id: "fb-history", style: "margin-top:20px" });
  form.appendChild(hist);
  function renderHistory() {
    while (hist.firstChild) hist.removeChild(hist.firstChild);
    const fbs = store.state.feedbacks;
    if (!fbs.length) return;
    hist.appendChild(el("div", { style: "font-size:.84rem;color:var(--muted);margin-bottom:8px" }, [i18n.t('support.localReceipt')]));
    fbs.slice(0, 5).forEach(fb => {
      hist.appendChild(el("div", { style: "padding:10px 12px;background:var(--paper);border-radius:var(--r-sm);margin-bottom:6px;font-size:.82rem" }, [
        el("div", { style: "display:flex;justify-content:space-between" }, [
          el("span", { class: "badge", style: "font-size:.7rem" }, [fb.type]),
          el("span", { style: "color:var(--muted);font-size:.72rem" }, [formatDate(fb.createdAt)]),
        ]),
        el("div", { style: "margin-top:4px;color:var(--muted)" }, [fb.content.slice(0, 50) + "…"]),
        el("div", { style: "font-family:var(--f-mono);font-size:.72rem;color:var(--ochre);margin-top:2px" }, [fb.id]),
      ]));
    });
  }
  renderHistory();
  grid.appendChild(form);

  container.appendChild(grid);
  sec.appendChild(container);
  return sec;
}
