/* ============================================================
   trace.js — 版权溯源比对页
   上传疑似纹样/作品图 -> 后端 /trace/compare 余弦比对指纹库
   -> 展示 Top N 相似结果(相似度 + 来源 + 判定)
   ============================================================ */
import { i18n } from "../i18n.js";
import { el, toast, clear } from "../ui.js";

const API = "http://127.0.0.1:8000";

const state = { file: null, img: null, loading: false };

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

function fmtTime(ts) {
  if (!ts) return "—";
  const d = new Date(ts);
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" +
    String(d.getDate()).padStart(2, "0") + " " +
    String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
}

function levelInfo(level) {
  if (level === "high") return { text: "高度同源 · 可能盗用", color: "#C0392B", bg: "#FDEBEA" };
  if (level === "medium") return { text: "疑似关联 · 待确认", color: "#A67C00", bg: "#FFF4D6" };
  return { text: "基本无关 · 独立创作", color: "#3E6B33", bg: "#EAF3E6" };
}

function handleFile(file) {
  if (!file || !file.type.startsWith("image/")) { toast("请选择图片文件", ""); return; }
  state.file = file;
  const rd = new FileReader();
  rd.onload = async () => {
    const im = await loadImage(rd.result);
    if (!im) { toast("图片读取失败", ""); return; }
    state.img = im;
    const imgEl = document.getElementById("trace-img");
    if (imgEl) { imgEl.src = rd.result; imgEl.style.display = "block"; }
    toast("图片已载入，正在比对指纹库…", "success");
    compare();
  };
  rd.readAsDataURL(file);
}

async function compare() {
  if (!state.file || state.loading) return;
  setStatus(true);
  const fd = new FormData();
  fd.append("file", state.file);
  fd.append("topn", "5");
  try {
    const res = await fetch(API + "/trace/compare", { method: "POST", body: fd });
    if (!res.ok) throw new Error("HTTP " + res.status);
    const json = await res.json();
    renderResults(json);
  } catch (err) {
    toast("比对失败：" + err.message + "（请确认后端已启动）", "");
  } finally {
    setStatus(false);
  }
}

function renderResults(json) {
  const wrap = document.getElementById("trace-result");
  if (!wrap) return;
  clear(wrap);

  if (!json.results || json.results.length === 0) {
    wrap.appendChild(el("div", { class: "empty-state", style: "text-align:center;color:#8A7A68;padding:30px 0;" }, ["指纹库为空，请先在「AI 纹样提取」中提取并登记纹样"]));
    return;
  }

  const head = el("div", { style: "font-weight:700;font-size:17px;margin:20px 0 4px;color:#6B3A1F;" }, [
    "比对结果（指纹库共 " + json.count + " 条）",
  ]);
  wrap.appendChild(head);

  json.results.forEach((r, i) => {
    const li = levelInfo(r.level);
    const pct = Math.round(r.score * 100);
    const card = el("div", {
      style: "display:flex;align-items:center;gap:16px;background:#FFFDF7;border:1px solid #E9DFCE;border-radius:12px;padding:14px 18px;margin-bottom:10px;flex-wrap:wrap;",
    }, [
      el("div", { style: "min-width:56px;text-align:center;" }, [
        el("div", { style: "font-size:24px;font-weight:800;color:" + (r.level === "high" ? "#C0392B" : "#6B3A1F") + ";" }, [pct + "%"]),
        el("div", { style: "font-size:11px;color:#8A7A68;" }, ["相似度"]),
      ]),
      el("div", { style: "flex:1;min-width:160px;" }, [
        el("div", { style: "font-weight:600;font-size:15px;" }, [r.source || "未署名"]),
        el("div", { style: "font-size:13px;color:#8A7A68;" }, [
          (r.note ? r.note + " · " : "") + "登记号 " + r.id,
        ]),
        el("div", { style: "font-size:12px;color:#A89A88;" }, ["登记时间：" + fmtTime(r.ts)]),
      ]),
      el("span", {
        style: "background:" + li.bg + ";color:" + li.color + ";border-radius:20px;padding:6px 14px;font-size:13px;font-weight:700;",
      }, [li.text]),
    ]);
    wrap.appendChild(card);
  });

  wrap.appendChild(el("div", {
    style: "margin-top:8px;font-size:12.5px;color:#8A7A68;line-height:1.8;",
  }, ["说明：相似度 = 纹样 512 维特征指纹的余弦相似度。≥95% 高度同源（可能盗用）；85%~95% 疑似关联；<85% 视为独立创作。比对不包含原作色彩，仅比对图形结构语义。"]));
}

function setStatus(on) {
  state.loading = on;
  const p = document.getElementById("trace-status");
  if (p) p.textContent = on ? "正在提取指纹并比对…" : "上传图片后自动比对指纹库，识别是否与已登记纹样同源";
}

/* ============================================================
   主入口
   ============================================================ */
export default function trace() {
  const sec = el("section", { class: "trace-section" });

  sec.appendChild(el("div", { class: "section container" }, [
    el("div", { style: "max-width:820px;margin:0 auto;" }, [
      el("div", { class: "customize-hero-eyebrow", style: "color:#B76E2E;letter-spacing:.12em;font-size:13px;" }, ["非遗纹样 · 版权溯源"]),
      el("h1", { class: "customize-hero-title", style: "margin:8px 0 6px;" }, ["版权溯源比对"]),
      el("p", { class: "customize-hero-desc", style: "color:#7A6A58;" }, [
        "上传一张待查的纹样或作品图，系统提取其特征指纹并与「纹溯指纹库」比对，判断是否与已登记的原创纹样同源，守护非遗创作者的版权。",
      ]),
    ]),
  ]));

  const body = el("div", { class: "container", style: "max-width:860px;padding-bottom:70px;" }, [

    el("div", {
      class: "extract-upload",
      style: "border:2px dashed #D9CBB4;border-radius:14px;padding:30px 20px;text-align:center;cursor:pointer;background:#FFFCF7;",
      onclick: () => fileInput.click(),
      ondragover: e => e.preventDefault(),
      ondrop: e => { e.preventDefault(); if (e.dataTransfer.files.length) handleFile(e.dataTransfer.files[0]); },
    }, [
      el("input", { type: "file", accept: "image/*", style: "display:none", onchange: e => { if (e.target.files.length) handleFile(e.target.files[0]); } }),
      el("div", { style: "font-size:40px;color:#B76E2E;line-height:1;" }, ["＋"]),
      el("div", { style: "margin-top:8px;font-weight:600;color:#5A4632;" }, ["点击或拖拽上传待查图片"]),
      el("div", { style: "color:#9A8A76;font-size:13px;margin-top:4px;" }, ["支持 jpg / png，上传后自动比对"]),
    ]),

    el("div", { style: "margin-top:18px;text-align:center;" }, [
      el("img", { id: "trace-img", style: "max-width:420px;max-height:380px;border-radius:12px;box-shadow:0 4px 18px rgba(0,0,0,.08);display:none;margin:0 auto;", alt: "待查图片" }),
      el("p", { id: "trace-status", style: "margin-top:10px;color:#8A7A68;font-size:14px;" }, ["上传图片后自动比对指纹库，识别是否与已登记纹样同源"]),
    ]),

    el("div", { id: "trace-result", style: "margin-top:6px;" }),

    el("div", { class: "extract-help", style: "margin-top:26px;background:#FBF7EF;border:1px solid #EFE5D2;border-radius:12px;padding:16px 18px;font-size:13.5px;color:#6A5A48;line-height:1.9;" }, [
      el("b", {}, ["指纹从哪来？"]),
      "每次在「AI 纹样提取」中提取的纹样，会自动生成 512 维特征指纹并登记进指纹库（含作者、时间）。非遗传承人、版画家的原创纹样也可预置入库。任何人上传图片比对，即可追溯它的来源、作者与登记时间，实现「谁能证明纹样是我的」的版权存证。",
    ]),
  ]);

  const fileInput = body.querySelector("input[type=file]");

  sec.appendChild(body);

  sec._cleanup = () => { state.file = null; state.img = null; };

  return sec;
}
