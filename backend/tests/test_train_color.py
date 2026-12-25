# -*- coding: utf-8 -*-
"""用颜色检测定位的花卉点测试分割，保存抠图并报告前景占比。"""
import base64
import io
import os

import numpy as np
import requests
from PIL import Image

IMG = "版画训练图1.jpg"  # TODO: 运行前替换为本地测试图片路径
OUT = os.path.dirname(os.path.abspath(__file__))

cands = {
    "c1_中心左侧": (718, 760),
    "c2_右侧上": (2366, 566),
    "c3_右侧中": (2254, 760),
    "c4_右下": (1901, 1192),
    "c5_下中": (1291, 1319),
    "c6_左下": (548, 1086),
    "c7_左上": (167, 608),
    "c8_右上": (2126, 440),
}

for name, (x, y) in cands.items():
    with open(IMG, "rb") as f:
        try:
            r = requests.post(
                "http://127.0.0.1:8000/segment_by_point",
                files={"file": ("t1.jpg", f, "image/jpeg")},
                data={"x": str(x), "y": str(y)},
                timeout=300,
            )
            if r.status_code != 200:
                print(f"[{name}] ({x},{y}) -> HTTP {r.status_code}")
                continue
            j = r.json()
            cutout = Image.open(io.BytesIO(base64.b64decode(j["png_base64"]))).convert("RGBA")
            alpha = np.array(cutout)[:, :, 3]
            ratio = 100 * (alpha > 0).mean()
            p = os.path.join(OUT, f"cut_{name}.png")
            cutout.save(p)
            print(f"[{name}] ({x},{y}) mask={round(j.get('mask_score',0),3)} 前景={ratio:.1f}% 保存={os.path.basename(p)}")
        except Exception as e:
            print(f"[{name}] ({x},{y}) 异常: {e}")
