/* 单张证书页面 — 使用与预览完全一致的横版专属证书 */
import { QUIZ_TRACKS } from "../data.js";
import { i18n } from "../i18n.js";
import { el } from "../ui.js";
import { store } from "../store.js";

export default function certificate({ id }) {
  const track = QUIZ_TRACKS.find(t => t.id === id);
  const certRecord = Array.isArray(store.state.certificates)
    ? store.state.certificates.find(c => c.trackId === id)
    : null;
  const profile = store.state.profile;

  const sec = el("section", { class: "section" });
  const container = el("div", { class: "container" });
  container.appendChild(el("div", { style: "margin-bottom:20px" }, [
    el("a", { href: "#/quiz/certificates", style: "color:var(--ochre);font-size:.86rem" }, ["\u2039 " + i18n.t("quiz.certs.title")]),
  ]));

  if (!track) {
    container.appendChild(el("div", { class: "empty-state" }, [el("h2", {}, [""])]));
    sec.appendChild(container); return sec;
  }

  const paper = el("div", { class: "cert-page" });
  const certWrap = el("div", { class: "cert-paper" });

  if (!certRecord) {
    // 未获得状态：展示统一的预览版（同样的花纹样式，无姓名编号）
    certWrap.appendChild(createLandscapeCertificate(track, false, null, profile));
  } else {
    // 正式获得：展示带姓名、编号、分数的完整证书（花纹配色一致）
    certWrap.appendChild(createLandscapeCertificate(track, true, certRecord, profile));
  }

  paper.appendChild(certWrap);
  container.appendChild(paper);
  sec.appendChild(container);
  return sec;
}

function rankByAccuracy(acc) {
  if (acc == null) return { title: i18n.t("cert.pending"), level: "—", detail: "完成挑战后授予" };
  if (acc >= 100) return { title: "", level: "S",  detail: "全卷满分,匠心独运" };
  if (acc >= 90)  return { title: "", level: "A+", detail: "融会贯通,出类拔萃" };
  if (acc >= 80)  return { title: "", level: "A",  detail: "博采众长,技艺精熟" };
  if (acc >= 70)  return { title: "版画学士", level: "B+", detail: "稳步精进,初具风骨" };
  if (acc >= 60)  return { title: "版画探索者", level: "B", detail: "初窥门径,以资鼓励" };
  return { title: "版画见习生", level: "C", detail: "勤修习,前路可期" };
}

/* 根据主题 motif 生成纯线条花纹 SVG（不用文字） */
function buildMotifSVG(motif, color) {
  const paths = {
    "年轮": `}}")}") }<g fill="none' stroke='${color}' stroke-width='1.3' opacity='.4'>
      <circle cx='60' cy='60' r='8'/><circle cx='60' cy='60' r='18'/>
      <circle cx='60' cy='60' r='28'/><circle cx='60' cy='60' r='38'/>
      <circle cx='60' cy='60' r='48'/></g>`,
    "木纹": `<g fill='none' stroke='${color}' stroke-width='1' opacity='.4'>
      <path d='M10 15 Q60 35 110 15 M10 35 Q60 55 110 35 M10 55 Q60 75 110 55 M10 75 Q60 95 110 75 M10 95 Q60 115 110 95'/>
      <path d='M10 25 Q60 45 110 25 M10 45 Q60 65 110 45 M10 65 Q60 85 110 65 M10 85 Q60 105 110 85'/></g>`,
    "朱拓": `<g fill='none' stroke='${color}' stroke-width='1.2' opacity='.4'>
      <path d='M10 60 Q30 30 60 60 Q90 90 110 60'/>
      <path d='M5 30 Q25 5 50 30 Q75 55 95 30'/>
      <path d='M0 90 Q25 60 50 90 Q75 120 100 90'/>
      <circle cx='60' cy='60' r='3'/></g>`,
    "彩绘": `<g fill='none' stroke='${color}' stroke-width='1.1' opacity='.4'>
      <path d='M10 10 L110 110 M10 50 L70 110 M50 10 L110 70'/>
      <path d='M110 10 L10 110 M70 10 L10 70 M110 50 L50 110'/>
      <circle cx='60' cy='60' r='6'/></g>`,
    "苗绣": `<g fill='none' stroke='${color}' stroke-width='1.1' opacity='.4'>
      <path d='M60 10 L110 60 L60 110 L10 60 Z'/>
      <path d='M60 30 L90 60 L60 90 L30 60 Z'/>
      <path d='M30 10 L90 10 M10 30 L10 90 M110 30 L110 90 M30 110 L90 110'/></g>`,
    "青瓦": `<g fill='none' stroke='${color}' stroke-width='1.2' opacity='.4'>
      <path d='M10 20 Q35 5 60 20 Q85 5 110 20'/>
      <path d='M10 40 Q35 25 60 40 Q85 25 110 40'/>
      <path d='M10 60 Q35 45 60 60 Q85 45 110 60'/>
      <path d='M10 80 Q35 65 60 80 Q85 65 110 80'/>
      <path d='M10 100 Q35 85 60 100 Q85 85 110 100'/></g>`,
    "牡丹": `<g fill='none' stroke='${color}' stroke-width='1.2' opacity='.4'>
      <path d='M60 20 C80 20 90 40 60 50 C30 40 40 20 60 20'/>
      <path d='M60 50 C90 50 100 70 70 80 C50 70 40 60 60 50'/>
      <path d='M60 50 C30 50 20 70 50 80 C70 70 80 60 60 50'/>
      <circle cx='60' cy='55' r='6'/></g>`,
    "航海": `<g fill='none' stroke='${color}' stroke-width='1.1' opacity='.4'>
      <path d='M0 40 Q20 30 40 40 Q60 50 80 40 Q100 30 120 40'/>
      <path d='M0 60 Q20 50 40 60 Q60 70 80 60 Q100 50 120 60'/>
      <path d='M0 80 Q20 70 40 80 Q60 90 80 80 Q100 70 120 80'/>
      <path d='M60 10 L60 30 M55 25 L60 10 L65 25'/></g>`,
  };
  const inner = paths[motif] || paths["年轮"];
  return `<svg viewBox='0 0 120 120' xmlns='http://www.w3.org/2000/svg'>${inner}</svg>`;
}

/* ============== 横版证书工厂（与 quiz.js createCertificate 保持统一结构） ============== */
function createLandscapeCertificate(track, achieved, certRecord, profile) {
  const trackDesigns = {
    history: { primary: "#A52A2A", motif: "年轮" },
    carving: { primary: "#7B4A2C", motif: "木纹" },
    printing: { primary: "#C91F37", motif: "朱拓" },
    color: { primary: "#8B6914", motif: "彩绘" },
    folk: { primary: "#2D5F3F", motif: "苗绣" },
    venue: { primary: "#4E5B8C", motif: "青瓦" },
    talents: { primary: "#C25A7A", motif: "牡丹" },
    global: { primary: "#2A4A6E", motif: "航海" },
  };

  const design = trackDesigns[track.id] || trackDesigns.history;
  const rank = rankByAccuracy(certRecord ? certRecord.accuracy : null);

  const nickname = profile && profile.nickname ? profile.nickname : "刻镜访客";
  const scoreText = achieved && certRecord && certRecord.score != null
    ? `${certRecord.score} / ${track.questions.length}`
    : "— —";
  const accuracyText = achieved && certRecord && certRecord.accuracy != null
    ? `${certRecord.accuracy}%`
    : "— —";
  const levelText = achieved ? `${rank.level} 级` : "— —";
  const certNoText = achieved && certRecord && certRecord.certNo ? certRecord.certNo : "待颁发";
  // 当日日期（颁发态用记录日期，预览态用今天）
  const dateText = achieved && certRecord && certRecord.date ? certRecord.date
    : new Date().toLocaleDateString("zh-CN", { year: "numeric", month: "long", day: "numeric" });
  const titleText = achieved ? rank.title : "待颁发";
  const titleDesc = achieved ? rank.detail : "完成挑战后授予称号";

  // 祝贺语 + 主题 + 用户名称
  const bodyText = achieved
    ? `兹证明「${nickname}」完成「${(i18n.lang === 'en' ? track.en : track.name)}」赛道全部研修内容，考核成绩合格，特授予「${rank.title}」称号，以资鼓励。`
    : `「${nickname}」完成「${(i18n.lang === 'en' ? track.en : track.name)}」赛道全部挑战并达标后，将正式颁发结业证书。`;

  // 花纹 SVG 图案（纯线条，不用文字）
  const motifSVG = buildMotifSVG(design.motif, "#FFFBF2");
  const motifDataUri = `data:image/svg+xml;utf8,${encodeURIComponent(motifSVG)}`;

  const cert = el("div", {
    class: "certificate certificate-landscape track-cert-" + track.id,
    style: `
      --cert-primary: ${design.primary};
      background: ${design.primary};
      background-image: url("${motifDataUri}");
      background-size: 200px 200px;
      background-repeat: repeat;
    `,
  }, [
    // 花纹外层边框
    el("div", { class: "cert-pattern-frame", style: `border-color: rgba(255,251,242,.25)` }),
    // 四角装饰
    el("div", { class: "cert-corner cert-corner-tl", style: `background-image: linear-gradient(#FFFBF2,#FFFBF2), linear-gradient(#FFFBF2,#FFFBF2); background-size: 26px 2px, 2px 26px; background-repeat: no-repeat; background-position: 0 0;` }),
    el("div", { class: "cert-corner cert-corner-tr", style: `background-image: linear-gradient(#FFFBF2,#FFFBF2), linear-gradient(#FFFBF2,#FFFBF2); background-size: 26px 2px, 2px 26px; background-repeat: no-repeat; background-position: 100% 0;` }),
    el("div", { class: "cert-corner cert-corner-bl", style: `background-image: linear-gradient(#FFFBF2,#FFFBF2), linear-gradient(#FFFBF2,#FFFBF2); background-size: 26px 2px, 2px 26px; background-repeat: no-repeat; background-position: 0 100%;` }),
    el("div", { class: "cert-corner cert-corner-br", style: `background-image: linear-gradient(#FFFBF2,#FFFBF2), linear-gradient(#FFFBF2,#FFFBF2); background-size: 26px 2px, 2px 26px; background-repeat: no-repeat; background-position: 100% 100%;` }),

    // 中央花纹水印（SVG 图案，不用文字）
    el("div", {
      class: "cert-center-watermark",
      style: `opacity: 0.1; display: flex; align-items: center; justify-content: center; pointer-events: none;`,
      html: motifSVG.replace(/opacity='0?\.\d+'/g, "opacity='0.12'").replace(/stroke-width='[^']+'/g, "stroke-width='2'"),
    }),

    // 顶部横幅
    el("div", {
      class: "cert-header-band",
      style: `
        background: linear-gradient(90deg, transparent, rgba(255,251,242,.08), transparent);
        border-top: 1px solid rgba(255,251,242,.2);
        border-bottom: 1px solid rgba(255,251,242,.2);
      `,
    }, [
      el("span", { class: "cert-header-word cert-header-left", style: "color:#FFFBF2" }, ["綦"]),
      el("span", { class: "cert-header-word", style: "color:rgba(255,251,242,.7)" }, ["彩"]),
      el("span", { class: "cert-header-word", style: "color:#FFFBF2" }, ["版"]),
      el("span", { class: "cert-header-word cert-header-right", style: "color:rgba(255,251,242,.7)" }, ["韵"]),
    ]),

    // 中央主体（无左下印章列，内容居中）
    el("div", { class: "cert-main-col cert-main-full" }, [
      el("div", { class: "cert-eyebrow-small", style: "color:rgba(255,251,242,.6)" }, [i18n.t('quiz.certBanner')]),
      el("div", { class: "cert-title", style: "color:#FFFBF2" }, [i18n.t('quiz.cert')]),
      el("div", { class: "cert-subtitle", style: "color:#FFFBF2" }, [(i18n.lang === 'en' ? track.en : track.name)]),
      el("div", { class: "cert-track-en", style: "color:rgba(255,251,242,.7)" }, [track.en]),

      el("div", {
        class: "cert-divider",
        style: `background: linear-gradient(90deg, transparent, rgba(255,251,242,.4), transparent);`,
      }, [
        el("span", { style: `color: rgba(255,251,242,.6); background: ${design.primary};` }, ["◆"]),
      ]),

      // 祝贺语 + 称号
      el("div", { class: "cert-award-title-wrap" }, [
        el("div", { class: "cert-grant-label", style: "color:rgba(255,251,242,.7)" }, ["兹 授 予"]),
        el("div", { class: "cert-award-title", style: "color:#FFFBF2" }, [titleText]),
        el("div", { class: "cert-award-desc", style: "color:rgba(255,251,242,.7)" }, [titleDesc]),
      ]),

      // 正文（祝贺语 + 主题 + 用户名）
      el("div", { class: "cert-body" }, [
        el("p", { style: "color:rgba(255,251,242,.85)" }, [bodyText]),
      ]),

      // 成绩三栏
      el("div", {
        class: "cert-result-grid",
        style: `border-color: rgba(255,251,242,.2);`,
      }, [
        el("div", { class: "cert-result-item" }, [
          el("span", { class: "cert-result-label", style: "color:rgba(255,251,242,.6)" }, ["考核成绩"]),
          el("span", { class: "cert-result-value", style: "color:#FFFBF2" }, [scoreText]),
        ]),
        el("div", { class: "cert-result-item cert-result-item-mid" }, [
          el("span", { class: "cert-result-label", style: "color:rgba(255,251,242,.6)" }, ["正确率"]),
          el("span", { class: "cert-result-value", style: "color:#FFFBF2" }, [accuracyText]),
        ]),
        el("div", { class: "cert-result-item" }, [
          el("span", { class: "cert-result-label", style: "color:rgba(255,251,242,.6)" }, ["评定等级"]),
          el("span", { class: "cert-result-value", style: "color:#FFFBF2" }, [levelText]),
        ]),
      ]),
    ]),

    // 底部署名：【左】编号 / 【右】当日日期 + 刻镜・新生数字体验中心
    el("div", { class: "cert-sign-footer cert-sign-footer-new" }, [
      el("div", { class: "cert-slot cert-slot-left" }, [
        el("span", { class: "cert-slot-label", style: "color:rgba(255,251,242,.6)" }, ["证书编号"]),
        el("span", { class: "cert-slot-value cert-no-code", style: "color:#FFFBF2" }, [certNoText]),
      ]),
      el("div", { class: "cert-slot cert-slot-right" }, [
        el("div", {}, [
          el("span", { class: "cert-slot-label", style: "color:rgba(255,251,242,.6)" }, ["颁发日期"]),
          el("span", { class: "cert-slot-value cert-date", style: "color:#FFFBF2" }, [dateText]),
        ]),
        el("div", {
          class: "cert-platform-brand",
          style: "color:#FFFBF2; border-color: rgba(255,251,242,.3); margin-top: 8px;",
        }, ["刻镜・新生数字体验中心"]),
      ]),
    ]),
  ]);

  return cert;
}
