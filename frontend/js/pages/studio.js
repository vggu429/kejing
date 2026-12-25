/* ============================================================
   版画创作工坊 — 沉浸式全屏
   绘 / 刻 / 墨 / 印 / 成品
   所有步骤共享同一份绘制数据层,切换不清空。
   ============================================================ */
import { i18n } from "../i18n.js?v=11";
import { el, toast } from "../ui.js?v=5";
import { store } from "../store.js?v=5";
import { navigate } from "../router.js?v=5";

const CW = 540, CH = 720;
const COLORS = [
  { id: "cinnabar", name: "朱砂红", hex: "#B71C1C" },
  { id: "yellow", name: "藤黄", hex: "#D4A017" },
  { id: "azure", name: "石青", hex: "#1E3A5F" },
  { id: "indigo", name: "花青", hex: "#1B4D3E" },
  { id: "ningye", name: "凝夜紫", hex: "#422256" },
  { id: "ochre", name: "赭石", hex: "#8B4513" },
  { id: "ink", name: "墨黑", hex: "#1A1A1A" },
  { id: "white", name: "钛白", hex: "#F5F0E8" },
  { id: "tianpiao", name: "天青", hex: "#d5ebe1" },
  { id: "shiyangjin", name: "桃红", hex: "#f4abac" },
  { id: "qingbi", name: "青碧", hex: "#47b79c" },
  { id: "zhuyantuo", name: "橘赭", hex: "#f29a76" },
];
const ICON_SOUND_ON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16 8.5a4 4 0 0 1 0 7"/><path d="M19 6a7.5 7.5 0 0 1 0 12"/></svg>`;
const ICON_SOUND_OFF = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z"/><line x1="16" y1="9" x2="22" y2="15"/><line x1="22" y1="9" x2="16" y2="15"/></svg>`;
const ICON_SAVE = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><path d="M17 21v-8H7v8"/><path d="M7 3v5h8"/></svg>`;
const ICON_RESET = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>`;

const CARDS = [
  { id: "kraft", name: "牛皮卡纸", hex: "#C8A574" },  // 默认：回暖棕牛皮，木板底不再默认变黑
  { id: "black", name: "纯黑卡纸", hex: "#0E0E0E" },  // 保留纯黑卡纸选项（替换原 kraft 位置需求）
  { id: "red",   name: "朱砂红卡纸", hex: "#6B1F1F" },
  { id: "white", name: "素白宣纸",   hex: "#FFF8F0" },
];

// 预设线稿 — 农家四大主题（丰富线条层次，乡村特色）
const PRESETS = [
  {
    id: "empty",
    key: "studio.preset.empty",
    labelKey: "studio.presetEmptyLabel",
    descKey: "",
    iconKey: "",
    theme: "empty",
    svg: "",
  },
  {
    id: "scenery",
    key: "studio.preset.scenery",
    labelKey: "studio.presetSceneryLabel",
    descKey: "studio.presetSceneryDesc",
    iconKey: "studio.presetSceneryIcon",
    theme: "scenery",
    // 乡村风景：远山层峦 + 梯田 + 溪流 + 树木 + 飞鸟
    svg: `<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="0.8" stroke-linecap="round" stroke-linejoin="round">
      <path d="M0 55 L12 42 L22 50 L35 35 L48 48 L60 38 L72 46 L85 33 L100 50"/>
      <path d="M0 62 L8 55 L18 60 L30 50 L42 58 L55 48 L68 56 L82 45 L100 58"/>
      <path d="M0 70 L10 66 L20 70 L32 62 L44 68 L58 60 L70 66 L84 58 L100 68"/>
      <path d="M15 50 L15 75"/>
      <path d="M12 52 Q15 48 18 52"/>
      <path d="M10 55 Q15 51 20 55"/>
      <path d="M8 58 Q15 54 22 58"/>
      <path d="M65 52 L65 80"/>
      <path d="M60 54 Q65 50 70 54"/>
      <path d="M58 57 Q65 53 72 57"/>
      <path d="M55 60 Q65 56 75 60"/>
      <path d="M88 55 L88 78"/>
      <path d="M85 56 Q88 53 91 56"/>
      <path d="M83 58 Q88 55 93 58"/>
      <path d="M25 78 Q30 74 35 78 Q40 74 45 78 Q50 74 55 78 Q60 74 65 78 Q70 74 75 78 Q80 74 85 78"/>
      <path d="M20 82 Q28 80 36 82 Q44 80 52 82 Q60 80 68 82 Q76 80 84 82"/>
      <path d="M5 88 L95 88"/>
      <path d="M70 22 Q72 18 75 22"/>
      <path d="M75 25 Q78 21 81 25"/>
      <path d="M65 28 L68 25 L71 28"/>
      <path d="M82 20 L85 17 L88 20"/>
      <path d="M30 72 Q35 68 40 72 L40 80 L30 80 Z"/>
      <path d="M33 72 L33 80"/>
      <path d="M37 72 L37 80"/>
      <path d="M50 75 Q55 71 60 75 L60 82 L50 82 Z"/>
      <path d="M53 75 L53 82"/>
      <path d="M57 75 L57 82"/>
      <path d="M10 85 Q8 88 10 92"/>
      <path d="M90 85 Q92 88 90 92"/>
      <path d="M40 50 Q42 45 44 50"/>
      <path d="M38 52 Q42 48 46 52"/>
      <path d="M36 54 Q42 50 48 54"/>
      <path d="M35 56 Q42 52 49 56"/>
      <path d="M34 58 Q42 54 50 58"/>
    </svg>`,
  },
  {
    id: "farming",
    key: "studio.preset.farming",
    labelKey: "studio.presetFarmingLabel",
    descKey: "studio.presetFarmingDesc",
    iconKey: "studio.presetFarmingIcon",
    theme: "farming",
    // 农活场景：农夫荷锄 + 水牛 + 稻田 + 谷堆 + 太阳
    svg: `<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="0.8" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="78" cy="20" r="5"/>
      <path d="M78 15 L78 12"/>
      <path d="M82 18 L85 16"/>
      <path d="M74 18 L71 16"/>
      <path d="M82 22 L85 24"/>
      <path d="M74 22 L71 24"/>
      <path d="M78 25 L78 28"/>
      <path d="M75 30 Q75 26 78 26 Q81 26 81 30"/>
      <path d="M72 33 L75 30 L81 30 L84 33"/>
      <path d="M73 33 L73 42"/>
      <path d="M83 33 L83 42"/>
      <path d="M73 37 L68 45 L66 55"/>
      <path d="M83 37 L88 45 L90 55"/>
      <path d="M73 42 L78 48 L83 42"/>
      <path d="M78 48 L78 62"/>
      <path d="M73 55 L70 65"/>
      <path d="M83 55 L86 65"/>
      <path d="M73 62 L70 72"/>
      <path d="M83 62 L86 72"/>
      <path d="M68 45 L66 42 L64 45"/>
      <path d="M88 45 L90 42 L92 45"/>
      <path d="M10 72 Q15 68 20 72 Q25 68 30 72 Q35 68 40 72"/>
      <path d="M40 72 Q45 68 50 72 Q55 68 60 72"/>
      <path d="M5 78 Q15 76 25 78 Q35 76 45 78 Q55 76 65 78"/>
      <path d="M5 83 Q15 81 25 83 Q35 81 45 83 Q55 81 65 83"/>
      <path d="M5 88 Q15 86 25 88 Q35 86 45 88 Q55 86 65 88"/>
      <path d="M92 70 Q95 65 98 70"/>
      <path d="M90 72 Q94 68 98 72"/>
      <path d="M88 75 Q94 70 98 75"/>
      <path d="M85 78 Q94 72 98 78"/>
      <path d="M82 72 L82 90"/>
      <path d="M95 72 L95 90"/>
      <path d="M82 72 Q88 68 95 72"/>
      <path d="M85 78 L92 78"/>
      <path d="M86 84 L91 84"/>
      <path d="M20 90 L25 80 L30 85 L35 78 L40 88 L45 82 L50 90"/>
      <path d="M18 90 L52 90"/>
      <path d="M28 88 L28 78"/>
      <path d="M38 88 L38 80"/>
      <path d="M45 90 L48 85 L52 90"/>
      <path d="M55 92 L60 85 L65 92"/>
      <path d="M53 92 L67 92"/>
      <path d="M60 85 L60 80"/>
      <path d="M58 82 L62 82"/>
      <path d="M0 95 L100 95"/>
      <path d="M30 60 Q32 56 34 60"/>
      <path d="M28 62 Q32 58 36 62"/>
      <path d="M26 64 Q32 60 38 64"/>
    </svg>`,
  },
  {
    id: "cottage",
    key: "studio.preset.cottage",
    labelKey: "studio.presetCottageLabel",
    descKey: "studio.presetCottageDesc",
    iconKey: "studio.presetCottageIcon",
    theme: "cottage",
    // 乡村建筑：民居 + 谷仓 + 石桥 + 篱笆 + 炊烟
    svg: `<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="0.8" stroke-linecap="round" stroke-linejoin="round">
      <path d="M20 40 L20 25 L35 15 L50 25 L50 40"/>
      <path d="M20 25 L35 15 L50 25"/>
      <path d="M35 15 L35 8"/>
      <path d="M32 10 L38 10"/>
      <path d="M35 8 Q33 5 35 2 Q37 5 35 8"/>
      <path d="M25 30 L25 40 L30 40 L30 30 Z"/>
      <path d="M40 30 L40 40 L45 40 L45 30 Z"/>
      <path d="M27 32 L27 38"/>
      <path d="M23 32 L27 32"/>
      <path d="M42 32 L42 38"/>
      <path d="M42 35 L45 35"/>
      <path d="M32 40 L32 52 L38 52 L38 40"/>
      <path d="M33 42 L33 52"/>
      <path d="M37 42 L37 52"/>
      <path d="M20 40 L50 40"/>
      <path d="M55 35 L55 25 L65 18 L75 25 L75 35"/>
      <path d="M55 25 L65 18 L75 25"/>
      <path d="M60 28 L60 35 L64 35 L64 28 Z"/>
      <path d="M68 28 L68 35 L72 35 L72 28 Z"/>
      <path d="M62 30 L62 35"/>
      <path d="M70 30 L70 35"/>
      <path d="M55 35 L75 35"/>
      <path d="M58 35 L58 45 L62 45 L62 35"/>
      <path d="M10 55 Q15 50 20 55 Q25 50 30 55 Q35 50 40 55"/>
      <path d="M5 60 Q12 55 20 60 Q28 55 35 60 Q42 55 50 60"/>
      <path d="M5 65 Q12 60 20 65 Q28 60 35 65 Q42 60 50 65"/>
      <path d="M8 55 L8 70"/>
      <path d="M14 55 L14 70"/>
      <path d="M20 55 L20 70"/>
      <path d="M26 55 L26 70"/>
      <path d="M32 55 L32 70"/>
      <path d="M38 55 L38 70"/>
      <path d="M44 55 L44 70"/>
      <path d="M60 60 Q65 55 70 60 Q75 55 80 60"/>
      <path d="M58 65 Q65 60 72 65 Q80 60 88 65"/>
      <path d="M62 60 L62 75"/>
      <path d="M68 60 L68 75"/>
      <path d="M74 60 L74 75"/>
      <path d="M80 60 L80 75"/>
      <path d="M86 60 L86 75"/>
      <path d="M45 72 Q50 68 55 72 Q60 68 65 72 Q70 68 75 72 Q80 68 85 72 Q90 68 95 72"/>
      <path d="M40 78 Q50 74 60 78 Q70 74 80 78 Q90 74 100 78"/>
      <path d="M0 85 L100 85"/>
      <path d="M30 75 Q32 70 35 75"/>
      <path d="M28 77 Q32 73 36 77"/>
      <path d="M26 79 Q32 75 38 79"/>
      <path d="M70 75 Q72 70 75 75"/>
      <path d="M68 77 Q72 73 76 77"/>
      <path d="M66 79 Q72 75 78 79"/>
      <path d="M50 88 Q52 84 54 88"/>
      <path d="M48 90 Q52 86 56 90"/>
      <path d="M46 92 Q52 88 58 92"/>
      <path d="M44 94 Q52 90 60 94"/>
    </svg>`,
  },
  {
    id: "livestock",
    key: "studio.preset.livestock",
    labelKey: "studio.presetLivestockLabel",
    descKey: "studio.presetLivestockDesc",
    iconKey: "studio.presetLivestockIcon",
    theme: "livestock",
    // 家禽家畜：公鸡 + 鸭子 + 牛 + 羊 + 草地
    svg: `<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="0.8" stroke-linecap="round" stroke-linejoin="round">
      <path d="M20 35 Q18 30 22 28 Q26 30 24 35"/>
      <path d="M24 30 L28 25"/>
      <path d="M22 28 L20 23"/>
      <path d="M24 35 L24 50"/>
      <path d="M22 38 Q18 36 16 40"/>
      <path d="M24 40 Q30 36 36 40"/>
      <path d="M24 45 L30 48 L35 45"/>
      <path d="M22 50 L22 60"/>
      <path d="M26 50 L26 60"/>
      <path d="M20 60 Q18 58 16 60"/>
      <path d="M28 60 Q30 58 32 60"/>
      <path d="M15 48 Q12 46 10 50"/>
      <path d="M22 32 L20 28"/>
      <path d="M26 32 L28 28"/>
      <path d="M55 40 Q52 36 56 34 Q60 36 57 40"/>
      <path d="M57 34 L60 30"/>
      <path d="M55 40 L55 55"/>
      <path d="M53 43 Q49 41 47 45"/>
      <path d="M57 44 Q63 40 69 44"/>
      <path d="M55 50 L62 53 L68 50"/>
      <path d="M53 55 L51 65"/>
      <path d="M57 55 L59 65"/>
      <path d="M51 65 Q49 63 47 65"/>
      <path d="M59 65 Q61 63 63 65"/>
      <path d="M62 38 L60 34"/>
      <path d="M65 38 L67 34"/>
      <path d="M70 55 Q67 52 72 50 Q78 52 75 55"/>
      <path d="M75 50 L78 46"/>
      <path d="M72 55 L70 70"/>
      <path d="M76 55 L78 70"/>
      <path d="M68 58 Q64 56 62 60"/>
      <path d="M73 60 Q80 56 86 60"/>
      <path d="M70 65 L76 68 L82 65"/>
      <path d="M68 70 L66 82"/>
      <path d="M78 70 L80 82"/>
      <path d="M66 82 Q64 80 62 82"/>
      <path d="M80 82 Q82 80 84 82"/>
      <path d="M82 50 L85 46"/>
      <path d="M84 53 L87 50"/>
      <path d="M30 70 Q35 67 40 70 Q45 67 50 70"/>
      <path d="M50 70 Q55 67 60 70 Q65 67 70 70"/>
      <path d="M5 75 Q12 72 20 75 Q28 72 35 75 Q42 72 50 75"/>
      <path d="M50 75 Q58 72 65 75 Q72 72 80 75 Q88 72 95 75"/>
      <path d="M5 80 Q12 78 20 80 Q28 78 35 80 Q42 78 50 80"/>
      <path d="M50 80 Q58 78 65 80 Q72 78 80 80 Q88 78 95 80"/>
      <path d="M0 88 L100 88"/>
      <path d="M0 92 L100 92"/>
      <path d="M15 85 Q17 82 19 85"/>
      <path d="M13 87 Q17 84 21 87"/>
      <path d="M11 89 Q17 86 23 89"/>
      <path d="M40 85 Q42 82 44 85"/>
      <path d="M38 87 Q42 84 46 87"/>
      <path d="M36 89 Q42 86 48 89"/>
      <path d="M85 85 Q87 82 89 85"/>
      <path d="M83 87 Q87 84 91 87"/>
      <path d="M81 89 Q87 86 93 89"/>
      <path d="M10 50 Q12 47 14 50"/>
      <path d="M8 52 Q12 49 16 52"/>
      <path d="M6 54 Q12 51 18 54"/>
      <path d="M45 50 Q47 47 49 50"/>
      <path d="M43 52 Q47 49 51 52"/>
      <path d="M41 54 Q47 51 53 54"/>
    </svg>`,
  },
];

// 步骤元数据
const STEPS = [
  { num: "01", name: "studio.step1", icon: "绘", hint: "studio.hint1", status: "studio.statusIdle" },
  { num: "02", name: "studio.step2", icon: "刻", hint: "studio.hint2", status: "studio.statusIdle" },
  { num: "03", name: "studio.step3", icon: "色", hint: "studio.hint3", status: "studio.statusIdle" },
  { num: "04", name: "studio.step4", icon: "印", hint: "studio.hint4", status: "studio.statusIdle" },
  { num: "05", name: "studio.step5", icon: "藏", hint: "studio.hint5", status: "studio.statusIdle" },
];

export default function studio(params, mainEl) {
  const wrap = el("div", { class: "studio-shell", "aria-label": i18n.t("studio.workshop") });
  if (mainEl) mainEl.appendChild(wrap);

  // ---------- 状态 ----------
  const state = {
    step: 1,
    tool: "brush",
    carveMode: "yin",
    brushSize: 6,
    knifeSize: 8,
    rollerSize: 50,
    color: COLORS[0].hex,
    card: CARDS[0],
    mirror: false,
    printing: false,
    preset: "empty",
    density: 50,
    smooth: 50,
    pressure: 50,
    soundOn: false,
    lifted: false,        // 步骤4: 是否已揭起卡纸
    workSaved: false,     // 作品是否已自动保存
    // 操作计数器（增量模型基础）
    strokeCount: 0,       // 步骤1: 绘制笔数
    knifeCount: 0,        // 步骤2: 刻刀次数
    inkStrokeCount: 0,    // 步骤3: 上墨笔数
    colorSet: new Set(),  // 步骤3: 已用色数
    pressCount: 0,        // 步骤4: 拓印次数
    // 步骤锁定与完成度追踪
    stepCompleted: [false, false, false, false, false],
    maxUnlockedStep: 1,   // 当前可访问的最大步骤
    panelCollapsed: false,
    quoteExpanded: false,
  };

  // 各步骤进度增量配置（每笔操作增加的百分比）
  const PROGRESS_INC = {
    1: 12,  // 绘制线稿：每笔 +12% → 约9笔完成
    2: 14,  // 刻板：每刀 +14% → 约8刀完成
    3: 12,  // 上墨：每笔 +12% → 约9笔完成
    4: 12,  // 拓印：每次 +12% → 约9次完成
  };

  // 计算指定步骤的完成进度（0-100，基于操作次数增量模型）
  function getStepProgress(step) {
    const s = step || state.step;
    if (s === 1) return Math.min(100, state.strokeCount * PROGRESS_INC[1]);
    if (s === 2) return Math.min(100, state.knifeCount * PROGRESS_INC[2]);
    if (s === 3) return Math.min(100, state.inkStrokeCount * PROGRESS_INC[3]);
    if (s === 4) return Math.min(100, state.pressCount * PROGRESS_INC[4]);
    if (s === 5) return 100;
    return 0;
  }

  // 检查当前步骤是否有操作记录（落下第一笔即可解锁下一步）
  function checkStepCompletion() {
    const s = state.step;
    if (s >= 5) return;
    
    // 判断当前步骤是否已有操作（第一笔即可解锁）
    let hasOperation = false;
    if (s === 1) hasOperation = state.strokeCount >= 1;
    else if (s === 2) hasOperation = state.knifeCount >= 1;
    else if (s === 3) hasOperation = state.inkStrokeCount >= 1;
    else if (s === 4) hasOperation = state.pressCount >= 1 && state.lifted; // 步骤4必须揭起卡纸后才能解锁
    
    if (hasOperation && s >= state.maxUnlockedStep && s < 5) {
      state.maxUnlockedStep = s + 1;
    }
    
    // 进度达到100%时标记完成
    const progress = getStepProgress(s);
    if (progress >= 100 && !state.stepCompleted[s - 1]) {
      state.stepCompleted[s - 1] = true;
      toast(i18n.t("studio.progress.complete"), "success");
    }
    
    // 每次操作后更新步骤锁定状态
    updateStepperLock();
    updateBottomStatus();
  }

  // 判断目标步骤是否可访问（已解锁或已完成）
  function isStepAccessible(targetStep) {
    if (targetStep <= 1) return true;
    if (targetStep <= state.maxUnlockedStep) return true;
    return false;
  }

  // 离屏数据层
  const designLayer = document.createElement("canvas"); designLayer.width = CW; designLayer.height = CH;
  const carveLayer = document.createElement("canvas"); carveLayer.width = CW; carveLayer.height = CH;
  const inkLayer = document.createElement("canvas"); inkLayer.width = CW; inkLayer.height = CH;
  const dctx = designLayer.getContext("2d");
  const cctx = carveLayer.getContext("2d");
  const ictx = inkLayer.getContext("2d");
  const history = { design: [], carve: [], ink: [] };
  const MAX_HIST = 12;

  let canvas, statusDot, statusVal;

  // ---------- Top bar ----------
  const topbar = el("div", { class: "studio-topbar" });
  const topLeft = el("div", { class: "studio-topbar-left" });
  const topRight = el("div", { class: "studio-topbar-right" });

  const exitBtn = el("button", { class: "studio-exit-btn", "aria-label": i18n.t("studio.exit") }, ["← " + i18n.t("studio.exit")]);
  exitBtn.addEventListener("click", () => navigate("/"));

  const titleWrap = el("div", { class: "studio-title" }, [
    el("span", { class: "studio-title-zh" }, [i18n.t("studio.workshop")]),
    el("span", { class: "studio-title-en" }, ["PRINTMAKING STUDIO"]),
  ]);

  const soundBtn = el("button", { class: "studio-topbar-btn studio-icon-btn", "aria-label": i18n.t("studio.sound"), title: i18n.t("studio.sound") }, [
    el("span", { class: "ico-svg ico-24", html: ICON_SOUND_OFF }),
  ]);
  soundBtn.addEventListener("click", () => {
    state.soundOn = !state.soundOn;
    if (state.soundOn) initAudioContext();
    else stopAllSounds();
    soundBtn.querySelector(".ico-svg").innerHTML = state.soundOn ? ICON_SOUND_ON : ICON_SOUND_OFF;
    toast(state.soundOn ? "音效已开启" : "音效已关闭", "");
  });

  // 右上角手动"保存"按钮：仅显示图标，文字标签
  const saveBtn = el("button", {
    class: "studio-topbar-btn studio-save-btn studio-save-btn-icon",
    "aria-label": "保存",
    title: "保存当前创作进度",
  }, [
    el("span", { class: "ico-svg ico-save", html: ICON_SAVE }),
  ]);
  saveBtn.addEventListener("click", () => {
    saveDraft(true);
  });

  // 右上角重置按钮：清除创作进度、画板内容，重置到第一步
  const resetBtn = el("button", {
    class: "studio-topbar-btn studio-icon-btn studio-reset-btn",
    "aria-label": "重置",
    title: "清除所有创作内容，重新开始",
  }, [
    el("span", { class: "ico-svg ico-24", html: ICON_RESET }),
  ]);
  resetBtn.addEventListener("click", () => {
    if (!confirm("确定要重置所有创作吗？当前所有进度将被清除。")) return;
    snapshot();
    dctx.clearRect(0, 0, CW, CH);
    cctx.clearRect(0, 0, CW, CH);
    ictx.clearRect(0, 0, CW, CH);
    state.pressCount = 0;
    state.strokeCount = 0;
    state.knifeCount = 0;
    state.inkStrokeCount = 0;
    state.colorSet.clear();
    state.preset = "empty";
    state.lifted = false;
    state.workSaved = false;
    state.mirror = false;
    state.stepCompleted = [false, false, false, false, false];
    state.maxUnlockedStep = 1;
    // 恢复底部按钮为初始状态
    footActions.innerHTML = "";
    footActions.append(undoBtn, clearBtn, prevBtn, nextBtn);
    gotoStep(1);
    // 清除草稿
    try { localStorage.removeItem(DRAFT_KEY); } catch(e) {}
    toast("已重置，开始新创作", "success");
  });

  const myWorksBtn = el("button", { class: "studio-topbar-btn", "aria-label": i18n.t("studio.myWorks") }, [
    el("span", { class: "ico", style: "font-family:var(--f-serif);font-weight:700" }, ["作"]),
    el("span", {}, [i18n.t("studio.myWorks")]),
  ]);
  myWorksBtn.addEventListener("click", () => navigate("/account"));

  topLeft.append(exitBtn, titleWrap);
  topRight.append(soundBtn, resetBtn, saveBtn, myWorksBtn);
  topbar.append(topLeft, topRight);
  wrap.appendChild(topbar);

  // ---------- Stepper ----------
  const stepper = el("div", { class: "studio-stepper" });
  const stepNodes = [];
  STEPS.forEach((s, i) => {
    const node = el("div", { class: "studio-step-node" + (i === 0 ? " active" : "") + (i > 0 ? " locked" : ""), "data-step": String(i + 1) }, [
      el("div", { class: "step-ico" }, [s.icon]),
      el("div", { class: "step-text" }, [
        el("span", { class: "step-num" }, ["STEP " + s.num]),
        el("span", { class: "step-name" }, [i18n.t(s.name)]),
      ]),
    ]);
    node.addEventListener("click", () => {
      if (isStepAccessible(i + 1)) {
        gotoStep(i + 1);
      } else {
        toast(i18n.t("studio.stepLocked") + "：" + i18n.t("studio.stepLockedDesc"), "");
      }
    });
    stepNodes.push(node);
    stepper.appendChild(node);
  });
  wrap.appendChild(stepper);

  // ---------- Stage (left 65%) ----------
  const stage = el("div", { class: "studio-stage", "data-step": "1" });

  const liveBadge = el("div", { class: "studio-live-badge" }, [
    el("span", { class: "studio-live-dot" }),
    el("span", {}, [i18n.t("studio.liveCraft")]),
  ]);
  stage.appendChild(liveBadge);

  const stageCenter = el("div", { class: "studio-stage-center" });
  const canvasWrap = el("div", { class: "studio-canvas-wrap" });
  const stepTag = el("div", { class: "studio-step-tag" }, ["STEP 01" + i18n.t("studio.step1")]);
  canvas = el("canvas", { class: "studio-canvas", width: CW, height: CH, "aria-label": "版画工坊画布" });
  canvas.style.width = "auto";
  canvas.style.maxWidth = "min(60vw, 520px)";
  const ctx = canvas.getContext("2d");
  canvasWrap.append(stepTag, canvas);
  stageCenter.appendChild(canvasWrap);
  stage.appendChild(stageCenter);

  // Stage hint (vertical text)
  const hintText = el("div", { class: "studio-stage-hint" }, [
    i18n.t("studio.stepHint") + " · " + i18n.t(STEPS[0].hint),
  ]);
  stage.appendChild(hintText);

  // Hint banner
  const hintBanner = el("div", { class: "studio-hint-banner" }, [
    i18n.t(STEPS[0].hint),
  ]);
  stage.appendChild(hintBanner);

  // Status bar
  const statusBar = el("div", { class: "studio-status-bar" });
  const statusLeft = el("div", { class: "studio-status-left" });
  const statusRight = el("div", { class: "studio-status-right" });

  const statusItem = (label, val) =>
    el("div", { class: "studio-status-item" }, [
      el("span", { class: "dot" }),
      el("span", { class: "label" }, [label]),
      el("span", { class: "val" }, [val]),
    ]);

  statusDot = el("span", { class: "dot" });
  statusVal = el("span", { class: "val" }, [i18n.t("studio.statusIdle")]);

  statusLeft.append(
    statusItem("STEP", "0" + state.step + " / 05"),
    statusItem("TOOL", state.tool === "brush" ? i18n.t("studio.tool.brush") : state.tool === "knife" ? i18n.t("studio.tool.knife") : state.tool === "roller" ? i18n.t("studio.tool.roller") : i18n.t("studio.tool.brushColor")),
  );
  statusRight.append(
    el("div", { class: "studio-status-item" }, [statusDot, el("span", { class: "label" }, [i18n.t("studio.liveStatus")]), statusVal]),
    statusItem("PRESET", i18n.t("studio.preset." + state.preset)),
  );

  statusBar.append(statusLeft, statusRight);
  stage.appendChild(statusBar);
  wrap.appendChild(stage);

  // ---------- Panel (right 35%) ----------
  const panel = el("div", { class: "studio-panel" });

  /* ---------- 面板头部（固定） ---------- */
  const panelHead = el("div", { class: "studio-panel-head" });

  const panelStepTag = el("span", { class: "panel-step-tag" }, [i18n.t("studio.card.step") + " 01"]);
  const headRow1 = el("div", { class: "panel-head-row1" }, [
    panelStepTag,
    el("div", { class: "panel-head-btns" }, [
      el("button", { class: "panel-text-btn", onclick: () => {
        state.quoteExpanded = !state.quoteExpanded;
        masterQuote.style.display = state.quoteExpanded ? "none" : "block";
        quoteFull.style.display = state.quoteExpanded ? "block" : "none";
      } }, [i18n.t("studio.card.expandQuote")]),
      el("button", { class: "panel-text-btn", onclick: () => {
        state.panelCollapsed = !state.panelCollapsed;
        panelBody.style.display = state.panelCollapsed ? "none" : "block";
        panelFoot.style.display = state.panelCollapsed ? "none" : "flex";
      } }, [i18n.t("studio.card.collapsePanel")]),
    ]),
  ]);

  const stepTitle = el("div", { class: "studio-step-title" }, [i18n.t("studio.step1")]);

  const masterQuote = el("div", { class: "panel-master-quote" }, [i18n.t("studio.quote.master")]);
  const quoteFull = el("div", { class: "panel-master-quote full", style: "display:none" }, [i18n.t("studio.quote.master")]);

  const stepDots = el("div", { class: "panel-step-dots" });
  const dotEls = [];
  for (let i = 0; i < 5; i++) {
    const d = el("span", { class: "step-dot" + (i === 0 ? " active" : "") });
    dotEls.push(d);
    stepDots.appendChild(d);
  }

  panelHead.append(headRow1, stepTitle, masterQuote, quoteFull, stepDots);
  panel.appendChild(panelHead);

  /* ---------- 卡片区（可滚动） ---------- */
  const panelBody = el("div", { class: "studio-panel-body" });
  const tools = el("div", { id: "studio-tools", class: "studio-cards" });
  panelBody.appendChild(tools);
  panel.appendChild(panelBody);

  /* ---------- 底部状态栏（固定） ---------- */
  const panelFoot = el("div", { class: "studio-panel-foot" });
  const footStatusLeft = el("div", { class: "foot-status-left" }, [
    el("span", { class: "foot-status-dot" }),
    el("span", { class: "foot-status-text" }, [i18n.t("studio.bottomStatus")]),
  ]);
  const footStatusRight = el("div", { class: "foot-status-right" }, [
    el("span", { class: "foot-count-text" }, [""]),
  ]);
  const footActions = el("div", { class: "foot-actions" });
  const undoBtn = el("button", { class: "btn btn-ghost btn-sm foot-undo" }, ["↶ " + i18n.t("studio.undo")]);
  undoBtn.addEventListener("click", undo);
  const clearBtn = el("button", { class: "btn btn-ghost btn-sm foot-clear" }, [i18n.t("studio.clearAll")]);
  clearBtn.addEventListener("click", () => {
    snapshot();
    dctx.clearRect(0, 0, CW, CH);
    cctx.clearRect(0, 0, CW, CH);
    ictx.clearRect(0, 0, CW, CH);
    state.pressCount = 0;
    state.strokeCount = 0;
    state.knifeCount = 0;
    state.inkStrokeCount = 0;
    state.colorSet.clear();
    state.stepCompleted = [false, false, false, false, false];
    state.maxUnlockedStep = state.step;
    composite();
    renderTools();
    updateBottomStatus();
    updateStepperLock();
    toast(i18n.t("toast.cleared"), "");
  });
  const prevBtn = el("button", { class: "foot-btn foot-btn-prev" }, ["‹ " + i18n.t("studio.prev")]);
  prevBtn.addEventListener("click", () => gotoStep(state.step - 1));
  const nextBtn = el("button", { class: "foot-btn foot-btn-next" }, [i18n.t("studio.bottomNext")]);
  nextBtn.addEventListener("click", () => gotoStep(state.step + 1));
  footActions.append(undoBtn, clearBtn, prevBtn, nextBtn);
  panelFoot.append(footStatusLeft, footStatusRight, footActions);
  panel.appendChild(panelFoot);

  wrap.appendChild(panel);

  /* ---------- 卡片构建助手 ---------- */
  const NUM_CN = ["壹", "贰", "叁", "肆", "伍", "陆"];
  function card(numIdx, title, subtitle, statusKey, children) {
    const head = el("div", { class: "card-head" }, [
      el("div", { class: "card-num-ico" }, [NUM_CN[numIdx] || String(numIdx + 1)]),
      el("div", { class: "card-title-wrap" }, [
        el("div", { class: "card-title" }, [title]),
        subtitle ? el("div", { class: "card-subtitle" }, [subtitle]) : null,
      ]),
      statusKey ? el("span", { class: "card-status status-" + statusKey }, [i18n.t("studio.status." + statusKey)]) : null,
    ]);
    const body = el("div", { class: "card-body" }, children);
    return el("div", { class: "studio-card" }, [head, body]);
  }

  function progressBar(percent) {
    const fill = el("div", { class: "progress-fill", style: "width:" + Math.max(0, Math.min(100, percent)) + "%" });
    return el("div", { class: "progress-row" }, [
      el("div", { class: "progress-track" }, [fill]),
    ]);
  }

  function dataLine(label, val, valClass) {
    return el("div", { class: "data-line" }, [
      el("span", { class: "data-label" }, [label]),
      el("span", { class: "data-val" + (valClass ? " " + valClass : "") }, [val]),
    ]);
  }

  function bigData(label, val, suffix) {
    return el("div", { class: "big-data" }, [
      el("div", { class: "big-data-label" }, [label]),
      el("div", { class: "big-data-val" }, [
        el("span", { class: "big-num" }, [String(val)]),
        suffix ? el("span", { class: "big-suffix" }, [suffix]) : null,
      ]),
    ]);
  }

  function slider(label, key, min, max, suffix, hint) {
    const valSpan = el("span", { class: "slider-val" }, [String(state[key]) + (suffix || "")]);
    const input = el("input", { type: "range", class: "studio-slider", min: String(min), max: String(max), value: String(state[key]) });
    input.addEventListener("input", () => {
      state[key] = +input.value;
      valSpan.textContent = String(state[key]) + (suffix || "");
      if (key === "density" || key === "smooth") {
        if (state.preset !== "empty") applyPreset(state.preset);
      }
    });
    return el("div", { class: "slider-block" }, [
      el("div", { class: "slider-head" }, [
        el("span", { class: "slider-label" }, [label]),
        valSpan,
      ]),
      input,
      hint ? el("div", { class: "slider-hint" }, [hint]) : null,
    ]);
  }

  function toolPill(tool, label, icon) {
    const b = el("button", { class: "tool-pill", "data-tool": tool }, [
      el("span", { class: "tool-pill-ico" }, [icon || ""]),
      el("span", {}, [label]),
    ]);
    b.addEventListener("click", () => { state.tool = tool; renderTools(); });
    return b;
  }

  function tipCard(text) {
    return el("div", { class: "tip-card" }, [text]);
  }

  function gridSelect(items, cols) {
    const grid = el("div", { class: "grid-select", style: "grid-template-columns:repeat(" + (cols || 3) + ",1fr)" });
    items.forEach(it => grid.appendChild(it));
    return grid;
  }

  /* ---------- 预设线稿绘制 ---------- */
  function applyPreset(id) {
    state.preset = id;

    if (id === "empty") {
      snapshot();
      dctx.clearRect(0, 0, CW, CH);
      state.strokeCount = 0;
      composite();
      renderTools();
      updateBottomStatus();
      toast(i18n.t("studio.preset.empty"), "");
      return;
    }

    const preset = PRESETS.find(p => p.id === id);
    if (!preset) return;

    snapshot();
    dctx.clearRect(0, 0, CW, CH);

    // Draw preset as a line art on design layer
    dctx.save();
    dctx.globalCompositeOperation = "source-over";
    dctx.strokeStyle = "rgba(250,243,232,0.85)";
    dctx.lineWidth = Math.max(2, 4 * state.density / 50);
    dctx.lineCap = "round";
    dctx.lineJoin = "round";

    // Parse and draw SVG paths
    const paths = extractPathsFromSVG(preset.svg);
    const scaleX = CW / 100;
    const scaleY = CH / 100;

    paths.forEach(path => {
      drawSVGPath(dctx, path, scaleX, scaleY, state.smooth);
    });

    // Add some texture dots based on density
    const dotCount = Math.floor(state.density * 2);
    for (let i = 0; i < dotCount; i++) {
      const x = Math.random() * CW;
      const y = Math.random() * CH;
      dctx.beginPath();
      dctx.arc(x, y, 0.5 + Math.random() * 1.5, 0, Math.PI * 2);
      dctx.fillStyle = "rgba(250,243,232,0.3)";
      dctx.fill();
    }

    dctx.restore();
    // 选择预设线稿视为完成线稿步骤（设置足够的操作次数达到100%）
    state.strokeCount = Math.ceil(100 / PROGRESS_INC[1]);
    state.stepCompleted[0] = true;
    if (state.maxUnlockedStep < 2) state.maxUnlockedStep = 2;
    composite();
    renderTools();
    updateBottomStatus();
    updateStepperLock();
    toast(i18n.t("studio.preset." + id), "");
  }

  function extractPathsFromSVG(svgStr) {
    const paths = [];
    const match = svgStr.match(/d="([^"]+)"/g);
    if (match) {
      match.forEach(m => {
        const d = m.replace(/d="/, "").replace(/"$/, "");
        paths.push(d);
      });
    }
    return paths;
  }

  function drawSVGPath(ctx, d, sx, sy, smoothness) {
    const smoothFactor = smoothness / 50; // 0-2 range
    const cmds = d.match(/[MmLlHhVvCcSsQqTtAaZz][^MmLlHhVvCcSsQqTtAaZz]*/g);
    if (!cmds) return;

    ctx.beginPath();
    let cx = 0, cy = 0;
    cmds.forEach(cmd => {
      const type = cmd[0];
      const args = cmd.slice(1).trim().split(/[\s,]+/).map(Number);

      switch (type.toUpperCase()) {
        case "M":
          cx = args[0] * sx; cy = args[1] * sy;
          ctx.moveTo(cx, cy);
          break;
        case "L":
        case "l":
          if (type === "l") { cx += args[0] * sx; cy += args[1] * sy; }
          else { cx = args[0] * sx; cy = args[1] * sy; }
          ctx.lineTo(cx, cy);
          break;
        case "Q":
        case "q":
          {
            let qx, qy;
            if (type === "q") { qx = cx + args[0] * sx; qy = cy + args[1] * sy; cx += args[2] * sx; cy += args[3] * sy; }
            else { qx = args[0] * sx; qy = args[1] * sy; cx = args[2] * sx; cy = args[3] * sy; }
            const cpx = qx + (cx - qx) * smoothFactor * 0.2;
            const cpy = qy + (cy - qy) * smoothFactor * 0.2;
            ctx.quadraticCurveTo(cpx, cpy, cx, cy);
          }
          break;
        case "A":
        case "a":
          {
            const rx = args[0] * sx, ry = args[1] * sy;
            const endAngle = args[5];
            let ax, ay;
            if (type === "a") { ax = cx + args[6] * sx; ay = cy + args[7] * sy; }
            else { ax = args[5] * sx; ay = args[6] * sy; }
            ctx.save();
            ctx.translate(cx, cy);
            const scaleXa = rx / rx;
            const scaleYa = ry / rx;
            ctx.scale(scaleXa, scaleYa);
            const theta1 = 0;
            let theta2 = 0;
            const steps = 8;
            for (let i = 0; i <= steps; i++) {
              const t = theta1 + (endAngle - theta1) * i / steps;
              const px = Math.cos(t) * rx;
              const py = Math.sin(t) * ry;
              if (i === 0) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            }
            ctx.restore();
            cx = ax; cy = ay;
          }
          break;
        case "Z":
        case "z":
          ctx.closePath();
          break;
        default:
          break;
      }
    });
    ctx.stroke();
  }

  /* ---------- 通用绘制核心 ---------- */
  function snapshot() {
    history.design.push(dctx.getImageData(0, 0, CW, CH));
    history.carve.push(cctx.getImageData(0, 0, CW, CH));
    history.ink.push(ictx.getImageData(0, 0, CW, CH));
    if (history.design.length > MAX_HIST) { history.design.shift(); history.carve.shift(); history.ink.shift(); }
  }
  function undo() {
    if (history.design.length) {
      dctx.putImageData(history.design.pop(), 0, 0);
      cctx.putImageData(history.carve.pop(), 0, 0);
      ictx.putImageData(history.ink.pop(), 0, 0);
      composite();
      toast("已撤销", "");
    }
  }

  function composite() {
    ctx.clearRect(0, 0, CW, CH);
    ctx.save();
    if (state.mirror) { ctx.translate(CW, 0); ctx.scale(-1, 1); }

    if (state.step === 4 || state.step === 5) {
      ctx.fillStyle = state.card.hex;
      ctx.fillRect(0, 0, CW, CH);
      const tmp = document.createElement("canvas"); tmp.width = CW; tmp.height = CH;
      const tctx = tmp.getContext("2d");
      tctx.drawImage(inkLayer, 0, 0);
      tctx.globalCompositeOperation = "destination-out";
      tctx.drawImage(carveLayer, 0, 0);
      tctx.globalCompositeOperation = "source-over";
      const pressureAlpha = state.pressure / 100;
      ctx.globalAlpha = Math.min(1, 0.3 + state.pressCount * 0.15 + pressureAlpha * 0.3);
      ctx.drawImage(tmp, 0, 0);
      ctx.globalAlpha = 1;
    } else {
      const grad = ctx.createLinearGradient(0, 0, CW, CH);
      grad.addColorStop(0, "#5C3A22");
      grad.addColorStop(1, "#4a2e1a");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, CW, CH);
      ctx.strokeStyle = "rgba(0,0,0,0.12)";
      ctx.lineWidth = 1;
      for (let y = 0; y < CH; y += 7) {
        ctx.beginPath();
        ctx.moveTo(0, y + Math.sin(y * 0.1) * 2);
        ctx.lineTo(CW, y + Math.sin(y * 0.1 + 1) * 2);
        ctx.stroke();
      }
      ctx.drawImage(carveLayer, 0, 0);
      ctx.globalAlpha = 0.85;
      ctx.drawImage(designLayer, 0, 0);
      ctx.globalAlpha = 1;
      if (state.step >= 3) ctx.drawImage(inkLayer, 0, 0);
    }
    ctx.restore();
    if (state.step <= 3) {
      ctx.strokeStyle = "rgba(255,255,255,0.05)";
      ctx.lineWidth = 1;
      for (let x = 0; x < CW; x += 60) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, CH); ctx.stroke(); }
    }
  }

  /* ---------- 音效系统（Web Audio API 动态合成） ---------- */
  let audioCtx = null;
  let activeSoundNodes = {}; // 存储当前活跃的音效节点
  
  // 初始化音频上下文（需用户交互触发）
  function initAudioContext() {
    if (!audioCtx) {
      try {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      } catch (e) {
        console.warn("[studio] Web Audio API 不支持", e);
      }
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume();
    }
    return audioCtx;
  }

  // 播放铅笔沙沙声（步骤1：绘制线稿）
  function playDrawSound() {
    if (!state.soundOn) return;
    const ctx = initAudioContext();
    if (!ctx) return;
    
    // 停止之前的绘画音效
    if (activeSoundNodes.draw) {
      try { activeSoundNodes.draw.stop(); } catch(e){}
      activeSoundNodes.draw = null;
    }
    
    const now = ctx.currentTime;
    // 创建白噪声源模拟铅笔沙沙声
    const bufferSize = 2 * ctx.sampleRate;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    noise.loop = true;
    
    // 高通滤波器模拟铅笔高频摩擦声
    const highpass = ctx.createBiquadFilter();
    highpass.type = "highpass";
    highpass.frequency.value = 1500;
    highpass.Q.value = 0.8;
    
    // 带通滤波器进一步塑形
    const bandpass = ctx.createBiquadFilter();
    bandpass.type = "bandpass";
    bandpass.frequency.value = 2800;
    bandpass.Q.value = 1.2;
    
    // 增益控制（音量）
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.08, now + 0.02);
    
    noise.connect(highpass);
    highpass.connect(bandpass);
    bandpass.connect(gain);
    gain.connect(ctx.destination);
    
    noise.start(now);
    activeSoundNodes.draw = {
      stop: () => {
        try {
          const t = ctx.currentTime;
          gain.gain.linearRampToValueAtTime(0, t + 0.05);
          setTimeout(() => { try { noise.stop(); } catch(e){} }, 80);
        } catch(e){}
      }
    };
  }

  // 停止铅笔沙沙声
  function stopDrawSound() {
    if (activeSoundNodes.draw) {
      activeSoundNodes.draw.stop();
      activeSoundNodes.draw = null;
    }
  }

  // 播放刻刀划木板声（步骤2：刻板）
  function playCarveSound() {
    if (!state.soundOn) return;
    const ctx = initAudioContext();
    if (!ctx) return;
    
    if (activeSoundNodes.carve) {
      try { activeSoundNodes.carve.stop(); } catch(e){}
      activeSoundNodes.carve = null;
    }
    
    const now = ctx.currentTime;
    // 创建噪声源
    const bufferSize = 2 * ctx.sampleRate;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    noise.loop = true;
    
    // 低通滤波器模拟刻刀低频振动
    const lowpass = ctx.createBiquadFilter();
    lowpass.type = "lowpass";
    lowpass.frequency.value = 1200;
    lowpass.Q.value = 0.6;
    
    // 带通滤波器突出刻刀划过的中高频
    const bandpass = ctx.createBiquadFilter();
    bandpass.type = "bandpass";
    bandpass.frequency.value = 800;
    bandpass.Q.value = 0.5;
    
    // 增益控制
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.1, now + 0.02);
    
    // 添加低频振动模拟木板共振
    const osc = ctx.createOscillator();
    osc.type = "sawtooth";
    osc.frequency.value = 120;
    const oscGain = ctx.createGain();
    oscGain.gain.setValueAtTime(0, now);
    oscGain.gain.linearRampToValueAtTime(0.03, now + 0.02);
    
    noise.connect(lowpass);
    lowpass.connect(bandpass);
    bandpass.connect(gain);
    gain.connect(ctx.destination);
    
    osc.connect(oscGain);
    oscGain.connect(ctx.destination);
    
    noise.start(now);
    osc.start(now);
    activeSoundNodes.carve = {
      stop: () => {
        try {
          const t = ctx.currentTime;
          gain.gain.linearRampToValueAtTime(0, t + 0.06);
          oscGain.gain.linearRampToValueAtTime(0, t + 0.06);
          setTimeout(() => { 
            try { noise.stop(); osc.stop(); } catch(e){}
          }, 100);
        } catch(e){}
      }
    };
  }

  // 停止刻刀音效
  function stopCarveSound() {
    if (activeSoundNodes.carve) {
      activeSoundNodes.carve.stop();
      activeSoundNodes.carve = null;
    }
  }

  // 播放上墨滚轮声（步骤3：上墨）
  function playInkSound() {
    if (!state.soundOn) return;
    const ctx = initAudioContext();
    if (!ctx) return;
    
    if (activeSoundNodes.ink) {
      try { activeSoundNodes.ink.stop(); } catch(e){}
      activeSoundNodes.ink = null;
    }
    
    const now = ctx.currentTime;
    // 黏腻滚轮噪声
    const bufferSize = 2 * ctx.sampleRate;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = (Math.random() * 2 - 1) * (Math.sin(i * 0.005) * 0.3 + 0.7);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    noise.loop = true;
    
    const lowpass = ctx.createBiquadFilter();
    lowpass.type = "lowpass";
    lowpass.frequency.value = 600;
    lowpass.Q.value = 0.4;
    
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.07, now + 0.03);
    
    noise.connect(lowpass);
    lowpass.connect(gain);
    gain.connect(ctx.destination);
    
    noise.start(now);
    activeSoundNodes.ink = {
      stop: () => {
        try {
          const t = ctx.currentTime;
          gain.gain.linearRampToValueAtTime(0, t + 0.05);
          setTimeout(() => { try { noise.stop(); } catch(e){} }, 80);
        } catch(e){}
      }
    };
  }

  function stopInkSound() {
    if (activeSoundNodes.ink) {
      activeSoundNodes.ink.stop();
      activeSoundNodes.ink = null;
    }
  }

  // 播放拓印按压声（步骤4：拓印）
  function playPressSound() {
    if (!state.soundOn) return;
    const ctx = initAudioContext();
    if (!ctx) return;
    
    const now = ctx.currentTime;
    // 低频"砰"声模拟按压
    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(200, now);
    osc.frequency.exponentialRampToValueAtTime(60, now + 0.15);
    
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.12, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.25);
    
    // 添加纸张摩擦声
    const bufferSize = ctx.sampleRate * 0.15;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 2000;
    const ngain = ctx.createGain();
    ngain.gain.value = 0.04;
    noise.connect(hp);
    hp.connect(ngain);
    ngain.connect(ctx.destination);
    noise.start(now);
  }

  // 停止所有音效
  function stopAllSounds() {
    stopDrawSound();
    stopCarveSound();
    stopInkSound();
  }

  /* ---------- 画笔事件 ---------- */
  let drawing = false, lastX = 0, lastY = 0, strokeInProgress = false;
  // 画布缩放状态
  const MIN_SCALE = 0.5, MAX_SCALE = 2.0, SCALE_STEP = 0.1;
  let canvasScale = 1.0;
  function getPos(e) {
    const rect = canvas.getBoundingClientRect();
    const t = e.touches ? e.touches[0] : e;
    // getBoundingClientRect 返回的是CSS transform后的尺寸
    // 所以需要先还原transform的影响
    // rect.left/top 已经包含了 translate 的偏移
    // rect.width/height 已经是缩放后的尺寸
    
    // 计算鼠标在canvas上的实际位置（考虑transform后的矩形）
    const scaleX = CW / rect.width;
    const scaleY = CH / rect.height;
    let x = (t.clientX - rect.left) * scaleX;
    let y = (t.clientY - rect.top) * scaleY;
    
    // 限制在画布范围内
    x = Math.max(0, Math.min(CW, x));
    y = Math.max(0, Math.min(CH, y));
    
    if (state.mirror) x = CW - x;
    return { x, y };
  }

  // 应用画布缩放到DOM
  function applyCanvasTransform() {
    canvas.style.transformOrigin = "center center";
    canvas.style.transform = `scale(${canvasScale})`;
    // 更新缩放指示器
    const zoomLabel = document.querySelector(".studio-zoom-label");
    if (zoomLabel) zoomLabel.textContent = Math.round(canvasScale * 100) + "%";
  }

  // 处理滚轮缩放
  function handleWheel(e) {
    e.preventDefault();
    const delta = e.deltaY > 0 ? -SCALE_STEP : SCALE_STEP;
    const newScale = Math.max(MIN_SCALE, Math.min(MAX_SCALE, canvasScale + delta));
    
    if (newScale === canvasScale) return;
    
    canvasScale = newScale;
    applyCanvasTransform();
  }

  // 重置画布缩放
  function resetCanvasZoom() {
    canvasScale = 1.0;
    applyCanvasTransform();
  }
  function startDraw(e) {
    e.preventDefault();
    if (state.step === 4 && !state.printing) return;
    drawing = true;
    strokeInProgress = true;
    snapshot();
    updateStatus(state.step === 4 ? state.statusPrinting : state.statusDrawing);
    
    // 根据步骤触发对应音效
    if (state.step === 1) {
      if (state.tool !== "eraser") playDrawSound();
    } else if (state.step === 2) {
      playCarveSound();
    } else if (state.step === 3) {
      playInkSound();
    } else if (state.step === 4) {
      playPressSound();
    }
    
    const { x, y } = getPos(e);
    lastX = x; lastY = y;
    drawSeg(x, y, x, y);
  }
  function moveDraw(e) {
    if (!drawing) return;
    e.preventDefault();
    const { x, y } = getPos(e);
    drawSeg(lastX, lastY, x, y);
    lastX = x; lastY = y;
  }
  function endDraw() {
    if (!drawing && !strokeInProgress) return;
    drawing = false;

    // 停止持续播放的音效
    stopDrawSound();
    stopCarveSound();
    stopInkSound();

    if (strokeInProgress) {
      strokeInProgress = false;
      // 一笔完成后才计数（只有完整的按下-释放周期算一笔）
      if (state.step === 1) {
        state.strokeCount++;
        updateBottomStatus();
        checkStepCompletion();
      } else if (state.step === 2) {
        state.knifeCount++;
        updateBottomStatus();
        checkStepCompletion();
      } else if (state.step === 3) {
        state.inkStrokeCount++;
        updateBottomStatus();
        checkStepCompletion();
      } else if (state.step === 4) {
        state.pressCount++;
        updateBottomStatus();
        checkStepCompletion();
      }
      // 实时更新右侧工具面板进度显示
      renderTools();
    }

    updateStatus(STEPS[state.step - 1].status);
  }

  function drawSeg(x1, y1, x2, y2) {
    const layer = state.step === 1 ? dctx
      : state.step === 2 ? cctx
      : state.step === 3 ? ictx
      : state.step === 4 ? ictx : null;
    if (!layer) return;

    layer.lineCap = "round"; layer.lineJoin = "round";

    if (state.step === 1) {
      if (state.tool === "eraser") {
        layer.globalCompositeOperation = "destination-out";
        layer.strokeStyle = "rgba(0,0,0,1)";
      } else {
        layer.globalCompositeOperation = "source-over";
        layer.strokeStyle = "rgba(250,243,232,0.85)";
      }
      layer.lineWidth = state.brushSize;
    } else if (state.step === 2) {
      layer.globalCompositeOperation = "destination-over";
      layer.strokeStyle = "#3a2412";
      layer.lineWidth = state.carveMode === "yin" ? state.knifeSize : state.knifeSize * 2.2;
      layer.beginPath();
      layer.moveTo(x1, y1);
      layer.lineTo(x2, y2);
      layer.stroke();
      layer.globalCompositeOperation = "source-over";
      composite();
      return;
    } else if (state.step === 3) {
      layer.globalCompositeOperation = "source-over";
      if (state.tool === "roller") {
        layer.globalAlpha = 0.25 + state.pressure / 300;
        layer.strokeStyle = state.color;
        layer.lineWidth = state.rollerSize;
      } else {
        layer.globalAlpha = 0.85;
        layer.strokeStyle = state.color;
        layer.lineWidth = state.brushSize;
      }
      state.colorSet.add(state.color);
    } else if (state.step === 4) {
      // 拓印步骤：每次鼠标按下就算一次
      composite();
      return;
    }

    layer.beginPath();
    layer.moveTo(x1, y1);
    layer.lineTo(x2, y2);
    layer.stroke();
    layer.globalAlpha = 1;
    layer.globalCompositeOperation = "source-over";
    composite();
  }

  canvas.addEventListener("mousedown", startDraw);
  canvas.addEventListener("mousemove", moveDraw);
  window.addEventListener("mouseup", endDraw);
  canvas.addEventListener("touchstart", startDraw, { passive: false });
  canvas.addEventListener("touchmove", moveDraw, { passive: false });
  canvas.addEventListener("touchend", endDraw);
  
  // 画布滚轮缩放
  canvas.addEventListener("wheel", handleWheel, { passive: false });
  
  // 创建缩放控制UI
  const zoomControls = el("div", { class: "studio-zoom-controls" }, [
    el("button", { class: "studio-zoom-btn", onclick: () => {
      canvasScale = Math.max(MIN_SCALE, canvasScale - SCALE_STEP);
      applyCanvasTransform();
    }, "aria-label": "缩小" }, ["−"]),
    el("span", { class: "studio-zoom-label" }, ["100%"]),
    el("button", { class: "studio-zoom-btn", onclick: () => {
      canvasScale = Math.min(MAX_SCALE, canvasScale + SCALE_STEP);
      applyCanvasTransform();
    }, "aria-label": "放大" }, ["+"]),
    el("button", { class: "studio-zoom-btn studio-zoom-reset", onclick: resetCanvasZoom, "aria-label": "重置缩放" }, ["⟳"]),
  ]);
  canvasWrap.appendChild(zoomControls);
  
  // 键盘快键：Ctrl/Cmd +/- 缩放，Ctrl/Cmd + 0 重置
  document.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey) {
      if (e.key === "=" || e.key === "+") {
        e.preventDefault();
        canvasScale = Math.min(MAX_SCALE, canvasScale + SCALE_STEP);
        applyCanvasTransform();
      } else if (e.key === "-") {
        e.preventDefault();
        canvasScale = Math.max(MIN_SCALE, canvasScale - SCALE_STEP);
        applyCanvasTransform();
      } else if (e.key === "0") {
        e.preventDefault();
        resetCanvasZoom();
      }
    }
  });

  /* ---------- 状态更新 ---------- */
  function updateStatus(key) {
    statusVal.textContent = i18n.t(key);
  }

  /* ---------- 步骤切换（含锁定检查） ---------- */
  function gotoStep(n) {
    if (n < 1 || n > 5) return;
    // 锁定检查：目标步骤必须已解锁
    if (!isStepAccessible(n)) {
      toast(i18n.t("studio.stepLocked") + "：" + i18n.t("studio.stepLockedDesc"), "");
      return;
    }
    // 禁止回退已完成工序：只要 n 的下一道工序已解锁（maxUnlockedStep > n）且方向回退 → 说明 n 已完成，不允许再回
    if (n < state.step && state.maxUnlockedStep > n) {
      toast("当前工序已完成，不可返回上一道步骤，请继续后续工序", "warn");
      return;
    }
    assertConsistency();
    state.step = n;
    stage.setAttribute("data-step", String(n));
    stepTag.textContent = "STEP 0" + n + " · " + i18n.t(STEPS[n - 1].name);
    stepTitle.textContent = i18n.t(STEPS[n - 1].name);
    panelStepTag.textContent = i18n.t("studio.card.step") + " " + STEPS[n - 1].num;

    hintBanner.textContent = i18n.t(STEPS[n - 1].hint);
    hintText.textContent = i18n.t("studio.stepHint") + " · " + i18n.t(STEPS[n - 1].hint);

    updateStepperLock();

    if (n === 1) { state.tool = "brush"; updateStatus(state.statusIdle); }
    if (n === 2) { state.tool = "knife"; updateStatus(state.statusIdle); }
    if (n === 3) { state.tool = "roller"; updateStatus(state.statusIdle); }
    if (n === 4) { state.printing = true; updateStatus(state.statusPrinting); }
    if (n === 5) { state.printing = false; finalizeResult(); updateStatus(state.statusDone); }

    if (n !== 5) renderTools();
    updateStatusBar();
    updateBottomStatus();
    composite();
  }

  // 更新步骤栏锁定/完成/激活状态
  function updateStepperLock() {
    const n = state.step;
    stepNodes.forEach((nd, i) => {
      nd.classList.toggle("active", i === n - 1);
      nd.classList.toggle("done", state.stepCompleted[i] && i !== n - 1);
      nd.classList.toggle("locked", !isStepAccessible(i + 1) && i !== n - 1);
    });
    dotEls.forEach((d, i) => {
      d.classList.toggle("active", i === n - 1);
      d.classList.toggle("done", state.stepCompleted[i] && i !== n - 1);
    });
  }

  function assertConsistency() {
    if (designLayer.width !== CW || carveLayer.width !== CW || inkLayer.width !== CW) {
      console.error("[studio] 数据一致性断言失败");
    }
  }

  /* ---------- 状态条实时更新 ---------- */
  function updateStatusBar() {
    const toolNames = {
      brush: i18n.t("studio.tool.brush"),
      eraser: i18n.t("studio.tool.eraser"),
      knife: i18n.t("studio.tool.knife"),
      roller: i18n.t("studio.tool.roller"),
      brushColor: i18n.t("studio.tool.brushColor"),
    };
    statusLeft.innerHTML = "";
    statusLeft.append(
      statusItem("STEP", "0" + state.step + " / 05"),
      statusItem("TOOL", toolNames[state.tool] || state.tool),
    );
  }

  /* ---------- 工具面板渲染（卡片系统） ---------- */
  function renderTools() {
    while (tools.firstChild) tools.removeChild(tools.firstChild);
    const s = state.step;
    tools.className = "studio-cards studio-cards-step" + s;

    if (s === 1) {
      // 卡片壹 — 线稿状态
      const completionPct = getStepProgress(1);
      tools.appendChild(card(0, i18n.t("studio.card.lineStatus"), i18n.t("studio.card.lineStatusSub"), completionPct >= 100 ? "pass" : "doing", [
        dataLine(i18n.t("studio.card.completion"), Math.round(completionPct) + "%", "val-ochre"),
        progressBar(completionPct),
        el("div", { class: "card-desc" }, [i18n.t("studio.card.completionDesc")]),
      ]));

      // 卡片贰 — 预设线稿（纯文字4字按钮，5个一行排列）
      const presetItems = PRESETS.map(p => {
        const inner = [el("div", { class: "preset-text-name" }, [i18n.t(p.labelKey)])];
        const item = el("div", { class: "grid-card preset-text-card preset-text-card-compact" + (state.preset === p.id ? " selected" : ""), "data-preset": p.id }, inner);
        item.addEventListener("click", () => applyPreset(p.id));
        return item;
      });
      tools.appendChild(card(1, i18n.t("studio.card.preset"), i18n.t("studio.card.presetSub"), state.preset !== "empty" ? "selected" : "optional", [
        gridSelect(presetItems, 5),
      ]));

      // 卡片叁 — 画笔工具
      const brushPills = el("div", { class: "tool-pills" }, [
        toolPill("brush", i18n.t("studio.tool.brush"), "绘"),
        toolPill("eraser", i18n.t("studio.tool.eraser"), "⌫"),
      ]);
      tools.appendChild(card(2, i18n.t("studio.card.brushTool"), i18n.t("studio.card.brushToolSub"), null, [brushPills]));

      // 卡片肆 — 笔刷参数
      tools.appendChild(card(3, i18n.t("studio.card.brushParam"), i18n.t("studio.card.brushParamSub"), null, [
        slider(i18n.t("studio.brushSize"), "brushSize", 1, 30, "px", i18n.t("studio.card.brushSizeHint")),
      ]));

      // 卡片伍 — 辅助功能
      const mirrorBtn = el("button", { class: "tool-pill full", onclick: () => {
        state.mirror = !state.mirror;
        composite();
        toast(state.mirror ? "镜像预览已开启" : "镜像预览已关闭", "");
        mirrorBtn.classList.toggle("active", state.mirror);
      } }, [el("span", { class: "tool-pill-ico" }, ["⇋"]), el("span", {}, [i18n.t("studio.mirror")])]);
      if (state.mirror) mirrorBtn.classList.add("active");
      tools.appendChild(card(4, i18n.t("studio.card.auxFunc"), null, null, [
        mirrorBtn,
        tipCard(i18n.t("studio.note.reverse")),
      ]));
    } else if (s === 2) {
      // 卡片壹 — 刻板状态
      const completionPct = getStepProgress(2);
      tools.appendChild(card(0, i18n.t("studio.carveStatus"), i18n.t("studio.carveStatusSub"), completionPct >= 100 ? "pass" : "doing", [
        dataLine(i18n.t("studio.carveCompletion"), Math.round(completionPct) + "%", "val-ochre"),
        progressBar(completionPct),
        bigData(i18n.t("studio.card.knifeCount"), state.knifeCount, i18n.t("studio.bottomKnife")),
      ]));

      // 卡片贰 — 刻刀模式
      const modeItems = [
        { id: "yin", name: i18n.t("studio.mode.yin"), desc: "刻掉线条，留下块面", effect: "线条凹陷，拓印留白" },
        { id: "yang", name: i18n.t("studio.mode.yang"), desc: "刻掉块面，留下线条", effect: "块面凹陷，拓印留线" },
      ].map(m => {
        const item = el("div", { class: "grid-card mode-card" + (state.carveMode === m.id ? " selected" : ""), "data-mode": m.id }, [
          el("div", { class: "mode-ico" }, ["刻"]),
          el("div", { class: "mode-name" }, [m.name]),
          el("div", { class: "mode-desc" }, [m.desc]),
          el("div", { class: "mode-effect" }, [m.effect]),
        ]);
        item.addEventListener("click", () => { state.carveMode = m.id; renderTools(); });
        return item;
      });
      tools.appendChild(card(1, i18n.t("studio.card.knifeMode"), i18n.t("studio.card.knifeModeSub"), null, [
        gridSelect(modeItems, 2),
      ]));

      // 卡片叁 — 刻刀参数
      tools.appendChild(card(2, i18n.t("studio.card.knifeParam"), null, null, [
        slider(i18n.t("studio.knifeSize"), "knifeSize", 2, 24, "px", i18n.t("studio.card.knifeSizeHint")),
      ]));

      // 卡片肆 — 刀痕效果
      tools.appendChild(card(3, i18n.t("studio.card.knifeEffect"), null, null, [
        el("div", { class: "card-desc" }, [i18n.t("studio.card.knifeEffectDesc")]),
        tipCard(i18n.t("studio.quote.carve")),
      ]));
    } else if (s === 3) {
      // 卡片壹 — 上墨状态
      const coveragePct = getStepProgress(3);
      tools.appendChild(card(0, i18n.t("studio.inkStatus"), i18n.t("studio.inkStatusSub"), coveragePct >= 100 ? "pass" : "doing", [
        dataLine(i18n.t("studio.inkCoverage"), Math.round(coveragePct) + "%", "val-ochre"),
        progressBar(coveragePct),
        bigData(i18n.t("studio.card.colorCount"), state.colorSet.size + " / 12", ""),
      ]));

      // 卡片贰 — 上墨工具
      const inkPills = el("div", { class: "tool-pills" }, [
        toolPill("roller", i18n.t("studio.tool.roller"), "◯"),
        toolPill("brushColor", i18n.t("studio.tool.brushColor"), "笔"),
      ]);
      tools.appendChild(card(1, i18n.t("studio.card.inkTool"), null, null, [inkPills]));

      // 卡片叁 — 滚轮参数（缩小尺寸）
      if (state.tool === "roller") {
        tools.appendChild(card(2, i18n.t("studio.card.rollerParam"), null, null, [
          slider(i18n.t("studio.rollerSize"), "rollerSize", 20, 100, "px", i18n.t("studio.card.rollerSizeHint")),
        ]));
      } else {
        tools.appendChild(card(2, i18n.t("studio.card.brushParam"), i18n.t("studio.card.brushParamSub"), null, [
          slider(i18n.t("studio.brushSize"), "brushSize", 2, 30, "px", i18n.t("studio.card.brushSizeHint")),
        ]));
      }

      // 卡片肆 — 上墨提示（辅助功能，上移与滚轮参数上下对齐）
      tools.appendChild(card(3, i18n.t("studio.card.auxFunc"), null, null, [
        tipCard(i18n.t("studio.quote.ink")),
      ]));

      // 卡片伍 — 调色盘（8色，4×2网格，右侧跨2行）
      const colorItems = COLORS.map(c => {
        const item = el("div", { class: "grid-card color-card" + (state.color === c.hex ? " selected" : ""), "data-color": c.hex, title: c.name }, [
          el("div", { class: "color-chip", style: "background:" + c.hex }),
          el("div", { class: "grid-card-name" }, [c.name]),
        ]);
        item.addEventListener("click", () => { state.color = c.hex; renderTools(); });
        return item;
      });
      const clearInkBtn = el("button", { class: "tool-pill full ghost", onclick: () => {
        snapshot(); ictx.clearRect(0, 0, CW, CH);
        state.colorSet.clear();
        composite(); renderTools(); updateBottomStatus();
        toast("油墨已清除", "");
      } }, [el("span", {}, [i18n.t("studio.card.clearInkBtn")])]);
      tools.appendChild(card(4, i18n.t("studio.card.palette"), i18n.t("studio.card.paletteSub"), null, [
        gridSelect(colorItems, 4),
        clearInkBtn,
      ]));
    } else if (s === 4) {
      // 卡片壹 — 拓印状态
      const evennessPct = getStepProgress(4);
      tools.appendChild(card(0, i18n.t("studio.printStatus"), i18n.t("studio.printStatusSub"), evennessPct >= 100 ? "pass" : "doing", [
        dataLine(i18n.t("studio.printEvenness"), Math.round(evennessPct) + "%", "val-ochre"),
        progressBar(evennessPct),
        bigData(i18n.t("studio.card.printCount"), state.pressCount, i18n.t("studio.bottomPrintCount").replace("已拓印", "")),
      ]));

      // 卡片贰 — 卡纸选择
      const paperItems = CARDS.map(c => {
        const item = el("div", { class: "grid-card paper-card" + (state.card.id === c.id ? " selected" : ""), "data-card": c.id }, [
          el("div", { class: "paper-chip", style: "background:" + c.hex }),
          el("div", { class: "grid-card-name" }, [c.name]),
        ]);
        item.addEventListener("click", () => { state.card = c; state.pressCount = 0; composite(); renderTools(); updateBottomStatus(); });
        return item;
      });
      tools.appendChild(card(1, i18n.t("studio.card.paperChoice"), i18n.t("studio.card.paperChoiceSub"), "selected", [
        gridSelect(paperItems, 2),
      ]));

      // 卡片叁 — 拓印操作
      const againBtn = el("button", { class: "tool-pill ghost", onclick: () => {
        state.pressCount++; composite(); renderTools(); updateBottomStatus(); checkStepCompletion();
        playPressSound();
        toast("再印一次加深", "");
      } }, [el("span", { class: "tool-pill-ico" }, ["⟳"]), el("span", {}, [i18n.t("studio.card.printAgain")])]);
      const liftBtn = el("button", { class: "tool-pill full" + (state.lifted ? " active" : ""), onclick: () => {
        state.lifted = true;
        state.mirror = true; // 揭起卡纸后自动水平镜像
        composite();
        checkStepCompletion();
        renderTools();
        updateBottomStatus();
        toast("卡纸已揭起，画作已镜像，可继续下一步", "success");
      } }, [el("span", { class: "tool-pill-ico" }, ["⤴"]), el("span", {}, [state.lifted ? i18n.t('studio.liftedDone') : i18n.t("studio.card.printLift")])]);
      tools.appendChild(card(2, i18n.t("studio.card.printOp"), null, null, [
        el("div", { class: "card-desc" }, [i18n.t("studio.card.printOpDesc")]),
        el("div", { class: "tool-pills" }, [againBtn]),
        liftBtn,
      ]));

      // 卡片肆 — 拓印提示
      tools.appendChild(card(3, i18n.t("studio.card.auxFunc"), null, null, [
        tipCard(i18n.t("studio.quote.print")),
      ]));
    } else if (s === 5) {
      // 由 finalizeResult 渲染
    }

    // 同步工具按钮选中态
    tools.querySelectorAll(".tool-pill[data-tool]").forEach(b => {
      const t = b.dataset.tool;
      if (t) b.classList.toggle("active", state.tool === t);
    });
  }

  /* ---------- 底部状态栏更新 ---------- */
  function updateBottomStatus() {
    const s = state.step;
    let statusText, countText;
    if (s === 1) {
      statusText = i18n.t("studio.bottomStatus");
      countText = i18n.t("studio.bottomDrawCount") + " " + state.strokeCount + " " + i18n.t("studio.bottomStroke");
    } else if (s === 2) {
      statusText = i18n.t("studio.bottomStatus.carve");
      countText = i18n.t("studio.bottomCarveCount") + " " + state.knifeCount + " " + i18n.t("studio.bottomKnife");
    } else if (s === 3) {
      statusText = i18n.t("studio.bottomStatus.ink");
      countText = i18n.t("studio.bottomDrawCount") + " " + state.inkStrokeCount + " " + i18n.t("studio.bottomStroke") + " · " + state.colorSet.size + " 色";
    } else if (s === 4) {
      statusText = i18n.t("studio.bottomStatus.print");
      countText = i18n.t("studio.bottomPrintCount") + " " + state.pressCount + " 次";
    } else {
      statusText = i18n.t("studio.bottomStatus.done");
      countText = "";
    }
    footStatusLeft.querySelector(".foot-status-text").textContent = statusText;
    footStatusRight.querySelector(".foot-count-text").textContent = countText;

    // 上一步按钮：仅当 s=1 禁用；若 n=s-1 方向对应工序已完成（maxUnlockedStep>target）也禁用
    const targetPrev = s - 1;
    const canPrev = targetPrev >= 1 && state.maxUnlockedStep <= targetPrev;
    prevBtn.style.opacity = canPrev ? "1" : "0.4";
    prevBtn.style.pointerEvents = canPrev ? "auto" : "none";
    if (!canPrev && targetPrev >= 1) {
      prevBtn.title = "上一道工序已完成，无法返回";
    } else {
      prevBtn.title = "";
    }

    // 下一步按钮：第一笔操作后即可进入下一道工序（步骤4需先揭起卡纸）
    let hasOperation = false;
    if (s === 1) hasOperation = state.strokeCount >= 1;
    else if (s === 2) hasOperation = state.knifeCount >= 1;
    else if (s === 3) hasOperation = state.inkStrokeCount >= 1;
    else if (s === 4) hasOperation = state.pressCount >= 1 && state.lifted;
    const canProceed = hasOperation && s < 5;
    nextBtn.style.opacity = canProceed ? "1" : "0.4";
    nextBtn.style.pointerEvents = canProceed ? "auto" : "none";
    if (!canProceed && s < 5) {
      nextBtn.title = i18n.t("studio.nextLocked");
    } else {
      nextBtn.title = "";
    }
  }

  /* ---------- 评分与成品 ---------- */
  function finalizeResult() {
    const dData = dctx.getImageData(0, 0, CW, CH).data;
    const cData = cctx.getImageData(0, 0, CW, CH).data;
    const iData = ictx.getImageData(0, 0, CW, CH).data;
    let dPx = 0, cPx = 0, iPx = 0;
    const colors = new Set();
    for (let p = 0; p < dData.length; p += 4) {
      if (dData[p + 3] > 10) dPx++;
      if (cData[p + 3] > 10) cPx++;
      if (iData[p + 3] > 10) {
        iPx++;
        colors.add(iData[p] + "," + iData[p + 1] + "," + iData[p + 2]);
      }
    }
    const total = CW * CH;
    const dScore = Math.min(40, (dPx / total) * 800);
    const cScore = Math.min(20, (cPx / total) * 600);
    const colScore = Math.min(20, colors.size * 4);
    const pressureScore = Math.min(20, state.pressCount * 4);
    const score = Math.round(dScore + cScore + colScore + pressureScore);

    let grade, comment;
    if (score >= 85) { grade = "臻品"; comment = "刀痕精到,套色饱满,拓印均匀。木与纸之间的翻译,已成一段佳话。"; }
    else if (score >= 70) { grade = "佳作"; comment = "线稿完整,用色丰富,略有可琢之处。每一道刻痕里,都藏着綦江的风。"; }
    else if (score >= 50) { grade = "微瑕"; comment = "初见版画之气,刻板与拓印尚可更精。刀不是工具,是木与纸之间的翻译。"; }
    else if (score >= 30) { grade = "套色偏移"; comment = "套色略有偏移,这正是手工拓印的痕迹,亦是民间艺术的温度。"; }
    else { grade = "飞白"; comment = "墨晕与飞白间,初窥版画之道。继续在工坊中沉淀吧。"; }

    const workId = "QCY-" + Date.now().toString(36).toUpperCase();
    const dataUrl = canvas.toDataURL("image/jpeg", 0.7);

    // 自动保存揭起卡纸后的图像到作品集
    if (!state.workSaved) {
      store.addWork({ id: workId, score, grade, comment, dataUrl, card: state.card.name, colors: colors.size, step: 5 });
      state.workSaved = true;
    }

    const dScorePct = Math.round(dScore / 40 * 100);
    const cScorePct = Math.round(cScore / 20 * 100);
    const colScorePct = Math.round(colScore / 20 * 100);
    const pressureScorePct = Math.round(pressureScore / 20 * 100);

    while (tools.firstChild) tools.removeChild(tools.firstChild);

    // 卡片壹 — 作品评分
    const scoreRow = (label, pct, scoreVal, max) => el("div", { class: "score-row" }, [
      el("span", { class: "score-label" }, [label]),
      progressBar(pct),
      el("span", { class: "score-val" }, [scoreVal + "/" + max]),
    ]);
    tools.appendChild(card(0, i18n.t("studio.card.score"), null, "done", [
      scoreRow(i18n.t("studio.card.scoreLine"), dScorePct, Math.round(dScore), 40),
      scoreRow(i18n.t("studio.card.scoreCarve"), cScorePct, Math.round(cScore), 20),
      scoreRow(i18n.t("studio.card.scoreColor"), colScorePct, Math.round(colScore), 20),
      scoreRow(i18n.t("studio.card.scorePrint"), pressureScorePct, Math.round(pressureScore), 20),
      el("div", { class: "grade-row" }, [
        el("span", { class: "grade-label" }, [i18n.t("studio.result.score")]),
        el("span", { class: "grade-val" }, [grade + " · " + score]),
      ]),
    ]));

    // 卡片贰 — 作品信息
    tools.appendChild(card(1, i18n.t("studio.card.workInfo"), null, null, [
      dataLine(i18n.t("studio.card.workId"), workId, "val-mono"),
      el("div", { class: "card-desc" }, [i18n.t("studio.card.comment") + "：" + comment]),
    ]));

    // 卡片叁 — 作品操作
    const collectBtn = el("button", { class: "tool-pill ghost", onclick: () => {
      if (!state.workSaved) {
        store.addWork({ id: workId, score, grade, comment, dataUrl, card: state.card.name, colors: colors.size, step: 5 });
        state.workSaved = true;
      }
      toast(i18n.t("toast.saved"), "success");
    } }, [el("span", { class: "tool-pill-ico" }, ["藏"]), el("span", {}, [i18n.t("studio.card.collect")])]);
    const shareBtn = el("button", { class: "tool-pill ghost", onclick: () => {
      if (navigator.share) {
        navigator.share({ title: "刻镜・新生 · " + grade, text: comment, url: location.href }).catch(() => {});
      } else {
        navigator.clipboard?.writeText(location.href);
        toast("链接已复制", "success");
      }
    } }, [el("span", { class: "tool-pill-ico" }, ["↗"]), el("span", {}, [i18n.t("studio.card.share")])]);
    const exportBtn = el("button", { class: "tool-pill ghost", onclick: () => {
      const a = document.createElement("a");
      a.href = dataUrl; a.download = workId + ".png";
      a.click();
      toast("PNG 已导出", "success");
    } }, [el("span", { class: "tool-pill-ico" }, ["⬇"]), el("span", {}, [i18n.t("studio.card.exportPng")])]);
    tools.appendChild(card(2, i18n.t("studio.card.workOp"), null, null, [
      el("div", { class: "tool-pills" }, [collectBtn, shareBtn, exportBtn]),
    ]));

    // 更新底部按钮：返回首页 + 再创作
    footActions.innerHTML = "";
    const backHomeBtn = el("button", { class: "foot-btn foot-btn-prev", onclick: () => navigate("/") }, [i18n.t("studio.card.backHome")]);
    const recreateBtn = el("button", { class: "foot-btn foot-btn-next", onclick: () => {
      snapshot();
      dctx.clearRect(0, 0, CW, CH);
      cctx.clearRect(0, 0, CW, CH);
      ictx.clearRect(0, 0, CW, CH);
      state.pressCount = 0;
      state.strokeCount = 0;
      state.knifeCount = 0;
      state.inkStrokeCount = 0;
      state.colorSet.clear();
      state.preset = "empty";
      state.lifted = false;
      state.workSaved = false;
      state.mirror = false;
      state.stepCompleted = [false, false, false, false, false];
      state.maxUnlockedStep = 1;
      footActions.innerHTML = "";
      footActions.append(undoBtn, clearBtn, prevBtn, nextBtn);
      gotoStep(1);
      toast("已重置，开始新创作", "success");
    } }, [i18n.t("studio.card.recreate")]);
    footActions.append(backHomeBtn, recreateBtn);

    composite();
  }

  // 初始化
  composite();
  renderTools();
  updateStatusBar();
  updateBottomStatus();
  updateStepperLock();

  /* ============================================================
     进度持久化（localStorage 自动+手动 保存/恢复）
     ============================================================ */
  const DRAFT_KEY = "qijiang_studio_draft_v1";
  let autoSaveTimer = null;        // 3 分钟兜底计时器
  let debouncedSaveTimer = null;  // 操作后 3 秒触发计时器
  let autoSaveHintTimer = null;
  let lastStorageErrorToastAt = 0; // 存储空间不足吐司反刷屏：至少间隔 45s 才再弹

  /** 收集当前画布与状态快照（JPEG 压缩快照 + 状态，避免 PNG 体积过大导致 localStorage 爆仓） */
  function collectDraft() {
    // 使用 JPEG 0.6 压缩：单张 540×720 画布从 ~500KB 降到 ~80KB，3 张合计 < 300KB，不易爆 5MB 配额
    const imgType = "image/jpeg";
    const imgQual = 0.6;
    return {
      version: 1,
      savedAt: Date.now(),
      canvas: { w: CW, h: CH },
      layers: {
        design: designLayer.toDataURL(imgType, imgQual),
        carve:  carveLayer.toDataURL(imgType, imgQual),
        ink:    inkLayer.toDataURL(imgType, imgQual),
      },
      state: {
        step: state.step,
        tool: state.tool,
        carveMode: state.carveMode,
        brushSize: state.brushSize,
        knifeSize: state.knifeSize,
        rollerSize: state.rollerSize,
        color: state.color,
        cardId: state.card.id,
        mirror: state.mirror,
        preset: state.preset,
        density: state.density,
        smooth: state.smooth,
        pressure: state.pressure,
        soundOn: state.soundOn,
        lifted: state.lifted,
        workSaved: state.workSaved,
        strokeCount: state.strokeCount,
        knifeCount: state.knifeCount,
        inkStrokeCount: state.inkStrokeCount,
        colorSet: Array.from(state.colorSet),
        pressCount: state.pressCount,
        stepCompleted: state.stepCompleted,
        maxUnlockedStep: state.maxUnlockedStep,
        panelCollapsed: state.panelCollapsed,
        quoteExpanded: state.quoteExpanded,
      },
    };
  }

  /** 将一张 PNG dataURL 重新绘制到目标 canvas */
  function restoreLayer(targetCanvas, targetCtx, dataURL) {
    return new Promise(resolve => {
      const img = new Image();
      img.onload = () => {
        targetCtx.clearRect(0, 0, CW, CH);
        targetCtx.drawImage(img, 0, 0, CW, CH);
        resolve();
      };
      img.onerror = resolve;
      img.src = dataURL;
    });
  }

  /** 写入 localStorage */
  function persistDraft(draft) {
    const payload = JSON.stringify(draft);
    // 预估体积（2 UTF-8 bytes per char）> 4.2MB → 直接放弃，避免 quota error 前置
    if (payload.length > 2_100_000) return false;
    try {
      localStorage.setItem(DRAFT_KEY, payload);
      return true;
    } catch (e) {
      // 策略 1：先删掉 DRAFT_KEY 再重试（应对旧草稿已占用 key 的情况）
      try { localStorage.removeItem(DRAFT_KEY); localStorage.setItem(DRAFT_KEY, payload); return true; } catch(_) {}
      // 策略 2：尝试裁剪 store 中历史作品（通常是最大存储占用）至 5 个并清空作品 dataUrl 以释放空间，再试写草稿
      try {
        const sRaw = localStorage.getItem("qcy_archive_v1");
        if (sRaw) {
          const s = JSON.parse(sRaw);
          if (Array.isArray(s.works) && s.works.length > 3) {
            s.works = s.works.slice(0, 3).map(w => ({ ...w, dataUrl: "" }));
            localStorage.setItem("qcy_archive_v1", JSON.stringify(s));
            try { localStorage.setItem(DRAFT_KEY, payload); return true; } catch(__) {}
          }
        }
      } catch(_) {}
      // 策略 3：裸降级——仅保存 state 不含画布图（体积 <20KB），恢复时提示"图层已丢失，仅保留进度状态"
      try {
        const liteDraft = { version: 1, savedAt: Date.now(), canvas: draft.canvas, state: draft.state, layers: { design: "", carve: "", ink: "" }, lite: true };
        localStorage.setItem(DRAFT_KEY, JSON.stringify(liteDraft));
        return true;
      } catch(_) {
        return false;
      }
    }
  }

  /** 保存草稿；manual=true 时显示"已保存"提示 2 秒 */
  function saveDraft(manual) {
    const draft = collectDraft();
    const ok = persistDraft(draft);
    if (!ok) {
      // 自动保存失败 → 静默不打扰（用户无法做什么）；手动保存失败 → 加 45s 冷却防刷屏
      if (manual) {
        const now = Date.now();
        if (now - lastStorageErrorToastAt > 45_000) {
          lastStorageErrorToastAt = now;
          toast("浏览器存储空间已满，草稿暂存内存中，建议先下载作品备份", "error");
        }
      }
      return;
    }
    if (manual) {
      // 保存按钮"已保存"视觉反馈 2 秒（仅图标模式，使用背景色变化）
      saveBtn.classList.add("studio-save-btn-saved");
      setTimeout(() => {
        saveBtn.classList.remove("studio-save-btn-saved");
      }, 2000);
      toast("保存成功", "success");
    } else {
      // 自动保存：右上角轻量提示，不干扰创作
      showAutoSaveHint();
    }
  }

  /** 角落轻量级自动保存提示（2 秒后自动消失） */
  function showAutoSaveHint() {
    let hint = wrap.querySelector(".studio-autosave-hint");
    if (!hint) {
      hint = el("div", { class: "studio-autosave-hint", "aria-live": "polite" }, [
        el("span", { class: "autosave-dot" }),
        el("span", {}, ["已自动保存"]),
      ]);
      wrap.appendChild(hint);
    }
    hint.classList.add("visible");
    if (autoSaveHintTimer) clearTimeout(autoSaveHintTimer);
    autoSaveHintTimer = setTimeout(() => {
      hint.classList.remove("visible");
    }, 2000);
  }

  /** 操作后 3 秒触发自动保存 */
  function scheduleAutoSave() {
    if (debouncedSaveTimer) clearTimeout(debouncedSaveTimer);
    debouncedSaveTimer = setTimeout(() => saveDraft(false), 3000);
  }

  /** 重置 3 分钟兜底计时器 */
  function resetAutoSaveTimer() {
    if (autoSaveTimer) clearInterval(autoSaveTimer);
    autoSaveTimer = setInterval(() => saveDraft(false), 3 * 60 * 1000);
  }

  /** 恢复草稿（返回 true 表示成功恢复） */
  async function restoreDraft() {
    let raw = null;
    try { raw = localStorage.getItem(DRAFT_KEY); } catch (e) { return false; }
    if (!raw) return false;
    let draft;
    try { draft = JSON.parse(raw); } catch (e) { return false; }
    if (!draft || !draft.layers || !draft.state) return false;

    const s = draft.state;
    Object.assign(state, {
      step: s.step || 1,
      tool: s.tool || "brush",
      carveMode: s.carveMode || "yin",
      brushSize: s.brushSize ?? 6,
      knifeSize: s.knifeSize ?? 8,
      rollerSize: s.rollerSize ?? 50,
      color: s.color || COLORS[0].hex,
      card: CARDS.find(c => c.id === s.cardId) || CARDS[0],
      mirror: !!s.mirror,
      preset: s.preset || "empty",
      density: s.density ?? 50,
      smooth: s.smooth ?? 50,
      pressure: s.pressure ?? 50,
      soundOn: !!s.soundOn,
      lifted: !!s.lifted,
      workSaved: !!s.workSaved,
      strokeCount: s.strokeCount || 0,
      knifeCount: s.knifeCount || 0,
      inkStrokeCount: s.inkStrokeCount || 0,
      colorSet: new Set(s.colorSet || []),
      pressCount: s.pressCount || 0,
      stepCompleted: s.stepCompleted || [false, false, false, false, false],
      maxUnlockedStep: s.maxUnlockedStep || 1,
      panelCollapsed: !!s.panelCollapsed,
      quoteExpanded: !!s.quoteExpanded,
    });

    await Promise.all([
      restoreLayer(designLayer, dctx, draft.layers.design),
      restoreLayer(carveLayer,  cctx, draft.layers.carve),
      restoreLayer(inkLayer,    ictx, draft.layers.ink),
    ]);

    if (draft.lite || (!draft.layers.design && !draft.layers.carve && !draft.layers.ink)) {
      // 轻量草稿：三层画布图均丢失 → 若 step>3 会让 composite() fillRect 整版卡纸色（用户感知黑/白异常）
      // 强制回落到 ≤ 3：composite() 走木板渐变分支，底色保持木板棕一致
      if (state.step > 3) state.step = 3;
      toast("检测到轻量草稿：仅恢复了进度状态，图层图像因空间不足未保留", "warn");
    }

    return true;
  }

  /**
   * 仅手动保存：用户点击右上角"保存"按钮才写 localStorage，
   * 任何未手动触发的绘画修改（mouseup/touchend/slider/3min 兜底）都不自动保存
   */
  // 画布操作后的自动保存监听器：全部移除（手动保存模式要求：仅 saveBtn 触发 saveDraft(true)）
  // 页面卸载前也不再自动隐式保存 → 用户主动保存才写盘

  // 启动：恢复草稿 → 重渲染（不启动自动保存计时器：手动保存模式）
  restoreDraft().then(restored => {
    if (restored) {
      // 恢复后让画布与状态栏同步刷新
      composite();
      renderTools();
      updateBottomStatus();
      updateStepperLock();
      if (typeof updateStatusBar === "function") updateStatusBar();
      gotoStep(state.step);
      toast("已恢复上次创作进度", "success");
    }
  });

  return () => {
    window.removeEventListener("mouseup", endDraw);
    if (autoSaveTimer) clearInterval(autoSaveTimer);
    if (debouncedSaveTimer) clearTimeout(debouncedSaveTimer);
    if (autoSaveHintTimer) clearTimeout(autoSaveHintTimer);
  };
}