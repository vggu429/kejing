# -*- coding: utf-8 -*-
"""用 HSV 颜色检测在训练图1上定位花卉纹样中心点（输出原图像素坐标）。"""
import cv2
import numpy as np
from PIL import Image

IMG = "版画训练图1.jpg"  # TODO: 运行前替换为本地测试图片路径

# PIL 读图（支持中文路径）再转 BGR
img = cv2.cvtColor(np.array(Image.open(IMG).convert("RGB")), cv2.COLOR_RGB2BGR)
h, w = img.shape[:2]

# 缩小到长边 1200 加速检测
scale = 1200 / max(h, w)
small = cv2.resize(img, (int(w * scale), int(h * scale)), interpolation=cv2.INTER_AREA)
hsv = cv2.cvtColor(small, cv2.COLOR_BGR2HSV)

# 多种彩色（粉/黄/蓝/绿）花卉过滤，避开红色大背景
masks = []
# 粉色花瓣
masks.append(cv2.inRange(hsv, (135, 60, 150), (175, 255, 255)))
# 黄色花
masks.append(cv2.inRange(hsv, (20, 100, 120), (35, 255, 255)))
# 蓝色花
masks.append(cv2.inRange(hsv, (95, 80, 100), (125, 255, 255)))
# 绿色叶/藤
masks.append(cv2.inRange(hsv, (40, 60, 60), (80, 255, 200)))
combined = sum(masks)

n, labels, stats, _ = cv2.connectedComponentsWithStats(combined, connectivity=8)
print(f"图尺寸: {w}x{h}  缩放: {scale:.4f}")
print("--- 面积较大的彩色连通域（可能是花卉纹样）---")
cands = []
for i in range(1, n):
    area = stats[i, cv2.CC_STAT_AREA]
    if area < 150:
        continue
    x0, y0, bw, bh = stats[i, cv2.CC_STAT_LEFT], stats[i, cv2.CC_STAT_TOP], stats[i, cv2.CC_STAT_WIDTH], stats[i, cv2.CC_STAT_HEIGHT]
    cx, cy = (x0 + bw // 2), (y0 + bh // 2)
    # 换算回原图像素
    ox, oy = int(cx / scale), int(cy / scale)
    cands.append((area, ox, oy, bw, bh))
cands.sort(reverse=True)
for area, ox, oy, bw, bh in cands[:15]:
    print(f"面积={area:5d} 原图像素=({ox},{oy}) 小图框{w}x{h}")
