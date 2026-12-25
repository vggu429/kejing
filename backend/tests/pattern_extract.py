# -*- coding: utf-8 -*-
"""装饰纹样自动提取原型：K-means颜色聚类 -> 背景/纹样色分离 -> 连通域提取独立纹样块。"""
import os
import cv2
import numpy as np
from PIL import Image

IMG = "版画训练图1.jpg"  # TODO: 运行前替换为本地测试图片路径
OUT = os.path.dirname(os.path.abspath(__file__))

img = cv2.cvtColor(np.array(Image.open(IMG).convert("RGB")), cv2.COLOR_RGB2BGR)
h, w = img.shape[:2]
print(f"图: {w}x{h}")

# 缩小加速聚类
scale = 600 / max(h, w)
small = cv2.resize(img, (int(w*scale), int(h*scale)), interpolation=cv2.INTER_AREA)
sh, sw = small.shape[:2]

Z = small.reshape(-1, 3).astype(np.float32)
K = 6
criteria = (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 20, 1.0)
compact, labels, centers = cv2.kmeans(Z, K, None, criteria, 10, cv2.KMEANS_PP_CENTERS)
centers = centers.astype(np.uint8)
label_img = labels.reshape(sh, sw)
counts = np.bincount(label_img.ravel())

# 背景 = 面积最大的色类
bg = int(np.argmax(counts))
print("聚类中心(BGR)与占比:")
for i in range(K):
    flag = "  <背景>" if i == bg else ""
    print(f"  类{i}: {tuple(centers[i])} {counts[i]/counts.sum()*100:.1f}%{flag}")

# 对每个非背景类提取连通域纹样
for c in range(K):
    if c == bg:
        continue
    m = (label_img == c).astype(np.uint8) * 255
    n, lbl, stats, _ = cv2.connectedComponentsWithStats(m, connectivity=8)
    for i in range(1, n):
        area = stats[i, cv2.CC_STAT_AREA]
        if area < 40:   # 小噪点
            continue
        x0, y0, bw, bh = (stats[i, k] for k in (cv2.CC_STAT_LEFT, cv2.CC_STAT_TOP, cv2.CC_STAT_WIDTH, cv2.CC_STAT_HEIGHT))
        # 换算回原图
        ox, oy, ow, oh = int(x0/scale), int(y0/scale), int(bw/scale), int(bh/scale)
        # 生成透明纹样
        mm = (lbl == i).astype(np.uint8) * 255
        mm = cv2.resize(mm, (ow, oh), interpolation=cv2.INTER_NEAREST)
        region = img[oy:oy+oh, ox:ox+ow]
        rgba = np.dstack([region, mm])
        p = os.path.join(OUT, f"pat_c{c}_{i}.png")
        Image.fromarray(rgba, "RGBA").save(p)
        print(f"  类{c} 纹样: 位置({ox},{oy}) 尺寸{ow}x{oh} 面积{area} -> {os.path.basename(p)}")
