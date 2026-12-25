/* ============================================================
   customize.js — 版画定制三步流程(图层编辑器 v2)
   Fix1: 删除按钮替代+1,复制移到底部
   Fix2: 8方向缩放手柄 + scaleX/scaleY 独立缩放
   Fix3: 硬编码中文,无 i18n key 泄露
   Fix4: 切换模板时清除图层,保留已选作品
   ============================================================ */
import { CUSTOMIZE_CATEGORIES, CUSTOMIZE_TEMPLATES } from "../customize-data.js";
import { PEOPLE } from "../data.js";
import { i18n } from "../i18n.js";
import { el, img, toast, clear, revealAll, modal } from "../ui.js";
import { navigate } from "../router.js";
import { store } from "../store.js";

const ORDERS_KEY = "qicai_custom_orders";
const EDIT_KEY = "qicai_custom_edit";
const CANVAS_W = 720, CANVAS_H = 720;

/* 删除按钮 SVG 图标 */
const ICON_DELETE = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round"><path d="M6 6 L18 18 M18 6 L6 18"/></svg>';

/* ---------- 状态 ---------- */
const state = {
  step: 1,
  maxUnlockedStep: 1,
  category: "fridge-magnet",
  template: null,
  selectedArtwork: null,    // Fix4: 保留已选作品引用
  repeat: false,
  qty: 1,
  canvas: null,
  ctx: null,
  resultCanvas: null,
  resultCtx: null,
  /* 不带 UI 手柄的合成画布：供 3D 正面/导出复用，绕开跨域 toDataURL 污染 */
  compositeCanvas: null,
  compositeCtx: null,
  templateImg: null,
  step3Wrap: null,
  editingId: null,
  /* 图层编辑器状态 */
  layers: [],
  selectedLayerId: null,
  hoveredLayerId: null,
  mode: "idle",                 // idle | dragging | resizing | rotating
  dragOffset: { x: 0, y: 0 },
  resizeHandle: null,           // 当前拖拽的手柄名
  startScaleX: 1,
  startScaleY: 1,
  startPos: { x: 0, y: 0 },
  startLayerX: 0,
  startLayerY: 0,
  startDistance: 0,
  startRotation: 0,             // 旋转起始角度(度)
  loadedImages: new Map(),
  delBtn: null,                 // 删除按钮 DOM
  layerInfoEl: null,
  rafId: null,
  _layerRetryGuard: 0,          // Fix4: 图层重建重试计数
};

/* ---------- 工具 ---------- */
function uuid() { return "L" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

function loadImage(src, withCors) {
  return new Promise(resolve => {
    // data URL:尝试同步加载(大多数浏览器 data URL 立即 complete)
    if (src && (src.startsWith("data:") || src.startsWith("blob:"))) {
      const im0 = new Image();
      if (withCors) im0.crossOrigin = "anonymous";
      im0.src = src;
      if (im0.complete && im0.naturalWidth > 0) { resolve(im0); return; }
    }
    const im = new Image();
    if (withCors) im.crossOrigin = "anonymous";
    let done = false;
    const finish = (val) => { if (done) return; done = true; resolve(val); };
    im.onload = () => finish(im);
    im.onerror = () => finish(null);
    // 超时保险:data URL 若 1s 未触发,则检查 complete
    setTimeout(() => {
      if (!done && im.complete && im.naturalWidth > 0) finish(im);
    }, 1200);
    im.src = src;
  });
}

async function ensureTemplateImg() {
  if (!state.template) return;
  if (state.templateImg?.dataset?.src !== state.template.previewImage) {
    state.templateImg = await loadImage(state.template.previewImage, false);
    if (state.templateImg) state.templateImg.dataset.src = state.template.previewImage;
    requestRender();
  }
}

/* ---------- 导出用:CORS 干净画布 ---------- */
async function exportComposite() {
  if (!state.template) return null;
  const corsImg = await loadImage(state.template.previewImage, true);
  if (!corsImg) return null;

  const productCanvas = document.createElement("canvas");
  productCanvas.width = CANVAS_W; productCanvas.height = CANVAS_H;
  const pctx = productCanvas.getContext("2d");
  const orig = state.templateImg;
  state.templateImg = corsImg;
  renderPreview(pctx, productCanvas, false);
  state.templateImg = orig;

  try { return productCanvas.toDataURL("image/png"); }
  catch (e) { return null; }
}

/* ============================================================
   3D 实时预览（方案A：CSS 伪立体，零依赖）
   按品类构建立体盒子，正面贴合成图，支持拖拽旋转 + 自动摆动
   ============================================================ */
/* 各品类盒子参数：宽/高/厚度/圆角 + 修饰 */
const C3D_SHAPES = {
  "fridge-magnet":    { w: 250, h: 250, d: 16,  r: 14, ornament: "magnet" },
  "canvas-bag":       { w: 230, h: 300, d: 70,  r: 6,  ornament: "bag" },
  "phone-case":       { w: 150, h: 300, d: 13,  r: 24, ornament: "phone" },
  "silk-scarf":       { w: 300, h: 210, d: 6,   r: 3,  ornament: "scarf" },
  "wood-calendar":    { w: 250, h: 200, d: 18,  r: 6,  ornament: "calendar" },
  "hologram-ticket":  { w: 175, h: 255, d: 11,  r: 8,  ornament: "ticket" },
};
/* 3D 预览模块状态 */
const c3d = {
  scene: null, img: null, ornBox: null,
  rotX: 20, rotY: 0,
  drag: false, lastX: 0, lastY: 0,
  idleAngle: 0, timer: null, raf: null,
};

/* 构建盒子 DOM；返回 scene 元素 */
function build3DBox(catId) {
  const shape = C3D_SHAPES[catId] || C3D_SHAPES["fridge-magnet"];
  const half = shape.d / 2;
  const scene = el("div", { class: "customize-3d-scene" });
  scene.style.width = shape.w + "px";
  scene.style.height = shape.h + "px";
  scene.style.setProperty("--c3d-half", half + "px");
  scene.style.setProperty("--c3d-radius", shape.r + "px");

  const faces = [
    "front", "back", "side-top", "side-bottom", "side-left", "side-right",
  ];
  for (const f of faces) {
    const fd = el("div", { class: "c3d-face c3d-" + f });
    if (f === "side-top" || f === "side-bottom") {
      fd.style.width = "100%"; fd.style.height = shape.d + "px";
      fd.style.left = "0"; fd.style.top = (-half) + "px";
    } else if (f === "side-left" || f === "side-right") {
      fd.style.width = shape.d + "px"; fd.style.height = "100%";
      fd.style.left = (-half) + "px"; fd.style.top = "0";
    } else {
      fd.style.left = "0"; fd.style.top = "0";
      fd.style.width = "100%"; fd.style.height = "100%";
    }
    scene.appendChild(fd);
  }

  /* 品类修饰层 */
  const orn = el("div", { class: "c3d-orn-box" });
  const oz = half + 1;
  if (shape.ornament === "bag") {
    // 两条提手：固定在正面两肩，向前凸出，随盒旋转
    const w = 14, hgt = 64;
    for (const sx of [18, 62]) {
      const hd = el("div", { class: "c3d-orn c3d-handle" });
      hd.style.width = w + "px"; hd.style.height = hgt + "px";
      hd.style.left = (sx / 100 * shape.w - w / 2) + "px";
      hd.style.top = (-hgt) + "px";
      hd.style.transform = "translateZ(" + oz + "px) rotateX(14deg)";
      orn.appendChild(hd);
    }
    // 提手横杆
    const bar = el("div", { class: "c3d-orn c3d-handle" });
    bar.style.width = (shape.w * 0.66) + "px"; bar.style.height = "12px";
    bar.style.left = (shape.w * 0.17) + "px";
    bar.style.top = (-hgt - 6) + "px";
    bar.style.transform = "translateZ(" + (oz + 10) + "px)";
    orn.appendChild(bar);
  } else if (shape.ornament === "calendar") {
    // 底部木底座：在盒底后部托住
    const base = el("div", { class: "c3d-orn c3d-base" });
    base.style.width = (shape.w + 24) + "px"; base.style.height = "22px";
    base.style.left = "-12px"; base.style.top = (shape.h - 6) + "px";
    base.style.transform = "translateZ(" + (oz + 8) + "px)";
    orn.appendChild(base);
  } else if (shape.ornament === "phone") {
    // 摄像头挖孔装饰：置于正面避让区（视觉提示）
    const notch = el("div", { class: "c3d-orn" });
    notch.style.width = "56px"; notch.style.height = "22px";
    notch.style.left = "50%"; notch.style.top = "10px";
    notch.style.transform = "translate(-50%,0) translateZ(" + (oz + 1) + "px)";
    notch.style.background = "rgba(0,0,0,.28)";
    notch.style.borderRadius = "12px";
    orn.appendChild(notch);
  }
  orn.style.position = "absolute"; orn.style.left = "0"; orn.style.top = "0";
  orn.style.width = "100%"; orn.style.height = "100%";
  orn.style.transformStyle = "preserve-3d";
  orn.style.pointerEvents = "none";
  scene.appendChild(orn);

  return scene;
}

/* 创建 3D 预览面板；返回 { block, img } */
function create3DPanel(stage) {
  const block = el("div", { class: "customize-3d-block" });
  block.appendChild(el("div", { class: "customize-3d-title" }, [
    el("span", { class: "c3d-title-ico", html: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7 12 2l9 5v10l-9 5-9-5V7z"/><path d="M3 7l9 5 9-5M12 12v10"/></svg>' }),
    "3D 实时预览",
  ]));
  const stageBox = el("div", { class: "customize-3d-stage" });
  block.appendChild(stageBox);
  block.appendChild(el("div", { class: "c3d-hint" }, ["拖拽旋转 · 查看成品立体效果"]));

  if (stage) stage.appendChild(block);
  return { block, stageBox };
}

/* 重建/刷新 3D 盒子（按当前品类 + 合成图） */
function refresh3D() {
  if (!c3d.stageBox) return;
  const catId = state.template?.category || "fridge-magnet";
  clear(c3d.stageBox);
  c3d.scene = build3DBox(catId);
  c3d.img = c3d.scene.querySelector(".c3d-front");
  c3d.stageBox.appendChild(c3d.scene);
  c3d.rotX = 18; c3d.rotY = 0;
  apply3DTransform();
  start3DIdle();
}

/* 应用当前旋转 */
function apply3DTransform() {
  if (c3d.scene) c3d.scene.style.transform = "rotateX(" + c3d.rotX + "deg) rotateY(" + c3d.rotY + "deg)";
}

/* 异步把合成图贴到 3D 正面——直接复用 offscreen composite canvas，不走 toDataURL
   （模板/作品图跨域无 CORS，toDataURL 会被污染抛 SecurityError） */
function push3DComposite() {
  if (!c3d.img) return;
  if (!state.compositeCtx || !state.template) return;
  // 先把最新合成图画进 offscreen canvas
  renderPreview(state.compositeCtx, state.compositeCanvas, false);
  // 把位图拷进一个新 canvas 元素，直接挂到正面（Canvas 元素做 DOM 子节点不受污染限制）
  const holder = document.createElement("canvas");
  holder.width = CANVAS_W;
  holder.height = CANVAS_H;
  holder.getContext("2d").drawImage(state.compositeCanvas, 0, 0);
  holder.style.cssText = "width:100%;height:100%;object-fit:cover;display:block;";
  clear(c3d.img);
  c3d.img.appendChild(holder);
}

/* 自动摆动：无拖拽时缓慢往复 */
function start3DIdle() {
  stop3DIdle();
  c3d.idleAngle = 0;
  c3d.raf = requestAnimationFrame(function loop() {
    if (!c3d.scene) { stop3DIdle(); return; }
    if (!c3d.drag) {
      c3d.idleAngle += 0.8;
      c3d.rotY = Math.sin(c3d.idleAngle * Math.PI / 180) * 28;
      apply3DTransform();
    }
    c3d.raf = requestAnimationFrame(loop);
  });
}
function stop3DIdle() { if (c3d.raf) { cancelAnimationFrame(c3d.raf); c3d.raf = null; } }

/* 3D 拖拽旋转事件 */
function bind3DDrag() {
  if (!c3d.stageBox) return;
  const sb = c3d.stageBox;
  const down = (e) => {
    c3d.drag = true; sb.classList.add("dragging");
    const p = e.touches ? e.touches[0] : e;
    c3d.lastX = p.clientX; c3d.lastY = p.clientY;
    stop3DIdle();
  };
  const move = (e) => {
    if (!c3d.drag) return;
    const p = e.touches ? e.touches[0] : e;
    const dx = p.clientX - c3d.lastX;
    const dy = p.clientY - c3d.lastY;
    c3d.lastX = p.clientX; c3d.lastY = p.clientY;
    c3d.rotY += dx * 0.6;
    c3d.rotX = clamp(c3d.rotX - dy * 0.5, -60, 60);
    apply3DTransform();
  };
  const up = () => { c3d.drag = false; sb.classList.remove("dragging"); start3DIdle(); };
  sb.addEventListener("mousedown", down);
  window.addEventListener("mousemove", move);
  window.addEventListener("mouseup", up);
  sb.addEventListener("touchstart", down, { passive: true });
  sb.addEventListener("touchmove", move, { passive: true });
  sb.addEventListener("touchend", up);
  c3d._unbind = () => {
    window.removeEventListener("mousemove", move);
    window.removeEventListener("mouseup", up);
  };
}

/* ---------- 编辑模式 ---------- */
async function loadEditMode() {
  const editId = localStorage.getItem(EDIT_KEY);
  if (!editId) return;
  localStorage.removeItem(EDIT_KEY);
  const orders = JSON.parse(localStorage.getItem(ORDERS_KEY) || "[]");
  const o = orders.find(x => x.id === editId);
  if (!o) return;

  state.editingId = editId;
  state.template = CUSTOMIZE_TEMPLATES.find(t => t.id === o.templateId) || null;
  state.category = o.category || state.category;
  state.repeat = !!o.repeat;
  state.qty = o.qty || 1;

  if (o.layers && o.layers.length) {
    for (const ld of o.layers) {
      const im = await loadImage(ld.artworkDataUrl, false);
      if (im) {
        const id = uuid();
        state.loadedImages.set(id, im);
        // Fix2: 兼容旧订单 scale → scaleX/scaleY,rotation 默认为 0
        state.layers.push({
          ...ld,
          id,
          scaleX: ld.scaleX ?? ld.scale ?? 1,
          scaleY: ld.scaleY ?? ld.scale ?? 1,
          rotation: ld.rotation ?? 0,
        });
        // Fix4: 恢复 selectedArtwork
        state.selectedArtwork = { id: ld.artworkId, dataUrl: ld.artworkDataUrl, title: ld.artworkName };
      }
    }
    if (state.layers.length) state.selectedLayerId = state.layers[0].id;
  } else if (o.artworkId) {
    const work = store.state.works.find(w => w.id === o.artworkId);
    if (work?.dataUrl) await addLayerFromWork(work);
  }

  state.maxUnlockedStep = Math.max(2, state.maxUnlockedStep);
  await ensureTemplateImg();
}

/* ---------- 添加图层(Fix4 同步增强:data URL 直接创建) ---------- */
function createLayerFromImageDataUrl(im, artworkId, dataUrl, artworkName) {
  const id = uuid();
  const a = state.template?.overlayArea || { x: 20, y: 20, w: 60, h: 60 };
  const areaW = a.w / 100 * CANVAS_W;
  const areaH = a.h / 100 * CANVAS_H;
  const fitScale = clamp(Math.min(areaW / im.width, areaH / im.height), 0.3, 1.0);
  const drawW = im.width * fitScale;
  const drawH = im.height * fitScale;
  const areaX = a.x / 100 * CANVAS_W;
  const areaY = a.y / 100 * CANVAS_H;
  const x = areaX + (areaW - drawW) / 2;
  const y = areaY + (areaH - drawH) / 2;

  state.loadedImages.set(id, im);
  const maxZ = state.layers.length ? Math.max(...state.layers.map(l => l.zIndex)) : 0;
  state.layers.push({
    id,
    artworkId: artworkId || "",
    artworkDataUrl: dataUrl || "",
    artworkName: artworkName || "我的作品",
    x, y,
    scaleX: fitScale,
    scaleY: fitScale,
    rotation: 0,
    zIndex: maxZ + 1,
  });
  state.selectedLayerId = id;
  state.maxUnlockedStep = Math.max(state.maxUnlockedStep, 3);
}

async function addLayerFromWork(work) {
  state.selectedArtwork = work;
  // Fix4: data URL 先尝试同步创建(避免异步时序问题)
  if (work.dataUrl && (work.dataUrl.startsWith("data:") || work.dataUrl.startsWith("blob:"))) {
    try {
      const syncImg = new Image();
      syncImg.src = work.dataUrl;
      const done = new Promise((res) => {
        const to = setTimeout(() => res(false), 800);
        syncImg.onload = () => { clearTimeout(to); res(true); };
        syncImg.onerror = () => { clearTimeout(to); res(false); };
      });
      // 如果图像已 complete, 立即使用
      if (syncImg.complete && syncImg.naturalWidth > 0) {
        createLayerFromImageDataUrl(syncImg, work.id, work.dataUrl, work.title);
        requestRender();
        return;
      }
      const ok = await done;
      if (ok) {
        createLayerFromImageDataUrl(syncImg, work.id, work.dataUrl, work.title);
      } else {
        // 最后兜底:用 loadImage
        const im = await loadImage(work.dataUrl, false);
        if (im) createLayerFromImageDataUrl(im, work.id, work.dataUrl, work.title);
      }
    } catch (e) {
      const im = await loadImage(work.dataUrl, false);
      if (im) createLayerFromImageDataUrl(im, work.id, work.dataUrl, work.title);
    }
  } else {
    const im = await loadImage(work.dataUrl, false);
    if (im) createLayerFromImageDataUrl(im, work.id, work.dataUrl, work.title);
  }
  requestRender();
}

/* ---------- Fix4: 切换模板时清除图层,保留 selectedArtwork ---------- */
function resetLayersForTemplate() {
  state.layers = [];
  state.loadedImages.clear();
  state.selectedLayerId = null;
  state.hoveredLayerId = null;
  // selectedArtwork 保留
}

/* ---------- 复制图层 ---------- */
function duplicateLayer(layerId) {
  const src = state.layers.find(l => l.id === layerId);
  if (!src) return;
  const id = uuid();
  const srcImg = state.loadedImages.get(layerId);
  if (srcImg) state.loadedImages.set(id, srcImg);
  const maxZ = Math.max(...state.layers.map(l => l.zIndex));
  state.layers.push({
    ...src,
    id,
    x: src.x + 30,
    y: src.y + 10,
    zIndex: maxZ + 1,
  });
  state.selectedLayerId = id;
  requestRender();
}

/* ---------- Fix1: 删除图层(带动画,最后一层也允许删) ---------- */
function deleteLayer(layerId) {
  const layer = state.layers.find(l => l.id === layerId);
  if (!layer) return;
  // 启动删除动画
  layer._deleting = { start: performance.now(), duration: 200 };
  state.selectedLayerId = null;
  requestRender();
}

/* 清理已完成动画的图层 */
function cleanupDeletingLayers() {
  const now = performance.now();
  state.layers = state.layers.filter(l => {
    if (l._deleting && now - l._deleting.start >= l._deleting.duration) {
      state.loadedImages.delete(l.id);
      return false;
    }
    return true;
  });
}

/* ============================================================
   渲染
   ============================================================ */
function requestRender() {
  if (state.rafId) return;
  state.rafId = requestAnimationFrame(() => {
    state.rafId = null;
    cleanupDeletingLayers();
    if (state.ctx) renderPreview(state.ctx, state.canvas, true);
    // 同步刷新 offscreen 合成画布（不带 UI 手柄），供 3D 正面用
    if (state.compositeCtx) renderPreview(state.compositeCtx, state.compositeCanvas, false);
    updateLayerInfo();
    updateDelBtnPos();
    // 3D 正面贴图随编辑实时刷新（同步，无 toDataURL 污染问题）
    if (c3d.img && state.template && state.step === 2) push3DComposite();
    // Fix4: Step 2 + 有选中作品 + 空图层 → 看门狗重试
    if (state.step === 2 && state.selectedArtwork && state.layers.length === 0 && state._layerRetryGuard < 3) {
      state._layerRetryGuard++;
      addLayerFromWork(state.selectedArtwork);
      return; // addLayerFromWork 内部会调用 requestRender
    }
    if (state.layers.some(l => l._deleting)) requestRender();
  });
}

/* 核心:渲染画布(Fix2: 使用 scaleX/scaleY) */
function renderPreview(ctx, canvas, showUI) {
  const CW = canvas.width, CH = canvas.height;
  ctx.clearRect(0, 0, CW, CH);

  if (state.templateImg) {
    ctx.drawImage(state.templateImg, 0, 0, CW, CH);
  } else {
    ctx.fillStyle = "#FFF8F0";
    ctx.fillRect(0, 0, CW, CH);
  }

  const cat = state.template ? CUSTOMIZE_CATEGORIES.find(c => c.id === state.template.category) : null;
  const comp = cat?.composite || {};

  /* ---------- 图层渲染(Fix2: 独立 X/Y 缩放 + 旋转) ---------- */
  const sorted = [...state.layers].sort((a, b) => a.zIndex - b.zIndex);
  for (const layer of sorted) {
    const im = state.loadedImages.get(layer.id);
    if (!im) continue;

    // Fix2: 独立 X/Y 缩放
    let scaleX = layer.scaleX;
    let scaleY = layer.scaleY;
    let alpha = comp.alpha ?? 1;

    // 删除动画:缩小 + 淡出
    if (layer._deleting) {
      const elapsed = performance.now() - layer._deleting.start;
      const t = Math.min(elapsed / layer._deleting.duration, 1);
      const progress = 1 - t;
      alpha *= progress;
      scaleX *= progress;
      scaleY *= progress;
    }

    const w = im.width * scaleX;
    const h = im.height * scaleY;
    const cx = layer.x + w / 2;
    const cy = layer.y + h / 2;
    const rot = (layer.rotation || 0) * Math.PI / 180;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.globalCompositeOperation = comp.blendMode || "source-over";
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    if (state.repeat && comp.repeatable) {
      const tw = w / 2, th = h / 2;
      for (let ix = 0; ix < 2; ix++)
        for (let iy = 0; iy < 2; iy++)
          ctx.drawImage(im, -w / 2 + ix * tw, -h / 2 + iy * th, tw, th);
    } else {
      ctx.drawImage(im, -w / 2, -h / 2, w, h);
    }
    ctx.restore();
  }

  if (comp.avoidZone && state.templateImg) {
    const z = comp.avoidZone;
    const zx = z.x / 100 * CW, zy = z.y / 100 * CH;
    const zw = z.w / 100 * CW, zh = z.h / 100 * CH;
    ctx.drawImage(state.templateImg, zx, zy, zw, zh, zx, zy, zw, zh);
  }

  if (showUI && state.selectedLayerId) {
    drawSelectionUI(ctx, state.selectedLayerId);
  }
}

/* Fix2: 绘制选中框 + 8 手柄 + 金色旋转手柄 */
function drawSelectionUI(ctx, layerId) {
  const layer = state.layers.find(l => l.id === layerId);
  const im = state.loadedImages.get(layerId);
  if (!layer || !im) return;
  const w = im.width * layer.scaleX;
  const h = im.height * layer.scaleY;
  const x = layer.x, y = layer.y;

  // 虚线边框
  ctx.save();
  ctx.setLineDash([4, 4]);
  ctx.strokeStyle = "#B76E2E";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(x, y, w, h);
  ctx.restore();

  // 8 手柄位置: TL TM TR / ML    MR / BL BM BR
  const handles = [
    { x: x, y: y },                    // TL
    { x: x + w / 2, y: y },            // TM
    { x: x + w, y: y },                // TR
    { x: x, y: y + h / 2 },            // ML
    { x: x + w, y: y + h / 2 },        // MR
    { x: x, y: y + h },                // BL
    { x: x + w / 2, y: y + h },        // BM
    { x: x + w, y: y + h },            // BR
  ];

  for (const hd of handles) {
    ctx.beginPath();
    ctx.arc(hd.x, hd.y, 6, 0, Math.PI * 2);
    ctx.fillStyle = "#B76E2E";
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#FFFFFF";
    ctx.stroke();
  }

  // 金色旋转手柄:左上角外 24px,连接线
  const ROT_OFFSET = 26;
  const rotHx = x - ROT_OFFSET * 0; // 横向左上外(-方向),左上 → 向左上方出
  const rotHy = y - ROT_OFFSET;
  // 连接线:从 TL 手柄到旋转手柄位置(垂直向上延伸)
  ctx.save();
  ctx.strokeStyle = "#D4A017";
  ctx.lineWidth = 1.5;
  ctx.setLineDash([]);
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x, rotHy + 7);
  ctx.stroke();
  ctx.restore();
  // 旋转手柄(金色)
  ctx.beginPath();
  ctx.arc(x, rotHy, 7, 0, Math.PI * 2);
  ctx.fillStyle = "#D4A017";
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = "#FFFFFF";
  ctx.stroke();
  // 手柄内旋转箭头
  ctx.save();
  ctx.strokeStyle = "#FFFFFF";
  ctx.lineWidth = 2;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.arc(x, rotHy, 3.6, -0.9, Math.PI * 0.9);
  ctx.stroke();
  // 箭头头部
  const ang = Math.PI * 0.9;
  const ah = 2.4;
  const ax = x + Math.cos(ang) * 3.6;
  const ay = rotHy + Math.sin(ang) * 3.6;
  ctx.beginPath();
  ctx.moveTo(ax, ay);
  ctx.lineTo(ax - ah * Math.cos(ang - Math.PI / 2), ay - ah * Math.sin(ang - Math.PI / 2));
  ctx.moveTo(ax, ay);
  ctx.lineTo(ax - ah * Math.cos(ang + Math.PI / 2), ay - ah * Math.sin(ang + Math.PI / 2));
  ctx.stroke();
  ctx.restore();
}

/* ============================================================
   交互:坐标转换 & 命中测试
   ============================================================ */
function getCanvasPos(e) {
  const rect = state.canvas.getBoundingClientRect();
  return {
    x: (e.clientX - rect.left) * (state.canvas.width / rect.width),
    y: (e.clientY - rect.top) * (state.canvas.height / rect.height),
  };
}

/* Fix2: 使用 scaleX/scaleY 计算图层尺寸 */
function hitTestLayer(pos) {
  const sorted = [...state.layers].sort((a, b) => b.zIndex - a.zIndex);
  for (const layer of sorted) {
    const im = state.loadedImages.get(layer.id);
    if (!im) continue;
    const w = im.width * layer.scaleX;
    const h = im.height * layer.scaleY;
    if (pos.x >= layer.x && pos.x <= layer.x + w &&
        pos.y >= layer.y && pos.y <= layer.y + h) {
      return layer;
    }
  }
  return null;
}

/* Fix2: 8 手柄 + 旋转手柄命中测试,返回手柄名 */
function hitTestHandle(pos, layer) {
  const im = state.loadedImages.get(layer.id);
  if (!im) return null;
  const w = im.width * layer.scaleX;
  const h = im.height * layer.scaleY;
  const x = layer.x, y = layer.y;
  const r = 10;
  const handles = [
    { name: "tl", x: x, y: y },
    { name: "tm", x: x + w / 2, y: y },
    { name: "tr", x: x + w, y: y },
    { name: "ml", x: x, y: y + h / 2 },
    { name: "mr", x: x + w, y: y + h / 2 },
    { name: "bl", x: x, y: y + h },
    { name: "bm", x: x + w / 2, y: y + h },
    { name: "br", x: x + w, y: y + h },
  ];
  for (const hd of handles) {
    if (Math.abs(pos.x - hd.x) <= r && Math.abs(pos.y - hd.y) <= r) return hd.name;
  }
  // 金色旋转手柄:左上角外 26px
  const rotH = { x: x, y: y - 26 };
  if (Math.abs(pos.x - rotH.x) <= 11 && Math.abs(pos.y - rotH.y) <= 11) return "rot";
  return null;
}

function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }

function layerCenter(layer) {
  const im = state.loadedImages.get(layer.id);
  if (!im) return { x: layer.x, y: layer.y };
  return { x: layer.x + im.width * layer.scaleX / 2, y: layer.y + im.height * layer.scaleY / 2 };
}

/* 手柄 → 光标映射(旋转:grab/grabbing) */
function handleCursor(name) {
  if (name === "rot") return state.mode === "rotating" ? "grabbing" : "grab";
  switch (name) {
    case "tl": case "br": return "nwse-resize";
    case "tr": case "bl": return "nesw-resize";
    case "tm": case "bm": return "ns-resize";
    case "ml": case "mr": return "ew-resize";
    default: return "default";
  }
}

/* ============================================================
   交互:事件处理
   ============================================================ */
function onCanvasMouseDown(e) {
  const pos = getCanvasPos(e);
  const clicked = hitTestLayer(pos);

  if (clicked) {
    const handleName = hitTestHandle(pos, clicked);
    if (handleName === "rot") {
      // 旋转模式
      state.mode = "rotating";
      state.selectedLayerId = clicked.id;
      state.startRotation = clicked.rotation || 0;
      const center = layerCenter(clicked);
      state._rotCenter = center;
      state._rotStartAng = Math.atan2(pos.y - center.y, pos.x - center.x) * 180 / Math.PI;
    } else if (handleName) {
      // Fix2: 进入缩放模式,记录起始状态
      state.mode = "resizing";
      state.resizeHandle = handleName;
      state.selectedLayerId = clicked.id;
      state.startScaleX = clicked.scaleX;
      state.startScaleY = clicked.scaleY;
      state.startPos = pos;
      state.startLayerX = clicked.x;
      state.startLayerY = clicked.y;
      if (["tl", "tr", "bl", "br"].includes(handleName)) {
        state.startDistance = dist(pos, layerCenter(clicked));
      }
    } else {
      state.mode = "dragging";
      state.selectedLayerId = clicked.id;
      state.dragOffset = { x: pos.x - clicked.x, y: pos.y - clicked.y };
    }
    const maxZ = Math.max(...state.layers.map(l => l.zIndex));
    clicked.zIndex = maxZ + 1;
  } else {
    state.selectedLayerId = null;
    state.mode = "idle";
  }
  requestRender();
}

function onCanvasMouseMove(e) {
  const pos = getCanvasPos(e);

  if (state.mode === "rotating" && state.selectedLayerId) {
    const layer = state.layers.find(l => l.id === state.selectedLayerId);
    if (layer && state._rotCenter) {
      const curAng = Math.atan2(pos.y - state._rotCenter.y, pos.x - state._rotCenter.x) * 180 / Math.PI;
      let newRot = state.startRotation + (curAng - state._rotStartAng);
      // 归一化到 [0,360)
      newRot = ((newRot % 360) + 360) % 360;
      layer.rotation = newRot;
      requestRender();
    }
    return;
  }

  if (state.mode === "dragging" && state.selectedLayerId) {
    const layer = state.layers.find(l => l.id === state.selectedLayerId);
    if (!layer) return;
    const im = state.loadedImages.get(layer.id);
    if (!im) return;
    layer.x = pos.x - state.dragOffset.x;
    layer.y = pos.y - state.dragOffset.y;
    const visW = im.width * layer.scaleX * 0.2;
    const visH = im.height * layer.scaleY * 0.2;
    layer.x = clamp(layer.x, -im.width * layer.scaleX * 0.8, CANVAS_W - visW);
    layer.y = clamp(layer.y, -im.height * layer.scaleY * 0.8, CANVAS_H - visH);
    requestRender();
    return;
  }

  // Fix2: 8 方向缩放
  if (state.mode === "resizing" && state.selectedLayerId) {
    const layer = state.layers.find(l => l.id === state.selectedLayerId);
    if (!layer) return;
    const im = state.loadedImages.get(layer.id);
    if (!im) return;
    const handle = state.resizeHandle;

    if (["tl", "tr", "bl", "br"].includes(handle)) {
      // 角点:等比缩放
      const center = layerCenter(layer);
      const currentDist = dist(pos, center);
      const ratio = state.startDistance > 0 ? currentDist / state.startDistance : 1;
      const newScale = clamp(state.startScaleX * ratio, 0.2, 1.5);
      layer.scaleX = newScale;
      layer.scaleY = newScale;
    } else if (handle === "tm" || handle === "bm") {
      // 上下边:仅纵向缩放,锚定对边
      const startH = im.height * state.startScaleY;
      if (handle === "bm") {
        // 锚定上边(layer.y 不变)
        const currentH = pos.y - state.startLayerY;
        if (currentH > 10) {
          layer.scaleY = clamp(state.startScaleY * (currentH / startH), 0.2, 1.5);
        }
      } else {
        // TM: 锚定下边
        const bottomY = state.startLayerY + startH;
        const currentH = bottomY - pos.y;
        if (currentH > 10) {
          const newScaleY = clamp(state.startScaleY * (currentH / startH), 0.2, 1.5);
          layer.y = bottomY - im.height * newScaleY;
          layer.scaleY = newScaleY;
        }
      }
    } else if (handle === "ml" || handle === "mr") {
      // 左右边:仅横向缩放,锚定对边
      const startW = im.width * state.startScaleX;
      if (handle === "mr") {
        // 锚定左边(layer.x 不变)
        const currentW = pos.x - state.startLayerX;
        if (currentW > 10) {
          layer.scaleX = clamp(state.startScaleX * (currentW / startW), 0.2, 1.5);
        }
      } else {
        // ML: 锚定右边
        const rightX = state.startLayerX + startW;
        const currentW = rightX - pos.x;
        if (currentW > 10) {
          const newScaleX = clamp(state.startScaleX * (currentW / startW), 0.2, 1.5);
          layer.x = rightX - im.width * newScaleX;
          layer.scaleX = newScaleX;
        }
      }
    }
    requestRender();
    return;
  }

  // 悬停检测(仅 idle 模式)
  if (state.mode === "idle") {
    const hovered = hitTestLayer(pos);
    const newHovered = hovered ? hovered.id : null;
    if (newHovered !== state.hoveredLayerId) {
      state.hoveredLayerId = newHovered;
      requestRender();
    }
    // 更新光标
    if (hovered) {
      const handleName = hitTestHandle(pos, hovered);
      state.canvas.style.cursor = handleName ? handleCursor(handleName) : "move";
    } else {
      state.canvas.style.cursor = "default";
    }
  }
}

function onMouseUp() {
  state.mode = "idle";
  state.resizeHandle = null;
  state._rotCenter = null;
}

/* Fix2: 滚轮缩放同时调整 scaleX 和 scaleY */
function onWheel(e) {
  if (!state.selectedLayerId) return;
  e.preventDefault();
  const layer = state.layers.find(l => l.id === state.selectedLayerId);
  if (!layer) return;
  const im = state.loadedImages.get(layer.id);
  if (!im) return;
  const pos = getCanvasPos(e);
  const zoomFactor = e.deltaY < 0 ? 1.1 : 0.9;
  const newScaleX = clamp(layer.scaleX * zoomFactor, 0.2, 1.5);
  const newScaleY = clamp(layer.scaleY * zoomFactor, 0.2, 1.5);
  // 以鼠标为中心缩放
  const mouseLocalX = (pos.x - layer.x) / layer.scaleX;
  const mouseLocalY = (pos.y - layer.y) / layer.scaleY;
  layer.x = pos.x - mouseLocalX * newScaleX;
  layer.y = pos.y - mouseLocalY * newScaleY;
  layer.scaleX = newScaleX;
  layer.scaleY = newScaleY;
  requestRender();
}

function onKeyDown(e) {
  if ((e.key === "Delete" || e.key === "Backspace") && state.selectedLayerId) {
    if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
    e.preventDefault();
    deleteLayer(state.selectedLayerId);
  }
}

/* ============================================================
   Fix1: 删除按钮定位(每帧更新,跟随图层)
   ============================================================ */
function updateDelBtnPos() {
  if (!state.delBtn) return;
  // 无图层时隐藏删除按钮
  if (state.layers.length === 0) {
    state.delBtn.style.display = "none";
    return;
  }
  const targetId = state.hoveredLayerId || state.selectedLayerId;
  if (!targetId) {
    state.delBtn.style.display = "none";
    return;
  }
  const layer = state.layers.find(l => l.id === targetId);
  const im = state.loadedImages.get(targetId);
  if (!layer || !im || layer._deleting) {
    state.delBtn.style.display = "none";
    return;
  }
  // 画布坐标 → 容器坐标
  const rect = state.canvas.getBoundingClientRect();
  const sx = rect.width / state.canvas.width;
  const sy = rect.height / state.canvas.height;
  const w = im.width * layer.scaleX;
  // 定位到图层右上角
  const rightX = (layer.x + w) * sx;
  const topY = layer.y * sy;
  state.delBtn.style.display = "flex";
  state.delBtn.style.left = (rightX - 14) + "px";
  state.delBtn.style.top = (topY - 14) + "px";
}

/* Fix3: 图层信息更新(硬编码中文,含空状态) */
function updateLayerInfo() {
  if (!state.layerInfoEl) return;
  if (state.layers.length === 0) {
    state.layerInfoEl.textContent = "";
    return;
  }
  if (!state.selectedLayerId) {
    state.layerInfoEl.textContent = "点击选中图层,拖拽移动,滚轮缩放";
    return;
  }
  const layer = state.layers.find(l => l.id === state.selectedLayerId);
  if (!layer) return;
  const x = Math.round(layer.x), y = Math.round(layer.y);
  const idx = state.layers.findIndex(l => l.id === layer.id) + 1;
  const rotTxt = layer.rotation ? "  |  " + Math.round(layer.rotation % 360) + "°" : "";
  // 非等比缩放时分别显示横向/纵向
  if (Math.abs(layer.scaleX - layer.scaleY) > 0.01) {
    state.layerInfoEl.textContent =
      "" + Math.round(layer.scaleX * 100) + "%  |  " +
      "纵向: " + Math.round(layer.scaleY * 100) + "%  |  " +
      "位置: (" + x + ", " + y + ")" + rotTxt + "  |  图层: " + idx + "/" + state.layers.length;
  } else {
    state.layerInfoEl.textContent =
      "缩放: " + Math.round(layer.scaleX * 100) + "%  |  " +
      "位置: (" + x + ", " + y + ")" + rotTxt + "  |  图层: " + idx + "/" + state.layers.length;
  }
}

/* ============================================================
   步骤切换
   ============================================================ */
function gotoStep(n) {
  if (n < 1 || n > state.maxUnlockedStep) return;
  state.step = n;
  document.querySelectorAll(".customize-step").forEach((s, i) => {
    s.style.display = (i + 1 === n) ? "" : "none";
  });
  if (n === 2) {
    state._layerRetryGuard = 0; // Fix4: 重置看门狗
    ensureTemplateImg();
    // 3D：激活 Step2 面板 + 重建盒子 + 更新合成图
    activate3D(state._panel2);
    // Fix4: 切换模板后若已有 selectedArtwork 但无图层,自动重建,并回调请求渲染
    if (state.selectedArtwork && state.layers.length === 0) {
      setTimeout(() => {
        if (state.selectedArtwork && state.layers.length === 0 && state._layerRetryGuard < 3) {
          state._layerRetryGuard++;
          addLayerFromWork(state.selectedArtwork).then(() => {
            if (state.layers.length === 0 && state._layerRetryGuard < 3) {
              state._layerRetryGuard++;
              addLayerFromWork(state.selectedArtwork);
            }
            requestRender();
          });
        }
        requestRender();
      }, 80);
    }
    requestRender();
  }
  if (n === 3) {
    if (state.step3Wrap) {
      clear(state.step3Wrap);
      buildStep3(state.step3Wrap);
    }
    // 3D：激活 Step3 面板（需在 buildStep3 重建后）
    activate3D(state._panel3);
  }
  updateStepper();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

/* 激活指定 3D 面板（切步骤/模板时重建盒子并绑定拖拽） */
function activate3D(panel) {
  if (!panel) return;
  if (c3d.stageBox && c3d._unbind) { c3d._unbind(); c3d._unbind = null; }
  c3d.stageBox = panel.stageBox;
  refresh3D();
  push3DComposite();
  bind3DDrag();
}

function updateStepper() {
  document.querySelectorAll(".customize-stepper-item").forEach((el2, i) => {
    const n = i + 1;
    el2.classList.toggle("active", n === state.step);
    el2.classList.toggle("done", n < state.step);
  });
}

function navButtons(step) {
  const wrap = el("div", { class: "customize-nav" });
  if (step > 1) {
    wrap.appendChild(el("button", {
      class: "customize-btn customize-btn-prev",
      onclick: () => gotoStep(step - 1),
    }, [i18n.t("common.back")]));
  }
  if (step < 3) {
    wrap.appendChild(el("button", {
      class: "customize-btn customize-btn-next",
      onclick: () => gotoStep(step + 1),
    }, [i18n.t("common.next")]));
  }
  return wrap;
}

/* ============================================================
   Step 1: 选品类与模板
   ============================================================ */
function buildStep1(wrap) {
  const layout = el("div", { class: "customize-step1-layout" });

  const sidebar = el("aside", { class: "customize-cat-sidebar" });
  CUSTOMIZE_CATEGORIES.forEach(c => {
    const item = el("button", {
      class: "customize-cat-item" + (c.id === state.category ? " active" : ""),
      "data-cat": c.id,
      onclick: () => {
        state.category = c.id;
        sidebar.querySelectorAll(".customize-cat-item").forEach(n => n.classList.remove("active"));
        item.classList.add("active");
        renderTemplateGrid();
        // Fix4: 已选过模板再切换品类时,清空图层(保留 selectedArtwork)
        if (state.template) {
          resetLayersForTemplate();
        }
      },
    }, [
      el("span", { class: "customize-cat-ico ico-svg", html: c.icon }),
      el("span", { class: "customize-cat-name" }, [i18n.lang === "en" ? c.en : (i18n.lang === 'en' ? c.en : c.name)]),
    ]);
    sidebar.appendChild(item);
  });

  const grid = el("div", { class: "customize-tpl-grid" });
  function renderTemplateGrid() {
    clear(grid);
    const list = CUSTOMIZE_TEMPLATES.filter(t => t.category === state.category);
    list.forEach(t => {
      const card = el("div", {
        class: "customize-tpl-card" + (state.template?.id === t.id ? " selected" : ""),
      }, [
        el("div", { class: "customize-tpl-media" }, [img(t.previewImage, (i18n.lang === 'en' ? t.en : t.name))]),
        el("div", { class: "customize-tpl-info" }, [
          el("div", { class: "customize-tpl-name" }, [(i18n.lang === 'en' ? t.en : t.name)]),
          el("div", { class: "customize-tpl-desc" }, [t.description]),
          el("div", { class: "customize-tpl-bottom" }, [
            el("span", { class: "customize-tpl-price" }, ["¥" + t.price]),
            el("button", {
              class: "customize-btn customize-btn-select",
              onclick: (e) => {
                e.stopPropagation();
                const prevId = state.template?.id;
                state.template = t;
                state.maxUnlockedStep = Math.max(state.maxUnlockedStep, 2);
                // Fix4: 切换模板时清除图层(保留 selectedArtwork)
                if (prevId !== t.id) {
                  resetLayersForTemplate();
                }
                renderTemplateGrid();
                gotoStep(2);
              },
            }, [i18n.t("customize.select")]),
          ]),
        ]),
      ]);
      grid.appendChild(card);
    });
    revealAll(grid);
  }

  layout.append(sidebar, grid);
  wrap.appendChild(layout);
  renderTemplateGrid();
  wrap.appendChild(navButtons(1));
}

/* ============================================================
   Step 2: 图层编辑预览
   ============================================================ */
function buildStep2(wrap) {
  const layout = el("div", { class: "customize-step2-layout" });

  /* 左 40%:作品列表 */
  const listWrap = el("div", { class: "customize-art-list-wrap" });
  listWrap.appendChild(el("h3", { class: "customize-art-list-title" }, [i18n.t("customize.selectArtwork")]));

  const works = store.state.works || [];
  const listEl = el("div", { class: "customize-art-list" });

  if (!works.length) {
    listEl.appendChild(el("div", { class: "customize-empty" }, [
      el("p", {}, [i18n.t("customize.noArtwork")]),
      el("button", {
        class: "customize-btn customize-btn-go-studio",
        onclick: () => navigate("/studio"),
      }, [i18n.t("customize.goStudio")]),
    ]));
  } else {
    works.forEach(w => {
      const item = el("button", {
        class: "customize-art-item",
        title: w.title || "",
        onclick: async () => {
          await addLayerFromWork(w);
        },
      }, [el("img", { src: w.dataUrl, alt: w.id, loading: "lazy" })]);
      listEl.appendChild(item);
    });
  }
  listWrap.appendChild(listEl);

  /* 提取纹样库（后端指纹库，共创素材） */
  const wensuBox = el("div", { id: "customize-wensu-lib" });
  listWrap.appendChild(wensuBox);
  (async () => {
    let lib = [];
    try {
      const res = await fetch("http://127.0.0.1:8000/trace/lib");
      if (res.ok) { const j = await res.json(); lib = j.entries || []; }
    } catch (e) { lib = []; }
    const has = lib.filter(it => it.thumb);
    if (!has.length) return;
    wensuBox.appendChild(el("h3", { class: "customize-art-list-title", style: "margin-top:18px;" }, ["提取纹样库"]));
    const libEl = el("div", { class: "customize-art-list" });
    has.forEach(it => {
      const item = el("button", {
        class: "customize-art-item",
        title: "提取纹样 " + it.id,
        onclick: async () => {
          await addLayerFromWork({ id: "wensu-" + it.id, dataUrl: it.thumb, title: "提取纹样-" + it.id });
          toast("已把提取纹样加入版画图层", "success");
        },
      }, [el("img", { src: it.thumb, alt: it.id, loading: "lazy" })]);
      libEl.appendChild(item);
    });
    wensuBox.appendChild(libEl);
  })();

  /* 右 60%:画布编辑器 */
  const previewWrap = el("div", { class: "customize-preview-wrap" });

  // 画布容器
  const canvasContainer = el("div", { class: "customize-canvas-container" });
  const canvas = el("canvas", { width: CANVAS_W, height: CANVAS_H, class: "customize-canvas" });
  state.canvas = canvas;
  state.ctx = canvas.getContext("2d");
  canvasContainer.appendChild(canvas);

  // Fix1: 删除按钮(替代 +1)
  const delBtn = el("button", {
    class: "layer-del-btn",
    title: "删除图层",
    style: "display:none",
    onclick: (e) => {
      e.stopPropagation();
      const targetId = state.hoveredLayerId || state.selectedLayerId;
      if (targetId) deleteLayer(targetId);
    },
  }, []);
  delBtn.innerHTML = ICON_DELETE;
  state.delBtn = delBtn;
  canvasContainer.appendChild(delBtn);

  previewWrap.appendChild(canvasContainer);

  // 控制栏(丝巾平铺切换 + 模板信息)
  const ctrlBar = el("div", { class: "customize-ctrl-bar" });
  function renderCtrlBar() {
    clear(ctrlBar);
    if (state.template?.category === "silk-scarf") {
      ctrlBar.appendChild(el("div", { class: "customize-toggle-group" }, [
        el("button", {
          class: "customize-toggle-btn" + (!state.repeat ? " active" : ""),
          onclick: () => { state.repeat = false; renderCtrlBar(); requestRender(); },
        }, [i18n.t("customize.single")]),
        el("button", {
          class: "customize-toggle-btn" + (state.repeat ? " active" : ""),
          onclick: () => { state.repeat = true; renderCtrlBar(); requestRender(); },
        }, [i18n.t("customize.repeat")]),
      ]));
    }
    if (state.template) {
      ctrlBar.appendChild(el("div", { class: "customize-preview-info" }, [
        el("span", { class: "customize-preview-tpl" }, [state.template.name]),
        el("span", { class: "customize-preview-price" }, ["¥" + state.template.price]),
      ]));
    }
  }
  previewWrap.appendChild(ctrlBar);

  // Fix3: 提示栏(硬编码中文)
  previewWrap.appendChild(el("div", { class: "customize-editor-hint" }, [
    "拖拽移动滚轮缩放 · 角点拉伸 · 边点拉伸",
  ]));

  // Fix3: 图层信息 + 复制按钮(硬编码中文)
  const infoBar = el("div", { class: "customize-info-bar" });
  const layerInfoEl = el("div", { class: "customize-layer-info" });
  state.layerInfoEl = layerInfoEl;
  // Fix1: 复制图层按钮移到底部信息栏
  const dupBtn = el("button", {
    class: "customize-btn customize-btn-dup",
    onclick: () => {
      if (state.selectedLayerId) duplicateLayer(state.selectedLayerId);
    },
  }, ["复制图层"]);
  infoBar.append(layerInfoEl, dupBtn);
  previewWrap.appendChild(infoBar);

  /* 3D 实时预览面板（Step2）——先创建并挂载，激活在 gotoStep 处理 */
  const p3 = create3DPanel(previewWrap);
  state._panel2 = p3;

  layout.append(listWrap, previewWrap);
  wrap.appendChild(layout);

  // 数量 + 确认按钮
  const bottomBar = el("div", { class: "customize-step2-bottom" });
  const qtyRow = el("div", { class: "customize-qty-row" }, [
    el("span", { class: "customize-qty-label" }, [i18n.t("common.qty")]),
    el("button", { class: "customize-qty-btn", onclick: () => { if (state.qty > 1) { state.qty--; qtyVal.textContent = String(state.qty); } } }, ["-"]),
    el("span", { class: "customize-qty-val", id: "customize-qty-val" }),
    el("button", { class: "customize-qty-btn", onclick: () => { state.qty++; qtyVal.textContent = String(state.qty); } }, ["+"]),
  ]);
  const qtyVal = qtyRow.querySelector("#customize-qty-val");
  qtyVal.textContent = String(state.qty);

  bottomBar.appendChild(qtyRow);
  bottomBar.appendChild(el("button", {
    class: "customize-btn customize-btn-confirm",
    onclick: () => {
      if (!state.template) { toast(i18n.t("customize.notSelected"), ""); return; }
      if (!state.layers.length) { toast(i18n.t("customize.noArtworkSelected"), ""); return; }
      state.maxUnlockedStep = Math.max(state.maxUnlockedStep, 3);
      gotoStep(3);
    },
  }, [i18n.t("customize.confirmCustom")]));

  wrap.appendChild(bottomBar);
  wrap.appendChild(navButtons(2));
  renderCtrlBar();

  // 绑定画布事件
  canvas.addEventListener("mousedown", onCanvasMouseDown);
  canvas.addEventListener("mousemove", onCanvasMouseMove);
  window.addEventListener("mouseup", onMouseUp);
  canvas.addEventListener("wheel", onWheel, { passive: false });
  document.addEventListener("keydown", onKeyDown);

  // 触摸支持
  canvas.addEventListener("touchstart", (e) => {
    if (e.touches.length === 1) {
      const t = e.touches[0];
      onCanvasMouseDown({ clientX: t.clientX, clientY: t.clientY });
    }
  }, { passive: true });
  canvas.addEventListener("touchmove", (e) => {
    if (e.touches.length === 1) {
      e.preventDefault();
      const t = e.touches[0];
      onCanvasMouseMove({ clientX: t.clientX, clientY: t.clientY });
    }
  }, { passive: false });
  canvas.addEventListener("touchend", onMouseUp);

  ensureTemplateImg();
  updateLayerInfo();
}

/* ============================================================
   Step 3: 确认定制
   ============================================================ */
function buildStep3(wrap) {
  const layout = el("div", { class: "customize-step3-layout" });

  const previewW = CANVAS_W;
  const previewH = CANVAS_H;
  const previewCanvas = el("canvas", {
    width: previewW, height: previewH,
    class: "customize-result-canvas",
  });
  state.resultCanvas = previewCanvas;
  state.resultCtx = previewCanvas.getContext("2d");

  // 订单信息
  const tpl = state.template;
  const tplName = tpl?.name || "";
  const catName = tpl?.categoryName || "";
  const firstLayer = state.layers[0];
  const artworkId = firstLayer?.artworkId || "";
  const productName = (catName ? catName + "·" : "") + tplName + (artworkId ? " + 版画作品:" + artworkId : "");
  const unitPrice = tpl?.price || 0;
  const total = unitPrice * state.qty;

  const info = el("div", { class: "customize-order-info" }, [
    el("h3", { class: "customize-order-title" }, [i18n.t("customize.orderConfirm")]),
    el("div", { class: "customize-order-row" }, [
      el("span", { class: "customize-order-label" }, [i18n.t("customize.productName")]),
      el("span", { class: "customize-order-value" }, [productName]),
    ]),
    el("div", { class: "customize-order-row" }, [
      el("span", { class: "customize-order-label" }, [i18n.t("customize.unitPrice")]),
      el("span", { class: "customize-order-value" }, ["¥" + unitPrice]),
    ]),
    el("div", { class: "customize-order-row" }, [
      el("span", { class: "customize-order-label" }, [i18n.t("common.qty")]),
      el("span", { class: "customize-order-value" }, [String(state.qty) + " " + i18n.t("common.unit")]),
    ]),
    el("div", { class: "customize-order-row" }, [
      el("span", { class: "customize-order-label" }, [i18n.t("customize.totalPrice")]),
      el("span", { class: "customize-order-value customize-order-total" }, ["¥" + total]),
    ]),
    el("div", { class: "customize-order-notice" }, [i18n.t("customize.notice")]),
  ]);

  // 3D 实时预览面板（Step3）——先创建并挂载，激活在 gotoStep 处理
  const p3 = create3DPanel(null);
  p3.block.classList.add("step3");
  state._panel3 = p3;

  // 左侧列：平面图 + 3D 预览
  const leftCol = el("div", { style: "display:flex;flex-direction:column;gap:14px;align-items:center;" });
  leftCol.appendChild(previewCanvas);
  leftCol.appendChild(p3.block);

  layout.append(leftCol, info);
  wrap.appendChild(layout);

  renderStep3Preview();

  wrap.appendChild(el("div", { class: "customize-nav" }, [
    el("button", {
      class: "customize-btn customize-btn-prev",
      onclick: () => gotoStep(2),
    }, [i18n.t("common.back")]),
    el("button", {
      class: "customize-btn customize-btn-submit",
      onclick: () => submitOrder(total, productName),
    }, [i18n.t("customize.submitOrder")]),
  ]));
}

/* Step 3 预览渲染 */
function renderStep3Preview() {
  const ctx = state.resultCtx;
  const canvas = state.resultCanvas;
  if (!ctx || !canvas) return;
  const CW = canvas.width, CH = canvas.height;

  ctx.clearRect(0, 0, CW, CH);
  renderPreview(ctx, canvas, false);
  // Step3 的 3D 面板也同步刷新
  if (c3d.img && state.template) push3DComposite();
}

/* ============================================================
   提交订单
   ============================================================ */
async function make120Thumb(srcDataUrl) {
  if (!srcDataUrl) return null;
  try {
    const im = await loadImage(srcDataUrl, false);
    if (!im) return null;
    const tw = 120, th = 120;
    const c = document.createElement("canvas");
    c.width = tw; c.height = th;
    const g = c.getContext("2d");
    g.fillStyle = "#FAF3E8";
    g.fillRect(0, 0, tw, th);
    // object-fit: cover 模拟
    const ir = im.width / im.height;
    const tr = tw / th;
    let sw, sh, sx, sy;
    if (ir > tr) {
      sh = im.height; sy = 0;
      sw = im.height * tr; sx = (im.width - sw) / 2;
    } else {
      sw = im.width; sx = 0;
      sh = im.width / tr; sy = (im.height - sh) / 2;
    }
    g.drawImage(im, sx, sy, sw, sh, 0, 0, tw, th);
    try { return c.toDataURL("image/png"); } catch (e) { return null; }
  } catch (e) { return null; }
}

async function submitOrder(total, productName) {
  const dataUrl = await exportComposite();
  const previewImage = await make120Thumb(dataUrl);
  const orders = JSON.parse(localStorage.getItem(ORDERS_KEY) || "[]");

  if (state.editingId) {
    const orig = orders.find(x => x.id === state.editingId);
    if (orig) orig.status = "modified";
    state.editingId = null;
  }

  // Fix2: 序列化 scaleX/scaleY
  const layerData = state.layers.map(l => ({
    artworkId: l.artworkId,
    artworkDataUrl: l.artworkDataUrl,
    artworkName: l.artworkName,
    x: l.x, y: l.y,
    scaleX: l.scaleX,
    scaleY: l.scaleY,
    rotation: l.rotation,
    zIndex: l.zIndex,
  }));

  const order = {
    id: "CUS-" + Date.now().toString(36).toUpperCase(),
    templateId: state.template?.id || "",
    templateName: state.template?.name || "",
    category: state.template?.category || "",
    categoryName: state.template?.categoryName || "",
    artworkId: state.layers[0]?.artworkId || "",
    artworkName: state.layers[0]?.artworkName || "",
    layers: layerData,
    overlayArea: state.template?.overlayArea || null,
    repeat: state.repeat,
    qty: state.qty,
    price: state.template?.price || 0,
    total: total,
    productName: productName,
    compositeDataUrl: dataUrl,
    previewImage: previewImage,
    createdAt: Date.now(),
  };
  try {
    orders.unshift(order);
    localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
    toast(i18n.t("customize.orderOk"), "success");
    setTimeout(() => navigate("/shop"), 2000);
  } catch (e) {
    toast(i18n.t("customize.orderFail"), "");
  }
}

/* ============================================================
   主入口
   ============================================================ */
export default function customize() {
  const sec = el("section", { class: "customize-section" });

  const hero = el("div", { class: "customize-hero" });
  hero.appendChild(el("div", { class: "container" }, [
    el("div", { class: "customize-hero-eyebrow" }, [i18n.t("customize.eyebrow")]),
    el("h1", { class: "customize-hero-title" }, [i18n.t("customize.title")]),
    el("p", { class: "customize-hero-desc" }, [i18n.t("customize.desc")]),
  ]));
  sec.appendChild(hero);

  /* 初始化 offscreen 合成画布（不带 UI 手柄），供 3D 正面/导出复用 */
  state.compositeCanvas = document.createElement("canvas");
  state.compositeCanvas.width = CANVAS_W;
  state.compositeCanvas.height = CANVAS_H;
  state.compositeCtx = state.compositeCanvas.getContext("2d");

  const body = el("div", { class: "container customize-body" });

  const stepper = el("div", { class: "customize-stepper" });
  [1, 2, 3].forEach(n => {
    stepper.appendChild(el("div", {
      class: "customize-stepper-item" + (n === 1 ? " active" : ""),
      onclick: () => { if (n <= state.maxUnlockedStep) gotoStep(n); },
    }, [
      el("span", { class: "customize-stepper-num" }, [String(n)]),
      el("span", { class: "customize-stepper-label" }, [i18n.t("customize.step" + n)]),
    ]));
  });
  body.appendChild(stepper);

  const step1Wrap = el("div", { class: "customize-step customize-step-1" });
  const step2Wrap = el("div", { class: "customize-step customize-step-2", style: "display:none" });
  const step3Wrap = el("div", { class: "customize-step customize-step-3", style: "display:none" });
  state.step3Wrap = step3Wrap;

  buildStep1(step1Wrap);
  buildStep2(step2Wrap);
  buildStep3(step3Wrap);

  body.append(step1Wrap, step2Wrap, step3Wrap);
  sec.appendChild(body);

  /* ---------- 传承人专属定制区 ---------- */
  const inheritorSec = el("div", { id: "inheritor-zone", class: "container", style: "margin-top:20px;padding-bottom:60px;scroll-margin-top:80px;" });
  inheritorSec.appendChild(el("div", { style: "text-align:center;margin-bottom:8px;" }, [
    el("span", { style: "display:inline-block;background:var(--cinnabar);color:#fff;font-size:.74rem;padding:3px 12px;border-radius:12px;letter-spacing:1px;" }, ["专属定制"]),
  ]));
  inheritorSec.appendChild(el("h2", { style: "text-align:center;font-family:var(--f-serif);font-size:1.6rem;margin-bottom:6px;color:var(--brown);" }, ["传承人一对一订制"]));
  inheritorSec.appendChild(el("p", { style: "text-align:center;color:var(--muted);font-size:.9rem;max-width:600px;margin:0 auto 24px;" }, [
    "不满足于模板？联系非遗传承人，把你的故事、记忆、祝福，刻进一幅真正的手工版画。"
  ]));

  const inhGrid = el("div", { style: "display:grid;grid-template-columns:repeat(6,1fr);gap:12px;align-items:stretch;" });
  PEOPLE.forEach(p => {
    const card = el("div", {
      style: "background:#fff;border:1px solid var(--line);border-radius:var(--r-md);overflow:hidden;text-align:center;display:flex;flex-direction:column;transition:transform .2s, box-shadow .2s;",
      onmouseover: "this.style.transform='translateY(-3px)';this.style.boxShadow='0 8px 24px rgba(139,0,0,.12)'",
      onmouseout: "this.style.transform='';this.style.boxShadow=''",
    });
    card.appendChild(el("div", { style: "aspect-ratio:1;overflow:hidden;background:#FAF3E8;" }, [
      el("img", { src: p.img, alt: p.name, style: "width:100%;height:100%;object-fit:cover;" }),
    ]));
    card.appendChild(el("div", { style: "padding:10px 8px;display:flex;flex-direction:column;flex:1;" }, [
      el("div", { style: "font-weight:700;font-size:.9rem;" }, [p.name]),
      el("div", { style: "font-size:.7rem;color:var(--cinnabar);margin:2px 0 6px;" }, [p.role]),
      el("div", { style: "font-size:.7rem;color:var(--muted);line-height:1.5;flex:1;margin-bottom:8px;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;" }, [p.style]),
      el("button", {
        style: "width:100%;padding:6px;border:1px solid var(--cinnabar);background:transparent;color:var(--cinnabar);border-radius:14px;font-size:.78rem;cursor:pointer;font-weight:600;margin-top:auto;",
        onclick: () => openCommissionModal(p),
      }, ["联系订制"]),
    ]));
    inhGrid.appendChild(card);
  });
  inheritorSec.appendChild(inhGrid);
  sec.appendChild(inheritorSec);

  function openCommissionModal(p) {
    const needInput = el("textarea", { rows: "4", placeholder: "描述你的定制需求：想画什么题材？送谁？挂在哪里？有没有想要的元素？", style: "width:100%;padding:10px 12px;border:1px solid var(--line-strong);border-radius:var(--r-md);font-size:.9rem;resize:vertical;box-sizing:border-box;" });
    const budgetInput = el("input", { type: "number", placeholder: "预算（元）", style: "width:100%;padding:10px 12px;border:1px solid var(--line-strong);border-radius:var(--r-md);font-size:.9rem;box-sizing:border-box;" });
    const contactInput = el("input", { placeholder: "你的微信/手机号（传承人会在 2 个工作日内联系你）", style: "width:100%;padding:10px 12px;border:1px solid var(--line-strong);border-radius:var(--r-md);font-size:.9rem;box-sizing:border-box;" });

    const submitBtn = el("button", { class: "btn btn-cinnabar", style: "width:100%;padding:12px;" }, ["提交定制意向"]);
    submitBtn.addEventListener("click", () => {
      const need = needInput.value.trim();
      if (!need) { toast("请描述你的定制需求", ""); return; }
      submitBtn.disabled = true;
      submitBtn.textContent = "已提交 ✓";
      toast("已提交！" + p.name + "老师的工作室会尽快联系你", "success");
      setTimeout(() => modalClose.close(), 1200);
    });

    const modalClose = modal({
      title: "向 " + p.name + " 老师订制",
      body: el("div", { style: "display:flex;flex-direction:column;gap:12px;" }, [
        el("div", { style: "background:#FAF3E8;padding:12px;border-radius:var(--r-md);font-size:.86rem;color:var(--brown);" }, [
          "擅长：" + p.style
        ]),
        el("label", { style: "font-size:.82rem;font-weight:600;" }, ["定制需求"]),
        needInput,
        el("label", { style: "font-size:.82rem;font-weight:600;" }, ["预算（元）"]),
        budgetInput,
        el("label", { style: "font-size:.82rem;font-weight:600;" }, ["联系方式"]),
        contactInput,
      ]),
      footer: submitBtn,
    });
  }

  /* 从传承人画像「联系传承人」带入 ?heritor=pN：滚动到订制区并自动打开该传承人订制窗 */
  (function () {
    const q = location.hash.split("?")[1];
    if (!q) return;
    const sid = new URLSearchParams(q).get("heritor");
    if (!sid) return;
    const target = PEOPLE.find(x => x.id === sid);
    if (!target) return;
    setTimeout(() => {
      inheritorSec.scrollIntoView({ behavior: "smooth", block: "start" });
      setTimeout(() => openCommissionModal(target), 450);
    }, 300);
  })();

  loadEditMode().then(() => {
    if (state.editingId && state.template) {
      document.querySelectorAll(".customize-cat-item").forEach(n => {
        n.classList.toggle("active", n.dataset.cat === state.category);
      });
      gotoStep(2);
    }
  });

  sec._cleanup = () => {
    // 3D 预览清理：停止动画、解绑拖拽
    stop3DIdle();
    if (c3d._unbind) { c3d._unbind(); c3d._unbind = null; }
    c3d.scene = null; c3d.img = null; c3d.stageBox = null;
    state.compositeCanvas = null;
    state.compositeCtx = null;
    if (state.canvas) {
      state.canvas.removeEventListener("mousedown", onCanvasMouseDown);
      state.canvas.removeEventListener("mousemove", onCanvasMouseMove);
      state.canvas.removeEventListener("wheel", onWheel);
    }
    window.removeEventListener("mouseup", onMouseUp);
    document.removeEventListener("keydown", onKeyDown);
    state.step = 1;
    state.maxUnlockedStep = 1;
    state.template = null;
    state.templateImg = null;
    state.editingId = null;
    state.qty = 1;
    state.repeat = false;
    state.layers = [];
    state.selectedLayerId = null;
    state.hoveredLayerId = null;
    state.mode = "idle";
    state.selectedArtwork = null;
    state.loadedImages.clear();
    state.delBtn = null;
    state.layerInfoEl = null;
    state._layerRetryGuard = 0;
  };

  return sec;
}
