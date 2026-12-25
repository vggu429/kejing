/* ============================================================
   extract.js — AI 纹样提取（场景画点选抠纹样）
   上传场景版画 -> 图上点选图案 -> 后端 SAM 抠出透明纹样 + CLIP 版权指纹
   + 后端纹样指纹库：每次提取自动登记到 wensu_lib.json，本页即看即管
   依赖后端: 127.0.0.1:8000/segment_by_point 及 /trace/*
   ============================================================ */
import { i18n } from "../i18n.js";
import { el, toast, clear } from "../ui.js";
import { navigate } from "../router.js";

const API = "http://127.0.0.1:8000";

const state = {
  file: null,      // 原始文件
  img: null,       // 原图 Image
  w0: 0, h0: 0,    // 原图尺寸
  canvas: null, ctx: null,
  cw: 0, ch: 0,    // 画布尺寸
  ox: 0, oy: 0, dw: 0, dh: 0,  // contain 绘制区域
  loading: false,
  markers: [],     // [{x,y}] 原图坐标
};

/* ---------- 后端指纹库（wensu_lib.json 持久化） ---------- */
async function apiLib() {
  try {
    const res = await fetch(API + "/trace/lib");
    if (!res.ok) return [];
    const j = await res.json();
    return j.entries || [];
  } catch (e) { return []; }
}

async function apiRegister(feature, thumb, source, note) {
  try {
    const fd = new FormData();
    fd.append("feature", JSON.stringify(feature));
    if (thumb) fd.append("thumb", thumb);
    if (source) fd.append("source", source);
    if (note) fd.append("note", note);
    const res = await fetch(API + "/trace/register", { method: "POST", body: fd });
    const j = await res.json();
    return (j && j.ok) ? j.id : null;
  } catch (e) { return null; }
}

async function apiDelete(id) {
  try {
    const fd = new FormData();
    fd.append("id", id);
    await fetch(API + "/trace/delete", { method: "POST", body: fd });
  } catch (e) {}
}

async function apiClear() {
  try {
    await fetch(API + "/trace/clear", { method: "POST" });
  } catch (e) {}
}

function fmtTime(ts) {
  if (!ts) return "—";
  const t = new Date(ts);
  return t.getFullYear() + "-" + String(t.getMonth() + 1).padStart(2, "0") + "-" +
    String(t.getDate()).padStart(2, "0") + " " +
    String(t.getHours()).padStart(2, "0") + ":" + String(t.getMinutes()).padStart(2, "0");
}

async function renderLib() {
  const wrap = document.getElementById("extract-lib-list");
  const countEl = document.getElementById("extract-lib-count");
  if (!wrap) return;
  clear(wrap);
  const lib = await apiLib();
  if (countEl) countEl.textContent = lib.length;
  if (!lib.length) {
    wrap.appendChild(el("div", { style: "text-align:center;color:#9A8A76;padding:22px 0;font-size:13.5px;" }, [
      "还没有提取记录。上传版画 → 点击图案提取纹样，纹样会自动登记到后端指纹库。",
    ]));
    return;
  }
  const grid = el("div", { style: "display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px;" });
  lib.forEach(it => {
    const card = el("div", { style: "background:#FFFDF7;border:1px solid #E9DFCE;border-radius:10px;overflow:hidden;" }, [
      el("div", {
        style: "aspect-ratio:1/1;background:repeating-conic-gradient(#eee 0 25%,#fff 0 50%) 0 0/14px 14px;display:flex;align-items:center;justify-content:center;cursor:pointer;",
        onclick: () => { if (it.thumb) window.open(it.thumb, "_blank"); },
      }, it.thumb ? [el("img", { src: it.thumb, alt: it.id, style: "max-width:100%;max-height:100%;" })]
                 : [el("span", { style: "color:#bbb;font-size:12px;" }, ["无预览"])]),
      el("div", { style: "padding:8px 10px;" }, [
        el("div", { style: "font-size:12px;color:#B76E2E;font-weight:700;word-break:break-all;" }, [it.id || "——"]),
        el("div", { style: "font-size:11px;color:#8A7A68;margin-top:2px;" }, [
          (it.source || "未署名") + " · " + fmtTime(it.ts),
        ]),
        el("div", { style: "display:flex;gap:6px;margin-top:8px;" }, [
          el("button", { class: "btn", style: "font-size:11px;padding:3px 8px;", onclick: () => { if (it.thumb) downloadResult(it.thumb, it.id); } }, ["下载"]),
          el("button", { class: "btn", style: "font-size:11px;padding:3px 8px;", onclick: () => navigate("/trace") }, ["溯源"]),
          el("button", { class: "btn", style: "font-size:11px;padding:3px 8px;color:#C0392B;", onclick: async () => { await apiDelete(it.id); renderLib(); } }, ["删"]),
        ]),
      ]),
    ]);
    grid.appendChild(card);
  });
  wrap.appendChild(grid);
}

/* ---------- 绘制原图(contain) ---------- */
function draw() {
  const { ctx, canvas, img } = state;
  if (!ctx || !img) return;
  ctx.clearRect(0, 0, state.cw, state.ch);
  const ir = img.width / img.height;
  let dw = state.cw, dh = state.cw / ir;
  if (dh > state.ch) { dh = state.ch; dw = state.ch * ir; }
  state.dw = dw; state.dh = dh;
  state.ox = (state.cw - dw) / 2;
  state.oy = (state.ch - dh) / 2;
  ctx.fillStyle = "#F5F0E8";
  ctx.fillRect(0, 0, state.cw, state.ch);
  ctx.drawImage(img, state.ox, state.oy, dw, dh);
  state.markers.forEach(m => {
    const px = state.ox + (m.x / state.w0) * state.dw;
    const py = state.oy + (m.y / state.h0) * state.dh;
    ctx.beginPath();
    ctx.arc(px, py, 9, 0, Math.PI * 2);
    ctx.strokeStyle = "#D4A017";
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(px, py, 3, 0, Math.PI * 2);
    ctx.fillStyle = "#D4A017";
    ctx.fill();
  });
}

function loadImage(src) {
  return new Promise(resolve => {
    const im = new Image();
    let done = false;
    const fin = v => { if (!done) { done = true; resolve(v); } };
    im.onload = () => fin(im);
    im.onerror = () => fin(null);
    setTimeout(() => fin(im.complete && im.naturalWidth ? im : null), 8000);
    im.src = src;
  });
}

function handleFile(file) {
  if (!file || !file.type.startsWith("image/")) { toast("请选择图片文件", ""); return; }
  state.file = file;
  state.markers = [];
  if (state.canvas) state.canvas.style.display = "block";
  const rd = new FileReader();
  rd.onload = async () => {
    const im = await loadImage(rd.result);
    if (!im) { toast("图片读取失败", ""); return; }
    state.img = im; state.w0 = im.width; state.h0 = im.height;
    const maxW = 760, maxH = 900;
    let cw = Math.min(im.width, maxW);
    let ch = Math.round(cw * im.height / im.width);
    if (ch > maxH) { ch = maxH; cw = Math.round(ch * im.width / im.height); }
    state.cw = cw; state.ch = ch;
    state.canvas.width = cw; state.canvas.height = ch;
    draw();
    toast("图片已载入，请点击画面上的图案", "success");
  };
  rd.readAsDataURL(file);
}

function onCanvasClick(e) {
  if (!state.img || state.loading) return;
  const rect = state.canvas.getBoundingClientRect();
  const cx = (e.clientX - rect.left) * (state.cw / rect.width);
  const cy = (e.clientY - rect.top) * (state.ch / rect.height);
  if (cx < state.ox || cx > state.ox + state.dw || cy < state.oy || cy > state.oy + state.dh) return;
  const x = Math.round((cx - state.ox) / state.dw * state.w0);
  const y = Math.round((cy - state.oy) / state.dh * state.h0);
  state.markers = [{ x, y }];
  draw();
  callSegment(x, y);
}

async function callSegment(x, y) {
  if (!state.file) return;
  setLoading(true);
  const fd = new FormData();
  fd.append("file", state.file);
  fd.append("x", String(x));
  fd.append("y", String(y));
  fd.append("zoom", "1");
  try {
    const res = await fetch(API + "/segment_by_point", { method: "POST", body: fd });
    if (!res.ok) throw new Error("HTTP " + res.status);
    const json = await res.json();
    await renderResult(json, x, y);
  } catch (err) {
    toast("提取失败：" + err.message + "（请确认后端已启动）", "");
  } finally {
    setLoading(false);
  }
}

function fingerprintId(feat) {
  if (!feat || !feat.length) return "——";
  let h = 0;
  for (let i = 0; i < Math.min(feat.length, 64); i++) {
    h = (h * 31 + Math.abs(Math.round(feat[i] * 1e6))) >>> 0;
  }
  return ("WNS-" + h.toString(16).toUpperCase().padStart(8, "0"));
}

async function renderResult(json, x, y) {
  const imgEl = el("img", { style: "max-width:100%;border-radius:10px;background:repeating-conic-gradient(#eee 0 25%,#fff 0 50%) 0 0/16px 16px;", alt: "提取纹样" });
  imgEl.src = "data:image/png;base64," + json.png_base64;

  const fid = fingerprintId(json.feature_vector);
  const thumb = await new Promise(res => {
    const im = new Image();
    im.onload = () => {
      try {
        const scale = Math.min(1, 140 / Math.max(im.naturalWidth, im.naturalHeight));
        const tw = Math.max(1, Math.round(im.naturalWidth * scale));
        const th = Math.max(1, Math.round(im.naturalHeight * scale));
        const c = document.createElement("canvas");
        c.width = tw; c.height = th;
        c.getContext("2d").drawImage(im, 0, 0, tw, th);
        res(c.toDataURL("image/png"));
      } catch (e) { res(null); }
    };
    im.onerror = () => res(null);
    im.src = "data:image/png;base64," + json.png_base64;
  });

  // 自动登记到后端纹样指纹库（版权存证，wensu_lib.json 持久化）
  apiRegister(json.feature_vector, thumb, "AI提取·本机创作者", "点击(" + x + ", " + y + ")").then(() => renderLib());

  const card = el("div", { class: "extract-result-card", style: "margin-top:18px;background:#FFFDF7;border:1px solid #E9DFCE;border-radius:12px;padding:18px;" }, [
    el("div", { style: "font-weight:700;font-size:17px;margin-bottom:12px;color:#6B3A1F;" }, ["提取结果"]),
    imgEl,
    el("div", { style: "margin-top:14px;line-height:1.9;color:#4A3A2A;font-size:14px;" }, [
      el("div", {}, ["纹样指纹（版权存证）：", el("b", { style: "color:#B76E2E;" }, [fid])]),
      el("div", {}, ["特征维度：512 维 · 置信度：" + (json.mask_score ? Math.round(json.mask_score * 100) + "%" : "—")]),
      el("div", {}, ["点击位置：(" + x + ", " + y + ") · 图像 " + json.img_w + "×" + json.img_h]),
      el("div", { style: "color:#3E6B33;margin-top:4px;" }, ["✓ 已自动登记到后端指纹库"]),
    ]),
    el("div", { style: "margin-top:14px;display:flex;gap:10px;flex-wrap:wrap;" }, [
      el("button", {
        class: "btn btn-primary",
        onclick: () => downloadResult(imgEl.src, fid),
      }, ["下载透明纹样 PNG"]),
      el("button", {
        class: "btn",
        onclick: () => { navigator.clipboard && navigator.clipboard.writeText(fid); toast("指纹已复制", "success"); },
      }, ["复制指纹"]),
      el("button", {
        class: "btn btn-primary",
        style: "background:#D4A017;border-color:#D4A017;",
        onclick: () => navigate("/trace"),
      }, ["去版权溯源比对"]),
    ]),
  ]);

  const wrap = document.getElementById("extract-result");
  if (wrap) { clear(wrap); wrap.appendChild(card); }
}

function downloadResult(dataUrl, name) {
  const a = document.createElement("a");
  a.href = dataUrl;
  a.download = (name || "纹样") + ".png";
  document.body.appendChild(a);
  a.click();
  a.remove();
}

function setLoading(on) {
  state.loading = on;
  const p = document.getElementById("extract-status");
  if (p) p.textContent = on ? "AI 正在识别纹样…" : "点击画面上的图案，即可提取为透明纹样";
}

/* ============================================================
   主入口
   ============================================================ */
export default function extract() {
  const sec = el("section", { class: "extract-section" });

  sec.appendChild(el("div", { class: "section container" }, [
    el("div", { style: "max-width:820px;margin:0 auto;" }, [
      el("div", { class: "customize-hero-eyebrow", style: "color:#B76E2E;letter-spacing:.12em;font-size:13px;" }, ["非遗纹样 · AI 提取"]),
      el("h1", { class: "customize-hero-title", style: "margin:8px 0 6px;" }, ["AI 纹样提取"]),
      el("p", { class: "customize-hero-desc", style: "color:#7A6A58;" }, [
        "上传綦江农民版画，点击画面上的图案（花卉、人物、几何纹样等），AI 自动把该纹样抠成透明素材，生成唯一的版权特征指纹，并自动登记到下方后端指纹库。",
      ]),
    ]),
  ]));

  const body = el("div", { class: "container", style: "max-width:860px;padding-bottom:70px;" }, [

    /* 上传区 */
    el("div", {
      class: "extract-upload",
      style: "border:2px dashed #D9CBB4;border-radius:14px;padding:30px 20px;text-align:center;cursor:pointer;background:#FFFCF7;",
      onclick: () => fileInput.click(),
      ondragover: e => e.preventDefault(),
      ondrop: e => { e.preventDefault(); if (e.dataTransfer.files.length) handleFile(e.dataTransfer.files[0]); },
    }, [
      el("input", { type: "file", accept: "image/*", style: "display:none", onchange: e => { if (e.target.files.length) handleFile(e.target.files[0]); } }),
      el("div", { style: "font-size:40px;color:#B76E2E;line-height:1;" }, ["＋"]),
      el("div", { style: "margin-top:8px;font-weight:600;color:#5A4632;" }, ["点击或拖拽上传版画图片"]),
      el("div", { style: "color:#9A8A76;font-size:13px;margin-top:4px;" }, ["支持 jpg / png，建议上传清晰原图"]),
    ]),

    /* 画布 */
    el("div", { style: "margin-top:18px;text-align:center;" }, [
      el("canvas", { class: "extract-canvas", style: "max-width:100%;border-radius:12px;box-shadow:0 4px 18px rgba(0,0,0,.08);background:#F5F0E8;display:none;cursor:crosshair;" }),
      el("p", { id: "extract-status", style: "margin-top:10px;color:#8A7A68;font-size:14px;" }, ["上传图片后，点击画面上的图案即可提取"]),
    ]),

    /* 结果区 */
    el("div", { id: "extract-result", style: "margin-top:6px;" }),

    /* 后端纹样指纹库 */
    el("div", { id: "extract-lib", style: "margin-top:28px;background:#FBF7EF;border:1px solid #EFE5D2;border-radius:12px;padding:16px 18px;" }, [
      el("div", { style: "display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;flex-wrap:wrap;gap:8px;" }, [
        el("div", { style: "font-weight:700;font-size:16px;color:#6B3A1F;" }, ["纹样指纹库（", el("span", { id: "extract-lib-count" }, ["0"]), "）"]),
        el("button", { class: "btn", style: "font-size:12px;padding:4px 12px;color:#C0392B;", onclick: async () => { if (confirm("确定清空纹样指纹库？此操作会删除后端全部登记记录！")) { await apiClear(); renderLib(); } } }, ["清空"]),
      ]),
      el("div", { style: "font-size:12.5px;color:#8A7A68;margin-bottom:12px;" }, [
        "每次提取的纹样自动登记到后端指纹库（wensu_lib.json 持久化，服务重启不丢失）。可下载透明 PNG、一键去版权溯源比对。",
      ]),
      el("div", { id: "extract-lib-list" }),
    ]),

    /* 说明 */
    el("div", { class: "extract-help", style: "margin-top:22px;background:#FBF7EF;border:1px solid #EFE5D2;border-radius:12px;padding:16px 18px;font-size:13.5px;color:#6A5A48;line-height:1.9;" }, [
      el("b", {}, ["工作原理："]),
      "后端运行 Segment Anything（SAM）分割模型 + CLIP 视觉编码。点击图案后，系统在点击点周围自动放大精细分割，抠出该纹样；再用 CLIP 提取 512 维特征向量作为不可见的版权指纹，可用于后续的纹样溯源比对与共创确权。",
    ]),
  ]);

  const fileInput = body.querySelector("input[type=file]");
  const canvasEl = body.querySelector(".extract-canvas");
  state.canvas = canvasEl;
  state.ctx = canvasEl.getContext("2d");
  canvasEl.addEventListener("click", onCanvasClick);

  sec.appendChild(body);

  setTimeout(() => renderLib(), 60);

  sec._cleanup = () => {
    canvasEl.removeEventListener("click", onCanvasClick);
    state.file = null; state.img = null; state.markers = [];
  };

  return sec;
}
