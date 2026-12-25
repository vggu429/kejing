# -*- coding: utf-8 -*-
"""
纹溯 · 綦江版画纹样提取后端（transformers 版）
功能：上传版画原图 + 点击坐标 -> SAM 抠出纹样（透明PNG） + CLIP 提取特征指纹
优化：内置"局部放大"——点击小纹样时自动在点击点周围裁剪局部窗口精细分割，再映射回整图。
模型：facebook/sam-vit-base（分割） + openai/clip-vit-base-patch32（特征）
依赖：torch, transformers, opencv, fastapi, uvicorn, python-multipart
"""
import base64
import json
import os
import threading
import time
from io import BytesIO

import numpy as np
import torch
import cv2
from fastapi import FastAPI, File, Form, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from PIL import Image

# ------------------------------------------------------------------
# 模型离线缓存路径与 HF 配置（只读本地缓存，不联网）
# ------------------------------------------------------------------
CACHE_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "model_cache")
os.environ["HF_HOME"] = CACHE_DIR
os.environ["HF_HUB_OFFLINE"] = "1"
os.environ["HF_HUB_DISABLE_SYMLINKS_WARNING"] = "1"

device = "cuda" if torch.cuda.is_available() else "cpu"
print(f"[纹溯] 使用设备: {device}")

# ---- 加载 SAM 分割模型 ----
from transformers import (
    CLIPProcessor,
    CLIPVisionModelWithProjection,
    SamModel,
    SamProcessor,
)

print("[纹溯] 加载 SAM (facebook/sam-vit-base) ...")
SAM_MODEL = SamModel.from_pretrained("facebook/sam-vit-base").to(device).eval()
SAM_PROCESSOR = SamProcessor.from_pretrained("facebook/sam-vit-base")
print("[纹溯] SAM 加载完成")

# ---- 加载 CLIP 视觉特征模型（离线强制使用 pytorch_model.bin）----
print("[纹溯] 加载 CLIP (openai/clip-vit-base-patch32) ...")
CLIP_MODEL = CLIPVisionModelWithProjection.from_pretrained(
    "openai/clip-vit-base-patch32", use_safetensors=False
).to(device).eval()
CLIP_PROCESSOR = CLIPProcessor.from_pretrained("openai/clip-vit-base-patch32")
print("[纹溯] CLIP 加载完成")

app = FastAPI(title="纹溯·版画纹样提取API")

# CORS：允许前端跨域访问
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


def extract_feature(pil_img: Image.Image):
    """用 CLIP 提取图片特征向量（归一化），作为版权指纹。"""
    inputs = CLIP_PROCESSOR(images=pil_img, return_tensors="pt").to(device)
    with torch.no_grad():
        outputs = CLIP_MODEL(**inputs)
        feat = outputs.image_embeds          # [1, dim]
        feat = feat / feat.norm(dim=-1, keepdim=True)
    return feat.cpu().numpy().tolist()[0]


def _run_sam(pil_img, px, py):
    """对单张 PIL 图跑 SAM 点提示分割，返回 (best_mask[256,256], score)。"""
    inputs = SAM_PROCESSOR(
        pil_img, input_points=[[[px, py]]], return_tensors="pt"
    ).to(device)
    with torch.no_grad():
        outputs = SAM_MODEL(**inputs)
    masks = outputs.pred_masks.squeeze(1).squeeze(0)  # [3,256,256]
    scores = outputs.iou_scores.squeeze(1).squeeze(0)  # [3]
    best_idx = int(torch.argmax(scores).item())
    return masks[best_idx].cpu().numpy(), float(scores[best_idx].item())


def _to_mask255(best_mask, size):
    """256x256 的 mask 上采样到 size(w,h)，取>0.5阈值，返回 uint8 255/0。"""
    mask_pil = Image.fromarray((best_mask > 0.5).astype(np.uint8) * 255)
    mask_pil = mask_pil.resize(size, Image.NEAREST)
    return np.array(mask_pil)


def _keep_largest_component(mask255):
    """只保留最大连通域，去除点选分割残留的小噪点。"""
    num_labels, labels, stats, _ = cv2.connectedComponentsWithStats(
        mask255, connectivity=8
    )
    if num_labels > 1:
        areas = stats[1:, cv2.CC_STAT_AREA]
        largest_idx = int(np.argmax(areas)) + 1
        mask255 = (labels == largest_idx).astype(np.uint8) * 255
    return mask255


def extract_single_pattern(pil_img: Image.Image, thresh: int = 45):
    """单纹样素材图自动去背景：返回 (透明RGBA图, 背景色RGB, 前景占比)。

    针对"一张图一个纹样、背景均匀"的素材：取四角中位数作背景色，
    floodfill 标记连到边缘的真实背景，剩余非背景色区域即前景纹样。
    """
    img_bgr = cv2.cvtColor(np.asarray(pil_img.convert("RGB")), cv2.COLOR_RGB2BGR)
    h2, w2 = img_bgr.shape[:2]
    corners = np.vstack([
        img_bgr[:8, :8].reshape(-1, 3), img_bgr[:8, -8:].reshape(-1, 3),
        img_bgr[-8:, :8].reshape(-1, 3), img_bgr[-8:, -8:].reshape(-1, 3),
    ])
    bg = np.median(corners, axis=0)
    dist = np.sqrt(((img_bgr.astype(np.float32) - bg) ** 2).sum(axis=2))
    bg_cand = dist < thresh
    work = bg_cand.astype(np.uint8) * 255
    flood_mask = np.zeros((h2 + 2, w2 + 2), np.uint8)
    for pt in [(0, 0), (w2 - 1, 0), (0, h2 - 1), (w2 - 1, h2 - 1)]:
        if work[pt[1], pt[0]] == 255:
            cv2.floodFill(work, flood_mask, pt, 128)   # 连到边缘的背景 -> 128
    fg = (work == 0).astype(np.uint8)                  # 非背景色 = 前景纹样
    # 只保留最大连通域（主体纹样），去除散落小噪点
    num_labels, labels, stats, _ = cv2.connectedComponentsWithStats(fg, connectivity=8)
    if num_labels > 1:
        big = 1 + int(np.argmax(stats[1:, cv2.CC_STAT_AREA]))
        fg = (labels == big).astype(np.uint8)
    alpha = cv2.GaussianBlur(fg * 255, (3, 3), 0)      # 边缘柔化
    rgba = np.dstack([img_bgr, alpha])
    rgba_pil = Image.fromarray(rgba, "RGBA")
    ratio = float((fg > 0).mean())
    return rgba_pil, bg.astype(int).tolist(), ratio


def _dominant_colors(pil_rgba: Image.Image, k: int = 3):
    """统计前景像素中最主要的 k 个颜色，返回 [[r,g,b], ...]。"""
    arr = np.asarray(pil_rgba)
    fg_px = arr[arr[:, :, 3] > 128][:, :3]
    if len(fg_px) == 0:
        return []
    fg_px = fg_px.reshape(-1, 3).astype(np.float32)
    criteria = (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 20, 1.0)
    _, labels, centers = cv2.kmeans(
        fg_px, min(k, len(fg_px)), None, criteria, 5, cv2.KMEANS_PP_CENTERS
    )
    counts = np.bincount(labels.ravel())
    order = np.argsort(-counts)
    return [centers[i].astype(int).tolist() for i in order]


@app.get("/health")
async def health():
    return JSONResponse({
        "status": "ok",
        "device": device,
        "sam_loaded": SAM_MODEL is not None,
        "clip_loaded": CLIP_MODEL is not None,
    })


@app.post("/segment_by_point")
async def segment_by_point(
    file: UploadFile = File(...),
    x: float = Form(...),
    y: float = Form(...),
    zoom: int = Form(1),
):
    """
    点选分割：上传版画原图 + 原图像素坐标(x,y)，返回透明纹样PNG + CLIP特征向量。

    - x,y 必须为【原图像素坐标】。前端若图片被缩放显示，需先按比例换算。
    - zoom=1（默认）: 自动在点击点周围裁剪局部窗口精细分割，小纹样抠得更干净，
      mask 再映射回整图位置返回。zoom=0: 整图直接分割。
    """
    contents = await file.read()
    pil_img = Image.open(BytesIO(contents)).convert("RGB")
    w, h = pil_img.size

    x = max(0.0, min(float(w) - 1, float(x)))
    y = max(0.0, min(float(h) - 1, float(y)))
    cx, cy = int(x), int(y)

    if zoom:
        # 局部放大：以点击点为中心裁剪方形窗口
        side = max(320, min(w, h) // 2)
        side = min(side, min(w, h))          # 不超过较短边
        x0 = max(0, min(cx - side // 2, w - side))
        y0 = max(0, min(cy - side // 2, h - side))
        x1, y1 = x0 + side, y0 + side
        crop_img = pil_img.crop((x0, y0, x1, y1))
        local_x, local_y = cx - x0, cy - y0
        best_mask, score = _run_sam(crop_img, local_x, local_y)
        mask_crop = _to_mask255(best_mask, (side, side))
        mask255 = np.zeros((h, w), np.uint8)
        mask255[y0:y1, x0:x1] = mask_crop
    else:
        best_mask, score = _run_sam(pil_img, cx, cy)
        mask255 = _to_mask255(best_mask, (w, h))

    mask255 = _keep_largest_component(mask255)

    rgba = np.zeros((h, w, 4), dtype=np.uint8)
    rgba[:, :, :3] = np.asarray(pil_img)
    rgba[:, :, 3] = mask255
    cutout = Image.fromarray(rgba, "RGBA")

    feature = extract_feature(cutout.convert("RGB"))

    buffer = BytesIO()
    cutout.save(buffer, format="PNG")
    b64_str = base64.b64encode(buffer.getvalue()).decode()

    return JSONResponse({
        "png_base64": b64_str,
        "feature_vector": feature,
        "mask_score": score,
        "img_w": w,
        "img_h": h,
        "zoom": zoom,
    })


@app.post("/extract_pattern")
async def extract_pattern(
    file: UploadFile = File(...),
    thresh: int = Form(45),
):
    """
    单纹样素材图自动去背景提取：上传一张"一张图一个纹样"的版画/纹样图，
    自动去背景得到透明纹样 PNG + CLIP 特征指纹（版权溯源）+ 背景色/主色。

    - 适用：背景均匀的单纹样素材（白纸/米纸/红底/单色底皆可，自动识别）。
    - thresh：背景色判定阈值（默认 45），背景与纹样色差小时可调低。
    """
    contents = await file.read()
    pil_img = Image.open(BytesIO(contents)).convert("RGB")
    w, h = pil_img.size

    cutout, bg_color, fg_ratio = extract_single_pattern(pil_img, thresh)
    feature = extract_feature(cutout.convert("RGB"))
    dominant = _dominant_colors(cutout)

    buffer = BytesIO()
    cutout.save(buffer, format="PNG")
    b64_str = base64.b64encode(buffer.getvalue()).decode()

    return JSONResponse({
        "png_base64": b64_str,
        "feature_vector": feature,
        "bg_color": bg_color,
        "dominant_colors": dominant,
        "fg_ratio": round(fg_ratio, 4),
        "img_w": w,
        "img_h": h,
    })


# ------------------------------------------------------------------
# 版权溯源 · 纹样指纹库（JSON 持久化 + 余弦相似度比对）
# ------------------------------------------------------------------
LIB_FILE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "wensu_lib.json")
_lib_lock = threading.Lock()


def _load_lib():
    if os.path.exists(LIB_FILE):
        try:
            with open(LIB_FILE, "r", encoding="utf-8") as f:
                return json.load(f).get("entries", [])
        except Exception:
            return []
    return []


def _save_lib(entries):
    with open(LIB_FILE, "w", encoding="utf-8") as f:
        json.dump({"entries": entries}, f, ensure_ascii=False)


def _register_entry(feature, source, note="", thumb=""):
    with _lib_lock:
        entries = _load_lib()
        seq = int(time.time() * 1000) % 100000
        entry = {
            "id": "TR-" + format(seq, "05d") + "-" + format(len(entries) + 1, "03d"),
            "feature": [float(v) for v in feature],
            "source": source or "未署名",
            "note": note or "",
            "thumb": thumb or "",
            "ts": int(time.time() * 1000),
        }
        entries.insert(0, entry)
        _save_lib(entries)
        return entry


def _cosine_sim(a, b):
    a = np.asarray(a, dtype=np.float32)
    b = np.asarray(b, dtype=np.float32)
    denom = float(np.linalg.norm(a) * np.linalg.norm(b))
    if denom == 0:
        return 0.0
    return float(np.dot(a, b) / denom)


@app.get("/trace/lib")
async def trace_lib():
    """查看指纹库概况。"""
    entries = _load_lib()
    return JSONResponse({"ok": True, "count": len(entries), "entries": [
        {"id": e["id"], "source": e["source"], "note": e["note"], "ts": e["ts"], "thumb": e.get("thumb", "")} for e in entries
    ]})


@app.post("/trace/register")
async def trace_register(
    file: UploadFile = File(None),
    feature: str = Form(""),
    source: str = Form(""),
    note: str = Form(""),
    thumb: str = Form(""),
):
    """
    登记一个纹样指纹入库（版权存证）。可传图自动提取指纹，或直接传 feature 数组(JSON)。
    - file: 纹样/作品图，自动 CLIP 提取 512 维指纹
    - feature: 可选，直接传指纹 JSON 数组（与 file 二选一）
    - source: 作者/来源；note: 备注
    """
    if feature:
        try:
            feat = json.loads(feature)
        except Exception:
            return JSONResponse({"ok": False, "msg": "feature 不是合法 JSON 数组"}, status_code=400)
    elif file is not None:
        contents = await file.read()
        pil_img = Image.open(BytesIO(contents)).convert("RGB")
        feat = extract_feature(pil_img)
    else:
        return JSONResponse({"ok": False, "msg": "需传图片或 feature 数组"}, status_code=400)
    entry = _register_entry(feat, source, note, thumb)
    return JSONResponse({"ok": True, "id": entry["id"], "source": entry["source"], "count": len(_load_lib())})


@app.post("/trace/compare")
async def trace_compare(
    file: UploadFile = File(...),
    topn: int = Form(5),
):
    """
    版权溯源：上传疑似纹样/作品图，提取指纹并与指纹库余弦比对，返回 Top N 相似结果。
    - 判定：score>=0.95 high(高度同源/可能盗用)；>=0.85 medium(疑似关联)；<0.85 low(无关)
    """
    contents = await file.read()
    pil_img = Image.open(BytesIO(contents)).convert("RGB")
    feature = extract_feature(pil_img)
    entries = _load_lib()
    results = []
    for e in entries:
        score = _cosine_sim(feature, e["feature"])
        results.append({
            "id": e["id"], "source": e["source"], "note": e["note"],
            "ts": e["ts"], "thumb": e.get("thumb", ""), "score": round(score, 4),
        })
    results.sort(key=lambda x: x["score"], reverse=True)
    results = results[:max(1, min(topn, len(results)))]
    for r in results:
        s = r["score"]
        r["level"] = "high" if s >= 0.95 else ("medium" if s >= 0.85 else "low")
    return JSONResponse({"ok": True, "count": len(entries), "results": results})


@app.post("/trace/delete")
async def trace_delete(id: str = Form(...)):
    """删除指纹库中的一条登记。"""
    with _lib_lock:
        entries = _load_lib()
        new = [e for e in entries if e["id"] != id]
        if len(new) == len(entries):
            return JSONResponse({"ok": False, "msg": "未找到该记录"}, status_code=404)
        _save_lib(new)
    return JSONResponse({"ok": True, "count": len(new)})


@app.post("/trace/clear")
async def trace_clear():
    """清空指纹库。"""
    with _lib_lock:
        _save_lib([])
    return JSONResponse({"ok": True, "count": 0})


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app:app", host="127.0.0.1", port=8000)


# ==================================================================
# 用户认证（SQLite + 标准库 hashlib，零新依赖）
# ==================================================================
import hashlib
import secrets
import sqlite3
from datetime import datetime

DB_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "wensu_users.db")
_db_lock = threading.Lock()


def _db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def _init_db():
    with _db_lock, _db() as c:
        c.execute("""
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                username TEXT UNIQUE NOT NULL,
                password_hash TEXT NOT NULL,
                salt TEXT NOT NULL,
                nickname TEXT NOT NULL,
                created_at INTEGER NOT NULL
            )
        """)
        c.commit()


_init_db()


def _hash_pw(pw: str, salt: str) -> str:
    return hashlib.sha256((salt + pw).encode("utf-8")).hexdigest()


@app.post("/auth/register")
async def auth_register(payload: dict):
    """注册：{username, password, nickname}。成功返回 token + user。"""
    username = (payload.get("username") or "").strip()
    password = payload.get("password") or ""
    nickname = (payload.get("nickname") or "").strip() or username
    if len(username) < 3:
        return JSONResponse({"ok": False, "msg": "用户名至少 3 个字符"}, status_code=400)
    if len(password) < 6:
        return JSONResponse({"ok": False, "msg": "密码至少 6 位"}, status_code=400)
    salt = secrets.token_hex(8)
    pw_hash = _hash_pw(password, salt)
    try:
        with _db_lock, _db() as c:
            cur = c.execute(
                "INSERT INTO users (username, password_hash, salt, nickname, created_at) VALUES (?,?,?,?,?)",
                (username, pw_hash, salt, nickname, int(time.time())),
            )
            uid = cur.lastrowid
            c.commit()
    except sqlite3.IntegrityError:
        return JSONResponse({"ok": False, "msg": "用户名已被注册"}, status_code=409)
    token = secrets.token_urlsafe(24)
    # 简易 token：存一份内存映射（比赛演示足够，重启后需重新登录）
    _TOKENS[token] = uid
    return JSONResponse({"ok": True, "token": token, "user": {"id": uid, "username": username, "nickname": nickname}})


@app.post("/auth/login")
async def auth_login(payload: dict):
    """登录：{username, password}。成功返回 token + user。"""
    username = (payload.get("username") or "").strip()
    password = payload.get("password") or ""
    with _db() as c:
        row = c.execute("SELECT * FROM users WHERE username=?", (username,)).fetchone()
    if not row:
        return JSONResponse({"ok": False, "msg": "用户不存在"}, status_code=404)
    if _hash_pw(password, row["salt"]) != row["password_hash"]:
        return JSONResponse({"ok": False, "msg": "密码错误"}, status_code=401)
    token = secrets.token_urlsafe(24)
    _TOKENS[token] = row["id"]
    return JSONResponse({"ok": True, "token": token, "user": {"id": row["id"], "username": row["username"], "nickname": row["nickname"]}})


@app.get("/auth/me")
async def auth_me(token: str = ""):
    """根据 token 返回当前用户。"""
    uid = _TOKENS.get(token)
    if not uid:
        return JSONResponse({"ok": False, "msg": "未登录"}, status_code=401)
    with _db() as c:
        row = c.execute("SELECT id, username, nickname FROM users WHERE id=?", (uid,)).fetchone()
    if not row:
        return JSONResponse({"ok": False, "msg": "用户不存在"}, status_code=404)
    return JSONResponse({"ok": True, "user": {"id": row["id"], "username": row["username"], "nickname": row["nickname"]}})


@app.post("/auth/logout")
async def auth_logout(payload: dict):
    token = payload.get("token") or ""
    _TOKENS.pop(token, None)
    return JSONResponse({"ok": True})


_TOKENS = {}  # token -> uid（内存会话，重启即失效）
