/* 单赛道答题页 */
import { QUIZ_TRACKS } from "../data.js";
import { i18n } from "../i18n.js";
import { el, toast } from "../ui.js";
import { store } from "../store.js";
import { navigate } from "../router.js";

export default function quizArena({ levelId }) {
  const track = QUIZ_TRACKS.find(t => t.id === levelId);
  if (!track) return el("section", { class: "section container" }, [el("div", { class: "empty-state" }, [el("h2", {}, [""]), el("a", { class: "btn btn-ghost", href: "#/quiz" }, [i18n.t("common.back")])])]);

  // 恢复进度
  const saved = store.state.quizProgress[track.id];
  const state = {
    index: saved?.index || 0,
    correct: saved?.correct || 0,
    answered: false,
    selected: -1,
    wrongQs: [],
  };

  const sec = el("section", { class: "section" });
  const container = el("div", { class: "container" });
  container.appendChild(el("div", { style: "margin-bottom:20px" }, [
    el("a", { href: "#/quiz", style: "color:var(--ochre);font-size:.86rem" }, ["‹ " + i18n.t("quiz.title")]),
  ]));

  const arena = el("div", { class: "quiz-arena" });
  const head = el("div", {}, [
    el("div", { style: "display:flex;align-items:center;gap:12px;margin-bottom:8px" }, [
      el("span", { class: "badge badge-cinnabar", style: "font-size:1.4rem;padding:8px 14px" }, [track.ico]),
      el("div", {}, [
        el("h2", { style: "margin:0" }, [(i18n.lang === 'en' ? track.en : track.name)]),
        el("div", { style: "color:var(--muted);font-size:.84rem" }, [track.en + " · 证书材质:" + track.material]),
      ]),
    ]),
  ]);
  arena.appendChild(head);

  const progressEl = el("div", { class: "quiz-progress", id: "q-prog" });
  arena.appendChild(progressEl);

  const qWrap = el("div", { id: "q-wrap" });
  arena.appendChild(qWrap);

  container.appendChild(arena);
  sec.appendChild(container);

  function renderProgress() {
    while (progressEl.firstChild) progressEl.removeChild(progressEl.firstChild);
    track.questions.forEach((_, i) => {
      const bar = el("div", { class: "bar" + (i < state.index ? " done" : i === state.index ? " cur" : "") });
      progressEl.appendChild(bar);
    });
  }

  function renderQuestion() {
    const q = track.questions[state.index];
    while (qWrap.firstChild) qWrap.removeChild(qWrap.firstChild);
    state.answered = false; state.selected = -1;

    qWrap.appendChild(el("div", { style: "font-family:var(--f-mono);font-size:.78rem;color:var(--ochre);margin-bottom:8px" }, [i18n.t("quiz.question", { n: state.index + 1, total: track.questions.length })]));
    qWrap.appendChild(el("div", { class: "quiz-q" }, [(i18n.lang === 'en' && q.enQ ? q.enQ : q.q)]));

    const opts = el("div", { class: "quiz-opts" }, (i18n.lang === 'en' && q.enOpts ? q.enOpts : q.opts).map((opt, i) => {
      const btn = el("button", { class: "quiz-opt", "data-i": String(i) }, [
        el("span", { class: "key" }, [String.fromCharCode(65 + i)]),
        el("span", {}, [opt]),
      ]);
      btn.addEventListener("click", () => answer(i));
      return btn;
    }));
    qWrap.appendChild(opts);

    const explain = el("div", { class: "quiz-explain", id: "q-explain", style: "display:none" });
    qWrap.appendChild(explain);

    const nextBtn = el("button", { class: "btn btn-primary", id: "q-next", style: "display:none;margin-top:16px" }, [state.index === track.questions.length - 1 ? i18n.t("quiz.finish") : i18n.t("quiz.next") + " ›"]);
    nextBtn.addEventListener("click", next);
    qWrap.appendChild(nextBtn);
  }

  function answer(i) {
    if (state.answered) return;
    state.answered = true; state.selected = i;
    const q = track.questions[state.index];
    const opts = qWrap.querySelectorAll(".quiz-opt");
    opts.forEach((o, idx) => {
      o.disabled = true;
      if (idx === q.a) o.classList.add("correct");
      if (idx === i && idx !== q.a) o.classList.add("wrong");
    });
    if (i === q.a) { state.correct++; toast(i18n.t("quiz.correct"), "success"); }
    else { state.wrongQs.push({ q: (i18n.lang === 'en' && q.enQ ? q.enQ : q.q), your: (i18n.lang === 'en' && q.enOpts ? q.enOpts : q.opts)[i], right: (i18n.lang === 'en' && q.enOpts ? q.enOpts : q.opts)[q.a], explain: (i18n.lang === 'en' && q.enExplain ? q.enExplain : q.explain) }); toast(i18n.t("quiz.wrong"), "error"); }

    const ex = qWrap.querySelector("#q-explain");
    ex.style.display = "block";
    ex.innerHTML = "<strong>" + i18n.t("quiz.explain") + "</strong> " + (i18n.lang === 'en' && q.enExplain ? q.enExplain : q.explain);
    qWrap.querySelector("#q-next").style.display = "inline-flex";

    // 保存进度
    store.saveQuizProgress(track.id, { index: state.index + 1, correct: state.correct });
  }

  function next() {
    if (state.index < track.questions.length - 1) {
      state.index++;
      renderProgress();
      renderQuestion();
    } else {
      finish();
    }
  }

  function finish() {
    const total = track.questions.length;
    const accuracy = Math.round((state.correct / total) * 100);
    const passed = accuracy >= 60;
    const level = accuracy >= 90 ? "甲" : accuracy >= 75 ? "乙" : "丙";
    store.finishQuiz(track.id, accuracy, state.wrongQs);

    while (qWrap.firstChild) qWrap.removeChild(qWrap.firstChild);
    qWrap.appendChild(el("div", { style: "text-align:center;padding:40px 20px" }, [
      el("div", { style: "font-size:3rem;margin-bottom:8px;font-family:var(--f-serif);color:" + (passed ? "var(--pine)" : "var(--ochre)") + ";" }, [passed ? "捷" : i18n.t('qa.gradeMian')]),
      el("h2", { style: "margin-bottom:8px" }, [passed ? i18n.t("quiz.passed") : i18n.t("quiz.failed")]),
      el("div", { style: "font-family:var(--f-serif);font-size:3rem;color:" + (passed ? "var(--pine)" : "var(--cinnabar)") + ";font-weight:900;margin:16px 0" }, [accuracy + "%"]),
      el("div", { style: "color:var(--muted);margin-bottom:24px" }, [i18n.t("quiz.score") + ": " + state.correct + " / " + total]),
      passed ? el("a", { class: "btn btn-cinnabar", href: "#/quiz/certificate/" + track.id }, [i18n.t("quiz.cert.view") + " →"]) : null,
      el("div", { style: "margin-top:12px;display:flex;gap:10px;justify-content:center;flex-wrap:wrap" }, [
        el("a", { class: "btn btn-ghost btn-sm", href: "#/quiz/" + track.id }, [i18n.t("quiz.retry")]),
        el("a", { class: "btn btn-ghost btn-sm", href: "#/quiz" }, [i18n.t("common.back")]),
      ]),
    ].filter(Boolean)));

    if (passed) {
      store.addCertificate({
        trackId: track.id, trackName: (i18n.lang === 'en' ? track.en : track.name), material: track.material,
        score: state.correct, accuracy, level,
      });
      toast(i18n.t("quiz.passed"), "success");
    }
  }

  renderProgress();
  renderQuestion();
  return sec;
}
