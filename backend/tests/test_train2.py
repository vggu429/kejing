# -*- coding: utf-8 -*-
"""训练图2：HSV 检测果实/彩色元素 -> 分割抠图，验证 SAM 对独立对象的提取。"""
import base64
import io
import os

import cv2
import numpy as np
import requests
from PIL import Image

IMG = "版画训练图2.jpg"  # TODO: 运行前替换为本地测试图片路径
OUT = os.path.dirname(os.path.abspath(__file__))

# PIL 读图转 BGR
bgr = cv2.cvtColor(np.array(Image.open(IMG).convert("RGB")), cv2.COLOR_RGB2BGR)
h, w = bgr.shape[:2]
scale = 900 / max(h, w)
small = cv2.resize(bgr, (int(w * scale), int(h * scale)), interpolation=cv2.INTER_AREA)
hsv = cv2.cvtColor(small, cv2.COLOR_BGR2HSV)

# 果实多彩色：红/黄/蓝/绿/紫
ms = [
    cv2.inRange(hsv, (0, 80, 100), (10, 255, 255)),
    cv2.inRange(hsv, (170, 80, 100), (180, 255, 255)),
    cv2.inRange(hsv, (20, 100, 110), (35, 255, 255)),
    cv2.inRange(hsv, (95, 80, 90), (125, 255, 255)),
    cv2.inRange(hsv, (40, 60, 60), (85, 255, 200)),
    cv2.inRange(hsv, (125, 80, 80), (160, 255, 255)),
]
mask = sum(ms)
n, labels, stats, _ = cv2.connectedComponentsWithStats(mask, connectivity=8)

cands = []
for i in range(1, n):
    area = stats[i, cv2.CC_STAT_AREA]
    x0, y0, bw, bh = (stats[i, k] for k in (cv2.CC_STAT_LEFT, cv2.CC_STAT_TOP, cv2.CC_STAT_WIDTH, cv2.CC_STAT_HEIGHT))
    if area < 200 or bh < 20:
        continue
    cx, cy = int((x0 + bw // 2) / scale), int((y0 + bh // 2) / scale)
    cands.append((area, cx, cy))
cands.sort(reverse=True)
print(f"图: {w}x{h}, 候选彩色对象: {len(cands)} 个")
for area, cx, cy in cands[:6]:
    with open(IMG, "rb") as f:
        r = requests.post(
            "http://127.0.0.1:8000/segment_by_point",
            files={"file": ("t2.jpg", f, "image/jpeg")},
            data={"x": str(cx), "y": str(cy)},
            timeout=300,
        )
    if r.status_code != 200:
        print(f"  ({cx},{cy}) HTTP {r.status_code}")
        continue
    j = r.json()
    cut = Image.open(io.BytesIO(base64.b64decode(j["png_base64"]))).convert("RGBA")
    alpha = np.array(cut)[:, :, 3]
    ratio = 100 * (alpha > 0).mean()
    p = os.path.join(OUT, f"t2_obj_{len(os.listdir(OUT))}.png")
    cut.save(p)
    print(f"  ({cx},{cy}) mask={round(j.get('mask_score',0),3)} 前景={ratio:.1f}% 保存={os.path.basename(p)}")
