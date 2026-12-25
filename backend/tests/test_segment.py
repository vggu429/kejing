# -*- coding: utf-8 -*-
"""端到端测试 /segment_by_point：上传版画图+坐标 -> 分割纹样+特征。"""
import base64
import io
import os

import numpy as np
import requests
from PIL import Image

IMG_PATH = "一袭华服.png"  # TODO: 运行前替换为本地测试图片路径
OUT_DIR = os.path.dirname(os.path.abspath(__file__))

img = Image.open(IMG_PATH)
w, h = img.size
x, y = w // 2, h // 2  # 先用中心点测试管线

print(f"测试图尺寸: {w}x{h}, 点击坐标: ({x},{y})")

with open(IMG_PATH, "rb") as f:
    files = {"file": ("test.png", f, "image/png")}
    data = {"x": str(x), "y": str(y)}
    r = requests.post(
        "http://127.0.0.1:8000/segment_by_point",
        files=files, data=data, timeout=180,
    )

print("HTTP", r.status_code)
j = r.json()
if "error" in j:
    print("接口错误:", j)
else:
    b64 = j.get("png_base64", "")
    feat = j.get("feature_vector", [])
    print("mask_score:", round(j.get("mask_score", 0), 4))
    print("feature_dim:", len(feat))
    print("feature前3维:", [round(v, 3) for v in feat[:3]])
    print("png_base64_len:", len(b64))

    cutout = Image.open(io.BytesIO(base64.b64decode(b64))).convert("RGBA")
    alpha = np.array(cutout)[:, :, 3]
    print("前景(非透明)像素占比: %.1f%%" % (100 * (alpha > 0).mean()))

    out = OUT_DIR + r"\test_cutout.png"
    cutout.save(out)
    print("已保存抠图:", out)
