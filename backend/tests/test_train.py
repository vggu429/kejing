# -*- coding: utf-8 -*-
"""用真实版画训练图测试 /segment_by_point，打印结果并保存抠图。"""
import base64
import io
import os

import numpy as np
import requests
from PIL import Image

IMG = "版画训练图1.jpg"  # TODO: 运行前替换为本地测试图片路径
OUT = os.path.dirname(os.path.abspath(__file__))

img = Image.open(IMG).convert("RGB")
w, h = img.size
# 中心点附近（画面中心区域通常有主体）
x, y = w // 2, int(h * 0.55)
print(f"训练图1: {w}x{h}, 点击坐标: ({x},{y})")

with open(IMG, "rb") as f:
    r = requests.post(
        "http://127.0.0.1:8000/segment_by_point",
        files={"file": ("t1.jpg", f, "image/jpeg")},
        data={"x": str(x), "y": str(y)},
        timeout=300,
    )

print("HTTP", r.status_code)
if r.status_code != 200:
    print("响应文本:", r.text[:500])
else:
    j = r.json()
    b64 = j.get("png_base64", "")
    feat = j.get("feature_vector", [])
    print("mask_score:", round(j.get("mask_score", 0), 4))
    print("feature_dim:", len(feat))
    cutout = Image.open(io.BytesIO(base64.b64decode(b64))).convert("RGBA")
    alpha = np.array(cutout)[:, :, 3]
    print("前景像素占比: %.1f%%" % (100 * (alpha > 0).mean()))
    p = os.path.join(OUT, "test_train1.png")
    cutout.save(p)
    print("已保存:", p)
