/* AI 版画数字人 — 古籍翻阅式导览 + 语音播报
   布局：左 35% 数字人 + 推荐问题 + 语音控制条；右 65% 标题 + 舞台 + 输入
*/
import { knowledgeBase, composeKnowledgeAnswer } from "../knowledge.js";
import { el, toast } from "../ui.js";
import { store } from "../store.js";
import { navigate } from "../router.js";

/** 左侧推荐问题：直接绑定 knowledgeBase 中每个条目的 questions[0] */
const SUGGEST_QUESTIONS = knowledgeBase.slice(0, 6).map(k => k.questions[0]);

const CAICAI_IMG = "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=" +
  encodeURIComponent("Young ancient-style Chinese girl digital narrator, traditional costume with cinnabar red and ochre, folk craft apprentice spirit, friendly expressive, warm background, artistic illustration, not photograph, Qijiang printmaking theme") +
  "&image_size=portrait_4_3";

const MODEL_PATH = "./images/数字人彩彩.glb";

const CHARACTER_BUBBLES = [
  "",
  "想知道綦江农民版画的故事吗？尽管问我，我可是有备而来的。",
  "版画的每一刀都藏着匠人的心事，你想从哪里听起呢？",
  "从汉代崖墓到巴渝山野，这片土地的版画传承了一千八百年。",
  "点我说话不如直接问我问题，我的脑袋里装着一整个知识库呢。",
  "彩彩正在聆听——你可以问我历史、工艺、传承人，我都有答案。"
];

/* ---------- SVG 细线图标 ---------- */
const ICON_BOOK = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v14H6a2 2 0 0 1-2-2V5z"/><path d="M6 17h12"/></svg>`;
const ICON_QUESTION = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.8.4-1 .9-1 1.7"/><path d="M12 17h.01"/></svg>`;
const ICON_VOICE = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0"/><path d="M12 18v3"/></svg>`;
const ICON_SEND = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12l16-8-5 18-3-8-8-2z"/></svg>`;
const ICON_STAR = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l2.6 5.3 5.9.9-4.3 4.2 1 5.9L12 16.8 6.8 19.3l1-5.9L3.5 9.2l5.9-.9L12 3z"/></svg>`;
const ICON_SHARE = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7"/><path d="M16 6l-4-4-4 4"/><path d="M12 2v14"/></svg>`;
const ICON_DIA = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 12h8M12 8v8"/></svg>`;
const ICON_ARROW_LEFT = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>`;
const ICON_WAVE = `<svg viewBox="0 0 40 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><path d="M3 12h2M8 6v12M13 10v4M18 4v16M23 8v8M28 6v12M33 10v4M38 12h2"/></svg>`;
/* 语音指示器 SVG */
const ICON_MIC = `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0"/><path d="M12 18v3"/></svg>`;

/* ============================================================
   语音播报模块(Web Speech API + 容错降级)
   ============================================================ */
const SpeechMgr = (() => {
  const SUPPORTED = typeof window !== "undefined" && "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
  let cachedVoices = [];
  let currentUtter = null;
  let currentText = "";
  let isPaused = false;
  let preferredFemaleVoice = null;
  let currentVolume = 0.8;
  let speakingIndicatorCb = null;
  let animInterval = null; // 嘴型/点头驱动

  function loadVoices() {
    if (!SUPPORTED) return;
    try {
      cachedVoices = speechSynthesis.getVoices() || [];
      // 女声优先
      preferredFemaleVoice = cachedVoices.find(v =>
        (v.lang || "").toLowerCase().includes("zh") &&
        (/female|xiaoxiao|xiaoyi|xiaohan|xiaorou|tingting|yaoyao/i.test(v.name))
      ) || cachedVoices.find(v => (v.lang || "").toLowerCase().includes("zh")) || null;
    } catch (e) {
      cachedVoices = [];
      preferredFemaleVoice = null;
    }
  }
  if (SUPPORTED) {
    loadVoices();
    speechSynthesis.onvoiceschanged = loadVoices;
  }

  function setVolume(v) {
    currentVolume = clamp01(v);
    if (currentUtter) currentUtter.volume = currentVolume;
  }

  function clamp01(x) { return Math.max(0, Math.min(1, x)); }

  /* 预处理文本用于朗读:poetic + facts,去除 markdown、引用出处、表情、emoji */
  function prepareSpeechText(res) {
    if (!res || !res.hit) {
      // 未命中/短输入:直接读 missHint
      return (res?.missHint || "").replace(/\*\*/g, "").replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, "");
    }
    const parts = [res.poetic, ...(res.facts || [])];
    let s = parts.join("，").replace(/\*\*/g, "");
    // 去掉引用标记 [source]
    s = s.replace(/\[[^\]]*\]/g, "");
    // 去除 emoji
    s = s.replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{1F000}-\u{1FFFF}]/gu, "");
    // 合并多余标点空格
    s = s.replace(/\s+/g, "").replace(/[，。；]{2,}/g, "。");
    return s;
  }

  function onBoundary(e) {
    // 回调:驱动嘴型动画
    if (typeof speakingIndicatorCb === "function") {
      speakingIndicatorCb("mouth", e.charIndex || 0);
    }
  }

  function speak(text, opts = {}) {
    const autoPlay = opts.auto !== false;
    if (!SUPPORTED || !text) {
      try {
        if (typeof speakingIndicatorCb === "function") speakingIndicatorCb("done");
      } catch (e) { /* noop */ }
      return false;
    }
    try {
      // 打断当前
      speechSynthesis.cancel();
      isPaused = false;
      currentText = text;
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = "zh-CN";
      utter.rate = 0.9;
      utter.pitch = 1.1;
      utter.volume = currentVolume;
      if (preferredFemaleVoice || cachedVoices.length) {
        // 每读之前再刷新一次 voice 列表,确保加载成功
        const vs = speechSynthesis.getVoices() || cachedVoices;
        const female = vs.find(v =>
          (v.lang || "").toLowerCase().includes("zh") &&
          (/female|xiaoxiao|xiaoyi|xiaohan|xiaorou|tingting|yaoyao/i.test(v.name))
        ) || vs.find(v => (v.lang || "").toLowerCase().includes("zh")) || preferredFemaleVoice;
        if (female) utter.voice = female;
      }
      utter.onstart = () => {
        isPaused = false;
        currentUtter = utter;
        if (typeof speakingIndicatorCb === "function") speakingIndicatorCb("start");
        startMouthAnim();
      };
      utter.onend = () => {
        currentUtter = null;
        isPaused = false;
        if (typeof speakingIndicatorCb === "function") speakingIndicatorCb("done");
        stopMouthAnim();
      };
      utter.onerror = () => {
        currentUtter = null;
        isPaused = false;
        if (typeof speakingIndicatorCb === "function") speakingIndicatorCb("done");
        stopMouthAnim();
      };
      utter.onboundary = onBoundary;
      currentUtter = utter;
      if (autoPlay) speechSynthesis.speak(utter);
      return true;
    } catch (e) {
      try { if (typeof speakingIndicatorCb === "function") speakingIndicatorCb("done"); } catch (e2) { /* noop */ }
      return false;
    }
  }

  function pause() {
    if (!SUPPORTED) return;
    try {
      if (speechSynthesis.speaking && !speechSynthesis.paused) {
        speechSynthesis.pause();
        isPaused = true;
        if (typeof speakingIndicatorCb === "function") speakingIndicatorCb("pause");
        stopMouthAnim();
      }
    } catch (e) { /* noop */ }
  }

  function resume() {
    if (!SUPPORTED) return;
    try {
      if (speechSynthesis.paused) {
        speechSynthesis.resume();
        isPaused = false;
        if (typeof speakingIndicatorCb === "function") speakingIndicatorCb("start");
        startMouthAnim();
      } else if (currentText && !speechSynthesis.speaking) {
        speak(currentText);
      }
    } catch (e) { /* noop */ }
  }

  function togglePause() {
    if (!SUPPORTED) return;
    if (speechSynthesis.paused) resume();
    else pause();
  }

  function stop() {
    if (!SUPPORTED) return;
    try {
      speechSynthesis.cancel();
      currentUtter = null;
      isPaused = false;
      currentText = "";
      if (typeof speakingIndicatorCb === "function") speakingIndicatorCb("done");
      stopMouthAnim();
    } catch (e) { /* noop */ }
  }

  function replayCurrent() {
    if (!SUPPORTED) return;
    if (currentText) speak(currentText);
  }

  /* 简单嘴型循环:说话期间每 150ms 触发一次 mouth 回调,开合交替 */
  function startMouthAnim() {
    stopMouthAnim();
    let toggle = false;
    animInterval = setInterval(() => {
      toggle = !toggle;
      if (typeof speakingIndicatorCb === "function") speakingIndicatorCb("mouth-tick", toggle);
    }, 150);
  }
  function stopMouthAnim() {
    if (animInterval) { clearInterval(animInterval); animInterval = null; }
  }

  function isSpeaking() {
    return SUPPORTED && speechSynthesis.speaking;
  }
  function isPausedState() { return isPaused; }

  return {
    supported: () => SUPPORTED,
    speak, pause, resume, togglePause, stop, replayCurrent,
    setVolume, getVolume: () => currentVolume,
    prepareSpeechText,
    onIndicator: (cb) => { speakingIndicatorCb = cb; },
    isSpeaking, isPausedState,
    getCurrentText: () => currentText,
  };
})();

export default function guide() {
  document.body.classList.add("immersive-mode", "guide-page-mode");

  const wrap = el("section", { class: "guide-immersive", "aria-label": "AI 版画数字人导览" });

  /* ---------- 左上 退出按钮 ---------- */
  const topBar = el("header", { class: "guide-topbar" }, [
    el("button", {
      class: "guide-back-btn",
      onclick: () => {
        document.body.classList.remove("immersive-mode", "guide-page-mode");
        window.history.back();
      }
    }, [
      el("span", { class: "guide-back-ico", html: ICON_ARROW_LEFT }),
      el("span", {}, ["退出讲解"]),
    ]),
    el("div", { class: "guide-topbar-title" }, [
      el("span", { class: "guide-topbar-eyebrow" }, ["AI 版画讲解员"]),
    ]),
    el("div", { class: "guide-topbar-status" }, [
      el("span", { class: "guide-status-dot" }),
      el("span", {}, ["在线"]),
    ]),
  ]);
  wrap.appendChild(topBar);

  /* ---------- 主体：左右分栏 ---------- */
  const mainContent = el("div", { class: "guide-main" });

  /* ======================= 左侧 35% ======================= */
  const leftPanel = el("aside", { class: "guide-left-panel" });

  // 数字人展示区
  const modelZone = el("div", { class: "guide-model-zone" });

  const modelContainer = el("div", { class: "guide-model-container" });

  // 四角哑金 L 形角标
  ["tl", "tr", "bl", "br"].forEach(pos => {
    modelContainer.appendChild(el("span", { class: `guide-corner-mark guide-corner-${pos}` }));
  });

  // 右上角:说话状态脉冲指示器(可点击切换朗读暂停/继续)
  const speechStatusEl = el("div", { class: "guide-speech-status guide-speech-idle", role: "button", tabindex: "0", title: "点击暂停/继续朗读", "aria-label": "语音播放控制" }, [
    el("span", { class: "guide-speech-status-ico", html: ICON_MIC }),
  ]);
  speechStatusEl.addEventListener("click", (e) => {
    e.stopPropagation();
    if (!SpeechMgr.supported()) return;
    if (SpeechMgr.isSpeaking()) {
      if (SpeechMgr.isPausedState()) SpeechMgr.resume();
      else SpeechMgr.pause();
    } else if (SpeechMgr.getCurrentText()) {
      SpeechMgr.replayCurrent();
    }
  });
  speechStatusEl.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); speechStatusEl.click(); }
  });
  modelContainer.appendChild(speechStatusEl);

  // 原来的呼吸灯(移到旁边,避免冲突)——保留为聆听提示
  const breathLamp = el("div", { class: "guide-breath-lamp", style: "top:auto;bottom:16px;left:16px" }, [
    el("span", { class: "guide-breath-dot" }),
    el("span", {}, ["聆听中"]),
  ]);
  modelContainer.appendChild(breathLamp);

  // 3D 模型
  const modelViewer = document.createElement("model-viewer");
  modelViewer.setAttribute("src", MODEL_PATH);
  modelViewer.setAttribute("alt", "彩彩数字人模型");
  modelViewer.setAttribute("camera-orbit", "0deg 80deg 3.2m");
  modelViewer.setAttribute("min-camera-orbit", "-15deg 70deg 2.5m");
  modelViewer.setAttribute("max-camera-orbit", "15deg 90deg 4m");
  modelViewer.setAttribute("camera-controls", "");
  modelViewer.setAttribute("interaction-prompt", "none");
  modelViewer.setAttribute("disable-zoom", "");
  modelViewer.setAttribute("disable-pan", "");
  modelViewer.setAttribute("shadow-intensity", "1");
  modelViewer.setAttribute("environment-image", "neutral");
  modelViewer.setAttribute("exposure", "1.0");
  modelViewer.setAttribute("field-of-view", "30deg");
  modelViewer.style.pointerEvents = "auto";

  const loadingOverlay = el("div", { class: "guide-model-loading" }, [
    el("div", { class: "guide-loading-spinner" }),
    el("span", { class: "guide-loading-text" }, ["彩彩正在起身相迎"]),
  ]);
  const loadingText = loadingOverlay.querySelector(".guide-loading-text");
  modelContainer.appendChild(loadingOverlay);
  modelContainer.appendChild(modelViewer);

  // 同心圆纹理层
  modelContainer.appendChild(el("div", { class: "guide-ring-texture" }));

  const breathingOverlay = el("div", { class: "guide-breathing-overlay" });
  modelContainer.appendChild(breathingOverlay);

  // 点击提示
  const clickHint = el("div", { class: "guide-click-hint" }, [
    el("span", { class: "guide-click-hint-icon", html: ICON_QUESTION }),
    el("span", { class: "guide-click-hint-text" }, ["点彩彩，听一句话"]),
  ]);
  modelContainer.appendChild(clickHint);

  const bubbleContainer = el("div", { class: "guide-character-bubble", id: "characterBubble" });
  modelContainer.appendChild(bubbleContainer);

  let modelLoaded = false;
  let loadTimeout;

  modelViewer.addEventListener("progress", (e) => {
    const pct = Math.round((e.detail?.totalProgress ?? 0) * 100);
    loadingText.textContent = `彩彩正在起身相迎 · ${pct}%`;
  });
  modelViewer.addEventListener("load", () => {
    modelLoaded = true;
    clearTimeout(loadTimeout);
    loadingOverlay.remove();
    modelContainer.querySelector(".guide-fallback")?.remove();
    modelContainer.classList.add("model-loaded");
  });
  modelViewer.addEventListener("error", () => {
    modelLoaded = true;
    clearTimeout(loadTimeout);
    loadingOverlay.remove();
    showFallbackImage(modelContainer);
  });
  // 模型约 85MB，下载耗时远超 10 秒；仅在长时间毫无进展（如组件未能加载）时兜底降级
  loadTimeout = setTimeout(() => {
    if (!modelLoaded) {
      loadingOverlay.remove();
      showFallbackImage(modelContainer);
    }
  }, 60000);

  // 点击模型触发气泡 + 说话时点击暂停播放
  let lastBubbleText = "";
  let bubbleTimer = null;
  function showCharacterBubble() {
    const available = CHARACTER_BUBBLES.filter(b => b !== lastBubbleText);
    const pool = available.length ? available : CHARACTER_BUBBLES;
    const text = pool[Math.floor(Math.random() * pool.length)];
    lastBubbleText = text;
    if (bubbleTimer) clearTimeout(bubbleTimer);

    bubbleContainer.innerHTML = "";
    bubbleContainer.appendChild(el("div", { class: "guide-bubble-content" }, [text]));
    bubbleContainer.appendChild(el("div", { class: "guide-bubble-tail" }));

    bubbleContainer.classList.remove("visible");
    void bubbleContainer.offsetWidth;
    bubbleContainer.classList.add("visible");

    modelContainer.classList.remove("character-react");
    void modelContainer.offsetWidth;
    modelContainer.classList.add("character-react");

    bubbleTimer = setTimeout(() => {
      bubbleContainer.classList.remove("visible");
      modelContainer.classList.remove("character-react");
    }, 3000);
  }
  modelContainer.addEventListener("click", (e) => {
    if (e.target.closest(".guide-character-bubble")) return;
    // 规则:播放中点击 → 暂停
    if (SpeechMgr.isSpeaking()) {
      if (SpeechMgr.isPausedState()) SpeechMgr.resume();
      else SpeechMgr.pause();
      return;
    }
    showCharacterBubble();
  });

  modelZone.appendChild(modelContainer);

  // 底部：彩彩名字 + 音频波形
  const heroInfo = el("div", { class: "guide-hero-info" }, [
    el("div", { class: "guide-hero-name" }, ["彩彩"]),
    el("div", { class: "guide-hero-role" }, ["AI 版画讲解员"]),
  ]);

  const waveIndicator = el("div", { class: "guide-wave-indicator", id: "waveIndicator" });
  for (let i = 0; i < 5; i++) {
    waveIndicator.appendChild(el("span", { class: "guide-wave-bar", style: `--delay:${i * 0.1}s` }));
  }

  const heroRow = el("div", { class: "guide-hero-row" }, [heroInfo, waveIndicator]);
  modelZone.appendChild(heroRow);

  /* 语音控制:点击右上角语音指示器(或彩彩本体)即可暂停/继续朗读,无需独立控制条 */

  leftPanel.appendChild(modelZone);

  /* ---------- 推荐问题区 ---------- */
  const suggestZone = el("div", { class: "guide-suggest-zone" });

  const suggestHeader = el("div", { class: "guide-suggest-header" }, [
    el("span", { class: "guide-diamond" }),
    el("span", {}, ["不知从何问起？"]),
    el("span", { class: "guide-diamond" }),
  ]);
  suggestZone.appendChild(suggestHeader);

  const suggestList = el("div", { class: "guide-suggest-list" });
  const suggestItems = SUGGEST_QUESTIONS.map((q, i) => {
    const btn = el("button", {
      class: "guide-suggest-item",
      onclick: () => ask(q, i, true)
    }, [
      el("span", { class: "guide-suggest-num" }, [String(i + 1).padStart(2, "0")]),
      el("span", { class: "guide-suggest-text" }, [q]),
      el("span", { class: "guide-suggest-arrow", html: "→" }),
    ]);
    return btn;
  });
  suggestItems.forEach(b => suggestList.appendChild(b));
  suggestZone.appendChild(suggestList);

  suggestZone.appendChild(el("div", { class: "guide-suggest-divider" }));
  leftPanel.appendChild(suggestZone);

  mainContent.appendChild(leftPanel);

  /* ======================= 右侧 65% ======================= */
  const rightPanel = el("section", { class: "guide-right-panel" });

  // 顶部标题区（固定）
  const headerZone = el("header", { class: "guide-header-zone" }, [
    el("div", { class: "guide-header-deco" }),
    el("div", { class: "guide-header-inner" }, [
      el("div", { class: "guide-header-title" }, [
        el("span", { class: "guide-header-eyebrow" }, ["ASK THE BLOCK · 问画"]),
        el("h1", { class: "guide-header-main" }, ["向典籍请教一件事"]),
      ]),
      el("div", { class: "guide-header-note" }, [
        "本地知识库检索先找到出处，再组织有画面的讲述。无出处，不作答。"
      ]),
    ]),
  ]);
  rightPanel.appendChild(headerZone);

  // 内容舞台（flex 1，可滚动）
  const stage = el("div", { class: "guide-stage", id: "guideStage", "aria-live": "polite" });
  rightPanel.appendChild(stage);

  // 底部输入区（固定）
  const inputZone = el("div", { class: "guide-input-zone" }, [
    el("div", { class: "guide-input-deco" }),
    el("div", { class: "guide-input-inner" }, [
      el("div", { class: "guide-input-vertical-label" }, ["问画笺"]),
      el("div", { class: "guide-input-main" }, [
        el("textarea", {
          class: "guide-input-textarea",
          id: "guide-input",
          placeholder: "例如：綦江农民版画的起源是什么？",
          maxlength: "500",
          rows: "1"
        }),
        el("div", { class: "guide-input-counter" }, ["0/500"]),
      ]),
      el("button", {
        class: "guide-input-voice",
        id: "voiceBtn",
        title: "语音输入",
        onclick: startVoice
      }, [
        el("span", { class: "guide-ico", html: ICON_VOICE }),
        el("span", {}, ["语音"]),
      ]),
      el("button", {
        class: "guide-input-send",
        id: "guide-send",
        onclick: () => ask(currentInputValue(), -1, false)
      }, [
        el("span", {}, ["请教"]),
        el("span", { class: "guide-send-arrow", html: ICON_SEND }),
      ]),
    ]),
    el("div", { class: "guide-input-disclaimer" }, [
      el("span", { class: "guide-ico guide-ico-sm", html: ICON_QUESTION }),
      el("span", {}, ["知识仅来自本地《綦江农民版画知识库》；资料不足时，彩彩会说“此问题出我所学”。"]),
    ]),
  ]);
  rightPanel.appendChild(inputZone);

  mainContent.appendChild(rightPanel);
  wrap.appendChild(mainContent);

  /* ---------- 语音指示器回调:同步右上角状态 + 说话动画 ---------- */
  SpeechMgr.onIndicator((evt, payload) => {
    if (evt === "start") {
      speechStatusEl.classList.remove("guide-speech-idle", "guide-speech-paused");
      speechStatusEl.classList.add("guide-speech-playing");
      playSpeakingAnimation(true);
    } else if (evt === "pause") {
      speechStatusEl.classList.remove("guide-speech-playing", "guide-speech-idle");
      speechStatusEl.classList.add("guide-speech-paused");
      stopSpeakingAnimation();
    } else if (evt === "done") {
      speechStatusEl.classList.remove("guide-speech-playing", "guide-speech-paused");
      speechStatusEl.classList.add("guide-speech-idle");
      stopSpeakingAnimation();
    }
  });

  /* ---------- 渲染空卷 ---------- */
  renderEmptyStage();

  /* ---------- 交互 ---------- */
  const textarea = inputZone.querySelector("#guide-input");
  const counter = inputZone.querySelector(".guide-input-counter");
  textarea.addEventListener("input", () => {
    const len = textarea.value.length;
    counter.textContent = `${len}/500`;
    textarea.style.height = "auto";
    textarea.style.height = Math.min(120, textarea.scrollHeight) + "px";
  });
  textarea.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      ask(textarea.value, -1, false);
    }
  });

  function currentInputValue() { return textarea.value.trim(); }

  // 首访标记:推荐问题(空卷 tag/推荐列表)不会自动触发朗读;仅用户主动输入/点击推荐会
  let isFirstVisit = true;

  function ask(query, suggestedIndex = -1, fromSuggestEmptyTag = false) {
    query = (query || "").trim();
    if (!query) {
      toast("请再多说一点，彩彩才能更好地帮你。", "");
      return;
    }

    // 新问题:立刻停止当前朗读
    SpeechMgr.stop();

    // 激活推荐项高亮
    suggestItems.forEach((b, i) => {
      if (i === suggestedIndex) b.classList.add("active");
      else b.classList.remove("active");
    });

    textarea.value = "";
    textarea.style.height = "auto";
    counter.textContent = "0/500";

    // 显示思考中的"检索中"态
    renderThinkingStage(query);
    playSpeakingAnimation();

    setTimeout(() => {
      const res = composeKnowledgeAnswer(query);
      renderAnswerStage(query, res, suggestedIndex);
      stopSpeakingAnimation();

      // 自动触发朗读(首访推荐问题不自动广播;这里只有主动输入或点击推荐才会触发)
      // 规则：首访 fromSuggestEmptyTag 也不自动广播
      if (!fromSuggestEmptyTag || !isFirstVisit) {
        const speakText = SpeechMgr.prepareSpeechText(res);
        if (speakText) SpeechMgr.speak(speakText);
      }
      // 首次访问中主动提问,之后视为非首访
      if (isFirstVisit) isFirstVisit = false;
    }, 700);
  }

  /* ---------- 空卷 ---------- */
  function renderEmptyStage() {
    stage.innerHTML = "";
    stage.appendChild(el("div", { class: "guide-empty" }, [
      el("div", { class: "guide-empty-book", html: ICON_BOOK }),
      el("div", { class: "guide-empty-title" }, ["问画札记 · 尚未落笔"]),
      el("div", { class: "guide-empty-watermark" }, ["问题有来处 回答有出处"]),
      el("div", { class: "guide-empty-desc" }, ["请坐，想问一段版画故事、一位匠人、一桩往事，都可。"]),
      el("div", { class: "guide-empty-tags" }, [
        el("button", { class: "guide-empty-tag", onclick: () => ask(SUGGEST_QUESTIONS[0], 0, true) }, ["版画的起源"]),
        el("button", { class: "guide-empty-tag", onclick: () => ask(SUGGEST_QUESTIONS[2], 2, true) }, ["刻版技法"]),
        el("button", { class: "guide-empty-tag", onclick: () => ask(SUGGEST_QUESTIONS[1], 1, true) }, ["代表性传承人"]),
      ]),
    ]));
  }

  /* ---------- 检索中态 ---------- */
  function renderThinkingStage(query) {
    stage.innerHTML = "";
    const card = el("div", { class: "guide-card fade-in" }, [
      el("div", { class: "guide-card-q-head" }, [
        el("span", { class: "guide-seal" }, ["问"]),
        el("span", { class: "guide-q-text" }, [query]),
      ]),
      el("div", { class: "guide-card-divider" }),
      el("div", { class: "guide-thinking" }, [
        el("span", { class: "guide-thinking-dot" }),
        el("span", { class: "guide-thinking-dot" }),
        el("span", { class: "guide-thinking-dot" }),
        el("span", {}, ["彩彩正在本地典籍中翻阅相应条目"]),
      ]),
    ]);
    stage.appendChild(card);
    stage.scrollTop = 0;
  }

  /* ---------- 回答页 ---------- */
  function renderAnswerStage(query, res, suggestedIndex) {
    stage.innerHTML = "";

    // 输入过短：单独提示卡片
    if (res.shortInput) {
      const card = el("div", { class: "guide-card fade-in" }, [
        el("div", { class: "guide-card-q-head" }, [
          el("span", { class: "guide-seal" }, ["问"]),
          el("span", { class: "guide-q-text" }, [query]),
        ]),
        el("div", { class: "guide-card-divider" }),
        el("div", { class: "guide-miss" }, [res.missHint]),
      ]);
      stage.appendChild(card);
      stage.scrollTop = 0;
      return;
    }

    // 未命中：固定兜底文案 + 2 个推荐问题
    if (!res.hit) {
      const miss = el("div", { class: "guide-card fade-in" }, [
        el("div", { class: "guide-card-q-head" }, [
          el("span", { class: "guide-seal" }, ["问"]),
          el("span", { class: "guide-q-text" }, [query]),
        ]),
        el("div", { class: "guide-card-divider" }),
        el("div", { class: "guide-miss" }, [res.missHint]),
        el("div", { class: "guide-miss-rel" }, [
          el("div", { class: "guide-miss-title" }, ["以下两题，或许有你想问的"]),
          ...res.related.map((q, i) => el("button", {
            class: "guide-empty-tag",
            onclick: () => ask(q, knowledgeBase.findIndex(k => k.questions[0] === q), false)
          }, [q])),
        ]),
      ]);
      stage.appendChild(miss);
      stage.scrollTop = 0;
      return;
    }

    // 命中：严格按模板拼接
    const card = el("div", { class: "guide-card guide-answer fade-in" });

    // 顶部问题标题栏
    card.appendChild(el("div", { class: "guide-card-q-head" }, [
      el("span", { class: "guide-seal" }, ["问"]),
      el("span", { class: "guide-q-text" }, [query]),
    ]));
    card.appendChild(el("div", { class: "guide-card-divider" }));

    // 诗性开场（单独一段，略大字号）
    card.appendChild(el("p", { class: "guide-answer-poetic" }, [res.poetic]));

    // 事实要点
    const body = el("div", { class: "guide-answer-body" });
    res.factsHtml.forEach(html => {
      body.appendChild(el("p", {
        class: "guide-answer-fact",
        html: html,
      }));
    });
    card.appendChild(body);

    // 出处标注
    card.appendChild(el("div", { class: "guide-answer-credit" }, ["彩彩 据" + res.source + "作答"]));

    // 操作按钮
    const favBtn = el("button", { class: "guide-action-btn", onclick: () => {
      store.addKnowledgeCard({
        q: query,
        a: res.answerText,
        sources: [res.source],
      });
      favBtn.textContent = "已收藏";
      setTimeout(() => {
        favBtn.innerHTML = "";
        favBtn.appendChild(el("span", { class: "guide-ico", html: ICON_STAR }));
        favBtn.appendChild(el("span", {}, ["收藏知识卡"]));
      }, 1500);
      toast("已收藏", "success");
    } }, [
      el("span", { class: "guide-ico", html: ICON_STAR }),
      el("span", {}, ["收藏知识卡"]),
    ]);
    const shareBtn = el("button", { class: "guide-action-btn", onclick: () => {
      if (navigator.clipboard) {
        navigator.clipboard.writeText(res.answerText).then(() => toast("札记已复制到剪贴板", ""));
      } else {
        toast("札记已复制到剪贴板", "");
      }
    } }, [
      el("span", { class: "guide-ico", html: ICON_SHARE }),
      el("span", {}, ["分享札记"]),
    ]);
    card.appendChild(el("div", { class: "guide-action-row" }, [favBtn, shareBtn]));

    // 跳转卡片
    const actionGrid = el("div", { class: "guide-jump-grid" });
    actionGrid.appendChild(el("button", { class: "guide-jump-card", onclick: () => {
      store.state._guideContext = { q: query, res };
      navigate("/studio");
    } }, [
      el("div", { class: "guide-jump-title" }, ["想亲手体验"]),
      el("div", { class: "guide-jump-sub" }, ["前往版画工坊"]),
      el("span", { class: "guide-jump-ico", html: ICON_SEND }),
    ]));
    actionGrid.appendChild(el("button", { class: "guide-jump-card", onclick: () => {
      store.state._guideContext = { q: query, res };
      navigate("/gallery");
    } }, [
      el("div", { class: "guide-jump-title" }, ["想近看器物"]),
      el("div", { class: "guide-jump-sub" }, ["前往数字展厅"]),
      el("span", { class: "guide-jump-ico", html: ICON_SEND }),
    ]));
    card.appendChild(actionGrid);

    // 相关推荐
    if (res.related && res.related.length) {
      card.appendChild(el("div", { class: "guide-related" }, [
        el("div", { class: "guide-related-label" }, ["或许还想问"]),
        ...res.related.map(q => el("button", {
          class: "guide-empty-tag",
          onclick: () => ask(q, knowledgeBase.findIndex(k => k.questions[0] === q), false)
        }, [q])),
      ]));
    }

    stage.appendChild(card);
    stage.scrollTop = 0;
  }

  /* ---------- 语音(识别)输入 ---------- */
  function startVoice() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { toast("当前浏览器不支持语音输入", "error"); return; }
    if (!window.isSecureContext) { toast("语音输入需要 HTTPS 或本地环境", "error"); return; }
    toast("仅在本地处理，不会上传", "");
    const rec = new SR();
    rec.lang = "zh-CN";
    rec.interimResults = false;
    rec.onresult = (e) => {
      textarea.value = e.results[0][0].transcript;
      counter.textContent = `${textarea.value.length}/500`;
      textarea.focus();
    };
    rec.onerror = (e) => toast("语音识别失败：" + e.error, "error");
    const voiceBtn = document.getElementById("voiceBtn");
    if (voiceBtn) {
      voiceBtn.classList.add("recording");
      rec.onend = () => voiceBtn.classList.remove("recording");
    }
    rec.start();
  }

  /* ---------- 动画 ---------- */
  let speakingTimeout = null;
  function playSpeakingAnimation(keep = false) {
    const wave = document.getElementById("waveIndicator");
    if (wave) wave.classList.add("active");
    const container = document.querySelector(".guide-model-container");
    if (container) {
      container.classList.add("speaking");
      container.classList.remove("idle-breathing");
    }
    if (speakingTimeout) clearTimeout(speakingTimeout);
    if (!keep) {
      speakingTimeout = setTimeout(stopSpeakingAnimation, 1200);
    }
  }
  function stopSpeakingAnimation() {
    const wave = document.getElementById("waveIndicator");
    if (wave) wave.classList.remove("active");
    const container = document.querySelector(".guide-model-container");
    if (container) {
      container.classList.remove("speaking");
      container.classList.add("idle-breathing");
    }
  }

  function showFallbackImage(container) {
    const existingFallback = container.querySelector(".guide-fallback");
    if (existingFallback) return;
    const fallback = el("div", { class: "guide-fallback" }, [
      el("img", { src: CAICAI_IMG, alt: "彩彩数字人", class: "guide-fallback-img" }),
    ]);
    container.insertBefore(fallback, container.querySelector(".guide-breathing-overlay"));
    container.classList.add("model-loaded");
  }

  wrap._cleanup = () => {
    document.body.classList.remove("immersive-mode", "guide-page-mode");
    stopSpeakingAnimation();
    if (speakingTimeout) clearTimeout(speakingTimeout);
    if (loadTimeout) clearTimeout(loadTimeout);
    if (bubbleTimer) clearTimeout(bubbleTimer);
    // 停止语音
    try { SpeechMgr.stop(); } catch (e) { /* noop */ }
  };

  return wrap;
}
