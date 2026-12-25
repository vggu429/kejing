/* 沉浸式数字展厅 — 全屏博物馆级体验 */
import { ARTWORKS as OFFICIAL_ARTWORKS } from "../data.js";
import { listUserArtworks, addUserArtwork, removeUserArtwork } from "../user-gallery.js";
import { i18n } from "../i18n.js";
import { el, img, toast, modal, ICON_CLOSE, ICON_STAR, ICON_STAR_FILLED } from "../ui.js";
import { navigate } from "../router.js";
import { store } from "../store.js";

export default function gallery(params, mainEl) {
  // 官方馆藏 + 用户上传作品
  const allArtworks = [...OFFICIAL_ARTWORKS, ...listUserArtworks()];
  const wrap = el("section", { class: "ig-shell", "aria-label": i18n.t("gallery.title") });
  if (mainEl) mainEl.appendChild(wrap);

  // ---------- 状态 ----------
  let idx = 0;
  let rotX = -6, rotY = 18;
  let scale = 1;                     // 50% ~ 300%
  let scaleX = 0, scaleY = 0;       // 平移量 (px)，补偿缩放中心
  const MIN_SCALE = 0.5, MAX_SCALE = 3.0;
  let autoTimer = null;
  let dragging = false;
  let dragStartX = 0, dragStartY = 0;
  let dragStartRotX = 0, dragStartRotY = 0;
  let velocityX = 0, velocityY = 0;
  let lastDragTime = 0;
  let isAnimating = false;
  let fullMode = false;              // 沉浸式全版画模式
  let zoomBadgeTimer = null;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  // ---------- 详情浮窗 (状态声明前置，便于 onKey / cleanup 引用) ----------
  let modalMask = null;
  let modalImgEl = null;
  let modalImgTag = null;
  let modalEyebrow = null;
  let modalTitle = null;
  let modalSub = null;
  let modalFavBtn = null;
  let modalCard = null;
  let modalSecHistory = null;
  let modalSecPattern = null;
  let modalSecCulture = null;
  let modalSourceEl = null;
  let deleteBtn = null;
  let modalOpen = false;
  const favSet = new Set(); // 简单的收藏状态 (当前会话)

  // ---------- 退出按钮 ----------
  const exitBtn = el("button", {
    class: "ig-exit",
    "aria-label": "退出展厅",
    title: "退出展厅",
  }, ["退出展厅"]);
  exitBtn.addEventListener("click", () => navigate("/"));
  wrap.appendChild(exitBtn);

  // ---------- 全画模式退出按钮 ----------
  const fsExitBtn = el("button", {
    class: "ig-fs-exit",
    "aria-label": i18n.t('gallery.exitHint1'),
    title: i18n.t("gallery.exitHint1"),
  }, [i18n.t("gallery.exitHint2")]);
  fsExitBtn.addEventListener("click", () => setFullMode(false));
  wrap.appendChild(fsExitBtn);

  // ---------- 全画模式底部提示 ----------
  const fsHint = el("div", { class: "ig-fs-hint" }, [
    i18n.t('gallery.exitHintFull'),
  ]);
  wrap.appendChild(fsHint);

  // ---------- 标题 ----------
  const header = el("div", { class: "ig-header" }, [
    el("span", { class: "eyebrow" }, ["QIJANG · DIGITAL EXHIBITION"]),
    el("h1", {}, [i18n.t("gallery.title")]),
  ]);
  wrap.appendChild(header);

  // ---------- 3D 旋转指示器 ----------
  const badge3d = el("div", { class: "ig-badge-3d" }, [
    el("span", { class: "dot" }),
    el("span", {}, [i18n.t('gallery.dragHint')]),
  ]);
  wrap.appendChild(badge3d);

  // ---------- 缩放指示器 ----------
  const zoomBadge = el("div", { class: "ig-zoom-badge", id: "ig-zoom-badge" }, [
    el("span", {}, ["ZOOM"]),
    el("span", { class: "bar" }, [el("i", { id: "ig-zoom-bar-fill" })]),
    el("span", { id: "ig-zoom-label" }, ["100%"]),
  ]);
  wrap.appendChild(zoomBadge);

  // ---------- 左侧展陈区 ----------
  const stage = el("div", { class: "ig-stage" });

  // 博物馆灯光
  const spot = el("div", { class: "ig-spotlight", "aria-hidden": "true" });
  const spotL = el("div", { class: "ig-spotlight-side left", "aria-hidden": "true" });
  const spotR = el("div", { class: "ig-spotlight-side right", "aria-hidden": "true" });
  stage.append(spot, spotL, spotR);

  // 3D 画框场景
  const scene = el("div", { class: "ig-scene" });
  const frame = el("div", { class: "ig-frame", id: "ig-frame", role: "img" });

  const outer = el("div", { class: "ig-frame-outer", "aria-hidden": "true" });
  const mat = el("div", { class: "ig-frame-mat" });
  const glass = el("div", { class: "ig-frame-glass", "aria-hidden": "true" });

  frame.append(outer, mat, glass);
  scene.appendChild(frame);
  stage.appendChild(scene);

  // 展陈信息(左下)
  const infoLeft = el("div", { class: "ig-info-left" });
  const infoRight = el("div", { class: "ig-info-right" });
  const infoBar = el("div", { class: "ig-info" }, [infoLeft, infoRight]);
  stage.appendChild(infoBar);

  // 控制栏
  const controls = el("div", { class: "ig-controls", role: "group", "aria-label": "展品控制" });
  const prevBtn = el("button", {
    class: "ig-ctrl-btn",
    "aria-label": i18n.t("gallery.prev"),
    title: i18n.t("gallery.prev"),
  }, ["‹"]);
  const autoBtn = el("button", {
    class: "ig-ctrl-btn",
    "aria-label": "自动切换",
    title: "自动切换",
  }, ["▶"]);
  const nextBtn = el("button", {
    class: "ig-ctrl-btn",
    "aria-label": i18n.t("gallery.next"),
    title: i18n.t("gallery.next"),
  }, ["›"]);
  controls.append(prevBtn, autoBtn, nextBtn);
  stage.appendChild(controls);

  // 全屏查看按钮 (底部显眼)
  const fullBtn = el("button", {
    class: "ig-fullscreen-btn",
    "aria-label": "全屏查看版画",
    title: "全屏查看版画",
  }, [
    el("span", { class: "ico", style: "font-family:var(--f-serif);font-weight:700" }, ["展"]),
    el("span", {}, ["全屏查看"]),
  ]);
  fullBtn.addEventListener("click", () => setFullMode(true));
  stage.appendChild(fullBtn);

  // 底部署名
  const credit = el("div", { class: "ig-credit" }, ["刻镜・新生 · 数字展厅 / QIJANG DIGITAL MUSEUM"]);
  stage.appendChild(credit);

  wrap.appendChild(stage);

  // ---------- 右侧索引面板 ----------
  const panel = el("div", { class: "ig-panel" });
  const panelHead = el("div", { class: "ig-panel-head" }, [
    el("div", {}, [
      el("span", { class: "eyebrow" }, ["COLLECTION"]),
      el("div", { class: "count" }, [String(allArtworks.length).padStart(2, "0")]),
      el("div", { class: "count-label" }, ["馆藏总数"]),
    ]),
    el("div", { style: "text-align:right" }, [
      el("div", { class: "count", id: "ig-current-count" }, [String(idx + 1).padStart(2, "0")]),
      el("div", { class: "count-label" }, ["当前位置"]),
    ]),
  ]);
  panel.appendChild(panelHead);

  const list = el("div", { class: "ig-panel-list", id: "ig-panel-list" });
  panel.appendChild(list);

  wrap.appendChild(panel);

  // ---------- 加载遮罩 ----------
  const loading = el("div", { class: "ig-loading", id: "ig-loading" }, [
    el("div", { class: "ig-loading-box" }, [
      el("div", { class: "spinner" }),
      el("div", { class: "label" }, [i18n.t("gallery.title") + " · 正在加载"]),
      el("div", { class: "progress-label", id: "ig-progress-label" }, ["载入展品…"]),
      el("div", { class: "ig-loading-bar" }, [
        el("div", { class: "ig-loading-bar-fill", id: "ig-loading-bar-fill" }),
      ]),
    ]),
  ]);
  stage.appendChild(loading);

  // ---------- 变形应用: 旋转(画框) + 缩放+平移(scene 容器, 保证鼠标为中心) ----------
  function applyFrameTransform() {
    frame.style.transform = `rotateX(${rotX}deg) rotateY(${rotY}deg)`;
  }
  function applySceneTransform() {
    scene.style.transform = `translate(${scaleX}px, ${scaleY}px) scale(${scale})`;
    updateZoomBadge();
  }

  function updateZoomBadge() {
    const label = document.getElementById("ig-zoom-label");
    const bar = document.getElementById("ig-zoom-bar-fill");
    const badge = document.getElementById("ig-zoom-badge");
    const pct = Math.round(scale * 100);
    const ratio = (scale - MIN_SCALE) / (MAX_SCALE - MIN_SCALE);
    if (label) label.textContent = pct + "%";
    if (bar) bar.style.width = (ratio * 100) + "%";
    if (badge) {
      badge.classList.add("show");
      if (zoomBadgeTimer) clearTimeout(zoomBadgeTimer);
      zoomBadgeTimer = setTimeout(() => badge.classList.remove("show"), 1200);
    }
  }

  function resetZoom() {
    scale = 1; scaleX = 0; scaleY = 0;
    applySceneTransform();
  }

  // ---------- 沉浸式全版画模式 ----------
  function setFullMode(on) {
    fullMode = on;
    if (on) {
      wrap.classList.add("ig-full-mode");
      resetZoom();
    } else {
      wrap.classList.remove("ig-full-mode");
      resetZoom();
    }
  }

  // ---------- 滚轮缩放: 以鼠标位置为中心 ----------
  function onWheel(e) {
    if (!e.ctrlKey && !e.metaKey) e.preventDefault(); // 仅阻止常规滚动
    const rect = scene.getBoundingClientRect();
    // 鼠标相对于 scene 中心的偏移(像素, 未缩放前)
    const mx = e.clientX - (rect.left + rect.width / 2);
    const my = e.clientY - (rect.top + rect.height / 2);

    // 滚轮增量 -> 缩放因子
    const delta = Math.max(-1, Math.min(1, e.deltaY));
    const factor = delta < 0 ? 1.1 : 1 / 1.1;
    let newScale = scale * factor;
    // 计算 -> 裁剪边界
    if (newScale > MAX_SCALE) newScale = MAX_SCALE;
    if (newScale < MIN_SCALE) newScale = MIN_SCALE;
    if (Math.abs(newScale - scale) < 1e-4) return;

    // 保持鼠标下的点稳定:
    // p' = s * p + t  =>  t2 = p_mouse * (s1-s2) + t1 * (s2/s1)?
    // 更稳妥: 以 scene 坐标系 (divide by current scale) 作为锚点
    const scaleR = newScale / scale;
    // 当前鼠标点(scene坐标系) = (鼠标相对中心 - 平移) / 当前缩放
    const anchorScnX = (mx - scaleX) / scale;
    const anchorScnY = (my - scaleY) / scale;
    // 新的平移: 保证 anchorScn * newScale + newTrans = 屏幕像素 mx
    const newX = mx - anchorScnX * newScale;
    const newY = my - anchorScnY * newScale;
    scale = newScale;
    scaleX = newX;
    scaleY = newY;
    applySceneTransform();
  }

  // ---------- 3D 画框拖拽旋转 ----------
  function onPointerDown(e) {
    if (isAnimating) return;
    dragging = true;
    frame.classList.add("dragging");
    const p = e.touches ? e.touches[0] : e;
    dragStartX = p.clientX;
    dragStartY = p.clientY;
    dragStartRotX = rotX;
    dragStartRotY = rotY;
    velocityX = 0;
    velocityY = 0;
    lastDragTime = performance.now();
    // pointerId 仅在 PointerEvent 有效，普通 mouse/touch 需跳过
    if (typeof e.pointerId === "number" && e.pointerId >= 0 && typeof frame.setPointerCapture === "function") {
      try { frame.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ }
    }
  }

  function onPointerMove(e) {
    if (!dragging) return;
    const p = e.touches ? e.touches[0] : e;
    const now = performance.now();
    const dt = now - lastDragTime;
    const dx = p.clientX - dragStartX;
    const dy = p.clientY - dragStartY;
    const newRotY = dragStartRotY + dx * 0.4;
    const newRotX = dragStartRotX - dy * 0.3;
    velocityX = (newRotX - rotX) / Math.max(dt, 1);
    velocityY = (newRotY - rotY) / Math.max(dt, 1);
    rotX = newRotX;
    rotY = newRotY;
    rotX = Math.max(-60, Math.min(60, rotX));
    applyFrameTransform();
    lastDragTime = now;
  }

  function onPointerUp() {
    if (!dragging) return;
    dragging = false;
    frame.classList.remove("dragging");
    inertiaLoop();
  }

  let inertiaRaf = null;
  function inertiaLoop() {
    if (inertiaRaf) cancelAnimationFrame(inertiaRaf);
    const step = () => {
      if (dragging) return;
      velocityX *= 0.94;
      velocityY *= 0.94;
      if (Math.abs(velocityX) < 0.02 && Math.abs(velocityY) < 0.02) return;
      rotX += velocityX * 16;
      rotY += velocityY * 16;
      rotX = Math.max(-60, Math.min(60, rotX));
      applyFrameTransform();
      inertiaRaf = requestAnimationFrame(step);
    };
    inertiaRaf = requestAnimationFrame(step);
  }

  // 鼠标 / 触摸
  frame.addEventListener("mousedown", onPointerDown);
  window.addEventListener("mousemove", onPointerMove);
  window.addEventListener("mouseup", onPointerUp);
  frame.addEventListener("touchstart", onPointerDown, { passive: true });
  window.addEventListener("touchmove", onPointerMove, { passive: true });
  window.addEventListener("touchend", onPointerUp);

  // 滚轮缩放 (绑定在 stage 上, 这样鼠标只要在左侧舞台都能缩放)
  stage.addEventListener("wheel", onWheel, { passive: false });
  // 双击还原
  scene.addEventListener("dblclick", resetZoom);

  // ---------- 全画模式: 点击画面任意处退出 ----------
  stage.addEventListener("click", (e) => {
    // 排除按钮等交互
    if (!fullMode) return;
    if (e.target.closest("button") || e.target.closest("a")) return;
    setFullMode(false);
  });

  // ---------- 上传作品 modal ----------
  function openUploadModal() {
    // 作品真实字段：图为 dataUrl，名称取 comment/name/card（兼容旧数据 img）
    const allWorks = store.state.works || [];
    const works = allWorks.filter(w => w.dataUrl || w.img);
    if (!works.length) {
      toast("你还没有带画稿的作品，先去版画工坊创作一幅吧", "");
      setTimeout(() => { location.hash = "#/studio"; }, 600);
      return;
    }
    const workName = w => w.comment || w.name || w.card || ("我的版画 " + String(w.id).slice(-4));

    // 作品选择列表（缩略图网格）
    const pickBox = el("div", { style: "display:grid;grid-template-columns:repeat(4,1fr);gap:8px;max-height:200px;overflow-y:auto;" });
    let selectedWork = works[0];
    works.forEach(w => {
      const thumb = el("img", {
        src: w.dataUrl || w.img, alt: workName(w),
        style: "width:100%;aspect-ratio:1;object-fit:cover;border-radius:6px;cursor:pointer;border:2px solid transparent;background:#FAF3E8;",
      });
      if (w.id === selectedWork.id) thumb.style.borderColor = "var(--cinnabar)";
      thumb.addEventListener("click", () => {
        pickBox.querySelectorAll("img").forEach(x => x.style.borderColor = "transparent");
        thumb.style.borderColor = "var(--cinnabar)";
        selectedWork = w;
        nameInput.value = workName(w);
      });
      pickBox.appendChild(thumb);
    });

    const nameInput = el("input", { value: workName(selectedWork), placeholder: "作品名", style: "width:100%;padding:10px;border:1px solid var(--line);border-radius:8px;box-sizing:border-box;" });
    const artistInput = el("input", { placeholder: "作者署名", style: "width:100%;padding:10px;border:1px solid var(--line);border-radius:8px;box-sizing:border-box;" });

    const saveBtn = el("button", { class: "btn btn-cinnabar", style: "flex:1;padding:12px;" }, ["上传展览"]);
    saveBtn.addEventListener("click", () => {
      if (!selectedWork) { toast("请选择一幅作品", ""); return; }
      if (!nameInput.value.trim()) { toast("请填写作品名", ""); return; }
      addUserArtwork({
        name: nameInput.value.trim(),
        artist: artistInput.value.trim() || "匿名创作者",
        desc: "",
        img: selectedWork.dataUrl || selectedWork.img,
      });
      toast("作品已上传，正在加入展厅…", "success");
      close();
      setTimeout(() => location.reload(), 800);
    });

    const close = modal({
      title: "选择一幅作品上传到展厅",
      body: el("div", { style: "display:flex;flex-direction:column;gap:10px;" }, [
        el("label", { style: "font-size:.82rem;font-weight:600;" }, ["选择你的作品"]), pickBox,
        el("label", { style: "font-size:.82rem;font-weight:600;" }, ["作品名"]), nameInput,
        el("label", { style: "font-size:.82rem;font-weight:600;" }, ["作者署名"]), artistInput,
      ]),
      footer: el("div", { style: "display:flex;gap:10px;" }, [
        el("button", { class: "btn btn-ghost", style: "flex:1;padding:12px;", onclick: () => close() }, ["取消"]),
        saveBtn,
      ]),
    });
  }

  // ---------- 渲染展品 ----------
  function renderArtwork() {
    if (isAnimating) return;
    isAnimating = true;
    const a = allArtworks[idx];

    // 三段式转场: 压暗 → 切换 → 柔光渐亮
    stage.classList.add("ig-phase-dim");

    setTimeout(() => {
      // 切换图片
      mat.innerHTML = "";
      const im = img(a.img, (i18n.lang === 'en' && a.enName ? a.enName : a.name), "");
      im.style.width = "100%";
      im.style.height = "100%";
      im.style.objectFit = "cover";
      mat.appendChild(im);

      // 更新信息
      infoLeft.innerHTML = "";
      infoLeft.append(
        el("div", { class: "ig-meta" }, [(i18n.lang === 'en' ? a.enCategoryName : a.categoryName) + " · " + a.year]),
        el("div", { class: "ig-title" }, [(i18n.lang === 'en' && a.enName ? a.enName : a.name)]),
        el("div", { class: "ig-artist" }, [(i18n.lang === 'en' ? a.enArtist : a.artist) + " · " + (i18n.lang === 'en' ? a.enMaterial : a.material)]),
      );
      infoRight.innerHTML = "";
      infoRight.style.display = "flex";
      infoRight.style.gap = "10px";
      infoRight.style.alignItems = "center";
      infoRight.append(
        el("button", {
          style: "padding:8px 18px;border:1px solid var(--cinnabar);background:transparent;color:var(--cinnabar);border-radius:18px;font-size:.82rem;cursor:pointer;font-weight:600;",
          onclick: openUploadModal,
        }, ["+ 上传我的作品"]),
        el("button", {
          class: "ig-cta",
          onclick: () => openModal(),
        }, ["查看详情 →"]),
      );

      // 当前位置
      const curCount = document.getElementById("ig-current-count");
      if (curCount) curCount.textContent = String(idx + 1).padStart(2, "0");
      updatePanelActive();

      // 切换展品后重置缩放，避免放大错位
      resetZoom();

      // 渐亮
      stage.classList.remove("ig-phase-dim");
      stage.classList.add("ig-phase-reveal");
      setTimeout(() => {
        stage.classList.remove("ig-phase-reveal");
        isAnimating = false;
      }, 600);
    }, 400);
  }

  function updatePanelActive() {
    list.querySelectorAll(".ig-panel-item").forEach((it, i) => {
      it.classList.toggle("active", i === idx);
    });
  }

  function renderIndex() {
    list.innerHTML = "";
    allArtworks.forEach((a, i) => {
      const item = el("div", {
        class: "ig-panel-item" + (i === idx ? " active" : ""),
        role: "button",
        tabindex: "0",
        "aria-label": (i18n.lang === 'en' && a.enName ? a.enName : a.name),
      }, [
        el("div", { class: "ig-item-num" }, [String(i + 1).padStart(2, "0")]),
        img(a.img, (i18n.lang === 'en' && a.enName ? a.enName : a.name) + " 缩略图", "ig-item-thumb"),
        el("div", { class: "ig-item-info" }, [
          el("div", { class: "ig-item-title" }, [(i18n.lang === 'en' && a.enName ? a.enName : a.name)]),
          el("div", { class: "ig-item-meta" }, [a.year + " · " + (i18n.lang === 'en' ? a.enArtist : a.artist)]),
        ]),
        el("div", { class: "ig-item-arrow" }, ["→"]),
      ]);
      item.addEventListener("click", () => { idx = i; renderArtwork(); });
      item.addEventListener("keydown", e => {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); idx = i; renderArtwork(); }
      });
      list.appendChild(item);
    });
  }

  // ---------- 导航 ----------
  function next() { idx = (idx + 1) % allArtworks.length; renderArtwork(); }
  function prev() { idx = (idx - 1 + allArtworks.length) % allArtworks.length; renderArtwork(); }

  prevBtn.addEventListener("click", prev);
  nextBtn.addEventListener("click", next);
  autoBtn.addEventListener("click", () => {
    if (autoTimer) {
      clearInterval(autoTimer);
      autoTimer = null;
      autoBtn.textContent = "▶";
      autoBtn.setAttribute("aria-pressed", "false");
      autoBtn.classList.remove("active");
    } else if (!reduced) {
      autoTimer = setInterval(next, 5000);
      autoBtn.textContent = "⏸";
      autoBtn.setAttribute("aria-pressed", "true");
      autoBtn.classList.add("active");
    } else {
      toast(i18n.t("common.loading"), "");
    }
  });

  // 键盘
  function onKey(e) {
    // 浮窗优先: ESC 关闭浮窗
    if (modalOpen) {
      if (e.key === "Escape") { closeModal(); e.stopPropagation(); return; }
      return; // 浮窗打开时不响应其他展厅快捷键
    }
    // 全画模式下: ESC 退出; 普通模式下 ESC 
    if (e.key === "Escape") {
      if (fullMode) { setFullMode(false); return; }
      navigate("/"); return;
    }
    if (isAnimating) return;
    if (e.key === "ArrowLeft") prev();
    else if (e.key === "ArrowRight") next();
    else if (e.key === " ") { e.preventDefault(); autoBtn.click(); }
    else if ((e.ctrlKey || e.metaKey) && (e.key === "0" || e.key === ")")) { // Ctrl/Cmd + 0 还原
      e.preventDefault(); resetZoom();
    } else if ((e.ctrlKey || e.metaKey) && (e.key === "=" || e.key === "+")) {
      e.preventDefault(); scaleByFactor(1.25, true);
    } else if ((e.ctrlKey || e.metaKey) && (e.key === "-" || e.key === "_")) {
      e.preventDefault(); scaleByFactor(1 / 1.25, true);
    } else if (e.key.toLowerCase() === "f") {
      setFullMode(!fullMode);  // F 键切换全画
    }
  }
  window.addEventListener("keydown", onKey);

  // 辅助: 键盘缩放 (以当前画面中心为锚)
  function scaleByFactor(factor, center) {
    let newScale = scale * factor;
    if (newScale > MAX_SCALE) newScale = MAX_SCALE;
    if (newScale < MIN_SCALE) newScale = MIN_SCALE;
    if (Math.abs(newScale - scale) < 1e-4) return;
    const rect = scene.getBoundingClientRect();
    const cx = (rect.width / 2);
    const cy = (rect.height / 2);
    // 屏幕像素坐标 (相对中心)
    const mx = center ? 0 : 0;
    const my = center ? 0 : 0;
    const anchorScnX = (mx - scaleX) / scale;
    const anchorScnY = (my - scaleY) / scale;
    scale = newScale;
    scaleX = mx - anchorScnX * scale;
    scaleY = my - anchorScnY * scale;
    applySceneTransform();
  }

  // ---------- 详情浮窗 ----------
  // 构造浮窗 DOM (全局只建一次, 每次打开更新内容)

  function buildModal() {
    if (modalMask) return;
    // 左图 45%
    modalImgEl = el("img", { alt: "" });
    modalImgTag = el("div", { class: "ig-modal-img-tag" }, []);
    const imgCol = el("div", { class: "ig-modal-img" }, [modalImgEl, modalImgTag]);

    // 右内容 55%
    modalEyebrow = el("div", { class: "ig-modal-eyebrow" }, []);
    modalTitle = el("h2", { class: "ig-modal-title" }, []);
    modalSub = el("div", { class: "ig-modal-sub" }, []);
    modalFavBtn = el("button", { class: "ig-modal-fav", "aria-label": "收藏" }, [
      el("span", { class: "ico-svg ico-16", html: ICON_STAR }),
      el("span", {}, ["收藏"]),
    ]);
    modalFavBtn.addEventListener("click", () => {
      const a = allArtworks[idx];
      if (!a) return;
      if (favSet.has(a.id)) {
        favSet.delete(a.id);
        modalFavBtn.firstElementChild.innerHTML = ICON_STAR;
        modalFavBtn.lastElementChild.textContent = "收藏";
        toast("已取消收藏", "");
      } else {
        favSet.add(a.id);
        modalFavBtn.firstElementChild.innerHTML = ICON_STAR_FILLED;
        modalFavBtn.lastElementChild.textContent = "已收藏";
        toast("已加入收藏", "success");
      }
    });

    modalCard = el("div", { class: "ig-modal-card", id: "ig-modal-card" }, []);

    function mkSec() {
      const head = el("h3", {});
      const para = el("p", {});
      const wrap = el("div", { class: "ig-modal-section" }, [head, para]);
      return { wrap, head, para };
    }
    const h1 = mkSec(); h1.head.textContent = "历史背景";
    const h2 = mkSec(); h2.head.textContent = "纹饰解读";
    const h3 = mkSec(); h3.head.textContent = "文化说明";
    modalSecHistory = h1; modalSecPattern = h2; modalSecCulture = h3;

    modalSourceEl = el("div", { class: "ig-modal-source" }, []);
    deleteBtn = el("button", {
      style: "display:none;margin-top:12px;padding:8px 16px;border:1px solid #C0392B;background:transparent;color:#C0392B;border-radius:16px;font-size:.82rem;cursor:pointer;",
    }, ["删除这件作品"]);

    const body = el("div", { class: "ig-modal-body" }, [
      modalEyebrow, modalTitle, modalSub, modalFavBtn,
      modalCard,
      h1.wrap, h2.wrap, h3.wrap,
      modalSourceEl, deleteBtn,
    ]);

    // 关闭按钮
    const closeBtn = el("button", {
      class: "ig-modal-close",
      "aria-label": "关闭",
      title: "关闭 (ESC)",
    }, [el("span", { class: "ico-svg ico-20", html: ICON_CLOSE })]);
    closeBtn.addEventListener("click", () => closeModal());

    const modal = el("div", {
      class: "ig-modal",
      role: "dialog",
      "aria-modal": "true",
      "aria-label": "展品详情",
    }, [closeBtn, imgCol, body]);
    modal.addEventListener("click", (e) => e.stopPropagation()); // 阻止冒泡到 mask

    modalMask = el("div", {
      class: "ig-modal-mask",
      role: "presentation",
    }, [modal]);
    modalMask.addEventListener("click", () => closeModal());

    // 放到 body 顶层 (不嵌套在 shell 内, 避免 3D/perspective 影响 fixed)
    document.body.appendChild(modalMask);
  }

  function updateModalContent(a) {
    // 图片
    modalImgEl.src = a.img;
    modalImgEl.alt = (i18n.lang === 'en' && a.enName ? a.enName : a.name);
    modalImgTag.textContent = `${a.id} · ${(i18n.lang === 'en' ? a.enMaterial : a.material)}`;

    // 眉题
    modalEyebrow.textContent = `ARCHIVE · ${(i18n.lang === 'en' ? a.enCategoryName : a.categoryName).toUpperCase()}`;
    modalTitle.textContent = (i18n.lang === 'en' && a.enName ? a.enName : a.name);
    modalSub.textContent = a.enName || "";

    // 收藏按钮（SVG星切换 + 文字）
    if (favSet.has(a.id)) {
      modalFavBtn.firstElementChild.innerHTML = ICON_STAR_FILLED;
      modalFavBtn.lastElementChild.textContent = "已收藏";
    } else {
      modalFavBtn.firstElementChild.innerHTML = ICON_STAR;
      modalFavBtn.lastElementChild.textContent = "收藏";
    }

    // 档案卡: 创作年代/类别/材质/尺寸/制作技艺/创作者
    modalCard.innerHTML = "";
    const cells = [
      ["创作年代", a.year],
      ["类别", (i18n.lang === 'en' ? a.enCategoryName : a.categoryName)],
      ["材质", (i18n.lang === 'en' ? a.enMaterial : a.material)],
      ["尺寸", (i18n.lang === 'en' ? a.enSize : a.size) || "—"],
      ["制作技艺", (i18n.lang === 'en' ? a.enTechnique : a.technique) || "—"],
      ["创作者", (i18n.lang === 'en' ? a.enArtist : a.artist)],
    ];
    cells.forEach(([k, v]) => {
      modalCard.append(el("div", { class: "ig-modal-cell" }, [
        el("div", { class: "k" }, [k]),
        el("div", { class: "v" }, [v || "—"]),
      ]));
    });

    // 段落区
    modalSecHistory.para.textContent = (i18n.lang === 'en' ? a.enBackground : a.background) || "—";
    modalSecPattern.para.textContent = (i18n.lang === 'en' ? a.enPattern : a.pattern) || "—";
    modalSecCulture.para.textContent = (i18n.lang === 'en' ? a.enCulture : a.culture) || "—";

    // 数据来源
    modalSourceEl.textContent = `数据来源：${(i18n.lang === 'en' ? a.enSource : a.source) || "綦江区文化和旅游发展委员会公开资料;綦江农民版画院馆藏。艺术化演绎,非文物实物扫描。"}`;

    // 删除按钮（仅用户自己上传的作品显示）
    deleteBtn.style.display = a.isUser ? "" : "none";
    deleteBtn.onclick = () => {
      if (confirm("确定删除「" + a.name + "」？")) {
        removeUserArtwork(a.id);
        toast("已删除", "");
        closeModal(true);
        setTimeout(() => location.reload(), 600);
      }
    };
  }

  function openModal() {
    buildModal();
    const a = allArtworks[idx];
    if (!a) return;
    updateModalContent(a);

    // 强制重绘后再加 is-open (保证 transition 生效)
    modalMask.classList.remove("is-open");
    void modalMask.offsetWidth;
    modalMask.classList.add("is-open");
    modalOpen = true;

    // 暂停自动切换
    if (autoTimer) {
      clearInterval(autoTimer);
      autoTimer = null;
      autoBtn.textContent = "▶";
      autoBtn.setAttribute("aria-pressed", "false");
      autoBtn.classList.remove("active");
    }
  }

  function closeModal(force) {
    if (!modalMask) return;
    modalMask.classList.remove("is-open");
    modalOpen = false;
    if (force) {
      try { modalMask.remove(); modalMask = null; } catch (_) {}
    }
  }

  // ---------- 预加载 ----------
  function preloadImages() {
    return new Promise((resolve) => {
      const total = allArtworks.length;
      let loaded = 0;
      const bar = document.getElementById("ig-loading-bar-fill");
      const lbl = document.getElementById("ig-progress-label");

      function updateProgress(n, label) {
        if (bar) bar.style.width = (n * 100 / total) + "%";
        if (lbl) lbl.textContent = label || "载入展品…";
      }

      allArtworks.forEach((a) => {
        const pre = new Image();
        pre.onload = pre.onerror = () => {
          loaded++;
          updateProgress(loaded, `载入 ${loaded} / ${total}`);
          if (loaded >= total) resolve();
        };
        pre.src = a.img;
      });
      updateProgress(0, "初始化展厅…");
    });
  }

  // ---------- 初始化 ----------
  applyFrameTransform();
  applySceneTransform();
  renderIndex();
  mat.innerHTML = "";
  const firstImg = img(allArtworks[0].img, allArtworks[0].name, "");
  firstImg.style.width = "100%";
  firstImg.style.height = "100%";
  firstImg.style.objectFit = "cover";
  mat.appendChild(firstImg);
  infoLeft.append(
    el("div", { class: "ig-meta" }, [allArtworks[0].categoryName + " · " + allArtworks[0].year]),
    el("div", { class: "ig-title" }, [allArtworks[0].name]),
    el("div", { class: "ig-artist" }, [allArtworks[0].artist + " · " + allArtworks[0].material]),
  );
  infoRight.style.display = "flex";
  infoRight.style.gap = "10px";
  infoRight.style.alignItems = "center";
  infoRight.append(
    el("button", {
      style: "padding:8px 18px;border:1px solid var(--cinnabar);background:transparent;color:var(--cinnabar);border-radius:18px;font-size:.82rem;cursor:pointer;font-weight:600;",
      onclick: openUploadModal,
    }, ["+ 上传我的作品"]),
    el("button", {
      class: "ig-cta",
      onclick: () => openModal(),
    }, ["查看详情 →"]),
  );

  preloadImages().then(() => {
    const ld = document.getElementById("ig-loading");
    if (ld) {
      ld.style.transition = "opacity .5s";
      ld.style.opacity = "0";
      setTimeout(() => ld.remove(), 500);
    }
  });

  if (!reduced) {
    autoTimer = setInterval(next, 6000);
    autoBtn.textContent = "⏸";
    autoBtn.setAttribute("aria-pressed", "true");
    autoBtn.classList.add("active");
  }

  return () => {
    window.removeEventListener("keydown", onKey);
    window.removeEventListener("mousemove", onPointerMove);
    window.removeEventListener("mouseup", onPointerUp);
    stage.removeEventListener("wheel", onWheel);
    if (autoTimer) clearInterval(autoTimer);
    if (inertiaRaf) cancelAnimationFrame(inertiaRaf);
    if (zoomBadgeTimer) clearTimeout(zoomBadgeTimer);
    closeModal(true);
    if (modalMask && modalMask.parentNode) modalMask.parentNode.removeChild(modalMask);
  };
}
