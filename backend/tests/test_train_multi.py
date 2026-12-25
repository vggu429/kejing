# -*- coding: utf-8 -*-
"""多点候选测试：对训练图1多个点位跑分割，挑能抠出大纹样的点。"""
import base64
import io
import os

import numpy as np
import requests
from PIL import Image

IMG = "版画训练图1.jpg"  # TODO: 运行前替换为本地测试图片路径
OUT = os.path.dirname(os.path.abspath(__file__))

# 候选点（原图像素坐标）：婚嫁场景布局推断
cands = {
    "p1_花轿上部装饰": (1322, 880),
    "p2_花轿下部轿帘": (1322, 1120),
    "p3_左侧人物服饰": (760, 1100),
    "p4_右侧人物服饰": (1930, 1120),
    "p5_上方小鸟花卉": (1322, 430),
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
            j = r.json()
            if r.status_code != 200:
                print(f"[{name}] ({x},{y}) -> HTTP {r.status_code}: {str(j)[:120]}")
                continue
            b64 = j.get("png_base64", "")
            cutout = Image.open(io.BytesIO(base64.b64decode(b64))).convert("RGBA")
            alpha = np.array(cutout)[:, :, 3]
            ratio = 100 * (alpha > 0).mean()
            p = os.path.join(OUT, f"cut_{name.split('_')[0]}.png")
            cutout.save(p)
            print(f"[{name}] ({x},{y}) mask={round(j.get('mask_score',0),3)} 前景={ratio:.1f}% feat={len(j.get('feature_vector',[]))} 保存={os.path.basename(p)}")
        except Exception as e:
            print(f"[{name}] ({x},{y}) 异常: {e}")
